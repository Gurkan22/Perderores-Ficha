"""Execute na raiz com Playwright e CHROME apontando para Chromium.
Revisão R15b: Exposto, Amplificação/Multiplexação, ordem de turno estável,
Deslocar, Atraso/Avanço de turno, Marcação III e log do Impacto."""
from pathlib import Path
exec(Path("tests/combate_r11.py").read_text().split("failed=[]")[0])
ev("""window.S=()=>{setup();M.livre=false;M.log=[];const w=novoAliado({nome:'Quarto',lado:'i',hp:{m:100,v:100}});w.ini=3;M.c.push(w);window.w=w;M.vezId=null;M.ordAj=[];render()};
window.VEZ=a=>{M.vez=ordemAtual().findIndex(c=>c.id===a.id);atual();return M.vez};
window.SEQ=n=>{const r=[];for(let i=0;i<n;i++){proximoTurno();r.push(atual().nome)}return r};
window.NOMES=()=>ordemAtual().map(c=>c.nome);""")
failed=[]
def check(name,s,expected):
    try: got=ev(s)
    except Exception as e: got='ERRO '+str(e).split('\n')[0]
    ok=got==expected
    print(('ok  ' if ok else 'FALHOU ')+name+(f' -> {got!r} (esperado {expected!r})' if not ok else ''))
    ok or failed.append(name)

# Exposto
check('exposto: ataque vira crítico e some',"S();addEfeito(y,'Exposto','d',2,0);hit();const a=loss();hit();return [a,loss()-a,y.ef.some(f=>f.nome==='Exposto')]",[20,10,False])
check('exposto: rolagem que errou vira crítico',"S();addEfeito(y,'Exposto','d',2,0);y.ca=30;mAtaque(x,y.id);roll(3);rolarAtaque();return [UI.atk.res.ok,UI.atk.res.crit]",[True,True])
check('exposto: habilidade que errou acerta crítico',"S();addEfeito(y,'Exposto','d',2,0);spell({},[{id:y.id,ok:false}]);return loss()",20)
check('exposto: jogador não pode esquivar',"S();addEfeito(x,'Exposto','d',2,0);mAtaque(y,x.id);render();return [!!document.querySelector('#app [data-act=aEsq]'),!!document.querySelector('#app [data-act=aBloq]')]",[False,True])
check('exposto: golpe do inimigo entra crítico',"S();addEfeito(x,'Exposto','d',2,0);executarAtaque0({de:y.id,alvo:x.id,acao:'basico',ok:true,dano:'10'});return 100-x.hp.v",20)

# Amplificação e Multiplexação
check('amplificação II libera 3 alvos',"S();x.habs[0]={nome:'Raio',tipo:'Dano',d:10,custo:0,qa:1};addEfeito(x,'Amplificação II','b',0,0,true);mHab(x,0);return UI.hab.qa",3)
check('amplificação some após alvo único',"S();x.habs[0]={nome:'Raio',tipo:'Dano',d:10,custo:0,qa:1};addEfeito(x,'Amplificação II','b',0,0,true);executarHab0({de:x.id,i:0,alvos:[{id:y.id,ok:true},{id:w.id,ok:true}],efs:[]});return x.ef.map(f=>f.nome)",[])
check('multiplexação só em alvo único',"S();addEfeito(x,'Multiplexação espacial','b',0,0,true);x.habs[0]={nome:'Raio',tipo:'Dano',d:10,custo:0,qa:1};mHab(x,0);const a=UI.hab.qa;UI.modal=null;x.habs[0]={nome:'Leque',tipo:'Dano',d:10,custo:0,qa:2};mHab(x,0);return [a,UI.hab.qa]",[99,2])
check('multiplexação com duração fica',"S();addEfeito(x,'Multiplexação espacial','b',2,0);x.habs[0]={nome:'Raio',tipo:'Dano',d:10,custo:0,qa:1};executarHab0({de:x.id,i:0,alvos:[{id:y.id,ok:true}],efs:[]});return x.ef.map(f=>f.nome)",['Multiplexação espacial'])

