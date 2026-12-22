const MarketView=(()=>{
 const L=ReaderLab, fmt=(x,n=2)=>x.toFixed(n).replace('.',','), date=d=>d.split('-').reverse().join('.');
 const link=(url,title)=>'<a href="'+esc(url)+'" target="_blank" rel="noreferrer noopener">'+esc(title)+' ↗</a>';
 const button=(s,cmd,c='')=>btn(s,'MarketView.'+cmd,c);
 const sorted=p=>Object.entries(p.stats).sort((a,b)=>b[1].p-a[1].p);
 let period='all',pct=20,q,p,e,s,changed;
 const byId=id=>q.g.nodes.find(n=>n.id===id),name=id=>esc(byId(id).title);
 const seq=path=>path.map(name).join(' → ');
 const marks=id=>L.tags[id].map(t=>L.labels[t]).join(' · ');
 const sameStory=g=>JSON.stringify(Meaning.clean(g))===JSON.stringify(Meaning.clean(winter));
 function routeRows(paths){
  return paths.map(r=>`<tr class="${r.key===e.selected.key?'chosen':''}"><td>${r.rank}</td><td>${r.oldRank}</td><td class="flowText">${seq(r.path)}</td><td>${fmt(r.q,3)}</td><td>${fmt(r.m,3)}</td><td>${fmt(r.total,3)}</td></tr>`).join('');
 }
 function candidates(){
  const top=e.paths.slice(0,2);
  if(e.selected.rank>2)top.push(e.selected);
  return `<div class="data"><table><thead><tr><th>Место</th><th>Было</th><th class="flowText">Маршрут</th><th>Сюжет</th><th>Темы</th><th>Индекс</th></tr></thead><tbody>${routeRows(top)}</tbody></table></div>`;
 }
 function proof(){
  const small=s.tests.at(-1),flipped=s.variants.filter(x=>x.key!==e.selected.key);
  const range=e.paths.length>1?L.resample(p,e.paths[0],e.paths[1],pct/100):null;
  return `<article class="stack checks">
  <div class="eyebrow">Проверка устойчивости</div>
  <h2>${range?(range.lo<0?'Лидер зависит от выборки':'Порядок сохраняется в этой проверке'):'Остался один путь'}</h2>
  <p>${range?'При повторной выборке книг разрыв между двумя лучшими полными маршрутами лежал в пределах <b>'+fmt(range.lo)+' … '+fmt(range.hi)+'</b> в центральных 95% повторов. '+(range.lo<0?'Преимущество меняет знак.':''):'Для сравнения снимите опоры на карте.'}</p>
  <div class="line"><div class="spread"><b>Исключаем по одному автору</b><strong class="accent">${s.stable} / ${s.variants.length}</strong></div>
  <div class="m-sticks">${s.variants.map(v=>`<i title="${esc(v.author)}" class="${v.key===e.selected.key?'ok':''}"></i>`).join('')}</div>
  <small>${flipped.length?'Выбор меняется без каждой из этих авторских групп по очереди — '+flipped.map(v=>esc(v.author)).join(', ')+'.':'При каждом исключении сохраняется весь выбранный путь.'} Соавторы учтены вместе.</small></div>
  <div class="line"><b>Насколько важен сам обряд?</b><p>Фрагментов о фольклоре и мифах — ${p.stats.folk.raw}. Из них прямо упоминают обряд, ритуал или песню — ${p.ritual}. Если сузить метку до этих упоминаний, первый ход — «${name(small.path[0])}».</p></div>
  </article>`
 }
 function sources(){
  return `<section class="stack"><div class="spread"><div><div class="eyebrow">LiveLib · расчёт от 22.12.2026</div><h2>Откуда взялись оценки</h2></div>
  ${button('Выгрузить разметку ↓','saveData()')}</div>
  <div class="row">${L.sample.sources.map((u,i)=>link(u,['Славянское фэнтези · 1','Тёмное фэнтези','Славянское фэнтези · 2'][i])).join('')}</div>
  <p>Читательские подборки смещены в сторону заметных книг. Страницы получены из поискового индекса в разные даты. У четырёх книг снимок старше года. В выдаче часто первыми идут популярные отзывы. Даты и порядок на сайте могут измениться. С первой доступной страницы брали до десяти датированных фрагментов, включая критические. У каждой книги один голос независимо от числа отзывов.</p>
  <details><summary>Книги, ссылки и метки по датам · ${p.books.length}</summary><div class="stack">
  ${p.books.map(b=>`<details class="m-book"><summary>${esc(b.name)} <small>· ${esc(b.author)} · ${b.reviews.length} фр.</small></summary><p>${link(b.url,'Рецензии на LiveLib')} · в подборке «прочитали» ${b.readers.toLocaleString('ru-RU')} · оценка ${fmt(b.rating)} / 5 · на момент сбора возраст снимка — ${esc(b.snapshotAge)}</p>
  ${b.reviews.map(r=>`<div class="m-row"><small>${date(r.date)} · №${r.id.split('-')[1]}</small><span>${r.tags.map(t=>L.labels[t]).join(' · ')||'Без совпадений'}${r.ritual?' · Обряд / ритуал / песня':''}</span></div>`).join('')}</details>`).join('')}</div></details>
  <details><summary>Как связаны сцены и темы · 24 сцены</summary>${q.g.nodes.map(n=>`<div class="m-row"><b>${esc(n.title)}</b><span>${marks(n.id)} · ${fmt(p.score[n.id])}</span></div>`).join('')}</details>
  <details><summary>Формула, ограничения и проверка</summary><div class="stack">
  <p>В первых 380 знаках каждой рецензии словарь находит темы. После смысловой проверки отсеяны ложные совпадения. Например, воспоминание о чтении в детстве не означает, что в сюжете меняется память. Из 271 фрагмента сняты два повтора с совпадениями по 18 словам подряд внутри одной книги. Учитывается одно упоминание каждой темы на фрагмент, независимо от тональности. Опубликованы только даты, метки, ссылки и краткие пересказы отдельных наблюдений.</p>
  <p>Для каждой темы считаем процент фрагментов с этой меткой внутри книги. Берём среднее по книгам, затем среднее по двум редакторским меткам каждой сцены. Повторение темы в нескольких сценах увеличивает её влияние. При редких упоминаниях результат особенно чувствителен к выбранным словам.</p>
  <p>Индекс сцены = ${100-pct}% × сюжет + ${pct}% × частота тем. Веса сюжета — ${q.weights.join(' / ')}. Программа смотрит вперёд на ${q.depth} шаг(а), выбирает первый ход и повторяет поиск. Таблица проверяет все полные пути. Сравнивать индексы можно только при одинаковых настройках.</p>
  <p>Интервал построен на 2 000 повторных выборках книг с возвращением для фиксированной пары лидеров. Он показывает чувствительность результата к составу подборки. Периоды различаются составом книг. По ним нельзя вычислить рост спроса. Упоминание может быть пересказом или критикой. Здесь нет данных о дочитывании, продажах конкретных книг и готовности читателей платить за сцену.</p>
  </div></details>
  <div class="line"><b>Общий рынок</b><p>Фэнтези заняло первое место по данным группы «Литрес» за 1 января — 7 декабря 2026 года. По сводке о самиздате за I квартал продажи тёмного фэнтези на «Литрес» выросли почти втрое год к году. Оба наблюдения относятся к жанру целиком и исключены из баллов развилок.</p>
  <div class="row">${link('https://www.rbc.ru/life/news/6b18eb202aff0819d5db6193','РБК · данные «Литрес»')} ${link('https://www.kommersant.ru/doc/8878768','Коммерсантъ · самиздат')}</div></div></section>`;
 }
 function readings(){
  const notes=p.books.flatMap(b=>b.reviews.filter(r=>r.note).map(r=>({b,r}))).sort((a,b)=>b.r.date.localeCompare(a.r.date));
  return `<section class="stack"><div class="spread"><h2>Что заметили читатели</h2><small>Пересказ отдельных рецензий · примеры для редактора</small></div>
  <div class="m-quotes">${notes.map(({b,r})=>`<div><small>${date(r.date)}</small><p>${esc(r.note)}</p>${link(b.url,b.name)}</div>`).join('')}</div></section>`;
 }
 function plot(){
  const scale=Math.max(...Object.values(p.stats).map(x=>x.p),1);
  return `<article class="stack"><div class="eyebrow">Темы · средняя доля по книгам</div><h2>О чём пишут в рецензиях</h2>
   <div class="m-bars">${sorted(p).map(([key,v])=>`<div><div class="spread"><span>${L.labels[key]}</span><span><small>${v.raw} фр. · ${v.books} кн.</small> &nbsp;<b>${fmt(v.p,1)}%</b></span></div><div class="m-track"><i style="width:${100*v.p/scale}%"></i></div></div>`).join('')}</div>
   <small>Длина полосы относительно самой частой темы. В одном фрагменте бывает несколько тем. Здесь учитываются и похвала, и критика.</small></article>`;
 }
 function summary(){
  let a=e.before,b=e.selected,finish=b.path[4],total=e.paths.length;
  const lead=e.paths[1]?e.best.total-e.paths[1].total:null;
  const count=e.paths.filter(r=>r.oldRank!==r.rank).length;
  return `<section class="m-cover">
   <div class="m-art">${$('#winterArt').innerHTML}</div>
   <div class="eyebrow">Читательский эксперимент &nbsp; / &nbsp; ${p.books.length} книг &nbsp; · &nbsp; ${p.n} фрагм.</div>
   <h2 class="serif">${name(b.path[0])}</h2>
   <p>${esc(byId(b.path[0]).body)}</p>
   <p class="demo-evidence">Снимок LiveLib · расчёт 22.12.2026. Частота тем учитывает и похвалу, и критику. Это не прогноз продаж.</p>
   <div class="row"><span class="m-chip">${changed?'Изменено сцен · '+changed:'Маршрут сохранился'}</span><span class="m-chip">Финал · ${name(finish)}</span></div>
  </section>
  <div class="m-controls">
   <div><small>Вес читательских тем</small><div class="row">${[0,20,40].map((v,i)=>button(['Авторский · 0%','Гибридный · 20%','Коммерческий · 40%'][i],'weight('+v+')',pct===v?'on':'')).join('')}</div></div>
   <label>Период рецензий<select id="mPeriod" onchange="MarketView.period(this.value)">${Object.entries(L.periods).map(([v,t])=>'<option value="'+v+'" '+(period===v?'selected':'')+'>'+t+'</option>').join('')}</select></label>
   <label>Свой вес · ${pct}%<input type="range" aria-label="Вес читательских тем" min="0" max="40" value="${pct}" onchange="MarketView.weight(+this.value)"></label>
  </div>
  <article class="stack m-route"><div class="spread"><h2>Как меняется история</h2><small>${date(p.start)} — ${date(p.end)} · доступные рецензии</small></div>
   ${lead!==null&&lead<0.15?'<p class="demo-caution">Перевес меньше 0,15 балла из 100. Сравните сцены и проверьте устойчивость ниже, прежде чем менять сюжет.</p>':''}
   <div class="m-compare"><div class="m-leg"><small>Этап</small><b>Без отзывов</b><b class="accent">С весом ${pct}%</b></div>
   ${b.path.map((id,i)=>`<div class="m-line ${id===a.path[i]?'':'delta'}"><small>0${i+1} &nbsp; ${esc(q.g.stages[i])}</small><div>${name(a.path[i])}</div><div>${name(id)}</div></div>`).join('')}</div>
   <div class="spread"><small>При полном переборе изменили позицию ${count} из ${total} путей.${lead===null?'':' Отрыв лидера · '+fmt(lead,3)+' балла.'}</small>
   <div class="row">${button('Читать выбранный путь','read()','quiet')}${button('Закрепить в копии →','pin()','primary')}</div></div>
  </article>`
 }

 function details(){
  const t=s.tests,at=path=>'<b>'+name(path[0])+'</b> → '+name(path[1])+' … '+name(path.at(-1));
  const bookA=L.sample.books.find(b=>b.id===16),bookB=L.sample.books.find(b=>b.id===6);
  return `<div class="duo m-duo">${plot()}${proof()}</div>
  <section class="stack"><div class="spread"><h2>Как влияет выбор данных</h2><small>Первый ход после пересчёта · вес ${pct}%</small></div>
  <div class="m-scenarios">${t.map((x,i)=>`<div class="m-scenario"><div><span>${x.title}</span><small>${x.size} кн. · ${x.n} фр.${x.gap==null?'':' · отрыв '+fmt(x.gap,3)}</small></div><div class="${x.key===e.selected.key?'':'heat'}">${at(x.path)}</div></div>`).join('')}</div>
  <small>«Общие книги» — одни и те же 17 книг с рецензиями в обоих периодах. Отрыв относится к двум первым местам полного перебора. В последних трёх строках действует выбранный период. Книги одного автора делят один голос, либо вес книги равен log₁₀(1 + «прочитали»), либо фольклор заменён прямыми упоминаниями обрядов, ритуалов и песен. Каждая проверка меняет одно условие.</small></section>
  <article class="stack m-idea"><div class="eyebrow">Редакторская гипотеза · для двух лидеров исходного опыта</div><h2>Песня как улика</h2>
   <p>Велена находит камень с собственным именем. Даты рождения и смерти совпадают. Из-за ограды тянется знакомая колыбельная. В последней строке, где мать всегда пела «дочка», теперь слышно «сынок». Велена пробует допеть по-старому. Она помнит мелодию, но слово исчезло.</p>
   <p class="stripe">Так читатель слышит, как меняется память. Позже Радомир впервые сделает то, чего для него никто не придумал. В финале возвращение имени отца будет стоить Велене его голоса.</p>
   <small>Этот новый вариант ещё не входит в граф и не получал баллов. Повод для проверки — отзывы о естественном вплетении обрядов и о семейном прошлом. ${link(bookA.url,'Аир. Хозяин болота')} · ${link(bookB.url,'Плетущая')}</small>
   ${openings()}
  </article>
  <section class="stack"><div class="spread"><h2>Полный перебор · ${e.paths.length} путей</h2>${button('Маршруты · CSV ↓','csv()')}</div>
   ${candidates()}<small>«Сюжет» — оценка текущего разбора. «Темы» — средняя частота упоминаний в процентах. Индекс складывается из них с весами ${100-pct}% и ${pct}%. Строка в зелёном — результат пошагового поиска на глубине ${q.depth}. Его место в полном переборе — ${e.selected.rank}. Сопоставляйте баллы внутри одного расчёта.</small>
   <details><summary>Все места и маршруты</summary><div class="data m-scroll"><table><thead><tr><th>Место</th><th>Было</th><th class="flowText">Маршрут</th><th>Сюжет</th><th>Темы</th><th>Индекс</th></tr></thead><tbody>${routeRows(e.paths)}</tbody></table></div></details>
   <details><summary>Почему выбран первый ход</summary><div class="stack">${e.run.log[0].map(v=>`<div><div class="spread"><b>${seq(v.seq)}</b><b class="accent">${fmt(v.avg,3)}</b></div><small>${v.seq.map(id=>marks(id)+' ('+fmt(p.score[id])+')').join(' → ')}</small></div>`).join('')}</div></details>
  </section>
  ${readings()}${sources()}`;
 }
 function experiment(){
  const first=RouteModel.solver(winter,q.weights,q.depth,q.locks).run().path;
  const modes=[['Исходный алгоритм',first],['Смысловая оценка',e.prev.path],['С отзывами · '+pct+'%',e.run.path]];
  return `<section class="stack">
    <div class="spread"><h2>Три этапа расчёта</h2><small>Один граф · одинаковые опоры и глубина</small></div>
    <div class="trio m-steps">${modes.map(([title,path],i)=>`<div><div class="eyebrow">${title}</div>
    <div class="chain">${path.map((id,j)=>'<div class="'+(i&&modes[i-1][1][j]!==id?'heat':'')+'">'+name(id)+'</div>').join('')}</div></div>`).join('')}</div>
    <small>Золотым отмечены замены относительно соседнего столбца. Актуальный разбор — ${esc(q.audit?.label||'исходные оценки без LLM')}. Рынок влияет на поиск только здесь. Чтобы перенести решение на карту, закрепите путь в отдельной копии.</small>
   </section>`;
 }
 function openings(){
  return `<details><summary>Прочитать два варианта начала</summary>
   <div class="duo"><div class="m-prose"><small>А · Семейная тайна</small>
   <p>Велена соскребла варежкой снег с камня. Буквы вырезал отец. У него у каждой «е» нижняя чёрточка загибалась кверху, будто крючок на щуку.</p>
   <p>На камне стояло её имя.</p>
   <p>День рождения она узнала сразу. Под ним, там, где полагалось быть дню смерти, отец вырезал то же самое число.</p>
   <p>— Мам, а кто здесь лежит?</p>
   <p>Мать опустила на снег корзину.</p>
   <p>— Теперь уже никто.</p></div>
   <div class="m-prose"><small>Б · Обрядовая песня</small>
   <p>У колодца бабы пели про Радомира.</p>
   <p>Велена остановилась с пустыми вёдрами. До этой минуты она ещё могла сказать себе, что мать ей подыграла. Что пожалела, вот и поставила за столом лишнюю миску.</p>
   <p>— Тётка Дарья, а кто вас этой песне научил?</p>
   <p>— Да твой же отец. Ещё до того, как ты родилась.</p>
   <p>На последнем куплете Дарья сбилась. Долго глядела на вёдра в своих руках.</p>
   <p>— А у меня ведь, Велена, тоже вроде сын был?</p></div></div>
   <small>Два новых эскиза для слепого теста. В расчёт вошли только прежние сцены. Реакцию на эти тексты ещё предстоит измерить.</small>
  </details>`;
 }

 function render(record){
  if(!sameStory(record.g))return '<section class="stack"><h2>Для этих сцен ещё нет разметки</h2><p>Словарь и привязка тем подготовлены для исходного текста «Следов зимы». Для воспроизведения откройте его отдельной копией.</p>'+btn('Открыть эксперимент','Report.experiment()','primary')+'</section>';
  q=record;p=L.panel(period);e=L.evaluate(q,p,pct/100);s=L.stress(q,period,pct/100);
  changed=e.prev.path.filter((v,i)=>e.run.path[i]!==v).length;
  return `<div class="market stack">${summary()}${experiment()}${details()}</div>`;
 }
 function read(){
  modal('Маршрут · '+pct+'%',e.run.path.map((id,i)=>`<div><b class="accent">0${i+1} &nbsp; ${name(id)}</b><p>${esc(byId(id).body)}</p><small>${marks(id)}</small></div>`).join('')+'<small>Сюжет · '+fmt(e.selected.q)+' / Темы · '+fmt(e.selected.m)+' / Индекс · '+fmt(e.selected.total)+'</small>');
 }
 function csv(){
  const lines=[['Место','Без рынка','Путь','Сюжет','Темы','Индекс','Вес','Период','Глубина','Пошаговый выбор'],...e.paths.map(x=>[x.rank,x.oldRank,x.path.map(id=>byId(id).title).join(' → '),fmt(x.q,5),fmt(x.m,5),fmt(x.total,5),pct+'%',L.periods[period],q.depth,x.key===e.selected.key?'Да':''])];
  Report.out('Story-OS-'+period+'-'+pct+'.csv','\ufeff'+lines.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(';')).join('\r\n'),'text/csv')
 }
 return {render,read,csv,weight:v=>{pct=v;Report.show(7)},period:v=>{period=v;Report.show(7)},pin:()=>Report.pinCopy(e.run.path),saveData:()=>Report.out('Story-OS-reader-panel.json',JSON.stringify(L.sample,null,2),'application/json')};
})();
