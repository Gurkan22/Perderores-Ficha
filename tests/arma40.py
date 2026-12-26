"""Execute na raiz com Playwright e CHROME apontando para Chromium.
V40: Cura e Salvaguarda da arma, Escudo Improvisado (retaguarda e nível III) e Ancoragem (escudo da arma e nível III)."""
from pathlib import Path
exec(Path("tests/combate_r11.py").read_text().split("failed=[]")[0])
p.wait_for_function("!!window.__arma40api",timeout=10000)
failed=[]
def check(name,s,exp):
    try: got=ev(s)
    except Exception as e: got='ERRO '+str(e).split('\n')[0]
    ok=exp(got) if callable(exp) else got==exp
    print('ok' if ok else 'FALHOU',name,'' if ok else [got,exp]);ok or failed.append(name)
P="setup();M.livre=false;M.log=[];M.rodada=1;x.def='+4';x.esc=0;x.escAnc=0;x.hp={v:50,m:100};z.hp={v:50,m:100};z.esc=0;z.escAnc=0;"
APOIO="x.arma={nome:'Calculadora',d:0,c:5,s:12,aprim:[],rank:'F',tipo:'ARMA BRANCA',regen:0,regenTotal:true,defeitos:[]};"
USAR="M.ordem=null;M.vez=ordemAtual().indexOf(x);M.vezId=x.id;agirBasico(x);const sel=document.getElementById('wAlvo');if(sel)sel.value=z.id;document.querySelector('[data-act=wOk]').click();"
check('arma de apoio: cura e escudo no aliado',P+APOIO+USAR+"return [z.hp.v,z.esc]",[55,12])
check('arma de apoio: modal mostra cura e escudo',P+APOIO+"M.ordem=null;M.vez=ordemAtual().indexOf(x);M.vezId=x.id;agirBasico(x);return /cura e escudo da arma/i.test(document.querySelector('#modal,.modal').innerText)",True)
check('arma de apoio: botão mostra cura e escudo',P+APOIO+"M.ordem=null;M.vez=ordemAtual().indexOf(x);M.vezId=x.id;render();const b=document.querySelector('[data-act=agBas][data-c=\"'+x.id+'\"] small');return b?b.textContent.slice(0,30):'sem botão'",lambda t:'escudo 12' in t)
check('arma de apoio só com escudo continua',P+"x.arma={nome:'Escudo',d:0,c:0,s:9,aprim:[],rank:'F',tipo:'ARMA BRANCA',regen:0,defeitos:[]};"+USAR+"return [z.hp.v,z.esc]",[50,9])
check('arma de apoio só com cura continua',P+"x.arma={nome:'Cura',d:0,c:7,s:0,aprim:[],rank:'F',tipo:'ARMA BRANCA',regen:0,defeitos:[]};"+USAR+"return [z.hp.v,z.esc]",[57,0])
check('Ancoragem: escudo da arma de apoio fica ancorado (nível I −5)',P+APOIO.replace("aprim:[]","aprim:['Ancoragem']")+USAR+"const a=z.esc;fimRodada();return [a,z.esc]",[7,7])
ATQ="x.arma={nome:'Lâmina',d:10,c:2,s:3,aprim:[],rank:'F',tipo:'ARMA BRANCA',regen:0,defeitos:[]};"
check('arma de ataque: autocura e autoescudo ao acertar',P+ATQ+"executarAtaque0({de:x.id,alvo:y.id,acao:'basico',ok:true,dano:'10'});return [x.hp.v>50,x.esc>=3]",[True,True])
check('arma de ataque: errou, nada',P+ATQ+"executarAtaque0({de:x.id,alvo:y.id,acao:'basico',ok:false,dano:'10'});return [x.hp.v,x.esc]",[50,0])
check('arma de ataque: acerto aplica uma vez só',P+"x.arma={nome:'Lâmina',d:10,c:0,s:3,aprim:[],rank:'F',tipo:'Espada',regen:0,defeitos:[]};executarAtaque0({de:x.id,alvo:y.id,acao:'basico',ok:true,dano:'10'});return x.esc",3)
check('Escudo Improvisado: começo do turno',P+"x.arma={nome:'L',d:10,c:0,s:0,aprim:['Escudo Improvisado'],rank:'F',tipo:'Espada',regen:0,defeitos:[]};x.ini=50;M.ordem=null;const o=ordemAtual();M.vez=(o.indexOf(x)-1+o.length)%o.length;M.vezId=o[M.vez].id;proximoTurno();return [atual().id===x.id,x.esc]",[True,4])
check('Escudo Improvisado: na retaguarda, na primeira ação da rodada',P+"x.arma={nome:'L',d:10,c:0,s:0,aprim:['Escudo Improvisado'],rank:'F',tipo:'Espada',regen:0,defeitos:[]};x.pos='tras';executarAtaque0({de:x.id,alvo:y.id,acao:'basico',ok:true,dano:'10',meio:true});const a=x.esc;executarAtaque0({de:x.id,alvo:y.id,acao:'basico',ok:true,dano:'10',meio:true});return [a,x.esc]",[4,4])
check('Escudo Improvisado nível III: também ao ser atacado (1× por rodada)',P+"x.arma={nome:'L',d:10,c:0,s:0,aprim:['Escudo Improvisado'],rank:'B',tipo:'Espada',regen:0,defeitos:[]};x.hp={v:100,m:100};executarAtaque0({de:y.id,alvo:x.id,acao:'basico',ok:true,dano:'2'});const a=[x.hp.v,x.esc];executarAtaque0({de:y.id,alvo:x.id,acao:'basico',ok:true,dano:'2'});return [a,[x.hp.v,x.esc]]",[[100,2],[100,0]])
check('Escudo Improvisado nível I: não reage ao ataque',P+"x.arma={nome:'L',d:10,c:0,s:0,aprim:['Escudo Improvisado'],rank:'F',tipo:'Espada',regen:0,defeitos:[]};x.hp={v:100,m:100};executarAtaque0({de:y.id,alvo:x.id,acao:'basico',ok:true,dano:'2'});return [x.hp.v,x.esc]",[98,0])
check('Ancoragem + Escudo Improvisado: o escudo improvisado não cai pela metade',P+"x.arma={nome:'L',d:10,c:0,s:0,aprim:['Escudo Improvisado','Ancoragem'],rank:'B',tipo:'Espada',regen:0,defeitos:[]};x.def='+9';x.ini=50;M.ordem=null;const o=ordemAtual();M.vez=(o.indexOf(x)-1+o.length)%o.length;M.vezId=o[M.vez].id;proximoTurno();const a=x.esc;fimRodada();return [a,x.esc]",[9,9])
check('Ancoragem III: escudo ancorado quebrado devolve 5',P+"x.arma={nome:'Apoio',d:0,c:0,s:8,aprim:['Ancoragem'],rank:'B',tipo:'ARMA BRANCA',regen:0,defeitos:[]};"+USAR+"const hy=y.hp.v;executarAtaque0({de:y.id,alvo:z.id,acao:'basico',ok:true,dano:'20'});return [z.esc,hy-y.hp.v]",[0,5])
check('Ancoragem III: escudo que não quebra não devolve',P+"x.arma={nome:'Apoio',d:0,c:0,s:8,aprim:['Ancoragem'],rank:'B',tipo:'ARMA BRANCA',regen:0,defeitos:[]};"+USAR+"const hy=y.hp.v;executarAtaque0({de:y.id,alvo:z.id,acao:'basico',ok:true,dano:'3'});return [z.esc,hy-y.hp.v]",[5,0])

