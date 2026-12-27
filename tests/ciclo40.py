"""Execute na raiz com Playwright e CHROME apontando para Chromium.
V40: duração em rodadas conta por ciclo (a partir da vez em que o efeito entrou) e domínio/transformação de
inimigo valem em cada turno dele."""
from pathlib import Path
import json
exec(Path("tests/combate_r11.py").read_text().split("failed=[]")[0])
failed=[]
def check(name,s,exp):
    try: got=ev(s)
    except Exception as e: got='ERRO '+str(e)[:200]
    ok=exp(got) if callable(exp) else got==exp
    print('ok' if ok else 'FALHOU',name,'' if ok else [got,exp]);ok or failed.append(name)
S="setup();M.livre=false;x.ini=50;z.ini=40;y.ini=1;M.ordem=null;M.vez=0;M.vezId=ordemAtual()[0].id;"
DUR="(c,n)=>(c.ef.find(e=>e.nome===n)||{dur:'-'}).dur"
check('aplicado no último turno da rodada não perde rodada no fim dela',S+"const d="+DUR+";proximoTurno();proximoTurno();addEfeito(x,'Lentidão I','d',2,0);proximoTurno();return [M.rodada,d(x,'Lentidão I')]",[2,2])
check('perde uma rodada quando a vez volta para quem aplicou',S+"const d="+DUR+";proximoTurno();proximoTurno();addEfeito(x,'Lentidão I','d',2,0);proximoTurno();proximoTurno();proximoTurno();return [atual().nome,d(x,'Lentidão I')]",['Alvo',1])
check('dura dois ciclos inteiros e acaba na vez de quem aplicou',S+"const d="+DUR+";proximoTurno();proximoTurno();addEfeito(x,'Lentidão I','d',2,0);for(let k=0;k<6;k++)proximoTurno();return [M.rodada,atual().nome,d(x,'Lentidão I')]",[3,'Alvo','-'])
check('quem perdeu a vez conta no fim da rodada',S+"const d="+DUR+";proximoTurno();proximoTurno();addEfeito(x,'Lentidão I','d',2,0);addEfeito(y,'Atordoamento','d',1,0);for(let k=0;k<3;k++)proximoTurno();return d(x,'Lentidão I')",lambda r:r in (1,))
check('fora do combate (sem vez) conta no fim da rodada como antes',"setup();M.livre=true;addEfeito(x,'Lentidão I','d',2,0);fimRodada();return (x.ef.find(e=>e.nome==='Lentidão I')||{dur:'-'}).dur",1)
P=json.load(open('inimigos/prontos.json'))
def boss(nome):
    lote=[e for e in P if e['nome']==nome]
    ev("localStorage.setItem(orbKey('orb_creatures'),JSON.stringify("+json.dumps(lote,ensure_ascii=False)+"));setup();M.livre=false;UI.modal=null;x.hp={v:900,m:900};z.hp={v:900,m:900};M.c=M.c.filter(c=>c!==y);render();const b=document.createElement('button');b.dataset.orbOpen='1';document.body.appendChild(b);b.click();b.remove();return 1")
    p.wait_for_timeout(300);ev("document.querySelector('dialog.orb.forge article [data-do=add]').click();return 1");p.wait_for_timeout(200)
    ev("const d=document.querySelector('dialog.orb.forge');d&&d.open&&d.close();return 1")
    return ev("""const e=M.c.find(c=>c.nome===%s);orbBoss.next(e);e.en.v=e.en.m;e.ini=100;x.ini=50;z.ini=40;M.ordem=null;M.vez=ordemAtual().indexOf(e);M.vezId=e.id;
      orbBoss.cast(e,[x,z]);const h=[];let last=x.hp.v;
      for(let k=0;k<12;k++){proximoTurno();if(atual().id===e.id)h.push([M.rodada,last-x.hp.v>0,!!e.bossPower]);last=x.hp.v}return h"""%json.dumps(nome))
r=boss('Mente do Ninho');ok=r==[[2,True,True],[3,True,True],[4,False,False]];print('ok' if ok else 'FALHOU','domínio de inimigo bate em cada turno dele enquanto dura',r);ok or failed.append('dominio')
#[[2,True,True],[3,True,True],[4,False,False]])
r=boss('Comandante')[:2];ok=r==[[2,True,True],[3,True,True]];print('ok' if ok else 'FALHOU','transformação de inimigo também',r);ok or failed.append('forma')
#[[2,True,True],[3,True,True]])
print('Ciclo 40:','OK' if not failed else failed)
