/* Perdedores · Mecânicas de inimigos e chefes (dossiê de dezembro de 2026).
   47 módulos em 8 famílias, aplicados pela mesa, mais gatilhos manuais do mestre para qualquer inimigo.
   Camada por cima da mesa: não remove nada do que já existe. */
(function(){
"use strict";
const W=window,D=document;
if(W.__mec37)return;

/* ───────────── catálogo ───────────── */
const TIPOS=["Cortante","Perfurante","Concussivo","Fogo","Gelo","Vento","Terra","Elétrico","Sombra","Luz","Plasmático","Cósmico","Químico","Mental","Espiritual","Sagrado","Amaldiçoado"];
const FAM={A:"Defesas condicionais",B:"Janela de dano",C:"Pressão e tempo",D:"Alvos e posição",E:"Adds e invocações",F:"Recursos e contadores",G:"Comportamento",H:"Cooperação"};
/* p: parâmetros [chave, rótulo, tipo, padrão]; tipos: n (número), t (texto), tipos (lista de tipos), ef (efeito), lista (texto separado por vírgula) */
const CAT={
 A1:{n:"Invulnerável por vínculo",w:3,a:"auto",r:"Não recebe dano enquanto um alvo vinculado estiver de pé.",v:"Derrubar o vínculo.",p:[["alvos","Nomes dos vínculos (parte do nome, separados por vírgula)","lista","Cristal"],["objetos","Criar como objeto de cenário (quantos)","n",0],["hpObj","HP de cada objeto","n",0]]},
 A2:{n:"Escudo de tipo",w:2,a:"auto",r:"Escudo próprio que só cai com os tipos escolhidos; outros tipos não passam enquanto ele existir.",v:"Usar o tipo certo.",p:[["tipos","Tipos que quebram","tipos","Fogo"],["mult","Escudo (× dano básico)","n",3]]},
 A3:{n:"Barreira de limiar",w:3,a:"auto",r:"Abaixo da metade do HP ergue uma barreira (uma vez por fase). Se ela não cair em 2 rodadas, o que sobrar vira HP.",v:"Quebrar a barreira em 2 rodadas.",p:[["mult","Barreira (× dano básico)","n",4],["rodadas","Rodadas para quebrar","n",2]]},
 A4:{n:"Ponto fraco",w:2,a:"auto",r:"Recebe metade do dano até ficar Exposto; exposto, recebe o dobro.",v:"Aplicar [Exposto].",p:[]},
 A5:{n:"Postura",w:2,a:"auto",r:"Cada golpe de um tipo de fraqueza tira 1 ponto de postura. Zerada: perde a próxima ação e recebe o dobro de dano até o fim da rodada.",v:"Atacar com as fraquezas.",p:[["pontos","Pontos de postura","n",4]]},
 A6:{n:"Limiar de fase",w:3,a:"auto",r:"Não passa do limiar de HP até a condição ser cumprida (placas, ritual ou gatilho do mestre).",v:"Cumprir a condição.",p:[["limiar","Limiar (fração do HP da fase)","n",0.5],["cond","Condição (texto)","t","Ocupar as placas"]]},
 A7:{n:"Partes",w:3,a:"auto",r:"Partes com HP próprio. Cada parte viva aumenta o bloqueio do inimigo; partes podem renascer.",v:"Quebrar as partes.",p:[["nome","Nome da parte","t","Cabeça"],["qtd","Quantidade","n",3],["hpFr","HP de cada (fração do HP)","n",0.1],["bloq","Bloqueio por parte viva","n",2],["renasce","Renasce em dobro se não for destruída por (tipo, vazio = não renasce)","t",""],["max","Máximo de partes","n",6]]},
 A8:{n:"Imparável",w:2,a:"auto",r:"Ignora Atordoamento, Imobilizar e Deslocar, exceto pelo efeito-chave, que o derruba por 1 ação.",v:"Usar o efeito-chave.",p:[["chave","Efeito-chave (início do nome)","t","Eletrificado"]]},
 A9:{n:"Adaptação",w:1,a:"auto",r:"Depois de 3 golpes do mesmo tipo na rodada, passa a resistir a ele (máximo 3 tipos).",v:"Variar os tipos de dano.",p:[]},
 A10:{n:"Carapaça",w:2,a:"auto",r:"Reduz cada golpe num valor fixo; um golpe acima do limiar quebra a carapaça até o fim da rodada.",v:"Golpes grandes.",p:[["red","Redução (× dano básico)","n",0.33],["limiar","Limiar de quebra (× dano básico)","n",2]]},
 B1:{n:"Fase de dano",w:3,a:"auto",r:"Imune até a tarefa ser cumprida; então fica vulnerável por algumas rodadas e recebe o dobro de dano.",v:"Cumprir a tarefa e guardar o dano para a janela.",p:[["rodadas","Rodadas de janela","n",2],["cond","Tarefa (texto)","t","Destruir os pilares"]]},
 B2:{n:"Atordoamento por mecânica",w:2,a:"auto",r:"Um golpe do tipo-gatilho acima do limiar o derruba: perde a próxima ação e fica Exposto.",v:"Achar o gatilho.",p:[["tipo","Tipo-gatilho","tipos","Elétrico"],["limiar","Limiar (× dano básico)","n",2]]},
 B3:{n:"Último suspiro",w:2,a:"auto",r:"Ao cair na última fase, fica de pé por 2 rodadas com pouco HP. Se não cair, recupera um quarto do HP.",v:"Guardar dano para o fim.",p:[["rodadas","Rodadas","n",2]]},
 B4:{n:"Interlúdio",w:3,a:"auto",r:"Na metade do HP sai de campo (imune) e deixa adds; volta mais forte se eles sobreviverem.",v:"Limpar os adds.",p:[["adds","Adds (nomes da biblioteca)","lista","Capanga"],["qtd","Quantidade de cada","n",2],["rodadas","Rodadas fora","n",2]]},
 B5:{n:"Sobrecarga",w:2,a:"auto",r:"Ganha 1 carga por ação; com 5 anuncia o golpe enorme. Controles e golpes grandes tiram carga.",v:"Controlar as cargas.",p:[["max","Cargas para o golpe","n",5]]},
 C1:{n:"Relógio de fúria",w:3,a:"auto",r:"Na rodada escolhida anuncia; na seguinte, golpe em todos. Repete a cada 2 rodadas. Nunca mata sozinho: é só um golpe enorme.",v:"Matar antes ou se preparar.",p:[["rodada","Rodada do aviso","n",6],["mult","Golpe (× dano básico)","n",5]]},
 C2:{n:"Fúria crescente",w:1,a:"auto",r:"Ganha Aumento de dano I na rodada 2, II na 4 e III na 6.",v:"Lutas curtas.",p:[]},
 C3:{n:"Conjuração anunciada",w:2,a:"auto",r:"O mestre anuncia uma habilidade; se o inimigo receber dano acima do limiar ou um controle antes do próximo turno dele, ela é cancelada.",v:"Interromper.",p:[["limiar","Limiar (× dano básico)","n",2]]},
 C4:{n:"Padrão de ataques",w:2,a:"assist",r:"Ciclo fixo de ataques mostrado no card; a mesa avisa qual vem a seguir.",v:"Ler o padrão.",p:[["ciclo","Ciclo (nomes separados por vírgula)","lista","Golpe em área, Golpe único, Fortalecer"]]},
 C5:{n:"Contagem de condenação",w:2,a:"auto",r:"Marca um alvo com contagem 3; chegando a 0 ele sofre um golpe enorme, a menos que outro aliado assuma a marca.",v:"Passar a marca.",p:[["mult","Golpe (× dano básico)","n",4]]},
 C6:{n:"Maré do campo",w:2,a:"auto",r:"Um efeito de campo cresce a cada rodada e fere todos os personagens até a fonte ser desligada.",v:"Desligar a fonte.",p:[["mult","Dano por rodada (× dano básico × rodada)","n",0.25],["fonte","Fonte (texto)","t","As comportas"]]},
 D1:{n:"Golpe pesado",w:2,a:"auto",r:"Botão do mestre: golpe forte no personagem da linha de frente com mais HP.",v:"O defensor segura.",p:[["mult","Golpe (× dano básico)","n",3]]},
 D2:{n:"Dano dividido",w:2,a:"auto",r:"Botão do mestre: golpe dividido entre todos da linha marcada.",v:"Juntar o grupo.",p:[["mult","Golpe total (× dano básico)","n",4]]},
 D3:{n:"Dispersão",w:2,a:"auto",r:"Marca 2 alvos; se os dois estiverem na mesma linha no fim da rodada, ambos sofrem o dobro do dano básico.",v:"Separar frente e retaguarda.",p:[]},
 D4:{n:"Corrente",w:2,a:"auto",r:"Liga dois personagens: o dano em um é copiado no outro. Um golpe acima do limiar quebra a corrente.",v:"Proteger um ou quebrar a corrente.",p:[["limiar","Limiar (× dano básico)","n",2]]},
 D5:{n:"Presa",w:2,a:"assist",r:"Marca o personagem mais ferido no início de cada rodada; o inimigo prefere atacá-lo.",v:"Provocar e roubar a presa.",p:[]},
 D6:{n:"Retaguarda não é segura",w:1,a:"auto",r:"Quem ficar 2 rodadas seguidas na retaguarda é puxado para a frente.",v:"Revezar posições.",p:[]},
 E1:{n:"Ondas",w:2,a:"auto",r:"Invoca inimigos da biblioteca a cada N rodadas, até um máximo em campo.",v:"Controlar os adds.",p:[["adds","Adds (nomes)","lista","Capanga"],["cada","A cada quantas rodadas","n",2],["max","Máximo em campo","n",4]]},
 E2:{n:"Escolta inicial",w:1,a:"auto",r:"Começa o combate com inimigos da biblioteca.",v:"Escolher a ordem.",p:[["adds","Escolta (nomes)","lista","Soldado"],["qtd","Quantidade de cada","n",2]]},
 E3:{n:"Ordem importa",w:2,a:"auto",r:"Cada aliado dele que cai aplica o próximo efeito da lista (no chefe ou nos personagens).",v:"Pensar a ordem.",p:[["lista","Efeitos em ordem (prefixe com 'grupo:' para os personagens)","lista","Vulnerabilidade II, Aumento de dano II"]]},
 E4:{n:"Conselho",w:3,a:"auto",r:"Inimigos com Conselho que caírem voltam com metade do HP se outro membro continuar de pé por 2 rodadas.",v:"Derrubar todos na mesma janela.",p:[]},
 E5:{n:"Sacrifício",w:2,a:"auto",r:"Botão do mestre: consome um add em campo para curar ou ganhar Aumento de dano II.",v:"Matar os adds antes.",p:[["mult","Cura (× dano básico)","n",3]]},
 E6:{n:"Ninho",w:2,a:"auto",r:"Um objeto de cenário gera um add por rodada até ser destruído.",v:"Destruir o ninho.",p:[["nome","Nome do ninho","t","Ninho"],["hp","HP do ninho (× dano básico)","n",4],["adds","Add gerado","lista","Fruto-Pesadelo"],["max","Máximo de adds","n",4]]},
 F1:{n:"Energia como escudo",w:2,a:"auto",r:"Enquanto tiver energia, metade do dano recebido sai da energia.",v:"Drenar energia.",p:[]},
 F2:{n:"Contador",w:1,a:"assist",r:"Contador visível (cabeças, rostos, juros) que o mestre sobe e desce.",v:"Depende da regra.",p:[["nome","Nome do contador","t","Juros"],["ini","Valor inicial","n",0]]},
 F3:{n:"Corrupção do campo",w:2,a:"auto",r:"Cada habilidade dos personagens soma 1 corrupção e cada ataque básico tira 1; com 5, todos sofrem Ruína mental II.",v:"Dosar habilidades.",p:[["max","Corrupção máxima","n",5]]},
 F4:{n:"Roubo de buffs",w:1,a:"auto",r:"Quando ele causa dano, rouba um buff do alvo.",v:"Dissipar ou não depender de buffs.",p:[]},
 G1:{n:"Ação de reação",w:2,a:"assist",r:"Quando um personagem cura ou usa suprema, a mesa avisa que o inimigo pode reagir (1 vez por rodada).",v:"Evitar o gatilho.",p:[]},
 G2:{n:"Evento de cenário",w:2,a:"assist",r:"No início de cada rodada anuncia o próximo evento da lista.",v:"Usar o cenário.",p:[["eventos","Eventos (separados por vírgula)","lista","Desabamento, Chuva de fogo, Maré"]]},
 G3:{n:"Resistência lendária",w:2,a:"auto",r:"Algumas vezes por combate ignora um debuff e perde 1/10 do HP.",v:"Gastar os controles fracos primeiro.",p:[["usos","Usos","n",2]]},
 G4:{n:"Duas formas",w:2,a:"auto",r:"Alterna formas a cada 2 rodadas: uma resiste a físicos, a outra aos demais tipos.",v:"Trocar o tipo de ataque.",p:[]},
 G5:{n:"Reflexo",w:2,a:"auto",r:"Golpes dos tipos escolhidos voltam metade do dano para quem atacou.",v:"Não usar esses tipos.",p:[["tipos","Tipos refletidos","tipos","Elétrico"]]},
 G6:{n:"Fúria por aliado",w:1,a:"auto",r:"Cada aliado dele que cai dá Aumento de dano (I, depois II, depois III).",v:"Derrubá-lo antes.",p:[]},
 H1:{n:"Buff de mecânica",w:3,a:"auto",r:"Só quem derrubou o add-chave nas últimas 2 rodadas consegue feri-lo.",v:"Revezar quem carrega a marca.",p:[["add","Add-chave (nome)","t","Portador da Luz"]]},
 H2:{n:"Relíquia",w:3,a:"assist",r:"Um personagem carrega a relíquia: só ele pode expor o inimigo (botão), e não usa habilidades enquanto carrega.",v:"Proteger quem carrega.",p:[["nome","Nome da relíquia","t","Relíquia"]]},
 H3:{n:"Aura",w:3,a:"auto",r:"Uma aura protege só quem está na mesma linha do objeto da aura; os outros sofrem metade do dano básico por rodada.",v:"Ficar junto da aura.",p:[["nome","Nome da aura","t","Lanterna"]]},
 H4:{n:"Placas",w:3,a:"auto",r:"Objetos que precisam de um personagem cada; todos ocupados na mesma rodada cumprem a condição (Limiar ou Fase de dano).",v:"Dividir o grupo.",p:[["qtd","Quantidade de placas","n",3],["nome","Nome","t","Placa"]]},
};
const TETO={Lacaio:1,Soldado:2,Elite:4,Chefe:6};

/* ───────────── utilidades ───────────── */
const int=v=>Math.round(+v||0);
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
function avg(d){const m=/^(\d+)d(\d+)\s*([+-]\s*\d+)?$/.exec(String(d||"").replace(/\s/g,""));return m?+m[1]*(+m[2]+1)/2+(m[3]?+m[3].replace(/\s/g,""):0):(+d||10)}
const base=a=>Math.max(1,Math.round(avg(a&&a.arma&&a.arma.d)));
const vivo=c=>c&&!fora(c);
const players=()=>todos().filter(c=>c.lado==="a"&&!c.inv&&!c.m37obj&&vivo(c));
const ZERO={final:0,abs:0,p:[],bruto:0};
function faseOk(a,m){return !m.fases||!m.fases.length||m.fases.includes(a.fase||1)}
function mods(a){if(!a||!a.orbMechs)return [];if(!a.m37)a.m37={st:{}};return a.orbMechs.filter(m=>CAT[m.k]&&faseOk(a,m))}
function mod(a,k){return mods(a).find(m=>m.k===k)}
const P=(m,k)=>{const d=(CAT[m.k].p.find(x=>x[0]===k)||[])[3];const v=m.p&&m.p[k];return v===undefined||v===""&&typeof d==="number"?d:v};
const lista=v=>(Array.isArray(v)?v:String(v||"").split(",")).map(x=>String(x).trim()).filter(Boolean);
const st=(a,k)=>{a.m37=a.m37||{st:{}};return a.m37.st[k]=a.m37.st[k]||{}};
const man=a=>(a.m37man=a.m37man||{});
function aviso(t){log("⚠ "+t)}
function fx(a,nome,dur){try{addEfeito(a,nome,/^(Aumento|Resistência|Leveza|Regeneração|Vampirismo)/.test(nome)?"b":"d",dur||1,0,false)}catch(e){}}
function controle(n){return /^(Atordoamento|Imobilizar|Deslocar|Atordoamento verdadeiro)/.test(n)}

/* biblioteca: inimigos prontos + os do mestre */
let LIB=[];
function carregarLib(){fetch("/inimigos/prontos.json?v=40b").then(r=>r.ok?r.json():[]).then(j=>{LIB=Array.isArray(j)?j:[]}).catch(()=>{})}
function meus(){try{return JSON.parse(localStorage.getItem(orbKey("orb_creatures"))||"[]")||[]}catch(e){return []}}
function acharLib(nome){const n=norm(nome);const todosL=[...meus(),...LIB];return todosL.find(t=>norm(t.nome)===n)||todosL.find(t=>norm(t.nome).includes(n))}
function invocar(nome,lado,qtd){
 const t=acharLib(nome);if(!t){aviso("Não achei \""+nome+"\" na biblioteca.");return []}
 const out=[];
 for(let i=0;i<(qtd||1);i++){
  const tipo=k=>String(t[k]||"").split(",").map(x=>elemTipo(x.trim())).filter(Boolean),stat=v=>({m:v,v});
  const a=novoAliado({nome:t.nome+" "+String(todos().filter(c=>c.nome.startsWith(t.nome)).length+1).padStart(2,"0"),lado:lado||"i",sub:t.sub,tipo:t.cat,boss:t.boss,foto:t.photo||t.img||"",orbCreature:true,orbSkills:clone(t.skills||[]),orbPassive:t.passive,orbMechs:clone((t.mechs||[]).filter(m=>!/^E[12]$/.test(m.k))),orbRegen:t.regen,orbImmune:tipo("imm"),res:tipo("res"),fraq:tipo("fraq"),hp:stat(t.hp),en:stat(t.en),sp:stat(t.sp),arma:{nome:"Ataque básico",d:t.basic,aprim:[]}});
  for(const k of ["ca","cd","esc","bloq","iniMod"])a[k]=t[k];
  try{orbBoss.init(a,t)}catch(e){}
  a.ini=rolar("1d20").t+(t.iniMod||0);
  a.m37inv=1;M.c.push(a);out.push(a);
 }
 log(out.length+" × "+t.nome+" entra em combate.");
 return out;
}
function objeto(nome,hp,tipo,dono,extra){
 const a=novoAliado(Object.assign({nome,lado:"i",hp:{m:hp,v:hp},en:{m:0,v:0},sp:{m:0,v:0},sub:"Objeto de cenário"},extra||{}));
 a.m37obj=tipo||"objeto";a.m37dono=dono?dono.id:null;a.ca=a.ca||8;a.cd=0;a.ini=-99;a.ocup=null;
 M.c.push(a);return a;
}

/* ───────────── antes e depois do dano ───────────── */
let PROFUNDO=0;
function imune(t){
 const m=man(t);
 if(m.inv)return "imune (gatilho do mestre)";
 const a1=mod(t,"A1");
 if(a1){const nomes=lista(P(a1,"alvos")).map(norm);const v=todos().filter(c=>c!==t&&vivo(c)&&c.lado===t.lado&&nomes.some(n=>norm(c.nome).includes(n)));if(v.length)return "imune enquanto "+v.map(c=>c.nome).join(", ")+" estiver de pé"}
 const b1=mod(t,"B1");if(b1&&!(st(t,"B1").janela>0))return "imune até: "+P(b1,"cond");
 if(st(t,"B4").fora>0)return "fora de campo (interlúdio)";
 const h1=mod(t,"H1");if(h1){const s=st(t,"H1"),src=orb.attacker;if(!src||!(s.marcas&&s.marcas[src.id]>=M.rodada))return "só quem carrega a marca de "+P(h1,"add")+" o fere"}
 return "";
}
function antes(t,v,kind,res){
 if(!t||PROFUNDO||!(v>0))return v;
 t.m37last=kind;
 const why=imune(t);if(why){log(t.nome+" está "+why+": o dano não entra.");return null}
 const b=base(t),m=man(t);
 /* escudos que dependem de tipo ou valem para tudo */
 const a2=mod(t,"A2"),s2=st(t,"A2");
 if(a2&&s2.v===undefined)s2.v=Math.round(P(a2,"mult")*b);
 const escT=m.escTipo&&m.escTipo.v>0?m.escTipo:(a2&&s2.v>0?{v:s2.v,tipos:lista(P(a2,"tipos")),ref:s2}:null);
 if(escT){
  if(!escT.tipos.some(x=>norm(x)===norm(kind))){log("O escudo de "+escT.tipos.join("/")+" de "+t.nome+" segura o golpe ("+escT.v+" restantes).");return null}
  const abs=Math.min(escT.v,v);escT.v-=abs;if(escT.ref)escT.ref.v=escT.v;v-=abs;
  log("Escudo de "+escT.tipos.join("/")+" de "+t.nome+" absorve "+abs+(escT.v<=0?" e quebra!":" ("+escT.v+" restantes)."));
  if(v<=0)return null;
 }
 const bar=st(t,"A3");if(bar.v>0){const abs=Math.min(bar.v,v);bar.v-=abs;v-=abs;log("Barreira de "+t.nome+" absorve "+abs+(bar.v<=0?" e quebra!":" ("+bar.v+" restantes)."));if(v<=0)return null}
 /* modificadores */
 const a10=mod(t,"A10");if(a10){const s=st(t,"A10");if(v>=P(a10,"limiar")*b&&s.r!==M.rodada){s.r=M.rodada;log("Carapaça de "+t.nome+" quebra até o fim da rodada!")}if(s.r!==M.rodada){const r=Math.round(P(a10,"red")*b);v=Math.max(0,v-r);if(!v){log("A carapaça de "+t.nome+" absorve o golpe.");return null}}}
 if(mod(t,"A4")){if(temEf(t,/^Exposto/)){v*=2;log("Ponto fraco exposto: dano dobrado.")}else v=Math.ceil(v/2)}
 if(st(t,"B1").janela>0||m.janela>0)v*=2;
 const a5=mod(t,"A5");if(a5){const s=st(t,"A5");if(s.v===undefined)s.v=P(a5,"pontos");if(s.q===M.rodada)v*=2;else if((t.fraq||[]).includes(kind)){s.v--;if(s.v<=0){s.q=M.rodada;s.v=P(a5,"pontos");fx(t,"Atordoamento",1);log("Postura de "+t.nome+" quebrada! Perde a próxima ação e recebe o dobro até o fim da rodada.")}else log("Postura de "+t.nome+": "+s.v+"/"+P(a5,"pontos")+".")}}
 if(mod(t,"A9")&&kind){const s=st(t,"A9");if(s.r!==M.rodada){s.r=M.rodada;s.c={}}s.c[kind]=(s.c[kind]||0)+1;if(s.c[kind]===3&&!(t.res||[]).includes(kind)&&(s.n||0)<3){t.res=[...(t.res||[]),kind];s.n=(s.n||0)+1;log(t.nome+" se adapta: passa a resistir a "+kind+".")}}
 if(mod(t,"F1")&&t.en&&t.en.v>0){const h=Math.min(t.en.v,Math.floor(v/2));t.en.v-=h;v-=h;if(h)log(h+" do dano sai da energia de "+t.nome+".")}
 const b2=mod(t,"B2");if(b2&&lista(P(b2,"tipo")).some(x=>norm(x)===norm(kind))&&v>=P(b2,"limiar")*b){fx(t,"Atordoamento",1);fx(t,"Exposto",1);log(t.nome+" é derrubado pela mecânica: perde a próxima ação e fica Exposto.")}
 const c3=st(t,"C3");if(c3.hab){c3.acc=(c3.acc||0)+v;const lim=(mod(t,"C3")?P(mod(t,"C3"),"limiar"):2)*b;if(c3.acc>=lim){log("Conjuração de "+t.nome+" ("+c3.hab+") interrompida!");delete c3.hab}}
 const b5=mod(t,"B5");if(b5&&v>=2*b){const s=st(t,"B5");if(s.c>0){s.c--;log("Golpe forte: "+t.nome+" perde 1 carga ("+s.c+").")}}
 return Math.max(0,Math.round(v));
}
function depois(t,res,antesV,kind,final){
 if(!t||PROFUNDO)return;
 const r=t[res];if(!r)return;
 if(res==="hp"){
  /* barreira de limiar */
  const a3=mod(t,"A3");if(a3&&r.v>0&&r.v<r.m/2){const s=st(t,"A3");if(s.f!==(t.fase||1)){s.f=t.fase||1;s.v=Math.round(P(a3,"mult")*base(t));s.ate=M.rodada+P(a3,"rodadas");aviso(t.nome+" ergue uma barreira de "+s.v+": quebrem em "+P(a3,"rodadas")+" rodadas!")}}
  /* limiar de fase */
  const a6=mod(t,"A6");if(a6&&!st(t,"A6").ok){const lim=Math.ceil(r.m*P(a6,"limiar"));if(r.v<lim&&antesV>=lim){r.v=lim;log(t.nome+" não passa do limiar enquanto não: "+P(a6,"cond")+".")}else if(r.v<lim)r.v=Math.max(r.v,lim)}
  /* interlúdio */
  const b4=mod(t,"B4");if(b4&&r.v>0&&r.v<=r.m/2){const s=st(t,"B4");if(s.f!==(t.fase||1)){s.f=t.fase||1;s.fora=P(b4,"rodadas");s.adds=[];lista(P(b4,"adds")).forEach(n=>s.adds.push(...invocar(n,t.lado,P(b4,"qtd")).map(x=>x.id)));aviso(t.nome+" sai de campo por "+s.fora+" rodadas. Derrubem os adds antes que ele volte!")}}
  /* último suspiro */
  const b3=mod(t,"B3");if(b3&&r.v<=0&&antesV>0&&(t.fase||1)>=(t.fases||1)){const s=st(t,"B3");if(!s.usado){s.usado=1;s.ate=M.rodada+P(b3,"rodadas");r.v=Math.max(1,Math.round(r.m/10));aviso(t.nome+" se recusa a cair: último suspiro com "+r.v+" HP por "+P(b3,"rodadas")+" rodadas!")}}
  /* corrente */
  if(t.m37corr&&final>0){const o=C(t.m37corr.com);const lim=t.m37corr.lim;if(final>=lim){log("A corrente entre "+t.nome+" e "+(o?o.nome:"?")+" se quebra!");if(o)delete o.m37corr;delete t.m37corr}else if(o&&vivo(o)){PROFUNDO++;try{log("Corrente: "+o.nome+" sofre o mesmo dano.");aplicarDano(o,final,kind,"hp",false)}finally{PROFUNDO--}}}
  /* reflexo */
  const g5=mod(t,"G5"),src=orb.attacker;if(g5&&src&&src!==t&&final>0&&lista(P(g5,"tipos")).some(x=>norm(x)===norm(kind))){PROFUNDO++;try{log(t.nome+" reflete metade do golpe em "+src.nome+".");aplicarDano(src,Math.ceil(final/2),kind,"hp",false)}finally{PROFUNDO--}}
  /* roubo de buffs */
  if(src&&mod(src,"F4")&&final>0&&t.lado!==src.lado){const b=(t.ef||[]).filter(e=>e.g==="b");if(b.length){const e=b[Math.floor(Math.random()*b.length)];t.ef=t.ef.filter(x=>x!==e);src.ef.push(Object.assign({},e,{id:novoId()}));log(src.nome+" rouba "+e.nome+" de "+t.nome+".")}}
 }
 if(antesV>0&&r.v<=0&&res==="hp")caiu(t);
}
function caiu(t){
 const killer=orb.attacker;
 todos().forEach(x=>{
  if(x===t||!vivo(x)||!x.orbMechs)return;
  const aliado=x.lado===t.lado&&!t.m37obj;
  const e3=mod(x,"E3");if(e3&&aliado){const s=st(x,"E3"),l=lista(P(e3,"lista"));s.i=s.i||0;const it=l[s.i];if(it){s.i++;const g=/^grupo:/i.test(it),nome=it.replace(/^grupo:\s*/i,"");if(g)players().forEach(p=>fx(p,nome,2));else fx(x,nome,2);log("Ordem importa: "+t.nome+" caiu e "+(g?"os personagens recebem":x.nome+" recebe")+" "+nome+".")}}
  const g6=mod(x,"G6");if(g6&&aliado){const s=st(x,"G6");s.n=Math.min(3,(s.n||0)+1);fx(x,"Aumento de dano "+["I","II","III"][s.n-1],3);log(x.nome+" se enfurece com a queda de "+t.nome+".")}
  const h1=mod(x,"H1");if(h1&&norm(t.nome).includes(norm(P(h1,"add")))&&killer){const s=st(x,"H1");s.marcas=s.marcas||{};s.marcas[killer.id]=M.rodada+1;aviso(killer.nome+" carrega a marca e pode ferir "+x.nome+" até o fim da próxima rodada.")}
  const a1=mod(x,"A1");if(a1&&lista(P(a1,"alvos")).some(n=>norm(t.nome).includes(norm(n)))&&!imune(x))aviso(x.nome+" perdeu o último vínculo: está vulnerável!");
 });
 if(t.m37obj==="parte"){const o=C(t.m37dono);if(o){const a7=mod(o,"A7");const s=st(o,"A7");s.mortas=(s.mortas||[]);const ren=a7&&P(a7,"renasce");if(ren&&norm(t.m37last)!==norm(ren))s.mortas.push(M.rodada);log(o.nome+" perdeu "+t.nome+(ren&&norm(t.m37last)!==norm(ren)?". Sem "+ren+", ela vai renascer em dobro no fim da rodada.":"."));ajustaPartes(o)}}
 if(mod(t,"E4"))st(t,"E4").caiu=M.rodada;
}
function ajustaPartes(o){const a7=mod(o,"A7");if(!a7)return;const vivas=todos().filter(c=>c.m37obj==="parte"&&c.m37dono===o.id&&vivo(c)).length;const s=st(o,"A7");if(s.b0===undefined)s.b0=o.bloq||0;o.bloq=s.b0+vivas*P(a7,"bloq");s.vivas=vivas}

/* ───────────── início de turno, rodada e ações ───────────── */
function inicioTurno(a){
 const c3=st(a,"C3");if(c3.hab&&c3.desde!==M.rodada+"."+M.vez){aviso(a.nome+" solta "+c3.hab+" agora!");delete c3.hab}
 const c4=mod(a,"C4");if(c4){const s=st(a,"C4"),l=lista(P(c4,"ciclo"));if(l.length){s.i=(s.i||0)%l.length;aviso(a.nome+" usa: "+l[s.i]+". Próximo: "+l[(s.i+1)%l.length]+".");s.i++}}
}
function fimRodadaMec(){
 const r=M.rodada;
 todos().slice().forEach(a=>{
  if(!a.orbMechs&&!a.m37man)return;
  const m=man(a);
  if(m.janela>0){m.janela--;if(!m.janela)log("A janela de dano em "+a.nome+" fechou.")}
  if(!vivo(a))return;
  const s3=st(a,"A3");if(s3.v>0&&s3.ate<=r){aplicarCura(a,s3.v,"hp");log("A barreira de "+a.nome+" não caiu a tempo: vira "+s3.v+" de HP.");s3.v=0}
  const b1=st(a,"B1");if(b1.janela>0){b1.janela--;if(!b1.janela)aviso("A fase de dano em "+a.nome+" acabou: está imune de novo.")}
  const b3=st(a,"B3");if(b3.ate&&b3.ate<=r&&vivo(a)){aplicarCura(a,Math.round(a.hp.m/4),"hp");aviso(a.nome+" resistiu ao último suspiro e se recupera!");b3.ate=0}
  const b4=st(a,"B4");if(b4.fora>0){b4.fora--;if(!b4.fora){const v=(b4.adds||[]).map(C).filter(vivo).length;aviso(a.nome+" volta ao combate"+(v?" fortalecido por "+v+" add(s) vivo(s)":"")+".");if(v)fx(a,"Aumento de dano "+(v>=2?"II":"I"),3)}}
  const c1=mod(a,"C1");if(c1){const s=st(a,"C1"),n=P(c1,"rodada");if(!s.prox&&r>=n){s.prox=r+1;aviso(a.nome+" prepara um golpe devastador para a próxima rodada!")}else if(s.prox&&r>=s.prox){const d=Math.round(P(c1,"mult")*base(a));aviso(a.nome+" solta o golpe devastador!");orb.source(a,()=>players().forEach(p=>aplicarDano(p,d,null,"hp",false)));s.prox=r+2;aviso("O próximo vem em 2 rodadas.")}}
  if(mod(a,"C2")){const lv={2:"I",4:"II",6:"III"}[r];if(lv){fx(a,"Aumento de dano "+lv,99);log(a.nome+" fica mais furioso (Aumento de dano "+lv+").")}}
  const c5=st(a,"C5");if(c5.alvo){c5.n--;const t=C(c5.alvo);if(c5.n<=0){if(t&&vivo(t)){const d=Math.round((mod(a,"C5")?P(mod(a,"C5"),"mult"):4)*base(a));aviso("A condenação de "+a.nome+" cai sobre "+t.nome+"!");orb.source(a,()=>aplicarDano(t,d,null,"hp",false))}delete c5.alvo}else aviso("Condenação em "+(t?t.nome:"?")+": "+c5.n+" rodada(s).")}
  const c6=mod(a,"C6");if(c6&&!st(a,"C6").off){const s=st(a,"C6");s.n=(s.n||0)+1;const d=Math.max(1,Math.round(P(c6,"mult")*base(a)*s.n));log("A maré de "+a.nome+" sobe ("+s.n+"): todos sofrem "+d+". Fonte: "+P(c6,"fonte")+".");orb.source(a,()=>players().forEach(p=>aplicarDano(p,d,null,"hp",false)))}
  const d3=st(a,"D3");if(d3.alvos&&d3.alvos.length===2){const [x,y]=d3.alvos.map(C);if(x&&y&&vivo(x)&&vivo(y)&&(x.pos==="tras")===(y.pos==="tras")){const d=2*base(a);aviso("Dispersão falhou: "+x.nome+" e "+y.nome+" na mesma linha!");orb.source(a,()=>{aplicarDano(x,d,null,"hp",false);aplicarDano(y,d,null,"hp",false)})}else log("Dispersão evitada.");delete d3.alvos}
  if(mod(a,"D5")){const p=players().sort((x,y)=>x.hp.v/x.hp.m-y.hp.v/y.hp.m)[0];if(p){st(a,"D5").alvo=p.id;aviso(a.nome+" escolhe a presa: "+p.nome+".")}}
  if(mod(a,"D6"))players().forEach(p=>{p.m37tras=p.pos==="tras"?(p.m37tras||0)+1:0;if(p.m37tras>=2){p.pos="frente";p.m37tras=0;log(a.nome+" puxa "+p.nome+" para a linha de frente.")}});
  const e1=mod(a,"E1");if(e1){const s=st(a,"E1");s.c=(s.c||0)+1;if(s.c>=P(e1,"cada")){s.c=0;const nomes=lista(P(e1,"adds")),emCampo=todos().filter(c=>vivo(c)&&c.lado===a.lado&&nomes.some(n=>norm(c.nome).includes(norm(n)))).length;if(emCampo<P(e1,"max")){aviso("Nova onda de "+a.nome+"!");invocar(nomes[Math.floor(Math.random()*nomes.length)],a.lado,1)}}}
  const e6=mod(a,"E6");if(e6){const n=todos().find(c=>c.m37obj==="ninho"&&c.m37dono===a.id&&vivo(c));const nomes=lista(P(e6,"adds"));if(n&&nomes.length){const ativos=todos().filter(c=>vivo(c)&&c.lado===a.lado&&nomes.some(x=>norm(c.nome).includes(norm(x)))).length;if(ativos<P(e6,"max")){log(n.nome+" gera um add.");invocar(nomes[0],a.lado,1)}}}
  const g2=mod(a,"G2");if(g2){const s=st(a,"G2"),l=lista(P(g2,"eventos"));if(l.length){s.i=(s.i||0)%l.length;aviso("Evento de cenário ("+a.nome+"): "+l[s.i]+".");s.i++}}
  if(mod(a,"G4")){const s=st(a,"G4");if(!s.res0)s.res0=(a.res||[]).slice();if(r%2===0){s.forma=s.forma==="fisica"?"magica":"fisica";const fis=["Cortante","Perfurante","Concussivo"];a.res=s.forma==="fisica"?[...new Set([...s.res0,...fis])]:[...new Set([...s.res0,...TIPOS.filter(x=>!fis.includes(x))])];aviso(a.nome+" muda de forma: agora resiste a "+(s.forma==="fisica"?"dano físico":"dano não físico")+".")}}
  const a7=mod(a,"A7");if(a7){const s=st(a,"A7");const ren=(s.mortas||[]).filter(x=>x===r-1||x===r).length;if(ren){const vivas=todos().filter(c=>c.m37obj==="parte"&&c.m37dono===a.id&&vivo(c)).length;const novas=Math.min(2*ren,P(a7,"max")-vivas);for(let i=0;i<novas;i++)objeto(P(a7,"nome")+" "+(vivas+i+1),Math.max(1,Math.round(a.hp.m*P(a7,"hpFr"))),"parte",a);if(novas>0)aviso(a.nome+": "+novas+" "+P(a7,"nome").toLowerCase()+"(s) renascem!")}s.mortas=[];ajustaPartes(a)}
  const h3=mod(a,"H3");if(h3){const au=todos().find(c=>c.m37obj==="aura"&&c.m37dono===a.id&&vivo(c));const linha=au?(au.pos==="tras"?"tras":"frente"):null;const d=Math.ceil(base(a)/2);const fora_=players().filter(p=>!linha||(p.pos==="tras"?"tras":"frente")!==linha);if(fora_.length){log("Fora da aura de "+P(h3,"nome")+": "+fora_.map(p=>p.nome).join(", ")+" sofrem "+d+".");orb.source(a,()=>fora_.forEach(p=>aplicarDano(p,d,null,"hp",false)))}}
  if(mod(a,"H4"))todos().filter(c=>c.m37obj==="placa"&&c.m37dono===a.id).forEach(c=>c.ocup=null);
 });
 /* conselho */
 const cons=todos().filter(a=>mod(a,"E4"));
 cons.forEach(a=>{const s=st(a,"E4");if(!vivo(a)&&s.caiu&&r-s.caiu>=2&&cons.some(o=>o!==a&&vivo(o))){a.hp.v=Math.round(a.hp.m/2);s.caiu=0;aviso("Conselho: "+a.nome+" volta com metade do HP!")}});
}
function aoAgir(a,e,o){
 if(!a||!e||e.cat==="livre")return;
 if(a.lado==="a"&&!a.inv){
  todos().forEach(x=>{
   const f3=mod(x,"F3");if(f3&&vivo(x)){const s=st(x,"F3");s.v=s.v||0;const hab=/hab|sup|tal/i.test(o&&o.op||"");s.v=Math.max(0,s.v+(hab?1:-1));if(s.v>=P(f3,"max")){aviso("Corrupção do campo de "+x.nome+" transborda: todos sofrem Ruína mental II.");players().forEach(p=>fx(p,"Ruína mental II",2));s.v=0}}
   if(mod(x,"G1")&&vivo(x)&&/cura|sup/i.test(o&&o.op||"")){const s=st(x,"G1");if(s.r!==M.rodada){s.r=M.rodada;aviso(x.nome+" pode reagir a "+a.nome+" agora (ação de reação).")}}
  });
 }
 const b5=mod(a,"B5");if(b5){const s=st(a,"B5");s.c=(s.c||0)+1;if(s.c>=P(b5,"max")){aviso(a.nome+" está sobrecarregado: o próximo ataque é um golpe enorme (3× o dano básico).");s.c=0}else log(a.nome+": "+s.c+"/"+P(b5,"max")+" cargas.")}
}
/* preparar inimigo ao entrar em campo */
function preparar(a){
 if(!a||!a.orbMechs||a.m37prep)return;a.m37prep=1;a.m37={st:{}};
 const ms=a.orbMechs.filter(m=>CAT[m.k]);
 for(const m of ms){
  if(m.k==="E2")lista(P(m,"adds")).forEach(n=>invocar(n,a.lado,P(m,"qtd")));
  if(m.k==="A1"&&P(m,"objetos")>0)for(let i=0;i<P(m,"objetos");i++)objeto(lista(P(m,"alvos"))[0]+" "+(i+1),Math.max(1,P(m,"hpObj")||Math.round(base(a)*4)),"vinculo",a);
  if(m.k==="A7"){for(let i=0;i<P(m,"qtd");i++)objeto(P(m,"nome")+" "+(i+1),Math.max(1,Math.round(a.hp.m*P(m,"hpFr"))),"parte",a);ajustaPartes(a)}
  if(m.k==="E6")objeto(P(m,"nome"),Math.max(1,Math.round(P(m,"hp")*base(a))),"ninho",a);
  if(m.k==="H3")objeto(P(m,"nome"),Math.max(1,Math.round(base(a)*3)),"aura",a);
  if(m.k==="H4")for(let i=0;i<P(m,"qtd");i++)objeto(P(m,"nome")+" "+(i+1),9999,"placa",a,{imortal:true});
  if(m.k==="G3")st(a,"G3").usos=P(m,"usos");
  if(m.k==="F2")st(a,"F2").v=P(m,"ini");
 }
}
function ocupar(placa,quem){
 placa.ocup=quem.id;log(quem.nome+" ocupa "+placa.nome+" (gasta a ação).");
 const dono=C(placa.m37dono);if(!dono)return;
 const placas=todos().filter(c=>c.m37obj==="placa"&&c.m37dono===dono.id);
 if(placas.every(c=>c.ocup)){
  if(mod(dono,"A6")){st(dono,"A6").ok=1;aviso("Placas ocupadas: o limiar de "+dono.nome+" caiu!")}
  if(mod(dono,"B1")){st(dono,"B1").janela=P(mod(dono,"B1"),"rodadas");aviso("Placas ocupadas: fase de dano em "+dono.nome+" por "+st(dono,"B1").janela+" rodadas!")}
 }
}

/* ───────────── selos no card ───────────── */
function selos(a){
 const out=selos0(a);
 try{if(typeof ocultoInim==="function"&&ocultoInim(a))return out.map(([c,t])=>[c,t.replace(/ · \d+( restantes)?/g,"").replace(/ · \d+\/\d+/g,"")])}catch(e){}
 return out;
}
function selos0(a){
 const out=[],m=man(a);
 if(a.m37obj){out.push(["obj",{vinculo:"Vínculo",parte:"Parte",ninho:"Ninho",aura:"Aura",placa:"Placa"}[a.m37obj]||"Objeto"]);if(a.m37obj==="placa")out.push(["ok",a.ocup?"Ocupada por "+((C(a.ocup)||{}).nome||"?"):"Livre"]);return out}
 const im=imune(a);if(im)out.push(["imune","Imune · "+im]);
 if(m.janela>0||st(a,"B1").janela>0)out.push(["janela","Janela de dano · "+(m.janela||st(a,"B1").janela)+" rodada(s)"]);
 if(m.escTipo&&m.escTipo.v>0)out.push(["esc","Escudo de "+m.escTipo.tipos.join("/")+" · "+m.escTipo.v]);
 for(const md of mods(a)){
  if(md.oculto&&!souMestre)continue;const s=st(a,md.k);
  switch(md.k){
   case"A2":if(s.v===undefined)s.v=Math.round(P(md,"mult")*base(a));if(s.v>0)out.push(["esc","Escudo de "+lista(P(md,"tipos")).join("/")+" · "+s.v]);break;
   case"A3":if(s.v>0)out.push(["esc","Barreira · "+s.v+" · até a rodada "+s.ate]);break;
   case"A4":out.push(["fraco",temEf(a,/^Exposto/)?"Ponto fraco EXPOSTO":"Ponto fraco protegido"]);break;
   case"A5":out.push(["post","Postura · "+(s.v===undefined?P(md,"pontos"):s.v)+"/"+P(md,"pontos")]);break;
   case"A6":if(!s.ok)out.push(["imune","Limiar · "+P(md,"cond")]);break;
   case"A7":out.push(["post",P(md,"nome")+"s · "+(s.vivas||0)]);break;
   case"A8":out.push(["imune","Imparável · só "+P(md,"chave")]);break;
   case"A10":out.push(["esc",s.r===M.rodada?"Carapaça quebrada":"Carapaça"]);break;
   case"B3":if(s.ate)out.push(["imune","Último suspiro · até a rodada "+s.ate]);break;
   case"B5":out.push(["post","Cargas · "+(s.c||0)+"/"+P(md,"max")]);break;
   case"C1":out.push(["furia",s.prox?"Golpe devastador na rodada "+s.prox:"Fúria na rodada "+(P(md,"rodada")+1)]);break;
   case"C3":if(s.hab)out.push(["furia","Conjurando · "+s.hab]);break;
   case"C4":{const l=lista(P(md,"ciclo"));if(l.length)out.push(["post","Próximo · "+l[(s.i||0)%l.length]]);break}
   case"C5":if(s.alvo)out.push(["furia","Condenação · "+((C(s.alvo)||{}).nome||"?")+" · "+s.n]);break;
   case"C6":out.push(["furia",s.off?"Maré desligada":"Maré · "+(s.n||0)]);break;
   case"D5":if(s.alvo)out.push(["post","Presa · "+((C(s.alvo)||{}).nome||"?")]);break;
   case"F2":out.push(["post",P(md,"nome")+" · "+(s.v||0)]);break;
   case"F3":out.push(["post","Corrupção · "+(s.v||0)+"/"+P(md,"max")]);break;
   case"G3":out.push(["imune","Resistência lendária · "+(s.usos===undefined?P(md,"usos"):s.usos)]);break;
   case"G4":if(s.forma)out.push(["post","Forma "+(s.forma==="fisica"?"física":"mística")]);break;
   case"H1":out.push(["imune","Marca de "+P(md,"add")]);break;
   case"H2":if(s.com)out.push(["post",P(md,"nome")+" · "+((C(s.com)||{}).nome||"?")]);break;
   default:out.push(["mec",CAT[md.k].n]);
  }
 }
 return out;
}

/* ───────────── painel do mestre (gatilhos manuais) ───────────── */
function painel(a){
 const ps=players(),opP=ps.map(p=>`<option value="${p.id}">${esc(p.nome)}</option>`).join("");
 const nomesLib=[...new Set([...meus(),...LIB].map(t=>t.nome))].sort((x,y)=>x.localeCompare(y,"pt-BR"));
 const m=man(a),ms=mods(a);
 const linhas=ms.map(md=>`<li><b>${md.k} · ${esc(CAT[md.k].n)}</b> <small>${esc(CAT[md.k].r)}</small></li>`).join("");
 abrir(()=>`<h3>Mecânicas · ${esc(a.nome)}</h3>
 ${ms.length?`<ul class="m37-lista">${linhas}</ul>`:'<p class="muted small">Sem mecânicas fixas. Os gatilhos abaixo funcionam em qualquer inimigo.</p>'}
 <div class="m37-sels">${selos(a).map(([c,t])=>`<span class="m37s ${c}">${esc(t)}</span>`).join("")}</div>
 <h4>Gatilhos</h4><div class="m37-grid">
 <button class="b" data-m37="ver" data-c="${a.id}">${a.ver?"Esconder números dos jogadores":"Mostrar números aos jogadores"}</button>
 <button class="b" data-m37="inv" data-c="${a.id}">${m.inv?"Tirar invulnerabilidade":"Deixar invulnerável"}</button>
 <button class="b" data-m37="janela" data-c="${a.id}" data-n="1">Abrir janela de dano (1 rodada)</button>
 <button class="b" data-m37="janela" data-c="${a.id}" data-n="2">Abrir janela de dano (2 rodadas)</button>
 <button class="b" data-m37="expor" data-c="${a.id}">Expor (ponto fraco)</button>
 <button class="b" data-m37="barreira" data-c="${a.id}">Erguer barreira agora</button>
 <button class="b" data-m37="liberar" data-c="${a.id}">Cumprir condição (limiar / fase de dano)</button>
 <button class="b" data-m37="interludio" data-c="${a.id}">${st(a,"B4").fora>0?"Voltar do interlúdio":"Sair de campo (interlúdio)"}</button>
 <button class="b" data-m37="anunciarGolpe" data-c="${a.id}">Golpe devastador na próxima rodada</button>
 </div>
 <h4>Escudo de tipo</h4><div class="row"><input id="m37ev" type="number" min="1" value="${3*base(a)}" style="width:90px"><select id="m37et">${TIPOS.map(t=>`<option>${t}</option>`).join("")}</select><button class="b" data-m37="escTipo" data-c="${a.id}">Aplicar escudo</button></div>
 <h4>Conjuração anunciada</h4><div class="row"><input id="m37cj" placeholder="Nome da habilidade" value="${esc((a.orbSkills||[]).filter(s=>!s.basic).map(s=>s.name)[0]||"")}"><button class="b" data-m37="conjurar" data-c="${a.id}">Anunciar</button></div>
 <h4>Alvos</h4><div class="row"><select id="m37p1">${opP}</select><select id="m37p2">${opP}</select></div>
 <div class="m37-grid"><button class="b" data-m37="pesado" data-c="${a.id}">Golpe pesado (3×) na frente</button>
 <button class="b" data-m37="dividido" data-c="${a.id}" data-l="frente">Dano dividido na frente (4×)</button>
 <button class="b" data-m37="dividido" data-c="${a.id}" data-l="tras">Dano dividido na retaguarda (4×)</button>
 <button class="b" data-m37="dispersao" data-c="${a.id}">Dispersão nos dois escolhidos</button>
 <button class="b" data-m37="corrente" data-c="${a.id}">Corrente entre os dois</button>
 <button class="b" data-m37="condenar" data-c="${a.id}">Condenar o primeiro (3 rodadas)</button>
 <button class="b" data-m37="presa" data-c="${a.id}">Marcar o primeiro como presa</button>
 <button class="b" data-m37="marca" data-c="${a.id}">Dar marca / relíquia ao primeiro</button>
 <button class="b" data-m37="consumir" data-c="${a.id}">Consumir um add (cura 3×)</button>
 <button class="b" data-m37="roubar" data-c="${a.id}">Roubar buff do primeiro</button>
 </div>
 <h4>Invocar e cenário</h4><div class="row"><select id="m37lib">${(()=>{const mn=[...new Set(meus().map(t=>t.nome).filter(Boolean))].sort((x,y)=>x.localeCompare(y,"pt-BR"));const o=n=>`<option>${esc(n)}</option>`;return (mn.length?`<optgroup label="Seus inimigos">${mn.map(o).join("")}</optgroup>`:"")+["Lacaio","Soldado","Elite","Chefe"].map(pp=>{const l=nomesLib.filter(n=>!mn.includes(n)&&((LIB.find(t=>t.nome===n)||{}).papel||"Soldado")===pp);return l.length?`<optgroup label="Bestiário · ${pp}">${l.map(o).join("")}</optgroup>`:""}).join("")})()}</select><input id="m37q" type="number" min="1" max="10" value="1" style="width:60px"><button class="b" data-m37="invocar" data-c="${a.id}">Invocar</button></div>
 <div class="row"><input id="m37on" placeholder="Nome do objeto" value="Cristal"><input id="m37oh" type="number" min="1" value="${4*base(a)}" style="width:90px"><select id="m37ot"><option value="vinculo">Vínculo (deixa imune)</option><option value="placa">Placa</option><option value="ninho">Ninho</option><option value="aura">Aura</option><option value="objeto">Objeto comum</option></select><button class="b" data-m37="objeto" data-c="${a.id}">Criar</button></div>
 <h4>Contador e aviso</h4><div class="row"><input id="m37cn" placeholder="Contador" value="${esc((mod(a,"F2")&&P(mod(a,"F2"),"nome"))||"Contador")}"><button class="b" data-m37="cont" data-c="${a.id}" data-n="1">+1</button><button class="b" data-m37="cont" data-c="${a.id}" data-n="-1">−1</button></div>
 <div class="row"><input id="m37av" placeholder="Aviso para a mesa (aparece no registro)"><button class="b" data-m37="avisar" data-c="${a.id}">Avisar</button></div>
 <div class="row"><button class="b" data-act="fechar">Fechar</button></div>`);
}
function painelObjeto(o){
 const ps=players();
 abrir(()=>`<h3>${esc(o.nome)}</h3><p class="muted small">${esc({vinculo:"Vínculo: enquanto estiver de pé, deixa o inimigo dono imune.",parte:"Parte do inimigo.",ninho:"Gera adds a cada rodada.",aura:"Protege quem está na mesma linha.",placa:"Precisa de um personagem. Todas ocupadas cumprem a condição."}[o.m37obj]||"Objeto de cenário.")}</p>
 ${o.m37obj==="placa"?`<div class="m37-grid">${ps.map(p=>`<button class="b" data-m37="ocupar" data-c="${o.id}" data-p="${p.id}">${esc(p.nome)} ocupa</button>`).join("")}</div>`:""}
 ${o.m37obj==="aura"?`<button class="b" data-m37="moverAura" data-c="${o.id}">Mover para a ${o.pos==="tras"?"frente":"retaguarda"}</button>`:""}
 <div class="row"><button class="b" data-m37="removerObj" data-c="${o.id}">Remover do campo</button><button class="b" data-act="fechar">Fechar</button></div>`);
}
function acao(btn){
 const a=C(btn.dataset.c),k=btn.dataset.m37,q=s=>D.querySelector(s);if(!a)return;
 const p1=C((q("#m37p1")||{}).value),p2=C((q("#m37p2")||{}).value),m=man(a),b=base(a);
 switch(k){
  case"abrir":return a.m37obj?painelObjeto(a):painel(a);
  case"ver":a.ver=!a.ver;log(a.nome+(a.ver?": números visíveis para os jogadores.":": números escondidos dos jogadores."));break;
  case"inv":m.inv=!m.inv;aviso(a.nome+(m.inv?" fica invulnerável.":" não está mais invulnerável."));break;
  case"janela":m.janela=+btn.dataset.n;aviso("Janela de dano em "+a.nome+" por "+m.janela+" rodada(s): dano dobrado!");break;
  case"expor":fx(a,"Exposto",1);log(a.nome+" fica Exposto.");break;
  case"barreira":{const s=st(a,"A3");s.v=4*b;s.ate=M.rodada+2;aviso(a.nome+" ergue uma barreira de "+s.v+".");break}
  case"liberar":st(a,"A6").ok=1;if(mod(a,"B1"))st(a,"B1").janela=P(mod(a,"B1"),"rodadas");aviso("Condição cumprida em "+a.nome+".");break;
  case"interludio":{const s=st(a,"B4");s.fora=s.fora>0?0:2;aviso(a.nome+(s.fora?" sai de campo.":" volta ao combate."));break}
  case"anunciarGolpe":{const s=st(a,"C1");s.prox=M.rodada+1;a.orbMechs=a.orbMechs||[];if(!mod(a,"C1"))a.orbMechs.push({k:"C1",p:{rodada:999,mult:5}});aviso(a.nome+" prepara um golpe devastador para a próxima rodada!");break}
  case"escTipo":m.escTipo={v:Math.max(1,int(q("#m37ev").value)),tipos:[q("#m37et").value]};aviso(a.nome+" ergue um escudo que só cai com "+m.escTipo.tipos[0]+".");break;
  case"conjurar":{const s=st(a,"C3");s.hab=q("#m37cj").value||"uma habilidade";s.acc=0;s.desde=M.rodada+"."+M.vez;aviso(a.nome+" começa a conjurar "+s.hab+"! Interrompam com "+2*b+" de dano ou um controle.");break}
  case"pesado":{const f=players().filter(p=>p.pos!=="tras").sort((x,y)=>y.hp.v-x.hp.v)[0];if(f){log(a.nome+" usa golpe pesado em "+f.nome+".");orb.source(a,()=>aplicarDano(f,3*b,null,"hp",false))}break}
  case"dividido":{const l=players().filter(p=>(p.pos==="tras"?"tras":"frente")===btn.dataset.l);if(l.length){const d=Math.ceil(4*b/l.length);log("Dano dividido entre "+l.length+": "+d+" para cada.");orb.source(a,()=>l.forEach(p=>aplicarDano(p,d,null,"hp",false)))}break}
  case"dispersao":if(p1&&p2&&p1!==p2){st(a,"D3").alvos=[p1.id,p2.id];aviso("Dispersão: "+p1.nome+" e "+p2.nome+" precisam terminar a rodada em linhas diferentes.")}break;
  case"corrente":if(p1&&p2&&p1!==p2){const lim=2*b;p1.m37corr={com:p2.id,lim};p2.m37corr={com:p1.id,lim};aviso("Corrente entre "+p1.nome+" e "+p2.nome+": o dano de um vai para o outro. Quebra com "+lim+" num golpe.")}break;
  case"condenar":if(p1){const s=st(a,"C5");s.alvo=p1.id;s.n=3;aviso(p1.nome+" está condenado: 3 rodadas. Outro aliado pode assumir a marca.")}break;
  case"presa":if(p1){st(a,"D5").alvo=p1.id;aviso(a.nome+" escolhe "+p1.nome+" como presa.")}break;
  case"marca":if(p1){const s=st(a,"H1");s.marcas=s.marcas||{};s.marcas[p1.id]=M.rodada+1;st(a,"H2").com=p1.id;aviso(p1.nome+" recebe a marca/relíquia de "+a.nome+".")}break;
  case"consumir":{const add=todos().find(c=>c!==a&&c.lado===a.lado&&vivo(c)&&!c.boss&&!c.m37obj);if(add){add.hp.v=0;aplicarCura(a,3*b,"hp");fx(a,"Aumento de dano II",2);aviso(a.nome+" consome "+add.nome+".")}else toast("Sem adds para consumir.");break}
  case"roubar":if(p1){const bf=(p1.ef||[]).filter(e=>e.g==="b");if(bf.length){const e=bf[0];p1.ef=p1.ef.filter(x=>x!==e);a.ef.push(Object.assign({},e,{id:novoId()}));log(a.nome+" rouba "+e.nome+" de "+p1.nome+".")}}break;
  case"invocar":invocar(q("#m37lib").value,a.lado,Math.max(1,Math.min(10,int(q("#m37q").value))));break;
  case"objeto":{const o=objeto(q("#m37on").value||"Objeto",Math.max(1,int(q("#m37oh").value)),q("#m37ot").value,a,q("#m37ot").value==="placa"?{imortal:true}:null);if(o.m37obj==="vinculo"){a.orbMechs=a.orbMechs||[];const v=mod(a,"A1");if(v){v.p=v.p||{};v.p.alvos=lista(P(v,"alvos")).concat(o.nome).join(", ")}else a.orbMechs.push({k:"A1",p:{alvos:o.nome}})}log(o.nome+" aparece no campo.");break}
  case"cont":{const s=st(a,"F2");s.v=(s.v||0)+(+btn.dataset.n);if(!mod(a,"F2")){a.orbMechs=a.orbMechs||[];a.orbMechs.push({k:"F2",p:{nome:q("#m37cn").value||"Contador",ini:0}})}log((q("#m37cn").value||"Contador")+" de "+a.nome+": "+s.v+".");break}
  case"avisar":{const t=q("#m37av").value.trim();if(t)aviso(t);break}
  case"ocupar":{const p=C(btn.dataset.p);if(p)ocupar(a,p);break}
  case"moverAura":a.pos=a.pos==="tras"?"frente":"tras";log(a.nome+" vai para a "+(a.pos==="tras"?"retaguarda":"frente")+".");break;
  case"removerObj":M.c=M.c.filter(c=>c!==a);log(a.nome+" sai do campo.");break;
 }
 UI.modal=null;commit();
}

/* ───────────── criador (etapa de habilidades do editor de inimigos) ───────────── */
function criador(box){
 const hid=box.querySelector('input[name="mechs"]');if(!hid||box.__m37)return;box.__m37=1;
 let lista_=[];try{lista_=JSON.parse(hid.value||"[]")}catch(e){}
 let fam="A";
 const papel=()=>{const f=box.querySelector("form");const pp=f&&f.elements.papel&&f.elements.papel.value;if(/^(Lacaio|Soldado|Elite|Chefe)$/.test(pp||""))return pp;const boss=f&&f.querySelector('input[name="role"][value="boss"]:checked');const lv=f&&f.elements.level?f.elements.level.value:"";return boss?"Chefe":/elite/i.test(lv)?"Elite":/lacaio/i.test(lv)?"Lacaio":"Soldado"};
 function salvar(){hid.value=JSON.stringify(lista_);desenhar()}
 function campo(m,[k,rot,tp,pad]){const v=m.p[k]!==undefined?m.p[k]:pad;
  if(tp==="tipos")return `<label>${esc(rot)}<select data-m37c="${k}" multiple size="4">${TIPOS.map(t=>`<option ${lista(v).includes(t)?"selected":""}>${t}</option>`).join("")}</select></label>`;
  if(k==="adds")return pickerAdds(k,rot,v);
  return `<label>${esc(rot)}<input data-m37c="${k}" ${tp==="n"?'type="number" step="any"':""} value="${esc(Array.isArray(v)?v.join(", "):v)}"></label>`}
 // V40: adds e invocações escolhidos da lista (seus inimigos + bestiário), sem digitar nomes
 function pickerAdds(k,rot,v){
  if(!LIB.length&&!box.__m37lib){box.__m37lib=1;fetch("/inimigos/prontos.json?v=40b").then(r=>r.ok?r.json():[]).then(j=>{if(Array.isArray(j)&&j.length){LIB=j;desenhar()}}).catch(()=>{})}
  const nomes=lista(v),eu=norm((box.querySelector('[name="nome"]')||{}).value||"");
  const meusN=[...new Set(meus().map(t=>t.nome).filter(n=>n&&norm(n)!==eu))].sort((a,b)=>a.localeCompare(b,"pt"));
  const grupos=["Lacaio","Soldado","Elite","Chefe"].map(pp=>[pp,LIB.filter(t=>(t.papel||"Soldado")===pp&&!meusN.includes(t.nome)).map(t=>t.nome).sort((a,b)=>a.localeCompare(b,"pt"))]).filter(g=>g[1].length);
  const opt=n=>`<option value="${esc(n)}">${esc(n)}</option>`;
  return `<div class="m37-adds"><span class="m37-adds-rot">${esc(rot.replace(/\s*\(nomes?[^)]*\)/i,""))}</span>
  <div class="m37-chips">${nomes.map((n,j)=>`<span class="m37-chip">${esc(n)}${acharLib(n)?"":' <i title="Não está na sua lista nem no bestiário">?</i>'}<button type="button" data-m37rm="${k}:${j}" aria-label="Tirar ${esc(n)}">✕</button></span>`).join("")||'<small class="muted">Nenhum ainda. Escolha abaixo.</small>'}</div>
  <select data-m37pick="${k}" aria-label="Escolher inimigo para invocar"><option value="">＋ Escolher inimigo…</option>${meusN.length?`<optgroup label="Seus inimigos">${meusN.map(opt).join("")}</optgroup>`:""}${grupos.map(([pp,l])=>`<optgroup label="Bestiário · ${pp}">${l.map(opt).join("")}</optgroup>`).join("")}</select></div>`;
 }
 function desenhar(){
  const el=box.querySelector("#mec37");if(!el)return;
  const peso=lista_.reduce((s,m)=>s+(CAT[m.k]?CAT[m.k].w:0),0),teto=TETO[papel()]+(papel()==="Chefe"?Math.max(0,(box.querySelectorAll("[data-phase-tab],.phaseTabs button").length||1)-1)*2:0);
  const cor=peso<=teto?"ok":peso<=teto+1?"lim":"over";
  el.innerHTML=`<div class="m37-bar ${cor}"><b>Peso ${peso} de ${teto}</b> <small>${papel()} · ${cor==="ok"?"dentro do orçamento":cor==="lim"?"no limite":"acima do orçamento: a luta pode ficar longa ou frustrante"}</small></div>
  <div class="m37-ativos">${lista_.map((m,i)=>`<details class="m37-item" ${m._open?"open":""}><summary><b>${m.k} · ${esc(CAT[m.k].n)}</b> <small>peso ${CAT[m.k].w}</small><button type="button" data-m37x="${i}" aria-label="Remover">✕</button></summary><p class="m37-r">${esc(CAT[m.k].r)} <i>Como vencer: ${esc(CAT[m.k].v)}</i></p><div class="m37-campos" data-m37i="${i}">${CAT[m.k].p.map(c=>campo(m,c)).join("")}<label>Só nas fases (ex. 2,3)<input data-m37f="${i}" value="${(m.fases||[]).join(",")}"></label><label class="m37-ck"><input type="checkbox" data-m37o="${i}" ${m.oculto?"checked":""}> Esconder dos jogadores</label></div></details>`).join("")||'<p class="muted small">Nenhuma mecânica. Escolha abaixo.</p>'}</div>
  <div class="m37-tabs">${Object.entries(FAM).map(([f,n])=>`<button type="button" data-m37fam="${f}" class="${f===fam?"on":""}">${f} · ${n}</button>`).join("")}</div>
  <div class="m37-cards">${Object.entries(CAT).filter(([k])=>k[0]===fam).map(([k,c])=>`<button type="button" class="m37-card" data-m37add="${k}"><b>${k} · ${esc(c.n)}</b><small>${esc(c.r)}</small><i>peso ${c.w} · ${c.a==="auto"?"automática":"assistida"}</i></button>`).join("")}</div>`;
 }
 // um único conjunto de ouvintes por editor aberto (o diálogo é reaproveitado entre edições)
 try{box.__m37ac&&box.__m37ac.abort()}catch(x){}
 const ac=box.__m37ac=new AbortController(),sig={signal:ac.signal};
 box.addEventListener("click",e=>{
  const rm=e.target.closest("[data-m37rm]");
  if(rm&&box.contains(rm)){e.preventDefault();const w=rm.closest("[data-m37i]"),m=lista_[+w.dataset.m37i],[k,j]=rm.dataset.m37rm.split(":"),l=lista(m.p[k]!==undefined?m.p[k]:(CAT[m.k].p.find(c=>c[0]===k)||[])[3]);l.splice(+j,1);m.p[k]=l.join(", ");lista_.forEach(x=>delete x._open);m._open=1;return salvar()}
  const t=e.target.closest("[data-m37add],[data-m37x],[data-m37fam]");if(!t||!box.contains(t))return;
  e.preventDefault();
  if(t.dataset.m37fam){fam=t.dataset.m37fam;return desenhar()}
  if(t.dataset.m37add){lista_.forEach(m=>delete m._open);const nk=t.dataset.m37add,np={};if(CAT[nk].p.some(c=>c[0]==="adds"))np.adds="";lista_.push({k:nk,p:np,fases:null,oculto:false,_open:1});return salvar()}
  if(t.dataset.m37x){lista_.splice(+t.dataset.m37x,1);return salvar()}
 },sig);
 box.addEventListener("change",e=>{
  const t=e.target;const wrap=t.closest("[data-m37i]");
  if(wrap&&t.dataset.m37pick!==undefined){if(!t.value)return;const m=lista_[+wrap.dataset.m37i],k=t.dataset.m37pick,pad=(CAT[m.k].p.find(c=>c[0]===k)||[])[3],cur=m.p[k]!==undefined?m.p[k]:pad;const l=lista(cur);if(!l.includes(t.value))l.push(t.value);m.p[k]=l.join(", ");lista_.forEach(x=>delete x._open);m._open=1;return salvar()}
  if(t.dataset.m37f){lista_[+t.dataset.m37f].fases=t.value.split(",").map(Number).filter(Boolean);return salvar()}
  if(t.dataset.m37o){lista_[+t.dataset.m37o].oculto=t.checked;return salvar()}
  if(wrap&&t.dataset.m37c){const m=lista_[+wrap.dataset.m37i],c=CAT[m.k].p.find(x=>x[0]===t.dataset.m37c);m.p[c[0]]=c[2]==="n"?+t.value:c[2]==="tipos"?[...t.selectedOptions].map(o=>o.value).join(", "):t.value;lista_.forEach(x=>delete x._open);m._open=1;hid.value=JSON.stringify(lista_)}
 },sig);
 desenhar();
}

/* ───────────── instalação ───────────── */
function instalar(){
 if(typeof aplicarDano!=="function"||typeof fimRodada!=="function"||typeof card!=="function"||!W.orb||!W.orbBoss||typeof registrar!=="function")return false;
 W.__mec37=1;carregarLib();
 const dano0=aplicarDano;
 aplicarDano=function(t,v,kind,res,bloq,...rest){
  if(!t||PROFUNDO||!(t.orbMechs||t.m37man||t.m37corr||t.m37obj||(orb.attacker&&orb.attacker.orbMechs)))return dano0.apply(this,arguments);
  preparar(t);
  const recurso=res||"hp",antesV=t[recurso]?t[recurso].v:0;
  const v2=antes(t,v,kind,recurso);
  if(v2===null)return ZERO;
  const d=dano0.call(this,t,v2,kind,res,bloq,...rest);
  try{depois(t,recurso,antesV,kind,d&&d.final||0)}catch(e){console.warn("mec37",e)}
  return d;
 };
 const fr0=fimRodada;
 fimRodada=function(){const r=fr0.apply(this,arguments);try{fimRodadaMec()}catch(e){console.warn("mec37",e)}return r};
 const ac0=autoContadores;
 autoContadores=function(a){const r=ac0.apply(this,arguments);try{preparar(a);inicioTurno(a)}catch(e){console.warn("mec37",e)}return r};
 const reg0=registrar;
 registrar=function(a,e,o){const r=reg0.apply(this,arguments);try{if(!M.livre)aoAgir(a,e,o)}catch(x){console.warn("mec37",x)}return r};
 const ef0=addEfeito;
 addEfeito=function(a,nome,g,dur,stk,ate){
  try{
   if(a&&a.orbMechs&&g==="d"){
    const a8=mod(a,"A8");
    if(a8&&controle(nome)){log(a.nome+" é imparável: "+nome+" não pega.");return}
    if(a8&&String(nome).startsWith(P(a8,"chave"))&&!temEf(a,/^Atordoamento/)){ef0.call(this,a,"Atordoamento","d",1,0,false);log("O efeito-chave derruba "+a.nome+"!")}
    const g3=mod(a,"G3");if(g3){const s=st(a,"G3");if(s.usos===undefined)s.usos=P(g3,"usos");if(s.usos>0){s.usos--;a.hp.v=Math.max(1,a.hp.v-Math.round(a.hp.m/10));log(a.nome+" usa resistência lendária: ignora "+nome+" e perde "+Math.round(a.hp.m/10)+" de HP ("+s.usos+" restante(s)).");return}}
    const b5=mod(a,"B5");if(b5&&controle(nome)){const s=st(a,"B5");if(s.c>0){s.c--;log(a.nome+" perde 1 carga com o controle ("+s.c+").")}}
    const c3=st(a,"C3");if(c3.hab&&controle(nome)){log("Conjuração de "+a.nome+" ("+c3.hab+") interrompida pelo controle!");delete c3.hab}
   }
  }catch(e){}
  return ef0.apply(this,arguments);
 };
 const ord0=ordemAtual;
 ordemAtual=function(){return ord0.apply(this,arguments).filter(c=>!c.m37obj)};
 const card0=card;
 card=function(a,e,o){
  let h=card0.apply(this,arguments);
  try{
   if(a.lado==="i"||a.m37obj||a.m37corr){preparar(a);const s=selos(a);
    const corr=a.m37corr?[["furia","Corrente com "+((C(a.m37corr.com)||{}).nome||"?")]]:[];
    const all=[...s,...corr];
    const btn=souMestre&&UI.tela!=="tv"&&(a.lado==="i"||a.m37obj)?`<button class="m37btn" data-m37="abrir" data-c="${a.id}" title="Mecânicas e gatilhos">⚙ Mecânicas</button>`:"";
    if(all.length||btn)h=h.replace('<div class="barras">',`<div class="m37-sels">${all.map(([c,t])=>`<span class="m37s ${c}">${esc(t)}</span>`).join("")}${btn}</div><div class="barras">`);
   }
  }catch(x){}
  return h;
 };
 /* ficha no campo (token): selos curtos + botão do mestre logo abaixo */
 if(typeof token==="function"){const tok0=token;token=function(a,e){let h=tok0.apply(this,arguments);try{if(a.lado==="i"||a.m37obj||a.m37corr){preparar(a);const all=[...selos(a),...(a.m37corr?[["furia","Corrente"]]:[])];const curto=t=>t.replace(/ · imune.*$| · .*gatilho.*$/,"").split(" · ").slice(0,2).join(" · ");const btn=souMestre&&UI.tela!=="tv"&&(a.lado==="i"||a.m37obj)?`<button class="m37btn" data-m37="abrir" data-c="${a.id}" title="Mecânicas e gatilhos">⚙</button>`:"";if(all.length){const x=`<span class="m37-tsel">${all.slice(0,3).map(([c,t])=>`<span class="m37s ${c}" title="${esc(t)}">${esc(curto(t))}</span>`).join("")}${all.length>3?`<span class="m37s">+${all.length-3}</span>`:""}</span>`;h=h.replace(/<\/button><\/div>\s*$/,x+"</button></div>")}if(btn)h=h.replace(/<\/div>\s*$/,btn.replace('class="m37btn"','class="m37btn m37gear"')+"</div>")}}catch(x){}return h}}
 D.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("[data-m37]");if(!b||!souMestre)return;ev.preventDefault();ev.stopPropagation();try{acao(b)}catch(e){console.warn("mec37",e);toast("Não deu: "+(e.message||e))}},true);
 new MutationObserver(()=>{const b=D.querySelector("dialog.orb.forge");if(b&&b.querySelector("#mec37")&&!b.querySelector("#mec37").childElementCount){b.__m37=0;criador(b)}}).observe(D.body,{childList:true,subtree:true});
 /* recomeçar o combate: tira objetos e invocados pelas mecânicas, zera estados e prepara de novo */
 D.addEventListener("click",ev=>{const b=ev.target&&ev.target.closest&&ev.target.closest('[data-act="reiniciar"]');if(!b)return;setTimeout(()=>{try{if(M.rodada!==1)return;M.c=M.c.filter(c=>!c.m37obj&&!c.m37inv);M.c.forEach(a=>{const s=a.m37&&a.m37.st||{};if(s.G4&&s.G4.res0)a.res=s.G4.res0.slice();if(s.A7&&s.A7.b0!==undefined)a.bloq=s.A7.b0;for(const k of ["m37","m37man","m37prep","m37corr","m37tras","m37last"])delete a[k]});M.c.forEach(preparar);commit()}catch(e){console.warn("mec37",e)}},15)},true);
 W.__mec37api={CAT,FAM,mods,selos,invocar,objeto,ocupar,imune,st,man,base,preparar};
 return true;
}
if(!instalar()){let k=0;const t=setInterval(()=>{if(instalar()||++k>300)clearInterval(t)},100)}
/* o criador também existe fora da mesa (página de inimigos): instala só a parte do editor */
if(!W.orbMesa){new MutationObserver(()=>{const b=D.querySelector("dialog.orb.forge");if(b&&b.querySelector("#mec37")&&!b.querySelector("#mec37").childElementCount){b.__m37=0;criador(b)}}).observe(D.documentElement,{childList:true,subtree:true});W.__mec37cat={CAT,FAM}}
})();
