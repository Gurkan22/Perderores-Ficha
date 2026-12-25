"""Integração local no Chromium. Execute na raiz do repositório."""
from pathlib import Path
exec(Path("tests/smoke.py").read_text().split("go('/')")[0])
go('/solo')
def check(code,expected):
 result=ev(code)
 print(result)
 assert result==expected,(result,expected,errors)
ev("""window.setup=(a={},b={})=>{
 M.c=[];M.rodada=1;M.vez=0;M.livre=false;M.pedFeitos=[];delete M.domainClash;
 const mage=(nome,lado,sel)=>novoAliado({nome,lado,supNome:'Campo de '+nome,ini:10,orig:[{id:'magoigneo',nivel:10}],orbMods:{INT:4},orbSheet:{sel}});
 window.luna=mage('Luna','a',a);window.sol=mage('Sol','i',b);window.t=novoAliado({nome:'Alvo',lado:'i',ini:20,hp:{m:200,v:200}});
 M.c=[luna,sol,t];UI.pedidos=[];render();
};
window.req=(a,n)=>({op:'dominio',pid:a.id,alvo:a.id,de:a.id,data:{d:String(n),rounds:3,freq:1,ids:[[t.id],[]]}});
window.seq=(...v)=>{window.rolls=v;window.d20=()=>{const n=rolls.shift();if(n==null)throw Error('Dado inesperado');return {d:[n],n}}};
window.origRoll=d20;
""")
check("""setup();seq(10,10,16,7);UI.pedidos=[req(luna,32),req(sol,10)];aplicarAuto();return [M.domainClash.winner,luna.exMag,sol.orbDom.pulses,t.hp.v,rolls.length,UI.pedidos.length,atual().nome]""",['Sol',True,1,190,0,0,'Alvo'])
check("UI.pedidos=[req(luna,32)];aplicarAuto();return [t.hp.v,luna.en.v,!!orb.instance(luna),orb.allowed(luna)]",[190,0,False,False])
if os.getenv('PREVIEW'):
 p.wait_for_timeout(2950)
 for width,file in [(1320,'Choque'),(390,'Choque-Celular')]:
  p.set_viewport_size({'width':width,'height':830})
  p.locator('.domainResult').screenshot(path='../'+file+'.png')
  assert ev('const d=document.querySelector(".domainResult");return d.scrollWidth<=d.clientWidth+1')
check("setup();seq(2,18);orb.receive(luna,req(luna,10));orb.receive(sol,req(sol,50));fimRodada();return [t.hp.v,sol.exMag,!!luna.orbDom,luna.orbDom.pulses]",[180,True,True,2])
check("""setup({'0.1 Segundos':1},{'Domínio Aberto':1});seq();orb.receive(luna,req(luna,10));orb.receive(sol,req(sol,50));return [t.hp.v,sol.exMag,luna.orbDom.rounds]""",[190,True,1])
check("""setup({'0.1 Segundos':1},{'0.1 Segundos':1});seq(17,1);orb.receive(luna,req(luna,10));orb.receive(sol,req(sol,50));return [t.hp.v,luna.exMag,sol.orbDom.rounds]""",[140,True,1])
check("""setup({}, {'Domínio Aberto':1});seq();orb.receive(luna,req(luna,10));orb.receive(sol,req(sol,20));return [t.hp.v,luna.exMag,!!orb.instance(sol)]""",[170,True,True])
check("""setup();seq(1,20);luna.boss=true;luna.orbCreature=true;orbBoss.init(luna,{hp:500,int:6,power:'domain',powerCost:0,powerName:'Chefe',duration:3,strike:'5'});M.vez=ordemAtual().indexOf(luna);orbBoss.cast(luna,[t]);orb.receive(sol,req(sol,30));return [t.hp.v,!!luna.bossPower,sol.exMag]""",[195,True,True])
check("""setup();window.d20=origRoll;window.and=novoAliado({nome:'Errante',orig:[{id:'andarilho',nivel:10}]});M.c.push(and);aplicarDano(and,and.hp.v+Math.floor(and.hp.m/2),null,'hp',false);return [!!morto(and),estados(and)[0][0],impedido(and)]""",[False,'grave','em estado agravado'])
check("""window.frag=novoAliado({orig:[{id:'magoigneo'},{id:'andarilho'}]});M.c.push(frag);ctDano(frag,2);ctDano(frag,5);const count=()=>ctV(frag,'Corrupção');const n=count();M.vez++;ctDano(frag,4);return [n,count(),bonusCt(frag,'cura').t.some(x=>/Corrup/.test(x))]""",[1,2,False])
check("""setup();luna.orig=[{id:'magoimperial',nivel:18}];luna.talentos=['ECO DA REALEZA'];luna.habs=[{nome:'Escudo',tipo:'Escudo',s:4,custo:3}];M.vez=ordemAtual().indexOf(luna);window.spell=()=>executarHab0({de:luna.id,i:0,alvos:[{id:luna.id,ok:true}],efs:[]});executarHab0({de:luna.id,i:6,alvos:[]});const before=luna.ecoN||0;spell();spell();const free=custoHab(luna,luna.habs[0]);spell();return [before,luna.en.v,luna.ecoN,luna.esc,free]""",[0,24,0,16,0])
check("""luna.talentos.push('COROA DO JULGAMENTO');luna.hp.v=10;spell();spell();return [luna.hp.v>10,luna.en.v>18,!!temX(luna,'Subjugamento Imperial')]""",[True,True,True])
check("""setup();luna.hp.v=0;const dead=orb.allowed(luna);luna.hp.v=10;luna.sup={m:3,v:2};const low=orb.allowed(luna);luna.sup.v=3;return [dead,low,orb.allowed(luna),classificar(luna,{op:'ataque'}).cat||'blocked']""",[False,False,True,'blocked'])
check("""setup();luna.ef=[];TX['dominio simples imperial'](sol);orb.receive(luna,req(luna,20));const hp=t.hp.v;fimRodada();return [hp,t.hp.v]""",[200,180])
assert not errors,errors
print('Choque, Andarilho e Eco OK')
b.close()
