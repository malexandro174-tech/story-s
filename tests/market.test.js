const t=require('node:test'),assert=require('node:assert/strict');
const g=require('../winter'),L=require('../market'),M=require('../semantic');
const q={g:M.apply(g,require('../experiments/daniel.json')),weights:[40,35,25],depth:3,locks:[]};
const p=L.panel(),run=(w,k='all',o={})=>L.evaluate(q,L.panel(k,o),w);
const A='birth/grave/names/bargain/name', B='belief/mother/names/bargain/name';
t('Review provenance, dates, deduplication and complete mapping',()=>{
 const rows=L.sample.books.flatMap(b=>b.reviews);
 assert.equal(rows.length,271);assert.equal(p.n,269);assert.equal(p.books.length,28);
 assert.equal(p.authors.length,19);assert.equal(L.panel('recent').n,48);
 assert.equal(new Set(rows.map(r=>r.id)).size,271);
 assert.equal(new Set(p.books.map(b=>b.url)).size,28);
 for(const b of p.books){
  assert.equal(new URL(b.url).hostname,'www.livelib.ru');
  for(const r of b.reviews){
   assert.ok(r.tags.every(k=>L.keys.includes(k))&&(!r.ritual||r.tags.includes('folk')));
   assert.equal(new Date(r.date).toISOString().slice(0,10),r.date);
   assert.ok(!r.body&&r.date<=L.sample.asOf);
  }
 }
 for(const n of g.nodes)assert.equal(new Set(L.tags[n.id]).size,2);
 assert.deepEqual(L.keys.map(k=>p.stats[k].raw),[53,52,39,31,33,21,18,17]);
 assert.equal(p.ritual,8);
 assert.throws(()=>L.panel('foo'));assert.throws(()=>run(.5));
});
t('The first decision, full enumeration, updated weights and unchanged ending',()=>{
 for(const [period,w,key] of [['all',0,A],['all',.2,A],['all',.36,A],['all',.37,B],['all',.4,B],['recent',.2,B],['modern',.2,B]]){
  const r=run(w,period);
  assert.equal(r.selected.key,key);assert.equal(r.best.key,key);
  assert.equal(r.paths.length,80);assert.equal(new Set(r.paths.map(x=>x.key)).size,80);
  for(const row of r.paths)assert.ok(Math.abs(row.total-((1-w)*row.q+w*row.m))<1e-10);
 }
 assert.equal(run(0).best.q,91.12);assert.equal(run(.2).paths.filter(v=>v.rank!==v.oldRank).length,63);
 assert.equal(run(.2).best.total.toFixed(3),'75.330');assert.equal(run(.4).best.total.toFixed(3),'59.567');
 assert.equal(run(.2,'recent').best.total.toFixed(3),'75.624');
 assert.equal(run(.4,'all',{narrow:true}).selected.key,A);
 assert.equal(run(.2,'recent',{narrow:true}).selected.key,A);
});
t('Repeated comparisons use the same books, and stress testing removes entire author groups',()=>{
 const b=L.panel('before',{matched:true}),c=L.panel('recent',{matched:true});
 assert.deepEqual(b.books.map(x=>x.id),c.books.map(x=>x.id));assert.deepEqual([b.books.length,b.n,c.n],[17,127,43]);
 const x=L.evaluate(q,c,.2);
 assert.equal((x.best.total-x.paths[1].total).toFixed(3),'0.006');
 for(const [k,w,num] of [['all',.2,19],['all',.4,16],['recent',.2,12]]){
  const r=run(w,k),sample=L.panel(k);
  assert.equal(L.stress(q,k,w).stable,num);
  const range=L.resample(sample,r.best,r.paths[1],w);
  assert.ok(range.lo<0&&range.hi>0);
 }
});
t('A locked final scene always survives, also with short horizons',()=>{
 for(const d of [1,2,3]){
  const constrained=L.evaluate({...q,depth:d,locks:[null,null,null,null,'empty']},p,.4);
  assert.ok(constrained.paths.every(r=>r.path.at(-1)==='empty'));
  const r=L.evaluate({...q,depth:d,locks:constrained.selected.path},p,.4);
  assert.equal(r.paths.length,1);
 }
});
t('Coding helper stores only minimal features and detects long duplicates',()=>{
 const body='Сестра нашла брата, тайну семьи скрывал обряд. '+('Она долго думала о семье. '.repeat(6));
 const r=require('../experiments/code.cjs').scan([1,2].map(id=>({id,date:'2025-12-15',body})));
 assert.ok(r[0].tags.includes('kin')&&r[0].ritual);assert.ok(r[1].duplicate&&!r[0].body)
});
