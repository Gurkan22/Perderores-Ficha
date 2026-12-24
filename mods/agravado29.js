/* Perdedores · Agravado e Delírio pelo livro: cada ação de um aliado faz quem está agravado perder 1d6 de HP
   (e quem está em delírio perder 1d6 de sanidade). Vale para ações da retaguarda, turnos extras e ações fora do turno.
   Substitui a perda antiga, que só acontecia uma vez no começo do turno de um aliado. */
(function(){
"use strict";
const W=window;
if(W.__agravado29)return;
function perder(ator){
 for(const t of todos()){
  if(!t||t===ator||t.lado!==ator.lado||t.inv||t.famOwner||t.ilusao||t.imortal||morto(t))continue;
  for(const key of ["hp","sp"]){
   const r=t[key];
   if(!r||!r.m||r.v>0||r.v<=-r.m)continue;
   const pc=t.pcAtivo&&key==="hp",perda=pc?1:rolar("1d6").t,antes=r.v;
   r.v=Math.max(-r.m,antes-perda);
   const rot=key==="hp"?(pc?"PC":"HP"):(t.pcAtivo?"PM":"sanidade");
   log(t.nome+" · "+(key==="hp"?"Agravado":"Delírio")+" · "+(pc?"1 PC":"1d6 = "+perda)+" · "+rot+" de "+antes+" para "+r.v+" pela ação de "+ator.nome+".");
   if(r.v<=-r.m)log(t.nome+" chegou ao limite: "+rot+" em "+r.v+" (−máximo).");
  }
 }
}
function instalar(){
 if(!W.orb||typeof registrar!=="function"||typeof todos!=="function"||typeof rolar!=="function")return false;
 W.__agravado29=1;
 W.orb.decay=function(){};           // a perda por turno sai; agora é por ação
 const r0=registrar;
 registrar=function(a,e){
  const r=r0.apply(this,arguments);
  try{
   if(souMestre&&!M.livre&&a&&e&&e.cat&&e.cat!=="livre"&&a.lado==="a"&&!a.inv&&!a.famOwner)perder(C(a.id)||a);
  }catch(x){console.warn("agravado29",x)}
  return r;
 };
 W.__perdaAgravado=perder;
 return true;
}
if(!instalar()){let k=0;const t=setInterval(()=>{if(instalar()||++k>200)clearInterval(t)},100)}
})();
