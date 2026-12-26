"""Execute na raiz com Playwright e CHROME apontando para Chromium.
V40: Salvamento no ataque comum, nos debuffs e contra as habilidades dos inimigos do bestiário."""
from pathlib import Path
import json
exec(Path("tests/combate_r11.py").read_text().split("failed=[]")[0])
p.wait_for_function("!!window.__salv40api",timeout=10000)
failed=[]
def check(name,got,exp):
    ok=got==exp;print('ok' if ok else 'FALHOU',name,'' if ok else [got,exp]);ok or failed.append(name)
PRE="setup();M.livre=false;M.rodada=1;M.salvPend=[];UI.modal=null;x.habs=[{nome:'Puxão',tipo:'Buff',custo:6,qa:1,desc:'Aplica Salvamento [Reação: tira um aliado do caminho; o ataque erra ou o debuff não pega.]'}];x.en={v:30,m:30};x.reacR=0;z.hp.v=50;"
# ataque comum
check('ataque comum: Salvamento aparece',ev(PRE+"M.vez=ordemAtual().indexOf(y);M.vezId=y.id;mAtaque(y,z.id);render();return !!document.querySelector('[data-reacdef^=\"Salvamento\"]')"),True)
check('ataque comum: o golpe erra e paga a energia',ev(PRE+"M.vez=ordemAtual().indexOf(y);M.vezId=y.id;mAtaque(y,z.id);render();document.querySelector('[data-reacdef^=\"Salvamento\"]').click();document.querySelector('[data-act=aConf]').click();return [z.hp.v,x.en.v<30,x.reacR===M.rodada]"),[50,True,True])
check('uma vez por rodada',ev(PRE+"x.reacR=M.rodada;M.vez=ordemAtual().indexOf(y);M.vezId=y.id;mAtaque(y,z.id);render();return reacoesDefesa().length"),0)
check('não vale contra Suprema',ev(PRE+"y.habs=[{nome:'Fim de Tudo',tipo:'Suprema',d:30,custo:0}];M.vez=ordemAtual().indexOf(y);M.vezId=y.id;mAtaque(y,z.id);UI.atk.acao='hab0';render();return reacoesDefesa().filter(a=>a.n==='Salvamento').length"),0)
# debuff de personagem
check('debuff: Salvamento tira o efeito',ev(PRE+"EF_CTX={de:y.id,desc:'Lentidão'};addEfeito(z,'Lentidão I','d',2,0);EF_CTX=null;const ok=salvarDebuff(x,M.salvPend[0].pid);return [ok,z.ef.map(e=>e.nome)]"),[True,[]])
check('debuff: alvo fora de campo não trava',ev(PRE+"M.salvPend=[{pid:'p1',quem:x.id,alvo:'sumiu',ef:'e1',nome:'Lentidão I',r:M.rodada}];return salvarDebuff(x,'p1')"),False)
# bestiário
P=json.load(open('inimigos/prontos.json'))
def bestiario(nome,skill_re,usar):
    lote=[e for e in P if e['nome']==nome]
    ev("localStorage.setItem(orbKey('orb_creatures'),JSON.stringify("+json.dumps(lote,ensure_ascii=False)+"));"+PRE+"render();const b=document.createElement('button');b.dataset.orbOpen='1';document.body.appendChild(b);b.click();b.remove();return 1")
    p.wait_for_timeout(400);ev("document.querySelector('dialog.orb.forge article [data-do=add]').click();return 1");p.wait_for_timeout(200)
    ev("const d=document.querySelector('dialog.orb.forge');d&&d.open&&d.close();return 1")
    return p.evaluate("""async([nome,re,usar])=>{const e=M.c.find(c=>c.nome===nome&&!c.m37obj);const sleep=ms=>new Promise(r=>setTimeout(r,ms));M.ordem=null;M.vez=ordemAtual().indexOf(e);M.vezId=e.id;e.cdw=[];e.en.v=e.en.m;render();
     orbBoss.selectAction(e,e.orbSkills.findIndex(s=>new RegExp(re,'i').test(s.name)));await sleep(120);
     document.querySelectorAll('#enemyTargets input').forEach(i=>i.checked=i.value===z.id);
     const hp0=z.hp.v;M.log=[];document.querySelector('[data-act=enemyConfirm]').click();await sleep(120);commit();await sleep(60);
     const pergunta=!!document.querySelector('.salv40 [data-salv40]');
     const b=document.querySelector(usar?'.salv40 [data-salv40]':'.salv40 [data-salv40go]');b&&b.click();await sleep(150);
     const usou=M.log.some(l=>new RegExp(nome+' usa','i').test(l.t||''));
     return {pergunta,dano:hp0-z.hp.v,ef:z.ef.map(x=>x.nome),en:x.en.v,salvo:!!z.salvo40,usou}}""",[nome,skill_re,usar])