# Ordem de turno
check('troca de linha no meio da rodada não pula ninguém',"S();VEZ(z);x.pos='tras';return [atual().nome,SEQ(3)]",['Aliada',['Quarto','Alvo','Aliada']])
check('quem age e vai para a retaguarda termina o turno',"S();VEZ(z);z.pos='tras';const a=atual().nome;return [a,SEQ(3)]",['Aliada',['Quarto','Alvo','Índigo']])
check('deslocar no meio da rodada não pula ninguém',"S();VEZ(z);addEfeito(x,'Deslocar','d',0,0);return atual().nome",'Aliada')
check('deslocado volta no fim do próximo turno',"S();VEZ(x);addEfeito(w,'Deslocar','d',0,0);const p=w.pos;proximoTurno();proximoTurno();proximoTurno();return [p,w.pos,atual().nome]",['tras','tras','Índigo'])
check('deslocado para a vanguarda volta após agir',"S();w.pos='tras';VEZ(x);addEfeito(w,'Deslocar','d',0,0);const p=w.pos;const s=SEQ(3);return [p,s,w.pos]",['frente',['Aliada','Quarto','Alvo'],'tras'])
check('atraso: ainda não agiu vai para o fim',"S();VEZ(x);addEfeito(z,'Atraso de turno','d',0,0);return [atual().nome,SEQ(3)]",['Índigo',['Quarto','Alvo','Aliada']])
check('atraso: já agiu vale na próxima rodada',"S();VEZ(w);addEfeito(z,'Atraso de turno','d',0,0);return [atual().nome,SEQ(5)]",['Quarto',['Alvo','Índigo','Quarto','Alvo','Aliada']])
check('avanço: age logo depois, sem pular ninguém',"S();VEZ(x);addEfeito(y,'Avanço de turno','b',0,0);return [atual().nome,SEQ(4)]",['Índigo',['Alvo','Aliada','Quarto','Índigo']])
check('avanço vale só na rodada',"S();VEZ(x);addEfeito(y,'Avanço de turno','b',0,0);SEQ(4);return [M.rodada,NOMES(),atual().nome]",[2,['Índigo','Aliada','Quarto','Alvo'],'Índigo'])
check('jogador vê o mesmo turno do mestre',"S();VEZ(z);x.pos='tras';atual();const st=JSON.parse(JSON.stringify(resumoSt()));const m=atual().nome;souMestre=false;try{M.vezId=null;M.vez=0;aplicarSt(Object.assign({},st,{t:Date.now()+1}));return [m,atual().nome]}finally{souMestre=true}",['Aliada','Aliada'])
check('chefe com 2 turnos: troca de linha mantém o 2º turno',"S();y.bossStages=[{turns:2,actions:1,phaseName:'F1'}];y.fase=1;const o=NOMES();const i=ordemAtual().map(c=>c.id).lastIndexOf(y.id);M.vez=i;atual();z.pos='tras';const a=atual();return [o,a.nome,M.vez,ordemAtual().slice(0,M.vez).filter(c=>c.id===y.id).length]",[['Índigo','Aliada','Quarto','Alvo','Alvo'],'Alvo',3,1])
check('nova iniciativa limpa ajustes',"S();VEZ(x);addEfeito(y,'Avanço de turno','b',0,0);rolarIniciativa();return (M.ordAj||[]).length",0)

# Armas
check('marcação III dá +3 de acerto',"S();x.arma={rank:'B',aprim:['Marcação'],d:10,regen:0,tipo:'Corpo a corpo'};hit({dano:'10',tipo:''});mAtaque(z,y.id);roll(10);rolarAtaque();return /Marcação \\+3/.test(UI.atk.res.txt)",True)
check('impacto sem crítico avisa que não atordoa',"S();x.arma={rank:'F',aprim:['Impacto'],d:10,regen:0,tipo:'Corpo a corpo'};hit({dano:'10',tipo:''});return [y.ef.some(f=>f.nome==='Atordoamento'),M.log.some(l=>/Atordoamento não pega/.test(l.t))]",[False,True])

