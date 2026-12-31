"""V41 · mesa: cada gatilho, condição, custo, ganho, escala e melhoria das 40 passivas de origem acontece de verdade.
Rode na raiz com CHROME apontando para um Chromium. Argumento opcional: ids de origem para testar só elas."""
from pathlib import Path
import sys,json
exec(Path("tests/combate_r11.py").read_text().split("failed=[]")[0])
p.wait_for_function("!!window.__origemmesa41",timeout=20000)
SO=set(a for a in sys.argv[1:] if a!='-v')
ev(r"""
window.T41={};const A=T41;
A.pas=(txt,nome='Teste')=>{x.habs.length||x.habs.push({nome:'Vazia',tipo:'Dano',d:1,custo:0});x.habs.push({nome,tipo:'Passiva',H:0,desc:'PASSIVA. '+txt});x.pasAutoK=null;pasTodas(x);return (x.pasNao||[]).map(n=>n.join(': ')).join(' | ')};
A.novo=(id,frag,o={})=>{setup(id,o.tal||[]);if(frag){x.orig.unshift({id:'humano',nivel:5});x.ac={}}if(o.classe)x.classe=o.classe;if(o.nome)x.orig.find(q=>q.id===id).nome=o.nome;
 x.habs=[{nome:'Vazia',tipo:'Dano',d:1,custo:0}];x.int=3;x.espirito=2;x.poder=2;x.forc=2;x.dest=2;x.bloq=1;x.percep=2;x.infl=3;x.en={v:60,m:100};x.sp={v:50,m:100};x.mom={v:2,m:2};
 z.en={v:10,m:100};z.sp={v:20,m:100};y.sp={v:60,m:60};
 window.w=novoAliado({nome:'Segundo',lado:'i',hp:{m:300,v:300},sp:{v:40,m:40},ini:0});M.c.push(w);};
A.ct=(id,rk)=>{const r=ORI41.resDe(id,rk),re=new RegExp(r.ct);return contadores(x).find(c=>!c.alvo&&c.orig===id&&re.test(nt(c.n)))};
A.poe=(id,rk,v)=>{const c=A.ct(id,rk);x.ac=x.ac||{};x.ac[c.key]=v};
A.tem=(id,rk)=>__origem41mesa.saldo(x,id,rk,y);
A.marca=(id,n,t=y)=>{const c=contadores(x).find(c=>c.alvo&&c.orig===id);x.marcas=x.marcas||{};x.marcas[t.id+'|'+c.key]=n};
A.cond=t=>{const a=_PASALVO;_PASALVO=t||null;try{return pasDe(x).some(p=>p.nome==='Teste')}finally{_PASALVO=a}};
A.mag=(h,al,o)=>spell(h,al,o);
A.log=()=>M.log.map(l=>l.t);
A.disse=()=>A.log().filter(t=>/Passiva Teste/.test(t)).reverse();
A.turno=()=>{M.livre=false;M.vez=0;M.rodada=1;x.eco=null};
A.cai=()=>executarAtaque0({de:y.id,alvo:x.id,acao:'basico',ok:false,esquivou:true,dano:'10',nat:5});
A.caiZ=()=>executarAtaque0({de:y.id,alvo:z.id,acao:'basico',ok:false,esquivou:true,dano:'10',nat:5});
A.bate=(d=10,o={})=>executarAtaque0(Object.assign({de:y.id,alvo:x.id,acao:'basico',ok:true,dano:String(d),nat:12},o));
A.zbate=(o={})=>executarAtaque0(Object.assign({de:z.id,alvo:y.id,acao:'basico',ok:true,dano:'10',nat:12},o));
A.tal=re=>talentosDe(x).find(t=>re.test(nt(t.nome)));
A.deb=(q=y,h={})=>{x.habs[0]={nome:'Praga',tipo:'Debuff',custo:0,qa:1,...h};executarHab0({de:x.id,i:0,alvos:[{id:q.id,ok:true}],efs:[{nome:'Enfraquecimento I',g:'d',dur:2,st:0}]})};
A.cura=(al,v=10,tipo='hp',o={})=>executarCura0({de:x.id,acao:'basico',tipo,val:String(v),alvos:al.map(c=>c.id),...o});
""")
# situação que faz cada origem agir. {f} vira 6 (fragmentada) ou 3 nas marcas
S={
'magoigneo':{'estoura':"for(let i=0;i<(F?6:3);i++)A.mag()",'marca':"A.mag()"},
'magogelido':{'estoura':"for(let i=0;i<(F?6:3);i++)A.mag()",'marca':"A.mag()"},
'magodatormenta':{'lamina':"A.cai()",'aliado':"A.caiZ()"},
'magoconstrutor':{'ganha':"A.cura([z],5,'esc')",'gasta':"A.poe('magoconstrutor','rocha',12);A.mag()"},
'magoalquimista':{'pronta':"F?A.mag():(()=>{for(let i=0;i<5;i++)mudaCt(x,A.ct('magoalquimista','reacao'),1,true)})()",'usa':"A.poe('magoalquimista','pocao',1);mecExec(x,{k:'pocao',tipo:'curativa',alvo:z.id})"},
'magobardo':{'toca':"A.mag()",'troca':"A.mag();execPas2(x,'melodia');A.mag()",'guerra':"x.melodia='guerra';A.mag()",'vital':"x.melodia='vital';A.mag()",'seren':"x.melodia='serenidade';A.mag()",'insp':"x.melodia='inspiracao';A.mag()",'solene':"x.melodia='solene';A.mag()"},
'magohemomante':{'paga':"A.mag({custo:5})",'rajada':"A.poe('magohemomante','sangue',12);rajada(x)",'converte':"converter(x,'hemo',5)"},
'magoinvocador':{'age':"agirInv(invocar(x,'Lobo',10,{danoInv:'5'}),x,true)",'acerta':"agirInv(invocar(x,'Lobo',10,{danoInv:'5'}),x,true)"},
'magoilusionista':{'ilusao':"UI.atk={de:y.id,alvo:x.id};usarReacaoDef('Ilusão',x.id,-1);UI.atk=null",'debuff':"A.deb()",'delirio':"y.sp.v=5;A.mag()"},
'magoimperial':{'marca':"A.mag()",'completa':"A.mag();A.mag()",'paga':"A.mag({custo:5},undefined,{impExtra:1})"},
'magoselvagem':{'cara':"A.mag({custo:25})",'limite':"x.en.v=F?20:15;A.mag({custo:5})"},
'magodruida':{'nasce':"invocarVinhas(x,1)",'ataca':"invocarVinhas(x,1);agirInv(vinhasDe(x)[0],x,true)",'morre':"invocarVinhas(x,1);aplicarDano(vinhasDe(x)[0],5,null,'hp',false)"},
'mutante':{'ganha':"A.mag()",'cheio':"A.poe('mutante','adapt',5);A.mag()",'gasta':"A.poe('mutante','adapt',3);execPas2(x,'adapt');A.mag({custo:5})"},
'mordidaradioativa':{'emenda':"A.turno();executarAtaque({de:x.id,alvo:y.id,acao:'basico',ok:true,dano:'10'});x.habs[0]={nome:'F',tipo:'Dano',d:5,custo:2};executarHab({de:x.id,i:0,alvos:[{id:y.id,ok:true}],efs:[]})",'tres':"A.turno();executarAtaque({de:x.id,alvo:y.id,acao:'basico',ok:true,dano:'10'});x.habs[0]={nome:'F',tipo:'Dano',d:5,custo:2};executarHab({de:x.id,i:0,alvos:[{id:y.id,ok:true}],efs:[]});executarAtaque({de:x.id,alvo:y.id,acao:'basico',ok:true,dano:'10'})",'fim':"A.turno();executarAtaque({de:x.id,alvo:y.id,acao:'basico',ok:true,dano:'10'});x.habs[0]={nome:'F',tipo:'Dano',d:5,custo:2};executarHab({de:x.id,i:0,alvos:[{id:y.id,ok:false}],efs:[]})"},
'armabiologica':{'extra':"A.cura([x],10)",'imune':"y.habs=[{nome:'Raio',tipo:'Debuff',custo:0,qa:1}];executarHab0({de:y.id,i:0,alvos:[{id:x.id,ok:true}],efs:[{nome:'Atordoamento',g:'d',dur:1,st:0}]})",'converte':"converter(x,'bio',5)"},
'ciborgue':{'carrega':"mudaCt(x,A.ct('ciborgue','missil'),1,true)",'dispara':"A.poe('ciborgue','missil',3);A.mag()"},
'herancacosmica':{'sinal':"A.mag()"},
'mutanteespacial':{'ganha':"mudaCt(x,A.ct('mutanteespacial','rad'),1,true)",'cinco':"A.poe('mutanteespacial','rad',4);mudaCt(x,A.ct('mutanteespacial','rad'),1,true)",'descarga':"A.mag({custo:10});A.mag()"},
'visitante':{'ganha':"mudaCt(x,A.ct('visitante','dobra'),1,true)",'gasta':"A.poe('visitante','dobra',1);gastarDobra(x,'dobro',F?x.id:z.id)",'fora':"M.vez=2;usarTalento(x,{nome:'Teste de talento',base:'Teste',orig:'visitante',d:'',tipo:'ativo'})"},
'supersoldado':{'carga':"hit()",'cheio':"hit();hit();hit()",'forma':"A.poe('supersoldado','carga',2);F?(M.vez=ordemAtual().length-1,proximoTurno()):inicioDaVez(x)"},
'parasita':{'entra':"mecExec(x,{k:'forma'})",'volta':"mecExec(x,{k:'forma'});M.rodada++;mecExec(x,{k:'forma'})",'dreno':"mecExec(x,{k:'forma'});x.hp.v=50;hit()"},
'mercenario':{'arma':"hit()",'crit':"hit({crit:true})",'tres':"hit();hit();hit()",'abate':"y.hp.v=5;hit()"},
'assassino':{'segundo':"hit();hit()",'execucao':"y.hp.v=5;hit()",'unico':"A.mag()"},
'detetive':{'aponta':"execPas2(x,'perito')",'aliado':"execPas2(x,'perito');A.zbate()"},
'armaduratecnologica':{'entra':"A.poe2();execPas2(x,'armadura')",'sai':"execPas2(x,'armadura')",'absorve':"A.bate()",'quebra':"x.en.v=5;A.bate(20)"},
'motoqueira':{'forca':"addEfeito(y,'Queimadura','d',3,1);hit()",'ronco':"addEfeito(y,'Queimadura','d',3,1);forcarDots(y,'')",'cai':"x.hp.v=25;commit();A.bate(18)",'volta':"x.hp.v=5;commit();aplicarCura(x,40,'hp')"},
'engenheiro':{'ganha':"mudaCt(x,A.ct('engenheiro','sucata'),1,true)",'monta':"A.poe('engenheiro','sucata',50);usarTalento(x,talentosDe(x).find(t=>t.eng),y)"},
'cacador':{'age':"x.presa=y.id;r17Hunter(y)",'acerta':"x.presa=y.id;hit()",'cai':"x.presa=y.id;y.hp.v=5;A.zbate()",'marca':"definirPresa(x,y.id)"},
'desperto':{'extra':"A.mag({custo:4})",'solta':"hit({gasto:{en:7}})",'regen':"F?(A.turno(),registrar(x,{cat:'principal'},{op:'ataque'})):A.mag({custo:4})"},
'magnata':{'recebe':"contadoresRodada()",'servico':"A.poe('magnata','fundo',9);usarTalento(x,A.tal(/^contratacao/),z)",'contrata':"A.poe('magnata','fundo',9);usarTalento(x,A.tal(/^contratacao/),z)",'zera':"A.poe('magnata','fundo',A.tal(/^contratacao/).custo);usarTalento(x,A.tal(/^contratacao/),z)"},
'astro':{'ganha':"A.mag()",'trilha':"x.trilha='pop';A.turno();registrar(F?z:x,{cat:'principal'},{op:'ataque'})",'perde':"A.poe('astro','fa',5);A.bate()"},
'devoto':{'ganha':"devGanha(x,2,'talento','X')",'julg':"A.poe('devoto','dev',14);devGanha(x,2,'talento','X')",'favor':"A.turno();registrar(x,{cat:'principal'},{op:'ataque'})"},
'receptaculo':{'energiza':"x._recCons=false;x._recAgiu=true;carregaRec(x,true)",'solta':"A.poe('receptaculo','energ',1);hit()"},
'cavaleirosdeesmeralda':{'arma':"hit()",'limpa':"addEfeito(z,'Enfraquecimento I','d',3,0);A.cura([z])",'reduz':"x.cdw=[{id:'a',nome:'Outro',max:3,r:3}];usarTalento(x,{nome:'Teste de talento',base:'Teste',orig:'x',d:'',tipo:'ativo'})"},
'andarilho':{'ganha':"A.bate()",'consome':"hit({gasto:{hp:6}})"},
'portadordereliquia':{'ganha':"mudaCt(x,A.ct('portadordereliquia','pulso'),1,true)",'onda':"A.poe('portadordereliquia','pulso',2);F?fimRodada():inicioDaRodada()",'sobrecarga':"A.poe('portadordereliquia','pulso',3);sobrecarga(x,z.id)"},
'ocultista':{'ganha':"A.mag()",'quebra':"A.poe('ocultista','runa',4);execPas2(x,'runaen',2)"},
'condenado':{'recusa':"executarCura0({de:z.id,acao:'basico',tipo:'hp',val:'10',alvos:[x.id]})",'retorna':"A.bate(230)",'rodada':"passivasFimRodada()",'autocura':"x.hp.v=40;A.cura([x])"},
'bruxa':{'sela':"execPas2(x,'pacto');A.mag({custo:3})"},
'semideus':{'arma':"hit()",'volta':"x.mom.v=0;commit();inicioDaRodada()"},
}
OPC={'herancacosmica':{'classe':'Duelista'},'devoto':{'nome':'Devoto - Vida'},'magnata':{'tal':['Contratação']},'engenheiro':{'tal':['Torre De Campo','Bomba De Campo']}}
ev("T41.poe2=()=>{x.ac['armaduratecnologica:Dentro da armadura']=0;x.hp.v=Math.min(x.hp.v,10)}")
cat=ev("return Object.entries(ORI41.C).map(([id,o])=>({id,n:o.n,g:o.g.map(g=>[g[0],g[1],g[4]||{}]),c:o.c.map(c=>[c[0],c[1],c[3]||{}]),m:o.m.map(m=>[m[0],V23.fxTxt('om_'+id+'_'+m[0],m[3]||1),m[3],m[5]||{}]),res:Object.entries(o.res).map(([k,r])=>[k,r])}))")
falhas=[];total=0
def ok(nome,cond,info=''):
    global total
    total+=1
    if not cond:
        falhas.append(nome);print('FALHOU',nome,info if not isinstance(info,(list,dict)) else json.dumps(info,ensure_ascii=False)[:900])