def apoio(aprim,c=5,s_=12,rank='F',regen=0,extra=''):
    return P+extra+"x.arma={nome:'Calculadora',d:0,c:%d,s:%d,aprim:%s,rank:'%s',tipo:'ARMA BRANCA',regen:%d,regenTotal:true,defeitos:[]};"%(c,s_,aprim,rank,regen)
check('Exigente vale na cura e no escudo da arma de apoio',apoio("['Exigente']")+USAR+"return [z.hp.v,z.esc]",[60,17])
check('Silenciada só no campo principal (escudo 12 > cura 5)',apoio("['Silenciada']")+USAR+"return [z.hp.v,z.esc]",[55,27])
check('Silenciada só no campo principal (cura 12 > escudo 5)',apoio("['Silenciada']",c=12,s_=5)+USAR+"return [z.hp.v,z.esc]",[77,5])
check('Médico de Campo: alvo novo ganha +10 nas duas partes',apoio("['Médico de Campo']")+"x.medAnt=null;"+USAR+"return [z.hp.v,z.esc,x.medAnt===z.id]",[65,22,True])
check('Irradiação I: todos os aliados, metade nas duas partes',apoio("['Irradiação']",c=10,s_=12)+"x.hp={v:50,m:100};M.ordem=null;M.vez=ordemAtual().indexOf(x);M.vezId=x.id;agirBasico(x);document.querySelector('[data-act=wOk]').click();return [z.hp.v,z.esc,x.hp.v,x.esc]",[55,6,55,6])
check('Catalisador: energia ao aliado uma vez só',apoio("['Catalisador']")+"z.en={v:10,m:30};x.en={v:30,m:30};"+USAR+"return [z.en.v,z.esc]",[15,12])
USAR2=USAR.replace('const sel=','const sel2=').replace('if(sel)sel.value','if(sel2)sel2.value')
check('arma de apoio regenera a energia uma vez só',apoio("[]",regen=6)+"x.en={v:10,m:30};"+USAR+"const a=x.en.v;"+apoio("[]",c=5,s_=0,regen=6)+"x.en={v:10,m:30};"+USAR2+"return [a,x.en.v,a>10]",lambda r:r[0]==r[1] and r[2])
check('arma de ataque: autoescudo com Ancoragem fica ancorado (nível I −5)',P+"x.arma={nome:'Lâmina',d:10,c:0,s:8,aprim:['Ancoragem'],rank:'F',tipo:'Espada',regen:0,defeitos:[]};executarAtaque0({de:x.id,alvo:y.id,acao:'basico',ok:true,dano:'10'});const a=x.esc;fimRodada();return [a,x.esc]",[3,3])
check('arma de ataque: autocura no valor cheio (Exigente fica no dano)',P+"x.arma={nome:'Lâmina',d:10,c:6,s:0,aprim:['Exigente'],rank:'F',tipo:'Espada',regen:0,defeitos:[]};executarAtaque0({de:x.id,alvo:y.id,acao:'basico',ok:true,dano:'10'});return x.hp.v",56)
USOAPOIO="M.ordem=null;M.vez=ordemAtual().indexOf(x);M.vezId=x.id;executarCura({de:x.id,tipo:'hp',acao:'basico',val:String(x.arma.c),alvos:[z.id],arma:true});"
check('Recarga na arma de apoio: cura e escudo em dobro, arma descarrega',apoio("['Recarga']")+USOAPOIO+"return [z.hp.v,z.esc,x.recArma===M.rodada+1]",[60,24,True])
check('Ritualística I: primeiro uso é o preparo, o segundo sai em dobro',apoio("['Ritualística']")+"delete x.ritual;"+USOAPOIO+"const a=[z.hp.v,z.esc,x.ritual];"+USOAPOIO+"return [a,[z.hp.v,z.esc,x.ritual]]",[[50,0,'pronto'],[60,24,'usado']])
check('Superaquecimento I: terceiro uso seguido +15 e a arma esfria na rodada seguinte',apoio("['Superaquecimento']")+"x.sq=null;z.hp={v:1,m:500};"+USOAPOIO+USOAPOIO+"const h=z.hp.v,e=z.esc;"+USOAPOIO+"const t=[z.hp.v-h,z.esc-e];M.rodada++;const h2=z.hp.v;"+USOAPOIO+"return [t,z.hp.v-h2]",[[20,27],0])
print('Arma 40:','OK' if not failed else failed)
