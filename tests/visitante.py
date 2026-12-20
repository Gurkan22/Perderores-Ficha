from pathlib import Path
exec(Path('tests/combate_r11.py').read_text().split('failed=[]')[0])
ev("""window.V=(frag=false)=>{setup('visitante',TAL.visitante.map(t=>t[0]));if(frag)x.orig.unshift({id:'astro',nivel:5});M.livre=false;x.ini=40;y.ini=15;z.ini=10;M.vez=0;M.hist=[];M.ordAj=[];M.vezId=null;M.vezIx=null;M.vezN=0;M.quedaVis=null;UI.talMulti=null;M.ultHab={};x.en.v=10;x.poder=6;render()};window.VT=n=>talentosDe(x).find(a=>a.nome===TAL.visitante[n][0]);window.VL=()=>M.log.slice(0,5).map(l=>l.t);window.VC=()=>contadores(x).filter(c=>c.orig==='visitante').map(c=>valCt(x,c));""")
def check(title, code, expected):
    actual=ev("V();"+code)
    assert actual==expected,(title,actual,expected,ev("return VL()"))
    print("ok",title)
check("sem ação", "autoContadores(x);autoContadores(z);return VC()", [0,0,0])
check("energia principal", "inicioDaVez(x);return x.en.v>=17&&x.en.v<=20", True)
check("fragmento", "V(true);inicioDaVez(x);return [x.en.v,itensFolha(x).some(t=>t.nome==='Dobra Temporal')]", [10,True])
check("fora de turno", "M.vez=1;return classificar(x,{op:'tal'}).cat","tal-fora")
check("fragmento fora de turno", "V(true);M.vez=1;return !!classificar(x,{op:'tal'}).motivo",True)
check("ações extras e inimigos","for(const cat of ['extra','extra-passiva','ataque-extra','tal-fora','reacao'])registrar(x,{cat},{op:'ataque'});registrar(y,{cat:'principal'},{op:'ataque'});return VC()",[0,0,0])
for frag,own,ally in [('false',2,8),('true',3,12)]:
    check("limites "+frag,f"""V({frag});const act=t=>registrar(t,{{cat:'principal'}},{{op:'ataque'}});
    for(let j=1;j<{own};j++)act(x);for(let j=1;j<{ally};j++)act(z);const before=VC();act(x);const mid=VC();act(z);
    for(let j=0;j<{own};j++)act(x);return [before,mid,VC()]""",[[0,own-1,ally-1],[1,0,ally-1],[2,0,0]])
