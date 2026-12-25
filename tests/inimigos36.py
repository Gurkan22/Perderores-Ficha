import re
"""Execute na raiz com Playwright e CHROME apontando para Chromium.
Bestiário V36: régua por etapa e habilidades de inimigo que aplicam os efeitos escritos."""
from pathlib import Path
import json
exec(Path("tests/smoke.py").read_text().split("go('/')")[0])
P=json.load(open('inimigos/prontos.json'))
failed=[]
def ok(name,cond,info=''):
    print('ok' if cond else 'FALHOU',name,'' if cond else info);cond or failed.append(name)
def check(name,s,exp):
    try: got=ev(s)
    except Exception as e: got='ERRO '+str(e).split('\n')[0]
    ok(name,got==exp,[got,exp])
by=lambda k:[e for e in P if e['etapa']==k]
ok('três etapas com bastante inimigo',all(len(by(k))>=25 for k in (1,2,3)),[len(by(k)) for k in (1,2,3)])
# V38: régua das fichas prontas (golpe de herói ~11/30/60, grupo ~40/110/225 por rodada, HP de herói ~16/28/55)
def _avg(s):
    m=re.match(r'(\d+)d(\d+)(?:\+(\d+))?$',s or '');return int(m[1])*(int(m[2])+1)/2+int(m[3] or 0) if m else 0
GRUPO={1:40,2:110,3:225};HPH={1:16,2:28,3:55}
ok('lacaio cai em até dois golpes',all(e['hp']<=2.2*GRUPO[e['etapa']]/4*1.6 for e in P if e['papel']=='Lacaio'),[(e['nome'],e['hp']) for e in P if e['papel']=='Lacaio' and e['hp']>2.2*GRUPO[e['etapa']]/4*1.6])
ok('chefe leva de 3 a 9 rodadas por fase',all(2.5<=p['hp']/GRUPO[e['etapa']]<=9 for e in P if e['papel']=='Chefe' for p in e['phases']),[(e['nome'],p['hp']) for e in P if e['papel']=='Chefe' for p in e['phases'] if not 2.5<=p['hp']/GRUPO[e['etapa']]<=9])
ok('nenhum golpe mata um herói mediano de uma vez',all(_avg(s['value'])<=HPH[e['etapa']] for e in P for s in e['skills'] if s['kind']=='Dano') and all(_avg(f['strike'])<=HPH[e['etapa']] for e in P for f in e['phases']),[(e['nome'],s['name'],s['value']) for e in P for s in e['skills'] if s['kind']=='Dano' and _avg(s['value'])>HPH[e['etapa']]])
ok('nomes curtos',all(len(e['nome'].split())<=3 for e in P),[e['nome'] for e in P if len(e['nome'].split())>3])
ok('chefes de fim com fases',all(len(e['phases'])>=2 for e in by(3) if e['papel']=='Chefe'))
ok('CAs e CDs variados',len({e['ca'] for e in P})>=12 and len({e['cd'] for e in P})>=10,[sorted({e['ca'] for e in P}),sorted({e['cd'] for e in P})])
ok('HPs variados',len({e['hp'] for e in P})>=80,len({e['hp'] for e in P}))
ok('mecânica própria em todos',all(len(e['passive'])>40 and len(e['skills'])>=2 for e in P),[e['nome'] for e in P if len(e['skills'])<2])
go('/solo');p.wait_for_timeout(600)
pal=[e for e in P if e['nome']=='Palhaço'][0]
ev("localStorage.setItem(orbKey('orb_creatures'),JSON.stringify(["+json.dumps(pal,ensure_ascii=False)+"]));M.c=[];M.livre=false;M.c.push(novoAliado({nome:'Herói',lado:'a',hp:{m:200,v:200}}));render();const b=document.createElement('button');b.dataset.orbOpen='1';document.body.appendChild(b);b.click();b.remove()")
p.wait_for_timeout(800)
ev("document.querySelector('dialog.orb.forge article [data-do=add]').click()");p.wait_for_timeout(500)
ev("const a=M.c.find(c=>c.nome==='Palhaço');M.ordem=null;M.vez=M.c.indexOf(a);M.vezId=a.id;window.PAL=a;render();return 1")
idx=[i for i,s in enumerate(pal['skills']) if s['name']=='Torta de napalm'][0]
ev("orbBoss.selectAction(PAL,PAL.orbSkills.findIndex(s=>s.name==='Torta de napalm'))");p.wait_for_timeout(300)
check('habilidade abre com alvos',"return document.querySelectorAll('#enemyTargets input').length>0",True)
ev("const h=M.c.find(c=>c.nome==='Herói');document.querySelector('#enemyTargets input[value=\"'+h.id+'\"]').checked=true;document.querySelector('[data-act=enemyConfirm]').click()");p.wait_for_timeout(400)
check('dano e Queimadura aplicados',"const h=M.c.find(c=>c.nome==='Herói');return [h.hp.v<200,h.ef.some(e=>/^Queimadura/.test(e.nome))]",[True,True])
print('Inimigos 36:','OK' if not failed else failed)
