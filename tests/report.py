from playwright.sync_api import sync_playwright
from pathlib import Path
import json, tempfile,os
with sync_playwright() as a,tempfile.TemporaryDirectory() as tmp:
 b=a.chromium.launch(executable_path=os.getenv('CHROME'),args=['--disable-gpu'])
 p=b.new_page(viewport={'width':1440,'height':960})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.set_default_timeout(2300)
 p.goto(Path('index.html').resolve().as_uri()+'#velena')
 def click(x):p.get_by_text(x,exact=True).first.click()
 def has(s):assert s in p.locator('body').inner_text(),s
 def download(label,file):
  with p.expect_download() as d: click(label)
  d.value.save_as(file)
 has('91,12');click('До и после →');has('85,01');has('Сравнение на одной шкале');click('Исходная версия отдельной копией')
 has('Право на имя');has('95,1')
 click('1');has('Лишняя чашка');click('2');has('Лишняя чашка');click('3');has('Право на имя')
 click('Карта');p.locator('.world button').last.click();click('Закрепить и пересчитать');has('Закреплено сцен · 1');click('Снять все опоры');click('Итог')
 click('Пройти развилки →');click('Последняя свидетельница');click('Закрепить этот ход')
 click('Итог');has('Закреплено сцен · 1');p.reload();has('Закреплено сцен · 1')
 click('Снять все опоры');has('Право на имя');click('Развилки');click('Править сцену')
 p.fill('#rtname','Новая линия');click('Сохранить и пересчитать');has('Новая линия')
 click('Сравнение');click('Продолжение');click('Баланс')
 click('Экспорт ↓');file=Path(tmp)/'project.json';download('Все ветки и настройки · JSON',file)
 click('Мои разборы');click('Новая копия «Следов зимы»')
 click('Даниэль');click('Импортировать ответ JSON')
 bad=Path(tmp)/'bad.json';bad.write_text('{}');p.locator('dialog input').set_input_files(bad)
 p.wait_for_function("document.getElementById('issue').innerText.length>1")
 p.locator('dialog input').set_input_files(file)
 p.wait_for_selector('dialog',state='hidden');has('Новая линия')
 download('Сохранить разбор ↓',Path(tmp)/'result.txt')
 assert 'Новая линия' in (Path(tmp)/'result.txt').read_text()
 click('Редактор проектов');click('Даниэль');download('Скачать задание · TXT',Path(tmp)/'brief.txt')
 assert 'story-os/route-2' in (Path(tmp)/'brief.txt').read_text()
 click('← Итоговый разбор')
 p.set_viewport_size({'width':360,'height':820})
 for t in ['Итог','Сравнение','Развилки','Карта','Даниэль','Оценка','LLM']:
  click(t);assert p.evaluate('document.documentElement.scrollWidth')<=360,t
 assert not errors,errors
 print('Report UI OK')
 b.close()
