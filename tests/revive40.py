"""Execute na raiz com Playwright e CHROME apontando para Chromium.
V40: passivas que revivem ou seguram o personagem de pé (Condenado, Reflexo Muscular, Contrapeso Existencial,
Andarilho, Pacto de Sangue, Caminho da Resistência III, Protocolo de Emergência, Sethos, Plot Twist)."""
from pathlib import Path
exec(Path("tests/combate_r11.py").read_text().split("failed=[]")[0])
p.wait_for_function("!!window.__mesa40api",timeout=10000)
ev("""window.dar=(c,tal)=>{const e=Object.entries(TAL).find(([k,v])=>v.some(t=>nt(t[0]).startsWith(nt(tal))));c.orig=[{id:e[0],nivel:20}];c.talentos=[e[1].find(t=>nt(t[0]).startsWith(nt(tal)))[0]];return e[0]};return 1""")
failed=[]
def check(name,s,exp):
    try: got=ev(s)
    except Exception as e: got='ERRO '+str(e)[:200]
    ok=exp(got) if callable(exp) else got==exp
    print('ok' if ok else 'FALHOU',name,'' if ok else [got,exp]);ok or failed.append(name)
S="setup();M.livre=false;M.log=[];x.hp={v:30,m:30};x.sp={v:30,m:30};x.en={v:20,m:30};x.esc=0;"
CAIU="M.log.some(l=>/caiu: estado agravado/.test(l.t))"
check('Condenado: golpe que derruba volta com 1 de HP pagando 3d6 de sanidade',S+"x.orig=[{id:'condenado',nivel:10}];aplicarDano(x,35,null,'hp',false);return [x.hp.v,30-x.sp.v>=3&&30-x.sp.v<=18,fora(x),"+CAIU+"]",[1,True,False,False])
check('Condenado: golpe de ataque que derruba também',S+"x.orig=[{id:'condenado',nivel:10}];executarAtaque0({de:y.id,alvo:x.id,acao:'basico',ok:true,dano:'40'});return [x.hp.v,x.sp.v<30]",[1,True])
check('Condenado: golpe que mataria cobra uma vez só',S+"x.orig=[{id:'condenado',nivel:10}];aplicarDano(x,70,null,'hp',false);return [x.hp.v,30-x.sp.v>=3&&30-x.sp.v<=18]",[1,True])
check('Condenado em delírio não volta',S+"x.orig=[{id:'condenado',nivel:10}];x.sp.v=0;aplicarDano(x,35,null,'hp',false);return x.hp.v",-5)
check('Condenado com pouca sanidade volta e entra em delírio',S+"x.orig=[{id:'condenado',nivel:10}];x.sp.v=2;aplicarDano(x,35,null,'hp',false);return [x.hp.v,x.sp.v<=0,fora(x),M.log.some(l=>/entrou em delírio/.test(l.t))]",[1,True,True,True])
check('Condenado secundário (fragmentada) não volta',S+"x.orig=[{id:'mercenario',nivel:10},{id:'condenado',nivel:5}];aplicarDano(x,35,null,'hp',false);return x.hp.v",-5)
check('Reflexo Muscular: segue de pé, recebe dano na sanidade',S+"dar(x,'reflexo muscular');aplicarDano(x,35,null,'hp',false);const a=[x.hp.v,x.reflexo,fora(x),impedido(x)];aplicarDano(x,10,null,'hp',false);return [a,x.hp.v,x.sp.v]",[[0,True,False,''],0,20])
check('Reflexo Muscular: inimigo pode mirar nele e ele age na vez dele',S+"dar(x,'reflexo muscular');aplicarDano(x,35,null,'hp',false);x.ini=50;M.ordem=null;const o=ordemAtual();M.vez=(o.indexOf(x)-1+o.length)%o.length;M.vezId=o[M.vez].id;proximoTurno();return [atual().id===x.id,inis(y).some(c=>c.id===x.id)]",[True,True])
check('Reflexo Muscular: não sangra no turno dos outros',S+"dar(x,'reflexo muscular');aplicarDano(x,35,null,'hp',false);z.ini=40;y.ini=30;x.ini=50;M.ordem=null;M.vez=0;M.vezId=ordemAtual()[0].id;proximoTurno();proximoTurno();return [x.hp.v,x.sp.v]",[0,30])
check('Reflexo Muscular: sanidade acaba, desmaia',S+"dar(x,'reflexo muscular');aplicarDano(x,35,null,'hp',false);aplicarDano(x,40,null,'hp',false);return [x.reflexo,fora(x)]",[False,True])
check('Reflexo Muscular: selo REFLEXO sem AGRAVADO',S+"dar(x,'reflexo muscular');aplicarDano(x,35,null,'hp',false);return estados(x).map(e=>e[1])",lambda r:'REFLEXO' in r and 'AGRAVADO' not in r)
check('Contrapeso Existencial: HP cheio, sanidade zero e a entidade age',S+"dar(x,'contrapeso existencial');aplicarDano(x,35,null,'hp',false);return [x.hp.v,x.sp.v,x.entidade,fora(x),impedido(x),estados(x).map(e=>e[1]).includes('ENTIDADE')]",[30,0,True,False,'',True])
check('Contrapeso Existencial: a entidade morre se a sanidade chegar ao −máximo',S+"dar(x,'contrapeso existencial');aplicarDano(x,35,null,'hp',false);aplicarDano(x,30,null,'sp',false);commit();return morto(x)",True)
check('Andarilho não morre com HP negativo (fica agravado)',S+"x.orig=[{id:'andarilho',nivel:10}];aplicarDano(x,100,null,'hp',false);commit();return [x.hp.v,morto(x),fora(x)]",[-70,False,True])
check('Andarilho ainda morre pela sanidade',S+"x.orig=[{id:'andarilho',nivel:10}];aplicarDano(x,60,null,'sp',false);commit();return morto(x)",True)
check('Andarilho fragmentado também não morre por HP',S+"x.orig=[{id:'mercenario',nivel:10},{id:'andarilho',nivel:3}];aplicarDano(x,100,null,'hp',false);commit();return morto(x)",False)
check('quem não tem passiva morre no −máximo (como antes)',S+"aplicarDano(x,100,null,'hp',false);commit();return morto(x)",True)
check('Pacto de Sangue: volta e o registro não diz que caiu',S+"dar(x,'pacto de sangue');aplicarDano(x,35,null,'hp',false);return [x.hp.v,"+CAIU+"]",[15,False])
check('Caminho da Resistência III continua',S+"dar(x,'caminho da resistencia');x.talentos=['Caminho da Resistência III'];aplicarDano(x,60,null,'hp',false);return x.hp.v",1)
check('Protocolo de Emergência continua',S+"x.int=3;x.protocolo=true;aplicarDano(x,35,null,'hp',false);return [x.hp.v,y.ef.some(e=>e.nome==='Atordoamento'),"+CAIU+"]",[30,True,False])
check('Sethos continua',S+"z.hp={v:10,m:100};const s=novoAliado({nome:'Sethos, o Cervo Protetor',inv:true,hp:{m:20,v:20},ini:3});s.sethos=1;s.de=x.id;x.espirito=4;M.c.push(s);aplicarDano(z,30,null,'hp',false);return z.hp.v",14)
check('Plot Twist: golpe letal anulado devolve tudo',S+"x.hp.v=10;x.en.v=3;x.sp.v=4;x.ef.push({id:novoId(),nome:'Plot Twist!',g:'b',dur:0,st:0,plot18:1,de:z.id,talent:'PLOT TWIST!'});r18Plot=x;aplicarDano(x,50,null,'hp',false);r18Plot=null;return [x.hp.v,x.en.v,x.sp.v]",[30,30,30])
print('Revive 40:','OK' if not failed else failed)
