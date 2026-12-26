/* Perdedores · V40 · pacote do Defensor (pedido do Igor, 26/12/2026).
   Ficha (ficha-v11.pdf, CUSTO1–6): escudo e salvaguarda do Defensor custam metade (antes −30%).
   Criador: Interceptar não conta UTL para o Defensor; Provocar não conta UTL numa habilidade de Escudo do Defensor.
   Mesa:
   - Escudo firme: escudo dado por um Defensor cai só 1/4 no fim da rodada (o resto do escudo segue caindo pela metade).
   - Teto: o escudo de qualquer personagem nunca passa do HP máximo dele. */
(function(){
"use strict";
const W=window;
const N=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().trim();
/* ---------- criador ---------- */
function instalarGuia(){
 if(typeof utl!=="function"||typeof EF==="undefined"||!Array.isArray(EF)||typeof val!=="function")return false;
 if(utl.__d40)return true;
 const u0=utl;
 utl=function(a){
  let t=u0.apply(this,arguments);
  try{
   if(N(val("Classe"))!=="DEFENSOR"||!a||!a.fx||!a.fx.length)return t;
   const escudo=/^Escudo/.test(a.tipo||"");
   a.fx.forEach(f=>{const e=EF[f.id];if(!e)return;
    if(e.n==="Interceptar"||(e.n==="Provocar"&&escudo))t-=e.c*Math.max(1,f.q||1)});
  }catch(e){}
  return Math.max(0,t);
 };
 utl.__d40=1;
 return true;
}
/* ---------- mesa ---------- */
const ehDef=a=>!!a&&N(a.classe)==="DEFENSOR"&&!a.inv;
let DENTRO=0;
function instalarMesa(){
 if(typeof fimRodada!=="function"||typeof todos!=="function"||typeof commit!=="function"||typeof executarCura0!=="function"||W.__defensor40m)return !!W.__defensor40m;
 W.__defensor40m=1;
 // escudo ganho durante a ação de um Defensor fica marcado como "firme"
 ["executarCura0","executarHab0","executarAtaque0"].forEach(n=>{
  const f=W[n];if(typeof f!=="function")return;
  W[n]=function(p){
   const de=p&&C(p.de);
   if(!souMestre||!ehDef(de)||DENTRO)return f.apply(this,arguments);
   const antes=new Map(todos().map(c=>[c.id,c.esc||0]));DENTRO++;
   try{return f.apply(this,arguments)}
   finally{DENTRO--;try{todos().forEach(c=>{const g=(c.esc||0)-(antes.get(c.id)||0);if(g>0)c.escDef40=(c.escDef40||0)+g})}catch(e){}}
  };
 });
 const f0=fimRodada;
 fimRodada=function(){
  const L=souMestre?todos().map(c=>[c,c.esc||0,Math.min(c.esc||0,c.escDef40||0)]):[];
  const r=f0.apply(this,arguments);
  try{L.forEach(([c,e0,d])=>{
   if(d<=0){c.escDef40=0;return}
   const firme=Math.floor(d*.75),bonus=firme-Math.floor(d/2);
   if(bonus>0){c.esc=Math.min(e0,(c.esc||0)+bonus);log("Escudo firme: "+c.nome+" mantém "+c.esc+" de escudo.")}
   c.escDef40=Math.min(c.esc||0,firme);
  })}catch(e){console.warn("defensor40",e)}
  return r;
 };
 // teto: escudo nunca passa do HP máximo
 const c0=commit;
 commit=function(){
  try{if(souMestre)todos().forEach(c=>{if(c.hp&&c.hp.m>0&&(c.esc||0)>c.hp.m){c.esc=c.hp.m;log("O escudo de "+c.nome+" para no teto (HP máximo, "+c.hp.m+").")}if(c.escDef40>(c.esc||0))c.escDef40=c.esc||0})}catch(e){}
  return c0.apply(this,arguments);
 };
 return true;
}
W.__defensor40api={ehDef};
let g=0,m=0;const t=setInterval(()=>{g=g||instalarGuia();m=m||instalarMesa();if(g&&m)clearInterval(t)},300);
})();
