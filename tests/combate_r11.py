"""Execute na raiz com Playwright e CHROME apontando para Chromium."""
from pathlib import Path
exec(Path("tests/smoke.py").read_text().split("go('/')")[0])
go('/solo')
ev("""window.setup=(id='',tal=[])=>{
 M.c=[];M.log=[];M.rodada=1;M.vez=0;M.livre=true;UI.modal=null;UI.pedidos=[];
 window.x=novoAliado({nome:'Índigo',orig:id?[{id,nivel:5}]:[],talentos:tal,hp:{v:100,m:100},en:{v:30,m:30},ini:40});
 window.y=novoAliado({nome:'Alvo',lado:'i',hp:{m:500,v:500},ini:1,cd:10});
 window.z=novoAliado({nome:'Aliada',hp:{m:100,v:20},ini:5});
 M.c=[x,y,z];render()};
 window.hit=(opts={})=>executarAtaque0({de:x.id,alvo:y.id,acao:'basico',ok:true,dano:'10',tipo:'Fogo',...opts});
 window.spell=(h={},alvos=[{id:y.id,ok:true}],opts={})=>{x.habs[0]={nome:'Fulgor',tipo:'Dano',d:10,custo:0,qa:3,...h};executarHab0({de:x.id,i:0,alvos,efs:[],...opts})};
 window.roll=n=>{window.d20=()=>({n,d:[n]})};
 window.loss=()=>500-y.hp.v;window.inj=(n=3)=>aplicarDano(x,n,null,'hp',false);
 window.pass=(gat,p={})=>x.habs.push({nome:'Sentinela',tipo:'Passiva',pas:{gat,atr:['FOR'],...p}});
 """)
failed=[]
def check(name,s,expected):
 try:
  result=ev(s)
  if result!=expected:
   print(name,result,'esperado',expected,ev('return M.log.slice(0,4).map(x=>x.t)'))
   failed.append(name)
 except Exception as ex:
  print(name,str(ex)[:300]);failed.append(name)
check('normal','setup();hit();return loss()',10)
check('critico','setup();hit({crit:true});return loss()',20)
check('defesa','setup();hit({defNat:1});return loss()',20)
check('sem quadruplicar','setup();hit({crit:true,defNat:1});return loss()',20)
check('retaguarda','setup();hit({crit:true,meio:true});return loss()',10)
check('bloqueio','setup();y.bloq=6;y.esc=3;hit({crit:true,bloq:true});return loss()',11)
check('erro','setup();hit({ok:false,crit:true});return loss()',0)
check('esquiva','setup();x.esquiva=99;mAtaque(y,x.id);roll(1);rolarEsquiva();render();$("#aDano").value=10;const p=payloadAtaque();executarAtaque0(p);return [p.ok,p.defNat,x.hp.v]',[True,1,80])
check('defesa normal','setup();mAtaque(y,x.id);roll(4);rolarEsquiva();render();$("#aDano").value=10;executarAtaque0(payloadAtaque());return x.hp.v',90)
check('critico por alvo',"""setup();z.lado='i';spell({},[{id:y.id,ok:true,crit:true},{id:z.id,ok:true}]);return [loss(),z.hp.v]""",[20,10])
check('zero',"""setup('andarilho');execPas2(x,'andhp',0);hit();return [x.hp.v,loss()]""",[100,19])
check('sacrificio',"""setup('andarilho');hit({gasto:{hp:6},crit:true});return [x.hp.v,loss(),ctV(x,'Corrupção')]""",[94,62,1])
check('limite',"""setup('andarilho');hit({gasto:{hp:140}});return x.hp.v""",1)
check('errou',"""setup('andarilho');hit({ok:false,gasto:{hp:8}});return x.hp.v""",100)
check('multi',"""setup('andarilho');z.lado='i';spell({},[{id:y.id,ok:true},{id:z.id,ok:true}],{gasto:{hp:5}});return [x.hp.v,loss(),z.hp.v]""",[95,29,-9])
check('errou todos',"""setup('andarilho');execPas2(x,'andhp',7);spell({},[{id:y.id,ok:false}]);return [x.hp.v,x.andHP]""",[100,7])
check('escudo',"""setup('andarilho');x.esc=3;inj();inj(2);return [x.hp.v,ctV(x,'Corrupção')]""",[98,1])
check('frenesi',"""setup('andarilho',['Frenesi']);hit({gasto:{hp:4}});let n=loss();spell();return [loss()-n,x.frenesiP]""",[41,False])
check('autocura',"""setup('andarilho',['Frenesi']);inj(60);spell({tipo:'Cura',c:5},[{id:x.id,ok:true}]);return [x.hp.v,x.frenesiP]""",[45,True])
check('desperto',"""setup('desperto');hit({gasto:{en:7}});return [x.en.v,loss()]""",[23,17])
check('desperto arma',"""setup('desperto');x.arma={tipo:'Corpo a corpo',d:10};hit({gasto:{en:7},crit:true});return [x.en.v,loss()]""",[23,34])
check('quebra',"""setup('desperto',['Quebra de Limite']);hit({gasto:{en:30}});return [x.en.v,loss()]""",[0,65])
for t in ['hp','esc']:
 check('apoio '+t,"setup('desperto');x.arma={c:5};executarCura0({de:x.id,acao:'basico',tipo:'"+t+"',val:'5',alvos:[z.id],arma:true,gasto:{en:6}});return [x.en.v,z.hp.v,z.esc]",[24,31,0] if t=='hp' else [24,20,11])
