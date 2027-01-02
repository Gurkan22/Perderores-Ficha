"""V42 · mesa: regras gerais das peças de aprimorar. Passiva do Rubens com números, encadeamento sem laço, uma vez por rodada, gatilho, condição, custo e limites,
vetos da regra 2, limite em acúmulos, duas origens e painel. As peças origem por origem estão em aprimora42_mesa.py.
Rode na raiz com CHROME."""
from pathlib import Path
import sys,json
exec(Path("tests/aprimora42_mesa.py").read_text().split("A42=ev(")[0])
roda=lambda id,f,js,op=None: ev("const A=T41,F=%d;A.novo('%s',F,%s);z.hp.v=50;x.hp.v=70;%s"%(f,id,json.dumps(op or OPC.get(id,{}),ensure_ascii=False),js))
J=json.dumps
# ---------- Rubens: cada habilidade faz uma Poção; a cada 3 guardadas, a próxima dobra ----------
RUB="Sempre ativa: usar uma habilidade também prepara 1 Poção. Carga: a cada 3 Poções guardadas, a próxima dobra os dados, até %d vezes; usar a Poção forte zera a conta."
POC="const n0=()=>A.tem('magoalquimista','pocao'),usa=(t,q)=>{const h=q.hp.v,s=q.sp.v,e=q.en.v;mecExec(x,{k:'pocao',tipo:t,alvo:q.id});const c=C(q.id);return [c.hp.v-h,c.sp.v-s,c.en.v-e]};z.hp.m=z.sp.m=z.en.m=900;z.hp.v=50;"
r=roda('magoalquimista',0,"const n=A.pas(%s);%sA.mag();const a=n0();A.mag();A.mag();A.mag();const b=n0();const f=usa('curativa',z);const g=usa('curativa',z);return [n,a,b,f,g,n0(),A.log().slice(0,30).reverse()]"%(J(RUB%2),POC))
ok('Rubens: cada habilidade faz 1 Poção',r[0]=='' and r[1]==1 and r[2]==4,r)
ok('com 4 guardadas a Curativa sai com 2d6 + ESP e a seguinte volta ao normal',r[3][0]==3+2+3 and r[4][0]==3+2 and r[5]==2,r) # 1d6 = 3 nos dados fixos, ESP = 2
r=roda('magoalquimista',0,"const n=A.pas(%s);%sfor(let i=0;i<7;i++)A.mag();const b=n0();const f=usa('curativa',z);const g=usa('euforica',z);return [n,b,f,g]"%(J(RUB%2),POC))
ok('com 7 guardadas sai x4',r[1]==7 and r[2][0]==4*3+2 and r[3][1]==3+3,r)
r=roda('magoalquimista',0,"const n=A.pas(%s);%sfor(let i=0;i<13;i++)A.mag();const k=__aprimora42mesa.contaCarga(x);const f=usa('curativa',z);x.cg42=0;x.dobra42=1;A.poe('magoalquimista','pocao',13);const g=usa('curativa',z);return [n,k.dobra,k.preso,f,g]"%(J(RUB%4),POC))
ok('sem o mestre para no x4; liberada chega ao x16 na 13ª',r[1]==2 and r[2] and r[3][0]==4*3+2 and r[4][0]==16*3+2,r)
r=roda('magoalquimista',0,"const n=A.pas(%s);%sfor(let i=0;i<4;i++)A.mag();const f=usa('doida',z);const k=n0();y.ef=[];mecExec(x,{k:'pocao',tipo:'venenosa',alvo:y.id});return [n,f,k,(y.ef.find(e=>/^Enven/.test(e.nome))||{}).st]"%(J(RUB%2),POC))
ok('a Doida não gasta a dobra e a Venenosa dobra os venenos',r[1][2]==5+3 and r[2]==3 and r[3] in (1,2),r)
r=roda('magoalquimista',1,"const n=A.pas(%s);%sA.poe('magoalquimista','pocao',4);const h=y.hp.v;mecExec(x,{k:'pocao',tipo:'venenosa',alvo:y.id});return [n,h-y.hp.v]"%(J(RUB%2),POC))
ok('fragmentada: a Venenosa sai com 2d6 + INT',r[0]=='' and r[1]==2*3+3,r)
r=roda('magoalquimista',0,"A.pas(%s);%sfor(let i=0;i<4;i++)A.mag();mecModal(x,'pocao');const m=UI.modal();UI.modal=null;return [m.match(/Curativa[^<]*/)[0],m.match(/<b>[^<]*<\\/b>/g),pasPainel(x)]"%(J(RUB%4),POC))
ok('janela da Poção mostra a dobra',r[0]=='Curativa · 2d6 + ESP de HP' and any('4 guardadas, a próxima sai x2. Faltam 3 para x4' in t for t in r[1]) and 'data-dobra42' in r[2],r)
# ---------- a mesma peça não se liga pelo que ela causou ----------
r=ev("const A=T41;A.novo('mutante',0,{});x.orig.push({id:'ocultista',nivel:5});const n=A.pas('Sempre ativa: cada ponto de Adaptação também dá 1 Runa do Oculto; receber um golpe também dá 1 de Adaptação.');x.habs.push({nome:'Outra',tipo:'Passiva',H:0,desc:'PASSIVA. Ao ganhar Runas do Oculto: ganha 1 de Adaptação.'});x.pasAutoK=null;const a0=A.tem('mutante','adapt'),r0=A.tem('ocultista','runa');A.bate();return [n,A.tem('mutante','adapt')-a0,A.tem('ocultista','runa')-r0,A.log().length]")
ok('ida e volta entre duas origens não vira laço',r[0]=='' and r[1]<=3 and r[2]<=2,r)
# ---------- uma vez por rodada ----------
r=roda('magodruida',0,"const n=A.pas('Sempre ativa: uma vez por rodada o ataque das vinhas também dá 5 de escudo a você.');x.esc=0;invocarVinhas(x,2);const v=vinhasDe(x);agirInv(v[0],x,true);agirInv(v[1],x,true);const a=x.esc;M.rodada++;agirInv(v[0],x,true);return [n,a,x.esc]")
ok('uma vez por rodada',r==['',5,10],r)
# ---------- gatilho: fica pronta e vale uma vez ----------
r=roda('magoigneo',0,"const n=A.pas('Ao ser atingido: na próxima vez a Combustão também cura 6 de HP em você.');const I=()=>{for(let i=0;i<3;i++)A.mag()};const m=()=>A.log().filter(t=>/Passiva Teste.*:$/.test(t)).length;I();const a=m();A.bate();const p=pasPainel(x);I();const b=m();I();return [n,a,b,m(),/A Combustão/.test(p)]")
ok('com gatilho, vale só para a próxima vez',r==['',0,1,1,True],r)
# ---------- condição, custo e limites da passiva valem para a peça ----------
I3="for(let i=0;i<3;i++)A.mag();"
r=roda('magoigneo',0,"const n=A.pas('Sempre ativa (com metade do HP ou menos): a Combustão também dá 5 de escudo a você.');x.esc=0;"+I3+"const a=x.esc;x.hp.v=20;"+I3+"return [n,a,x.esc]"); ok('condição',r==['',0,5],r)
r=roda('magoigneo',0,"const n=A.pas('Sempre ativa: a Combustão também dá 5 de escudo a você. 1x por rodada.');x.esc=0;"+I3+I3+"const a=x.esc;M.rodada++;"+I3+"return [n,a,x.esc]"); ok('1x por rodada',r==['',5,10],r)
r=roda('magoigneo',0,"const n=A.pas('Sempre ativa: a Combustão também dá 5 de escudo a você. 1x por combate.');x.esc=0;"+I3+"M.rodada++;"+I3+"return [n,x.esc]"); ok('1x por combate',r==['',5],r)
r=ev("const A=T41;A.novo('magoigneo',0,{});x.orig.push({id:'ocultista',nivel:5});const n=A.pas('Sempre ativa: a Combustão também dá 5 de escudo a você. Gasta 5 Runas do Oculto cada vez que liga.');x.esc=0;A.poe('ocultista','runa',0);x.ac[A.ct('ocultista','runa').key]=0;const I=()=>{for(let i=0;i<3;i++)A.mag()};I();const t=A.tem('ocultista','runa'),a=x.esc;I();return [n,a,t,x.esc,A.log().filter(t=>/gasta 5 Runas/.test(t)).length]")
ok('custo pago com a outra origem',r[0]=='' and r[4]*5==r[3] and r[4]>=1,r)
r=roda('magoigneo',0,"const n=A.pas('Sempre ativa: a cada 3 Combustões, uma causa o dobro de dano.');const I=()=>{for(let i=0;i<3;i++)A.mag()};I();const a=pasPainel(x);I();const b=pasPainel(x);I();return [n,/a Combustão em dobro: 1 de 3/.test(a),/na próxima vez, a Combustão em dobro/.test(b),A.log().some(t=>/Passiva Teste .*: a Combustão em dobro\\./.test(t))]")
ok('painel conta até o dobro',r==['',True,True,True],r)
# ---------- o reforço do próximo ataque não acumula sozinho ----------
r=roda('ciborgue',0,"const n=A.pas('Sempre ativa: carregar um Míssil da Morte também dá +6 de dano no seu próximo ataque.');const c=A.ct('ciborgue','missil');mudaCt(x,c,1,true);M.rodada++;mudaCt(x,c,1,true);const a=x.carga23;hit();M.rodada++;mudaCt(x,c,1,true);return [n,a,x.carga23]")
ok('reforço da mesma peça não soma antes de usar',r[0]=='' and r[1]==6 and r[2]==6,r)
# ---------- regra 2: o que tiraria o preço da origem não é lido ----------
for tx in ('o Instinto Letal também devolve 10 de energia a você','a Magia sem Restrição também devolve 10 de energia a você','o golpe da Forma Simbiótica também devolve 10 de energia a cada aliado','pagar uma habilidade com HP também cura 10 de HP em você','selar o Pacto também devolve 5 de sanidade a você','a cura recusada também cura 5 de HP em você','o Subjugamento também devolve 10 de energia a você','receber um golpe também dá 2 Fãs','a Combustão também dá 1 turno extra','a Combustão também cura 1000%'):
    r=ev("const r=guiaPas?guiaPas.ler('PASSIVA. Sempre ativa: %s.','T'):0;return [r.nao.length,r.l.flatMap(p=>(p.v23&&p.v23.fx)||[]).filter(f=>/^o[tfd]_/.test(f.k)).length]"%tx) if ev("return typeof guiaPas!=='undefined'") else ev("const r=V21.read('PASSIVA. Sempre ativa: %s.','T',0,V23._legacy);return [r.nao.length,(r.l||[]).flatMap(p=>(p.v23&&p.v23.fx)||[]).filter(f=>/^o[tfd]_/.test(f.k)).length]"%tx)
    ok('não passa: '+tx,r[0]>=1 and r[1]==0,r)
