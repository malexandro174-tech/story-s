// The browser keeps an opaque short-lived connection handle in this tab only.
const Providers=(()=>{
 let current=null, choice='openai',local=[],connecting=false;
 const online=location.origin==='http://127.0.0.1:8765';
 const choices={openai:'GPT-4.1 mini · OpenAI',router:'Qwen3 32B · OpenRouter',deepseek:'DeepSeek Flash · DeepSeek',ollama:'Qwen и другие · локальная Ollama'};
 const headers=()=>current?{'X-Story-Session':current.session}:{};
 const label=()=>current?current.model+' · '+choices[current.provider].split(' · ')[1]:'';
 const isLocal=()=>current?.provider==='ollama';
 const status=msg=>{if($('#modelState'))$('#modelState').textContent=msg};
 async function list(){
  const picker=$('#ollamaModel');
  try{
   local=await request('local-models',{});
   if(!picker?.isConnected)return;
   if(!local.length)return status('В Ollama не найдено локальных моделей.');
   picker.innerHTML=local.map(m=>'<option>'+esc(m)+'</option>').join('');
   picker.value=local.find(x=>/qwen/i.test(x))||local[0];
   status('Выберите установленную модель.');
  }catch(e){if(picker?.isConnected)status(e.message)}
 }
 function show(){
  if(!online)return '<section class="stack"><div class="eyebrow">Автономный файл</div><h2>Подключить свою модель</h2><p>Для живого подключения распакуйте архив и дважды нажмите <b>Start-Story-OS.cmd</b> на Windows с Python 3.10+. Откроется локальная версия со вкладкой LLM. На других системах выполните <b>python server.py --open</b>.</p><p>Выберите GPT, Qwen или DeepSeek, вставьте API-ключ выбранного сервиса и нажмите «Активировать». Для Ollama достаточно выбрать установленную модель.</p><small>В автономном файле доступен готовый разбор. Чтобы перенести свои изменения, используйте экспорт JSON.</small>'+btn('Посмотреть результат','Report.show(5)','primary')+'</section>';
  const localMode=choice==='ollama';
  if(localMode)setTimeout(list,0);
  return `<div class="duo"><section class="stack"><div class="eyebrow">Модель для оценки и редактора</div>
  <h2>${current?'Подключено':'Подключить модель'}</h2>
  ${current?'<b class="accent">'+esc(label())+'</b>'+btn('Отключить','Providers.off()'):`
  <label>Модель и провайдер<select id="provider" onchange="Providers.select(this.value)">${Object.entries(choices).map(([v,s])=>'<option value="'+v+'" '+(v===choice?'selected':'')+'>'+s+'</option>').join('')}</select></label>
  ${localMode?'<label>Установленные модели<select id="ollamaModel"><option value="">Автовыбор Qwen</option></select></label>':'<label>API-ключ '+esc(choices[choice].split(' · ')[1])+'<input autocomplete="off" spellcheck="false" id="providerKey" type="password" placeholder="Вставьте ключ выбранного сервиса"></label>'}
  ${btn('Активировать','Providers.activate(this)','primary')}`}
  <p id="modelState" role="status" class="note"></p>
  <small>Активация запрашивает доступ к сервису и каталогу без генерации текста. Ключ хранится в памяти локального сервера до отключения или до истечения 30 минут. После перезагрузки страницы подключитесь заново.</small></section>
  <section class="stack"><h2>Оценить текущую историю</h2><p>Модель получит название, формат, жанр, замысел, канон, этапы, сцены и переходы. Исходные баллы и предыдущие заключения исключены.</p>
  <p class="hint">${current?(isLocal()?'Локальный запрос к Ollama.':'Текст уйдёт внешнему провайдеру. Запрос может быть платным. Для Qwen через OpenRouter данные обрабатывает также поставщик модели.'):'Подключение нужно для нового расчёта. Сохранённые результаты доступны без ключа.'}</p>
  ${current?btn('Проверить состав и запустить','Report.confirmReview()','primary'):''}
  ${btn('К результатам','Report.show(5)','ghost')}</section></div>`
 }
 async function activate(b){
  if(connecting)return;
  const k=$('#providerKey'),provider=choice;
  if(k&&!k.value.trim())return status('Введите API-ключ.');
  const data={provider,key:k?.value.trim()||'',model:$('#ollamaModel')?.value||''};
  if(k)k.value='';
  connecting=true;b.disabled=true;$('#provider').disabled=true;status('Проверяю доступ…');
  try{
   current=await request('connect',data);Report.show(6);status('Доступ проверен. Текст пока не отправлялся.');
  }catch(e){status(e.message)}
  finally{data.key='';connecting=false;b.disabled=false;if($('#provider'))$('#provider').disabled=false}
 }
 async function off(){try{await request('disconnect',{});current=null;Report.show(6)}catch(e){status(e.message)}}
 window.addEventListener('pagehide',()=>{if(current)fetch('/disconnect',{method:'POST',headers:{'Content-Type':'application/json',...headers()},body:'{}',keepalive:true}).catch(()=>{});current=null});
 return {show,activate,off,headers,label,isLocal,select:v=>{if(Object.hasOwn(choices,v)){choice=v;Report.show(6)}}};
})();