# Armas (terceira review)
ev("""window.AR=(ap,rank,extra)=>{S();x.en={v:50,m:200};x.arma={rank,aprim:Array.isArray(ap)?ap:[ap],d:10,c:0,s:0,regen:5,tipo:'Corpo a corpo'};if(extra)extra()};
window.CU=(alvo,val)=>executarCura0({de:x.id,acao:'basico',tipo:'hp',val:String(val),alvos:[alvo.id],arma:true});""")
check('transfusão III cura o dano inteiro',"AR('Transfusão','B',()=>{x.hp.v=50});hit({dano:'10',tipo:''});return x.hp.v-50",10)
check('transfusão I: a própria cura vale inteira',"AR('Transfusão','F',()=>{x.hp.v=50});hit({dano:'10',tipo:''});return x.hp.v-50",5)
check('transfusão I/II: outras curas caem',"AR('Transfusão','F',()=>{x.hp.v=50});aplicarCura(x,10,'hp');const a=x.hp.v-50;x.arma.rank='D';x.hp.v=50;aplicarCura(x,10,'hp');const b=x.hp.v-50;x.arma.rank='B';x.hp.v=50;aplicarCura(x,10,'hp');return [a,b,x.hp.v-50]",[5,5,10])
check('médico de campo I: repetir o alvo corta pela metade',"AR('Médico de Campo','F',()=>{x.arma.c=20;x.arma.d=0;z.hp.m=200;z.hp.v=20;x.hp.m=200;x.hp.v=20});CU(x,20);const a=x.hp.v-20;CU(z,20);const b=z.hp.v-20;const v=z.hp.v;CU(z,20);return [a,b,z.hp.v-v]",[30,30,10])
check('frágil: margem 19, sem somar com fio afiado',"AR('Frágil','F');const a=margemArma(x);x.arma.aprim=['Frágil','Fio Afiado'];return [a,margemArma(x)]",[19,19])
check('contra-ataque I: bloqueio que anula tudo',"AR('Contra-ataque','F',()=>{x.bloq=30});executarAtaque({de:y.id,alvo:x.id,acao:'basico',ok:true,bloq:true,dano:'10'});return reacDe(x).map(r=>r.t)",['Contra-ataque'])
check('contra-ataque I: esquiva não revida',"AR('Contra-ataque','F');executarAtaque({de:y.id,alvo:x.id,acao:'basico',ok:false,esquivou:true,dano:''});return reacDe(x).length",0)
check('contra-ataque I: bloqueio parcial não revida; II revida',"AR('Contra-ataque','F',()=>{x.bloq=3});executarAtaque({de:y.id,alvo:x.id,acao:'basico',ok:true,bloq:true,dano:'10'});const a=reacDe(x).length;AR('Contra-ataque','D',()=>{x.bloq=3});executarAtaque({de:y.id,alvo:x.id,acao:'basico',ok:true,bloq:true,dano:'10'});return [a,reacDe(x).length]",[0,1])
check('contra-ataque III: dobro e fora do limite',"AR('Contra-ataque','B',()=>{x.bloq=3;x.reacR=M.rodada});executarAtaque({de:y.id,alvo:x.id,acao:'basico',ok:true,bloq:true,dano:'10'});const r=reacDe(x)[0];return r?[r.reacao,r.dobro]:null",[False,True])

# Testes fora de combate e transformação
check('teste fora de combate usa o modificador do livro',"S();return [modTeste(1,'FOR',x),modTeste(2,'FOR',x),modTeste(10,'FOR',x),modTeste(16,'FOR',x)]",[{'b':0,'m':'d'},{'b':0,'m':''},{'b':9,'m':''},{'b':15,'m':'v'}])
check('vantagem racial em teste (Meio-Cetra ESP, Kitsune DES)',"S();x.raca='Meio-Cetra';const a=modTeste(5,'ESP',x).m;x.raca='Kitsune';return [a,modTeste(5,'DES',x).m,modTeste(1,'DES',x).m]",['v','v',''])
check('botão de teste mostra o modificador',"S();UI.livreC=x.id;x.forc=10;const d=document.createElement('div');d.innerHTML=painelLivre();const b=[...d.querySelectorAll('[data-lvtest]')].find(e=>/^FOR/.test(e.dataset.lvtest));return b?[b.dataset.lvtest,b.textContent.trim()]:null",['FOR|9|','FOR +9'])
check('teste fora de combate rola com o modificador',"S();const f=chatEnviar;let got=null;chatEnviar=(t,c)=>{got=[t,c]};try{rolarTeste('FOR',9,'v')}finally{chatEnviar=f}return [/^🎲 Teste de FOR/.test(got[0]),/com vantagem/.test(got[0]),got[1].expr,got[1].tot>=10]",[True,True,'1d20+9',True])
check('transformado ganha +2 na esquiva',"S();x.esquiva='+3';const a=orb.evade(x);addEfeito(x,'Transformado: Fera','b',2,0);return [a,orb.evade(x)]",[3,5])

