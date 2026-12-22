"""Exercise the self-contained file with an offline Chromium session."""
import os,json,tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw, tempfile.TemporaryDirectory() as tmp:
    browser=pw.chromium.launch(executable_path=os.getenv("CHROME"),args=["--disable-gpu"])
    p=browser.new_page(viewport={"width":1440,"height":900},offline=True)
    p.set_default_timeout(2500)
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.goto(Path(os.getenv('INDEX','index.html')).resolve().as_uri())
    def click(text):p.get_by_text(text,exact=True).first.click()
    def check(text):
        assert text in p.locator("body").inner_text(),(text,errors)
    def tab(i):p.locator('.ss-nav button').nth(i).click()
    def door(i):p.locator('.ss-door').nth(i).click()
    def home():p.locator('.ss-homebtn').click()
    def pick(i=0):p.locator('.ss-move').nth(i).get_by_text('Выбрать',exact=True).click()
    def bank(k):return p.evaluate("i=>JSON.parse(localStorage.getItem('story-s:studios:5'))[i]",k)
    def download(jsonfile=True):
        click('Экспорт')
        with p.expect_download() as dl:p.locator('#dlg button').nth(2 if jsonfile else 1).click()
        dest=Path(tmp)/dl.value.suggested_filename
        dl.value.save_as(dest)
        return dest
    assert p.locator("button").count()==3
    door(0)
    p.fill("#ititle","Сад");p.fill("#ipremise","Часы в библиотеке отмеряют дни в обратном порядке.")
    tab(1);p.fill("#ic_name",'Данила');tab(2);p.fill("#ic_test","Время остановилось.")
    tab(3);check("нет сопоставимой выборки")
    assert p.locator('.ss-move').count()==3
    pick();click('Свой ход');p.fill('#idraft','Море замерзает');click("Принять свой ход");click('Отменить ход')
    pick();check('Время остановилось.');pick();pick();pick()
    assert len(bank(0)[0]['choices'])==5
    original=bank(0)[0]
    click("Изменить")
    assert bank(0)[1]==original and len(bank(0)[0]['choices'])==0
    tab(0);click('Открыть пример');tab(3)
    check('На 3 шага вперёд')
    assert p.locator('.ss-move').count()==5
    click('Читать путь');check('Чтение вперёд');click('Закрыть')
    assert len(bank(0)[0]['choices'])==0
    for i in range(5):
        pick()
    check("Карта решений")
    assert 'Радомир' in download(False).read_text()
    src=download()
    click('Создать');p.locator('.ss-project').click()
    p.locator('#sImport').set_input_files(src)
    p.wait_for_selector('dialog',state='hidden')
    assert bank(0)[0]==json.loads(src.read_text())
    click('Разбор Велены');check('Право на имя');click('← Студия')
    click('Литературный рынок');check('269 ФРАГМ.');click('← Студия')
    click('Инструменты');click('Перенести замысел в редактор развилок')
    assert p.evaluate("valid(p) && p.idea.includes('Велена')")
    click('← Студия');home()
    door(1);click('Открыть пример');tab(2)
    p.locator('#iv_0').press('ArrowRight')
    assert bank(1)[0]['curve'][0]==3
    tab(3);pick();pick();pick();check('Запас исчерпан');pick(1);pick(1)
    check('Путь игрока');assert 'Улики / доверие / запас' in download(False).read_text()
    home();door(2);click('Открыть пример')
    p.select_option('#igenre','Аудиоспектакль')
    assert not p.locator('#iratio').count()
    p.fill('#itarget','50')
    tab(1);check('Звуковые сцены');assert not p.locator('#is_picture').count()
    click('+ Сцена');p.fill('#is_title','Моя сцена')
    click('Голос и звук →')
    assert p.input_value('#is_title')=='Моя сцена'
    p.fill('#is_voice','Эфир '*80);check('длиннее сцены')
    tab(3);click('Подогнать под 00:50');check('Точно по плану')
    click('↓');assert bank(2)[0]['shots'][0]['title']=='Звонок'
    tab(4);check('Звонок');click('Пуск');p.wait_for_function('document.querySelector("#playhead").value>0')
    click('Пауза');p.locator('#playhead').press('End');check('Моя сцена')
    assert 'В кадре' not in download(False).read_text()
    p.reload()
    for i in range(3):
        door(i)
        assert p.input_value('#ititle')==['Следы зимы','Нулевой маяк','Последняя частота'][i]
        p.locator('.ss-project').click()
        p.locator('#sImport').set_input_files({'name':'bad.json','mimeType':'application/json','buffer':b'{}'})
        p.wait_for_function('document.querySelector("#sErr").textContent.length>0')
        click('Закрыть')
        if i!=2:
            tab(4);click('Отменить ход')
        for w in [320,390,768,1024,1280]:
            p.set_viewport_size({'width':w,'height':840})
            for j in range(5):
                p.evaluate('j=>Desk.go(j)',j)
                assert p.evaluate("document.documentElement.scrollWidth")<=w,(i,j,w)
        home()
    assert not errors,errors
    browser.close()
    print("Studios OK. Offline workflows, storage, revision, imports, graph, exports, timer and layout.")