def opt(id):
    return json.dumps(OPC.get(id,{}),ensure_ascii=False)
def roda(id,frag,js):
    return ev("const A=T41,F=%d;A.novo('%s',F,%s);%s"%(1 if frag else 0,id,opt(id),js))

def variantes(op):
    so=(op or {}).get('so')
    return [0] if so=='p' else [1] if so=='f' else [0,1]
# ---------- gatilhos ----------
for o in cat:
    id=o['id']
    if SO and id not in SO: continue
    for k,l,op in o['g']:
        for f in variantes(op):
            js=S[id][k]
            r=roda(id,f,"const n=A.pas(%s);x.esc=0;x.sinalOk=0;%s;return [n,A.disse(),x.esc,A.log().slice(0,14).reverse()]"%(json.dumps(l+': ganha 7 de escudo.'),js))
            ok('gatilho %s.%s%s'%(id,k,' (frag)' if f else ''),not r[0] and any('ganha 7 de escudo' in t for t in r[1]),r)
print('gatilhos',total,'falhas',len(falhas))
# ---------- condições: [situação falsa, situação verdadeira, alvo] ----------
CO={
'magoigneo':{'fim':("A.mag()","A.marca('magoigneo',F?5:2)",'y'),'chamas':("","addEfeito(y,'Queimadura','d',3,1)",'y')},
'magogelido':{'fim':("A.mag()","A.marca('magogelido',F?5:2)",'y')},
'magodatormenta':{'ja':("","A.cai()",'')},
'magoconstrutor':{'esc':("x.esc=5","z.esc=5",'')},
'magobardo':{'tocou':("","A.mag()",'')},
'magohemomante':{'pagou':("A.mag()","A.mag({custo:5})",'')},
'magoilusionista':{'metade':("","y.sp.v=30",'y'),'cheia':("y.sp.v=59","y.sp.v=60",'y'),'zero':("","y.sp.v=0",'y')},
'magoimperial':{'turno':("A.mag()","A.mag()",''),'pagou':("A.mag()","A.mag({custo:5},undefined,{impExtra:1})",'')},
'magodruida':{'veneno':("","addEfeito(y,'Envenenamento I','d',2,1)",'y')},
'mordidaradioativa':{'combo':("A.turno()","executarAtaque({de:x.id,alvo:y.id,acao:'basico',ok:true,dano:'5'})",'')},
'ciborgue':{'vazio':("A.poe('ciborgue','missil',2)","A.poe('ciborgue','missil',0)",'')},
'herancacosmica':{'ja':("","A.mag()",'')},
'visitante':{'vazio':("A.poe('visitante','dobra',1)","A.poe('visitante','dobra',0)",'')},
'parasita':{'simb':("","mecExec(x,{k:'forma'})",''),'base':("mecExec(x,{k:'forma'})","M.rodada++;mecExec(x,{k:'forma'})",'')},
'mercenario':{'semhab':("A.mag()","delete x.ori41",'')},
'assassino':{'turno':("","y.hp.v=5;hit()",''),'seg':("",None,'')},
'detetive':{'ativo':("","execPas2(x,'perito')",'')},
'armaduratecnologica':{'dentro':("A.poe2()","execPas2(x,'armadura')",''),'fora':("","execPas2(x,'armadura')",'')},
'motoqueira':{'moto':("x.hp.v=5","x.hp.v=60",''),'ape':("","x.hp.v=5",'')},
'cacador':{'presa':("x.presa=w.id","x.presa=y.id",'y'),'outro':("x.presa=y.id","x.presa=w.id",'y')},
'desperto':{'carregado':("","x.despCarga=5",'')},
'magnata':{'vazio':("A.poe('magnata','fundo',2)","A.poe('magnata','fundo',0)",'')},
'devoto':{'julg':("","x.julgAte=M.rodada+2",'')},
'receptaculo':{'on':("","A.poe('receptaculo','energ',1)",''),'off':("A.poe('receptaculo','energ',1)","A.poe('receptaculo','energ',0)",'')},
'condenado':{'retornou':("","A.bate(230)",'')},
'bruxa':{'turno':("","execPas2(x,'pacto')",''),'selou':("execPas2(x,'pacto')","A.mag({custo:2})",'')},
}
# recurso: como deixar com N
RS={
'magodatormenta.lam':"__origem41mesa.m41(x).lamR=M.rodada;__origem41mesa.m41(x).lamN=N",'magobardo.mel':"__origem41mesa.m41(x).mel=[1,2,3,4,5].slice(0,N)",'magoinvocador.inv':"x.invs=[];for(let i=0;i<N;i++)invocar(x,'Lobo',10,{danoInv:'5'})",
'magoimperial.pago':"__origem41mesa.m41(x).pago=N",'magoselvagem.gasto':"__origem41mesa.m41(x).gasto=N",'magoilusionista.deb':"y.ef=[];for(let i=0;i<N;i++)y.ef.push({id:'d'+i,nome:'Debuff '+i,g:'d',dur:3,st:0})",'armabiologica.extra':"x.hp.v=x.hp.m+N",'herancacosmica.sinal':"__origem41mesa.m41(x).sinal=N",
'parasita.rod':"M.rodada=5;x.ac=x.ac||{};x.ac[contadores(x).find(c=>c.n==='Forma Simbiótica').key]=N?1:0;__origem41mesa.m41(x).simbDe=M.rodada-N+1",'mercenario.golpe':"__origem41mesa.m41(x).golpe=N",'cavaleirosdeesmeralda.lam':"__origem41mesa.m41(x).golpe=N",'assassino.morto':"__origem41mesa.m41(x).morto=N",'detetive.ponto':"__origem41mesa.m41(x).ponto=N",
'armaduratecnologica.abs':"__origem41mesa.m41(x).abs=N",'motoqueira.dots':"y.ef=[];for(let i=0;i<N;i++)y.ef.push({id:'q'+i,nome:'Queimadura',g:'d',dur:3,st:1})",'desperto.carga':"x.despCarga=N",'astro.show':"__origem41mesa.m41(x).show=N",'devoto.fav':"__origem41mesa.m41(x).fav=N",'receptaculo.desc':"__origem41mesa.m41(x).desc=N",
'condenado.perdido':"x.m23=Object.assign(x.m23||{},{hpPerdido:N})",'bruxa.pago':"__origem41mesa.m41(x).pacto=N",'semideus.mom':"x.mom={v:N,m:Math.max(2,N)}",
}
def poe(id,k,r,n):
    if r.get('alvo'): return "A.marca('%s',%d)"%(id,n)
    if id=='magodruida': return "x.invs=[];invocarVinhas(x,%d)"%n
    if r.get('ct'): return "A.poe('%s','%s',%d)"%(id,k,n)
    return "{const N=%d;%s}"%(n,RS[id+'.'+k])
