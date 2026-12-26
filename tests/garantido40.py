"""Execute na raiz com Playwright e CHROME apontando para Chromium.
V40: acerto garantido contra quem não pode desviar (atordoado, congelado, agravado, delírio, Amarras do destino)."""
from pathlib import Path
exec(Path("tests/combate_r11.py").read_text().split("failed=[]")[0])
p.wait_for_function("!!window.__garantido40api",timeout=10000)
failed=[]
def check(name,got,exp):
    ok=got==exp;print('ok' if ok else 'FALHOU',name,'' if ok else [got,exp]);ok or failed.append(name)
BOT="const m=document.querySelector('#modal,.modal,.mod,dialog[open]');return [...m.querySelectorAll('[data-act]')].map(b=>b.dataset.act).filter(a=>a!=='fechar').join(',')"
def caso(prep,quem):
    atk="M.vez=ordemAtual().indexOf(x);M.vezId=x.id;mAtaque(x,y.id)" if quem=='pj' else "M.vez=ordemAtual().indexOf(y);M.vezId=y.id;mAtaque(y,z.id)"
    return ev(f"setup();M.livre=false;UI.modal=null;{prep};{atk};render();"+BOT)
check('PJ ataca inimigo atordoado: acerto garantido',caso("addEfeito(y,'Atordoamento','d',1,0)",'pj'),'aAcerto')
check('PJ ataca inimigo congelado',caso("addEfeito(y,'Congelamento','d',1,0)",'pj'),'aAcerto')
check('PJ ataca inimigo normal: rola',caso("",'pj'),'aRolar')
check('inimigo ataca PJ atordoado',caso("addEfeito(z,'Atordoamento','d',1,0)",'i'),'aAcerto')
check('inimigo ataca PJ em Atordoamento verdadeiro',caso("addEfeito(z,'Atordoamento verdadeiro','d',1,0)",'i'),'aAcerto')
check('inimigo ataca PJ agravado',caso("z.hp.v=0",'i'),'aAcerto')
check('inimigo ataca PJ em delírio',caso("z.sp={v:0,m:20}",'i'),'aAcerto')
check('inimigo ataca PJ com Amarras do destino',caso("addEfeito(z,'Amarras do destino','d',2,0)",'i'),'aAcerto')
check('inimigo ataca PJ normal: esquiva e bloqueio',caso("",'i'),'aEsq,aBloq')
check('Lentidão não dá acerto garantido',caso("addEfeito(z,'Lentidão I','d',2,0)",'i'),'aEsq,aBloq')
check('acerto garantido aplica o dano',ev("setup();M.livre=false;UI.modal=null;addEfeito(z,'Atordoamento','d',1,0);z.hp.v=50;M.vez=ordemAtual().indexOf(y);M.vezId=y.id;mAtaque(y,z.id);render();document.querySelector('[data-gar40]').click();const d=document.getElementById('aDano');d&&(d.value='12');document.querySelector('[data-act=aConf]').click();return z.hp.v<50"),True)
check('Salvamento continua disponível no atordoado',ev("setup();M.livre=false;UI.modal=null;M.rodada=1;x.habs=[{nome:'Puxão',tipo:'Buff',custo:6,desc:'Aplica Salvamento [Reação]'}];x.en={v:30,m:30};x.reacR=0;addEfeito(z,'Atordoamento','d',1,0);M.vez=ordemAtual().indexOf(y);M.vezId=y.id;mAtaque(y,z.id);render();return [!!document.querySelector('[data-gar40]'),!!document.querySelector('[data-reacdef^=\"Salvamento\"]')]"),[True,True])
check('trocar o alvo para alguém normal volta a rolar',ev("setup();M.livre=false;UI.modal=null;addEfeito(z,'Atordoamento','d',1,0);M.vez=ordemAtual().indexOf(y);M.vezId=y.id;mAtaque(y,z.id);render();UI.atk.alvo=x.id;render();"+BOT),'aEsq,aBloq')
TXT="const m=document.querySelector('#modal,.modal,.mod,dialog[open]');return m.innerText"
r=ev("setup();M.livre=false;UI.modal=null;addEfeito(z,'Atordoamento','d',1,0);M.vez=ordemAtual().indexOf(y);M.vezId=y.id;mAtaque(y,z.id);render();"+TXT)
check('texto não manda mais esquivar ou bloquear',['escolhe: esquivar' in r,'não pode desviar' in r,r.count('não pode desviar')],[False,True,1])
p.wait_for_timeout(600);p.screenshot(path='/mnt/user-data/outputs/acerto-garantido-atordoado.png')
print('Garantido 40:','OK' if not failed else failed)
