/* Perdedores · habilidade que erra todos os alvos não gasta energia; rolagens de habilidade mostram acertou/errou. */
(function(){
"use strict";
const W=window;
if(W.__combate26)return;
function instalar(){
 if(!W.orbMesa||typeof executarHab0!=="function"||typeof rolarHab!=="function"||typeof custoHab!=="function")return false;
 W.__combate26=1;
 const resTxt=t=>t.crit?"CRÍTICO!":t.nat===1?"FALHA CRÍTICA":t.ok?"ACERTOU":"ERROU";

 /* rolagem de habilidade: o resultado aparece junto do dado */
 const rh0=rolarHab;
 rolarHab=function(){
  const r=rh0.apply(this,arguments);
  try{
   const rol=(r&&r.alvos||[]).filter(t=>t.nat);
   if(rol.length&&typeof ROL_FILA!=="undefined"&&ROL_FILA){
    if(rol.length===1){const t=rol[0],m=String(t.txt||"").match(/=\s*(-?\d+)\s*vs\s*CA\s*(\d+)/);ROL_FILA.info=m?{tot:+m[1],cd:"CA "+m[2],res:resTxt(t)}:{res:resTxt(t)}}
    else ROL_FILA.info={res:rol.map(t=>{const c=C(t.id);return (c?c.nome:"Alvo")+": "+resTxt(t)}).join(" · ")};
   }
  }catch(e){}
  return r;
 };

 /* invocações: a ordem em que o jogador marcou os alvos vai junto no pedido,
    para a mesa dividir igual (um alvo = todas nele; um por invocação = uma em cada) */
 const rh1=rolarHab;
 rolarHab=function(){
  const r=rh1.apply(this,arguments);
  try{
   const ord=UI.hab&&UI.hab.ordem;
   if(r&&r.alvos&&ord&&ord.length){
    const ix=id=>{const i=ord.indexOf(id);return i<0?999:i};
    r.alvos=r.alvos.slice().sort((a,b)=>ix(a.id)-ix(b.id));r.ordemInv=1;
   }
  }catch(e){}
  return r;
 };
 const ehInv=executarHab0;
 executarHab0=function(a){
  if(!a||!a.ordemInv||!UI.hab)return ehInv.apply(this,arguments);
  const o=UI.hab.ordem;UI.hab.ordem=null;
  try{return ehInv.apply(this,arguments)}finally{if(UI.hab)UI.hab.ordem=o}
 };
 /* habilidade: energia só é gasta se acertar pelo menos um alvo */
 const eh0=executarHab0;
 executarHab0=function(a){
  const e=a&&C(a.de),h=e&&(e.habs||[])[a.i];
  let refund=0;
  try{
   const rol=(a.alvos||[]).filter(t=>t.nat);
   if(e&&h&&rol.length&&(a.alvos||[]).every(t=>!t.ok)&&!(typeof _ECO!=="undefined"&&_ECO))refund=custoHab(e,h)||0;
   // acertos também aparecem no registro (os erros já aparecem)
   if(e&&h&&!/^(Dano|Ataque extra)$/.test(tipoHabCanonico(h)))rol.filter(t=>t.ok).forEach(t=>{const c=C(t.id);c&&log((t.crit?"Crítico em ":"Acertou ")+c.nome+(t.txt?" ("+t.txt+")":"")+".")});
  }catch(x){}
  const r=eh0.apply(this,arguments);
  if(refund>0&&e){const ant=e.en.v;e.en.v+=refund;log(e.nome+" errou todos os alvos: os "+refund+" de energia de "+h.nome+" não são gastos.");try{checarEnergia(e,ant,false)}catch(x){}}
  return r;
 };
 return true;
}
if(!instalar()){let k=0;const t=setInterval(()=>{if(instalar()||++k>200)clearInterval(t)},100)}
})();