check("Passagem Inversa uma vez", "rolarIniciativa();let a=VC();gastarDobra(x,'dobro',x.id);rolarIniciativa();return [a,VC()]",[[1,0,0],[0,0,0]])
check("Dobra repete sem EN nem ação", """x.habs=[{nome:'Fulgor',tipo:'Dano',d:10,custo:3}];visStart(x);
executarHab({de:x.id,i:0,alvos:[{id:y.id,ok:true}],efs:[]});gastarDobra(x,'repetir',x.id);return [VC(),x.en.v,loss()]""",[[0,1,0],7,20])
check("Eco Dimensional", "spell({custo:3});usarTalento(x,VT(2),x);return [x.en.v,loss(),x.cdw[0].r]",[7,20,4])
check("Eco em aliado","z.habs=[{nome:'Luz',tipo:'Dano',d:8,custo:4}];executarHab0({de:z.id,i:0,alvos:[{id:y.id,ok:true}],efs:[]});let en=z.en.v;usarTalento(x,VT(2),z);return [z.en.v===en,loss()]",[True,16])
check("sem suprema", "visStart(x);spell({tipo:'Suprema'});usarTalento(x,VT(2),x);return [gastarDobra(x,'repetir',x.id),x.cdw.length,VC()[0]]",[False,0,1])
check("fragmento só em si", "V(true);visStart(x);return ['dobro','repetir','anular'].map(k=>gastarDobra(x,k,z.id)).concat(VC()[0])",[False,False,False,1])
check("dano dobrado único", "visStart(x);gastarDobra(x,'dobro',x.id);hit({ok:false});hit();let a=loss();hit();return [a,loss()]",[20,30])
check("anulação preserva outras perdas", "visStart(x);x.esc=4;hit({de:y.id,alvo:x.id});hit({de:y.id,alvo:x.id,ok:false});inj(3);gastarDobra(x,'anular',x.id);return [x.hp.v,x.esc,VC()[0]]",[97,4,0])
check("recarga de aliado", "visStart(x);z.cdw=[{nome:'Pulo',r:3}];return [gastarDobra(x,'recarga',x.id),gastarDobra(x,'recarga',z.id),z.cdw[0].r]",[False,True,0])
check("ordem por Dobra", "visStart(x);gastarDobra(x,'ordem',z.id);return ordemAtual()[1]===z",True)
check("Deslocamento Relativo", "usarTalento(x,VT(1),z);return [ordemAtual()[1]===z,!!z.extra,x.cdw[0].r]",[True,False,4])
check("Deslocamento após a vez", "M.vez=1;usarTalento(x,VT(1),z);let a=atual()===y;M.rodada++;return [a,ordemAtual()[1]===z]",[True,True])
check("Colapso escolha","mTalento(x,VT(4).nome);return $('#tAlvo').value===y.id",True)
check("Colapso um ataque", "usarTalento(x,VT(4),y);hit({de:y.id,alvo:x.id});let h=x.hp.v;hit({de:y.id,alvo:x.id});return [h,x.hp.v]",[100,90])
check("Colapso chefe","y.boss=true;x.int=5;usarTalento(x,VT(4),y);return loss()>=17&&loss()<=22&&!y.ef.length",True)
check("Colapso habilidade inimiga","""usarTalento(x,VT(4),y);M.livre=true;y.orbCreature=true;y.orbSkills=[{name:'Raio',kind:'Dano',value:'10',cost:0}];
const use=()=>{orbBoss.selectAction(y,0);document.querySelector('#enemyTargets input').checked=true;orbBoss.confirmAction(y)};use();let h=x.hp.v;use();return [h,x.hp.v]""",[100,90])
check("Fenda sem troca", "_MULTI=[x.id,z.id];usarTalento(x,VT(0));_MULTI=null;return x.cdw.length",0)
check("sem histórico","guardarHist();for(let i of [5,6,7])usarTalento(x,VT(i));return [x.cdw.length,!!x.usos?.[VT(7).nome]]",[0,False])
prev="guardarHist();M.rodada=2;x.hp.v=40;x.en.v=2;y.hp.v=100;guardarHist();"
check("Marcha Invertida",prev+"usarTalento(x,VT(6));return [M.rodada,x.hp.v,x.en.v,y.hp.v,x.cdw[0].r]",[2,100,10,100,5])
check("Recursão Quântica",prev+"usarTalento(x,VT(5));return [M.rodada,C(x.id).hp.v,C(y.id).hp.v,C(x.id).cdw[0].r]",[1,100,500,8])
check("Destino sem queda",prev+"inj(1);usarTalento(x,VT(7));return M.rodada",2)
check("Destino após queda",prev+"inj(50);usarTalento(x,VT(7));return [M.rodada,C(x.id).usos[VT(7).nome]]",[1,True])
assert not errors,errors
b.close()
pw.stop()
exec(Path("tests/smoke.py").read_text().split("go('/')")[0])
p.add_init_script("window.__MESA__={mesa:'abc',mestre:'gm'}")
go('/solo')
ev("""MODO='db';ROOM={emit:async(k,d)=>{if(k==='pedido')window.requestVis=clone(d)}};M.c=[];M.rodada=1;M.vez=0;M.livre=false;P={};meuId='uid';souMestre=false;
DB={doc:()=>({set:async o=>window.sent=clone(o)})};
window.x=novoAliado({id:'p_uid',dono:'uid',nome:'Índigo',ini:50,orig:[{id:'visitante',nivel:4}],talentos:TAL.visitante.map(t=>t[0]),hp:{m:90,v:90},en:{v:30,m:30}});
P.uid=x;salvarMeuPJ(x);window.y=novoAliado({nome:'Alvo',lado:'i',ini:60,pos:'tras',hp:{m:500,v:500}});window.z=novoAliado({nome:'Aliada',ini:70});M.c=[y,z];render();mTalento(x,TAL.visitante[0][0]);""")
p.locator('#tMulti input').last.check()
ev("document.querySelector('#tMulti input[value=\"'+y.id+'\"]').checked=true")
p.click('[data-act=talUsar]')
assert ev("return sent.mesas.abc.ped[0].d.multi.length") == 2
assert ev("souMestre=true;meuId='gm';JOGS={uid:sent.mesas.abc};montarP();lerPedidos();aplicarAuto();return [C(x.id).pos,y.pos,C(x.id).cdw[0].r]")==['tras','frente',4]
print('ok Fenda Espacial fora do turno com envio ao mestre simulado')
assert not errors,errors
b.close()
pw.stop()
