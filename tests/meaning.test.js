const {test}=require('node:test'),assert=require('node:assert/strict'),m=require('../routes'),g=require('../winter'),s=require('../semantic'),d=require('../experiments/daniel.json');
const newGraph=s.apply(g,d),by=(x,w=[40,35,25],depth=3)=>m.solver(x,w,depth);
const old=by(g).run(),fresh=by(newGraph).run(),plain=by(s.apply(g,d,false)).run();
test('A/B: unchanged story, 24 nodes, 38 links, scores and causal effects',()=>{
 assert.equal(d.nodes.length,24);assert.equal(d.edges.length,38);
 assert.deepEqual(s.clean(g),s.clean(newGraph));
 assert.equal(by(newGraph).total,80);assert.equal(fresh.avg.toFixed(2),'91.12');
 assert.deepEqual(plain.path,fresh.path);assert.deepEqual(fresh.path,['birth','grave','names','bargain','name']);
 assert.equal(by(newGraph).mean(old.path).toFixed(2),'85.01');
 assert.equal(by(s.apply(g,d,false)).mean(old.path).toFixed(2),'86.90');
 assert.equal(plain.avg.toFixed(2),'90.70');
 assert.notEqual(by(newGraph).val('guardian','trial'),by(newGraph).val('guardian','mother'));
 assert(!JSON.stringify(s.clean(g)).includes('"score"'));
});
test('exhaustive verification of 80 paths, all horizons and prior transition',()=>{
 const nodes=new Map(newGraph.nodes.map(n=>[n.id,n]));
 const vals=(path,prev)=>path.map((id,i)=>{
  const n=nodes.get(id),p=i?path[i-1]:prev;
  const link=p?d.edges.find(x=>x[0]===p&&x[1]===id)[2]:n.score[1];
  return (40*n.score[0]+35*(n.score[1]+link)/2+25*n.score[2])/100
 });
 const mean=arr=>arr.reduce((x,y)=>x+y)/arr.length;
 const paths=(prev,k)=>k<=0||prev&&!nodes.get(prev).next.length?[[]]:(prev?nodes.get(prev).next:g.nodes.filter(x=>!x.stage).map(x=>x.id)).flatMap(id=>paths(id,k-1).map(t=>[id,...t]));
 const all=paths(null,5);assert.equal(all.length,80);
 for(const path of all)for(let i=0;i<5;i++)for(let k=1;k<=3;k++){
   const prev=path[i-1],expected=Math.max(...paths(prev,k).map(x=>mean(vals(x,prev))));
   assert(Math.abs(by(newGraph).rank(prev,k)[0].avg-expected)<0.00001);
 }
 const sorted=all.map(x=>mean(vals(x))).sort((x,y)=>y-x);
 assert.equal(sorted[0].toFixed(2),'91.12');assert.equal(sorted[1].toFixed(2),'90.87');
});
test('invalid or partial output never mutates source',()=>{
 for(const change of [o=>o.nodes.pop(),o=>o.edges.pop(),o=>o.nodes[0][1]=105,o=>o.nodes[0][0]='x',o=>o.edges[0]=o.edges[1]]){
  const r=structuredClone(d);change(r);assert.throws(()=>s.apply(g,r))
 }
 assert(!g.context)
});
test('sensitivity: 91 local weight settings',()=>{
 const first={};let n=0;
 for(let x=35;x<=45;x++)for(let y=30;y<=40;y++){
  const z=100-x-y;if(z<20||z>30)continue;
  let p=by(newGraph,[x,y,z]).run().path;n++;
  assert.equal(p.at(-1),'name');first[p[0]]=(first[p[0]]||0)+1
 }
 assert.equal(n,91);assert.deepEqual(first,{birth:87,belief:4})
});
