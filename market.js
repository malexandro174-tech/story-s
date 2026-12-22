// Story OS 0.4. Aggregate only coded observations. The corpus never contains review text.
const ReaderLab=(()=>{
 const node=typeof module!=='undefined'&&module.exports;
 const Model=node?require('./routes'):RouteModel;
 const tags=node?require('./experiments/scene-tags.json'):storyTags;
 const sample=node?require('./experiments/readers.json'):readerSample;
 const labels={kin:'Семья и родство',folk:'Мифы и фольклор',love:'Любовь и брак',freedom:'Воля и судьба',loss:'Смерть и утрата',secret:'Тайна и интрига',price:'Выбор и цена',mind:'Память и прошлое'};
 const keys=Object.keys(labels);
 const periods={all:'Все даты',recent:'Только 2026',before:'До 2026',modern:'2024–2026'};
 const sum=arr=>arr.reduce((x,y)=>x+y,0),avg=arr=>sum(arr)/arr.length;
 function panel(period='all',options={}){
  if(!Object.hasOwn(periods,period))throw Error('Неизвестный период');
  const {omit='',narrow=false,byAuthor=false,byReaders=false,matched=false}=options;
  const inRange=r=>!r.duplicate&&(period==='all'||(period==='before'&&r.date<'2026')||(period==='recent'&&r.date.startsWith('2026'))||(period==='modern'&&r.date>='2024'));
  const both=b=>b.reviews.some(r=>!r.duplicate&&r.date<'2026')&&b.reviews.some(r=>!r.duplicate&&r.date.startsWith('2026'));
  const books=sample.books.filter(b=>b.author!==omit&&(!matched||both(b))).map(b=>({...b,reviews:b.reviews.filter(inRange)})).filter(b=>b.reviews.length);
  const reviews=books.flatMap(b=>b.reviews);
  const dates=reviews.map(x=>x.date).sort();
  const authors=[...new Set(books.map(b=>b.author))];
  const getWeight=b=>byAuthor?1/books.filter(x=>x.author===b.author).length:byReaders?Math.log10(1+b.readers):1;
  const weights=books.map(getWeight);
  const stats={};
  for(const key of keys){
   const hits=books.map(b=>b.reviews.filter(r=>narrow&&key==='folk'?r.ritual:r.tags.includes(key)).length);
   stats[key]={raw:sum(hits),books:hits.filter(Boolean).length,p:100*sum(hits.map((x,j)=>weights[j]*x/books[j].reviews.length))/sum(weights)};
  }
  const score=Object.fromEntries(Object.entries(tags).map(([id,fields])=>[id,avg(fields.map(k=>stats[k].p))]));
  return {period,stats,score,books,authors,n:dates.length,start:dates[0],end:dates.at(-1),ritual:reviews.filter(x=>x.ritual).length};
 }
 function evaluate(q,panel,w){
  if(!Number.isFinite(w)||w<0||w>0.4)throw Error('Вес вне диапазона');
  const args=[q.g,q.weights,q.depth,q.locks];
  const base=Model.solver(...args),mix=Model.solver(...args,{w,score:panel.score});
  const prev=base.run(),run=mix.run();
  const paths=[];
  function visit(path){
   const choices=base.choices(path.at(-1));
   if(choices.length)for(const id of choices)visit([...path,id]);
   else paths.push({path,key:path.join('/'),q:base.mean(path),m:avg(path.map(id=>panel.score[id])),total:mix.mean(path)});
  }
  visit([]);
  const sort=(a,b)=>b.total-a.total||b.q-a.q||a.key.localeCompare(b.key);
  paths.sort((a,b)=>b.q-a.q||a.key.localeCompare(b.key));
  paths.forEach((x,i)=>x.oldRank=i+1);
  paths.sort(sort);paths.forEach((x,i)=>x.rank=i+1);
  const locate=path=>paths.find(t=>t.key===path.join('/'));
  return {paths,prev,run,selected:locate(run.path),before:locate(prev.path),best:paths[0],w}
 }
 // Compare the two fixed finalist paths by resampling titles as whole clusters.
 function resample(p,first,second,w,n=2000){
  const means=p.books.map(b=>{
   const rates=Object.fromEntries(keys.map(k=>[k,100*b.reviews.filter(x=>x.tags.includes(k)).length/b.reviews.length]));
   const val=path=>avg(path.map(id=>avg(tags[id].map(k=>rates[k]))));
   return val(first.path)-val(second.path);
  });
  let seed=12222026;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const gaps=[];
  for(let i=0;i<n;i++)gaps.push((1-w)*(first.q-second.q)+w*avg(means.map(()=>means[Math.floor(random()*means.length)])));
  gaps.sort((a,b)=>a-b);
  return {lo:gaps[Math.floor(n*.025)],hi:gaps[Math.ceil(n*.975)-1],n};
 }
 function stress(q,period,w){
  const p=panel(period),main=evaluate(q,p,w),id=main.selected.key;
  const variants=p.authors.map(author=>({author,...evaluate(q,panel(period,{omit:author}),w).selected}));
  const tests=[['Все даты','all',{}],['Только 2026','recent',{}],['До 2026','before',{}],['С 2024 года','modern',{}],['Общие книги · до 2026','before',{matched:true}],['Общие книги · 2026','recent',{matched:true}],['Равный вес авторов',period,{byAuthor:true}],['С учётом числа прочитавших',period,{byReaders:true}],['Узкая метка обряда',period,{narrow:true}]].map(([title,per,opt])=>{
   const group=panel(per,opt);const run=evaluate(q,group,w); return {title,n:group.n,size:group.books.length,gap:run.paths.length>1?run.paths[0].total-run.paths[1].total:null,...run.selected};
  });
  return {variants,tests,stable:variants.filter(v=>v.key===id).length};
 }
 return {panel,evaluate,resample,stress,keys,tags,labels,sample,periods}
})();
if(typeof module!=='undefined')module.exports=ReaderLab;
