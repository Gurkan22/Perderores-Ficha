/* Perdedores · V40 · Salvamento contra as habilidades dos inimigos do bestiário.
   Livro: "Reação: quando um aliado for alvo de um ataque ou receber um debuff, o usuário o tira do caminho,
   e o ataque erra ou o debuff não é aplicado. Uma vez por Rodada. Não funciona contra Suprema nem Domínio."
   Antes: o Salvamento só aparecia no ataque comum (janela de esquiva/bloqueio) e nos debuffs aplicados por
   personagens. As habilidades dos inimigos do bestiário (dano ou efeito) acertavam direto, sem chance de reação.
   Agora: ao confirmar uma habilidade de inimigo contra um aliado, se alguém puder usar o Salvamento, a janela
   pergunta antes. Quem é salvo não recebe o dano nem o efeito daquela habilidade.
   Também: o Salvamento do ataque comum some quando o golpe vem de uma Suprema ou de um Domínio.
   Em tempo real: enquanto um aliado está sendo atacado (janela de ataque do mestre aberta, ou a pergunta
   "Reação antes do golpe" do bestiário), a mesa avisa na tela do jogador que tem o Salvamento. Ele toca em
   "Salvar" e o pedido chega ao mestre, que aplica sozinho: o golpe erra ou o alvo não é atingido.
   Interceptar (V40, mesma janela e mesmo aviso): o Defensor toma o golpe no lugar do aliado.
   - Habilidade do bestiário: troca o alvo marcado pelo Defensor antes de confirmar (se ele já não for alvo).
   - Ataque comum: depois de interceptar, o Defensor não pode esquivar (recebe o golpe; pode bloquear).
   - O escudo da habilidade passa pela Fratura e, sendo do Defensor, é escudo firme.
   - Em tempo real: o jogador do Defensor vê "Interceptar" e o pedido chega ao mestre. */
