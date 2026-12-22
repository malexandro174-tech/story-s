// An acyclic, layered graph, with explicit author-approved transitions.
const RouteModel=(()=>{
 const fields=['Эмоция','Связность','Продолжение'];
 function validate(g){
  function need(ok,msg){if(!ok)throw Error(msg)}
  const text=s=>typeof s==='string'&&s.length<=5000&&s.trim().length>0;
  const list=(x,fn,n)=>Array.isArray(x)&&x.length>0&&x.length<=n&&x.every(fn);
  need(g&&g.schema==='story-os/route-2','Нужен документ story-os/route-2');
  need([g.title,g.genre,g.intro,g.format].every(text)&&list(g.canon,text,20),'Проверьте название, формат, замысел и канон');
  need(list(g.stages,text,12)&&g.stages.length>=2,'Нужно от 2 до 12 этапов');
  need(list(g.nodes,v=>v&&typeof v==='object',100),'Нужны сцены');
  const seen=new Set(),by=new Map();
  for(const n of g.nodes){
   need(typeof n.id==='string'&&/^[a-z][a-z0-9_]{0,24}$/.test(n.id)&&!by.has(n.id),'Повтор или недопустимый идентификатор');
   need(Number.isInteger(n.stage)&&n.stage>=0&&n.stage<g.stages.length,'Неизвестный этап '+n.id);
   need([n.title,n.body,n.reason,n.review].every(text),'Заполните сцену, мотив и замечание редактора · '+n.id);
   need(Array.isArray(n.score)&&n.score.length===3&&n.score.every(x=>Number.isInteger(x)&&x>=0&&x<=100),'Оценки от 0 до 100 · '+n.id);
   need(Array.isArray(n.next)&&n.next.length<=8&&new Set(n.next).size===n.next.length,'Проверьте переходы · '+n.id);
   by.set(n.id,n);
  }
  for(const n of g.nodes){
   need((n.next.length===0)===(n.stage===g.stages.length-1),'Тупик или продолжение после финала · '+n.id);
   for(const id of n.next){
    need(by.get(id)?.stage===n.stage+1,'Переход должен вести на следующий этап · '+n.id);
    seen.add(id);
   }
  }
  need(g.nodes.every(x=>!x.stage||seen.has(x.id)),'Есть недостижимая сцена');
  if(g.context!==undefined){
   need(g.context&&typeof g.context==='object'&&!Array.isArray(g.context),'Проверьте оценки связей');
   for(const n of g.nodes)for(const id of n.next){
    const e=g.context[n.id+':'+id];
    need(e&&Number.isInteger(e.value)&&e.value>=0&&e.value<=100&&text(e.note),'Не хватает оценок переходов')
   }
  }
  return g
 }
 function solver(g,weights,depth,locks=[],blend=null){
  validate(g);
  if(![1,2,3].includes(depth)||!Array.isArray(weights)||weights.length!==3||!weights.every(x=>Number.isInteger(x)&&x>=1&&x<=100))throw Error('Проверьте глубину и веса');
  if(!Array.isArray(locks)||locks.length>g.stages.length||!locks.every((id,i)=>id==null||g.nodes.some(x=>x.stage===i&&x.id===id)))throw Error('Неизвестная опорная сцена');
  const nodes=new Map(g.nodes.map(x=>[x.id,x]));
  const first=g.nodes.filter(n=>!n.stage).map(n=>n.id);
  const sum=a=>a.reduce((s,x)=>s+x,0),den=sum(weights);
  const metrics=(id,prev)=>{
   const v=nodes.get(id).score.slice(),e=g.context?.[prev+':'+id];
   if(e&&prev)v[1]=(v[1]+e.value)/2;
   return v;
  };
  if(blend && (!Number.isFinite(blend.w)||blend.w<0||blend.w>1||!g.nodes.every(n=>Number.isFinite(blend.score[n.id])&&blend.score[n.id]>=0&&blend.score[n.id]<=100)))throw Error('Проверьте индекс и вес читательских упоминаний');
  const val=(id,prev)=>{
   const q=sum(metrics(id,prev).map((x,j)=>x*weights[j]))/den;
   return blend ? (1-blend.w)*q+blend.w*blend.score[id] : q
  };
  const mean=(path,prev)=>sum(path.map((id,i)=>val(id,i?path[i-1]:prev)))/path.length;
  // Only count continuations that reach a legal ending. No scores beyond horizon.
  const counts=new Map();
  function count(id){
   if(counts.has(id))return counts.get(id);
   const n=nodes.get(id);
   const no=locks[n.stage]&&locks[n.stage]!==id;
   const total=no?0:n.next.length?sum(n.next.map(count)):1;
   counts.set(id,total);return total;
  }
  const choices=id=>(id?nodes.get(id).next:first).filter(count);
  function look(id,d,prev){
   const children=d>1?choices(id).map(c=>look(c,d-1,id)):[];
   children.sort((a,b)=>b.avg-a.avg||b.immediate-a.immediate);
   const seq=[id,...(children[0]?.seq||[])];
   return {id,immediate:val(id,prev),seq,avg:mean(seq,prev),horizons:sum(children.map(x=>x.horizons))||1}
  }
  function rank(prev,d=depth){
   return choices(prev).map(id=>look(id,d,prev)).sort((a,b)=>b.avg-a.avg||b.immediate-a.immediate)
  }
  function run(){
   const path=[],log=[];
   for(const _ of g.stages){
    const scores=rank(path.at(-1));
    if(!scores.length)throw Error('Эти сцены нельзя совместить. Снимите одну из опор.');
    log.push(scores);path.push(scores[0].id);
   }
   return {path,log,avg:mean(path)}
  }
  return {val,metrics,mean,rank,choices,run,count,at:id=>nodes.get(id),total:sum(first.map(count))};
 }
 return {fields,solver,validate};
})();
if(typeof module!=='undefined')module.exports=RouteModel;