# Transformação: aprimoramentos automáticos
ev("""window.TF=(desc,extra)=>{S();x.supDesc=desc;x.arma={rank:'F',aprim:[],d:10,c:0,s:0,regen:5,tipo:'Corpo a corpo'};x.en={v:50,m:200};if(extra)extra();addEfeito(x,'Transformado: Fera','b',2,0)};
window.PZ=(l)=>{S();x.pasMan=pasLimpa(l)};""")
check('transf: lê os aprimoramentos do texto',"S();x.supDesc='Força 2: a. Resistência 1: b. Poder 3: c. Movimento Extra: d. Aprimoramento Adicional 2: e';return tfSelDe(x)",{'forca':2,'res':1,'poder':3,'adic':2,'movExtra':1})
check('transf: força e adicional no básico',"TF('Força 2: a. Aprimoramento Adicional 2: b');hit({dano:'10',tipo:''});return loss()",50)
check('transf: ataque empoderado',"TF('Ataque Empoderado: a');hit({dano:'10',tipo:''});return loss()",40)
check('transf: resistência e fantasmagórico',"TF('Resistência 2: a');executarAtaque0({de:y.id,alvo:x.id,acao:'basico',ok:true,dano:'30'});const a=100-x.hp.v;TF('Fantasmagórico: a');executarAtaque0({de:y.id,alvo:x.id,acao:'basico',ok:true,dano:'30'});return [a,100-x.hp.v]",[12,0])
check('transf: perfuração ignora escudo',"TF('Perfuração: a');y.esc=20;hit({dano:'10',tipo:''});return [loss(),y.esc]",[20,20])
check('transf: defesa vital e aura defensiva',"TF('Defesa Vital 2: a. Aura Defensiva: b');hit({dano:'10',tipo:''});return [x.esc,z.esc]",[4,10])
check('transf: impacto brutal e alcance',"TF('Impacto Brutal: a. Alcance Ampliado: b');hit({dano:'10',tipo:''});return [y.ef.some(f=>f.nome==='Atordoamento'),100-w.hp.v,w.ef.some(f=>f.nome==='Atordoamento'),x.en.v]",[True,20,True,60])
check('transf: velocidade e duração base',"TF('Velocidade 2: a');const a=extrasRodada(x);S();x.supDesc='Força 1: a';x.orig=[{id:'parasita',nome:'Parasita',nivel:10}];x.sup={v:5,m:5};mSuprema(x);render();return [a,$('#sDur').value,document.querySelector('[data-tfk=forca]').value]",[6,'2','1'])
check('transf: regeneração por turno e por rodada',"TF('Regeneração 1: a');x.hp.v=50;inicioDaVez(x);const a=x.hp.v-50;TF('Regeneração 3: a');x.hp.v=20;inicioDaVez(x);inicioDaVez(x);return [a,x.hp.v-20]",[5,20])
check('transf: forma instável e pressão',"TF('Forma Instável: a. Pressão Espiritual: b');addEfeito(z,'Lentidão I','d',2,0);hit({dano:'10',tipo:''});return [z.ef.length,y.ef.map(f=>f.nome)]",[0,['Desvantagem']])
check('transf: cura básica dobrada com adicional',"TF('Aprimoramento Adicional 1: a',()=>{x.arma.c=10;x.arma.d=0;z.hp.m=200;z.hp.v=20});executarCura0({de:x.id,acao:'basico',tipo:'hp',val:'10',alvos:[z.id],arma:true});return z.hp.v-20",24)
check('transf: seleção manual vence o texto',"S();x.supDesc='Força 2: a';x.tfSel={res:1};addEfeito(x,'Transformado: Fera','b',2,0);return [tfCfg(x).forca,tfCfg(x).res]",[0,6])

