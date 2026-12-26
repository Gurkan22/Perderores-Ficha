/* Perdedores · V40 · "Divide o dano do aliado": em combate, quem tem a passiva marca quantos aliados quiser
   (ou "Todos os aliados") no painel da passiva. Sem custo extra na criação: quem sofre é quem divide.
   O teto "até X por golpe" vale para cada golpe em cada aliado. A escolha única antiga continua valendo até ser trocada. */
(function(){
"use strict";
const W=window,D=document;
function instalar(){
 if(typeof commit!=="function"||typeof todos!=="function"||typeof C!=="function"||!W.__divide40prot)return false;
 D.addEventListener("change",ev=>{
  const s=ev.target.closest&&ev.target.closest("[data-div40]");if(!s)return;
  const parts=s.dataset.div40.split("|"),id=parts[0],cid=parts[parts.length-1],src=parts.slice(1,-1).join("|"),a=C(id);if(!a)return;
  const p={src,nome:src};a.pasEscN=a.pasEscN||{};
  if(cid==="*"){a.pasEscN[src]=s.checked?"todos":W.__divide40prot(a,p).filter(()=>false)}
  else{let L=W.__divide40prot(a,p).slice();L=s.checked?Array.from(new Set(L.concat(cid))):L.filter(x=>x!==cid);a.pasEscN[src]=L}
  if(a.pasEsc&&a.pasEsc[src])delete a.pasEsc[src];
  const v=a.pasEscN[src];
  log(a.nome+" divide o dano de: "+(v==="todos"?"todos os aliados":(v.map(x=>(C(x)||{}).nome).filter(Boolean).join(", ")||"ninguém"))+".");
  commit();render();
 });
 // condições "enquanto o aliado escolhido estiver de pé/caído": com vários marcados, vale o primeiro
 if(typeof pasEscolhido==="function"){const e0=pasEscolhido;pasEscolhido=function(a,p){const r=e0.apply(this,arguments);if(r||!a||!p)return r;const L=(a.pasEscN||{})[p.src||p.nome];return Array.isArray(L)&&L.length?L[0]:""}}
 W.__divide40=1;return true;
}
if(!instalar()){const t=setInterval(()=>{if(instalar())clearInterval(t)},300)}
})();
