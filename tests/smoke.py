import os,tempfile
from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as a,tempfile.TemporaryDirectory() as tmp:
 b=a.chromium.launch(executable_path=os.getenv('CHROME'),args=['--disable-gpu'])
 p=b.new_page(viewport={'width':1400,'height':1000})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.set_default_timeout(2000)
 p.goto(Path('index.html').resolve().as_uri()+'#velena')
 def click(x): p.get_by_text(x,exact=True).first.click()
 def fill(k,s):p.locator('#'+k).fill(s)
 click('Редактор проектов');click('Чтение');click('След на снегу');click('Шаг назад');click('Сюжет')
 click('1');assert 'Погоня' in p.locator('.sel').inner_text()
 click('3');assert 'След на снегу' in p.locator('.sel').inner_text()
 click('Редактор');click('Сценарист');click('Аналитик')
 click('Выбрать «След на снегу» →');click('Карта');click('Ответвиться здесь')
 click('Версии');click('Восстановить')
 click('＋ Проект');fill('name','Моя игра');fill('hero','Алекс');p.locator('#fmt').select_option('1')
 click('Сохранить');click('＋ Опорное событие');fill('lock','Встреча');p.locator('#force').select_option('2');click('Сохранить')
 assert p.locator('.branch').count()==1
 click('＋ Свой вариант');fill('name','Ключ');fill('body','Встреча в саду');p.locator('#kind').select_option('1');click('Добавить свой вариант');click('Выбрать «Ключ» →')
 click('Автоплан до финала');click('Принять план');p.reload();click('Редактор проектов')
 assert 'Встреча в саду' in p.locator('main').inner_text()
 click('Аналитика');click('Персонажи');click('＋ Персонаж');fill('name','Мирон');click('Сохранить');click('Файлы')
 with p.expect_download() as d:click('Скачать проект JSON')
 filename=Path(tmp)/'story.json';d.value.save_as(filename)
 p.locator('input[type=file]').set_input_files(filename)
 p.wait_for_selector('dialog',state='hidden')
 p.set_viewport_size({'width':360,'height':800})
 p.locator('header select').select_option('2')
 for t in ['Сюжет','Карта','Персонажи','Аналитика','Версии']:
  click(t);assert p.evaluate('document.documentElement.scrollWidth')<=360,t
 assert not errors,errors
 print('UI OK')
 b.close()
