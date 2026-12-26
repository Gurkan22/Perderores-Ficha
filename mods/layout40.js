/* Perdedores · V40 · o botão de reação (😀) nunca fica em cima do painel do personagem.
   Celular: sobe para cima do painel de baixo. Computador: fica à esquerda da coluna do painel. */
(function(){
"use strict";
const W=window,D=document;
if(W.__layout40)return;W.__layout40=1;
function ajustar(){
 const rb=D.getElementById("reacBar");if(!rb)return;
 const pn=D.querySelector("#app.compainel .painel");
 rb.style.bottom="";rb.style.right="";
 if(!pn||getComputedStyle(pn).display==="none")return;
 const r=pn.getBoundingClientRect();if(!r.width||!r.height)return;
 if(r.left>0&&r.top<=1&&r.height>=innerHeight-2){rb.style.right=(innerWidth-r.left+14)+"px";return}   // coluna à direita
 if(r.bottom>=innerHeight-2&&r.top>0){rb.style.bottom=(innerHeight-r.top+10)+"px"}                    // gaveta embaixo
}
let pend=0;const agenda=()=>{if(pend)return;pend=requestAnimationFrame(()=>{pend=0;try{ajustar()}catch(e){}})};
function instalar(){
 if(typeof render!=="function")return false;
 const r0=render;render=function(){const r=r0.apply(this,arguments);agenda();return r};
 addEventListener("resize",agenda);
 D.addEventListener("click",()=>setTimeout(agenda,60),true);
 W.__layout40api={ajustar};agenda();
 return true;
}
if(!instalar()){const t=setInterval(()=>{if(instalar())clearInterval(t)},300)}
})();
