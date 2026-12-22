const t=require('node:test'),assert=require('node:assert/strict'),m=require('../routes'),g=require('../winter');
const solve=(d,locks=[])=>m.solver(g,[40,35,25],d,locks);
t('Demo: the short horizon and the deep run differ',()=>{
 const fast=solve(1).run(),long=solve(3).run();
 assert.equal(fast.path[0],'witness');assert.equal(solve(2).run().path[0],'witness');
 assert.deepEqual(long.path,['belief','mother','guardian','bargain','name']);
 assert.equal(fast.path.at(-1),'empty');
 assert(Math.abs(fast.avg-89.56)<1e-6);assert(Math.abs(long.avg-95.05)<1e-6);
 assert.equal(solve(3).total,80);
});
t('All horizons agree with an independent enumeration at every reachable prefix',()=>{
 const by=id=>g.nodes.find(n=>n.id===id);
 const paths=(prev,limit)=>{
  if(!limit||prev&&!by(prev).next.length)return [[]];
  return (prev?by(prev).next:g.nodes.filter(n=>!n.stage).map(n=>n.id)).flatMap(id=>paths(id,limit-1).map(tail=>[id,...tail]));
 };
 const all=paths(null,5);assert.equal(all.length,80);
 for(const path of all)for(const d of [1,2,3]){
  const a=solve(d);
  for(let i=0;i<5;i++){
   const prev=path[i-1],options=paths(prev,d),rank=a.rank(prev);
   assert.equal(rank[0].avg,Math.max(...options.map(a.mean)));
   assert.equal(options.length,rank.reduce((n,b)=>n+b.horizons,0));
  }
  const b=solve(d,path);assert.equal(b.total,1);assert.deepEqual(b.run().path,path)
 }
});
t('Invalid graphs, impossible or unreachable anchors rejected',()=>{
 for(const patch of [x=>x.nodes[0].next=['witness'],x=>x.nodes[0].next=[],x=>x.nodes[0].id='bad"',x=>x.nodes[0].score=[101,88,80],x=>x.nodes[1].id='witness',x=>x.nodes[0].next=['ledger']]){
  const copy=structuredClone(g);patch(copy);assert.throws(()=>m.validate(copy))
 }
 assert.throws(()=>solve(3,['belief','grave']).run());
 assert.equal(solve(3,[null,null,null,null,'silence']).run().path.at(-1),'silence');
});