t0=total
for o in cat:
    id=o['id']
    if SO and id not in SO: continue
    for k,l,op in o['c']:
        a,bb,al=CO[id][k]
        if bb is None: continue
        for f in variantes(op):
            r=roda(id,f,"const n=A.pas(%s);%s;const f=A.cond(%s);%s;const v=A.cond(%s);return [n,f,v]"%(json.dumps('Sempre ativa ('+l+'): +7 de dano.'),a,al or 'null',bb,al or 'null'))
            ok('condição %s.%s%s'%(id,k,' (frag)' if f else ''),r==['',False,True],r)
    for k,r0 in o['res']:
        if r0.get('bin'): continue
        for n in ([x[0] for x in r0.get('st',[])] or [2]):
            for f in variantes(r0):
                nome=(('contra alvo com ' if r0.get('alvo') else 'com ')+str(n)+' ou mais '+(('de '+r0['s']) if r0.get('m') else r0['pl']))
                al='y' if r0.get('alvo') or id=='magoilusionista' else 'null'
                r=roda(id,f,"const n=A.pas(%s);%s;const f=A.cond(%s);%s;const v=A.cond(%s);return [n,f,v]"%(json.dumps('Sempre ativa ('+nome+'): +7 de dano.'),poe(id,k,r0,n-1),al,poe(id,k,r0,n),al))
                ok('condição %s.%s:%d%s'%(id,k,n,' (frag)' if f else ''),r==['',False,True],r)
print('condições',total-t0,'falhas',len(falhas))
# ---------- custo: paga, e sem recurso não liga ----------
t0=total
def usa(id): return "x.esc=0;M.log=[];A.mag({tipo:'Buff',custo:0},[{id:x.id,ok:true}])" # uma habilidade neutra liga "Ao usar uma habilidade"
for o in cat:
    id=o['id']
    if SO and id not in SO: continue
    for k,r0 in o['res']:
        if not r0.get('cu'): continue
        n=1 if r0.get('bin') else r0['cu'][0]
        for f in variantes(r0):
            frase=ev("return ORI41.custoTxt('%s','%s',%d,0)"%(id,k,n))
            txt='Ao usar uma habilidade: ganha 7 de escudo. '+frase
            r=roda(id,f,"const n=A.pas(%s);%s;const t0=A.tem('%s','%s');%s;const t1=A.tem('%s','%s'),e1=x.esc,l1=A.log().slice().reverse();%s;%s;return [n,t0,t1,e1,x.esc,l1,A.log().slice().reverse()]"%(json.dumps(txt),poe(id,k,r0,n+ (0 if r0.get('bin') else 1)),id,k,usa(id),id,k,poe(id,k,r0,0 if r0.get('bin') else n-1),usa(id)))
            gera_=r[2]-(r[1]-n) # a própria habilidade pode render o recurso de volta
            if id=='magoimperial': continue # cada habilidade já dá uma Marca (conferido à parte)
            ok('custo %s.%s%s'%(id,k,' (frag)' if f else ''),r[0]=='' and r[3]==7 and any('Passiva Teste' in t and ('gasta' in t or 'sacrifica' in t) for t in r[5]) and (r[4]==0 or gera_>0),r)
            # botão Ativar
            frase=ev("return ORI41.custoTxt('%s','%s',%d,1)"%(id,k,n))
            txt='Ao usar uma habilidade: ganha 7 de escudo. '+frase
            r=roda(id,f,"const n=A.pas(%s);%s;x.esc=0;const k=pasChave(pasTodas(x)[0]);pasAtivar(x,k);const e1=x.esc;%s;x.esc=0;M.log=[];pasAtivar(x,k);return [n,e1,x.esc,A.log()]"%(json.dumps(txt),poe(id,k,r0,n),poe(id,k,r0,n-1)))
            ok('botão %s.%s%s'%(id,k,' (frag)' if f else ''),r[0]=='' and r[1]==7 and r[2]==0 and any('não liga' in t for t in r[3]),r)
print('custos',total-t0,'falhas',len(falhas))
# ---------- ganho ----------
t0=total
for o in cat:
    id=o['id']
    if SO and id not in SO: continue
    for k,r0 in o['res']:
        if not r0.get('ga'): continue
        v=r0['ga']['v']
        for f in variantes(r0):
            frase=ev("return V23.fxTxt('or_%s_%s',%d)"%(id,k,v))
            r=roda(id,f,"const n=A.pas(%s);A.turno();M.vez=2;const t0=A.tem('%s','%s');M.log=[];pasEv(x,'atingido',y);return [n,t0,A.tem('%s','%s'),A.log().slice().reverse(),JSON.stringify(x.ac)]"%(json.dumps('Ao ser atingido: '+frase+'.'),id,k,id,k))
            bom=r[2]-r[1]==v or (id=='visitante' and 'Ações de aliados' in r[4]) or (id=='magoalquimista' and r[2]-r[1]==v)
            ok('ganho %s.%s%s'%(id,k,' (frag)' if f else ''),r[0]=='' and bom and (any('Passiva Teste' in t for t in r[3]) or (id in('magodruida','devoto') and r[2]-r[1]==v)),r)
