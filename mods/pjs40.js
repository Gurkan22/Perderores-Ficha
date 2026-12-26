/* Perdedores · V40 · jogadores se veem na mesa online.
   O jogador só lê o próprio registro em "jogos"; os outros personagens chegam pela cópia do mestre (M.pj).
   Essa cópia só era gravada quando o mestre mexia no personagem. Agora o mestre publica todos os PJs em M.pj
   sempre que a lista muda (com o mesmo carimbo de tempo do jogador, para não passar por cima da ficha dele). */
(function(){
"use strict";
function sincronizar(teste){
 if(typeof souMestre==="undefined"||!souMestre||(!teste&&(typeof CTX==="undefined"||!CTX))||typeof P!=="object"||!P)return false;
 let mud=false;M.pj=M.pj||{};
 Object.keys(P).forEach(k=>{
  const c=P[k];if(!c)return;const s=JSON.stringify(c),cur=M.pj[k];
  if(cur&&JSON.stringify(cur.c)===s)return;
  const t=Math.max((JOGS&&JOGS[k]&&JOGS[k].t)||0,(cur&&cur.t)||0)||Date.now();
  M.pj[k]={c:JSON.parse(s),t};mud=true;
 });
 return mud;
}
function instalar(){
 if(typeof montarP!=="function"||typeof commit!=="function")return false;
 const m0=montarP;
 montarP=function(){const r=m0.apply(this,arguments);try{if(sincronizar())setTimeout(()=>{try{commit()}catch(e){}},0)}catch(e){}return r};
 const c0=commit;
 commit=function(){try{sincronizar()}catch(e){}return c0.apply(this,arguments)};
 window.__pjs40api={sincronizar};
 return true;
}
if(!instalar()){const t=setInterval(()=>{if(instalar())clearInterval(t)},300)}
})();
