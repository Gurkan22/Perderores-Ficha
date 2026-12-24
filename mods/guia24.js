/* Perdedores · guia da criação para passivas e para cada tipo de habilidade.
   Passivas: um passeio curto em cada uma das 6 etapas, com o botão "Me explique esta etapa".
   Outros tipos: o passeio das habilidades ganha uma parada que explica o tipo escolhido. */
(function(){
"use strict";
const W=window;
if(W.__guia24)return;

const PAS_TOUR=[
 [
  ["@oi","<b>Passiva é um poder sempre ligado, sem custo de energia.</b> Ela tem um <b>gatilho</b> (quando liga), pode ter <b>condições</b> e um <b>preço</b>, e o <b>efeito</b>. O site escreve o texto e confere o balanço do livro.<br><br>São seis etapas. Em cada uma eu mostro o que escolher."],
  [".pw-prog","As seis etapas. Toque num número para ir direto a ela; o verde marca o que já foi feito."],
  ["#fNome","O nome da passiva. Algo curto que lembre o efeito: “Pele de Pedra”, “Olho por Olho”."],
  ["#fNarr","A ideia em uma ou duas frases: o que acontece em cena. Ela vira a descrição na ficha e ajuda a sugerir modelos."],
  ["#galeriaPas","Sem ideia? Escolha um <b>modelo pronto</b>. Ele já vem dentro do balanço e você ajusta depois. A aba <b>Acúmulos e combos</b> tem passivas que crescem durante a luta."],
  [".lab21","<b>Regra personalizada:</b> para quem já sabe o que quer. Escreva a regra com suas palavras ou monte pelas opções e toque em <b>Analisar</b> para ver como a mesa entende. Se o passo a passo resolver, pode ignorar."],
  [".pw-nav","Quando quiser, toque em <b>Próximo</b> para escolher quando a passiva liga."]
 ],
 [
  [".pw-gg","<b>Quando ela liga.</b> Cada gatilho tem um peso: os mais raros (<b>+1</b>, <b>+2 de espaço</b>) deixam colocar efeitos mais fortes. <b>Sempre ativa</b> é o mais simples e aceita só efeitos pequenos."],
  [".pw-cnd","<b>Só vale se…</b> Condições deixam a passiva mais rara. Dá para marcar até <b>três</b>, e o peso delas soma no máximo 3. Toque de novo numa condição para tirar."],
  ["#pasBar","<b>O balanço.</b> <b>Poder</b> é o que a passiva faz; <b>limite</b> é o espaço que o gatilho, as condições e o preço liberam (até 6). <b>Fraca</b> sobra espaço, <b>Equilibrada</b> é o ideal, <b>Forte</b> e <b>Acima</b> pedem para tirar algo."]
 ],
 [
  [".pw-cards","<b>O preço.</b> Juntar acúmulos (o efeito só sai quando completa o teto), custar HP ou sanidade a cada vez, ou descansar algumas rodadas. Cada preço abre <b>+1 de espaço</b>. Sem preço também vale."],
  [".v23-lim","<b>Limitadores:</b> 1x por combate, 1x por rodada, 1x por alvo, defeito, canalizar, reserva de energia… Cada um deixa a passiva mais rara e libera espaço."],
  [".v23-ac","<b>Acúmulos:</b> ligue para ganhar um bônus por acúmulo, como +2 de dano por acúmulo até 5. Escolha o teto, como ganha, como perde e onde fica (em você ou no alvo). Pode ter <b>patamar</b> (com N ou mais) e pode deixar <b>gastar</b> tudo de uma vez. Pelo livro, todo acúmulo precisa de teto."]
 ],
 [
  [".pw-cards","<b>Em quem o efeito cai:</b> em você, num aliado, em todos os aliados ou no alvo. Efeito em vários alvos precisa de gatilho ou condição (regra 7 do livro)."]
 ],
 [
  ["#buscaP","<b>O que ela faz.</b> Comece pelos efeitos do livro: buffs, debuffs e aprimoramentos. Busque pelo nome."],
  [".efs","Toque num efeito para colocar. Sem condição, a passiva aceita efeitos de até 1 UTL (regra 1). Efeito maior pede gatilho raro, condição ou preço."],
  ["#pRec","Regenerar um recurso cada vez que liga. Pelo livro, começa em 10% do recurso (regra 12)."],
  ["#pDmgV","Dano, cura, escudo ou limpar debuffs na hora em que ela liga. Abra cada bloco para escolher o valor e em quem."],
  ["#pLivre","<b>Efeito próprio:</b> escreva frases com números, como “reduz o dano recebido em 3”. Os botões logo abaixo e os <b>Efeitos especiais</b> acrescentam frases que a mesa entende sozinha."],
  ["#pasBar","Confira o balanço a cada efeito. Se passar do limite, baixe um número, tire um efeito ou volte e escolha uma condição ou um preço."]
 ],
 [
  ["#prevDesc","<b>O texto que vai para a ficha.</b> É ele que a mesa de combate lê para aplicar a passiva sozinha."],
  ["#pasBar","<b>Proibida</b> quer dizer que quebra uma regra do livro; o motivo aparece logo abaixo. Equilibrada ou fraca pode salvar."],
  ["#salvar","Tudo certo? Salve no espaço. Dá para voltar e editar depois."]
 ]
];
W.PAS_TOUR=PAS_TOUR;

const U_TXT={dur:"a duração em rodadas",qtd:"quantas invocações aparecem",ataques:"quantos ataques extras por rodada"};
const C_TXT={D:"Dano",C:"Cura",S:"Salvaguarda"};
const FX_TXT={aprim:"aprimoramentos",buff:"buffs",debuff:"debuffs"};
const EXTRA={
 "Dano":"Acerta na hora. O que manda é <b>Dano</b> e <b>Alvos</b>.",
 "DOT":"O valor de Dano é <b>por rodada</b>. Somado ao longo das rodadas sai mais forte que um golpe só, então compare o custo.",
 "Escudo":"O escudo é vida extra temporária: absorve o dano antes do HP e cai pela metade na virada da rodada.",
 "Escudo prolongado":"Em vez de cair, o escudo é renovado a cada rodada enquanto durar.",
 "Cura":"Cura vai para aliados. Escolha quantos em Alvos.",
 "Cura prolongada":"Cura um pouco a cada rodada, pela duração escolhida.",
 "Buff":"Sem números de dano: o efeito é o buff. Escolha os buffs na lista e a duração com + e −.",
 "Debuff":"Sem números de dano: o efeito é o debuff. Escolha os debuffs na lista e a duração com + e −.",
 "Purificação":"Remove os efeitos negativos do alvo. Cura e buffs são um extra opcional.",
 "Invocação":"Dano e Cura são o que a criatura faz por ação; Salvaguarda é o HP dela.",
 "Ressurreição":"Levanta aliados agravados ou em delírio.",
 "Ataque extra":"Só vale na retaguarda: ataca fora do seu turno."
};
function paradaTipo(tipo){
 let t=null;try{t=TIPOS[tipo]}catch(e){}
 if(!t)return null;
 const campos=String(t.campos||"").split("").map(c=>C_TXT[c]).filter(Boolean);
 const partes=[`<b>Você escolheu ${tipo}.</b> ${EXTRA[tipo]||t.txt||""}`];
 if(campos.length)partes.push("Campos que contam: <b>"+campos.join(", ")+"</b>.");
 if(t.U&&U_TXT[t.U])partes.push("Aqui a <b>Utilidade</b> vira "+U_TXT[t.U]+".");
 if(t.fx&&t.fx.length)partes.push("Aceita "+t.fx.map(x=>FX_TXT[x]||x).join(" e ")+" da lista do livro.");
 if(t.elem)partes.push("O elemento conta para fraquezas e resistências.");
 return [".ed .tdesc",partes.join(" ")];
}
W.__paradaTipo=paradaTipo;

function pronto(){
 return typeof TR!=="undefined"&&typeof tourDesenhar==="function"&&typeof tourAlvo==="function"&&typeof tourIniciarHab==="function"&&typeof TOUR_HAB!=="undefined"&&typeof S!=="undefined"&&typeof render==="function";
}
function instalar(){
 if(W.__guia24||!pronto())return false;
 W.__guia24=1;
 const alvoInput=sel=>{const r=document.querySelector(sel);return r?(r.matches("input,select,textarea")&&(r.closest(".stp")||r.closest("label"))||r):null};

 /* passeio das habilidades: parada do tipo escolhido */
 const ih0=tourIniciarHab;
 tourIniciarHab=function(){
  let i=-1,orig=null;
  try{const p=S.edit&&paradaTipo(S.edit.tipo);if(p){i=TOUR_HAB.findIndex(s=>s[0]===".ed .tdesc");if(i>=0){orig=TOUR_HAB[i];TOUR_HAB[i]=p}}}catch(e){i=-1}
  try{return ih0.apply(this,arguments)}finally{if(i>=0&&orig)TOUR_HAB[i]=orig}
 };

 /* passivas */
 const ta0=tourAlvo;
 tourAlvo=function(r){if(TR&&TR.pas&&r&&r[0]!=="@oi")return alvoInput(r[0]);return ta0.apply(this,arguments)};
 function wzAtual(){try{return Math.max(0,Math.min(PAS_TOUR.length-1,pasDe(S.edit).wz||0))}catch(e){return 0}}
 function iniciarPas(){
  if(!S.edit||S.edit.tipo!=="Passiva")return;
  const wz=wzAtual(),st=(PAS_TOUR[wz]||[]).filter(s=>s[0]==="@oi"||document.querySelector(s[0]));
  if(!st.length)return;
  TR={k:PASSOS[S.passo][0],i:0,st,pas:1,wz};tourDesenhar();
  try{localStorage.setItem("perdedores_tour_pas"+wz,"1")}catch(e){}
 }
 W.__iniciarTourPas=iniciarPas;
 const rd0=render;
 render=function(){
  const r=rd0.apply(this,arguments);
  try{
   const ed=S.edit&&S.edit.tipo==="Passiva"&&document.querySelector(".ed .edh");
   if(TR&&TR.pas&&(!ed||TR.wz!==wzAtual()||pasDe(S.edit).wzOff))tourFechar();
   if(ed&&!pasDe(S.edit).wzOff){
    if(!ed.querySelector("#pasGuia")){const b=document.createElement("button");b.className="btn sm";b.id="pasGuia";b.type="button";b.textContent="▶ Me explique esta etapa";b.onclick=()=>{try{lerEditor(),lerPassiva()}catch(e){}iniciarPas()};ed.insertBefore(b,ed.lastElementChild)}
    const wz=wzAtual();let visto=false;try{visto="1"===localStorage.getItem("perdedores_tour_pas"+wz)}catch(e){}
    if(!visto&&!TR&&guiadoLigado()&&S._pasTour!==wz){S._pasTour=wz;setTimeout(()=>{!TR&&S.edit&&S.edit.tipo==="Passiva"&&wzAtual()===wz&&iniciarPas()},450)}
   }
  }catch(e){console.warn("guia passiva",e)}
  return r;
 };
 return true;
}
if(!instalar()){let k=0;const t=setInterval(()=>{if(instalar()||++k>200)clearInterval(t)},100)}
})();
