"""Execute na raiz com CHROME, PDFLIB_LOCAL e Playwright, como tests/criacao.py."""
from pathlib import Path
exec(Path("tests/criacao.py").read_text().split('OPT=')[0])
try:
 assert ev("""setV("ORIGEM","Mercenário");setV("XPORIGEM","999999");recalcular();S.passo=9;render();return !!document.querySelector('[data-s19edit]')""")
 p.set_viewport_size({'width':390,'height':820})
 p.locator('[data-s19edit] summary',has_text='Montar efeito').click()
 p.locator('[data-add19]').click()
 assert ev("""return val('Habilidade suprema - Desc')""")=='Causa [20] de dano em um inimigo.'
 p.locator('[data-kind19]').select_option('fx')
 p.locator('[data-status19] select').select_option(label='Aumento de dano II')
 p.locator('[data-add19]').click()
 assert ev("""return document.querySelector('[data-read19]').innerText.includes('Aumento de dano II → você')""")
 assert not errors,errors
 print("ok editor da ficha")
finally:
 b.close();pw.stop()
s=Path('tests/jogador_r15.py').read_text()
exec(s[:s.index("check('fora da vez")])
try:
 ev("""M.vez=1;x.supNome='Raio';x.supDesc="Causa 123 de dano em um inimigo.";x.arma={tipo:'Familiar',d:5};render();x.fam18.hp.v=0;window.msgs=[];ROOM={emit:async(...params)=>msgs.push(params)};render()""")
 p.locator('[data-recall19]').first.click()
 assert p.locator('[data-confirm19]').is_visible()
 p.locator('[data-act="fechar"]').last.click()
 assert ev("return x.fam18.hp.v")==0
 print('ok cancelamento da reinvocação')
 p.locator('[data-act="sup"]').first.click()
 assert p.locator('#pick19alvo').is_visible()
 p.locator('[data-use19]').click()
 assert not ev('return msgs.some(m=>m[1]?.ped)')
 p.locator('#pick19alvo').select_option(index=1)
 p.locator('[data-use19]').click()
 assert ev("""const m=msgs.find(m=>m[1]?.ped)[1].ped;return [m.d.op,m.d.alvo===y.id,y.hp.v]""")==['ultimate19',True,500]
 print('ok envio do jogador')
 assert ev("""let m=msgs.find(m=>m[1]?.ped)[1].ped;souMestre=true;ROOM=null;UI.pedidos=[{...m.d,pid:m.pid,de:x.id}];aplicarAuto();return [y.hp.v,UI.pedidos.length]""")==[377,0]
 print("ok mestre aplica pedido")
 assert not errors,errors
finally:
 b.close();pw.stop()
exec(s[:s.index("check('fora da vez")])
try:
 ev("""M.vez=1;x.arma={tipo:'Familiar',d:5};render();x.fam18.hp.v=0;window.msgs=[];ROOM={emit:async(...params)=>msgs.push(params)};render()""")
 p.locator('[data-recall19]').first.click()
 p.locator('[data-confirm19]').click()
 assert ev("""let m=msgs.find(m=>m[1]?.ped)[1].ped;souMestre=true;ROOM=null;UI.pedidos=[{...m.d,pid:m.pid,de:x.id}];aplicarAuto();return [m.d.op,x.fam18.hp.v,x.en.v,atual().id===x.fam18.id]""")==['reinvo19',45,30,True]
 print("ok reinvocação do jogador até o mestre")
 assert not errors,errors
finally:
 b.close();pw.stop()
