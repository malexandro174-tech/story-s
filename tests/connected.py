"""Full browser loop against an in-process mock upstream. No external calls."""
import os,json,threading
from unittest.mock import patch
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import server
attempts=[]
def mock(req):
    attempts.append(req.get_method())
    if req.get_method()=='GET':return {'data':[{'id':'gpt-4.1-mini'},{'id':'qwen3.5:4b'}]}
    result=Path('experiments/daniel.json').read_text()
    return {'choices':[{'message':{'content':result}}]}
with patch('llm.send',side_effect=mock),server.LocalServer(('127.0.0.1',8765),server.Handler) as srv,sync_playwright() as a:
 threading.Thread(target=srv.serve_forever,daemon=True).start()
 b=a.chromium.launch(executable_path=os.getenv('CHROME'),args=['--disable-gpu']);p=b.new_page();p.set_default_timeout(3000)
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto('http://127.0.0.1:8765/#velena')
 def click(text):p.get_by_text(text,exact=True).first.click()
 click('LLM');p.fill('#providerKey','test-ui-only-token')
 click('Активировать');p.wait_for_selector('#modelState:has-text("Доступ проверен")')
 assert attempts==['GET']
 click('Проверить состав и запустить');click('Отправить на оценку')
 p.get_by_text('Сравнение на одной шкале').wait_for()
 assert attempts==['GET','POST']
 assert 'test-ui-only-token' not in p.evaluate("JSON.stringify(localStorage)+JSON.stringify(sessionStorage)+document.body.innerHTML")
 click('LLM');click('Отключить');p.wait_for_selector('#provider');assert not server.llm.sessions
 p.select_option('#provider','ollama');p.wait_for_selector('#modelState:has-text("Выберите установленную")');click('Активировать')
 p.wait_for_selector('#modelState:has-text("Доступ проверен")')
 click('Отключить');p.wait_for_selector('#provider')
 assert not errors,errors
 b.close();srv.shutdown();print('Connected UI OK')
