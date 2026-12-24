"""Teste local com Chromium. Usa a interceptação de requests de smoke.py."""
from pathlib import Path
exec(Path("tests/smoke.py").read_text().split("go('/')")[0])
try:
 for width in [1320,390]:
  p.set_viewport_size({'width':width,'height':850})
  go('/')
  p.wait_for_function("typeof S !== 'undefined' && typeof telaPassiva === 'function'")
  ev("""S.F={vals:{HP:80,SP:30,ENERRGIA:30},opcoes:{},tipos:{}};
  S.calc={vals:S.F.vals};S.edit={i:1,nome:'Ensaio',tipo:'Passiva',fx:[],narr:'',H:0};
  document.getElementById('app').innerHTML=telaPassiva(S.edit)""")
  p.locator('details.lab21').first.evaluate('el=>{el.open=true;el.querySelectorAll("details").forEach(d=>d.open=true)}')
  p.fill('#v21txt','Ao sofrer dano, ganha 5 de escudo.')
  p.select_option('#v21event',label='Ao sofrer dano')
  p.click('[data-lab21="sim"]')
  p.wait_for_function("document.querySelector('#v21res').textContent.includes('HP 50 · EN 20 · SP 20 · escudo 5')")
  assert ev("return document.querySelector('.lab21').getBoundingClientRect().right<=innerWidth+1")
  p.click('[data-lab21="reset"]')
  p.wait_for_function("document.querySelector('#v21res').textContent.includes('Depois')")
  assert ev('return S.edit.H===0 && !S.edit.pas.regra21')
  print('OK',width)
 assert not errors,errors
finally:
 b.close()
 pw.stop()
