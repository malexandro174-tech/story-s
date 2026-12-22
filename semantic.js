const Meaning=(()=>{
 const clean=g=>({schema:g.schema,title:g.title,genre:g.genre,format:g.format,intro:g.intro,canon:g.canon,stages:g.stages,nodes:g.nodes.map(({id,title,body,stage,next})=>({id,title,body,stage,next}))});
 function validate(g,data){
  const nodes=new Set(g.nodes.map(x=>x.id)),edges=new Set(g.nodes.flatMap(x=>x.next.map(y=>x.id+':'+y)));
  const no=()=>{throw Error('Неполная оценка. Проверьте ID, количество сцен, переходы и диапазон баллов.')};
  if(!Array.isArray(data?.nodes)||!Array.isArray(data?.edges))no();
  const num=x=>Number.isInteger(x)&&x>=0&&x<=100;
  const str=x=>typeof x==='string'&&x.trim().length&&x.length<=1500;
  for(const t of data.nodes)if(!Array.isArray(t)||t.length!==5||!nodes.delete(t[0])||!t.slice(1,4).every(num)||!str(t[4]))no();
  for(const t of data.edges)if(!Array.isArray(t)||t.length!==4||!str(t[0])||!str(t[1])||!edges.delete(t[0]+':'+t[1])||!num(t[2])||!str(t[3]))no();
  if(nodes.size||edges.size)no();
  return true;
 }
 function apply(source,rating,links=true){
  validate(source,rating);
  const g=structuredClone(source);delete g.context;
  const dict=new Map(rating.nodes.map(x=>[x[0],x]));
  for(const n of g.nodes){
   const r=dict.get(n.id);n.score=r.slice(1,4);n.review=r[4]
  }
  if(links)g.context=Object.fromEntries(rating.edges.map(([u,v,value,note])=>[u+':'+v,{value,note}]));
  return g;
 }
 return {validate,clean,apply}
})();
if(typeof module!=='undefined')module.exports=Meaning;
