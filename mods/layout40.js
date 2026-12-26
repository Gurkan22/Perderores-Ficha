/* Perdedores · V40 · o botão de reação (😀) nunca fica em cima do painel do personagem.
   Celular: sobe para cima do painel de baixo. Computador: fica à esquerda da coluna do painel.
   Computador: a coluna do painel começa abaixo de qualquer barra fixa no topo da tela (ex.: barra da conta
   na mesa online, inclusive a #hubbar que não é fixa), para o cabeçalho "Vez de" e a foto não ficarem cortados. */
(function(){
"use strict";
const W=window,D=document;
if(W.__layout40)return;W.__layout40=1;
function barraTopo(pn){
 let fim=0;
 for(const el of D.body.querySelectorAll("*")){
  if(el===pn||pn.contains(el)||el.contains(pn))continue;
  const cs=getComputedStyle(el);if(cs.position!=="fixed"&&cs.position!=="sticky")continue;
  if(cs.display==="none"||cs.visibility==="hidden")continue;
  const r=el.getBoundingClientRect();
  if(r.top<=1&&r.height>0&&r.height<120&&r.width>=innerWidth*.5&&r.bottom>fim)fim=r.bottom;
 }
 // barra da mesa online (#hubbar): fica no fluxo da página, por cima do painel fixo; some quando a página rola
 const hb=D.getElementById("hubbar");
 if(hb&&!pn.contains(hb)&&getComputedStyle(hb).display!=="none"){const r=hb.getBoundingClientRect();if(r.bottom>fim)fim=r.bottom}
 return Math.max(0,Math.round(fim));
}
function colunaTopo(){
 const pn=D.querySelector("#app.compainel .painel");if(!pn)return;
 if(innerWidth<1100||D.getElementById("app").classList.contains("pfch")){pn.style.top="";return}
 pn.style.top="";
 const t=barraTopo(pn);pn.style.top=t?t+"px":"";
}
function ajustar(){
 try{colunaTopo()}catch(e){}
 const rb=D.getElementById("reacBar");if(!rb)return;
 const pn=D.querySelector("#app.compainel .painel");
 rb.style.bottom="";rb.style.right="";
 if(!pn||getComputedStyle(pn).display==="none")return;
 const r=pn.getBoundingClientRect();if(!r.width||!r.height)return;
 if(r.left>0&&r.top<=130&&r.bottom>=innerHeight-2&&r.height>=innerHeight-130){rb.style.right=(innerWidth-r.left+14)+"px";return}   // coluna à direita
 if(r.bottom>=innerHeight-2&&r.top>0){rb.style.bottom=(innerHeight-r.top+10)+"px"}                    // gaveta embaixo
}
let pend=0;const agenda=()=>{if(pend)return;pend=requestAnimationFrame(()=>{pend=0;try{ajustar()}catch(e){}})};
function instalar(){
 if(typeof render!=="function")return false;
 const r0=render;render=function(){const r=r0.apply(this,arguments);agenda();return r};
 addEventListener("resize",agenda);
 addEventListener("scroll",()=>{try{colunaTopo()}catch(e){}},{passive:true});
 D.addEventListener("click",()=>setTimeout(agenda,60),true);
 W.__layout40api={ajustar};agenda();
 return true;
}
if(!instalar()){const t=setInterval(()=>{if(instalar())clearInterval(t)},300)}
})();
