const Desk=(()=>{
 const B=Blueprint, icons={
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 game:'M8 7h8q4-1 5 5l1 5q0 5-5 0l-2-2H9l-2 2q-5 5-5 0l1-5q1-6 5-5M6 11h4m-2-2v4m7-1h.1m2-2h.1',
 screen:'M3 8h18v13H3zM3 8l-1-4 18-3 1 4zM6 4l3 3m3-4 3 3m-5 5 5 3-5 3z',
 arrow:'M4 12h16m-7-7 7 7-7 7',left:'M20 12H4m7 7-7-7 7-7',down:'M12 3v12M6 10l6 6 6-6M4 16v5h16v-5',
 folder:'M3 6V4h7l2 3h9v13H3V6Zm0 4h18',plus:'M4 12h16M12 4v16',
 pen:'M3 21l7-7m-3 3c0-9 6-15 15-15-1 10-7 15-15 15Zm1-1 9-9m-4 5h6',
 user:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21a8 7 0 0 1 16 0',
 heart:'M12 21C9 18 2 13 2 8a5.4 5.4 0 0 1 10-2A5.4 5.4 0 0 1 22 8c0 5-7 10-10 13Z',
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16',
 path:'M5 8a2 2 0 1 1 0-4 2 2 0 0 1 0 4m14 12a2 2 0 1 1 0-4 2 2 0 0 1 0 4M7 6h9a3 3 0 0 1 0 6H8a3 3 0 0 0 0 6h9',
 graph:'M2 13h5l3-10 4 18 3-8h5',audio:'M2 9v6m4-9v12m4-16v20m4-16v12m4-14v16m4-11v6',
 play:'M6 3l14 9-14 9z',pause:'M8 4v16m8-16v16',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 film:'M3 4h18v16H3zM7 4v16m10-16v16M3 8h4m-4 4h18M3 16h4M17 8h4m-4 8h4',star:'M12 2c1.5 7 3 8.5 10 10-7 1.5-8.5 3-10 10-1.5-7-3-8.5-10-10C9 10.5 10.5 9 12 2Z',
 gear:'M3 6h4m4 0h10M3 18h9m4 0h5M3 12h12m4 0h2M7 4h4v4H7zM15 10h4v4h-4zM12 16h4v4h-4z'
 };
 const I=(i,n=20)=>`<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[i]}"/></svg>`;
 const kinds=['book','game','screen'],title=['Мастер книги','Игровая студия','Экран и звук'];
 const navIcons=[['pen','user','heart','path','map'],['game','gear','graph','path','map'],['screen','film','audio','grid','play']];
 const key='story-s:studios:5',app=()=>$('#app');
 const btnD=(label,fn,c='')=>`<button ${c==='ss-project'?'title="Мои проекты и импорт JSON" aria-label="Мои проекты" ':''}class="${c}" type="button" onclick="Desk.${fn}">${label}</button>`;
 const pad=n=>String(n).padStart(2,'0');
 let bank=[[],[],[]],d,k=0,at=0,item=0,stored=true,tick=0,elapsed=0;
 try{
  const data=JSON.parse(localStorage.getItem(key));
  if(data&&Array.isArray(data)&&data.length===3&&data.every((arr,i)=>Array.isArray(arr)&&arr.every(x=>B.checked(x).kind===i)))bank=data;
  if(!bank[0].length){
   const old=JSON.parse(localStorage.getItem('story-os:book-wizard:1'));
   if(old?.premise)bank[0].push(B.checked({...B.blank(0),genre:old.genre,premise:old.premise,choices:old.choices.map(({text,kind})=>({text,kind})),title:'Черновик из мастера 0.4'}))
  }
 }catch{stored=false}
 const aim=(sel,v)=>{const node=$(sel);if(node)node.textContent=v};
 function save(){
  try{localStorage.setItem(key,JSON.stringify(bank));stored=true}catch{stored=false}
  aim('#sSaved',stored?'Сохранено в браузере':'Сохраните копию в JSON');
 }
 function stop(){
  const active=tick;clearInterval(tick);tick=0;
  if(active&&$('#playhead')){const el=$('.ss-bottom .ss-main');if(el)el.innerHTML=I('play')+'Пуск'}
 }
 function top(){scrollTo(0,0)}
 const close=()=>{if($('#dlg').open)$('#dlg').close()};
 const pageName=()=>d.title.trim()||['Новая книга','Новая игра','Новый сценарий'][k];
 const brand=`<span class="ss-brand">Story <em>S</em></span>`;
 function home(){
  stop();close();top();d=null;
  app().innerHTML=`<div class="ss-home">
   <div class="ss-cover"><div class="ss-welcome">
   <div class="ss-cap"><i></i>Сценарная студия<i></i></div>
   <h1 aria-label="Story S">Story <em>S<svg viewBox="0 0 90 115" aria-hidden="true"><path d="M-6 103C40 95 83 65 77 32C73 13 64 11 49 5" stroke="currentColor" fill="none" stroke-width=".65"/><path d="M75 41q1 11 9 12-9 1-10 12-1-11-9-12 9-1 10-12M68 17q0 6 5 7-5 1-5 7-1-6-5-7 5-1 5-7"/></svg></em></h1>
   <p>Одна идея. Три способа рассказать историю.</p></div></div>
   <div class="ss-gate"><div class="ss-rule"><i></i>${I('star',17)}<i></i></div>
   <div class="ss-doors">${B.titles.map((t,i)=>`<button type="button" class="ss-door ${kinds[i]}" onclick="Desk.open(${i})" aria-label="${t}">
     <span class="ss-image"></span><span class="ss-key">${I(kinds[i],24)}</span>
     <span class="ss-door-caption"><span><strong>${t}</strong><span>${B.tfa[i]}</span></span><span class="ss-go">${I('arrow',21)}</span></span>
   </button>`).join('')}</div></div></div>`;
 }
 function open(kind,idx=0){
  k=kind;const list=bank[k];if(!list.length)list.push(B.blank(k));
  d=list.splice(idx,1)[0];item=0;list.unshift(d);save();close();go(0)
 }
 function create(demo=false){
  const x=demo?B.demo(k):B.blank(k);
  if(d&&JSON.stringify(d)===JSON.stringify(B.blank(k)))bank[k].shift();
  bank[k].unshift(x);open(k)
 }
 function go(i){stop();elapsed=0;
  if(k===1||![1,2].includes(i)||![1,2].includes(at))item=0;
  at=i;draw();top()
 }
 function back(){if(d){draw();top()}else home()}
 function more(){
  stop();modal('Инструменты',`<div class="stack">
  ${btnD(I('star')+' Открыть пример в новой копии','create(true)')}
  ${btnD('Перенести замысел в редактор развилок','bridge()')}
  <small>Новый проект в расширенном редакторе получит замысел и контекст студии. Сохранённые здесь решения останутся на месте.</small>
  ${btnD('Настройки LLM','legacy(6)')}
  ${btnD('Разбор «Следов зимы»','legacy(0)')}
  ${btnD('Литературный рынок · Велена','legacy(7)')}
  ${btnD('Редактор проектов 0.4','legacy(9)')}
  <small>Разбор и рыночная выборка относятся к книге о Велене.</small></div>`)
 }
 function legacy(i){stop();close();top();if(i===9)render();else if(i===0||i===7)Report.winterView(i);else Report.show(i)}
 function bridge(){
  let target=project();target.title=pageName();target.format=k;target.genre=B.genre(d);target.idea=B.plan(d).slice(0,3800);
  if(!k)target.cast=d.cast.map(c=>({name:c.name||'Герой',goal:c.goal,fear:c.fear,line:c.line}));
  if(B.plan(d).length>3800)notice('В редактор взяты первые 3 800 знаков плана.');
  library.unshift(target);close();top();switchTo(0)
 }
 function collection(){stop();modal('Мои проекты · '+B.titles[k],bank[k].map((x,i)=>btnD((i?'':'✓ ')+esc(x.title||'Без названия')+' · '+esc(B.genre(x)),'open('+k+','+i+')')).join('')+btnD('Новый проект','create()','primary')+btnD('Открыть пример','create(true)')+'<label>Импорт проекта Story S · JSON<input id="sImport" type="file" accept=".json" onchange="Desk.load(this.files[0])"></label><small id="sErr" role="alert"></small>')}
 async function load(file){
  if(!file)return;
  try{if(file.size>8000000)throw Error('Предельный размер — 8 МБ.');
   const x=B.checked(JSON.parse(await file.text()));bank[x.kind].unshift(x);open(x.kind)
  }catch(err){aim('#sErr','Файл не открыт. Проверьте JSON проекта Story S 0.5.')}
 }
 function files(){stop();modal('Экспорт · '+esc(pageName()),btnD('Скачать '+['план книги','сценарий игры','монтажный план'][k]+' · TXT','download(false)','primary')+btnD('Скачать проект · JSON','download(true)')+'<small>В JSON сохраняются все настройки. Для восстановления откройте «Мои проекты» → «Импорт проекта».</small>')}
 function download(json){Report.out('Story-S-'+kinds[k]+(json?'.json':'.txt'),json?JSON.stringify(d,null,2):B.plan(d),json?'application/json':'text/plain');close()}
 function target(name){
  const [type,key]=name.split('.');
  return key?[type==='c'?d.cast[item]:type==='s'?d.shots[item]:d.curve,key]:[d,name]
 }
 const get=name=>{const [obj,id]=target(name);return obj[id]};
 function type(el,commit=false){
  const [obj,id]=target(el.dataset.key);
  let value=el.value;
  if(['number','range'].includes(el.type)){
   if(!commit&&(value===''||!el.validity.valid))return;
   value=Math.min(+el.max,Math.max(+el.min,Math.round(+value||+el.min)));if(commit)el.value=value;
  }
  obj[id]=value;save();aim('#sProject',pageName());
  if(el.type==='range')aim('#v'+el.id,value);
  if(k===1&&at===2)$('#curve').innerHTML=curve();
  if(k===2){
   aim('#sTime',B.time(B.total(d))+' / '+B.time(d.target));
   if($('#timing'))$('#timing').innerHTML=durationInfo();
   if(commit&&id==='genre')draw()
  }
 }
 function input(name,label,hint='',rows=0,limit=500){
  let a=`id="i${name.replace('.','_')}" data-key="${name}" placeholder="${esc(hint)}" oninput="Desk.type(this)"`;
  return `<label>${label}${rows?`<textarea ${a} rows="${rows}" maxlength="${limit}">${esc(get(name))}</textarea>`:`<input ${a} maxlength="${limit}" value="${esc(get(name))}">`}</label>`
 }
 function pick(name,label,options,values=options){
  return `<label>${label}<select data-key="${name}" id="i${name.replace('.','_')}" onchange="Desk.type(this,true)">${options.map((x,i)=>`<option value="${esc(values[i])}" ${get(name)===values[i]?'selected':''}>${esc(x)}</option>`).join('')}</select></label>`
 }
 function numInput(name,label,min,max,range=false){
  const id='i'+name.replace('.','_');
  return `<label>${label} ${range?'<b id="v'+id+'">'+get(name)+'</b>':''}<input type="${range?'range':'number'}" data-key="${name}" min="${min}" max="${max}" id="${id}" value="${get(name)}" oninput="Desk.type(this)" onchange="Desk.type(this,true)"></label>`;
 }
 const pair=(...x)=>'<div class="ss-pair">'+x.join('')+'</div>';
 const next=(i,label)=>btnD(label+I('arrow',17),'go('+i+')','ss-main');
 const bottom=(actions,back='')=>`<div class="ss-bottom">${back||'<span></span>'}${actions}</div>`;
 const heading=(label,sub='')=>`<div class="ss-head"><div class="ss-over">${['Лист','Этап','Блок'][k]} ${pad(at+1)} &nbsp; / &nbsp; 05</div><h2>${label}</h2>${sub?'<p>'+sub+'</p>':''}</div>`;
 function draw(){
  if(!d)return home();
  const tabs=B.tabs[k],body=k===0?book():k===1?game():screen();
  const rail=`<div class="ss-nav" role="navigation" aria-label="Разделы студии">${tabs.map((v,i)=>`<button type="button" onclick="Desk.go(${i})" aria-current="${at===i?'page':'false'}">${I(navIcons[k][i])}<span>${v}</span></button>`).join('')}</div>`;
  const art=`<div class="ss-banner"><div class="ss-image"></div><div class="ss-banner-ink"><div class="ss-over">${['Рукопись','Сценарий игры','Сценарий и монтаж'][k]}</div><h1>${title[k]}</h1></div></div>`;
  const foot=`<div class="ss-resume"><span>${I('folder',16)}<span id="sSaved">${stored?'Сохранено в браузере':'Сохраните копию в JSON'}</span></span><span>${k===2?'<span id="sTime">'+B.time(B.total(d))+' / '+B.time(d.target)+'</span>':(k?'Квесты':'Главы')+' · '+d.choices.length+' / 5'}</span></div>`;
  app().innerHTML=`<div class="ss-desk ${kinds[k]}"><div class="ss-wrap">
    <div class="ss-toolbar">
    ${btnD(I('left',18)+brand,'home()','ss-homebtn')}<div class="ss-tasks">
    ${btnD(I('folder',17)+'<span id="sProject">'+esc(pageName())+'</span>','collection()','ss-project')}
    ${btnD(I('plus',17)+'Создать','create()')}
    ${btnD(I('down',17)+'Экспорт','files()')}
    ${btnD(I('gear',17)+'Инструменты','more()')}</div></div>
    <div class="ss-content">
     <div class="ss-side">${art}${rail}${!k?'<div class="ss-mini">'+btnD('Разбор Велены '+I('arrow',16),'legacy(0)')+btnD('Литературный рынок '+I('arrow',16),'legacy(7)')+'</div>':''}</div>
     <div class="ss-sheet"><div class="ss-page">${body}</div>${foot}</div>
    </div>
   </div></div>`;
  if(k===2&&at===4)updatePlayer()
 }
 const example=()=>btnD(I('star',16)+' Открыть пример','create(true)','ss-lite');
 const titleField=()=>input('title',['Название книги','Название игры','Название проекта'][k],['Рабочее название','Название игрового мира','Рабочее название'][k],0,160);
 const premise=()=>input('premise',['Замысел','Идея игры','Логлайн'][k],['Чего хочет герой? Что мешает ему это получить?','Что делает игрок и какие последствия меняют мир?','Кто герой, к чему он стремится и чем рискует?'][k],4,2500);
 function characterNav(){
  return '<div class="ss-pills">'+d.cast.map((c,i)=>btnD(esc(c.name||'Герой '+(i+1)),'choose('+i+')',i===item?'current':'')).join('')+btnD('+ Персонаж','addItem()')+'</div>'
 }
 function book(){
  if(!at)return heading('С чего начинается история?')+
    pair(titleField(),pick('genre','Жанр',B.gen,B.genres))+premise()+
    pair(pick('form','Форма',['Роман','Повесть','Рассказ','Цикл книг','Новелла']),pick('point','Повествование',['От третьего лица','От первого лица','От нескольких героев','От второго лица']))+
    '<details><summary>Авторский канон</summary>'+input('canon','Какие события и правила нельзя менять?','Факты мира, запреты и опорные точки финала',3,3000)+'</details>'+
    bottom(next(1,'К персонажам'),example());
  if(at===1)return heading('Действующие лица')+characterNav()+
    pair(input('c.name','Имя','Имя персонажа',0,90),input('c.role','Роль в истории','Союзник, соперник, наставник'))+
    input('c.goal','Цель','Какого результата он добивается?',2)+pair(input('c.fear','Страх','Что он боится потерять?',2),input('c.line','Граница','На что он не готов пойти?',2))+
    bottom(next(2,'Психология героя'),d.cast.length>1?btnD('Удалить персонажа','remove()'):'');
  if(at===2)return heading('Внутренняя перемена')+characterNav()+
    input('c.belief','Убеждение в начале','Во что персонаж верит, даже когда ошибается?',2)+
    input('c.test','Испытание','Какое событие заставит его усомниться в этом?',2)+
    input('c.change','Перемена к финалу','Какой поступок покажет, что герой изменился?',2)+
    bottom(next(3,'К развитию сюжета'),btnD('Персонажи','go(1)'));
  return branching()
 }
 function curve(){
  const y=v=>142-23*v;
  const pts=d.curve.map((v,i)=>[40+128*i,y(v)]);
  return `<svg class="ss-chart" role="img" aria-label="График напряжения по пяти этапам" viewBox="0 0 592 165">
   <defs><linearGradient id="gfill" x2="0" y2="1"><stop stop-color="#40daff" stop-opacity=".34"/><stop offset="1" stop-color="#40daff" stop-opacity="0"/></linearGradient></defs>
   ${[1,2,3,4,5].map(i=>`<path d="M40 ${y(i)}h512" stroke="#214359" stroke-dasharray="3,5"/>`).join('')}
   <polygon points="40,146 ${pts.map(x=>x.join(',')).join(' ')} 552,146" fill="url(#gfill)"/>
   <polyline points="${pts.map(x=>x.join(',')).join(' ')}" fill="none" stroke="#69ddff" stroke-width="3"/>
   ${pts.map(([x,v],i)=>`<circle cx="${x}" cy="${v}" r="5" fill="#d1faff"/><text x="${x}" y="${v-10}" text-anchor="middle" font-size="13" fill="#a6efff">${d.curve[i]}</text><text x="${x}" y="158" font-size="12" text-anchor="middle" fill="#92aabd">${Math.round(d.minutes*(i+1)/5)} мин</text>`).join('')}</svg>`
 }
 function game(){
  if(!at)return heading('Концепция игры')+pair(titleField(),pick('genre','Жанр',B.gtypes))+premise()+
  pair(pick('platform','Платформа',['ПК','Консоль','Смартфон','Браузер','Несколько платформ']),pick('party','Режим',['Один игрок','Кооператив','Команда']))+
  bottom(next(1,'Настроить геймплей'),example());
  if(at===1)return heading('Игроки и механики')+pair(input('player','Целевая аудитория','Кому интересен этот мир?'),pick('experience','Опыт',['Широкая аудитория','Новички','Опытные игроки']))+
   input('loop','Игровой цикл','Какие действия повторяет игрок, чтобы продвигаться?',2)+
   input('resource','Ограниченный ресурс','Энергия, провизия, время…',0,65)+
   pair(input('win','Условие победы','Когда цель достигнута?',2),input('fail','Цена поражения','Что теряет игрок?',2))+
   bottom(next(2,'К динамике'),btnD('Концепция','go(0)'));
  if(at===2)return heading('Ритм прохождения','Меняйте напряжение от 1 до 5. Эпизоды занимают равные доли сессии.')+
   numInput('minutes','Длительность сессии в минутах',5,180,true)+'<div id="curve">'+curve()+'</div><div class="ss-sliders">'+B.beats[1].map((t,i)=>numInput('v.'+i,t,1,5,true)).join('')+'</div>'+
   bottom(next(3,'К квестам'),btnD('Игроки и механики','go(1)'));
  return branching()
 }

 function metrics(){
  if(!k)return '';
  const counts=B.counters(d);
  return '<div class="ss-stats">'+['Улики','Доверие',d.resource||'Запас'].map((x,i)=>'<span>'+esc(x)+' <b>'+counts[i]+'</b></span>').join('')+'</div>'
 }
 // A stored Velena link is valid only while every text and edge still matches.
 function velena(){
  if(k!==0||d.genre!=='slavic'||d.premise!==winter.intro||d.canon!==B.demo(0).canon)return null;
  const graph=Meaning.apply(structuredClone(winter),danielResult);
  const model=RouteModel.solver(graph,[40,35,25],3,[]);
  let prev;
  for(const c of d.choices){
   if(!model.choices(prev).includes(c.node)||model.at(c.node).body!==c.text)return null;
   prev=c.node
  }
  return {model,prev}
 }
 function readAhead(i){
  const route=velena();if(!route)return;
  const {model,prev}=route,step=model.rank(prev)[i];
  modal('Чтение вперёд · '+step.seq.length+' из '+(5-d.choices.length),'<div class="stack">'+step.seq.map(id=>'<div><b>'+esc(model.at(id).title)+'</b><p>'+esc(model.at(id).body)+'</p></div>').join('')+'<small>Черновой путь по оценкам Даниэль. Выбор пока открыт.</small></div>')
 }
 function proposals(plan=null,route=null){
  if(k)return B.quests(d);
  plan??=BookWizard.suggest(d);const hero=d.cast[0];
  const guides=[hero.goal,hero.fear,hero.test,hero.line,hero.change];
  const tip=guides[d.choices.length];
  route??=velena();
  if(route){
   const {model,prev}=route;
   const panel=ReaderLab.panel('all');
   return model.rank(prev).map(r=>{
    const x=model.at(r.id);
    return {text:x.body,title:x.title,kind:'custom',node:x.id,effect:x.reason,tip,
     market:'В отзывах · '+ReaderLab.tags[x.id].map(t=>ReaderLab.labels[t]+' '+panel.stats[t].p.toFixed(1).replace('.',',')+'%').join(' · ')}
   })
  }
  return plan.opts.map((v,i)=>{
   const m=plan.market.signals[i];
   return {...v,effect:v.connect+'. '+v.consequence,tip,market:m?ReaderLab.labels[m.theme]+' · '+m.p.toFixed(1).replace('.',',')+'% упоминаний'+(plan.market.preferred===i?' · чаще в обоих срезах':''):''};
  })
 }
 function branching(){
  const n=d.choices.length,ends=n===5,labels=B.beats[k];
  if(at===4||ends){
   const history=d.choices.map((x,i)=>`<div class="ss-row"><span class="ss-serial">${pad(i+1)}</span><div><b>${labels[i]}</b><p>${esc(x.text)}</p></div>${btnD('Изменить','revise('+i+')','ss-lite')}</div>`).join('');
   return heading(k?'Путь игрока':'Карта решений',B.genre(d)+' · '+n+' из 5')+metrics()+
    '<div class="ss-linked">'+(history||'<p>Здесь появятся принятые решения.</p>')+'</div>'+
    (k&&ends?'<div class="ss-tip">'+esc(B.ending(d))+'</div>':'')+
    bottom(ends?btnD('Скачать план '+I('down',17),'download(false)','ss-main'):next(3,n?'Продолжить':'Начать'),n?btnD('Отменить ход','undo()'):'')+
    (ends?'<small>Готовый план можно взять за основу для следующей редакции.</small>':'')
  }
  if(!d.premise.trim())return heading(k?'Квесты':'Развитие сюжета')+'<p>Сначала добавьте замысел на первом шаге или откройте пример.</p>'+bottom(next(0,'К замыслу'),example());
  const route=velena(),extra=!k?BookWizard.suggest(d):null;
  const opts=proposals(extra,route),cast=d.cast?.[0];
  let helper='',explanation=k?'':extra.evidence;
  if(route){
   const {model,prev}=route;
   const best=h=>esc(model.at(model.rank(prev,h)[0].id).title);
   const depth=Math.min(3,5-n);
   helper='<div class="ss-forecast"><div><small>Ближайший ход</small><b>'+best(1)+'</b></div>'+
    (depth>1?'<div><small>На '+depth+' шага вперёд</small><b>'+best(depth)+'</b></div>':'')+'</div>';
   explanation='<small>Для Велены использованы 24 сцены и 38 переходов. Рекомендации опираются на оценки Даниэль. Проценты показывают среднюю по книгам долю упоминаний каждой темы в 269 фрагментах отзывов LiveLib по 28 книгам. Они не влияют на этот выбор.</small>'+btnD('Открыть рыночный эксперимент','legacy(7)');
  }
  const reference=n?d.choices.at(-1).text:d.premise;
  const intro=k?`<div class="ss-tip">Напряжение ${d.curve[n]} / 5 · ${Math.round(d.minutes*n/5)}–${Math.round(d.minutes*(n+1)/5)} мин · ${esc(d.experience)}<br>${d.loop?esc(d.loop)+'<br>':''}${d.curve[n]>=4?'Дайте игроку ограниченное время или добавьте цену ошибки.':d.curve[n]<=2?'Оставьте место для исследования и разговора.':'Предложите проверить освоенное действие в новых условиях.'}</div>`:
   (opts[0].tip?'<p class="ss-tip">'+esc(cast.name||'Герой')+' · '+['Цель','Страх','Испытание','Граница','Перемена'][n]+' — '+esc(opts[0].tip)+'</p>':'');
  return heading(labels[n],(k?'Квест ':'Глава ')+(n+1)+' из 5 · '+(k?'Выберите действие игрока':'Выберите событие или напишите своё'))+metrics()+
   '<p class="ss-prior">'+esc(reference)+'</p>'+intro+helper+
   '<div class="ss-options'+(route?' ss-paths':'')+'">'+opts.map((v,i)=>`<div class="ss-move"><b>${pad(i+1)}. ${esc(v.title)}</b><p>${esc(v.text)}</p><small>${esc(v.effect)}</small>
    ${v.market?'<small>'+esc(v.market)+'</small>':''}
    ${route?btnD('Читать путь','readAhead('+i+')'):''}
    ${v.disabled?'<small>Запас исчерпан</small>':btnD('Выбрать '+I('arrow',15),'pick('+i+')')}</div>`).join('')+'</div>'+
   '<details'+(d.draft?' open':'')+'><summary>Свой ход</summary>'+input('draft','Событие',k?'Действие игрока и его последствия':'Что произойдёт?',3,2000)+
   (k?'<small>Авторское событие не меняет счётчики.</small>':route?'<small>После своего хода вы перейдёте к свободному плану. Вернуться к подсказкам по Велене можно отменой хода.</small>':'')+btnD('Принять свой ход','custom()','ss-main')+'</details>'+
   bottom(next(4,k?'Путь игрока':'Карта решений'),n?btnD('Отменить ход','undo()'):'')+
   explanation+(route?'':
   '<small>Варианты составлены по правилам. Проверьте, как они связаны с вашим замыслом.</small>')
 }
 function commit(x){if(d.choices.length>=5)return;d.choices.push(x);d.draft='';save();go(3)}
 function undo(){d.choices.pop();save();go(3)}
 function revise(i){
   d=structuredClone(d);d.draft=d.choices[i].text;d.choices.length=i;
  d.title=pageName().slice(0,149)+' · вариант';bank[k].unshift(d);save();go(3);notice('Исходный путь сохранён в «Моих проектах».')
 }
 function durationInfo(){
  const diff=d.target-B.total(d),x=d.shots[item],speech=B.spoken(x.voice,d.speed);
  return `<div class="ss-status"><span>Сцены <b>${B.time(B.total(d))}</b> / ${B.time(d.target)}</span><span>${diff===0?'Точно по плану':(diff>0?'Осталось ':'Превышение ')+B.time(Math.abs(diff))}</span>
   ${speech&&at===2?'<span class="'+(speech>x.seconds?'hot':'')+'">Речь ≈ '+speech+' с'+(speech>x.seconds?' · длиннее сцены':'')+'</span>':''}</div>`
 }
 const shotLabel=(x,i)=>x.title.trim()||'Сцена '+(i+1);
 function screen(){
  const x=d.shots[item],audio=B.audio(d);
  if(at===0)return heading('Замысел постановки')+pair(titleField(),pick('genre','Формат',B.stypes))+premise()+
   pair(numInput('target','Плановая длина в секундах',1,36000),audio?numInput('speed','Скорость речи, слов/мин',60,220):pick('ratio','Формат кадра',['16:9','9:16','2.39:1','4:3','1:1']))+
   input('tone','Атмосфера','Свет, темп, эмоция, звуковая среда')+bottom(next(1,'К сценам'),example());
  const timing='<div id="timing">'+durationInfo()+'</div>';
  if(at<3)return heading(at===1?(audio?'Звуковые сцены':'Постановка сцен'):'Реплики и звуковой план')+
    '<div class="ss-pills">'+d.shots.map((a,i)=>btnD(pad(i+1),'choose('+i+')',i===item?'current':'')).join('')+btnD('+ Сцена','addItem()')+'</div>'+
    pair(input('s.title','Сцена','Название сцены',0,120),numInput('s.seconds','Длительность, с',1,36000))+
    (at===1?input('s.place',audio?'Где слышно действие?':'Место и время','Локация, время суток')+
    (audio?input('s.sound','Звуковое действие','Что даст слушателю понять, где он?',4,2500):input('s.picture','Что видит зритель?','Действие, крупность, движение камеры',4,2500)+pick('s.transition','Переход',['Склейка','Наплыв','Затемнение','Резкий обрыв','Без перехода'])):
    pair(input('s.speaker','Кто говорит','Герой или диктор'),numInput('speed','Темп речи, слов/мин',60,220))+
    input('s.voice','Реплика или закадровый текст','Текст для озвучивания',3,4000)+input('s.sound','Звуки и музыка','Шумы, музыка, тишина',2,2500))+
    timing+bottom(btnD(at===1?'Голос и звук →':'Монтажный план →',at===1?'voice()':'go(3)','ss-main'),d.shots.length>1?btnD('Удалить сцену','remove()'):'');
  if(at===3){
   let n=0;
   return heading('Монтажный план',d.genre+' · '+(audio?'Только звук':d.ratio))+timing+
   '<div class="ss-linked">'+d.shots.map((t,i)=>`<div class="ss-row"><span class="ss-tc">${B.time(n)}<br>${B.time(n+=t.seconds)}</span>
   <div><b>${esc(shotLabel(t,i))}</b><p>${esc([t.place,!audio&&t.picture,t.voice,t.sound].filter(Boolean).join(' · '))}</p>
   <small>${B.spoken(t.voice,d.speed)>t.seconds?'Реплика длиннее сцены':audio?'Звук':esc(t.transition)}</small></div>
   <div class="ss-inline">${i?btnD('↑','move('+i+',-1)'):''}${i<d.shots.length-1?btnD('↓','move('+i+',1)'):''}${btnD('Правка','shot('+i+')')}</div></div>`).join('')+'</div>'+
    bottom(next(4,'Смотреть'),btnD('Подогнать под '+B.time(d.target),'fit()'));
  }
  return heading('Читка по времени','Текстовый просмотр с таймером. Звуковые ремарки показаны на экране.')+
   '<div class="ss-monitor"><div class="ss-screen-head"><span id="shotnum"></span><span id="shotclock"></span></div><div id="shotBody"></div></div>'+
   '<input type="range" aria-label="Позиция воспроизведения" id="playhead" min="0" max="'+B.total(d)+'" value="'+elapsed+'" oninput="Desk.seek(+this.value)">'+
   bottom(btnD(I(tick?'pause':'play')+(tick?'Пауза':'Пуск'),'play()','ss-main'),btnD('К началу','seek(0)'))+btnD('Вернуться к монтажу','go(3)')
 }
 function updatePlayer(){
  let start=0,i=0;
  while(i<d.shots.length-1&&elapsed>=start+d.shots[i].seconds)start+=d.shots[i++].seconds;
  const x=d.shots[i];
  aim('#shotnum',pad(i+1)+' / '+pad(d.shots.length));
  aim('#shotclock',B.time(elapsed)+' / '+B.time(B.total(d)));
  $('#playhead').value=elapsed;
  $('#shotBody').innerHTML='<strong>'+esc(shotLabel(x,i))+'</strong><p>'+esc(x.place)+'</p>'+
    (B.audio(d)?'':'<p>'+esc(x.picture)+'</p>')+(x.voice?'<p>'+esc(x.speaker)+'<br>«'+esc(x.voice)+'»</p>':'')+'<small>'+esc(x.sound)+'</small>'
 }
 function play(){
  if(tick){stop();draw();return}
  if(elapsed>=B.total(d))elapsed=0;
  const start=Date.now()-elapsed*1000;
  tick=setInterval(()=>{if(!$('#playhead'))return stop();elapsed=Math.min(B.total(d),Math.floor((Date.now()-start)/1000));
   if(elapsed>=B.total(d)){stop();draw()}else updatePlayer()},250);
  draw()
 }
 function addItem(){
  const list=k===0?d.cast:d.shots;
  if(list.length>=(k===0?40:100))return notice('Достигнут предел для этого проекта.');
  list.push(k===0?{...B.who(),role:'Второй план'}:B.shot());item=list.length-1;save();draw()
 }
 function remove(){modal(k?'Удалить эту сцену?':'Удалить этого персонажа?',btnD('Удалить','confirmRemove()','primary'))}
 function confirmRemove(){
  const list=k===0?d.cast:d.shots;
  if(list.length>1)list.splice(item,1);item=0;save();close();draw()
 }
 function entry(){
  const h=location.hash;
  if(h==='#velena'||h==='#market')Report.show(h==='#market'?7:0);
  else if(h==='#wizard')BookWizard.show();
  else if(kinds.includes(h.slice(1)))open(kinds.indexOf(h.slice(1)));
  else home();
 }
 return {home,back,readAhead,create,open,go,entry,legacy,more,bridge,files,download,load,collection,type,undo,revise,addItem,remove,confirmRemove,play,
  pick:i=>{const x=proposals()[i];if(x&&!x.disabled)commit({text:x.text,kind:x.kind,...(x.node?{node:x.node}:{})})},
  custom:()=>d.draft.trim()?commit({text:d.draft.trim(),kind:'custom'}):notice('Введите событие.'),
  choose:i=>{item=i;draw()},voice:()=>{at=2;draw();top()},shot:i=>{at=1;item=i;draw();top()},
  fit:()=>{try{B.fit(d);save();draw()}catch(err){notice(err.message)}},
  move:(i,dir)=>{const arr=d.shots;[arr[i],arr[i+dir]]=[arr[i+dir],arr[i]];save();draw()},
  seek:n=>{const running=!!tick;stop();elapsed=n;if(running)draw();else updatePlayer()}
 };
})();
Desk.entry();
