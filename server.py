"""Optional loopback server. No third-party packages."""
import os, json, re, llm
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.request import Request, urlopen
from urllib.parse import urlencode
HOST='127.0.0.1:8765'

def fetch(req):
    with urlopen(req,timeout=100) as r:
        return json.loads(r.read(5000000))

def steam(appid):
    if not re.fullmatch('[0-9]{1,9}',appid):
        raise ValueError()
    query=urlencode(dict(input_json=json.dumps(dict(appid=int(appid),num_per_page=100,language='all'))))
    rows=fetch('https://api.steampowered.com/IUserReviewsService/GetAppReviews/v1/?'+query)['response']['reviews']
    return dict(id=appid,size=len(rows),up=sum(bool(x.get('voted_up')) for x in rows),
                story=sum(bool(re.search('сюжет|персонаж|диалог|story|plot|narrative|character|dialogue',x.get('review',''),re.I)) for x in rows))

def generate(data,c=None):
    url=os.getenv('STORY_URL','http://127.0.0.1:11434/v1/chat/completions')
    system=('Ты сценарист. Создай на русском варианты только следующей сцены. '
            'story содержит замысел, жанр, номер формата, героев с целями и запретами, историю и обязательные события с индексами от 0. '
            'Соблюдай условия текущего этапа и преемственность. Верни JSON {"choices":[{"title":"до 5 слов","body":"до 250 символов"}]}. '
            'Ровно три варианта в порядке конфликт, улика, отношения.')
    body=dict(model=os.getenv('STORY_MODEL','qwen3.5:4b'),messages=[dict(role='system',content=system),dict(role='user',content=json.dumps(data,ensure_ascii=False))],response_format={'type':'json_object'},stream=False)
    headers={'Content-Type':'application/json'}
    if os.getenv('STORY_KEY'):
        headers['Authorization']='Bearer '+os.environ['STORY_KEY']
    if c:
        result=llm.chat(c,body['messages'])['choices']
    else:
        reply=fetch(Request(url,json.dumps(body).encode(),headers))
        result=json.loads(reply['choices'][0]['message']['content'])['choices']
    if len(result)!=3: raise ValueError()
    return [dict(title=x['title'][:100],body=x['body'][:800]) for x in result]

class Handler(BaseHTTPRequestHandler):
    def reply(self,code,body,mime='application/json'):
        self.send_response(code)
        self.send_header('Content-Type',mime+'; charset=utf-8')
        self.send_header('X-Frame-Options','DENY')
        self.send_header('Cache-Control','no-store')
        self.send_header('Referrer-Policy','no-referrer')
        self.end_headers()
        self.wfile.write(body)
    def do_GET(self):
        if self.headers.get('Host')!=HOST or self.path not in ('/','/index.html'):return self.send_error(404)
        self.reply(200,Path(__file__).with_name('index.html').read_bytes(),'text/html')
    def do_POST(self):
        if self.headers.get('Origin')!='http://'+HOST or self.headers.get('Host')!=HOST or self.headers.get_content_type()!='application/json':return self.send_error(403)
        try:
            size=int(self.headers['Content-Length'])
            if not 0<size<=200000:return self.send_error(413)
            data=json.loads(self.rfile.read(size))
            sid=self.headers.get('X-Story-Session','')
            result={
               '/steam':lambda:steam(data['id']),
               '/generate':lambda:generate(data,llm.lookup(sid) if sid else None),
               '/connect':lambda:llm.activate(data,sid),
               '/local-models':lambda:llm.local_models(),
               '/disconnect':lambda:llm.stop(sid),
               '/evaluate':lambda:llm.evaluate(llm.lookup(sid),data['graph']),
               '/status':lambda:{'model':llm.lookup(sid).model}
            }[self.path]()
            self.reply(200,json.dumps(result).encode())
        except llm.Issue as e:
            self.reply(422,json.dumps({'error':str(e)}).encode())
        except Exception:
            self.reply(502,b'{}')

class LocalServer(ThreadingHTTPServer):
    def service_actions(self):
        llm.expire()

if __name__=='__main__':
    import sys,webbrowser
    app=LocalServer(('127.0.0.1',8765),Handler)
    print('http://'+HOST)
    if '--open' in sys.argv:webbrowser.open('http://'+HOST)
    app.serve_forever()
