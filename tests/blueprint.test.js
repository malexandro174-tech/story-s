const test=require("node:test");
const assert=require("node:assert/strict");
const B=require('../blueprint');
test('Independent study projects, clones and exports',()=>{
 for(let k=0;k<3;k++){
   const d=B.demo(k), copy=B.checked(JSON.parse(JSON.stringify(d)));
   assert.deepEqual(d,copy);
   assert(B.plan(d).includes(d.title));
   assert.equal(B.blank(k).title,'');
   assert.throws(()=>B.checked({...d,genre:'bad'}));
 }
});
test('Every legal game route respects stock, has a conclusion and exports that conclusion',()=>{
 const d=B.demo(1);
 let visited=0,closed=false;
 function visit(){
   B.checked(d);
   if(d.choices.length===5){
     assert(B.ending(d));assert(B.plan(d).endsWith(B.ending(d)));
     visited++;return;
   }
   for(const x of B.quests(d)){
     d.choices.push({kind:x.kind,text:x.text});
     if(x.disabled){assert.throws(()=>B.checked(d));closed=true}else visit();
     d.choices.pop();
   }
 }
 visit();assert(closed&&visited>100)
});
test('Voice estimate, fitting and hidden camera notes for audio',()=>{
 const d=B.demo(2),equal=structuredClone(d);
 B.fit(d);assert.deepEqual(d,equal);
 for(const target of [5,6,7,21,87,3275,36000]){
   d.target=target;B.fit(d);
   assert.equal(B.total(d),target);
   assert(d.shots.every(s=>s.seconds>=1));
 }
 d.target=4;assert.throws(()=>B.fit(d));
 assert.equal(B.spoken('один два три',90),2);
 d.genre='Аудиоспектакль';assert(!B.plan(d).includes(d.shots[0].picture));
 assert(B.plan(d).includes(d.shots[0].sound));
});

