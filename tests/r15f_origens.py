"""Execute na raiz com Playwright e CHROME apontando para Chromium.
R15j: caminhos do Cavaleiro de Esmeralda, leitura de passivas escritas de vários jeitos e turno extra do domínio em toda a duração."""
from pathlib import Path
exec(Path("tests/r15c.py").read_text().split("\nfailed=[]")[0])
failed=[]
def check(name,s,expected):
    try: got=ev(s)
    except Exception as e: got='ERRO '+str(e).split('\n')[0]
    ok=(expected(got) if callable(expected) else got==expected)
    print(('ok  ' if ok else 'FALHOU ')+name+(f' -> {got!r} (esperado {expected!r})' if not ok else ''))
    ok or failed.append(name)
ev("""window.CAV=(tal)=>{setup('cavaleirosdeesmeralda');x.espirito=4;x.int=3;x.con=2;x.arma={tipo:'ARMA BRANCA',nome:'Espada',d:10,c:8,s:0,rank:'F',aprim:[]};x.talentos=tal||[];M.log=[];render()};
window.LER=t=>{const r=pasLerTexto(t,'P');return r.l.map(p=>[p.ev,p.cond||'',Object.keys(p).filter(k=>!/^(nome|src|auto|on|ev|cond|st)$/.test(k)).sort().join(',')])};""")
# Cavaleiro de Esmeralda
check('cura do cavaleiro: 3×ESP, limpa debuff e +5 de energia',"CAV();z.hp.v=20;addEfeito(z,'Lentidão I','d',2,0);x.en.v=10;executarCura0({de:x.id,alvos:[z.id],tipo:'hp',val:'8',acao:'basico'});return [z.hp.v,z.ef.length,x.en.v]",[40,0,15])
check('recarga de caminho com grau não duplica',"CAV(['CAMINHO DO ENCANTADOR I','CAMINHO DO ESPADACHIM']);x.cdw=[{id:'a',nome:'CAMINHO DO ENCANTADOR I',max:3,r:0},{id:'b',nome:'CAMINHO DO ESPADACHIM',max:3,r:3}];usarTalento(x,talentosDe(x)[0],z);return x.cdw.map(c=>[c.nome,c.r]).sort()",[['CAMINHO DO ENCANTADOR · Grau I',3],['CAMINHO DO ESPADACHIM · Grau 0',2]])
check('talento pronto depois da recarga lê o nome com grau',"CAV(['CAMINHO DO DEFENSOR II']);x.cdw=[{id:'a',nome:'CAMINHO DO DEFENSOR II',max:3,r:2}];return estadoTal(x,talentosDe(x)[0]).txt","2 rod.")
check('Encantador grau I dá duas vantagens',"CAV(['CAMINHO DO ENCANTADOR I']);usarTalento(x,talentosDe(x)[0],z);return z.ef.filter(e=>e.nome==='Vantagem').length",2)
check('Analista grau III: aliados com +10 (Aumento de dano II)',"CAV(['CAMINHO DO ANALISTA III']);const b=danoEf(z);return b.t.some(t=>/Analista III/.test(t))",True)
check('Resistência grau III: uma vez por combate fica com 1 de HP',"CAV(['CAMINHO DA RESISTÊNCIA III']);aplicarDano(x,500,'Verdadeiro','hp',false);const a=x.hp.v;aplicarDano(x,500,'Verdadeiro','hp',false);return [a,x.hp.v<=0]",[1,True])
check('Mago grau I: vantagem em habilidade ofensiva',"CAV(['CAMINHO DO MAGO I']);x.habs=[{nome:'Raio',tipo:'Dano',d:10,custo:0,qa:1}];let m='';const od=d20;window.d20=k=>{m=k;return{n:15,d:[15]}};UI.hab={de:x.id,i:0,efs:[]};abrir(()=>`<div id='hAlvos'><input type='checkbox' checked value='${y.id}'></div>`);try{rolarHab()}finally{UI.modal=null;window.d20=od}return m","v")
# leitura de passivas escritas de vários jeitos
casos=[
 ("Toda vez que derrotar um inimigo, recupera 15 de HP.",[['abate','','rAlvo,rHP,v21']]),
 ("Toda vez que usar um talento, recupera 5 de energia.",[['talento','','rAlvo,rEN,v21']]),
 ("Enquanto estiver na vanguarda, reduz em 3 todo dano recebido.",[['sempre','vanguarda','red']]),
 ("Seus críticos causam o dobro de dano e aplicam Atordoamento.",[['critico','','gEf']]),
 ("Ao esquivar, contra-ataca causando [ 1d6 + Destreza ] de dano no atacante.",[['desviar','','dmg,gAlvo']]),
 ("Inimigos que te atacarem recebem Lentidão I.",[['atingido','','gEf']]),
 ("Se estiver sozinho em campo, recebe Aumento de dano III.",[['sempre','sozinho','gEf']]),
 ("Aliados em campo recebem +3 de dano.",[['sempre','','aura,dano']]),
 ("Quando estiver com o HP cheio, causa +4 de dano.",[['sempre','cheio','dano']]),
 ("Ao acertar um inimigo envenenado, causa 6 de dano verdadeiro.",[['acertar','alvoEf:Envenenamento','dmg,dmgV']]),
 ("Ao receber um debuff, remove ele e ganha 5 de energia (recarga de 3 rodadas).",[['debuffRec','','cd,pur,rEN']]),
 ("Ganha 1 ponto de momento quando esquivar.",[['desviar','','rMO']]),
 ("Paga 10 de HP para causar +15 de dano na próxima habilidade.",[['manual','','ctx,custo,dano,evOrig']]),
 ("Uma vez por combate, ao cair a 0 de HP, recupera 20 de HP.",[['cair','','limC,rHP']]),
 ("Seus ataques ignoram 5 de defesa do alvo.",[['sempre','','acerto']]),
 ("Recebe 2 de redução de dano.",[['sempre','','red']]),
 ("Sempre que aplicar um buff em um aliado, ele recupera 5 de HP.",[['buffApl','','rAlvo,rHP']]),
 ("Quando estiver com metade da energia ou menos, suas habilidades custam 5 a menos.",[['sempre','enMeio','ctx,gEf']]),
 ("Ao ficar com 1/4 da vida, recebe 20 de escudo (uma vez por combate).",[['atingido','quarto','limC,rES']]),
 ("Ao acertar um ataque, aplica Queimadura I. Com 3 acúmulos, o alvo recebe Vulnerabilidade I.",[['acertar','','gEf'],['acertar','','gAlvo,gEf,ganho,stMax,stModo']]),
]
for t,esp in casos:
    check('lê: '+t[:60],"return LER("+repr(t)+")",esp)
