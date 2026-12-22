import os, tempfile, csv, json
from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw,tempfile.TemporaryDirectory() as tmp:
    b=pw.chromium.launch(executable_path=os.getenv("CHROME"),args=["--disable-gpu"])
    p=b.new_page(viewport={"width":1440,"height":991})
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.set_default_timeout(3200)
    p.goto(Path(os.getenv('INDEX','index.html')).resolve().as_uri()+'#market')
    def click(text):p.get_by_text(text,exact=True).first.click()
    def check(text):assert text in p.locator("body").inner_text(),text
    check('269 ФРАГМ.');check('0,112');check('91,120')
    click('Коммерческий · 40%');check('Изменено сцен · 2');check('0,027')
    click('Читать выбранный путь');check('Мальчик сам выбирает имя Радомир');click('Закрыть')
    p.select_option("#mPeriod","recent");click('Гибридный · 20%');check('48 ФРАГМ.');check('0,083')
    for title in ['Прочитать два варианта начала','Все места и маршруты','Почему выбран первый ход']:
        click(title)
    p.locator('.m-scroll tbody tr').last.wait_for(state="attached")
    assert p.locator('.m-scroll tbody tr').count()==80
    p.get_by_text('Книги, ссылки и метки по датам').click()
    p.locator('.m-book summary').first.click()
    assert p.locator('.m-book').count()==18
    for w in [1440,768,360]:
        p.set_viewport_size({"width":w,"height":875})
        assert p.evaluate("document.documentElement.scrollWidth")<=w
    for label in ['Маршруты · CSV ↓','Выгрузить разметку ↓']:
        with p.expect_download() as d:click(label)
        dest=Path(tmp)/d.value.suggested_filename
        d.value.save_as(dest)
        with dest.open(encoding='utf-8-sig') as f:
            if dest.suffix=='.csv':
                rows=list(csv.reader(f,delimiter=';'))
                assert len(rows)==81 and 'Рождение бога' in rows[1][2] and rows[1][-1]=='Да'
            else:assert len(json.load(f)['books'])==28
    click('Закрепить в копии →');check('Закреплено сцен · 5');click('Рынок');check('Остался один путь')
    click('Снять все опоры');check('из 80 путей')
    click('Авторский · 0%');check('Маршрут сохранился')
    assert not errors,errors
    b.close()
    print('Market UI, controls, exports and mobile layout OK')