print('ganhos',total-t0,'falhas',len(falhas))
# ---------- escala ----------
t0=total
CAMPO={'dano':"pasDano(x)",'acerto':"pasSoma(x,'acerto')",'esquiva':"pasSoma(x,'desvio')",'red':"pasRed(x)",'cura':"pasCuraF(x)"}
for o in cat:
    id=o['id']
    if SO and id not in SO: continue
    for k,r0 in o['res']:
        if not r0.get('es'): continue
        c=r0['es'];n=c*2
        for f in variantes(r0):
            for t in ['dano','acerto','esquiva','red','cura']:
                frase=ev("return V23.fxTxt('oe_%s_%s',1,{t:'%s',v:1,c:%d,m:%d})"%(id,k,t,c,4 if t in('acerto','esquiva') else 5))
                r=roda(id,f,"const n=A.pas(%s);_PASALVO=y;try{%s;const a=%s;%s;const b=%s;%s;const d=%s;return [n,a,b,d]}finally{_PASALVO=null}"%(json.dumps('Sempre ativa: '+frase+'.'),poe(id,k,r0,0),CAMPO[t],poe(id,k,r0,n),CAMPO[t],poe(id,k,r0,min(c*9,15) if id in('devoto',) else c*9 if k!='rod' else 9),CAMPO[t]))
                topo=4 if t in('acerto','esquiva') else 5
                ok('escala %s.%s %s%s'%(id,k,t,' (frag)' if f else ''),r[0]=='' and r[1]==0 and r[2]==2 and (r[3]==topo or (k in('mel','adapt','carga','mom','energ') or id in('astro','supersoldado','devoto','mutante','portadordereliquia'))),r)
            frase=ev("return V23.fxTxt('oe_%s_%s',2,{t:'dano',v:2,c:%d,n:%d})"%(id,k,c,c)) # conta só o primeiro degrau
            r=roda(id,f,"const n=A.pas(%s);_PASALVO=y;try{%s;const a=pasDano(x);%s;const b=pasDano(x);return [n,a,b]}finally{_PASALVO=null}"%(json.dumps('Sempre ativa: '+frase+'.'),poe(id,k,r0,0),poe(id,k,r0,n)))
            ok('escala com limite em acúmulos %s.%s%s'%(id,k,' (frag)' if f else ''),'contando até %d'%c in frase and r==['',0,2],[frase,r])
            for t,js in [('en',"x.en.v"),('hp',"x.hp.v"),('sp',"x.sp.v"),('esc',"x.esc"),('alvo',"-y.hp.v")]:
                frase=ev("return V23.fxTxt('oe_%s_%s',1,{t:'%s',v:1,c:%d,m:5})"%(id,k,t,c))
                r=roda(id,f,"const n=A.pas(%s);x.hp.v=60;%s;const a=%s;M.log=[];pasEv(x,'atingido',y);return [n,%s-a,A.log()]"%(json.dumps('Ao ser atingido: '+frase+'.'),poe(id,k,r0,n),js,js))
                if id=='armabiologica' or (id in('mercenario','parasita') and t=='en') or (id=='armaduratecnologica' and t=='en'): bom=True
                else: bom=r[1]==2
                ok('escala ao ligar %s.%s %s%s'%(id,k,t,' (frag)' if f else ''),r[0]=='' and bom,r)
