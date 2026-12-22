"""Draw the winter panorama as a standalone SVG embedded in the page."""
from random import Random
from math import sin
def paint():
    r=Random(29)
    img=['''<svg viewBox="0 0 1280 245" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
    <defs>
    <linearGradient id="twilight" x2="0" y2="1"><stop stop-color="#17273e"/><stop offset=".38" stop-color="#645f80"/><stop offset=".61" stop-color="#ffbd9c"/><stop offset="1" stop-color="#624564"/></linearGradient>
    <linearGradient id="frost" x2="0" y2="1"><stop stop-color="#ac8fa1"/><stop offset="1" stop-color="#27395a"/></linearGradient>
    <radialGradient id="glow"><stop stop-color="#ffd79c" stop-opacity=".75"/><stop offset="1" stop-color="#ffc892" stop-opacity="0"/></radialGradient>
    <linearGradient id="shadow"><stop stop-color="#152131"/><stop offset=".27" stop-color="#152131"/><stop offset=".44" stop-color="#152131" stop-opacity=".94"/><stop offset=".71" stop-color="#152131" stop-opacity="0"/></linearGradient>
    <path id="fir" d="M-1 1L-1 -10 -21 -7 -12 -15 -16 -14 -9 -25 -19 -22 -11 -30 -14 -29 -7 -42 -14 -39 -7 -50 -10 -49 -5 -63 -9 -60 -4 -72 -6 -72 0 -100 4 -78 3 -79 10 -60 5 -63 11 -49 7 -50 15 -39 9 -41 17 -28 13 -30 21 -21 10 -24 18 -13 13 -15 24 -7 1 -10 1 1Z"/>
    </defs>
    <rect width="1280" height="245" fill="url(#twilight)"/>
    <circle cx="982" cy="99" r="205" fill="url(#glow)"/>
    <circle cx="982" cy="99" r="68" fill="#ffdfb5"/>
    ''']
    for i in range(5):
        x=r.randint(690,1210);y=r.randrange(52,117)
        img.append(f'<path d="M{x} {y}q100 -6 225 0l-112 1z" fill="#faf4ed" opacity=".18"/>')
    for j,color in enumerate(['#796781','#5c5975','#414969','#303952']):
        pts=[]
        for x in range(360,1300,6):
            y=int(119+13*j+14*sin(x*.019+1.2*j)+7*sin(x*.043)+r.random()*5+(-25 if x>1200 else 0))
            pts.append(f'{x},{y}')
        img.append(f'<polygon points="360,245 {" ".join(pts)} 1300,245" fill="{color}"/>')
    def fir(x,y,h,c):
        img.append(f'<use href="#fir" fill="{c}" transform="translate({x} {y}) scale({h/100:.2f})"/>')
    for x in range(500,1290,6):
        fir(x,int(168+8*sin(x*.026)),r.randint(8,28),'#2b354f')
    img.append('<rect x="410" y="164" width="900" height="85" fill="url(#frost)"/>')
    for i in range(43):
        x=r.randint(900,1020);y=r.randint(164,214)
        img.append(f'<path d="M{x} {y}h{r.randrange(6,74)}" stroke="#ffc198" opacity=".25"/>')
    img.append('''<path d="M400 126L923 171 885 179 957 187 800 222 1020 245H400Z" fill="#667895"/>
    <path d="M1279 136Q879 167 1094 193L864 245H1280Z" fill="#8290aa"/>
    <path d="M1280 154L1042 174 1153 197 985 245H1280Z" fill="#334761"/>
    <path d="M420 146L902 183 724 213 929 245H420Z" fill="#24334b"/>''')
    for x,y,z in [(1120,167,1),(1075,169,.66),(1160,164,.8)]:
        img.append(f'<g transform="translate({x} {y}) scale({z})"><path fill="#212941" d="M-20 0V-20L0 -40 22 -20V0Z"/><path d="M-26 -18L0 -44 26 -18" stroke="#c6c2cf" stroke-width="4" fill="none"/><rect x="-6" y="-18" width="10" height="11" fill="#ffb576"/></g>')
    for x in range(430,864,13):fir(x,190+r.randint(-6,13),r.randint(36,107),'#182b43')
    for x in range(1190,1315,19):fir(x,205,r.randint(100,230),'#18263c')
    for x in range(440,775,34):fir(x,245,r.randint(140,300),'#101c2a')
    for x,y in [(923,209),(919,216),(909,219),(906,225),(894,231),(890,239)]:
        img.append(f'<ellipse cx="{x}" cy="{y}" rx="2" ry="1.4" fill="#21344c"/>')
    img.append('''<g transform="translate(930,203)"><path d="M-4 -5L-3 2M3 -5L4 2" stroke="#152137" stroke-width="3"/><path d="M-8 -38Q-10 -55 0 -58Q10 -57 8 -41Q22 -33 32 -11L18 -14 12 -4 -14 -4Z" fill="#752e3a"/><path d="M0 -45L-4 -6 -15 -5 -11 -36Z" fill="#402037"/><path d="M-7 -41Q3 -46 8 -41L14 -33 29 -16 9 -25Z" fill="#cc5d4f"/></g>''')
    for i in range(205):
        img.append(f'<circle cx="{r.randint(500,1280)}" cy="{r.randrange(240)}" r="{r.uniform(.3,1.35):.1f}" fill="#fff6df" opacity="{r.uniform(.22,.93):.1f}"/>')
    img.append('<rect width="1280" height="245" fill="url(#shadow)"/></svg>')
    return ''.join(img)
