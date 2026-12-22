'use strict';
const formats=['Книга','Игра','Экран и звук'], modes=['Авторский','Гибридный','Коммерческий'];
const stages=['Завязка','Осложнение','Перелом','Цена решения','Кульминация','Развязка'];
const moves=[
 ['Резкий поворот','Открыть тайну','Личный выбор'],
 ['Прямой конфликт','Проверка улики','Разговор с близким'],
 ['Ультиматум','Смена перспективы','Признание'],
 ['Необратимая потеря','Цена знания','Разрыв доверия'],
 ['Рискнуть всем','Перехитрить противника','Нарушить обещание'],
 ['Поставить точку','Оставить вопрос','Передать эстафету']
];
const sample=[
 ['Погоня за вором|Велена догоняет вора на льду и сжигает украденную грамоту, пока он не произнёс заклятие.',
 'След на снегу|Велена отпускает вора. На снегу за ним остаются следы её пропавшего брата.',
 'Клятва у костра|Велена обещает старейшине скрыть кражу. Взамен он открывает ей путь в запретный лес.'],
 ['Волчья облава|Велена поднимает дружину. К рассвету волки загоняют их к старой мельнице.',
 'Вторая печать|У мельницы Велена находит оттиск родовой печати. Так метили только тех, кого вычеркнули из летописей.',
 'Имя брата|У мельницы мать признаётся, что каждую зиму слышит голос сына подо льдом.'],
 ['Сделка к полудню|Хранитель переправы требует назвать виновного до полудня, иначе река заберёт ещё одного.',
 'Обратная сторона|Из резьбы на воротах Велена узнаёт, что сама когда-то просила стереть память о брате.',
 'Свидетель|Старый лодочник признаётся Велене, что отвёз мальчика за реку по просьбе её матери.'],
 ['Последний мост|Велена сжигает переправу. Теперь возвращение домой невозможно.',
 'Чужая память|Чтобы увидеть ту ночь, Велена отдаёт реке своё последнее воспоминание об отце.',
 'Плата за правду|Велена раскрывает тайну семьи на сходе. Мать отрекается от неё.'],
 ['Под лёд|Велена ступает в полынью и зовёт брата по имени. Из глубины отвечают сотни голосов.',
 'Подмена|Велена вписывает в книгу реки имя самой реки. Теперь хранитель должен вернуть всех забытых.',
 'Слово против рода|Велена отказывается хранить молчание и учит детей называть по именам всех пропавших.'],
 ['Оттепель|Лёд трескается. Брат выходит на берег, и впервые за долгие годы весна приходит вовремя.',
 'Два следа|Велена возвращается одна. Утром от её порога уходят две цепочки следов.',
 'Новая хранительница|Велена занимает место у переправы. Первым к ней приходит мальчик с её собственной печатью.']
];
const cues=[
 ['Покажи поступок через телесное ощущение героя.','Дай читателю заметить деталь раньше героя.','Оставь главное невысказанным во внутреннем монологе.'],
 ['Дай игроку действие с необратимой ценой.','Сделай улику предметом, который откроет новый диалог.','Пусть выбор реплики изменит доверие спутника.'],
 ['Открой сцену действием и резко оборви звук.','Повтори знакомый звук, изменив его смысл.','Оставь паузу после последней реплики.']
];
const generic=[
 ['сразу идёт на конфликт ради цели','откладывает решение и замечает противоречие в рассказе свидетеля','доверяет тайну человеку, которого боится потерять'],
 ['обвиняет соперника при свидетелях','проверяет версию событий по независимому источнику','пытается понять мотив близкого человека'],
 ['ставит оппоненту условие и назначает срок','выясняет, кому на самом деле было выгодно первое решение','рассказывает о своей причастности к конфликту'],
 ['лишает себя пути назад','получает доказательство ценой личной потери','выбирает правду и теряет поддержку союзника'],
 ['рискует всем ради первоначальной цели','использует противоречие в словах противника','отказывается от старого обещания ради другого человека'],
 ['принимает последствия и закрывает конфликт','замечает деталь, меняющую смысл победы','передаёт нерешённую задачу новому герою']
];
function project(demo=false){
 return {id:Math.random().toString(36).slice(2),demo,title:demo?'Следы зимы':'Новая история',genre:demo?'Славянское фэнтези':'Драма',
 idea:demo?'У Велены украли грамоту с именами исчезнувших. До рассвета она должна решить, кому доверить тайну рода.':'',
 cast:demo?[{name:'Велена',goal:'Вернуть брата',fear:'Забыть близких',line:'Не отдаст чужую жизнь за свою'}]:[{name:'Герой',goal:'',fear:'',line:''}],
 format:0,mode:1,depth:3,forced:{},locks:{},path:[],versions:[],custom:{},ai:{},weights:[40,25,35]};
}
function route(p,path=p.path){return path.map(x=>x.id).join('.')||'root'}
function options(p,path){
 const i=path.length,k=route(p,path);
 if(i>=6)return [];
 const lock=p.locks[i];
 const base=moves[i].map((type,j)=>{
 let [title,body]=p.demo?sample[i][j].split('|'):[type,p.cast[0].name+' '+generic[i][j]+'.'];
 if(!p.demo&&i===0&&p.cast[0].goal)body+=' Цель — '+p.cast[0].goal+'.';
 if(!p.demo&&i===3&&p.cast[0].fear)body+=' В центре сцены страх — '+p.cast[0].fear+'.';
 const generated=p.ai[k]?.[j];
 return {id:String(j),title:generated?.title||title,body:generated?.body||body,kind:j,source:generated?'LLM':'Правила'};
 });
 if(p.custom[k])base.push(p.custom[k]);
 return base.filter(x=>p.forced?.[i]==null||p.forced[i]===x.kind).map(x=>lock?{...x,lock}:{...x});
}
// Every scene carries a resource delta. No dependence on popularity data.
function transition(state,choice,i){
 const {clues,trust,pace}=state,j=choice.kind;
 const cap=x=>Math.min(100,Math.max(0,Math.round(x)));
 const focus= j===0 ? 94-17*pace+clues*3 : j===1 ? 64+clues*16+trust*3 : 69+trust*7+pace*4;
 const scale= j===0 ? 66-pace*19 : j===1 ? 88+clues*4 : 79+trust*5;
 const arc= j===0 ? 88-pace*16 : j===1 ? 66+clues*19+pace*4 : 74+trust*6+pace*6;
 const metrics=[cap(focus),cap(scale),cap(arc)];
 const next={clues:Math.min(3,Math.max(0,clues+[ -1,1,0 ][j])),trust:Math.min(3,Math.max(0,trust+[-1,0,1][j])),pace:j===0?pace+1:0};
 return {metrics,next};
}
function weights(p){return p.mode===2?[55,30,15]:p.weights}
function score(p,state,c,i){
 const {metrics,next}=transition(state,c,i),w=weights(p);
 const fit=[[0,2,4],[3,4,0],[4,0,2]][p.format][c.kind];
 const bonus=(i===2&&state.clues===2?8:0)+(i===5?([0,state.clues*2,state.trust*2][c.kind]):0);
 const value=Math.min(100,Math.round(metrics.reduce((s,v,j)=>s+v*w[j],0)/w.reduce((s,x)=>s+x)+fit+bonus));
 return {...c,value,metrics,next};
}
function rank(p,path=p.path,depth=p.depth){
 const initial=path.reduce((s,c,i)=>transition(s,c,i).next,{clues:0,trust:0,pace:0});
 function search(history,state,left){
  return options(p,history).map(c=>{
   const step=score(p,state,c,history.length);
   const branches=left>1?search([...history,c],step.next,left-1):[];
   const seq=[step,...(branches[0]?.seq||[])];
   const total=seq.reduce((s,v)=>s+v.value,0);
   return {...step,seq,total,avg:Math.round(total/seq.length*10)/10,count:branches.reduce((s,b)=>s+b.count,0)||1};
  }).sort((a,b)=>b.total-a.total||b.value-a.value||a.id.localeCompare(b.id));
 }
 return search(path,initial,Math.max(1,Math.min(3,depth)));
}
function evaluatePath(p,path){
 let state={clues:0,trust:0,pace:0};
 return path.map((c,i)=>{let row=score(p,state,c,i);state=row.next;return row});
}
function compact(x){let {id,title,body,kind,source,lock}=x;return {id,title,body,kind,source,lock}}
function plan(p){let path=p.path.slice();while(path.length<6)path.push(compact(rank(p,path)[0]));return path}
function valid(p){
 const str=s=>typeof s==='string'&&s.length<=20000,dict=x=>x&&typeof x==='object'&&!Array.isArray(x),idx=n=>[0,1,2].includes(n);
 const scene=x=>dict(x)&&str(x.body)&&str(x.title),step=x=>scene(x)&&idx(x.kind)&&['0','1','2','3'].includes(x.id)&&(!x.lock||str(x.lock));
 const line=a=>Array.isArray(a)&&a.length<=6&&a.every(step);
 return dict(p)&&typeof p.demo==='boolean'&&str(p.title)&&str(p.genre)&&str(p.idea)&&idx(p.format)&&idx(p.mode)&&[1,2,3].includes(p.depth)&&
 Array.isArray(p.weights)&&p.weights.length===3&&p.weights.every(x=>Number.isInteger(x)&&x>=1&&x<=100)&&
 Array.isArray(p.cast)&&p.cast.length>0&&p.cast.every(c=>dict(c)&&[c.name,c.goal,c.fear,c.line].every(str))&&
 (!p.forced||(dict(p.forced)&&Object.values(p.forced).every(idx)))&&line(p.path)&&Array.isArray(p.versions)&&p.versions.every(v=>dict(v)&&str(v.label)&&line(v.path))&&dict(p.locks)&&Object.values(p.locks).every(str)&&dict(p.ai)&&Object.values(p.ai).every(a=>Array.isArray(a)&&a.length===3&&a.every(scene))&&dict(p.custom)&&Object.values(p.custom).every(step);
}
if(typeof module!=='undefined')module.exports={project,rank,plan,valid,options,compact};