check('escala "para cada" avisa que ficou de fora',"return pasLerTexto('Reduz o dano recebido em 2 para cada aliado caído.','P').nao.length",1)
for tp,esp in [('danos','Dano'),('DANO DIRETO','Dano'),('Dano/Debuff','Dano'),('dnao','Dano'),('Curas','Cura'),('Heal','Cura'),('Esculdo','Escudo'),('Dano contínuo','DOT'),('Suporte','Buff'),('Ataque Extra','Ataque extra')]:
    check('tipo de habilidade: '+tp,"return tipoHabTexto("+repr(tp)+")",esp)
check('habilidade com tipo "danos" causa dano e fica com o tipo certo',"S();x.habs=[{nome:'Raio',tipo:'danos',d:15,custo:0,qa:1}];render();const a=y.hp.v;executarHab0({de:x.id,i:0,alvos:[{id:y.id,ok:true}],efs:[]});return [x.habs[0].tipo,a-y.hp.v>=15,x.habs[0].tipoOrig]",['Dano',True,'danos'])
# na mesa
check('aura: aliado ganha o bônus de dano',"S();x.habs=[{nome:'Golpe',tipo:'Dano',d:10,custo:0,qa:1},{nome:'Grito',tipo:'Passiva',desc:'Aliados em campo recebem +3 de dano.'}];z.habs=[];return [pasDe(z).some(p=>p.dano===3),pasDano(z)]",[True,3])
check('condição por efeito no alvo',"HB('Ao acertar um inimigo envenenado, causa 6 de dano verdadeiro.');const a=y.hp.v;hit();const b=y.hp.v;addEfeito(y,'Envenenamento I','d',2,0);hit();return [a-b,b-y.hp.v]",[10,16])
check('ao cair: a passiva dispara',"HB('Uma vez por combate, ao cair a 0 de HP, recupera 20 de HP.');x.hp.v=5;M.log=[];executarAtaque0({de:y.id,alvo:x.id,acao:'basico',ok:true,dano:'10'});return M.log.some(l=>/Passiva Minha.*\+20 de HP/.test(l.t))",True)
check('momento ao esquivar',"HB('Ganha 1 ponto de momento quando esquivar.');x.mom={v:0,m:3};executarAtaque0({de:y.id,alvo:x.id,acao:'basico',ok:false,esquivou:true,dano:'10'});return x.mom.v",1)
check('buff de passiva condicional sai quando a condição deixa de valer',"HB('Quando estiver com metade da energia ou menos, suas habilidades custam 5 a menos.');x.en={v:10,m:30};M.vez=ordemAtual().indexOf(x);inicioDaVez(x);const a=x.ef.some(e=>/Leveza/.test(e.nome));x.en.v=30;inicioDaVez(x);return [a,x.ef.some(e=>/Leveza/.test(e.nome))]",[True,False])
# R15k
check('Mordida Radioativa: o combo não esbarra no limite de ações',"setup('mordidaradioativa');x.habs=[{nome:'Teia',tipo:'Dano',d:10,custo:5,qa:1}];x.en.v=30;M.livre=false;M.c.forEach(c=>c.ini=c===x?40:1);M.vez=ordemAtual().indexOf(x);const l0=limVez(x);executarAtaque({de:x.id,alvo:y.id,acao:'basico',ok:true,dano:'10'});return [l0,limVez(x),comboVivo(x),classificar(x,{op:'hab',hab:{de:x.id,i:0}}).cat]",[1,2,True,'combo'])
check('passiva de redução de recarga',"HB('Ao usar uma habilidade, reduz em 1 a recarga dos talentos.');x.cdw=[{id:'a',nome:'T1',max:3,r:3},{id:'b',nome:'T2',max:2,r:1}];executarHab0({de:x.id,i:0,alvos:[{id:y.id,ok:true}],efs:[]});return x.cdw.map(c=>c.r)",[2,0])
check('ativar passiva de dano pede o alvo',"HB('Paga 5 de HP para causar 10 de dano no alvo.');const k=pasChave(pasDe(x)[0]);return [pasPrecisaAlvo(x,k),(pasEscolheAlvo(x,k),document.querySelectorAll('[data-pasalvo]').length>0)]",[True,True])
check('quando um inimigo age: escudo',"HB('Quando um inimigo agir, ganha 2 de escudo.');const e0=x.esc||0;M.livre=false;registrar(y,{cat:'principal'},{op:'ataque',atk:{acao:'basico'}});return (x.esc||0)-e0",2)
check('aliado escolhido: só liga com ele',"HB('Quando o aliado escolhido agir, recupera 3 de energia.');x.en.v=10;const p=pasDe(x)[0];registrar(z,{cat:'principal'},{op:'ataque'});const a=x.en.v;(x.pasEsc={})[p.src]=z.id;registrar(z,{cat:'principal'},{op:'ataque'});return [a,x.en.v]",[10,13])
check('ao desviar e ao bloquear separados',"HB('Ao desviar, recupera 4 de HP.');x.hp.v=50;executarAtaque0({de:y.id,alvo:x.id,acao:'basico',ok:false,esquivou:true,dano:'5'});const a=x.hp.v;executarAtaque0({de:y.id,alvo:x.id,acao:'basico',ok:false,dano:'5'});return [a,x.hp.v]",[54,54])
check('ao bloquear liga no bloqueio',"HB('Ao bloquear, recupera 4 de HP.');x.hp.v=50;executarAtaque0({de:y.id,alvo:x.id,acao:'basico',ok:true,bloq:true,dano:'2'});return x.hp.v>50",True)
check('condição sem receber dano na rodada',"HB('Ao agir sem ter recebido dano nesta rodada, recupera 5 de energia.');x.en.v=10;registrar(x,{cat:'principal'},{op:'ataque'});const a=x.en.v;aplicarDano(x,3,null,'hp',false);registrar(x,{cat:'principal'},{op:'ataque'});return [a,x.en.v]",[15,15])
check('no fim da rodada',"HB('No fim da rodada, recupera 4 de HP.');x.hp.v=50;fimRodada();return x.hp.v",54)
# R15l
check('troca de vez não recria a tela (mesmo nó do cartão)',"S();render();const k=document.querySelector('#app .tok[data-c]');const id=k&&k.dataset.c;proximoTurno();render();const k2=document.querySelector('#app .tok[data-c=\"'+id+'\"]');return !!k&&k===k2",True)
check('invocação com 2 invocações: cada uma com o seu alvo',"S();x.habs=[{nome:'Lobos',tipo:'Invocação',d:6,custo:0,qa:1,u:2}];mHab(x,0);const qa=UI.hab.qa,n=document.querySelectorAll('#hAlvos input').length;UI.hab.ordem=[y.id,w.id];executarHab0({de:x.id,i:0,alvos:[{id:y.id,ok:true},{id:w.id,ok:true}],efs:[]});UI.modal=null;const v=(x.invs||[]).slice(-2).map(i=>i.alvosInv.map(id=>C(id).nome).join());return [qa,n>0,v]",[2,True,['Alvo','Quarto']])
check('invocação de cura escolhe o aliado',"S();x.habs=[{nome:'Fadas',tipo:'Invocação',c:8,custo:0,qa:1,u:2}];z.hp.v=20;x.hp.v=50;executarHab0({de:x.id,i:0,alvos:[{id:z.id,ok:true},{id:x.id,ok:true}],efs:[]});const f=(x.invs||[]).slice(-2);return [f.map(i=>(C(i.alvosInv[0])||{}).nome),z.hp.v>20]",[['Aliada','Índigo'],True])
# R15m
check('exaustão de energia: a −20 não recupera mais nada no combate',"S();x.en.v=-15;const a=x.en.v;x.en.v-=10;checarEnergia(x,a);x.en.v=ganhaEn(x,30);const b=x.en.v;x.en.v+=40;commit();return [b,x.en.v,x.ef.some(e=>e.nome==='Exaustão (energia)')]",[-25,-25,True])
check('agravado: aliado acima de −máximo não morre e a cura só zera',"S();aplicarDano(z,z.hp.v+z.hp.m-1,null,'hp',false);const st=impedido(z);aplicarCura(z,999,'hp');return [st,morto(z),z.hp.v]",['em estado agravado',False,0])
check('agravado: no −máximo o aliado morre (livro, Morte)',"S();aplicarDano(z,z.hp.v+z.hp.m,null,'hp',false);return [impedido(z),morto(z)]",['morto',True])
check('delírio: aliado acima de −máximo não morre e a cura de sanidade só zera',"S();z.sp={v:5,m:20};aplicarDano(z,24,null,'sp',false);const st=impedido(z);aplicarCura(z,999,'sp');return [st,morto(z),z.sp.v]",['em delírio',False,0])
check('inimigo continua derrotado ao zerar',"S();aplicarDano(w,999,null,'hp',false);return impedido(w)",'derrotado')
# R15n
check('Portador: Sobrecarga aparece na tela de ações e funciona',"setup('portadordereliquia');const k=ctK(x,/^pulsos?$/);mudaCt(x,k,4,true);M.livre=false;M.vez=ordemAtual().indexOf(x);const h=htmlAcoes(x);document.body.insertAdjacentHTML('beforeend','<div id=tt>'+h+'</div>');document.querySelector('#tt [data-pend*=sobrecarga]').click();document.getElementById('tt').remove();const b=document.querySelector('[data-sbok]');b&&b.click();return [/Sobrecarga/.test(h),ctN(x,/^pulsos?$/)]",[True,0])
check('ações de recurso de várias origens aparecem na tela de ações',"const r={};for(const o of ['magohemomante','mutante','bruxa','andarilho','astro','armaduratecnologica','desperto','magobardo','detetive']){setup(o);x.orig[0].nivel=10;x.talentos=(TAL[o]||[]).map(t=>t[0]);contadores(x).forEach(c=>mudaCt(x,c,c.m||10,true));r[o]=/acoes-orig/.test(htmlAcoes(x))}return Object.values(r).every(Boolean)",True)
check('exaustão: com −2× a energia máxima não age',"S();x.en={v:-61,m:30};return [impedido(x),classificar(x,{op:'ataque',atk:{acao:'basico'}}).motivo||'']",lambda g:'exausto' in g[0] and 'exausto' in g[1])
check('Corrente Primordial: bônus 16+2×INT+PDR+nível e custo +5',"setup('magoselvagem');x.orig[0].nivel=10;x.int=3;x.poder=3;x.talentos=['Aprimoramento da Passiva de Origem Corrente Primordial'];const b=bonusOrigem2(x,'hab').find(v=>/Magia/.test(v[0]));return [b&&b[1],custoHab(x,{custo:10,tipo:'Dano'})]",[35,15])
check('Energia Reversa (sanguínea): Rajada com +INT+CON',"setup('magohemomante');x.int=3;x.bloq=2;x.talentos=['Energia Reversa (sangúinea)'];const k=ctK(x,/^hp perdido/);mudaCt(x,k,10,true);window.rolar0=rolar;window.rolar=e=>({t:6,d:[6]});try{const a=y.hp.v;rajada(x);return a-y.hp.v}finally{window.rolar=rolar0}",11)
# R15o
check('editar a ficha mantém tipo e valores das habilidades',"S();x.habs=[{nome:'Raio',tipo:'Dano',d:15,c:0,s:0,qa:2,custo:5,desc:'Um raio.'},{nome:'Pele',tipo:'Passiva',desc:'Reduz o dano recebido em 3.'}];mEditar(x);const t=document.getElementById('fHabs');t.value='Raio = 8\\nPele = 0';const r=lerForm();UI.modal=null;return r.habs.map(h=>[h.nome,h.tipo,h.d||0,h.custo,h.qa||0])",[['Raio','Dano',15,8,2],['Pele','Passiva',0,0,0]])
# R15p · Devoto
ev("""window.DV=(cel,niv=10)=>{setup();x.orig=[{id:'devoto',nome:'Devoto - '+cel,nivel:niv}];x.espirito=4;x.ac={};x.cdw=[];render();rolarIniciativa();M.log=[]};
window.J=()=>{for(let i=0;i<8;i++)window.__pas2.devGanha(x,2,'teste')};window.RD=()=>{fimRodada()};window.CA50=()=>{y.ca=50;y.cd=50};""")
check('Marca do Destino: acerto garantido mesmo errando o dado',"DV('Destino');CA50();const od=d20;window.d20=()=>({n:2,d:[2]});mAtaque(x,y.id);try{rolarAtaque()}finally{window.d20=od}const r=UI.atk.res;UI.modal=null;return [marcado(y),r.ok,/Marca do Destino/.test(r.txt)]".replace('marcado(y)','__jg.marcado(y)'),[True,True,True])
check('Marca do Destino: habilidade também acerta o marcado',"DV('Destino');CA50();x.habs=[{nome:'Raio',tipo:'Dano',d:10,custo:0,qa:1}];const od=d20;window.d20=()=>({n:2,d:[2]});UI.hab={de:x.id,i:0,efs:[]};abrir(()=>`<div id='hAlvos'><input type='checkbox' checked value='${y.id}'></div>`);let r;try{r=rolarHab()}finally{UI.modal=null;window.d20=od}return r.alvos[0].ok",True)
check('15 de Devoção: o Julgamento vem e zera',"DV('Destruição');J();return [valCt(x,ctK(x,/^devocao/)),y.hp.v]",[0,400])
check('Julgamento só a partir do nível 10',"DV('Destruição',5);J();return [valCt(x,ctK(x,/^devocao/)),y.hp.v]",[15,500])
check('Julgamento pela tela de ações com Devoção cheia',"DV('Destruição');x.ac[ctK(x,/^devocao/).key]=15;window.__pas2.execPas2(x,'julg');return y.hp.v",400)
check('Vida: imune à morte e cura final',"DV('Vida');J();x.hp.v=10;aplicarDano(x,999,'Verdadeiro','hp',false);const a=x.hp.v;RD();RD();return [a,x.jg.fim,x.hp.v>1]",[1,1,True])
check('Morte: ação inimiga deixa dano contínuo e morte estende',"DV('Morte');J();const a=x.julgAte;registrar(y,{cat:'acao'});const d=y.ef.filter(e=>e.nome==='Lua Sangrenta').length;w=novoAliado({nome:'Q',lado:'i',hp:{m:10,v:10}});M.c.push(w);aplicarDano(w,50,'Verdadeiro','hp',false);return [d,x.julgAte-a,y.ef.find(e=>e.nome==='Toque da morte').st]",[1,1,5])
check('Criação: General ataca, revida e some no fim',"DV('Criação');J();const g=x.invs[0];const a=y.hp.v;executarAtaque0({de:y.id,alvo:g.id,acao:'basico',ok:true,dano:'30'});const b=[500-a,a-y.hp.v,g.hp.v===g.hp.m];RD();RD();return b.concat([(x.invs||[]).length])",[48,24,True,0])
check('Ordem: HP não desce abaixo da energia do devoto',"DV('Ordem');x.en.v=20;J();z.hp.v=50;aplicarDano(z,100,'Verdadeiro','hp',false);return z.hp.v",20)
check('Caos: +7 de dano, acerto garantido e dano devolvido dobrado',"DV('Caos');J();CA50();const b=danoEf(z).b;aplicarDano(z,10,'Verdadeiro','hp',false);const a=y.hp.v;RD();return [b>=7,a-y.hp.v]",[True,20])
check('Espaço: dobro de alvos e volta ao normal',"DV('Espaço');z.habs=[{nome:'Onda',tipo:'Dano',d:5,qa:2}];J();const a=z.habs[0].qa;RD();RD();return [a,z.habs[0].qa]",[4,2])
check('Tempo: 5 turnos, sem custo e os outros parados',"DV('Tempo');x.habs=[{nome:'Raio',tipo:'Dano',d:10,custo:9,qa:1}];x.cdw=[{id:'a',nome:'T',max:3,r:3}];J();return [custoHab(x,x.habs[0]),x.cdw[0].r,!!impedido(z),!!x.extra,x.extraMais]",[0,0,True,True,4])
check('Liberdade: limpa debuffs, metade do custo e ignora novos',"DV('Liberdade');z.ef.push({id:'q',nome:'Lentidão I',g:'d',dur:2,st:0,conta:'r'});z.habs=[{nome:'Raio',tipo:'Dano',d:10,custo:10,qa:1}];J();addEfeito(z,'Lentidão II','d',2,0);return [z.ef.length,custoHab(z,z.habs[0])]",[0,5])
check('Destino: todos marcados e aliados com defesa e energia',"DV('Destino');w=novoAliado({nome:'Q',lado:'i',hp:{m:10,v:10}});M.c.push(w);J();return [__jg.marcado(y),__jg.marcado(w),z.ef.map(e=>e.nome).sort()]",[True,True,['Aumento de defesa II','Regeneração de energia II']])
check('Favores em habilidades: Destino ganha devoção ao acertar o marcado',"DV('Destino');x.habs=[{nome:'Raio',tipo:'Dano',d:10,custo:0,qa:1}];executarHab0({de:x.id,i:0,alvos:[{id:y.id,ok:true}],efs:[]});return valCt(x,ctK(x,/^devocao/))",1)
check('Favor do Caos: +10 de sanidade',"setup();x.orig=[{id:'devoto',nome:'Devoto - Caos',nivel:10}];x.sp={v:30,m:30};rolarIniciativa();return x.sp.m",40)
check('Favor da Liberdade: desvia com Espírito',"DV('Liberdade');x.esquiva='+0';x.espirito=9;mAtaque(y,x.id);const od=d20;window.d20=()=>({n:10,d:[10]});try{rolarEsquiva()}finally{window.d20=od}const t=UI.atk.res.txt;UI.modal=null;return /\+9/.test(t)",True)
# R15q · passivas de recarga em todos os gatilhos
ev("""window.CDW=()=>{x.cdw=[{id:'a',nome:'T1',max:3,r:3},{id:'b',nome:'T2',max:4,r:2}];x.talentos=['T1','T2']};""")
check('recarga: ao usar habilidade (texto com cooldown)',"HB('Ao usar uma habilidade, reduz o cooldown de talentos em 1 rodada.');CDW();executarHab0({de:x.id,i:0,alvos:[{id:y.id,ok:true}],efs:[]});return x.cdw.map(c=>c.r)",[2,1])
check('recarga: ao acertar ataque',"HB('Ao acertar um ataque, reduz o cooldown de todos os talentos em 1 rodada.');CDW();executarAtaque0({de:x.id,alvo:y.id,acao:'basico',ok:true,dano:'5'});return x.cdw.map(c=>c.r)",[2,1])
check('recarga: ao causar dano, só um talento',"HB('Ao causar dano, reduz em 1 rodada o cooldown de um talento.');CDW();executarAtaque0({de:x.id,alvo:y.id,acao:'basico',ok:true,dano:'5'});return x.cdw.map(c=>c.r)",[2,2])
check('recarga: ao usar talento, só os outros',"HB('Ao usar um talento, o cooldown dos demais talentos diminui em 1.');x.cdw=[{id:'b',nome:'T2',max:4,r:2}];usarTalento(x,{nome:'Golpe Rápido',tipo:'ativo',cd:3,d:''},y);return x.cdw.map(c=>[c.nome,c.r])",[['T2',1],['Golpe Rápido',3]])
check('recarga: ao curar',"HB('Sempre que curar um aliado, diminui a recarga de talentos em 2.');CDW();executarCura0({de:x.id,alvos:[z.id],tipo:'hp',val:'5',acao:'basico'});return x.cdw.map(c=>c.r)",[1,0])
check('recarga: início do turno',"HB('No início do seu turno, reduz o CD de seus talentos em 1.');CDW();M.vez=ordemAtual().indexOf(x);inicioDaVez(x);return x.cdw.map(c=>c.r)",[2,1])
check('recarga: zera ao eliminar',"HB('Ao eliminar um inimigo, zera o cooldown de um talento.');CDW();y.hp.v=3;executarAtaque0({de:x.id,alvo:y.id,acao:'basico',ok:true,dano:'50'});return x.cdw.map(c=>c.r)",[0,2])
check('devoto: talentos fora da vez ganham devoção (2 por rodada)',"DV('Destino');x.talentos=(TAL.devoto||[]).map(t=>t[0]);M.livre=false;M.vez=ordemAtual().findIndex(c=>c.id===y.id);x.dono='uid';const v=()=>valCt(x,ctK(x,/^devocao/));const r=[];['CÉUS EM GUERRA','IRA CELESTIAL','CHAMADO divino'].forEach((n,i)=>{UI.pedidos=[{pid:'q'+i,de:x.id,alvo:y.id,op:'tal',nome:n}];aplicarAuto();r.push(v())});return r",[2,4,4])
check('laboratório não apaga as outras recargas',"entrarTeste();LAB.orig='devoto';LAB.cel='Destino';LAB.niv=10;aplicarOrigemTeste();LAB.aba='tal';render();abrirLab();document.querySelectorAll('[data-labtal]')[1].click();document.querySelectorAll('[data-labtal]')[2].click();const t=testador();const r=[valCt(t,ctK(t,/^devocao/)),t.cdw.map(c=>c.nome).sort()];sairTeste();return r",[4,['CHAMADO divino','IRA CELESTIAL']])
# domínio
ev(Path('tests/dominios.py').read_text().split('ev("""')[1].split('""")')[0].replace('window.setup=','window.setupD='))
check('domínio: ações extras em todas as rodadas',"""setupD({'Avanço de Rodada':1});M.c=[luna,t];luna.ini=30;window.d20=origRoll;M.rodada=1;M.vez=ordemAtual().indexOf(luna);const out=[];let ativou=false;
for(let k=0;k<8;k++){if(atual()===luna){let n=0;if(!ativou){ativou=true;orb.receive(luna,{op:'dominio',pid:'p',alvo:luna.id,de:luna.id,data:{d:'5',rounds:3,freq:1,ids:[[t.id],[]]}})}for(let j=0;j<8;j++){if(classificar(luna,{op:'ataque',atk:{de:luna.id,alvo:t.id,acao:'basico'}}).motivo)break;executarAtaque({de:luna.id,alvo:t.id,acao:'basico',ok:true,dano:'1'});n++}out.push(n)}proximoTurno()}return out""",[4,4,4,1])
print('\nfalhas:',len(failed));import sys;sys.exit(1 if failed else 0)
