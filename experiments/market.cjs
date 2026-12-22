// Offline replay, from the saved coding sheet and the unchanged 0.3 story.
const L=require('../market'),R=require('../routes'),M=require('../semantic'),winter=require('../winter');
const q={g:M.apply(winter,require('./daniel.json')),weights:[40,35,25],depth:3,locks:[]};
const title=id=>q.g.nodes.find(x=>x.id===id).title;
const names=path=>path.map(title).join(' → ');
function replay(period,w){
 const p=L.panel(period),r=L.evaluate(q,p,w),s=L.stress(q,period,w);
 const v=r.paths,range=L.resample(p,v[0],v[1],w);
 return {period,weight:w,books:p.books.length,count:p.n,authors:p.authors.length,
  from:p.start,to:p.end,topics:p.stats,ritual:p.ritual,selected:names(r.run.path),rank:r.selected.rank,
  margin:v[0].total-v[1].total,range,stable:s.stable,changedWithout:s.variants.filter(x=>x.key!==r.selected.key).map(x=>x.author),
  changedRanks:v.filter(x=>x.rank!==x.oldRank).length,
  tests:s.tests.map(v=>[v.title,v.key,v.gap]),routes:v,steps:r.run.log};
}
const baseline=R.solver(winter,q.weights,3).run().path;
const control=R.solver(q.g,q.weights,3);
const out={raw:names(baseline),rawRescored:control.mean(baseline),semantic:names(control.run().path),semanticScore:control.run().avg,
 runs:['all','recent','modern','before'].flatMap(k=>[0,.2,.4].map(w=>replay(k,w)))};
if(process.argv.includes('--json'))console.log(JSON.stringify(out,null,2));
else{
 console.log('Исходный маршрут •',out.raw,'\nПо общей смысловой шкале •',out.rawRescored.toFixed(2));
 console.log('После смысловой оценки •',out.semantic,out.semanticScore);
 for(const run of out.runs){
  console.log('\n'+L.periods[run.period]+' · вес '+run.weight*100+'% · '+run.count+' фрагментов');
  for(const v of run.routes.slice(0,2))console.log('  ',v.total.toFixed(4),names(v.path));
  console.log('  Сохранили маршрут при исключении авторов',run.stable,'из',run.authors);
  console.log('  Разрыв',run.margin.toFixed(4),'· центральные 95% повторов',run.range.lo.toFixed(3),run.range.hi.toFixed(3))
 }
}
