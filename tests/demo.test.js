const assert=require('node:assert/strict'),test=require('node:test'),vm=require('node:vm'),fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8');
function boot(hash='#velena',saved=new Map()){
 const nodes=new Map();
 const el=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',showModal(){this.open=true},close(){this.open=false}});return nodes.get(id)};
 const c=vm.createContext({window:{addEventListener(){}},document:{querySelector:el},location:{protocol:'file:',hostname:'',hash},structuredClone,
 localStorage:{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)},setTimeout:()=>1,clearTimeout(){},scrollTo(){}});
 vm.runInContext(html.split('<script>')[1].split('</script>')[0],c);
 return {el, saved, app:()=>el('#app').innerHTML,dialog:()=>el('#dlg'),run:s=>vm.runInContext(s,c)};
}
test('default demo compares real solver paths and previews without making a choice',()=>{
 const b=boot();assert.match(b.app(),/Что меняется, если смотреть дальше|Обе глубины рекомендуют один путь/);
 assert.match(b.app(),/Один шаг[\s\S]+Три шага/);const start=b.app();
 b.run('Report.previewDepth(3)');assert.equal(b.dialog().open,true);assert.match(b.dialog().innerHTML,/Маршрут · 3 шага/);assert.equal(b.app(),start);
 b.run('Report.pick(0)');assert.match(b.app(),/Закрепить этот ход/);
 const act=b.app().match(/onclick="(Report\.pin\('[^']+'\))"/)[1];b.run(act);assert.match(b.app(),/Закреплено сцен · 1/);
});
test('market exposes evidence and reproduces the small commercial gap',()=>{
 const b=boot('#market');assert.match(b.app(),/Снимок LiveLib/);assert.match(b.app(),/269 фрагм/);
 b.run('MarketView.weight(40)');assert.match(b.app(),/0,027/);assert.match(b.app(),/Перевес меньше 0,15/);b.run('MarketView.read()');assert.equal(b.dialog().open,true);
});
test('wizard accepts a fresh detective premise, branches by choice, reloads, undoes and exports',()=>{
 let b=boot('#wizard');assert.match(b.app(),/С чего начинается/);
 b.el('#bwGenre').value='detective';b.el('#bwPremise').value='Библиотекарь находит некрологи завтрашнего дня. Путешествий во времени нет.';
 b.run('BookWizard.start({preventDefault(){}})');assert.match(b.app(),/нет сопоставимой выборки/);
 assert.equal(b.run('BookWizard.options().length'),3);b.run('BookWizard.pick(0)');const a=b.run('BookWizard.options()[0].based');
 b.run('BookWizard.undo(); BookWizard.pick(1)');assert.notEqual(b.run('BookWizard.options()[0].based'),a);
 b.el('#bwCustom').value='<слово> кассира меняет улику';b.run('BookWizard.custom({preventDefault(){}})');
 assert.match(b.app(),/&lt;слово&gt;/);assert.doesNotMatch(b.app(),/<слово>/);
 b=boot('#wizard',b.saved);assert.match(b.app(),/Шаг 3 из 5/);assert.match(b.app(),/Путешествий во времени нет/);
 b.run('BookWizard.map()');assert.match(b.app(),/Карта выбранных событий/);b.run('BookWizard.show()');
 b.run('BookWizard.pick(0);BookWizard.pick(2);BookWizard.pick(1)');assert.match(b.app(),/Черновой план · 5 глав/);
 const exp=b.run("Report.out=(...x)=>globalThis.exported=x;BookWizard.exportPlan();exported");
 assert.equal((exp[1].match(/Глава /g)||[]).length,5);assert.match(exp[1],/Путешествий во времени нет/);
});
test('another fresh premise sees bounded genre context, not a branch market score',()=>{
 const b=boot('#wizard');b.el('#bwGenre').value='slavic';b.el('#bwPremise').value='У мельничихи исчезает тень, а река помнит последний обряд.';
 b.run('BookWizard.start({preventDefault(){}})');assert.match(b.app(),/28 книг, 269 фрагментов/);
 assert.match(b.app(),/Рыночный контекст: Семья и родство/);assert.match(b.app(),/Нет рыночного предпочтения/); assert.equal(b.run('BookWizard.marketSignals([{text:"Непомеченное событие"}]).signals[0]'),null);assert.match(b.app(),/цена обряда/);
});
