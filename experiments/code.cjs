// Local first-pass coding helper. Never save or send the source texts.
const rx=require('./dictionary.json');
function windowOf(body){
 return body.replaceAll('\u00a0',' ').replaceAll('Содержит спойлеры[Button: Открыть]','').replace(/Оценка: \d/g,'').replace(/\s+/g,' ').trim().slice(0,380).toLowerCase().replaceAll('ё','е');
}
function scan(rows){
 const signatures=new Set();
 return rows.map(({id,date,body})=>{
  if(!id||!/^\d{4}-\d\d-\d\d$/.test(date)||!body||typeof body!=='string')throw Error('Проверьте id, date, body');
  const text=windowOf(body),tok=text.match(/[а-яa-z0-9]+/g)||[];
  const grams=tok.slice(17).map((_,i)=>tok.slice(i,i+18).join(' '));
  const duplicate=grams.some(g=>signatures.has(g));
  if(!duplicate)for(const gram of grams)signatures.add(gram);
  const tags=Object.keys(rx).filter(k=>new RegExp('(?<![а-я])(?:'+rx[k]+')(?![а-я])','u').test(text));
  const ritual=tags.includes('folk')&&/(?:^|[^а-я])(?:обряд|ритуал|песн)[а-я]*/u.test(text);
  return {id,date,tags,...(ritual?{ritual}:{}),...(duplicate?{duplicate:true}:{})};
 });
}
if(require.main===module){
 const rows=JSON.parse(require('node:fs').readFileSync(0,'utf8'));
 console.log(JSON.stringify(scan(rows),null,2));
}
module.exports={scan};