print('escalas',total-t0,'falhas',len(falhas))
# ---------- melhorias: roda a mesma cena sem e com a passiva, com dados fixos, e confere a diferença ----------
t0=total
ev(r"""
rolar=e=>{const s=String(e??'0').replace(/\s/g,'').replace(/(\d*)d(\d+)/gi,(_,n,m)=>(+(n||1))*Math.ceil(m/2));let t=0;(s.match(/[+-]?[\d.]+/g)||[]).forEach(k=>t+=+k);return {t:Math.round(t),d:[]}};
T41.med=()=>{const c=q=>({hp:q.hp.v,en:q.en.v,sp:q.sp.v,esc:q.esc||0});const o={};for(const [k,q] of [['x',x],['y',y],['z',z],['w',w]])for(const [a,b] of Object.entries(c(q)))o[k+'.'+a]=b;
 const e=(q,re,f)=>{const v=(q.ef||[]).find(v=>re.test(v.nome));return v?+(v[f]||0):0};
 o['y.queima']=e(y,/^Queimadura/,'dur');o['y.veneno']=e(y,/^Envenenamento/,'st');o['w.frio']=e(w,/^Friagem/,'st');o['y.deb']=e(y,/^Enfraq/,'dur');o['z.buff']=e(z,/^Aumento de dano/,'dur');o['z.insp']=e(z,/^Ritmo de Insp/,'ac');o['x.perito']=e(x,/^Perito/,'dmg');o['x.peritoD']=e(x,/^Perito/,'dur');o['x.peritoA']=e(x,/^Perito/,'ac');o['z.sobre']=e(z,/^Sobrecarga/,'dmg');o['z.debs']=(z.ef||[]).filter(v=>v.g==='d').length;
 const i=(x.invs||[])[0];o['i.hp']=i?i.hp.m:0;o['i.esc']=i?i.esc||0:0;o['y.marca']=Object.entries(x.marcas||{}).filter(([k])=>k.startsWith(y.id)).reduce((s,[,v])=>s+v,0);
 o.ct=Object.entries(x.ac||{}).reduce((s,[,v])=>s+(+v||0),0);o.cd=(x.cdw||[]).reduce((s,c)=>s+c.r,0);o.extra=window.EXTRA||0;return o};
""")
SIMB="mecExec(x,{k:'forma'});"
ME={
'magoigneo':{'dano':("I(F?6:3)",{'y.hp':-10}),'en':("I(F?6:3)",{'x.en':5}),'area':("I(F?6:3)",{'w.hp':-10}),'dura':("I(F?6:3)",{'y.queima':1}),'sobra':("I(F?6:3)",{'y.marca':1}),'primeira':("I(F?5:2)",'y.hp')},
'magogelido':{'dano':("I(F?6:3)",{'y.hp':-8}),'en':("I(F?6:3)",{'x.en':4}),'area':("I(F?6:3)",{'w.hp':-10}),'frio':("I(F?6:3)",{'w.frio':1}),'sobra':("I(F?6:3)",{'y.marca':1}),'primeira':("I(F?5:2)",'y.hp')},
'magodatormenta':{'dano':("A.cai()",{'y.hp':-4}),'en':("A.cai()",{'x.en':2}),'dupla':("A.cai()",{'w.hp':-5}),'cura':("x.hp.v=50;A.cai()",{'x.hp':4}),'primeira':("A.cai();A.cai()",{'y.hp':-8})},
'magoconstrutor':{'golpe':("A.poe('magoconstrutor','rocha',12);A.mag()",{'y.hp':-6}),'guarda':("A.poe('magoconstrutor','rocha',12);A.mag()",{'ct':4}),'escudo':("A.cura([z],5,'esc')",{'z.esc':4}),'en':("z.esc=20;fimRodada()",{'x.en':3}),'mais':("A.cura([z],5,'esc')",{'ct':3}),'comeca':("pasIniCombate()",{'ct':5})},
'magoalquimista':{'forte':("A.poe('magoalquimista','pocao',1);mecExec(x,{k:'pocao',tipo:'curativa',alvo:z.id})",{'z.hp':4}),'veneno':("A.poe('magoalquimista','pocao',1);mecExec(x,{k:'pocao',tipo:'venenosa',alvo:y.id})",{'y.hp':-8}),'dono':("x.hp.v=50;A.poe('magoalquimista','pocao',1);mecExec(x,{k:'pocao',tipo:'curativa',alvo:z.id})",{'x.hp':4}),'escudo':("A.poe('magoalquimista','pocao',1);mecExec(x,{k:'pocao',tipo:'curativa',alvo:z.id})",{'z.esc':5}),'comeca':("pasIniCombate()",{'ct':1})},
'magobardo':{'guerra':("x.melodia='guerra';A.mag()",{'y.hp':-5}),'vital':("x.melodia='vital';A.mag()",{'z.hp':5}),'seren':("x.melodia='serenidade';A.mag()",{'z.sp':4}),'insp':("x.melodia='inspiracao';A.mag()",{'z.insp':1}),'solene':("x.melodia='solene';A.mag()",{'z.en':3}),'en':("inicioDaVez(z)",{'x.en':1})},
'magohemomante':{'pago':("A.mag({custo:5})",{'y.hp':-4}),'rajada':("A.poe('magohemomante','sangue',12);rajada(x)",{'y.hp':-4,'w.hp':-4}),'dreno':("x.hp.v=50;A.poe('magohemomante','sangue',12);rajada(x)",{'x.hp':8}),'sobra':("A.poe('magohemomante','sangue',12);rajada(x)",{'ct':5}),'conv':("x.hp.v=50;converter(x,'hemo',5);converter(x,'hemo',5)",{'x.hp':5})},
'magoinvocador':{'dano':("agirInv(invocar(x,'Lobo',10,{danoInv:'5'}),x,true)",{'w.hp':-3}),'cura':("agirInv(invocar(x,'Fada',10,{curaInv:'5'}),x,true)",{'z.hp':3}),'hp':("invocar(x,'Lobo',10,{danoInv:'5'})",{'i.hp':8}),'esc':("invocar(x,'Lobo',10,{danoInv:'5'})",{'i.esc':6}),'elo':("invocar(x,'Lobo',10,{danoInv:'5'});invocar(x,'Lobo',10,{danoInv:'5'});hit()",{'y.hp':-2}),'en':("invocar(x,'Lobo',10,{danoInv:'5'});invocar(x,'Lobo',10,{danoInv:'5'});inicioDaVez(x)",{'x.en':2})},
'magoilusionista':{'dano':("A.mag()",{'y.sp':-4}),'cura':("A.mag({tipo:'Cura',d:0,c:5},[{id:z.id,ok:true}])",{'z.sp':4}),'veu':("fimRodada()",{'z.sp':2,'x.sp':2}),'dura':("A.deb()",{'y.deb':1}),'espelho':("UI.atk={de:y.id,alvo:x.id};usarReacaoDef('Ilusão',x.id,-1);UI.atk=null",{'y.sp':-8}),'barato':("A.deb(y,{custo:20})",{'x.en':3}),'buffs':("x.habs[0]={nome:'Bênção',tipo:'Buff',custo:0,qa:1};executarHab0({de:x.id,i:0,alvos:[{id:z.id,ok:true}],efs:[{nome:'Aumento de dano I',g:'b',dur:2,st:0}]})",{'z.buff':2})},
'magoimperial':{'golpe':("if(F)A.mag({custo:5},undefined,{impExtra:1});else{A.mag();A.mag();A.mag()}",{'y.hp':-8}),'area':("if(F)A.mag({custo:5},undefined,{impExtra:1});else{A.mag();A.mag();A.mag()}",{'w.hp':-10}),'volta':("A.mag({custo:5},undefined,{impExtra:1})",{'x.en':4}),'comeca':("pasIniCombate()",{'ct':1})},
'magoselvagem':{'efeito':("A.mag();hit()",{'y.hp':-8}),'multi':("A.mag({},[{id:y.id,ok:true},{id:w.id,ok:true}])",{'y.hp':-6,'w.hp':-6}),'basico':("hit()",{'y.hp':-5}),'primeira':("A.mag();A.mag()",{'y.hp':-12}),'casca':("A.mag()",{'x.esc':4})},
'magodruida':{'dano':("invocarVinhas(x,1);agirInv(vinhasDe(x)[0],x,true)",{'w.hp':-2}),'hp':("invocarVinhas(x,1)",{'i.hp':5}),'veneno':("hit()",{'y.veneno':1}),'cura':("A.cura([z])",{'z.hp':4}),'bote':("invocarVinhas(x,2)",{'w.hp':-6})},
'mutante':{'ponto':("A.poe('mutante','adapt',3);A.mag()",{'y.hp':-3}),'teto':("A.poe('mutante','adapt',6);A.mag();A.mag();A.mag()",{'ct':2}),'comeca':("pasIniCombate()",{'ct':1}),'corpo':("A.mag()",{'y.hp':-4}),'casca':("A.poe('mutante','adapt',3);execPas2(x,'adapt');A.mag({custo:5})",{'x.esc':6})},
'mordidaradioativa':{'dano':(S['mordidaradioativa']['tres'],{'y.hp':-6}),'en':(S['mordidaradioativa']['tres'],{'x.en':4}),'escudo':(S['mordidaradioativa']['tres'],{'x.esc':4}),'raspa':(S['mordidaradioativa']['fim'],{'y.hp':-6}),'abre':(S['mordidaradioativa']['tres'],{'y.hp':-5})},
'armabiologica':{'efeito':("hit()",{'y.hp':-4}),'cura':("x.hp.v=50;aplicarCura(x,10,'hp');A.cura([x],10)",{'x.hp':6}),'conv':("x.hp.v=50;converter(x,'bio',5);converter(x,'bio',5)",{'x.hp':5}),'rejeita':(S['armabiologica']['imune'],{'y.hp':-6}),'golpe':("x.hp.v=110;hit()",{'y.hp':-5})},
'ciborgue':{'cada':("A.poe('ciborgue','missil',3);A.mag()",{'y.hp':-3}),'salva':("A.poe('ciborgue','missil',3);A.mag()",{'y.hp':-5}),'guarda':("A.poe('ciborgue','missil',4);x.missR=null;commit();M.rodada+=2;commit()",{'ct':3}),'efeito':("hit()",{'y.hp':-4}),'comeca':("pasIniCombate()",{'ct':2})},
'herancacosmica':{'forte':("x.hp.v=50;A.mag()",{'x.hp':4}),'aliado':("A.mag();A.mag()",{'z.hp':5}),'escudo':("A.mag();A.mag()",{'x.esc':5}),'en':("A.mag();A.mag()",{'x.en':3}),'golpe':("A.mag();A.mag()",{'y.hp':-5})},
'mutanteespacial':{'golpe':(S['mutanteespacial']['descarga'],{'y.hp':-4}),'en':("A.poe('mutanteespacial','rad',5);inicioDaVez(x)",{'x.en':3}),'dano':("A.poe('mutanteespacial','rad',1);hit()",{'y.hp':-4}),'comeca':("pasIniCombate()",{'ct':2})},
'visitante':{'en':("inicioDaVez(x)",{'x.en':3}),'cura':("x.hp.v=50;"+S['visitante']['gasta'],'visc'),'escudo':(S['visitante']['gasta'],'vise'),'golpe':(S['visitante']['gasta'],{'y.hp':-8}),'comeca':("pasIniCombate()",{'ct':1}),'dobrac':("A.poe('visitante','dobra',1);gastarDobra(x,'dobro',x.id);z.hp.v=50;A.cura([z],10);A.cura([z],10)",{'z.hp':10}),'dobrae':("A.poe('visitante','dobra',1);gastarDobra(x,'dobro',x.id);A.cura([z],10,'esc');A.cura([z],10,'esc')",{'z.esc':10})},
'supersoldado':{'escudo':(S['supersoldado']['forma'],{'x.esc':3}),'teto':("hit();hit();hit();hit();hit()",{'ct':1}),'dano':("A.mag()",{'y.hp':-4}),'sobra':("A.poe('supersoldado','carga',3);hit()",{'y.hp':-5}),'comeca':("pasIniCombate()",{'ct':1})},
'parasita':{'efeito':(SIMB+"hit()",{'y.hp':-4}),'casca':(SIMB+"A.bate(10)",{'x.hp':3}),'dreno':(SIMB+"x.hp.v=50;hit()",{'x.hp':3}),'base':("autoContadores(z)",{'x.en':2}),'troca':(SIMB,{'x.esc':8})},
'mercenario':{'efeito':("hit()",{'y.hp':-4}),'primeiro':("hit();hit()",{'y.hp':-12}),'mira':("hit({crit:true});hit()",{'y.hp':-12}),'ferida':("hit();hit()",{'y.hp':-5}),'sangue':("x.hp.v=50;hit()",{'x.hp':3})},
'assassino':{'unico':("A.mag()",{'y.hp':-4}),'segundo':("hit();hit()",{'y.hp':-5}),'turno':("w.hp.v=5;hit({alvo:w.id});hit()",{'y.hp':-10}),'fraco':("y.hp.v=200;hit()",{'y.hp':-6}),'sombra':("w.hp.v=5;hit({alvo:w.id})",{'x.esc':8})},
'detetive':{'dano':("execPas2(x,'perito');hit()",{'y.hp':-2}),'dura':("execPas2(x,'perito')",{'x.peritoD':1}),'acerto':("execPas2(x,'perito')",{'x.peritoA':1}),'basico':("hit()",{'y.hp':-5}),'escudo':("execPas2(x,'perito')",{'x.esc':5,'z.esc':5})},
'armaduratecnologica':{'casca':("A.bate(10)",{'x.en':3}),'hab':("A.mag()",{'y.hp':-4}),'recarga':("A.poe2();x.arma={d:5,regen:5};M.vez=ordemAtual().length-1;proximoTurno()",{'x.en':5}),'boom':("x.armQuebrada=true;execPas2(x,'boom')",{'y.hp':-20,'w.hp':-20}),'placas':("A.poe2();execPas2(x,'armadura');execPas2(x,'armadura');execPas2(x,'armadura')",{'x.esc':8}),'devolve':("A.bate(10)",{'y.hp':-3})},
'motoqueira':{'dot':("addEfeito(y,'Queimadura','d',3,1);forcarDots(y,'')",{'y.hp':-3}),'cura':("A.mag({tipo:'Cura',d:0,c:5},[{id:z.id,ok:true}])",{'z.hp':4}),'forca':("addEfeito(y,'Queimadura','d',3,1);hit()",{'y.hp':-5}),'barato':("A.mag({tipo:'DOT',d:5,u:2,custo:20})",{'x.en':3}),'queda':("x.hp.v=25;commit();A.bate(18)",{'x.esc':12}),'curas':("z.hp.v=50;addEfeito(z,'Regeneração de vida I','b',3,0);addEfeito(y,'Queimadura','d',3,1);hit()",{'z.hp':5})},
'engenheiro':{'devolve':("A.poe('engenheiro','sucata',5);usarTalento(x,A.tal(/^torre/),y)",{'ct':1}),'efeito':("hit()",{'y.hp':-4}),'hp':("A.poe('engenheiro','sucata',5);usarTalento(x,A.tal(/^torre/),y)",{'i.hp':8}),'dano':("A.poe('engenheiro','sucata',5);usarTalento(x,A.tal(/^torre/),y);usarTalento(x,A.tal(/^bomba/),y)",{'y.hp':-3,'w.hp':-3}),'comeca':("pasIniCombate()",{'ct':2}),'escudo':("A.poe('engenheiro','sucata',5);usarTalento(x,A.tal(/^torre/),y)",{'x.esc':5})},
'cacador':{'cresce':("x.presa=y.id;r17Hunter(y)",{'ct':1}),'matilha':("x.presa=y.id;A.zbate()",{'y.hp':-3}),'bote':("x.presa=y.id;hit({reac:1});hit()",{'y.hp':-5}),'sangue':("x.presa=y.id;y.hp.v=200;hit()",{'y.hp':-6}),'troca':("x.presa=y.id;y.hp.v=5;A.zbate()",{'x.esc':8})},
'desperto':{'carga':("hit({gasto:{en:7}})",{'y.hp':-5}),'regen':("A.mag({custo:4})",{'x.en':3}),'corpo':("hit()",{'y.hp':-4}),'sobra':("hit({gasto:{en:7}})",{'x.en':4}),'combo':("A.mag();hit();hit()",{'y.hp':-6}),'agir':("A.turno();registrar(x,{cat:'principal'},{op:'ataque'})",{'x.en':2})},
'magnata':{'rende':("contadoresRodada()",{'ct':1}),'troco':("A.poe('magnata','fundo',9);usarTalento(x,A.tal(/^contratacao/),z)",{'ct':1}),'comeca':("pasIniCombate();valCt(x,A.ct('magnata','fundo'))",{'ct':2}),'minion':("A.poe('magnata','fundo',9);usarTalento(x,A.tal(/^contratacao/),z)",{'w.hp':-3}),'hp':("A.poe('magnata','fundo',9);usarTalento(x,A.tal(/^contratacao/),z)",{'i.hp':8})},
'astro':{'trilha':(S['astro']['trilha'],{'z.hp':3}),'guarda':("A.poe('astro','fa',5);"+S['astro']['trilha'],{'ct':2}),'comeca':("pasIniCombate()",{'ct':3}),'critico':("hit({crit:true})",{'ct':3}),'palco':(S['astro']['trilha']+";registrar(F?z:x,{cat:'principal'},{op:'ataque'})",{'x.esc':4})},
'devoto':{'talento':("devGanha(x,2,'talento','X')",{'ct':1}),'favor':(S['devoto']['favor'],{'z.hp':3}),'comeca':("pasIniCombate()",{'ct':3}),'graca':(S['devoto']['julg'],{'z.hp':8}),'manto':(S['devoto']['favor']+";registrar(x,{cat:'principal'},{op:'ataque'})",{'x.esc':4})},
'receptaculo':{'dano':("A.poe('receptaculo','energ',1);hit()",{'y.hp':-5}),'cura':("A.poe('receptaculo','energ',1);A.cura([z])",{'z.hp':4}),'calma':("A.poe('receptaculo','energ',1);hit()",{'x.sp':3}),'pele':("A.poe('receptaculo','energ',1);hit()",{'x.esc':5}),'comeca':("pasIniCombate()",{'ct':1})},
'cavaleirosdeesmeralda':{'arma':("hit()",{'y.hp':-4}),'sangue':("x.hp.v=50;hit()",{'x.hp':3}),'cura':("A.cura([z])",{'z.hp':4}),'en':("A.cura([z])",{'x.en':2}),'limpa':("addEfeito(z,'Enfraquecimento I','d',3,0);addEfeito(z,'Medo','d',3,0);A.cura([z])",{'z.debs':-1}),'reduz':("x.cdw=[{id:'a',nome:'Outro',max:9,r:9}];for(let i=0;i<6;i++)usarTalento(x,{nome:'Teste de talento',base:'Teste',orig:'x',d:'',tipo:'ativo'})",{'cd':-1})},
'andarilho':{'efeito':("hit()",{'y.hp':-4}),'golpe':("hit({gasto:{hp:6}})",{'y.hp':-6}),'volta':("hit({gasto:{hp:6}})",{'x.hp':4}),'fundo':("A.bate()",{'ct':1}),'comeca':("pasIniCombate()",{'ct':2}),'casca':("A.bate()",{'x.esc':3})},
'portadordereliquia':{'onda':(S['portadordereliquia']['onda'],{'z.en':2,'x.en':2}),'carga':(S['portadordereliquia']['sobrecarga'],{'z.sobre':8}),'guarda':(S['portadordereliquia']['sobrecarga'],{'ct':2}),'comeca':("pasIniCombate()",{'ct':2}),'escudo':(S['portadordereliquia']['onda'],{'z.esc':3,'x.esc':3}),'calma':(S['portadordereliquia']['onda'],{'z.sp':2,'x.sp':2})},
'ocultista':{'troca':(S['ocultista']['quebra'],{'x.en':2}),'efeito':("A.mag()",{'y.hp':-4}),'rodada':("inicioDaRodada()",{'x.en':3}),'comeca':("pasIniCombate()",{'ct':3}),'basico':("hit()",{'ct':1})},
'condenado':{'ataque':("hit()",{'y.hp':-4}),'rodada':("x.hp.v=40;passivasFimRodada()",{'x.hp':3,'x.en':3}),'rancor':(S['condenado']['retorna'],{'y.hp':-15}),'folego':(S['condenado']['retorna'],{'x.hp':10}),'recusa':(S['condenado']['recusa'],{'x.en':4}),'auto':(S['condenado']['autocura'],{'x.hp':5})},
'bruxa':{'golpe':(S['bruxa']['sela'],{'y.hp':-8}),'efeito':("A.mag()",{'y.hp':-4}),'calma':("fimDaRodadaPas()",{'x.sp':1}),'cura':("x.hp.v=50;"+S['bruxa']['sela'],{'x.hp':6}),'escudo':(S['bruxa']['sela'],{'x.esc':6})},
'semideus':{'hab':("A.mag()",{'y.hp':-4}),'arma':("hit()",{'y.hp':-4}),'cheio':("hit()",{'y.hp':-5}),'gasto':("commit();x.mom.v=1;commit();hit();hit()",{'y.hp':-8}),'sangue':("x.hp.v=50;x.mom.v=0;commit();inicioDaRodada()",{'x.hp':5}),'aura':("x.hp.v=50;fimRodada()",{'x.hp':4})},
}
ZERA={'x.esc'} # o escudo cai pela metade na virada: cenas que passam a rodada não medem escudo
def dif(id,f,frase,js,tit='Sempre ativa: ',opc=None):
    base="const A=T41,F=%d,I=n=>{for(let i=0;i<n;i++)A.mag()};window.EXTRA=0;A.novo('%s',F,%s);"%(1 if f else 0,id,json.dumps(opc or OPC.get(id,{}),ensure_ascii=False))
    a=ev(base+js+";return A.med()")
    r=ev(base+"const n=A.pas(%s);%s;return [n,A.med(),A.log().slice(0,16).reverse()]"%(json.dumps(tit+frase+'.'),js))
    return r[0],{k:r[1][k]-a[k] for k in a if r[1][k]!=a[k]},r[2]
