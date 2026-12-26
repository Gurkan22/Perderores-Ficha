/* Perdedores · V40 · Proteção: puxar para si parte do dano de um aliado (pedido do Igor, 26/12/2026).
   Efeito novo na lista do criador de passivas (e das habilidades):
     Proteção I   (1 UTL): até 8 do dano que o aliado protegido sofreria vem para você.
     Proteção II  (2 UTL): até 16.
     Proteção III (3 UTL): até 32.
   Valor fixo, sem percentual: regra 3 das passivas proíbe porcentagem (mesma escala do Aumento de defesa, em dobro porque o dano não some, muda de alvo).
   Na mesa é automático. A parte puxada passa pelas defesas de quem protege:
     bloqueio (só contra ataques e habilidades, não contra DoT), escudo, resistências, fraquezas, Aumento de defesa e demais reduções.
   O aliado protegido recebe só o que sobrou. Dano Verdadeiro não é puxado.
   Um aliado por vez: quem protege escolhe na folha ("Proteger aliado", ação livre).
   Sem escolha, protege o aliado com o HP mais baixo (em %) no momento do golpe. */
(function(){
"use strict";
const W=window,D=document;
const NIV=[["Proteção I",1,8],["Proteção II",2,16],["Proteção III",3,32]];
const DESC=p=>"Até "+p+" do dano que o aliado protegido sofreria vem para você e passa pelo seu bloqueio, escudo e defesas (um aliado por vez)";
/* ---------- criador (guia) ---------- */
function instalarGuia(){
 if(typeof EF==="undefined"||!Array.isArray(EF)||typeof telaPassiva!=="function")return false;
 if(EF.some(e=>e&&/^Proteção I/.test(e.n)))return true;
 NIV.forEach(([n,c,p])=>EF.push({id:EF.length,g:"buff",n,c,por:"r",d:DESC(p),fora:false,tp:null,fn:null,req:null}));
 return true;
}
/* ---------- mesa ---------- */
const nivelDe=a=>{
 if(!a||!a.habs)return 0;let n=0;
 a.habs.forEach(h=>{if(!h)return;const t=(h.desc||"")+" "+(h.nome||"");const m=t.match(/Prote[cç][aã]o (III|II|I)\b/);if(m)n=Math.max(n,m[1].length)});
 return n;
};
const pctDe=a=>{const n=nivelDe(a);return n?NIV[n-1][2]:0};
let FORA=0,DENTRO=0;
function protetorDe(alvo){
 if(!alvo||alvo.inv)return null;
 const cands=todos().filter(p=>p!==alvo&&p.lado===alvo.lado&&!fora(p)&&!morto(p)&&pctDe(p)>0);
 const esc=cands.find(p=>p.prot40===alvo.id);if(esc)return esc;
 return cands.find(p=>{
  if(p.prot40&&C(p.prot40)&&!fora(C(p.prot40)))return false;
  const al=todos().filter(x=>x!==p&&x.lado===p.lado&&!x.inv&&!fora(x)).sort((a,b)=>a.hp.v/a.hp.m-b.hp.v/b.hp.m)[0];
  return al&&al.id===alvo.id;
 })||null;
}
function instalarMesa(){
 if(typeof aplicarDano!=="function"||typeof todos!=="function"||typeof itensFolha!=="function"||typeof executarAtaque0!=="function")return false;
 W.__protecao40=1;
 // conta quando o dano vem de ataque ou habilidade (aí o bloqueio de quem protege entra)
 ["executarAtaque0","executarHab0"].forEach(n=>{const f=W[n];if(typeof f!=="function")return;W[n]=function(){DENTRO++;try{return f.apply(this,arguments)}finally{DENTRO--}}});
 const d0=aplicarDano;
 aplicarDano=function(alvo,v,tipo,rec){
  if(FORA||!souMestre||!alvo||(rec&&rec!=="hp")||!(v>0)||/^verdadeiro$/i.test(tipo||""))return d0.apply(this,arguments);
  const p=protetorDe(alvo);if(!p)return d0.apply(this,arguments);
  const pct=pctDe(p),parte=Math.min(Math.round(v),pct),resto=Math.round(v)-parte;
  log("🛡 "+p.nome+" puxa "+parte+" do dano de "+alvo.nome+" (Proteção "+["I","II","III"][nivelDe(p)-1]+").");
  FORA++;let r;
  try{
   // bloqueio de quem protege entra contra ataques e habilidades (o leitor de dano da mesa aplica bloqueio, resistências, defesas e escudo)
   d0.call(this,p,parte,tipo,"hp",DENTRO>0);
   const args=[].slice.call(arguments);args[1]=resto;
   r=resto>0?d0.apply(this,args):{final:0,abs:0,p:[]};
  }finally{FORA--}
  return r;
 };
 // escolha do protegido: item na folha (ação livre)
 itensFolha=(f=>function(a){const o=f.apply(this,arguments);try{if(a&&pctDe(a)){const al=a.prot40&&C(a.prot40);o.push({g:"Livre",ico:"🛡",nome:"Proteger aliado",sub:al?"protegendo "+al.nome:"automático: o mais ferido",d:{op:"prot40"},at:`data-prot40abre="${a.id}"`})}}catch(e){}return o})(itensFolha);
 if(typeof ACAO_OPS!=="undefined"&&Array.isArray(ACAO_OPS)&&!ACAO_OPS.includes("prot40"))ACAO_OPS.push("prot40");
 if(typeof classificar==="function")classificar=(f=>function(e,o){return o&&o.op==="prot40"?{cat:"livre"}:f.apply(this,arguments)})(classificar);
 const definir=(p,id)=>{p=C(p.id)||p;p.prot40=id||null;const al=id&&C(id);log("🛡 "+p.nome+(al?" passa a proteger "+al.nome+".":" volta a proteger o aliado mais ferido."))};
 function abrirEscolha(p){
  const als=todos().filter(x=>x!==p&&x.lado===p.lado&&!x.inv);
  abrir(()=>`<h3>Proteger aliado</h3><p class="muted small">${esc(p.nome)} puxa até ${pctDe(p)} do dano do aliado escolhido. A parte puxada passa pelo bloqueio, escudo e defesas dele. Ação livre.</p>
  <label class="fld"><span>Aliado</span><select id="prot40sel"><option value="">Automático: o mais ferido</option>${als.map(x=>`<option value="${x.id}" ${p.prot40===x.id?"selected":""}>${esc(x.nome)}</option>`).join("")}</select></label>
  <div class="row"><button class="b pri" data-prot40ok="${p.id}">Confirmar</button></div>`);
 }
 D.addEventListener("click",ev=>{
  const b=ev.target.closest&&ev.target.closest("[data-prot40abre],[data-prot40ok]");if(!b)return;
  ev.preventDefault();ev.stopImmediatePropagation();
  if(b.dataset.prot40abre){try{fecharFolha()}catch(e){}const p=C(b.dataset.prot40abre);p&&abrirEscolha(p);return}
  const p=C(b.dataset.prot40ok),id=(D.getElementById("prot40sel")||{}).value||"";UI.modal=null;if(!p)return;
  if(souMestre){definir(p,id);commit();render()}else{pedir({op:"prot40",de:p.id,alvo:id});render()}
 },true);
 aplicarAuto=(f=>function(){if(souMestre&&UI.pedidos){let mud=0;UI.pedidos.slice().forEach(q=>{if(q.op!=="prot40")return;_fechaPed(q);const p=C(q.de);p&&(definir(p,q.alvo),mud=1)});mud&&(commit(),render())}return f.apply(this,arguments)})(aplicarAuto);
 // o leitor de passivas da mesa não reclama do trecho da Proteção (ele é tratado aqui)
 if(typeof pasLerTexto==="function"){const l0=pasLerTexto;pasLerTexto=function(t){const a=[].slice.call(arguments);a[0]=String(t||"").replace(/Prote[cç][aã]o (?:III|II|I)\b(?:\s*\[[^\]]*\])?,?\s*/g,"").replace(/,\s*([.;])/g,"$1").replace(/:\s*aplica\s*(?:em (?:um aliado|todos os aliados))?(?: por \d+ rodadas?)?\s*([.;])/gi,": $1");return l0.apply(this,a)};for(const k in l0)pasLerTexto[k]=l0[k]}
 W.__protecao40api={nivelDe,pctDe,protetorDe};
 return true;
}
let g=0,m=0;
const t=setInterval(()=>{g=g||instalarGuia();m=m||(W.__protecao40?1:instalarMesa());if(g&&m)clearInterval(t)},400);
})();
