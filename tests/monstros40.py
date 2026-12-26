"""Execute na raiz com Playwright e CHROME apontando para Chromium.
V40: dano com espaço/vários dados no bestiário, energia no ataque básico dos monstros, regeneração passiva."""
from pathlib import Path
import json
exec(Path("tests/combate_r11.py").read_text().split("failed=[]")[0])
p.wait_for_function("!!window.__monstros40api",timeout=10000)
failed=[]
def check(name,got,exp):
    ok=got==exp;print('ok' if ok else 'FALHOU',name,'' if ok else [got,exp]);ok or failed.append(name)
P=json.load(open('inimigos/prontos.json'))
def poe(cr):
    ev("localStorage.setItem(orbKey('orb_creatures'),JSON.stringify("+json.dumps(cr,ensure_ascii=False)+"));setup();M.livre=false;M.rodada=1;x.hp={v:200,m:200};render();const b=document.createElement('button');b.dataset.orbOpen='1';document.body.appendChild(b);b.click();b.remove();return 1")
    p.wait_for_timeout(400);ev("document.querySelectorAll('dialog.orb.forge article [data-do=add]').forEach(b=>b.click());return 1");p.wait_for_timeout(200)
    ev("const d=document.querySelector('dialog.orb.forge');d&&d.open&&d.close();return 1")
check('leitor aceita espaço e vários dados',ev("return ['2d6 + 2','2d6+1d4+3','2D6+2','10'].map(v=>orbBoss.valid(v))"),[True,True,True,True])
check('leitor recusa texto',ev("return orbBoss.valid('muito dano')"),False)
c=json.loads(json.dumps([e for e in P if e['nome']=='Capanga'][0]));c['nome']='Heli';c['basic']='2d6 + 2';c['en']=70
for s in c['skills']:
    if s['kind']=='Dano': s['value']='2d6 + 2'
for ph in c.get('phases',[]): ph['basic']='2d6 + 2';ph['en']=70
poe([c])
r=p.evaluate("""async()=>{const e=M.c.find(c=>c.nome==='Heli'&&!c.m37obj);const sleep=ms=>new Promise(r=>setTimeout(r,ms));M.ordem=null;M.vez=ordemAtual().indexOf(e);M.vezId=e.id;e.cdw=[];render();
 const hp0=x.hp.v;orbBoss.selectAction(e,e.orbSkills.findIndex(s=>/pistola/i.test(s.name)));await sleep(120);
 document.querySelectorAll('#enemyTargets input').forEach(i=>i.checked=i.value===x.id);document.querySelector('[data-act=enemyConfirm]').click();await sleep(120);return hp0-x.hp.v}""")
check('habilidade "2d6 + 2" aplica o dano',r>=4,True)
r=p.evaluate("""async()=>{const e=M.c.find(c=>c.nome==='Heli'&&!c.m37obj);const sleep=ms=>new Promise(r=>setTimeout(r,ms));e.acted=null;M.rodada=2;M.ordem=null;M.vez=ordemAtual().indexOf(e);M.vezId=e.id;e.cdw=[];e.en.v=10;render();
 const b=e.orbSkills.find(s=>s.basic);const hp0=x.hp.v;orbBoss.selectAction(e,'basic');await sleep(120);
 if(UI.atk){UI.atk.alvo=x.id;render();await sleep(40);document.querySelector('[data-act=aBloq]').click();await sleep(40);const d=document.getElementById('aDano');document.querySelector('[data-act=aConf]').click();await sleep(100)}
 return {kind:b&&b.kind,val:b&&b.value,dano:hp0-x.hp.v,en:e.en.v,m:e.en.m}}""")
check('ataque básico "2d6 + 2" vira dano e acerta',[r['kind'],r['dano']>=4],['Dano',True])
check('ataque básico regenera 20% da energia',r['en'],10+14)
check('regeneração do básico com Ruptura não acontece',ev("const e=M.c.find(c=>c.nome==='Heli'&&!c.m37obj);e.en.v=10;addEfeito(e,'Ruptura','d',2,0);__monstros40api.regenerar(e);return e.en.v"),10)
check('regeneração mínima de 2',ev("return __monstros40api.regenBasico({en:{m:5}})"),2)
vamp=[e for e in P if e['nome']=='Vampiro Renegado']
check('Vampiro Renegado tem regeneração no bestiário',vamp[0]['regen'],4)
poe(vamp)
r=ev("const e=M.c.find(c=>c.nome.startsWith('Vampiro Renegado')&&!c.m37obj);e.hp.v=e.hp.m-20;const h=e.hp.v;M.rodada=5;M.ordem=null;const o=ordemAtual();M.vez=(o.indexOf(e)-1+o.length)%o.length;M.vezId=o[M.vez].id;proximoTurno();return [atual().id===e.id,C(e.id).hp.v-h]")
check('Vampiro Renegado regenera no começo do turno',r,[True,4])
r=ev("const e=C(M.c.find(c=>c.nome.startsWith('Vampiro Renegado')&&!c.m37obj).id);const h=e.hp.v;__monstros40api.comecar();return e.hp.v-h")
check('não regenera duas vezes no mesmo turno',r,0)
print('Monstros 40:','OK' if not failed else failed)
