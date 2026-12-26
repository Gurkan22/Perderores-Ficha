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
   "Salvar" e o pedido chega ao mestre, que aplica sozinho: o golpe erra ou o alvo não é atingido. */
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
const ofensiva=s=>!!s&&!s.power&&!SUP.test((s.name||"")+" "+(s.desc||""))&&(s.kind==="Dano"||(s.kind==="Narrativa"&&/\[[^\]]+\]/.test(s.desc||"")));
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
  const b=ev.target.closest&&ev.target.closest("[data-act=enemyConfirm],[data-salv40],[data-salv40go]");if(!b)return;
  if(b.matches("[data-salv40],[data-salv40go]")){
   ev.preventDefault();ev.stopImmediatePropagation();
   if(b.dataset.salv40){const[sid,aid]=b.dataset.salv40.split("|");usar(sid,aid)}
   const c=D.querySelector("[data-act=enemyConfirm]");const box=D.querySelector(".salv40");box&&box.remove();UI.salv40box=null;
   if(c){pulo=1;c.click()}
   return;
  }
  if(pulo){pulo=0;return}
  if(!souMestre)return;
  try{
   const q=UI.enemyPick,e=q&&C(q.actor),s=skillAtual(e);
   if(!e||!ofensiva(s))return;
   const alvos=[...D.querySelectorAll("#enemyTargets input:checked")].map(i=>C(i.value)).filter(t=>t&&t.lado==="a"&&!fora(t));
   const ops=[];alvos.forEach(t=>salvadores(t).forEach(x=>ops.push({x,t})));
   if(!ops.length)return;
   ev.preventDefault();ev.stopImmediatePropagation();
   const old=D.querySelector(".salv40");old&&old.remove();
   const div=D.createElement("div");div.className="reac-def salv40";
   div.innerHTML="<small>⚡ Reação antes do golpe</small>"+ops.map(o=>`<button class="b" data-salv40="${o.x.a.id}|${o.t.id}" title="${esc(o.x.h.nome)} · ${o.x.c} de energia">Salvamento<em>${esc(o.x.a.nome.split(" ")[0])} salva ${esc(o.t.nome.split(" ")[0])}</em></button>`).join("")+`<button class="b" data-salv40go="1">Seguir sem reação</button>`;
   (b.closest(".row")||b.parentElement).before(div);
   UI.salv40box={html:div.innerHTML,actor:e.id};
   W.__salv40pub&&W.__salv40pub.publicar("boss",e.id,alvos.map(t=>t.id).join(","),[...new Set(ops.map(o=>o.x.a.id))]);
  }catch(x){console.warn("salvamento40",x)}
 },!0);

 /* ---------- tempo real: aviso ao jogador ---------- */
 const meus=()=>todos().filter(c=>c&&(c.dono===meuId||c.id===meuId));
 let pubPend=0;
 function publicar(path,de,alvo,sv){
  const k=[path,de,alvo,M.rodada,M.vez].join("|");
  if(M.reac40&&M.reac40.k===k&&String(M.reac40.sv)===String(sv))return;
  M.reac40={k,path,de,alvo,sv};agendaCommit();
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
   const al=C(k.alvo),sv=reacoesDefesa().filter(x=>x.n==="Salvamento").map(x=>x.c.id);
   if(al&&al.lado==="a"&&sv.length)return publicar("atk",k.de,k.alvo,sv);
  }
  if(M.reac40&&M.reac40.path==="atk")despublicar("atk");
  if(M.reac40&&M.reac40.path==="boss"&&!D.querySelector(".salv40"))despublicar("boss");
 }
 function avisoJogador(){
  const old=D.getElementById("salv40aviso");
  const r=M.reac40;
  if(souMestre||!r||UI.tela==="tv"){old&&old.remove();return}
  const de=C(r.de),alvos=String(r.alvo).split(",").map(id=>C(id)).filter(Boolean);
  const eu=meus().find(c=>r.sv.includes(c.id)&&c.reacR!==M.rodada&&!fora(c)&&alvos.some(t=>t!==c));
  const al=eu&&alvos.find(t=>t!==eu);
  if(!eu||!de||!al||UI.salv40fora===r.k){old&&old.remove();return}
  const i=habSalv(eu);if(i<0){old&&old.remove();return}
  const h=eu.habs[i],c=custo(eu,h),pede=UI.salv40pediu===r.k;
  const html=`<b>⚡ ${esc(de.nome)} está atacando ${esc(al.nome)}!</b><span>${pede?"Pedido de Salvamento enviado ao mestre.":"Usar "+esc(h.nome)+" (Salvamento) e tirar "+esc(al.nome)+" do caminho? "+c+" de energia, conta como a reação da rodada."}</span>${pede?"":`<div class="row"><button class="b pri" data-salv40ped="${eu.id}|${al.id}">Salvar ${esc(al.nome.split(" ")[0])}</button><button class="b" data-salv40fora="1">Deixar</button></div>`}`;
  let el=old;if(!el){el=D.createElement("div");el.id="salv40aviso";D.body.appendChild(el)}
  if(el.innerHTML!==html)el.innerHTML=html;
 }
 W.addEventListener("click",ev=>{
  const b=ev.target.closest&&ev.target.closest("[data-salv40ped],[data-salv40fora]");if(!b)return;
  ev.preventDefault();ev.stopImmediatePropagation();
  const r=M.reac40;if(!r)return;
  if(b.dataset.salv40fora){UI.salv40fora=r.k;avisoJogador();return}
  const[sid,aid]=b.dataset.salv40ped.split("|");
  UI.salv40pediu=r.k;avisoJogador();
  try{pedir({alvo:sid,para:aid,op:"salv40",k:r.k})}catch(e){}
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
 AUTO_OPS.includes("salv40")||AUTO_OPS.push("salv40");
 const a0=aplicarAuto;
 aplicarAuto=function(){
  if(souMestre&&UI.pedidos&&UI.pedidos.length){
   let f=0;UI.pedidos.slice().forEach(p=>{if(p.op!=="salv40")return;_fechaPed(p);f=1;receber(p)});
   if(f){commit();render()}
  }
  return a0.apply(this,arguments);
 };
 const rd0=render;
 render=function(){const r=rd0.apply(this,arguments);try{vigiarAtaque();avisoJogador()}catch(e){console.warn("salvamento40",e)}return r};
 W.__salv40api={salvadores,usar,ofensiva,receber,publicar,despublicar};
 return true;
}
if(!instalar()){const t=setInterval(()=>{if(instalar())clearInterval(t)},300)}
})();