(function(){
"use strict";
const W=window,D=document;
if(W.__salv40)return;
const RE=/salvamento/i,SUP=/suprema|ultimate|dom[ií]nio/i;
const habSalv=a=>(a.habs||[]).findIndex(h=>h&&RE.test((h.desc||"")+" "+(h.nome||"")));
const custo=(a,h)=>{try{return typeof custoHab==="function"?custoHab(a,h):(+h.custo||0)}catch(e){return +h.custo||0}};
function salvadores(alvo){
 if(!alvo||alvo.lado!=="a")return[];
 return todos().filter(a=>a&&a!==alvo&&a.lado==="a"&&!fora(a)&&!a.inv&&a.reacR!==M.rodada).map(a=>{const i=habSalv(a);if(i<0)return null;const h=a.habs[i],c=custo(a,h);return (a.en&&a.en.v||0)>=c?{a,i,h,c}:null}).filter(Boolean);
}
function skillAtual(e){
 const q=UI.enemyPick;if(!q||!e||q.actor!==e.id)return null;
 if(q.id==="power")return{name:"Poder da fase",kind:"Poder",desc:"",power:1};
 return q.id==="basic"?(e.orbSkills||[]).find(s=>s.basic):(e.orbSkills||[])[q.id];
}
const ofensiva=s=>!!s&&!s.power&&!SUP.test((s.name||"")+" "+(s.desc||""))&&(s.kind==="Dano"||(s.kind==="Narrativa"&&(/\[[^\]]+\]/.test(s.desc||"")||(s.efs||[]).some(e=>{try{return infoEf(e.nome)[0]==="d"}catch(x){return false}}))));
let pulo=0;
function usar(sid,aid){
 const s=C(sid),al=C(aid);if(!s||!al)return false;
 const i=habSalv(s);if(i<0||s.reacR===M.rodada)return false;
 const h=s.habs[i],c=custo(s,h);if((s.en.v||0)<c)return false;
 const antes=s.en.v;s.en.v-=c;try{typeof checarEnergia==="function"&&checarEnergia(s,antes)}catch(e){}
 s.reacR=M.rodada;al.salvo40=1;
 log("⚡ "+s.nome+" usa "+h.nome+" (Salvamento): "+al.nome+" sai do caminho e não é atingido.");
 return true;
}
const REI=/interceptar/i;
const habInt=a=>(a.habs||[]).findIndex(h=>h&&REI.test((h.desc||"")+" "+(h.nome||"")));
function interceptadores(alvo,exclui){
 if(!alvo||alvo.lado!=="a")return[];
 return todos().filter(a=>a&&a!==alvo&&a.lado==="a"&&!fora(a)&&!a.inv&&a.reacR!==M.rodada&&!(exclui&&exclui.includes(a.id))).map(a=>{const i=habInt(a);if(i<0)return null;const h=a.habs[i],c=custo(a,h);return (a.en&&a.en.v||0)>=c?{a,i,h,c}:null}).filter(Boolean);
}
function escudoInterceptar(s,h){
 const v=Math.max(0,Math.round(+h.s||0));if(!v)return 0;
 const g=typeof fratura==="function"?fratura(s,v):v;s.esc=(s.esc||0)+g;
 try{if(W.__defensor40api&&W.__defensor40api.ehDef(s))s.escDef40=(s.escDef40||0)+g}catch(e){}
 return g;
}
function interceptarBoss(iid,tid){
 const s=C(iid),al=C(tid);if(!s||!al)return false;
 const i=habInt(s);if(i<0||s.reacR===M.rodada)return false;
 const h=s.habs[i],c=custo(s,h);if((s.en.v||0)<c)return false;
 const caixas=[...D.querySelectorAll("#enemyTargets input")];
 try{const sel=UI.enemyPick&&UI.enemyPick.sel;if(sel&&!caixas.some(x=>x.checked))caixas.forEach(x=>x.checked=sel.includes(x.value))}catch(e){}
 const bAl=caixas.find(x=>x.value===tid),bS=caixas.find(x=>x.value===iid);
 if(!bAl||!bAl.checked||(bS&&bS.checked))return false;
 const antes=s.en.v;s.en.v-=c;try{typeof checarEnergia==="function"&&checarEnergia(s,antes)}catch(e){}
 s.reacR=M.rodada;const g=escudoInterceptar(s,h);
 bAl.checked=false;
 if(bS)bS.checked=true;else{const inp=D.createElement("input");inp.type="checkbox";inp.value=iid;inp.checked=true;inp.hidden=true;inp.dataset.icp40="1";bAl.parentElement.appendChild(inp)}
 try{if(UI.enemyPick)UI.enemyPick.sel=[...D.querySelectorAll("#enemyTargets input:checked")].map(i=>i.value)}catch(e){}
 log("⚡ "+s.nome+" usa "+h.nome+" (Interceptar) e recebe o golpe no lugar de "+al.nome+(g?" com "+g+" de escudo":"")+".");
 return true;
}
function limpar(){try{todos().forEach(a=>{a&&a.salvo40&&delete a.salvo40})}catch(e){}}
function instalar(){
 if(typeof orbBoss!=="object"||!orbBoss.confirmAction||typeof aplicarDano!=="function"||typeof addEfeito!=="function"||typeof reacoesDefesa!=="function")return false;
 W.__salv40=1;
 // quem foi salvo não recebe o dano nem o efeito desta habilidade
 const d0=aplicarDano;
 aplicarDano=function(a){if(a&&a.salvo40)return 0;return d0.apply(this,arguments)};
 const e0=addEfeito;
 addEfeito=function(a,n,g){if(a&&a.salvo40&&g!=="b")return;return e0.apply(this,arguments)};
 const c0=orbBoss.confirmAction;
 orbBoss.confirmAction=function(){try{return c0.apply(this,arguments)}finally{limpar();UI.salv40box=null;try{W.__salv40pub&&W.__salv40pub.despublicar("boss")}catch(e){}}};
 // ataque comum: sem Salvamento contra Suprema ou Domínio
 const r0=reacoesDefesa;
 reacoesDefesa=function(){
  const l=r0.apply(this,arguments);
  try{
   const k=UI.atk,de=k&&C(k.de),m=k&&/^hab(\d+)/.exec(k.acao||""),h=m&&de&&(de.habs||[])[+m[1]];
   if(h&&(h.sup||h.suprema||SUP.test((h.tipo||"")+" "+(h.tipoOrig||"")+" "+(h.nome||"")+" "+(h.desc||""))))return l.filter(x=>x.n!=="Salvamento");
  }catch(e){}
  return l;
 };
 // salvar de debuff: alvo que já saiu de campo não trava mais
 if(typeof salvarDebuff==="function"){const s0=salvarDebuff;salvarDebuff=function(a,pid){const o=(M.salvPend||[]).find(x=>x.pid===pid);if(o&&!C(o.alvo)){M.salvPend=M.salvPend.filter(x=>x!==o);log("Salvamento indisponível: o alvo saiu de campo.");return false}return s0.apply(this,arguments)}}
 W.addEventListener("click",ev=>{
  const b=ev.target.closest&&ev.target.closest("[data-act=enemyConfirm],[data-salv40],[data-salv40go],[data-icp40]");if(!b)return;
  if(b.matches("[data-salv40],[data-salv40go],[data-icp40]")){
   ev.preventDefault();ev.stopImmediatePropagation();
   if(b.dataset.salv40){const[sid,aid]=b.dataset.salv40.split("|");usar(sid,aid)}
   if(b.dataset.icp40){const[iid,tid]=b.dataset.icp40.split("|");interceptarBoss(iid,tid)}
   const c=D.querySelector("[data-act=enemyConfirm]");const box=D.querySelector(".salv40");box&&box.remove();UI.salv40box=null;
   if(c){pulo=1;c.click()}
   return;
  }
  if(pulo){pulo=0;return}
  if(!souMestre)return;
  try{
   const q=UI.enemyPick,e=q&&C(q.actor),s=skillAtual(e);
   if(!e||!ofensiva(s))return;
   try{q.sel=[...D.querySelectorAll("#enemyTargets input:checked")].map(i=>i.value)}catch(x){}
   const alvos=[...D.querySelectorAll("#enemyTargets input:checked")].map(i=>C(i.value)).filter(t=>t&&t.lado==="a"&&!fora(t));
   const ops=[];alvos.forEach(t=>salvadores(t).forEach(x=>ops.push({x,t})));
   const ids=alvos.map(t=>t.id),ops2=[];alvos.forEach(t=>interceptadores(t,ids).forEach(x=>ops2.push({x,t})));
   if(!ops.length&&!ops2.length)return;
   ev.preventDefault();ev.stopImmediatePropagation();
   const old=D.querySelector(".salv40");old&&old.remove();
   const div=D.createElement("div");div.className="reac-def salv40";
   div.innerHTML="<small>⚡ Reação antes do golpe</small>"+ops.map(o=>`<button class="b" data-salv40="${o.x.a.id}|${o.t.id}" title="${esc(o.x.h.nome)} · ${o.x.c} de energia">Salvamento<em>${esc(o.x.a.nome.split(" ")[0])} salva ${esc(o.t.nome.split(" ")[0])}</em></button>`).join("")+ops2.map(o=>`<button class="b" data-icp40="${o.x.a.id}|${o.t.id}" title="${esc(o.x.h.nome)} · ${o.x.c} de energia">Interceptar<em>${esc(o.x.a.nome.split(" ")[0])} toma o golpe de ${esc(o.t.nome.split(" ")[0])}</em></button>`).join("")+`<button class="b" data-salv40go="1">Seguir sem reação</button>`;
   (b.closest(".row")||b.parentElement).before(div);
   UI.salv40box={html:div.innerHTML,actor:e.id};
   W.__salv40pub&&W.__salv40pub.publicar("boss",e.id,alvos.map(t=>t.id).join(","),[...new Set(ops.map(o=>o.x.a.id))],[...new Set(ops2.map(o=>o.x.a.id))]);
  }catch(x){console.warn("salvamento40",x)}
 },!0);

 /* ---------- tempo real: aviso ao jogador ---------- */
 const meus=()=>todos().filter(c=>c&&(c.dono===meuId||c.id===meuId));
 let pubPend=0;
 function publicar(path,de,alvo,sv,ic){
  const k=[path,de,alvo,M.rodada,M.vez].join("|");ic=ic||[];
  if(M.reac40&&M.reac40.k===k&&String(M.reac40.sv)===String(sv)&&String(M.reac40.ic||[])===String(ic))return;
  M.reac40={k,path,de,alvo,sv,ic};agendaCommit();
 }
 function despublicar(path){if(M.reac40&&(!path||M.reac40.path===path)){delete M.reac40;agendaCommit()}}
 function agendaCommit(){if(pubPend)return;pubPend=setTimeout(()=>{pubPend=0;try{commit()}catch(e){}},0)}
 W.__salv40pub={publicar,despublicar};
 function reporCaixa(){
  const bx=UI.salv40box;if(!bx)return;
  const c=D.querySelector("[data-act=enemyConfirm]");
  if(!c||!UI.enemyPick||UI.enemyPick.actor!==bx.actor){UI.salv40box=null;return}
  if(D.querySelector(".salv40"))return;
  const div=D.createElement("div");div.className="reac-def salv40";div.innerHTML=bx.html;(c.closest(".row")||c.parentElement).before(div);
 }
 function vigiarAtaque(){
  if(!souMestre)return;
  reporCaixa();
  const k=UI.atk;
  if(k&&k.fase===1&&UI.modal){
   const al=C(k.alvo),rd=reacoesDefesa(),sv=rd.filter(x=>x.n==="Salvamento").map(x=>x.c.id),ic=k.icp40?[]:rd.filter(x=>x.n==="Interceptar").map(x=>x.c.id);
   if(al&&al.lado==="a"&&(sv.length||ic.length))return publicar("atk",k.de,k.alvo,sv,ic);
  }
  if(M.reac40&&M.reac40.path==="atk")despublicar("atk");
  if(M.reac40&&M.reac40.path==="boss"&&!D.querySelector(".salv40"))despublicar("boss");
 }
 function avisoJogador(){
  const old=D.getElementById("salv40aviso");
  const r=M.reac40;
  if(souMestre||!r||UI.tela==="tv"){old&&old.remove();return}
  const de=C(r.de),alvos=String(r.alvo).split(",").map(id=>C(id)).filter(Boolean),ic=r.ic||[],sv=r.sv||[];
  const eu=meus().find(c=>(sv.includes(c.id)||ic.includes(c.id))&&c.reacR!==M.rodada&&!fora(c)&&alvos.some(t=>t!==c));
  const al=eu&&alvos.find(t=>t!==eu);
  if(!eu||!de||!al||UI.salv40fora===r.k){old&&old.remove();return}
  const iS=sv.includes(eu.id)?habSalv(eu):-1,iI=ic.includes(eu.id)?habInt(eu):-1;
  if(iS<0&&iI<0){old&&old.remove();return}
  const pede=UI.salv40pediu===r.k,a1=al.nome.split(" ")[0],ops=[];
  if(iS>=0){const h=eu.habs[iS];ops.push({t:"Usar "+esc(h.nome)+" (Salvamento) e tirar "+esc(al.nome)+" do caminho? "+custo(eu,h)+" de energia.",b:`<button class="b pri" data-salv40ped="${eu.id}|${al.id}">Salvar ${esc(a1)}</button>`})}
  if(iI>=0){const h=eu.habs[iI];ops.push({t:"Usar "+esc(h.nome)+" (Interceptar) e tomar o golpe no lugar de "+esc(al.nome)+"? "+custo(eu,h)+" de energia.",b:`<button class="b pri" data-icp40ped="${eu.id}|${al.id}">Interceptar</button>`})}
  const html=`<b>⚡ ${esc(de.nome)} está atacando ${esc(al.nome)}!</b><span>${pede?"Pedido de reação enviado ao mestre.":ops.map(o=>o.t).join(" ")+" Conta como a reação da rodada."}</span>${pede?"":`<div class="row">${ops.map(o=>o.b).join("")}<button class="b" data-salv40fora="1">Deixar</button></div>`}`;
  let el=old;if(!el){el=D.createElement("div");el.id="salv40aviso";D.body.appendChild(el)}
  if(el.innerHTML!==html)el.innerHTML=html;
 }
 W.addEventListener("click",ev=>{
  const b=ev.target.closest&&ev.target.closest("[data-salv40ped],[data-salv40fora],[data-icp40ped]");if(!b)return;
  ev.preventDefault();ev.stopImmediatePropagation();
  const r=M.reac40;if(!r)return;
  if(b.dataset.salv40fora){UI.salv40fora=r.k;avisoJogador();return}
  const ic=!!b.dataset.icp40ped,[sid,aid]=(b.dataset.salv40ped||b.dataset.icp40ped).split("|");
  UI.salv40pediu=r.k;avisoJogador();
  try{pedir({alvo:sid,para:aid,op:ic?"icp40":"salv40",k:r.k})}catch(e){}
 },!0);
 function receber(p){
  const r=M.reac40,s=C(p.alvo),al=C(p.para);
  if(!r||r.k!==p.k||!s||!al||!String(r.alvo).split(",").includes(al.id)){log("Salvamento de "+(s?s.nome:"um aliado")+" chegou tarde: o ataque já foi resolvido.");return false}
  if(r.path==="atk"){
   const i=habSalv(s);if(i<0||!UI.atk||UI.atk.fase!==1||UI.atk.alvo!==al.id)return false;
   usarReacaoDef("Salvamento",s.id,i);despublicar("atk");return true;
  }
  if(!usar(s.id,al.id))return false;
  const bt=D.querySelector(`.salv40 [data-salv40="${s.id}|${al.id}"]`);
  if(bt){const box=bt.closest(".salv40");bt.outerHTML=`<span class="b on">✓ ${esc(s.nome.split(" ")[0])} salvou ${esc(al.nome.split(" ")[0])}</span>`;box&&!box.querySelector("[data-salv40]")&&box.querySelector("[data-salv40go]")&&(box.querySelector("[data-salv40go]").textContent="Continuar");box&&UI.salv40box&&(UI.salv40box.html=box.innerHTML)}
  despublicar("boss");commit();return true;
 }
 function receberIcp(p){
  const r=M.reac40,s=C(p.alvo),al=C(p.para);
  if(!r||r.k!==p.k||!s||!al||!String(r.alvo).split(",").includes(al.id)){log("Interceptar de "+(s?s.nome:"um aliado")+" chegou tarde: o ataque já foi resolvido.");return false}
  if(r.path==="atk"){
   const i=habInt(s);if(i<0||!UI.atk||UI.atk.fase!==1||UI.atk.alvo!==al.id)return false;
   usarReacaoDef("Interceptar",s.id,i);despublicar("atk");return true;
  }
  if(!interceptarBoss(s.id,al.id))return false;
  const bt=D.querySelector(`.salv40 [data-icp40="${s.id}|${al.id}"]`);
  if(bt){const box=bt.closest(".salv40");bt.outerHTML=`<span class="b on">✓ ${esc(s.nome.split(" ")[0])} intercepta ${esc(al.nome.split(" ")[0])}</span>`;box&&box.querySelector("[data-salv40go]")&&(box.querySelector("[data-salv40go]").textContent="Continuar");box&&UI.salv40box&&(UI.salv40box.html=box.innerHTML)}
  despublicar("boss");commit();return true;
 }
 AUTO_OPS.includes("salv40")||AUTO_OPS.push("salv40");
 AUTO_OPS.includes("icp40")||AUTO_OPS.push("icp40");
 const a0=aplicarAuto;
 aplicarAuto=function(){
  if(souMestre&&UI.pedidos&&UI.pedidos.length){
   let f=0;UI.pedidos.slice().forEach(p=>{if(p.op!=="salv40"&&p.op!=="icp40")return;_fechaPed(p);f=1;p.op==="icp40"?receberIcp(p):receber(p)});
   if(f){commit();render()}
  }
  return a0.apply(this,arguments);
 };
 if(typeof usarReacaoDef==="function"){
  const u0=usarReacaoDef;
  usarReacaoDef=function(n,id,i){
   if(n!=="Interceptar")return u0.apply(this,arguments);
   const s=C(id),h=s&&(s.habs||[])[+i],e0=s?(s.esc||0):0;
   const r=u0.apply(this,arguments);
   try{if(s&&h&&UI.atk&&UI.atk.alvo===s.id){s.esc=e0;escudoInterceptar(s,h);UI.atk.icp40=s.id;commit()}}catch(e){console.warn("interceptar40",e)}
   return r;
  };
 }
 function semEsquiva(){
  const k=UI.atk;if(!k||k.fase!==1||!k.icp40||k.alvo!==k.icp40)return;
  const bs=[...D.querySelectorAll('[data-act="aEsq"],[data-act="aEsqBuff"]')];if(!bs.length)return;
  bs.forEach(b=>b.remove());
  if(!D.querySelector(".icp40-nota")){const s=C(k.icp40),pn=D.querySelector('[data-act="aBloq"],[data-act="aAcerto"]');if(s&&pn){const n=D.createElement("p");n.className="small icp40-nota";n.textContent=s.nome+" interceptou o golpe: recebe o ataque (pode bloquear, não pode esquivar).";(pn.closest(".row")||pn.parentElement).before(n)}}
 }
 const rd0=render;
 render=function(){const r=rd0.apply(this,arguments);try{vigiarAtaque();avisoJogador();semEsquiva()}catch(e){console.warn("salvamento40",e)}return r};
 W.__salv40api={salvadores,usar,ofensiva,receber,publicar,despublicar,interceptadores,interceptarBoss,receberIcp};
 return true;
}
if(!instalar()){const t=setInterval(()=>{if(instalar())clearInterval(t)},300)}
})();
