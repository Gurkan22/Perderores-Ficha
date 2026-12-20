"""Executar na raiz com Playwright e CHROME configurado."""
from pathlib import Path
exec(Path("tests/combate_r11.py").read_text().split("failed=[]")[0])
ev("""window.start17=(id,name,frag=false)=>{
 setup(id,name?[name]:[]);M.ordAj=[];M.vezId=null;M.ultHab={};M.hist=[];M.livre=false;x.ini=60;
 if(frag)x.orig.unshift({id:'humano',nivel:5});
 window.cast17=()=>{mTalento(x,name);document.querySelector('[data-act=talUsar]').click()};
 window.turn17=()=>{proximoTurno();proximoTurno();proximoTurno()};
 window.cnt17=n=>ctN(x,new RegExp(n));window.last17=()=>M.log.slice(0,4).map(l=>l.t)
}""")
def check(title,js,expected):
    value=ev(js)
    assert value==expected,(title,value,expected,ev("return last17()"))
    print("OK",title)
for origin,key,total in [('magoalquimista','reacoes',2),('ciborgue','misseis',2),('magodruida','vinhas',2),('mutanteespacial','radiacao',1),('engenheiro','sucata',1)]:
    check(origin,f"""start17('{origin}',null,{str(origin=='engenheiro').lower()});autoContadores(z);autoContadores(z);
    let before=cnt17('{key}');M.livre=true;for(let i=0;i<2;i++)executarAtaque({{de:z.id,alvo:y.id,acao:'basico',ok:true,dano:'10'}});
    return [before,cnt17('{key}')]""",[0,total])
for f in ['true','false']:
    check('Predatório '+f,"start17('cacador',null,"+f+");definirPresa(x,y.id,true);turn17();let old=cnt17('bonus da presa');M.livre=true;executarAtaque({de:y.id,alvo:x.id,acao:'basico',ok:true,dano:'10'});return [old,cnt17('bonus da presa')]",[0,5])
for origin,name in [('magoigneo','Pilar de Cinzas'),('magoconstrutor','MURALHA'),('magoinvocador','Energização'),('mutanteespacial','FUSÃO ESTELAR'),('devoto','INTERVENÇÃO CELESTIAL'),('ocultista','PACTO ABISSAL'),('ocultista','SELO DO VAZIO')]:
    check(name+' sem condição',f"""start17('{origin}','{name}');cast17();
    return [x.cdw.length,y.ef.length,cnt17('devocao'),classificar(x,{{op:'ataque',atk:{{acao:'basico'}}}}).cat]""",[0,0,0,'principal'])
for name,cost in [('Demissao',3),('Recall De Produto',4),('Golpe De Estado Corporativo',10)]:
    check(name,f"""start17('magnata','{name}');x.ac[ctK(x,/fundos/).key]=100;cast17();let first=cnt17('fundos');
    invocar({ 'y' if cost==3 else 'x' },'Teste',20,{{}});cast17();return [first,cnt17('fundos'),todos().length,todos().some(c=>c.golpeEstado)]""",[100,100-cost,4 if cost==10 else 3,cost==10])
check('Energização válida',"""start17('magoinvocador','Energização');invocar(x,'Teste',20,{});cast17();return x.invs[0].ef[0].dur""",2)
check('Selo válido',"""start17('ocultista','SELO DO VAZIO');mudaCt(x,contadores(x)[0],10,true);cast17();return [cnt17('runas'),y.ef[0].nome,loss()>0]""",[0,'Atordoamento',True])
check('Pacto válido',"""start17('ocultista','PACTO ABISSAL');x.hp.v=50;mudaCt(x,contadores(x)[0],10,true);cast17();return [cnt17('runas'),x.hp.v>50]""",[0,True])
check('Intervenção válida',"""start17('devoto','INTERVENÇÃO CELESTIAL');mudaCt(x,contadores(x)[0],5,true);cast17();return [loss(),cnt17('devocao')]""",[50,2])
check('Pilar válido',"""start17('magoigneo','Pilar de Cinzas');addEfeito(y,'Queimadura','d',3,1);cast17();return loss()>0""",True)
check('Muralha válida',"""start17('magoconstrutor','MURALHA');mudaCt(x,contadores(x)[0],3,true);cast17();return [cnt17('rochas'),x.esc+z.esc>0]""",[0,True])
fusion="start17('mutanteespacial','FUSÃO ESTELAR');"
check('Fusão após acerto',fusion+"hit({nat:12});usarTalento(x,talentosDe(x)[0],x);return x.cdw[0].r",4)
check('Fusão defesa',fusion+"hit({de:y.id,alvo:x.id,defNat:3});let rnd=Math.random;try{Math.random=()=>.95;usarTalento(x,talentosDe(x)[0],x)}finally{Math.random=rnd}return x.hp.v",100)
check('Fusão cura',fusion+"executarCura0({de:x.id,alvos:[z.id],tipo:'hp',val:'1d8+5',acao:'basico'});usarTalento(x,talentosDe(x)[0],x);return z.hp.v>=26&&z.hp.v<=33&&x.cdw[0].r===4",True)
check('Fusão com gasto escolhido',fusion+"""mudaCt(x,contadores(x)[0],2,true);y.ca=22;hit({nat:7,ok:false});mTalento(x,'FUSÃO ESTELAR');$('#r17Spend').checked=true;
let rnd=Math.random;try{Math.random=()=>.1;document.querySelector('[data-act=talUsar]').click()}finally{Math.random=rnd}
return [cnt17('radiacao'),loss()]""",[0,10])
check('Bar Mágico',"""return TAL.ocultista.filter(t=>t[0]==='O CHAMADO DO BAR MÁGICO').length""",1)
assert not errors,errors
b.close()
pw.stop()