# hemomante: pagar com HP e curar o mais ferido nunca volta para ele
r=roda('magohemomante',0,"const n=A.pas('Sempre ativa: pagar uma habilidade com HP também cura 6 de HP no aliado mais ferido.');x.hp.v=20;z.hp.v=60;A.mag({custo:5});return [n,x.hp.v,z.hp.v]"); ok('a cura do preço vai para outro aliado',r[0]=='' and r[1]==15 and r[2]==66,r)
# ---------- PvP na ficha e texto escrito à mão ----------
r=roda('magoigneo',0,"const n=A.pas('Sempre ativa: a Combustão também cura 6 de HP em você (PvP: 3).');"+I3+"return [n,A.disse().length]"); ok('nota de PvP não atrapalha',r[0]=='' and r[1]>=1,r)
r=roda('magoigneo',0,"const n=A.pas('A Combustão também cura 6 de HP em você.');"+I3+"return [n,A.disse().length]"); ok('sem o Sempre ativa também vale',r[0]=='' and r[1]>=1,r)
# ---------- V43: a "Assassina Benevolente" da mesa do Igor, com o texto da ficha ----------
BEN="Ao acertar uma habilidade em um só alvo: a Execução Perfeita também dá +4 em curas e escudos; a Execução Perfeita também dá +5 de dano ( PVP: +1 PC | aumento 5 ) com a arma."
r=roda('assassino',0,"const n=A.pas(%s);x.arma={d:5,nome:'Espada'};const d=f=>{const h=y.hp.v;f();return h-y.hp.v},c=f=>{const h=C(z.id).hp.v;f();return C(z.id).hp.v-h},cur=()=>spell({nome:'Bênção',tipo:'Cura',d:0,c:12,C:12},[{id:z.id,ok:true}]);return [n,d(hit),c(cur),c(cur),d(hit),d(()=>A.mag())]"%J(BEN))
ok('Assassina Benevolente: arma +5 e habilidade de cura +4, sempre',r==['',15,16,16,15,21],r)
# ---------- limite em acúmulos ----------
r=roda('magoconstrutor',0,"const n=A.pas('Sempre ativa: +2 de dano a cada 5 Rochas Arcanas, contando até 15.');const v=q=>{A.poe('magoconstrutor','rocha',q);return pasDano(x)};return [n,v(4),v(5),v(14),v(15),v(60)]"); ok('conta só até 15 Rochas',r==['',0,2,4,6,6],r)
r=roda('mutante',0,"const n=A.pas('Sempre ativa: +1 de dano por ponto de Adaptação.');const v=q=>{A.poe('mutante','adapt',q);return pasDano(x)};return [n,v(0),v(3),v(6)]"); ok('sem limite escrito vai até o máximo do recurso',r==['',0,3,6],r)
r=roda('mutante',0,"const n=A.pas('Sempre ativa: +1 de dano por ponto de Adaptação, até +4.');const v=q=>{A.poe('mutante','adapt',q);return pasDano(x)};return [n,v(3),v(6)]"); ok('ficha antiga continua com o teto do bônus',r==['',3,4],r)
# ---------- inimigo, invocação e jogador caído não quebram ----------
r=roda('magoigneo',0,"const n=A.pas('Sempre ativa: a Combustão também cura 6 de HP no aliado mais ferido; a Combustão também causa 8 de dano em outro inimigo.');w.hp.v=0;z.hp.v=0;"+I3+"return [n,A.disse()]"); ok('sem outro inimigo de pé, só a cura acontece',r[0]=='' and not any('dano em' in t for t in r[1]),r)
print(total,'verificações, falhas:',len(falhas));print('erros JS:',errors[:5]);b.close();pw.stop()
if falhas or errors: sys.exit(1)