r=bestiario('Capanga','pistola',True)
check('bestiário: pergunta antes do golpe de dano',r['pergunta'],True)
check('bestiário: salvo não leva dano',[r['dano'],r['en']<30,r['salvo'],r['usou']],[0,True,False,True])
r=bestiario('Capanga','pistola',False)
check('bestiário: seguir sem reação leva o dano',[r['usou'],r['en']],[True,30])
r=bestiario('Policial','pimenta',True)
check('bestiário: salvo do debuff',[r['pergunta'],r['ef'],r['usou']],[True,[],True])
r=bestiario('Capanga','gritar',True)
check('bestiário: escudo do inimigo não pergunta',r['pergunta'],False)

# tempo real: jogador do Índigo salva a Aliada enquanto ela é atacada
def jogador_pede():
    return ev("const at=UI.atk,mo=UI.modal;souMestre=false;meuId='pj1';x.dono='pj1';window.__ped=null;pedir=p=>{window.__ped=p};render();const av=document.getElementById('salv40aviso');const tem=!!(av&&av.querySelector('[data-salv40ped]'));const txt=av?av.innerText:'';av&&av.querySelector('[data-salv40ped]')&&av.querySelector('[data-salv40ped]').click();const ped=window.__ped;souMestre=true;UI.atk=at;UI.modal=mo;return [tem,txt.slice(0,80),ped&&ped.op]")
ev(PRE+"M.vez=ordemAtual().indexOf(y);M.vezId=y.id;mAtaque(y,z.id);render();return 1");p.wait_for_timeout(100)
check('ataque comum: mesa publica o aviso',ev("return !!(M.reac40&&M.reac40.path==='atk'&&M.reac40.sv.includes(x.id))"),True)
r=jogador_pede()
check('jogador vê o aviso e pede',[r[0],'atacando' in r[1].lower(),r[2]],[True,True,'salv40'])
check('mestre recebe: o golpe erra',ev("UI.pedidos=[Object.assign({pid:'q1',de:'pj1'},window.__ped)];aplicarAuto();return [UI.atk&&UI.atk.fase,UI.atk&&UI.atk.res&&UI.atk.res.ok,x.en.v<30,!M.reac40]"),[2,False,True,True])
check('pedido atrasado não vale',ev("UI.pedidos=[Object.assign({pid:'q2',de:'pj1'},window.__ped)];const e=x.en.v;aplicarAuto();return [x.en.v===e,M.log.some(l=>/chegou tarde/.test(l.t))]"),[True,True])
check('aviso some quando a janela fecha',ev("UI.modal=null;UI.atk=null;render();return !M.reac40"),True)
check('sem Salvamento disponível não avisa',ev(PRE+"x.reacR=M.rodada;M.vez=ordemAtual().indexOf(y);M.vezId=y.id;mAtaque(y,z.id);render();return !M.reac40"),True)
lote=[e for e in P if e['nome']=='Capanga']
ev("localStorage.setItem(orbKey('orb_creatures'),JSON.stringify("+json.dumps(lote,ensure_ascii=False)+"));"+PRE+"render();const b=document.createElement('button');b.dataset.orbOpen='1';document.body.appendChild(b);b.click();b.remove();return 1")
p.wait_for_timeout(400);ev("document.querySelector('dialog.orb.forge article [data-do=add]').click();return 1");p.wait_for_timeout(200)
ev("const d=document.querySelector('dialog.orb.forge');d&&d.open&&d.close();return 1")
p.evaluate("""async()=>{const e=M.c.find(c=>c.nome==='Capanga'&&!c.m37obj);const sleep=ms=>new Promise(r=>setTimeout(r,ms));M.ordem=null;M.vez=ordemAtual().indexOf(e);M.vezId=e.id;e.cdw=[];e.en.v=e.en.m;render();
 orbBoss.selectAction(e,e.orbSkills.findIndex(s=>/pistola/i.test(s.name)));await sleep(120);
 document.querySelectorAll('#enemyTargets input').forEach(i=>i.checked=i.value===z.id);document.querySelector('[data-act=enemyConfirm]').click();await sleep(120)}""")
check('bestiário: mesa publica o aviso',ev("return !!(M.reac40&&M.reac40.path==='boss')"),True)
r=ev("window.__ped=null;const keep=document.querySelector('.salv40').outerHTML;souMestre=false;meuId='pj1';x.dono='pj1';pedir=p=>{window.__ped=p};const av=document.createElement('div');render();const a=document.getElementById('salv40aviso');const tem=!!(a&&a.querySelector('[data-salv40ped]'));a&&a.querySelector('[data-salv40ped]').click();souMestre=true;return [tem,window.__ped&&window.__ped.op]")
check('bestiário: jogador vê o aviso e pede',r,[True,'salv40'])
r=p.evaluate("""async()=>{const sleep=ms=>new Promise(r=>setTimeout(r,ms));const hp0=z.hp.v;UI.pedidos=[Object.assign({pid:'q3',de:'pj1'},window.__ped)];aplicarAuto();await sleep(50);
 const salvo=!!z.salvo40;const go=document.querySelector('.salv40 [data-salv40go]');go&&go.click();await sleep(150);return [salvo,hp0-z.hp.v,x.en.v<30]}""")
check('bestiário: pedido do jogador salva a Aliada',r,[True,0,True])
print('Salvamento 40:','OK' if not failed else failed)
