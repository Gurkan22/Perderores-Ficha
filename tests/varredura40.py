"""Execute na raiz com Playwright e CHROME apontando para Chromium.
V40: varredura rápida da mesa. Todos os efeitos (em PJ e em inimigo, com turnos passando) e uma amostra do bestiário
usando todas as habilidades: nenhum erro de JavaScript e nenhum número quebrado (NaN) em HP, energia, sanidade ou escudo."""
from pathlib import Path
import json
exec(Path("tests/combate_r11.py").read_text().split("failed=[]")[0])
p.on('dialog',lambda d:d.dismiss())
failed=[]
INV="""(()=>{const bad=[];for(const c of M.c){const ck=(k,v)=>{if(typeof v!=='number'||!isFinite(v))bad.push(c.nome+'.'+k+'='+v)};
 if(c.hp){ck('hp.v',c.hp.v);ck('hp.m',c.hp.m)}if(c.en)ck('en.v',c.en.v);if(c.sp)ck('sp.v',c.sp.v);if(c.esc!=null&&c.esc!=='')ck('esc',Number(c.esc))}return bad})()"""
def marca(ctx):
    bad=ev("return "+INV)
    if errors or bad:
        print('FALHOU',ctx,errors[:2],bad[:4]);failed.append(ctx)
    errors.clear()
for g,n in ev("return EF.map(e=>[e[0],e[1]])"):
    for alvo in ('x','y'):
        p.evaluate("""async([g,n,alvo])=>{setup();M.livre=false;UI.modal=null;const t=alvo==='x'?x:y;const sleep=ms=>new Promise(r=>setTimeout(r,ms));
          addEfeito(t,n,g,3,2);render();hit();executarAtaque0({de:y.id,alvo:x.id,acao:'basico',ok:true,dano:'6'});spell({},[{id:y.id,ok:true}]);aplicarCura(x,5,'hp');
          for(let k=0;k<9;k++){UI.modal=null;proximoTurno();await sleep(2)}render()}""",[g,n,alvo])
        marca(n+' em '+alvo)
P=json.load(open('inimigos/prontos.json'))
lote=P[::7]
ev("localStorage.setItem(orbKey('orb_creatures'),JSON.stringify("+json.dumps(lote,ensure_ascii=False)+"));setup();M.livre=false;UI.modal=null;x.hp={v:900,m:900};z.hp={v:900,m:900};M.c=M.c.filter(c=>c!==y);render();const b=document.createElement('button');b.dataset.orbOpen='1';document.body.appendChild(b);b.click();b.remove();return 1")
p.wait_for_timeout(300);ev("document.querySelectorAll('dialog.orb.forge article [data-do=add]').forEach(b=>b.click());return 1");p.wait_for_timeout(300)
ev("const d=document.querySelector('dialog.orb.forge');d&&d.open&&d.close();return 1")
for e in lote:
    n=ev("const e=M.c.find(c=>c.nome===%s&&!c.m37obj);return e&&e.orbSkills?e.orbSkills.length:-1"%json.dumps(e['nome']))
    if n<0: print('FALHOU não entrou',e['nome']);failed.append(e['nome']);continue
    for i in range(n):
        p.evaluate("""async([nome,i])=>{const e=M.c.find(c=>c.nome===nome&&!c.m37obj);const sleep=ms=>new Promise(r=>setTimeout(r,ms));if(!e||fora(e))return;
          M.ordem=null;M.vez=ordemAtual().indexOf(e);M.vezId=e.id;e.cdw=[];e.en.v=e.en.m;UI.modal=null;render();orbBoss.selectAction(e,i);await sleep(40);
          const ins=[...document.querySelectorAll('#enemyTargets input')];const al=ins.filter(t=>{const c=C(t.value);return c&&c.lado!==e.lado});(al.length?al:ins).slice(0,2).forEach(t=>t.checked=true);
          const bt=document.querySelector('[data-act=enemyConfirm]');if(bt)bt.click();await sleep(40);const go=document.querySelector('.salv40 [data-salv40go]');if(go)go.click();UI.modal=null;render()}""",[e['nome'],i])
        marca(e['nome']+' habilidade '+str(i))
    p.evaluate("""nome=>{const e=M.c.find(c=>c.nome===nome&&!c.m37obj);if(!e)return;for(const f of [0.5,0.2,0.05])aplicarDano(e,Math.max(1,e.hp.v-Math.floor(e.hp.m*f)),null,'hp',false);render()}""",e['nome'])
    marca(e['nome']+' fases')
p.evaluate("""async()=>{for(let k=0;k<40;k++){UI.modal=null;proximoTurno()}render()}""");marca('turnos do bestiário')
print('Varredura 40:','OK' if not failed else failed)
