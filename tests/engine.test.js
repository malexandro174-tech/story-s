const test=require('node:test'),assert=require('node:assert/strict');
const {rank,project,plan,valid,compact}=require('../engine');
test('short-term leader loses over three decisions',()=>{
 const p=project(true);
 assert.deepEqual([1,2,3].map(n=>rank(p,[],n)[0].id),['0','0','1']);
 assert.deepEqual(rank(p)[0].seq.map(x=>x.value),[73,87,100]);
});
test('all paths from every prefix, bounded horizon, stable scoring',()=>{
 const p=project(true);
 function visit(path){
  const before=JSON.stringify(path),list=rank(p,path);
  if(path.length===6)return assert.equal(list.length,0);
  assert.equal(list.reduce((s,x)=>s+x.count,0),3**Math.min(6-path.length,3));
  assert.equal(JSON.stringify(path),before);
  for(const x of list){assert(x.avg>=0&&x.avg<=100);visit([...path,compact(x)])}
 }visit([]);
});
test('anchors, fixed moves and exports across formats',()=>{
 for(const format of [0,1,2])for(const mode of [0,1,2]){
 const p={...project(),format,mode,locks:{2:'Встреча'},forced:{2:2,4:0}};
 p.path=plan(p);assert.equal(p.path.length,6);assert.equal(p.path[2].lock,'Встреча');assert.equal(p.path[2].kind,2);assert.equal(p.path[4].kind,0);
 assert(valid(JSON.parse(JSON.stringify(p))));assert(!valid({...p,path:[{}]}));
 }});
