from pathlib import Path
exec(Path("tests/smoke.py").read_text().split("go('/')")[0])
go('/#guia/mundo')
p.click('.m-body [data-mcap="3"]')
assert p.locator('.nc-index button').count()==10
p.wait_for_timeout(350)
p.screenshot(path='/tmp/index13.jpg')
p.click('.nc-index [data-mcap="13"]')
p.click('.nc-gallery summary')
p.wait_for_selector('.nc-grid button')
assert p.locator('.nc-grid button').count()==107
p.click('.nc-grid button:last-child')
p.keyboard.press('ArrowRight')
assert p.inner_text('.nc-view span')=='1 / 107'
p.keyboard.press('Escape')
p.wait_for_selector('.nc-view',state='detached')
p.click('[data-mcap="15"]')
print(p.locator('.m-card').count(),p.locator('.nc-tile').count(),errors)
p.set_viewport_size({'width':390,'height':825})
p.wait_for_timeout(350)
p.screenshot(path='/tmp/mobile13.jpg')
assert p.locator('.m-card .nc-tile').count()==5
for key,n in dict(floresta=1,buraco=3,zona=3,bar=1,abismo=3,amanha=25,night=19,belford=7,marrakesh=28,koravia=19,ogami=20,sol=2,atlantis=23,magos=107,haima=55).items():
 if key=='amanha' or p.locator('.nc-gallery').count():
  p.select_option('#mSel',str(5+list(['amanha','night','belford','marrakesh','koravia','ogami','sol','atlantis','magos','haima']).index(key)))
 assert ev('return document.body.scrollWidth<=390')
 p.locator('[data-arte="'+key+'"]').first.click()
 p.wait_for_function("document.querySelector('.nc-view img')?.naturalWidth>0")
 assert p.inner_text('.nc-view span')==f'1 / {n}'
 p.click('.nc-view [aria-label="Fechar"]')
assert not errors,errors
print('15 galerias OK')
b.close()
pw.stop()
