const $=s=>document.querySelector(s),esc=x=>String(x??'').replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]));
const key='story-os:1', server=location.protocol.startsWith('http')&&['localhost','127.0.0.1'].includes(location.hostname);
let trial=null;let library=[],p,tab=0,agent=0,selected=null,timer,stored=true;
try{library=JSON.parse(localStorage.getItem(key)||'[]').filter(valid)}catch{}
if(!library.length)library.push(project(true));
p=library[0];
function notice(msg){clearTimeout(timer);$('#toast').textContent=msg;timer=setTimeout(()=>$('#toast').textContent='',4200)}
function save(){try{localStorage.setItem(key,JSON.stringify(library));stored=true}catch{stored=false;notice('Хранилище недоступно. Скачайте JSON проекта.')}}
const btn=(s,a,c='')=>'<button class="'+c+'" onclick="'+a+'">'+s+'</button>';
const num=v=>String(v).replace('.',',');
const select=(arr,i,action)=>'<select aria-label="Выбор" onchange="'+action+'">'+arr.map((v,j)=>'<option value="'+j+'" '+(j===i?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select>';
const field=(label,id,v='',multi=false)=>'<label>'+label+(multi?'<textarea maxlength="6000" id="'+id+'">'+esc(v)+'</textarea>':'<input maxlength="200" id="'+id+'" value="'+esc(v)+'">')+'</label>';
function modal(title,content){$('#dlg').innerHTML='<div class="stack"><div class="spread"><h2>'+title+'</h2>'+btn('Закрыть','dlg.close()','ghost')+'</div>'+content+'</div>';$('#dlg').showModal()}
function refresh(){trial=null;selected=null;save();render()}
function switchTo(i){p=library[i];library.splice(i,1);library.unshift(p);tab=0;refresh()}
function changeMode(i){p.mode=+i;refresh()}
const limits=()=>Math.min(p.depth,6-p.path.length);
const explain='Оценки по правилам, не прогноз продаж';
function render(){
 const n=p.path.length, list=rank(p),x=list.find(y=>y.id===selected)||list[0];
 $('#app').innerHTML=`<header><div class="row"><div class="brand"><svg width="31" height="31" viewBox="0 0 32 32"><path d="M5 6L16 17L27 6M16 17V29M16 17V3" stroke="#84e1cc" stroke-width="2" fill="none"/><g fill="#84e1cc"><circle cx="5" cy="6" r="3"/><circle cx="27" cy="6" r="3"/><circle cx="16" cy="3" r="3"/><circle cx="16" cy="28" r="3"/></g></svg>STORY <span>S</span></div>${btn('← Студия','Desk.back()','ghost')}${btn('← Итоговый разбор','Report.show()','ghost')}</div>
 <div class="row">${select(library.map(q=>q.demo?'Учебный шаблон 0.1':q.title),0,'switchTo(+this.value)')}${btn('＋ Проект','edit(true)','primary')}${btn('Даниэль','Report.bridge()')}${btn('Файлы','files()')}</div></header>
 <main><section class="hero">${$('#land').innerHTML}<div><div class="eyebrow">${p.demo?'Шаблон 0.1 · ':''}${formats[p.format]} &nbsp; / &nbsp; ${esc(p.genre)}</div><h1>${esc(p.title)}</h1><p>${esc(p.idea)}</p>${btn('Настроить проект','edit(false)')}</div></section>
 <nav>${['Сюжет','Карта','Персонажи','Аналитика','Версии','Чтение'].map((a,i)=>btn(a,'tab='+i+';render()',tab===i?'active':'')).join('')}</nav>
 <div class="stack"><div class="spread"><div class="row">${select(modes,p.mode,'changeMode(this.value)')}<small>${['Вы выбираете каждый ход','Опорные события сохраняются','Приоритет интереса и продолжения'][p.mode]}</small></div>
 <div class="row"><small>Глубина поиска</small><div class="seg">${[1,2,3].map(i=>btn(i,'p.depth='+i+';refresh()',i===p.depth?'on':'')).join('')}</div></div></div>
 ${[()=>studio(list,x),()=>mapView(list),characters,()=>analysisView(list),versions,reader][tab]()}
 <div class="spread"><small>${stored?'Сохранено в браузере':'Скачайте резервную копию'} · Story S · редактор</small><small>${explain}</small></div></div></main>`;
}
function studio(list,x){
 let n=p.path.length;
 if(!x)return '<section class="stack"><h2>Сценарный план готов</h2>'+story(p.path)+'<div class="row">'+btn('Скачать план','download(false)','primary')+btn('Сохранить версию','snapshot()')+btn('Назад','undo()')+'</div></section>';
 return `<div class="rail">${stages.map((a,i)=>btn((i<n?'✓ ':i+1+' · ')+a,'point('+i+')',i===n?'here':'')).join(' › ')}</div>
 <div class="grid"><div class="stack">
 ${n?'<div class="mut">После сцены «'+esc(p.path[n-1].title)+'» · '+btn('Отменить ход','undo()','ghost')+'</div>':''}
 <div class="spread"><h2>${stages[n]} · выберите ход</h2>${btn(p.locks[n]||p.forced?.[n]!=null?'◆ '+esc(p.locks[n]||'Тип закреплён'):'＋ Опорное событие','point('+n+')','ghost')}</div>
 ${[...list].sort((a,b)=>a.kind-b.kind||a.id.localeCompare(b.id)).map(y=>`<button class="branch ${x===y?'sel':''}" aria-pressed="${x===y}" onclick="selected='${y.id}';render()"><span class="letter">${'АБВГ'[+y.id]}</span><div><b>${esc(y.title)}</b>${y===list[0]?'<span class="badge">Лучший маршрут</span>':''}<p>${esc(y.body)}</p></div><div class="score"><small>Сейчас ${y.value}</small><strong>${num(y.avg)}</strong><small>за путь</small></div></button>`).join('')}
 <div class="row">${btn('＋ Свой вариант','customMove()','dash')}${btn('Варианты ИИ','askAI()')}${btn('Сравнить пути','tab=1;render()','ghost')}</div>
 <div class="spread">${btn('Выбрать «'+esc(x.title)+'» →','take('+x.id+')','primary')}${p.mode?btn('Автоплан до финала','preview()'):'<small>Ручной выбор</small>'}</div></div>
 <aside class="panel stack"><div class="spread"><span class="eyebrow">Помощники</span><small>${list.reduce((s,b)=>s+b.count,0)} путей</small></div>
 <div class="tabs">${['Аналитик','Сценарист','Редактор'].map((a,i)=>btn(a,'agent='+i+';render()',agent===i?'active':'')).join('')}</div>
 ${assist(x,list)}</aside></div>`;
}
function assist(x,list){
 const c=p.cast[0],s=x.next,now=rank(p,p.path,1)[0];
 if(agent===1)return '<h3>'+esc(x.title)+'</h3><p>'+cues[p.format][x.kind]+'</p><p>Что готов потерять персонаж '+esc(c.name)+' ради цели «'+esc(c.goal||'уточните цель')+'»?</p><small>Источник сцены · '+esc(x.source)+'</small>'+btn('Уточнить сцену','customMove('+x.id+')');
 if(agent===2)return '<h3>Проверка замысла</h3><p>'+esc(c.line?'Граница героя — '+c.line:'Задайте нравственную границу героя в карточке персонажа.')+'</p><p>'+(s.pace>=2?'Два конфликта подряд. Дайте герою паузу.':s.clues?'Проследите, где герой воспользуется полученной уликой.':'Проверьте, достаточно ли у героя сведений для этого решения.')+'</p><p class="note">'+(x.lock?'Событие «'+esc(x.lock)+'» добавится к сцене. Проверьте смысловую совместимость.':'Противоречия в свободном тексте проверяет автор.')+'</p>'+btn('Опорные события','points()');
 return `<div class="spread"><h3>Путь на ${x.seq.length} из ${6-p.path.length}</h3><strong class="accent">${num(x.avg)} / 100</strong></div><div class="steps">${sequence(x.seq)}</div>
 <p>${now.id!==list[0].id?'Сразу выигрывает «'+esc(now.title)+'» ('+now.value+'). На дистанции выше средний балл у ветки «'+esc(list[0].title)+'».':limits()===1?'Показан ближайший ход.':'Первый выбор сохраняет лидерство на выбранной глубине.'}</p>
 <div><small>Среднее за маршрут</small><div>${x.seq.length===1?x.value:'('+x.seq.map(s=>s.value).join(' + ')+') / '+x.seq.length+' ≈ '+num(x.avg)}</div></div><small>Считаем по типам событий и накопленным уликам, доверию и напряжению.</small>`;
}
function sequence(a){return a.map(x=>'<div><details><summary>'+esc(x.title)+' &nbsp; <b>'+x.value+'</b></summary><p>'+esc(x.body)+'</p><small>Улики '+x.next.clues+' · Доверие '+x.next.trust+' · Конфликты подряд '+x.next.pace+'</small></details></div>').join('')}
function story(a){const rows=evaluatePath(p,a);return '<div class="spread"><h3>Индекс маршрута</h3><b class="accent">'+num(Math.round(10*rows.reduce((s,x)=>s+x.value,0)/rows.length)/10)+' / 100</b></div>'+a.map((x,i)=>'<article><small>'+stages[i]+' · '+rows[i].value+'</small><h3>'+esc(x.title)+'</h3><p>'+esc(x.body)+'</p>'+(x.lock?'<div class="note">◆ '+esc(x.lock)+'</div>':'')+'</article>').join('')}
function mapView(list){const rows=evaluatePath(p,p.path);return '<h2>Пройденные сцены</h2><div class="map">'+(p.path.map((x,i)=>'<article><small>'+stages[i]+' · '+rows[i].value+'</small><h3>'+esc(x.title)+'</h3>'+btn('Ответвиться здесь','fork('+i+')','ghost')+'</article>').join(' → ')||'Начало истории')+'</div>'+(list.length?'<h2>Альтернативы · лучший путь для каждого хода</h2>':'')+list.map((x,i)=>'<div class="map">'+x.seq.map(y=>'<article class="'+(!i?'best':'')+'"><h3>'+esc(y.title)+' · '+y.value+'</h3><p>'+esc(y.body)+'</p></article>').join(' → ')+btn('К ветке · '+num(x.avg),'selected=String('+x.id+');tab=0;render()')+'</div>').join('')+btn('Опорные события','points()')}
function characters(){return '<div class="spread"><h2>Персонажи</h2>'+btn('＋ Персонаж','character(p.cast.length)')+'</div><div class="trio">'+p.cast.map((c,i)=>'<article class="stack"><h2>'+esc(c.name)+'</h2>'+['Цель','Страх','Нравственная граница'].map((v,j)=>'<div><small>'+v+'</small><p>'+esc([c.goal,c.fear,c.line][j]||'—')+'</p></div>').join('')+btn('Изменить','character('+i+')')+'</article>').join('')+'</div>'}
const labels=['Интерес','Потенциал продолжения','Драматургия'];
function analysisView(list){let rows=list.length?list:evaluatePath(p,p.path);
return '<h2>Оценки ближайших сцен</h2><p>'+explain+'. Цифры зависят от типа хода и состояния маршрута. Текст сам по себе баллов не добавляет.</p><div class="trio">'+rows.map(x=>'<article><h3>'+esc(x.title)+' · '+x.value+'</h3>'+labels.map((l,i)=>'<div class="spread"><small>'+l+'</small>'+x.metrics[i]+'</div><div class="bar"><div style="width:'+x.metrics[i]+'%"></div></div>').join('')+'</article>').join('')+'</div><section class="stack"><h3>Веса критериев</h3>'+labels.map((l,i)=>'<label>'+l+' · '+weights(p)[i]+'<input type="range" min="1" max="100" value="'+weights(p)[i]+'" '+(p.mode===2?'disabled':'')+' onchange="p.weights['+i+']=+this.value;refresh()"></label>').join('')+'<small>Нормируем веса по сумме. Добавляем до 4 баллов за формат и бонусы за накопленные связи. Коммерческий режим фиксирует веса 55 / 30 / 15 и имитирует приоритет спроса. Рыночные данные в оценку не входят.</small></section>'+marketView()}
function take(id){let x=options(p,p.path).find(c=>+c.id===id);p.path.push(compact(x));refresh()}
function undo(){p.path.pop();refresh()}
function snapshot(){if(!p.path.length)return notice('Сначала выберите ход');p.versions.unshift({label:new Date().toLocaleString('ru')+' · '+p.path.at(-1).title,path:p.path.slice()});save();notice('Маршрут сохранён')}
function fork(i){snapshot();p.path=p.path.slice(0,i);tab=0;refresh()}
function versions(){return '<div class="spread"><h2>Маршруты</h2>'+btn('Сохранить текущий','snapshot();render()')+'</div><small>Версии хранят сцены. Настройки проекта и героев общие.</small>'+(p.versions.map((v,i)=>'<article><details><summary>'+esc(v.label)+'</summary>'+story(v.path)+'</details>'+btn('Восстановить','restore('+i+')','ghost')+'</article>').join('')||'Пока нет сохранённых маршрутов.')}
function restore(i){let a=p.versions[i].path.slice();if(a.some((x,j)=>p.forced?.[j]!=null&&x.kind!==p.forced[j]))return notice('Сначала снимите ограничение типа хода на карте');a=a.map((x,j)=>({...x,lock:p.locks[j]}));if(p.path.length)snapshot();p.path=a;tab=0;refresh()}
function preview(){let a=plan(p);modal('Автоплан · предварительный просмотр','<p>Включены уже принятые сцены. Расчёт пересматривается после каждого шага.</p>'+story(a)+btn('Принять план','acceptPlan()','primary'))}
function acceptPlan(){if(p.path.length)snapshot();p.path=plan(p);dlg.close();refresh()}
const val=id=>$('#'+id).value.trim();
function edit(fresh){
 const q=fresh?project():p;
 modal(fresh?'Новый проект':'Настройки',field('Название','name',q.title)+'<label>Формат '+select(formats,q.format,'').replace('<select','<select id="fmt"')+'</label>'+field('Жанр','genre',q.genre)+field('Замысел','idea',q.idea,true)+(fresh?field('Главный герой','hero','Герой')+field('Цель героя','goal'):'')+(q.demo?'<small>Демо использует готовые сцены. Для собственной истории создайте новый проект.</small>':'')+btn('Сохранить','applyEdit('+fresh+')','primary'))
}
function applyEdit(fresh){
 const q=fresh?project():p;
 q.title=val('name')||'Новая история';q.genre=val('genre');q.idea=val('idea');q.format=+val('fmt');q.ai={};
 if(fresh){q.cast[0].name=val('hero')||'Герой';q.cast[0].goal=val('goal');library.unshift(q);p=q;tab=0}
 dlg.close();refresh()
}
function character(i){const c=p.cast[i]||{};modal('Персонаж',field('Имя','name',c.name)+field('Цель','goal',c.goal)+field('Страх','fear',c.fear)+field('Нравственная граница','line',c.line)+btn('Сохранить','saveCast('+i+')','primary'))}
function saveCast(i){p.cast[i]={name:val('name')||'Герой',goal:val('goal'),fear:val('fear'),line:val('line')};p.ai={};dlg.close();refresh()}
function points(){modal('Опорные события',stages.map((s,i)=>btn(s+' · '+esc(p.locks[i]||'Свободно'),'dlg.close();point('+i+')')).join(''))}
function point(i){modal(stages[i],field('Обязательное событие · очистите, чтобы снять','lock',p.locks[i],true)+'<label>Допустимый тип хода '+select(['Любой','Конфликт','Улика','Отношения'],(p.forced?.[i]??-1)+1,'').replace('<select','<select id="force" '+(i<p.path.length?'disabled':''))+'</label><small>Для смены типа уже принятой сцены вернитесь к развилке. ' + 'Добавляется к любому варианту на этом этапе. Уже сохранённые версии не меняются.</small>'+btn('Сохранить','setPoint('+i+')','primary'))}
function setPoint(i){const lock=val('lock');p.forced??={};if(+val('force'))p.forced[i]=+val('force')-1;else delete p.forced[i];p.locks[i]=lock;if(p.path[i])p.path[i]={...p.path[i],lock};p.ai={};dlg.close();refresh()}
function customMove(id=3){let c=options(p,p.path).find(c=>+c.id===id)||{};modal('Авторская сцена',field('Название','name',c.title)+field('Что произойдёт','body',c.body,true)+'<label>Тип для расчёта '+select(['Конфликт','Улика','Отношения'],c.kind||0,'').replace('<select','<select id="kind"')+'</label>'+btn('Добавить свой вариант','saveCustom()','primary'))}
function saveCustom(){if(p.forced?.[p.path.length]!=null&&+val('kind')!==p.forced[p.path.length]){ $('#kind').setCustomValidity('Выберите закреплённый тип сцены или снимите ограничение');$('#kind').reportValidity();return }if(!val('body'))return $('#body').focus();p.custom[route(p)]={id:'3',title:val('name')||'Моя сцена',body:val('body'),kind:+val('kind'),source:'Автор'};p.ai={};dlg.close();selected='3';save();render()}
function files(){modal('Файлы проекта',btn('Скачать проект JSON','download(true)')+btn('Скачать выбранные сцены TXT','download(false)')+'<label>Загрузить JSON как отдельную копию<input type="file" accept=".json" onchange="loadFile(this.files[0])"></label><small>Данные хранятся в этом браузере. Перед сменой устройства сохраните JSON.</small>')}
function download(json){
 const text=json?JSON.stringify(p,null,2):[p.title,formats[p.format]+' · '+p.genre,p.idea,...p.path.map((x,i)=>[stages[i]+' — '+x.title,x.body,x.lock?'◆ '+x.lock:'',cues[p.format][x.kind]].filter(Boolean).join('\n'))].join('\n\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:json?'application/json':'text/plain;charset=utf-8'}));a.download='story-os.'+(json?'json':'txt');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
async function loadFile(f){if(!f)return;try{if(f.size>2000000)throw Error();let q=JSON.parse(await f.text());if(!valid(q))throw Error();q.id=project().id;library.unshift(q);dlg.close();switchTo(0)}catch{dlg.close();notice('Неверный проект или размер больше 2 МБ')}}
function askAI(){modal('Варианты ИИ',server?'<p>Модель · '+esc(Providers.label()||'Настройки сервера')+'</p><p>Сервер отправит замысел, жанр, персонажей, опорные события и пройденные сцены настроенной модели. По умолчанию это локальная Ollama. Внешний API может быть платным.</p>'+btn('Запросить три сцены','generate(this)','primary')+'<small id="status"></small>':'<p>Для подключения модели запустите python server.py из исходников и откройте http://127.0.0.1:8765. В автономной версии доступны правила и ручной ввод.</p>')}
async function request(endpoint,data){
 const res=await fetch('/'+endpoint,{method:'POST',headers:{'Content-Type':'application/json',...Providers.headers()},body:JSON.stringify(data)});
 if(!res.ok){const msg=await res.json().catch(()=>({}));throw Error(msg.error||'Нет ответа сервиса. Проверьте сервер и доступность источника.')}
 return res.json()
}
async function generate(b){
 const q=p,k=route(q),status=$('#status');b.disabled=true;status.textContent='Создаём варианты…';
 const pack=()=>JSON.stringify([q.idea,q.genre,q.format,q.cast,q.path,q.locks]),before=pack();
 try{const data=await request('generate',{story:JSON.parse(before),stage:stages[q.path.length],format:formats[q.format]});
 if(before!==pack()||p!==q||!status.isConnected)return;
 if(!valid({...q,ai:{[k]:data}}))throw Error('Не удалось разобрать ответ модели');
 q.ai[k]=data;dlg.close();refresh()}catch(e){status.textContent=e.message;b.disabled=false}
}
function marketView(){return '<section class="stack"><h3>Отзывы Steam · отдельная выборка</h3><p>Проверка одной игры по номеру приложения. Считаем положительные отзывы об игре и упоминания сюжета в выборке. Связь с конкретным поворотом не установлена.</p>'+(server?field('Steam App ID','steam')+btn('Получить отзывы','reviews(this)')+'<div id="reviews"></div>':'<small>Доступно через python server.py в комплекте исходников.</small>')+'</section>'}
async function reviews(b){const out=$('#reviews');b.disabled=true;out.textContent='Загрузка…';try{let x=await request('steam',{id:val('steam')});out.textContent='App ID '+x.id+' · '+new Date().toLocaleString('ru')+' · Отзывов '+x.size+', положительных '+x.up+', упоминают сюжет или персонажей '+x.story}catch(e){out.textContent=e.message}finally{b.disabled=false}}
save();render()
function reader(){
 trial??=p.path.slice();
 const n=trial.length,last=trial.at(-1);
 return '<article class="stack" style="max-width:740px;margin:8px auto;width:100%"><div class="spread"><span class="eyebrow">Пробное прохождение · '+n+'/6</span><small>Основной план сохранён</small></div><h2>'+esc(last?.title||p.title)+'</h2><p style="font:21px/1.65 Georgia,serif">'+esc(last?.body||p.idea)+'</p><p>'+esc(last?.lock)+'</p>'+
 (n===6?'<h3>Финал</h3><p>'+trial.map(x=>esc(x.title)).join(' → ')+'</p>':'<small>Выберите продолжение</small>')+
 options(p,trial).map((c,i)=>btn(esc(c.title),'trial.push(compact(options(p,trial)['+i+']));render()')).join('')+
 '<div class="spread">'+(n?btn('Шаг назад','trial.pop();render()','ghost')+btn('С начала','trial=[];render()','ghost')+btn('Принять маршрут','if(p.path.length)snapshot();p.path=trial.slice();tab=0;refresh()','primary'):'')+'</div></article>'
}