for o in cat:
    id=o['id']
    if SO and id not in SO: continue
    for k,fr,ref,op in o['m']:
        js,q=ME[id][k]
        for f in variantes(op):
            nao,d,lg=dif(id,f,fr,js)
            esp=q
            if q=='visc': esp={'x.hp' if f else 'z.hp':8}
            if q=='vise': esp={'x.esc' if f else 'z.esc':8}
            if id=='herancacosmica' and k=='forte' and not f: esp={'x.hp':4,'x.en':4}
            bom=(esp in d) if isinstance(esp,str) else all(d.get(a)==v for a,v in esp.items())
            ok('melhoria %s.%s%s'%(id,k,' (frag)' if f else ''),nao=='' and bom,[nao,fr,'esperado',esp,'veio',d,lg])
print('melhorias',total-t0,'falhas',len(falhas))
# ---------- variações: classe do Sinal Cósmico e do minion, trilha do Astro, celestial do Devoto, poções e mísseis ----------
t0=total
ACAO="A.turno();registrar(x,{cat:'principal'},{op:'ataque'})"
CEL=lambda n:{'nome':'Devoto - '+n}
V=[ # origem, melhoria, variação, cena, esperado, fragmentada?, opções
('herancacosmica','forte','Curandeiro',"A.mag({tipo:'Cura',d:0,c:5},[{id:z.id,ok:true}]);A.mag({tipo:'Cura',d:0,c:5},[{id:z.id,ok:true}])",{'z.hp':4},[0,1],{'classe':'Curandeiro'}),
('herancacosmica','forte','Estrategista',"A.zbate()",{'y.hp':-4},[0,1],{'classe':'Estrategista'}),
('herancacosmica','forte','Defensor',"A.bate()",{'x.en':4},[0,1],{'classe':'Defensor'}),
('herancacosmica','forte','Vanguarda',"x.hp.v=50;"+ACAO,{'x.hp':4},[0],{'classe':'Vanguarda'}),
('herancacosmica','forte','Vanguarda ataque extra',"A.mag({tipo:'Ataque extra'})",{'y.hp':-4},[0,1],{'classe':'Vanguarda'}),
('magnata','minion','Curandeiro',"A.poe('magnata','fundo',9);usarTalento(x,A.tal(/^contratacao/),z)",{'z.hp':3},[0,1],{'classe':'Curandeiro','tal':['Contratação']}),
('magnata','minion','Defensor',"A.poe('magnata','fundo',9);usarTalento(x,A.tal(/^contratacao/),z)",{'z.esc':3},[0,1],{'classe':'Defensor','tal':['Contratação']}),
('magnata','minion','Estrategista',"A.poe('magnata','fundo',9);usarTalento(x,A.tal(/^contratacao/),z);executarAtaque({de:z.id,alvo:y.id,acao:'basico',ok:true,dano:'10',nat:12})",{'y.hp':-3},[0,1],{'classe':'Estrategista','tal':['Contratação']}),
('magnata','minion','Vanguarda',"A.poe('magnata','fundo',9);usarTalento(x,A.tal(/^contratacao/),z)",{'x.esc':3},[0,1],{'classe':'Vanguarda','tal':['Contratação']}),
('astro','trilha','idol',"x.trilha='idol';A.turno();registrar(F?z:x,{cat:'principal'},{op:'ataque'})",{'z.en':3},[0,1],{}),
('astro','trilha','rock',"x.trilha='rock';A.turno();registrar(z,{cat:'principal'},{op:'ataque'})",{'w.hp':-3},[0,1],{}),
('astro','trilha','dj',"x.trilha='dj';A.mag({custo:20})",{'x.en':3},[0,1],{}),
('astro','trilha','classico',"x.trilha='classico';A.zbate()",{'y.hp':-3},[0,1],{}),
('devoto','favor','Morte',"hit();const e=y.ef.find(e=>e.favMorte);window.EXTRA=e?rolar(e.dano).t:0",{'extra':3},[0,1],CEL('Morte')),
('devoto','favor','Destruição',"hit()",{'y.hp':-3},[0,1],CEL('Destruição')),
('devoto','favor','Criação',ACAO,{'x.en':3},[0,1],CEL('Criação')),
('devoto','favor','Ordem',"hit()",{'x.en':3},[0,1],CEL('Ordem')),
('devoto','favor','Caos',"A.mag()",{'y.hp':-3},[0,1],CEL('Caos')),
('devoto','favor','Espaço',"A.mag({},[{id:y.id,ok:true},{id:w.id,ok:true}])",{'y.hp':-3,'w.hp':-3},[0,1],CEL('Espaço')),
('devoto','favor','Tempo',"x.cdw=[{id:'a',nome:'Outro',max:3,r:3}];hit()",{'x.en':3},[0,1],CEL('Tempo')),
('devoto','favor','Liberdade',"x.libN=1;hit()",{'y.hp':-3},[0,1],CEL('Liberdade')),
('devoto','favor','Destino',"marcaDestino(x,y.id);hit()",{'y.hp':-3},[0,1],CEL('Destino')),
('magoalquimista','forte','doida',"A.poe('magoalquimista','pocao',1);mecExec(x,{k:'pocao',tipo:'doida',alvo:z.id})",{'z.en':4},[0],{}),
('magoalquimista','forte','eufórica',"A.poe('magoalquimista','pocao',1);mecExec(x,{k:'pocao',tipo:'euforica',alvo:z.id})",{'z.sp':4},[0],{}),
('ciborgue','cada','disparo direto',"A.poe('ciborgue','missil',3);mecExec(x,{k:'misseis',alvo:y.id})",{'y.hp':-3},[0,1],{}),
('ciborgue','salva','disparo direto',"A.poe('ciborgue','missil',3);mecExec(x,{k:'misseis',alvo:y.id})",{'y.hp':-5},[0,1],{}),
('magodatormenta','dano','aliado desvia',"A.caiZ()",{'y.hp':-4},[0],{}),
('magodatormenta','cura','aliado desvia',"A.caiZ()",{'z.hp':4},[0],{}),
('cacador','cresce','retaguarda',"x.presa=y.id;x.pos='tras';r17Hunter(y);window.EXTRA=num((z.ef.find(e=>/^Caçada/.test(e.nome))||{}).dmg)",{'extra':1},[0,1],{}),
('cacador','matilha','habilidade do aliado',"x.presa=y.id;z.habs=[{nome:'Raio',tipo:'Dano',d:10,custo:0,qa:2}];executarHab0({de:z.id,i:0,alvos:[{id:y.id,ok:true},{id:w.id,ok:true}],efs:[]})",{'y.hp':-3},[0,1],{}),
('assassino','fraco','habilidade em vários',"y.hp.v=200;A.mag({},[{id:y.id,ok:true},{id:w.id,ok:true}])",{'y.hp':-6},[0,1],{}),
('parasita','efeito','cura no aliado',SIMB+"A.cura([z])",{'z.hp':4},[0,1],{}),
('mercenario','efeito','cura com a arma',"x.arma={c:5};A.cura([z])",{'z.hp':4},[0,1],{}),
('andarilho','efeito','escudo no aliado',"A.cura([z],5,'esc')",{'z.esc':4},[0],{}),
('condenado','rancor','sem atacante',"aplicarDano(x,230,null,'hp',false)",{},[0],{}),
('motoqueira','dot','no tique do turno',"addEfeito(y,'Queimadura','d',3,1);M.vez=ordemAtual().findIndex(c=>c.id===y.id);const L0=lembretes(y);aplicarTick(L0[0].k)",{'y.hp':-3},[0,1],{}),
]
for id,k,nome,js,esp,fr,o in V:
    if SO and id not in SO: continue
    frase=next(m[1] for c in cat if c['id']==id for m in c['m'] if m[0]==k)
    for f in fr:
        nao,d,lg=dif(id,f,frase,js,opc=o)
        ok('variação %s.%s · %s%s'%(id,k,nome,' (frag)' if f else ''),nao=='' and all(d.get(a)==v for a,v in esp.items()),[nao,'esperado',esp,'veio',d,lg])
