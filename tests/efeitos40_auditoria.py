"""Executar na raiz com Playwright e CHROME configurado.
V40: auditoria dos buffs, debuffs e aprimoramentos da lista — cada um com o valor da revisão aplicado pela mesa."""
from pathlib import Path
exec(Path("tests/combate_r11.py").read_text().split("failed=[]")[0])
failed=[]
def check(name,js,exp):
    try: got=ev(js)
    except Exception as e: got='ERRO '+str(e).split('\n')[0][:150]
    ok=exp(got) if callable(exp) else got==exp
    print('ok' if ok else 'FALHOU',name,'' if ok else [got,exp]);ok or failed.append(name)
ev("""window.b2=()=>{setup();M.livre=false;[x,y,z].forEach(c=>{c.ef=[];c.esc=0;c.res=[];c.fraq=[];c.bloq=0;c.def=0;c.hp.m=200;c.hp.v=100;if(c.sp){c.sp.m=50;c.sp.v=20}c.en.m=50;c.en.v=20});y.ca=0;commit()};
window.ef=(c,n,st)=>{addEfeito(c,n,(infoEf(n)||['b'])[0],2,st||0);commit()};
window.vez=c=>{M.ordem=null;M.vez=ordemAtual().indexOf(c);M.vezId=c.id;return autoLembretes()};
window.hit=(de,al,d)=>{const h=al.hp.v;executarAtaque({de:de.id,alvo:al.id,acao:'basico',ok:true,nat:10,dano:String(d||10),semCusto:true});return h-al.hp.v};
window.dif=(prep,fn)=>{b2();const a=fn();b2();prep();return fn()-a}""")
G=['I','II','III']
for i,n in enumerate(G):
    check('Aumento de dano '+n, f"return dif(()=>ef(x,'Aumento de dano {n}'),()=>hit(x,y))", [5,10,30][i])
    check('Vulnerabilidade '+n, f"return dif(()=>ef(y,'Vulnerabilidade {n}'),()=>hit(x,y))", [8,16,35][i])
    check('Enfraquecimento '+n, f"return dif(()=>ef(x,'Enfraquecimento {n}'),()=>hit(x,y,50))", [-4,-8,-16][i])
    check('Aumento de defesa '+n, f"return dif(()=>ef(y,'Aumento de defesa {n}'),()=>hit(x,y,50))", [-4,-8,-16][i])
    check('Aumento de precisão '+n, f"return dif(()=>ef(x,'Aumento de precisão {n}'),()=>acertoEf(x).b)", [1,2,4][i])
    check('Lentidão '+n, f"return dif(()=>ef(x,'Lentidão {n}'),()=>acertoEf(x).b)", [-1,-2,-4][i])
    check('Aumento de velocidade '+n, f"return dif(()=>ef(x,'Aumento de velocidade {n}'),()=>desvioEf(x).b)", [1,2,4][i])
    check('Friagem '+n, f"return dif(()=>ef(x,'Friagem {n}'),()=>desvioEf(x).b)", [-1,-2,-3][i])
    check('Leveza '+n, f"return dif(()=>ef(x,'Leveza {n}'),()=>{{x.habs=[{{nome:'H',tipo:'Dano',d:30,custo:30}}];return custoHab(x,x.habs[0])}})", [-5,-10,-20][i])
    check('Resistência mental '+n, f"return dif(()=>ef(y,'Resistência mental {n}'),()=>{{const s=y.sp.v;aplicarDano(y,15,null,'sp',false);return s-y.sp.v}})", [-2,-4,-8][i])
    check('Regeneração de vida '+n, f"b2();ef(x,'Regeneração de vida {n}');vez(x);return x.hp.v-100", [5,10,20][i])
    check('Regeneração de energia '+n, f"b2();ef(x,'Regeneração de energia {n}');vez(x);return x.en.v-20", [5,10,20][i])
    check('Ruína mental '+n, f"b2();ef(x,'Ruína mental {n}');vez(x);return x.sp.v-20", [-2,-4,-8][i])
    check('Consumidor mental '+n, f"b2();ef(x,'Consumidor mental {n}');hit(x,y);return x.sp.v-20", [1,2,4][i])
    check('Vampirismo '+n, f"b2();ef(x,'Vampirismo {n}');hit(x,y);return x.hp.v-100", lambda v,k=i:[1,2,4][k]<=v<=[6,12,24][k])
    check('Dreno de energia '+n, f"b2();ef(x,'Dreno de energia {n}');vez(x);return 20-x.en.v", lambda v,k=i:[1,2,4][k]<=v<=[6,12,24][k])
    check('Sangramento '+n, f"b2();ef(x,'Sangramento {n}');vez(x);return 100-x.hp.v", lambda v,k=i:k+1<=v<=10*(k+1))
    check('Queimadura '+n, f"b2();ef(x,'Queimadura {n}');vez(x);return 100-x.hp.v", lambda v,k=i:k+1<=v<=6*(k+1))
    check('Envenenamento '+n, f"b2();ef(x,'Envenenamento {n}');vez(x);return 100-x.hp.v", lambda v,k=i:k+1<=v<=4*(k+1))
    check('Eletrificado '+n, f"b2();const k=novoAliado({{nome:'Outro',lado:'i',hp:{{v:100,m:100}}}});M.c.push(k);commit();ef(y,'Eletrificado {n}');hit(x,y);return 100-C(k.id).hp.v", [2,4,8][i])
