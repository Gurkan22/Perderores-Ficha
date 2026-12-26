"""Execute na raiz com Playwright e CHROME apontando para Chromium.
V40: Interceptar no ataque comum, contra habilidades do bestiário e pedido do jogador em tempo real."""
from pathlib import Path
import json
exec(Path("tests/combate_r11.py").read_text().split("failed=[]")[0])
p.wait_for_function("!!(window.__salv40api&&__salv40api.interceptarBoss)",timeout=10000)
failed=[]
def check(name,got,exp):
    ok=exp(got) if callable(exp) else got==exp
    print('ok' if ok else 'FALHOU',name,'' if ok else [got,exp]);ok or failed.append(name)
PRE="setup();M.livre=false;M.rodada=1;UI.modal=null;M.log=[];x.classe='Defensor';x.habs=[{nome:'Muralha',tipo:'Escudo',s:12,custo:10,desc:'Escudo de 12 [Interceptar]'}];x.en={v:30,m:30};x.esc=0;x.escDef40=0;x.reacR=0;x.hp={v:100,m:100};z.hp={v:100,m:100};z.esc=0;"
MODAL="M.ordem=null;M.vez=ordemAtual().indexOf(y);M.vezId=y.id;mAtaque(y,z.id);render();"
INT="[...document.querySelectorAll('[data-reacdef]')].find(b=>/Interceptar/.test(b.dataset.reacdef)).click();"
check('ataque comum: Interceptar aparece',ev(PRE+MODAL+"return reacoesDefesa().map(r=>r.n)"),['Interceptar'])
r=ev(PRE+MODAL+INT+"return [UI.atk.alvo===x.id,x.esc,x.escDef40,x.en.v,!!document.querySelector('[data-act=aEsq]'),!!document.querySelector('[data-act=aBloq]'),!!document.querySelector('.icp40-nota')]")
check('ataque comum: golpe vai para o Defensor, escudo firme, paga energia, sem esquiva',r,[True,12,12,20,False,True,True])
r=ev(PRE+MODAL+INT+"document.querySelector('[data-act=aBloq]').click();const d=document.getElementById('aDano');if(d)d.value='20';document.querySelector('[data-act=aConf]').click();return [x.hp.v,x.esc,z.hp.v]")
check('ataque comum: dano no Defensor com o escudo antes',r,[92,0,100])
check('Fratura corta o escudo do Interceptar',ev(PRE+"addEfeito(x,'Fratura','d',2,0);"+MODAL+INT+"return x.esc"),6)
check('uma reação por rodada',ev(PRE+MODAL+INT+"UI.modal=null;mAtaque(y,z.id);render();return reacoesDefesa().length"),0)
check('sem energia não aparece',ev(PRE+"x.en.v=3;"+MODAL+"return reacoesDefesa().length"),0)
# tempo real (ataque comum): o jogador do Defensor pede, o mestre aplica
r=ev(PRE+MODAL+"render();const k=M.reac40&&M.reac40.k;const ic=M.reac40&&M.reac40.ic;const at=UI.atk,mo=UI.modal;souMestre=false;meuId='pj1';x.dono='pj1';window.__ped=null;const pd=pedir;pedir=p=>{window.__ped=p};render();const av=document.getElementById('salv40aviso');const b=av&&av.querySelector('[data-icp40ped]');const txt=av?av.innerText:'';b&&b.click();const ped=window.__ped;souMestre=true;pedir=pd;UI.atk=at;UI.modal=mo;const ok=ped?__salv40api.receberIcp(ped):false;render();return [!!(ic&&ic.includes(x.id)),!!b,/Interceptar/.test(txt),ped&&ped.op,ok,UI.atk.alvo===x.id,x.esc]")
check('tempo real: aviso, pedido e aplicação',r,[True,True,True,'icp40',True,True,12])
# bestiário
P=json.load(open('inimigos/prontos.json'))
def bestiario(nome,skill_re,acao,alvos_extra=''):
    lote=[e for e in P if e['nome']==nome]
    ev("localStorage.setItem(orbKey('orb_creatures'),JSON.stringify("+json.dumps(lote,ensure_ascii=False)+"));"+PRE+"render();const b=document.createElement('button');b.dataset.orbOpen='1';document.body.appendChild(b);b.click();b.remove();return 1")
    p.wait_for_timeout(400);ev("document.querySelector('dialog.orb.forge article [data-do=add]').click();return 1");p.wait_for_timeout(200)
    ev("const d=document.querySelector('dialog.orb.forge');d&&d.open&&d.close();return 1")
    return p.evaluate("""async([nome,re,acao,extra])=>{const e=M.c.find(c=>c.nome===nome&&!c.m37obj);const sleep=ms=>new Promise(r=>setTimeout(r,ms));M.ordem=null;M.vez=ordemAtual().indexOf(e);M.vezId=e.id;e.cdw=[];e.en.v=e.en.m;render();
     orbBoss.selectAction(e,e.orbSkills.findIndex(s=>new RegExp(re,'i').test(s.name)));await sleep(120);
     const quer=[z.id].concat(extra?[x.id]:[]);document.querySelectorAll('#enemyTargets input').forEach(i=>i.checked=quer.includes(i.value));
     const hz=z.hp.v,hx=x.hp.v;M.log=[];document.querySelector('[data-act=enemyConfirm]').click();await sleep(120);
     if(acao==='go_render'){commit();await sleep(80)}
     let ped=null;if(acao==='ped'){await sleep(30);const k=M.reac40&&M.reac40.k;ped=[!!(M.reac40&&(M.reac40.ic||[]).includes(x.id)),__salv40api.receberIcp({alvo:x.id,para:z.id,op:'icp40',k})];await sleep(80);acao='go'}
     const pergunta=!!document.querySelector('.salv40 [data-icp40]');
     const b=document.querySelector(acao==='int'?'.salv40 [data-icp40]':'.salv40 [data-salv40go]');b&&b.click();await sleep(150);
     const usou=M.log.some(l=>/Capanga usa/i.test(typeof l==='string'?l:(l.t||l.txt||JSON.stringify(l))));
     return {pergunta,dz:hz-z.hp.v,dx:hx-x.hp.v,en:x.en.v,esc:x.esc,usou,ped}}""",[nome,skill_re,acao,alvos_extra])
r=bestiario('Capanga','pistola','int')
check('bestiário: oferece Interceptar',r['pergunta'],True)
check('bestiário: Defensor toma o golpe, aliada não',[r['dz'],r['en'],r['usou']],[0,20,True])
r=bestiario('Capanga','pistola','go')
check('bestiário: seguir sem reação usa a habilidade (alvos mantidos depois de redesenhar)',[r['usou'],r['en']],[True,30])
r=bestiario('Capanga','pistola','go_render')
check('bestiário: alvos sobrevivem a um commit no meio da escolha',[r['pergunta'],r['usou']],[True,True])
r=bestiario('Capanga','pistola','ped')
check('bestiário: jogador pede Interceptar em tempo real',[r['ped'],r['dz'],r['en'],r['usou']],[[True,True],0,20,True])
r=bestiario('Capanga','pistola','int','x')
check('bestiário: Defensor que já é alvo não intercepta',r['pergunta'],False)
print('Interceptar 40:','OK' if not failed else failed)