# gatilhos que dependem da classe, da trilha ou do celestial
G=[('herancacosmica','sinal',"A.mag({tipo:'Cura',d:0,c:5},[{id:z.id,ok:true}]);A.mag({tipo:'Cura',d:0,c:5},[{id:z.id,ok:true}])",{'classe':'Curandeiro'},[0,1]),('herancacosmica','sinal',"A.zbate()",{'classe':'Estrategista'},[0,1]),('herancacosmica','sinal',"A.bate()",{'classe':'Defensor'},[0,1]),('herancacosmica','sinal',ACAO,{'classe':'Vanguarda'},[0]),
('astro','trilha',"x.trilha='idol';A.turno();registrar(F?z:x,{cat:'principal'},{op:'ataque'})",{},[0,1]),('astro','trilha',"x.trilha='rock';A.turno();registrar(z,{cat:'principal'},{op:'ataque'})",{},[0,1]),('astro','trilha',"x.trilha='dj';A.mag({custo:20})",{},[0,1]),('astro','trilha',"x.trilha='classico';A.zbate()",{},[0,1]),
('devoto','favor',"hit()",CEL('Morte'),[0,1]),('devoto','favor',"hit()",CEL('Destruição'),[0,1]),('devoto','favor',ACAO,CEL('Criação'),[0,1]),('devoto','favor',"hit()",CEL('Ordem'),[0,1]),('devoto','favor',"A.mag()",CEL('Caos'),[0,1]),('devoto','favor',"A.mag({},[{id:y.id,ok:true},{id:w.id,ok:true}])",CEL('Espaço'),[0,1]),('devoto','favor',"x.cdw=[{id:'a',nome:'Outro',max:3,r:3}];hit()",CEL('Tempo'),[0,1]),('devoto','favor',"A.cai()",CEL('Liberdade'),[0,1]),('devoto','favor',"marcaDestino(x,y.id);hit()",CEL('Destino'),[0,1])]
for id,k,js,o,fr in G:
    if SO and id not in SO: continue
    l=next(g[1] for c in cat if c['id']==id for g in c['g'] if g[0]==k)
    for f in fr:
        r=ev("const A=T41,F=%d;A.novo('%s',F,%s);const n=A.pas(%s);x.esc=0;%s;return [n,A.disse(),A.log().slice(0,14).reverse()]"%(f,id,json.dumps(o,ensure_ascii=False),json.dumps(l+': ganha 7 de escudo.'),js))
        ok('gatilho %s.%s %s%s'%(id,k,o or js[:18],' (frag)' if f else ''),not r[0] and any('ganha 7 de escudo' in t for t in r[1]),r)
