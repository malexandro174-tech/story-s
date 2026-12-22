// One document per studio. Exported files contain only the author's project data.
const Blueprint=(()=>{
 const titles=['Книга','Видеоигра','Экран и звук'];
 const tfa=['Романы, повести и рассказы','Квесты, выборы и последствия','Фильмы, сериалы и аудиоспектакли'];
 const tabs=[
 ['Замысел','Персонажи','Психология','Развитие сюжета','Карта решений'],
 ['Концепция','Игроки и механики','Динамика','Квесты','Путь игрока'],
 ['Идея','Сцены','Голос и звук','Монтажный план','Просмотр']
 ];
 const beats=[['Завязка','Осложнение','Перелом','Последствия','Развязка'],['Вход в мир','Первый барьер','Испытание','Перелом','Финальное решение']];
 const gen=['Детектив','Славянское или тёмное фэнтези','Фэнтези','Драма','Другой жанр'];
 const genres=['detective','slavic','fantasy','drama','other'];
 const gtypes=['Приключение','Ролевая игра','Стратегия','Головоломка','Визуальная новелла','Выживание','Другое'];
 const stypes=['Короткий ролик','Фильм','Эпизод сериала','Аудиоспектакль','Рекламный ролик'];
 const who=()=>({name:'',role:'Главный герой',goal:'',fear:'',line:'',belief:'',test:'',change:''});
 const shot=(seconds=12)=>({title:'',seconds,place:'',picture:'',voice:'',sound:'',speaker:'',transition:'Склейка'});
 const blank=k=>({schema:'story-s/0.5',kind:k,title:'',premise:'',...[
   {genre:'detective',form:'Роман',point:'От третьего лица',canon:'',cast:[who()],choices:[],draft:''},
   {genre:gtypes[0],platform:'ПК',player:'',experience:'Широкая аудитория',party:'Один игрок',loop:'',resource:'',win:'',fail:'',minutes:30,curve:[2,4,3,5,2],choices:[],draft:''},
   {genre:stypes[0],ratio:'16:9',tone:'',target:60,speed:130,shots:[shot()]}
 ][k]});
 const demo=k=>{
  let d=blank(k);
  if(k===0)Object.assign(d,{title:'Следы зимы',genre:'slavic',premise:'Велена помнит брата, которого никогда не было. Когда мать тоже начинает его узнавать, из памяти Велены исчезает имя отца.',canon:'Каждое выдуманное воспоминание вытесняет одно настоящее. Радомир может обрести собственную волю.',
   cast:[{...who(),name:'Велена',goal:'Сохранить брата и вернуть отцу имя',fear:'Однажды забыть всех, кого любит',line:'Не отдам чужую память без согласия',belief:'Только я могу придумать брату жизнь',test:'Радомир совершает поступок, которого она не придумала',change:'Позволяет брату самому выбрать имя'},
   {...who(),name:'Радомир',role:'Брат',goal:'Прожить хотя бы день по своей воле',fear:'Остаться чужим воспоминанием',change:'Вырезает имя на липовой дощечке'}]});
  if(k===1)Object.assign(d,{title:'Нулевой маяк',genre:'Ролевая игра',premise:'После шторма навигатор слышит просьбу о помощи с орбитальной станции, разрушенной двадцать лет назад. На один полёт осталась одна батарея.',player:'Любители исследования и нелинейных историй',experience:'Опытные игроки',loop:'Сканировать обломки, расшифровывать сигналы и выбирать маршрут',resource:'Заряд батареи',win:'Вывести экипаж из петли времени',fail:'Маяк замолкает до следующего шторма'});
  if(k===2)Object.assign(d,{title:'Последняя частота',tone:'Ночной город, медленный саспенс',premise:'В последнюю минуту эфира радиоведущая получает звонок от себя завтрашней. Чтобы услышать предупреждение, ей придётся отключить передатчик.',shots:[
   ['Эфир',10,'Студия, ночь','Красная лампа отражается в остывшем кофе.','До конца эфира осталась минута.','Тихий гул аппаратуры.','Вера'],
   ['Звонок',14,'За стеклом','Телефон загорается. На дисплее номер самой Веры.','Только не говори, что ты тоже это слышишь.','Два звонка. В наушниках знакомый голос.','Вера из будущего'],
   ['Завтра',11,'Крупный план','Вера видит завтрашнее число на диктофоне.','Ты мне не поверишь. Но я уже попрощалась.','Помехи обрывают последнее слово.','Голос'],
   ['Решение',15,'У пульта','Она медленно опускает рычаг передатчика.','А если сегодня я останусь?','Щелчок, затем четыре секунды тишины.','Вера'],
   ['После',10,'Пустая студия','На тёмном пульте вспыхивает зелёная точка.','Доброе утро. Вы в прямом эфире.','Слышны первые утренние трамваи.','Вера']
  ].map(([title,seconds,place,picture,voice,sound,speaker])=>({...shot(),title,seconds,place,picture,voice,sound,speaker}))});
  return d
 };
 const genre=d=>d.kind===0?gen[genres.indexOf(d.genre)]:d.genre;
 const audio=d=>d.kind===2&&d.genre==='Аудиоспектакль';
 const total=d=>d.shots.reduce((s,x)=>s+x.seconds,0);
 const spoken=(t,speed)=>Math.ceil((t.trim()?t.trim().split(/\s+/u).length:0)*60/speed);
 const time=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
 function fit(d){
  if(d.target<d.shots.length)throw Error('Каждой сцене нужна хотя бы одна секунда.');
  const before=total(d),extra=d.target-d.shots.length;
  if(before===d.target)return;
  let cursor=0;
  d.shots.forEach(x=>{const start=Math.round(cursor*extra/before);cursor+=x.seconds;x.seconds=1+Math.round(cursor*extra/before)-start});
 }
 const effects={fact:[1,0,-1],ally:[0,1,0],reverse:[0,-1,1],custom:[0,0,0]};
 function counters(d){
  const stats=[0,0,3];for(const o of d.choices)effects[o.kind].forEach((v,j)=>stats[j]+=v);
  return stats
 }
 function quests(d){
  const n=d.choices.length,[intel,trust,energy]=counters(d);
  if(n>=5)return [];
  const item=d.resource||'Ресурс', ally=d.party==='Один игрок'?'спутник':'напарник';
  const investigation=[
   'Потратить единицу ресурса, чтобы найти источник первого сигнала и открыть обходной путь.',
   'Отыскать слабое место преграды. Добытая улика откроет дополнительную реплику.',
   'Сопоставить находки и проверить версию союзника до следующего задания.',
   'Показать улику противнику. Теперь он знает, что за ним следят.',
   intel>=2?'Предъявить собранные доказательства и открыть скрытую развязку.':'Сделать последнюю проверку перед развязкой. Для тайного финала не хватает улик.'
  ];
  const team=[
   'Доверить часть задачи союзнику. В ответ он попросит вернуться за ним.',
   'Разделить работу. Пока '+ally+' удерживает проход, игрок ищет выход.',
   'Открыть союзнику уязвимость героя. Его реакция станет проверкой доверия.',
   'Сдержать обещание и вернуться за тем, кто остался за преградой.',
   trust>=2?'Поручить последнюю часть плана союзнику. Высокое доверие открывает совместный финал.':'Попросить о помощи. Союзник согласится только на собственных условиях.'
  ];
  const risk=[
   'Забрать резерв и уйти в одиночку. Свидетель запомнит этот поступок.',
   'Срезать путь через закрытую зону и пополнить запас за счёт команды.',
   'Скрыть находку от союзника, сохранив её как страховку.',
   'Отступить ради запаса сил. Напарник останется один перед угрозой.',
   'Сохранить найденное для себя и покинуть локацию. Показать цену этой победы.'
  ];
  return [['fact','Исследовать',investigation[n],'Улики +1 · '+item+' −1',energy<1],['ally','Договориться',team[n],'Доверие +1',false],['reverse','Рискнуть',risk[n],'Доверие −1 · '+item+' +1',false]].map(([kind,title,text,effect,disabled])=>({kind,title,text,effect,disabled}))
 }
 function ending(d){
  if(d.kind!==1||d.choices.length<5)return '';
  const [clues,trust]=counters(d),last=d.choices.at(-1).kind;
  if(last==='custom')return 'Авторская развязка. Проверьте последствия выбранного действия.';
  const strong=(last==='fact'&&clues>=3)||(last==='ally'&&trust>=3);
  return strong?'Особая концовка. '+(d.win||'Цель выполнена.'):'Компромиссная концовка. '+(d.fail?'Возможное последствие — '+d.fail:'Покажите цену выбора.');
 }
 function plan(d){
  const lines=[d.title||'Без названия',titles[d.kind]+' · '+genre(d),d.premise];
  const add=(label,val)=>{if(val)lines.push(label+' — '+val)};
  if(d.kind===0){
   lines.push(d.form+' · '+d.point);add('Канон',d.canon);
   for(const c of d.cast){lines.push('\n'+(c.name||'Персонаж')+' · '+c.role);['Цель','Страх','Граница','Убеждение','Испытание','Изменение'].forEach((v,i)=>add(v,c[['goal','fear','line','belief','test','change'][i]]))}
  }else if(d.kind===1){
   lines.push([d.platform,d.party,d.experience,d.minutes+' мин'].join(' · '));
   add('Игроки',d.player);add('Игровой цикл',d.loop);add('Ресурс',d.resource);add('Победа',d.win);add('Неудача',d.fail);
   add('Напряжение по этапам',d.curve.join(' → '));
   add('Улики / доверие / запас',counters(d).join(' / '));
  }else{
   if(!audio(d))add('Кадр',d.ratio);add('Тон',d.tone);
   lines.push('Хронометраж '+time(total(d))+' / '+time(d.target)+' · '+d.speed+' слов/мин');
   let start=0;
   d.shots.forEach((x,i)=>{lines.push('\n'+time(start)+' – '+time(start+=x.seconds)+'   '+(i+1)+'. '+(x.title||'Сцена'));add('Место',x.place);if(!audio(d))add('В кадре',x.picture);add(x.speaker||'Реплика',x.voice);add('Звук',x.sound);if(!audio(d))add('Переход',x.transition)});
  }
  if(d.kind!==2)d.choices.forEach((x,i)=>lines.push('\n'+(d.kind?'Квест ':'Глава ')+(i+1)+' · '+beats[d.kind][i]+'\n'+x.text+(d.kind?'\nИзменение показателей — '+effects[x.kind].join(' / '):'')));
  if(ending(d))lines.push('\n'+ending(d));
  return lines.filter(Boolean).join('\n');
 }
 function checked(d){
  const fail=()=>{throw Error('Нужен проект Story S 0.5 в формате JSON. Проверьте структуру файла.')};
  if(!d||![0,1,2].includes(d.kind)||d.schema!=='story-s/0.5')fail();
  const text=(x,max=6000)=>typeof x==='string'&&x.length<=max;
  const num=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
  function validate(obj,pattern){if(!obj||Object.entries(pattern).some(([k,v])=>typeof v==='string'&&!text(obj[k])))fail()}
  const u=blank(d.kind);validate(d,u);
  if(!text(d.title,160)||![genres,gtypes,stypes][d.kind].includes(d.genre))fail();
  if(d.kind!==2){
   if(!Array.isArray(d.choices)||d.choices.length>5||d.choices.some(x=>!x||!Object.hasOwn(effects,x.kind)||!text(x.kind,10)||!text(x.text)||!x.text.trim()))fail();
  }
  if(d.kind===0){
   if(!Array.isArray(d.cast)||!num(d.cast.length,1,40))fail();
   d.cast.forEach(x=>validate(x,who()))
  }else if(d.kind===1){
   if(!num(d.minutes,5,180)||!Array.isArray(d.curve)||d.curve.length!==5||!d.curve.every(x=>num(x,1,5)))fail();
   let energy=3;
   for(const c of d.choices){energy+=effects[c.kind][2];if(energy<0)fail()}
  }else{
   if(!num(d.target,1,36000)||!num(d.speed,60,220)||!Array.isArray(d.shots)||!num(d.shots.length,1,100))fail();
   d.shots.forEach(x=>{validate(x,shot());if(!num(x.seconds,1,36000))fail()})
  }
  return d
 }
 return {titles,tfa,tabs,beats,genres,gen,gtypes,stypes,who,shot,blank,demo,genre,audio,total,spoken,time,fit,counters,quests,ending,plan,checked};
})();
if(typeof module!=='undefined')module.exports=Blueprint;
