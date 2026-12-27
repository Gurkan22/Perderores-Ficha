"""Execute na raiz com Playwright e CHROME apontando para Chromium.
V40: ataque básico de chefe em vários alvos, habilidade com dano na sanidade e efeitos, e registro claro do dano."""
from pathlib import Path
import json
exec(Path("tests/combate_r11.py").read_text().split("failed=[]")[0])
P=json.load(open('inimigos/prontos.json'))
failed=[]
def check(name,got,exp):
    ok=exp(got) if callable(exp) else got==exp
    print('ok' if ok else 'FALHOU',name,'' if ok else [got,exp]);ok or failed.append(name)
def carregar(nome):
    lote=[e for e in P if e['nome']==nome]
    ev("localStorage.setItem(orbKey('orb_creatures'),JSON.stringify("+json.dumps(lote,ensure_ascii=False)+"));setup();M.livre=false;UI.modal=null;x.hp={v:900,m:900};x.sp={v:60,m:60};z.hp={v:900,m:900};z.sp={v:60,m:60};M.c=M.c.filter(c=>c!==y);render();const b=document.createElement('button');b.dataset.orbOpen='1';document.body.appendChild(b);b.click();b.remove();return 1")
    p.wait_for_timeout(300);ev("document.querySelector('dialog.orb.forge article [data-do=add]').click();return 1");p.wait_for_timeout(200)
    ev("const d=document.querySelector('dialog.orb.forge');d&&d.open&&d.close();return 1")
USAR="""async([nome,re,alvos])=>{const e=M.c.find(c=>c.nome===nome);const sleep=ms=>new Promise(r=>setTimeout(r,ms));M.livre=true;M.ordem=null;M.vez=ordemAtual().indexOf(e);M.vezId=e.id;e.en.v=e.en.m;M.log=[];UI.modal=null;render();
 const i=re==='basic'?'basic':e.orbSkills.findIndex(s=>new RegExp(re,'i').test(s.name));orbBoss.selectAction(e,i);await sleep(60);
 const tem=!!document.querySelector('#enemyTargets');document.querySelectorAll('#enemyTargets input').forEach(t=>t.checked=alvos.includes(C(t.value).nome));
 const hx=[x.hp.v,x.sp.v],hz=[z.hp.v,z.sp.v];const b=document.querySelector('[data-act=enemyConfirm]');if(b)b.click();await sleep(60);const go=document.querySelector('.salv40 [data-salv40go]');if(go){go.click();await sleep(60)}
 return {tem,dx:[hx[0]-x.hp.v,hx[1]-x.sp.v],dz:[hz[0]-z.hp.v,hz[1]-z.sp.v],log:M.log.map(l=>l.t),efx:x.ef.map(e=>e.nome)}}"""
chefe=[e for e in P if e['papel']=='Chefe' and e['etapa']==1][0]
carregar(chefe['nome'])
r=p.evaluate(USAR,[chefe['nome'],'basic',['Índigo','Aliada']])
check('ataque básico de chefe abre a janela de alvos e acerta os dois',[r['tem'],r['dx'][0]>0,r['dz'][0]>0],[True,True,True])
check('registro mostra o dado e o valor por alvo',sum(1 for l in r['log'] if l.startswith('⚔') and '=' in l),2)
r=p.evaluate(USAR,[chefe['nome'],'basic',['Índigo','Aliada','Índigo']])
lacaio=[e for e in P if e['papel']=='Lacaio'][0]
carregar(lacaio['nome'])
check('lacaio continua com o ataque básico de um alvo (janela de ataque)',ev("const e=M.c.find(c=>c.nome===%s);M.ordem=null;M.vez=ordemAtual().indexOf(e);M.vezId=e.id;UI.modal=null;orbBoss.selectAction(e,'basic');return !!document.querySelector('#aAlvo')&&!document.querySelector('#enemyTargets')"%json.dumps(lacaio['nome'])),True)
mental=[(e,s) for e in P for s in e['skills'] if s.get('rec')=='sp'][0]
carregar(mental[0]['nome'])
r=p.evaluate(USAR,[mental[0]['nome'],mental[1]['name'],['Índigo']])
check('habilidade mental tira sanidade, não HP',[r['dx'][0],r['dx'][1]>0],[0,True])
ef=[(e,s) for e in P if e['papel']=='Chefe' for s in e['skills'] if s.get('kind')=='Dano' and 'Aplica' in (s.get('desc') or '') and not s.get('rec')][0]
carregar(ef[0]['nome'])
r=p.evaluate(USAR,[ef[0]['nome'],ef[1]['name'],['Índigo']])
check('habilidade de chefe aplica o debuff do texto',[r['dx'][0]>0,len(r['efx'])>0],[True,True])
print('Chefe 40:','OK' if not failed else failed)
