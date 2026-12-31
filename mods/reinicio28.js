/* Perdedores · "Recomeçar o combate" volta tudo do zero: usos de passivas, invocações, familiares,
   marcas de turno, placar e memórias de golpes. Mantém os combatentes e o que o mestre editou. */
(function(){
"use strict";
const W=window;
if(W.__reinicio27)return;
const RUNTIME=new Set(["atacados","sed","danoR","sofreu21","golpe","anterior21","ultAlvo","impactoR","tempoR","habR",
 "orbSpellN","eco","exEn","m23","mem21","abs20","xrR","extraN","xtraAte","julgAte","ocuUsado","extraMais","inscritas",
 "corpoAdapt","ajudaUsada","dupla","deslUsado","natUsada","semVinhas","liturgia","atacados","apetite","evoN","protocolo",
 "satelite","espinhos","entropia","golpeSil","fusao","impressora","bencao","conting","ajudaN","impAt","sq","tardio",
 "extraDom","escAnc","famRound","visInicio","ultGolpe","r17Roll","corrTurn","ilusao","decayClock","agiu","ori41"]);
/* campos que são da ficha, nunca apagados mesmo que tenham entrado depois */
const FICHA=new Set(["foto","nota","arma","supDesc","tfSel","pasMan","orbSheet","habs","talentos","orig","nome","sub",
 "hp","en","sp","mom","sup","ca","cd","def","esquiva","percep","bloq","ini","iniMod","pos","lado","tipo","fraq","res",
 "boss","fase","fases","cdw","cont","pasAuto","usos","ef","ac","marcas","tk","lg","esc","extra","dono","de","inv","id"]);
const USO_PAS=["usoC","usoN","usoR","cdAte","armado","usado","usadoR","acum","stk"];

function base(){try{return M.base27||(M.base27={})}catch(e){return {}}}
function registrar(){
 try{const b=base();(M.c||[]).forEach(a=>{if(a&&a.id&&!b[a.id])b[a.id]={k:Object.keys(a).filter(k=>!RUNTIME.has(k)&&k[0]!=="_"),hp:a.hp?a.hp.m:0}})}catch(e){}
}
function limpar(a){
 const bb=base()[a.id],b=bb&&(Array.isArray(bb)?bb:bb.k);
 /* bônus de máximo do início do combate ficam (Armadura de Granito, Velocidade Multidimensional, armadura tecnológica) */
 const GUARDA=new Set(["_vm","_gr","_armEn"]);
 Object.keys(a).forEach(k=>{
  if(FICHA.has(k)||GUARDA.has(k))return;
  const veioDepois=b?!b.includes(k):false;
  if(k[0]==="_"||RUNTIME.has(k)||(veioDepois&&/(\d\d|R|N|Ate|Usad[oa]|Turn|Round)$/.test(k)))delete a[k];
 });
 a.invs=[];
 delete a.fam18;
 a.agiu=false;
 (a.pasAuto||[]).forEach(p=>{if(p&&typeof p==="object")USO_PAS.forEach(k=>delete p[k])});
 (a.cdw||[]).forEach(c=>{c.r=0});
 if(a.hp&&bb&&bb.hp&&a.hp.m<bb.hp)a.hp.m=bb.hp;
 if(a.hp)a.hp.v=a.hp.m;if(a.en)a.en.v=a.en.m;if(a.sp)a.sp.v=a.sp.m;
 a.esc=0;a.ef=[];a.ac={};a.marcas={};
}
function zerar(){
 ["ultAtq","ultHabG","m23","virus","pulso","truque","defPed","domainClash","quedaVis"].forEach(k=>{delete M[k]});
 M.placar={};M.salvPend=[];M.ultHab={};
 (M.c||[]).forEach(limpar);
 /* V41: passiva criada com a de origem volta ao começo da luta, com os recursos iniciais dela */
 W.__origem41mesa&&(M.c||[]).forEach(a=>{try{W.__origem41mesa.prepara(a)}catch(e){}});
 M.hist=[];
 try{guardarHist()}catch(e){}
}
function instalar(){
 if(typeof render!=="function"||typeof commit!=="function"||typeof M==="undefined")return false;
 W.__reinicio27=1;
 const r0=render;
 render=function(){registrar();return r0.apply(this,arguments)};
 document.addEventListener("click",ev=>{
  const b=ev.target&&ev.target.closest&&ev.target.closest('[data-act="reiniciar"]');
  if(!b)return;
  const n=(M.log||[]).length;
  setTimeout(()=>{
   const ult=(M.log||[])[0]||(M.log||[])[(M.log||[]).length-1];
   const txt=String(ult&&(ult.t||ult)||"");
   if(!/Combate recomeçado/.test(txt)&&(M.log||[]).length>=n&&M.rodada!==1)return;
   zerar();
   try{commit()}catch(e){render()}
  },0);
 },true);
 W.__zerarCombate=zerar;
 return true;
}
if(!instalar()){let k=0;const t=setInterval(()=>{if(instalar()||++k>200)clearInterval(t)},100)}
})();
