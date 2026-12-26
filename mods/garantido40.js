/* Perdedores · V40 · acerto garantido contra quem não pode desviar (decisão do Igor, 26/12/2026).
   Vale para: atordoado (Atordoamento e Atordoamento verdadeiro), congelado, dissociado (perdeu o turno),
   em estado agravado, em delírio e com Amarras do destino.
   Na janela de ataque, no lugar de "Rolar ataque" (quem ataca) ou "Esquivar/Bloquear" (quem defende),
   aparece um único botão "Acerto garantido" com o motivo. As reações (como Salvamento) continuam disponíveis. */
(function(){
"use strict";
const W=window,D=document;
if(W.__garantido40)return;
function motivo(a){
 if(!a||morto(a))return"";
 const m=impedido(a);
 if(/agravado|delírio|congelado|atordoado|dissociado/.test(m||""))return m;
 if(temEf(a,/^Amarras do destino/i))return"com Amarras do destino";
 return"";
}
function ajustar(){
 const k=UI.atk;if(!k||k.fase!==1||!UI.modal)return;
 const al=C(k.alvo),mt=motivo(al);if(!mt)return;
 const bs=[...D.querySelectorAll('[data-act="aEsq"],[data-act="aBloq"],[data-act="aRolar"],[data-act="aMomD"],[data-act="aEsqBuff"]')];
 if(!bs.length||D.querySelector("[data-gar40]"))return;
 const row=bs[0].closest(".row")||bs[0].parentElement;
 bs.forEach(b=>b.remove());
 const frase=al.nome+" está "+mt+" e não pode desviar: o ataque acerta.";
 // a linha original "X escolhe: esquivar ... ou bloquear ..." passa a dizer que não dá para desviar
 const orig=[...D.querySelectorAll(".modal p, dialog p, p.muted")].find(p=>/escolhe: esquivar/.test(p.textContent));
 const bt=D.createElement("button");bt.className="b pri";bt.dataset.act="aAcerto";bt.dataset.gar40="1";bt.textContent="Acerto garantido";
 row.prepend(bt);
 if(orig){orig.innerHTML=orig.innerHTML.replace(/[^.]*escolhe: esquivar[\s\S]*$/,"")+" "+esc(frase);orig.classList.add("gar40-nota")}
 else{const nota=D.createElement("p");nota.className="small gar40-nota";nota.textContent=frase;row.before(nota)}
}
function instalar(){
 if(typeof render!=="function"||typeof impedido!=="function"||typeof temEf!=="function")return false;
 W.__garantido40=1;
 const r0=render;
 render=function(){const r=r0.apply(this,arguments);try{ajustar()}catch(e){console.warn("garantido40",e)}return r};
 // pedido de defesa ao jogador (mesa online): quem não pode desviar não recebe o pedido
 if(typeof pedirDefesa==="function"){
  const p0=pedirDefesa;
  pedirDefesa=function(a,e,o){const mt=motivo(o);if(mt){toast&&toast(o.nome+" está "+mt+": não pode desviar, use Acerto garantido.");try{render()}catch(x){}return}return p0.apply(this,arguments)};
 }
 W.__garantido40api={motivo};
 return true;
}
if(!instalar()){const t=setInterval(()=>{if(instalar())clearInterval(t)},300)}
})();
