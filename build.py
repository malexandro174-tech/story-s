from pathlib import Path
import random
from panorama import paint
r=random.Random(17)
art='''<svg viewBox="0 0 1300 240" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"><defs>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#1a2746"/><stop offset=".62" stop-color="#a67b89"/><stop offset="1" stop-color="#f1aa86"/></linearGradient>
<linearGradient id="fade"><stop stop-color="#172231"/><stop offset=".33" stop-color="#172231"/><stop offset=".8" stop-color="#172231" stop-opacity="0"/></linearGradient>
<radialGradient id="a"><stop stop-color="#ffe3ac" stop-opacity=".65"/><stop offset="1" stop-color="#ffdab1" stop-opacity="0"/></radialGradient>
</defs><rect width="1300" height="240" fill="url(#sky)"/><circle cx="1040" cy="99" r="147" fill="url(#a)"/><circle cx="1040" cy="99" r="55" fill="#ffebc4"/>'''
for i in range(120):
 art+=f'<circle cx="{r.randrange(450,1300)}" cy="{r.randrange(120)}" r="{r.random():.2f}" fill="white"/>'
for j,c in enumerate(['#645979','#464762','#2c3852','#18273c','#101c30']):
 y=129+j*27
 points=[]
 for x in range(350,1320,10):
  y=max(65+j*25,min(145+j*25,y+r.randint(-10,10)))
  points.append((x,int(y-abs(1040-x)*.095)))
 art+=f'<polygon points="350,250 '+ ' '.join(f'{x},{v}' for x,v in points)+f' 1320,250" fill="{c}"/>'
 if j>1:
  for x,v in points:
   h=r.randint(8,16)*(j-1)*(1+abs(x-1030)/210)
   art+=f'<g transform="translate({x} {v+6}) scale({h/100:.2f})"><path fill="{c}" d="M0 -100L-10 -60 -5 -62 -16 -33 -9 -38 -22 0H22L9 -38 16 -33 5 -62 10 -60Z"/></g>'
art+='<path d="M877 220V96L887 73L898 96V115H925V93L935 69L946 93V210Z M898 115V74L912 36L925 74V115Z" fill="#19273b"/><path stroke="#ffce86" stroke-width="3" d="M911 78v9M888 100v7M934 99v7"/><rect width="1300" height="240" fill="url(#fade)"/></svg>'
read=lambda f:Path(f).read_text()
import base64
def inline(name):
    path=Path("assets")/name
    mime="image/webp" if name.endswith(".webp") else "font/woff"
    return "url(data:"+mime+";base64,"+base64.b64encode(path.read_bytes()).decode("ascii")+")"
css='\n'.join(read(x+'.css') for x in ['style','report','market','studios'])
for f in Path('assets').iterdir():
    if f.suffix in ['.webp','.woff']:
        css=css.replace('url('+f.name+')',inline(f.name))
license_text='\n'.join(f.read_text() for f in sorted(Path('assets').glob('*OFL.txt')))
scripts=[read(f+'.js') for f in ['engine','ui','routes','winter','semantic']]
for key,name in [('danielResult','daniel'),('readerSample','readers'),('storyTags','scene-tags')]:
    scripts.append('const '+key+'='+read('experiments/'+name+'.json').replace('<','\\u003c')+';')
scripts.extend(read(f+'.js') for f in ['market','market-ui','panel','report','wizard','blueprint','studios'])
Path('index.html').write_text('''<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#07111e"><title>Story S · Сценарная студия</title><style>'''+css+'''</style></head><body><div id="app"></div><dialog id="dlg"></dialog><div id="toast" role="status"></div><template id="land">'''+art+'''</template><template id="winterArt">'''+paint()+'''</template><script>'''+'\n'.join(scripts)+'</script><template id="fontLicenses">'+license_text.replace('<','&lt;')+'</template></body></html>',encoding='utf-8')