# Passivas manuais
check('passiva: dano, acerto e desvio',"PZ([{nome:'Fúria',dano:5,acerto:2,desvio:1}]);hit({dano:'10',tipo:''});return [loss(),acertoEf(x).b,desvioEf(x).b]",[15,2,1])
check('passiva: redução de dano',"PZ([{nome:'Pele',red:4}]);executarAtaque0({de:y.id,alvo:x.id,acao:'basico',ok:true,dano:'10'});return 100-x.hp.v",6)
check('passiva: regeneração no início do turno',"PZ([{nome:'R',rHP:10,rEN:5,rSP:3}]);x.hp.v=50;x.en={v:10,m:100};x.sp={v:5,m:50};inicioDaVez(x);return [x.hp.v,x.en.v,x.sp.v]",[60,15,8])
check('passiva: acúmulos ao acertar',"PZ([{nome:'Ira',stMax:3,st:0,ganho:'acertar',stDano:4}]);hit({dano:'10',tipo:''});hit({dano:'10',tipo:''});const a=loss();hit({dano:'10',tipo:''});return [x.pasMan[0].st,loss()-a]",[3,18])
check('passiva: efeitos por gatilho',"PZ([{nome:'V',gat:'acertar',gEf:'Envenenamento I',gDur:2},{nome:'E',gat:'atingido',gEf:'Sangramento I',gDur:2}]);hit({dano:'10',tipo:''});executarAtaque0({de:y.id,alvo:x.id,acao:'basico',ok:true,dano:'10'});return y.ef.map(f=>f.nome).sort()",['Envenenamento','Sangramento'])
check('passiva: crítico, vantagem e cura',"PZ([{nome:'C',crit:1,vant:1,cura:5}]);x.habs[0]={nome:'Cura',tipo:'Cura',c:10,custo:0,qa:1};z.hp.m=200;z.hp.v=20;executarHab0({de:x.id,i:0,alvos:[{id:z.id,ok:true}],efs:[]});return [margemCrit(x),modoRol(x),z.hp.v-20]",[19,'v',15])
check('passiva: editor abre, salva e limpa valores',"S();x.habs.push({nome:'Minha Passiva',tipo:'Passiva'});pasModal(x);render();document.querySelector('[data-pf=\"0|dano\"]').value='500';document.querySelector('[data-passave]').click();return [x.pasMan,!!UI.modal]",[[{'nome':'Minha Passiva','on':True,'v2':1,'ev':'sempre','dano':99}],False])
check('passiva: botões de acúmulo na tela de ações',"PZ([{nome:'Ira',stMax:3,st:1}]);mAgir(x);render();document.querySelector('[data-passt$=\"|1\"]').click();return [!!document.querySelector('[data-pasedit]'),x.pasMan[0].st]",[True,2])
check('passiva: pedido do jogador',"S();executarPedido0({op:'pasMan',de:x.id,alvo:x.id,cfg:[{nome:'P',dano:3}]});return x.pasMan",[{'nome':'P','on':True,'dano':3}])

# Armas sem automação antes
check('ocultável: −2 em combate e +5 no primeiro ataque (II)',"AR('Ocultável','F');hit({dano:'10',tipo:''});const a=loss();AR('Ocultável','D');hit({dano:'10',tipo:''});const b=loss();hit({dano:'10',tipo:''});return [a,b,loss()-b]",[8,14,9])
check('silenciosa: −2/−1/0',"const r=[];for(const k of ['F','D','B']){AR('Silenciosa',k);hit({dano:'10',tipo:''});r.push(loss())}return r",[8,9,10])
check('inerte: ignora enfraquecimento e corta buffs',"AR('Inerte','F');addEfeito(x,'Enfraquecimento I','d',2,0);addEfeito(x,'Aumento de dano I','b',2,0);hit({dano:'10',tipo:''});const a=loss();AR('Inerte','D');addEfeito(x,'Aumento de dano II','b',2,0);hit({dano:'10',tipo:''});const b=loss();AR('Inerte','B');addEfeito(x,'Aumento de dano II','b',2,0);addEfeito(x,'Enfraquecimento I','d',2,0);hit({dano:'10',tipo:''});return [a,b,loss()]",[10,15,20])

print('erros JS:',errors[:3])
b.close();pw.stop()
if failed or errors: raise SystemExit(1)