check('Exaustão I/II na CA do inimigo',"b2();const a=caEfetiva(y);ef(y,'Exaustão II');return caEfetiva(y)-a",-6)
check('Exaustão no desvio do personagem',"return dif(()=>ef(x,'Exaustão II'),()=>desvioEf(x).b)",-4)
check('Vantagem',"b2();ef(x,'Vantagem');return !!temVantagem(x)",True)
check('Turno extra',"b2();ef(x,'Turno extra');return !!x.extra",True)
check('Corta cura',"b2();ef(x,'Corta cura');aplicarCura(x,20,'hp');return x.hp.v-100",0)
check('Atordoamento',"b2();ef(x,'Atordoamento');return impedido(x)","atordoado")
check('Congelamento: perde o turno e sofre 2d10 ao sair',"setup();M.livre=false;rolarIniciativa();addEfeito(x,'Congelamento','d',1,0);commit();const h=x.hp.v;for(let i=0;i<4;i++)proximoTurno();return h-x.hp.v",lambda v:2<=v<=20)
check('Infecção (2 por debuff)',"b2();ef(x,'Infecção');ef(x,'Lentidão I');vez(x);return 100-x.hp.v",4)
check('Exposto: crítico e some',"b2();ef(y,'Exposto');return [hit(x,y),y.ef.some(e=>e.nome==='Exposto')]",[20,False])
check('Dissipar remove um buff',"b2();ef(y,'Aumento de dano I');ef(y,'Dissipar');return y.ef.length",0)
check('Fratura: escudo pela metade',"b2();ef(y,'Fratura');return fratura(y,10)",5)
check('Deslocar troca de linha',"b2();const p=x.pos;ef(x,'Deslocar');return [p,x.pos]",['frente','tras'])
check('Dobro de efeito na cura',"b2();x.habs=[{nome:'C',tipo:'Cura',c:10,custo:0}];ef(x,'Dobro de efeito');z.hp.v=50;commit();executarHab0({de:x.id,i:0,alvos:[{id:z.id,ok:true}],efs:[]});return C(z.id).hp.v-50",20)
ev("""window.b3=(efs)=>{setup();M.livre=false;[x,y,z].forEach(c=>{c.ef=[];c.esc=0;c.res=[];c.fraq=[];c.bloq=0;c.def=0;c.hp.m=200;c.hp.v=200});y.ca=0;x.en={v:100,m:100};x.habs=[{nome:'Golpe',tipo:'Dano',elem:'N/A',d:10,c:0,s:0,custo:0,desc:'Causa 10 de dano. '+efs}];commit()};
window.usa=al=>{executarHab0({de:x.id,i:0,alvos:[{id:al.id,ok:true,nat:10}],efs:[]});commit()}""")
check('Execução (+20 abaixo de 1/4 do HP)',"b3('Execução');y.hp.v=40;commit();usa(y);return 40-y.hp.v",30)
check('Ataque Combinado (+15)',"b3('Ataque Combinado');executarAtaque({de:z.id,alvo:y.id,acao:'basico',ok:true,nat:10,dano:'1',semCusto:true});const h=y.hp.v;usa(y);return h-y.hp.v",25)
check('Autocura (metade do dano)',"b3('Autocura');x.hp.v=100;commit();usa(y);return x.hp.v-100",5)
check('Carregável (carrega e dobra)',"b3('Carregável');const h=y.hp.v;usa(y);const a=h-y.hp.v;x.carga&&(x.carga.k='outro');const h2=y.hp.v;usa(y);return [a,h2-y.hp.v]",[0,20])
check('Purificação no usuário',"b3('Purificação');addEfeito(x,'Lentidão I','d',2,0);commit();usa(y);return x.ef.length",0)
check('Alinhamento Negativo força os DoTs',"b3('Alinhamento Negativo');addEfeito(y,'Sangramento I','d',2,1);commit();const h=y.hp.v;usa(y);return h-y.hp.v>10",True)
print('erros JS:',errors[:3])
print('Efeitos 40:','OK' if not failed and not errors else failed)
if failed or errors: raise SystemExit(1)
