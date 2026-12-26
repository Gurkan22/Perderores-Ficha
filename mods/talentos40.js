/* Perdedores · V40 · talentos que a varredura achou sem efeito na mesa.
   - FOCO ABSOLUTO (Mago Selvagem): cada habilidade usada dá +1 acúmulo (máx. 8). O bônus de +2 por acúmulo já existia.
   - Mago Invocador: o contador "Invocações em campo" ficava em 0; agora mostra as invocações vivas
     (o bônus do Elo Protetor já contava certo).
   Mão do Imperador fica narrativo (decisão do Igor, 25/12/2026). */
(function(){
"use strict";
const W=window;
if(W.__talentos40)return;
function ganha(a,re,n,motivo){
 const k=ctK(a,re);if(!k)return;
 const antes=valCt(a,k);mudaCt(a,k,n,!0);
 const depois=valCt(a,k);
 if(depois!==antes)log(a.nome+" · "+motivo+": "+k.n+" "+antes+" → "+depois+".");
}
function instalar(){
 if(typeof executarHab0!=="function"||typeof ctK!=="function")return false;
 W.__talentos40=1;
 const eco=()=>typeof _ECO!=="undefined"&&!!_ECO;
 const h0=executarHab0;
 executarHab0=function(p){
  const c=p&&C(p.de),n=c?c.orbSpellN||0:0,h=c&&(c.habs||[])[p.i];
  const r=h0.apply(this,arguments);
  try{
   const d=c&&(C(c.id)||c);
   if(d&&(d.orbSpellN||0)>n&&!eco()){
    if(souMestre&&tT(d,/^foco absoluto/)&&!/suprema|ultimate/i.test(h&&h.tipo||""))ganha(d,/^foco absoluto/,1,"Foco Absoluto");
   }
  }catch(x){console.warn("talentos40",x)}
  return r;
 };
 const r0=render;
 render=function(){
  try{todos().forEach(a=>{if(!a||a.inv||!(a.orig||[]).some(o=>o&&o.id==="magoinvocador"))return;const k=ctK(a,/^invocacoes em campo/);if(!k)return;const n=(a.invs||[]).filter(i=>!fora(i)).length;a.ac=a.ac||{};a.ac[k.key]=n})}catch(x){}
  return r0.apply(this,arguments);
 };
 // A criação escreve "Quando um aliado age" / "Quando um inimigo age", mas o leitor da mesa só entendia "agir".
 if(typeof pasLerTexto==="function"&&!pasLerTexto.__v40){
  const l0=pasLerTexto;
  pasLerTexto=function(t){const a=[].slice.call(arguments);if(typeof t==="string")a[0]=t.replace(/\b(quando um (?:aliado|inimigo)) age\b/gi,"$1 agir");return l0.apply(this,a)};
  pasLerTexto.__v40=1;
 }
 return true;
}
if(!instalar()){let k=0;const t=setInterval(()=>{if(instalar()||++k>200)clearInterval(t)},100)}
})();