print('variações',total-t0,'falhas',len(falhas))
# ---------- ideias prontas da criação: cada uma muda alguma coisa numa cena da própria origem ----------
t0=total
FIX=Path('tests/origem41_ideias.json')
GERAL=["hit()","A.bate();A.bate()","hit({crit:true})","hit();hit()","A.mag()","A.mag({tipo:'Buff',custo:0},[{id:x.id,ok:true}]);hit()","A.bate()","A.bate();hit()","A.deb();A.mag()","A.cura([z])","A.cura([z],8,'esc')","y.hp.v=6;hit();A.mag({},[{id:w.id,ok:true}])","x.hp.v=30;A.bate();hit()","inicioDaVez(x);hit()","A.turno();registrar(x,{cat:'principal'},{op:'ataque'})","inicioDaRodada();hit()","fimRodada();hit()","pasIniCombate();hit();A.mag()","A.zbate();A.zbate()","y.sp.v=20;A.deb();A.mag()"]
RAROS={'magogelido':["addEfeito(y,'Friagem I','d',3,1);A.mag()"],'magobardo':["A.mag();execPas2(x,'melodia');A.mag();hit()"],'magohemomante':["x.hp.v=30;A.mag({custo:5})"],'mutante':["A.poe('mutante','adapt',5);A.mag();hit()"],'visitante':["A.poe('visitante','dobra',1);gastarDobra(x,'dobro',F?x.id:z.id);A.zbate()"],'magodatormenta':["A.cai();A.cai();hit()"],'magoinvocador':["const i=invocar(x,'Lobo',10,{danoInv:'5'});agirInv(i,x,true);hit()"],'magodruida':["invocarVinhas(x,4);hit();A.mag();A.bate()"],'armaduratecnologica':["execPas2(x,'armadura');hit();A.mag()"],'condenado':["A.bate(230);hit()"],'motoqueira':["x.hp.v=25;commit();A.bate(18);hit()","addEfeito(y,'Queimadura','d',3,1);hit()"],'desperto':["hit({gasto:{en:12}})","A.mag({custo:4});hit()"],'cacador':["x.hp.v=50;x.presa=y.id;hit()","x.presa=y.id;r17Hunter(y);hit()","x.presa=y.id;y.hp.v=5;hit();hit({alvo:w.id})"],'parasita':[SIMB+"hit()",SIMB+"A.bate()"],'bruxa':["execPas2(x,'pacto');A.mag({custo:3});hit()"],'detetive':["execPas2(x,'perito');A.zbate();hit()","__origem41mesa.m41(x).ponto=3;window.EXTRA=pasSoma(x,'acerto','o')"],'semideus':["x.mom.v=2;hit()","x.mom.v=0;commit();inicioDaRodada();hit()"]}
semfazer=[]
for id,f,tit,txt in json.loads(FIX.read_text()):
    if SO and id not in SO: continue
    o=next(c for c in cat if c['id']==id);corpo=txt.replace('PASSIVA. ','',1)
    # recursos cheios para custo, condição e escala
    pre=';'.join(poe(id,k,r0,1 if r0.get('bin') else max([x[0] for x in r0.get('st',[])] or [0])+max((r0.get('cu') or [0])[0],r0.get('es') or 0,1)) for k,r0 in o['res'] if (not r0.get('so') or (r0['so']=='f')==bool(f)) and not (id=='magoimperial' and k=='marca') and not (id=='parasita') and not (id=='devoto' and k=='dev'))
    cenas=[c for c in S[id].values()]+[ME[id][k][0] for k in ME.get(id,{})]+RAROS.get(id,[])+GERAL
    base="const A=T41,F=%d,I=n=>{for(let i=0;i<n;i++)A.mag()};window.EXTRA=0;A.novo('%s',F,%s);"%(f,id,opt(id))
    btn='para ativar' in corpo;achou=None;nao=None;lg=[]
    # a passiva entra depois do preparo; no botão, "Ativar" vem antes da cena
    for c in cenas:
        for P in ('',pre):
            try:
                a=ev(base+P+';'+c+';return A.med()')
                r=ev(base+"const n=A.pas(%s);%s;M.log=[];%s%s;return [n,A.med(),A.disse()]"%(json.dumps(corpo,ensure_ascii=False),P,"{const q=pasTodas(x).find(p=>/^Teste/.test(p.nome)&&p.ev==='manual');q&&pasAtivar(x,pasChave(q))};" if btn else '',c))
            except Exception as e: lg.append(str(e).split('\n')[0][:120]);continue
            nao=r[0];d={k:r[1][k]-a[k] for k in a if r[1][k]!=a[k] and (k not in ('ct','y.marca') or r[1][k]>a[k])} # só gastar o recurso não conta
            if d: achou=[c,d,r[2]];break
        if achou: break
    if not achou: semfazer.append([id,f,tit,corpo])
    ok('ideia %s%s · %s'%(id,' (frag)' if f else '',tit),bool(achou) and not [t for t in [nao] if t and 'manual' not in t],[corpo,nao,lg[:3]])
    if '-v' in sys.argv: print('  ',id,f,tit,'→',achou)
print('ideias',total-t0,'falhas',len(falhas))
# ---------- texto escrito à mão, "junta e dispara", custo de HP e recomeçar o combate ----------
if not SO or 'geral' in SO:
    t0=total
    r=ev("""const A=T41,out={};
A.novo('magoigneo',0,{});A.pas('Ao marcar um inimigo para a Combustão: na próxima vez a Combustão causa +10 de dano. Ganha 1 acúmulo a cada ativação (máx. 2); o efeito exige 2 acúmulos e os consome.');
const q=()=>pasTodas(x).filter(p=>/^Teste/.test(p.nome));
A.mag();out.um=[q().length,q()[0].st,!!q()[0].v23.fx[0].arm];A.mag();out.dois=[q()[0].st,!!q()[0].v23.fx[0].arm];
const h0=y.hp.v;A.mag();out.gasta=[!!q()[0].v23.fx[0].arm,A.disse().some(t=>/\\+10 de dano na Combustão/.test(t))];
A.novo('magoigneo',0,{});A.pas('Ao acertar um ataque: detona os DoTs do alvo. Ganha 1 acúmulo a cada ativação (máx. 3); o efeito exige 3 acúmulos e os consome.');out.v23=[q().length,q()[0].stMax,q()[0].ganho,q()[0].stModo];
A.novo('magoigneo',0,{});out.manual=[A.pas('Quando o sol nascer: na próxima vez a Combustão causa +10 de dano.').includes('manual'),q()[0].ev,q()[0].dano||0,q()[0].v23.fx[0].k];pasAtivar(x,pasChave(q()[0]));out.manual.push(!!q()[0].v23.fx[0].arm);
A.novo('magoigneo',0,{});A.pas('Ao marcar um inimigo para a Combustão (se estiver chovendo, contra alvo em chamas): ganha 7 de escudo.');out.cond=[q()[0].ev,q()[0].cond];
A.novo('magoigneo',0,{});A.pas('a Combustão causa +10 de dano.');out.solta=[q()[0].ev,q()[0].v23.fx[0].k];
A.novo('magoigneo',0,{});A.pas('Sempre ativa: a Combustão causa +10 de dano. Custa 5 de HP para ativar.');const hp=x.hp.v;for(let i=0;i<3;i++)A.mag();out.pago=[A.disse().length];pasAtivar(x,pasChave(q()[0]));out.pago.push(hp-x.hp.v);for(let i=0;i<3;i++)A.mag();out.pago.push(A.disse().some(t=>/\\+10 de dano na Combustão/.test(t)));for(let i=0;i<3;i++)A.mag();out.pago.push(A.disse().filter(t=>/\\+10 de dano na Combustão/.test(t)).length);
return out""")
    ok('junta e dispara: conta, fica pronta e gasta',r['um']==[1,1,False] and r['dois']==[0,True] and r['gasta']==[False,True],r)
    ok('junta e dispara também com as peças antigas',r['v23']==[1,3,'acertar','cheio'],r['v23'])
    ok('gatilho escrito à mão vira ativação manual',r['manual']==[True,'manual',0,'om_magoigneo_dano',True],r['manual'])
    ok('condição escrita à mão não derruba o gatilho',r['cond']==['og_magoigneo_marca','oc_magoigneo_chamas'],r['cond'])
    ok('melhoria escrita sem gatilho vale sempre',r['solta']==['sempre','om_magoigneo_dano'],r['solta'])
    ok('melhoria paga com HP: só depois de ativar, uma vez',r['pago']==[0,5,True,1],r['pago'])
    r=ev("""const A=T41;A.novo('portadordereliquia',0,{});A.pas('Sempre ativa: começa o combate com 3 Pulsos.');const q=()=>pasTodas(x).find(p=>p.nome==='Teste');
pasIniCombate();const a=A.tem('portadordereliquia','pulso');A.poe('portadordereliquia','pulso',9);x.ori41={sinal:4};q().v23.om={c:3};render();
const b=document.createElement('button');b.dataset.act='reiniciar';document.body.appendChild(b);b.click();b.remove();
return new Promise(r=>setTimeout(()=>{x=C(x.id);r([a,A.tem('portadordereliquia','pulso'),JSON.stringify(x.ori41||{}).includes('sinal'),!!(pasTodas(x).find(p=>p.nome==='Teste').v23.om||{}).c])},60))""")
    ok('recomeçar o combate zera e devolve o recurso inicial',r==[3,3,False,False],r)
    r=ev("""const A=T41,out=[];for(const modo of ['auto','alvoCura','alvosInv']){A.novo('magoinvocador',0,{});z.hp.v=20;const i=invocar(x,'Fada',10,{curaInv:'10'});if(modo==='alvoCura')i.alvoCura=z.id;if(modo==='alvosInv')i.alvosInv=[z.id];A.pas('Sempre ativa: as invocações curam +3.');agirInv(i,x,true);out.push(z.hp.v-20)}return out""")
    ok('cura da invocação com alvo escolhido mantém o Elo Protetor',r==[22,22,22],r)
    print('geral',total-t0,'falhas',len(falhas))
print('erros JS:',errors[:5])
b.close();pw.stop()
