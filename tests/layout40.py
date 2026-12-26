"""Execute na raiz com Playwright e CHROME apontando para Chromium.
V40: painel do personagem à direita no computador; reação fora do painel."""
from pathlib import Path
exec(Path("tests/combate_r11.py").read_text().split("failed=[]")[0])
p.wait_for_function("!!window.__layout40api",timeout=10000)
failed=[]
def check(name,got,exp):
    ok=got==exp;print('ok' if ok else 'FALHOU',name,'' if ok else [got,exp]);ok or failed.append(name)
SOBRE="const rb=document.getElementById('reacBar').getBoundingClientRect(),pn=document.querySelector('.painel').getBoundingClientRect();return !(rb.right<=pn.left||rb.left>=pn.right||rb.bottom<=pn.top||rb.top>=pn.bottom)"
PREP="setup();M.livre=false;rolarIniciativa&&rolarIniciativa();M.vez=0;M.vezId=ordemAtual()[0].id;render();return 1"
for nome,vw in [('celular',(390,844)),('tablet',(900,1100)),('computador',(1366,850))]:
    p.set_viewport_size({'width':vw[0],'height':vw[1]});ev(PREP);p.wait_for_timeout(300)
    check(f'{nome}: reação fora do painel',ev(SOBRE),False)
    check(f'{nome}: sem rolagem lateral',ev("return document.documentElement.scrollWidth<=innerWidth+1"),True)
p.set_viewport_size({'width':1366,'height':850});ev(PREP);p.wait_for_timeout(300)
check('computador: painel é coluna à direita',ev("const r=document.querySelector('.painel').getBoundingClientRect();return r.top<=1&&r.right>=innerWidth-1&&r.height>=innerHeight-1&&r.width<innerWidth/2"),True)
check('computador: campo não fica atrás do painel',ev("const c=document.querySelector('.campo').getBoundingClientRect(),pn=document.querySelector('.painel').getBoundingClientRect();return c.right<=pn.left+1"),True)
p.set_viewport_size({'width':390,'height':844});ev(PREP);p.wait_for_timeout(300)
check('celular: painel continua embaixo',ev("const r=document.querySelector('.painel').getBoundingClientRect();return r.bottom>=innerHeight-1&&r.left<=1&&r.width>=innerWidth-1"),True)
p.set_viewport_size({'width':1366,'height':850});ev(PREP);p.wait_for_timeout(300)
check('computador: coluna começa abaixo de barra fixa no topo',ev("const b=document.createElement('div');b.id='barraTeste';b.style.cssText='position:fixed;top:0;left:0;right:0;height:28px;z-index:99;background:#000';document.body.appendChild(b);__layout40api.ajustar();const r=document.querySelector('.painel').getBoundingClientRect();b.remove();__layout40api.ajustar();const r2=document.querySelector('.painel').getBoundingClientRect();return [Math.round(r.top),Math.round(r2.top)]"),[28,0])
print('Layout 40:','OK' if not failed else failed)