check('fluxo',"""setup('desperto',['Fluxo Invertido']);x.en.v=9;spell({custo:5},undefined,{fluxoInv:true});let n=loss();hit();return [x.en.v,loss()-n]""",[9,20])
check('respira',"""setup('desperto',['Respiração do Desperto']);spell({custo:4});return x.en.v>30""",True)
check('impacto',"""setup('desperto',['Impacto Espiritual']);hit();const d=loss();x.arma={tipo:'Projétil'};hit();return [d>10&&d<=16,loss()-d,ctV(x,'Impacto Espiritual')]""",[True,13,1])
check('reforco',"""setup('supersoldado',['Reforço Muscular','Tática Ofensiva']);for(let i=0;i<11;i++)inj(1);hit({ok:false});return [modAtaque(x),bonusCt(x,'basico').b,acertoEf(x).b]""",[10,20,1])
check('apetite',"""setup('parasita',['Fome Insaciável']);inj();return ctV(x,'Apetite')""",1)
check('passiva ficha',"""return fichaDeV({Texto16:'Lu',ORIGEM:'Desperto',_slots:[{i:1,tipo:'Passiva',nome:'Raiva',pas:{gat:'dano',atr:['FOR']},fx:[]}]}).then(a=>a.habs[0].pas.gat)""",'dano')
check('acum',"""setup();x.forc=7;pass('dano',{restr:'acum',acMax:2,dur:1});inj();hit();inj();hit();fimRodada();hit();return loss()""",37)
check('cd',"""setup();pass('dano',{restr:'cd',cdR:2,rec:'HP',recV:2});inj();inj();return x.hp.v""",96)
check('efeito',"""setup();pass('dano',{fx:[{id:0}],dur:2});inj();hit();return loss()""",15)
check('sempre',"""setup();pass('sempre',{crit:true,vant:true});r11Inicio(x);return [margemArma(x),temVantagem(x)]""",[19,True])
check('turno',"""setup();x.en.v=3;pass('turno',{rec:'ENERRGIA',recV:4});inicioDaVez(x);return x.en.v""",7)
check('abate',"""setup();x.hp.v=50;pass('abate',{rec:'HP',recV:4});hit({dano:'501'});return x.hp.v""",54)
check('aliado',"""setup();x.hp.v=50;pass('aliado',{rec:'HP',recV:5});registrar(z,{cat:'principal'},{});return x.hp.v""",55)
check('manual',"""setup();x.forc=7;pass('dano',{cond:'se estiver chovendo'});inj();hit();return loss()""",10)
check('reinicio',"""setup('andarilho',['Frenesi']);inj();x.andHP=5;r11Reset(x);return !!x.andHP""",False)
check('critico natural sem flag',"setup();hit({nat:20});return loss()",20)
check('pontos de combate',"setup();y.pcAtivo=true;hit({crit:true});return loss()",4)
check('critico via pedido',"setup();executarPedido0({de:x.id,alvo:y.id,op:'ataque',atk:{de:x.id,alvo:y.id,acao:'basico',ok:true,dano:'12',crit:true}});return loss()",24)
check('frenesi com sacrificio',"setup('andarilho',['Sacrifício e Bravura','Frenesi']);usarTalento(x,talentosDe(x)[0],x);return [x.hp.v,x.frenesiP,ctV(x,'Corrupção')]",[90,True,1])
check('pesadelo por rodada',"setup('andarilho',['Pesadelo Carmesim']);usarTalento(x,talentosDe(x)[0],x);let hp=x.hp.v;fimRodada();usarTalento(x,talentosDe(x)[0],x);return [hp,x.hp.v,ctV(x,'Corrupção')]",[100,96,1])
check('escolha de contra-ataque',"setup('desperto',['Contra ataque']);executarAtaque0({de:y.id,alvo:x.id,ok:false,esquivou:true,acao:'basico'});const pre=x.en.v;execPas2(x,'r11contra',14);execPas2(x,'r11contra',14);return [pre,x.en.v,loss()]",[30,16,14])
check('recuperacao posterior',"setup('desperto');x.arma={tipo:'Corpo a corpo',d:10,regen:5};hit({gasto:{en:7}});return [x.en.v,loss()]",[28,17])
check('carga e cancelamento',"setup('desperto');mAtaque(x,y.id);roll(20);rolarAtaque();render();$('#r11EN').value=15;$('#app [data-act=fechar]').click();return [x.en.v,loss()]",[30,0])
check('controle do fluxo sem arma',"setup('desperto');mAtaque(x,y.id);roll(20);rolarAtaque();render();$('#aDano').value=12;$('#r11EN').value=6;$('#app [data-act=aConf]').click();return [x.en.v,loss()]",[24,36])
check('gasto da habilidade na interface',"setup('andarilho');x.habs=[{nome:'Flor',tipo:'Dano',d:10,custo:2}];mHab(x,0);roll(20);$('#hAlvos input').checked=true;$('#r11HP').value=6;$('#app [data-act=hUsar]').click();return [x.hp.v,loss()]",[94,62])
check('apoio na interface',"setup('desperto');x.arma={s:5};mArmaCura(x);$('#wAlvo').value=z.id;$('#r11EN').value=4;$('#app [data-act=wOk]').click();return [x.en.v,z.esc]",[26,9])
check('passiva com custo',"setup('andarilho');x.habs=[{}];pass('hab',{restr:'hp',custoV:3,rec:'ENERRGIA',recV:2});spell();return [x.hp.v,ctV(x,'Corrupção')]",[97,1])
check('passiva por rodada',"setup();x.en.v=5;pass('rodada',{rec:'ENERRGIA',recV:2});r11Inicio(x);r11Inicio(x);fimRodada();return x.en.v",9)
check('curar e proteger',"setup();x.en.v=5;x.habs=[{}];pass('curar',{rec:'ENERRGIA',recV:2});spell({tipo:'Escudo',s:5},[{id:z.id,ok:true}]);return x.en.v",7)
check('critico da ficha',"setup();pass('sempre',{crit:true});mAtaque(x,y.id);roll(19);rolarAtaque();return UI.atk.res.crit",True)
check('ganho por acerto',"setup();x.forc=4;pass('atacar');hit({ok:false});const n=r11Ativos(x).length;hit();return [n,loss()]",[0,14])
check('dano sem acumulo duplo',"setup('andarilho');x.orig.push({id:'supersoldado'});x.talentos=['Reforço Muscular'];hit({gasto:{hp:5}});return [ctV(x,'Corrupção'),ctV(x,'Reforço Muscular')]",[1,0])
check('aliado escolhido',"""setup();M.c.push(novoAliado({nome:'Extra'}));pass('dano',{alvo:'aliado',rec:'HP',recV:8});inj();const abrir=r11Alvos(x).includes('Aliada');execPas2(x,'r11alvo:0:'+z.id);execPas2(x,'r11alvo:0:'+z.id);return [abrir,z.hp.v,r11Alvos(x)]""",[True,28,''])
print('Falhas',failed,errors)
b.close()
assert not failed and not errors
