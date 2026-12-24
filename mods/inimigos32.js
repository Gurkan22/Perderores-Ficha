/* Perdedores · publicar inimigos para todos.
   Em "Meus inimigos", cada inimigo ganha o botão Publicar e a lista ganha a aba "Da comunidade",
   onde qualquer mestre copia um inimigo publicado para a própria biblioteca.
   As anotações privadas nunca vão junto. Precisa da tabela public_creatures
   (supabase/migration_v32_inimigos_publicos.sql). */
(function(){
"use strict";
const W=window,D=document;
if(W.__inimigos32)return;W.__inimigos32=1;
const TAB="public_creatures";
const sb=()=>W.PerdedoresSupabase&&W.PerdedoresSupabase.client;
const eu=()=>W.PerdedoresSupabase&&W.PerdedoresSupabase.user;
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let modo="meus",pub=null,com=null,aviso="",syncTok=0;

function caixa(){return D.querySelector("dialog.orb.forge")}
function apelido(){try{return(W.HUB&&HUB.perfil&&HUB.perfil.apelido)||(eu().user_metadata&&eu().user_metadata.nickname)||"Mestre"}catch(e){return"Mestre"}}
function meusItens(){try{return JSON.parse(localStorage.getItem(W.orbKey("orb_creatures"))||"[]")||[]}catch(e){return[]}}
function limpo(t){const c=JSON.parse(JSON.stringify(t||{}));c.notes="";return c}
function resumo(t){return{cat:t.cat||"",level:t.level||"",hp:t.hp||0,ca:t.ca||0,fases:(t.phases||[]).length||1,habs:(t.skills||[]).map(s=>s.name).slice(0,8),boss:!!t.boss,turns:t.turns||1,actions:t.actions||1}}
function miniatura(url){
 return new Promise(ok=>{
  if(!url)return ok("");
  const im=new Image();im.onload=()=>{try{const k=Math.min(1,120/Math.max(im.naturalWidth,im.naturalHeight)),c=D.createElement("canvas");c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));c.getContext("2d").drawImage(im,0,0,c.width,c.height);ok(c.toDataURL("image/jpeg",.8))}catch(e){ok("")}};im.onerror=()=>ok("");im.src=url;
 });
}
async function meusPublicados(){
 if(!eu()||!sb())return new Map();
 const{data,error}=await sb().from(TAB).select("creature_id,data").eq("owner_id",eu().id);
 if(error)throw error;
 return new Map((data||[]).map(r=>[r.creature_id,r.data]));
}
async function publicar(t){
 if(!eu()||!sb())throw Error("Entre na sua conta para publicar.");
 const data=limpo(t),s=resumo(t);s.thumb=await miniatura(t.photo);
 const row={owner_id:eu().id,creature_id:String(t.id),owner_name:apelido().slice(0,40),name:String(t.nome||"Inimigo").slice(0,80),summary:s,data,updated_at:new Date().toISOString()};
 const{error}=await sb().from(TAB).upsert(row,{onConflict:"owner_id,creature_id"});
 if(error)throw error;
 (pub||(pub=new Map())).set(String(t.id),data);com=null;
}
async function despublicar(id){
 const{error}=await sb().from(TAB).delete().eq("owner_id",eu().id).eq("creature_id",String(id));
 if(error)throw error;pub&&pub.delete(String(id));com=null;
}
/* quem edita ou exclui um inimigo publicado atualiza a versão da comunidade */
async function sincronizar(){
 const tok=++syncTok;
 try{
  pub=await meusPublicados();
  if(tok!==syncTok)return;
  const meus=meusItens(),ids=new Set(meus.map(t=>String(t.id)));
  for(const t of meus){const p=pub.get(String(t.id));if(p&&JSON.stringify(p)!==JSON.stringify(limpo(t)))await publicar(t)}
  for(const id of [...pub.keys()])if(!ids.has(id))await despublicar(id);
  aviso="";
 }catch(e){console.warn("inimigos32",e);pub=pub||new Map();aviso=eu()?"Publicar ainda não está disponível neste servidor.":""}
 decorar();
}
async function copiar(row){
 const t=Object.assign(limpo(row.data),{id:crypto.randomUUID()});
 if(eu()&&sb()){
  const{error}=await sb().from("creatures").upsert({id:t.id,owner_id:eu().id,data:t,updated_at:new Date().toISOString()});
  if(error)throw Error("Não deu para salvar na sua conta. "+error.message);
 }
 const meus=meusItens();meus.unshift(t);
 try{localStorage.setItem(W.orbKey("orb_creatures"),JSON.stringify(meus))}catch(e){if(!eu())throw Error("Sem espaço neste navegador.")}
 return t;
}
function reabrir(){modo="meus";const b=D.createElement("button");b.dataset.orbOpen="1";b.hidden=true;D.body.appendChild(b);b.click();b.remove()}

async function carregarCom(){
 if(com)return com;
 const c=sb();if(!c)throw Error("Sem conexão com o servidor.");
 const{data,error}=await c.from(TAB).select("id,owner_id,owner_name,name,summary,data,updated_at").order("updated_at",{ascending:false}).limit(300);
 if(error)throw Error("A comunidade de inimigos ainda não está disponível neste servidor.");
 return com=data||[];
}
function cardCom(r){
 const s=r.summary||{},meu=eu()&&r.owner_id===eu().id;
 return `<article data-u32row="${esc(r.id)}">${s.thumb?`<img src="${esc(s.thumb)}" width="68" alt="" style="float:right;border-radius:8px">`:""}<h3>${esc(r.name)}${s.boss?" · chefe":""}</h3>${esc(s.cat)}${s.level?" · "+esc(s.level):""} · ${s.hp} HP · CA ${s.ca} · ${s.fases} fase(s) · ${s.turns} × ${s.actions} ações${s.habs&&s.habs.length?"<br><small>"+esc(s.habs.join(", "))+"</small>":""}<p class="u32-por">por ${esc(r.owner_name)}</p><div class="lineX">${meu?'<span class="u32-seu">Publicado por você</span>':'<button class="gold" data-u32copy="'+esc(r.id)+'">Copiar para meus inimigos</button>'}</div></article>`;
}
async function mostrarCom(){
 const b=caixa(),L=b&&b.querySelector("#orbList");if(!L)return;
 L.innerHTML="<p>Carregando inimigos da comunidade…</p>";
 try{
  const rows=await carregarCom(),q=((b.querySelector("#orbSearch")||{}).value||"").toLowerCase();
  if(modo!=="com")return;
  const f=rows.filter(r=>(r.name+" "+((r.summary||{}).cat||"")+" "+r.owner_name).toLowerCase().includes(q));
  L.innerHTML=f.map(cardCom).join("")||(rows.length?"<p>Nenhum inimigo encontrado.</p>":"<p>Ninguém publicou inimigos ainda. Publique os seus na aba Meus inimigos.</p>");
 }catch(e){L.innerHTML="<p>"+esc(e.message||e)+"</p>"}
}
function decorar(){
 const b=caixa();if(!b||!b.open)return;
 const L=b.querySelector("#orbList");if(!L)return;
 if(!b.querySelector(".u32-abas")){
  L.insertAdjacentHTML("beforebegin",`<div class="u32-abas" role="tablist"><button data-u32aba="meus" role="tab">Meus inimigos</button><button data-u32aba="com" role="tab">Da comunidade</button></div><p class="u32-aviso" hidden></p>`);
  modo="meus";sincronizar();
 }
 b.querySelectorAll("[data-u32aba]").forEach(x=>{const on=x.dataset.u32aba===modo;x.classList.toggle("on",on);x.setAttribute("aria-selected",on)});
 const av=b.querySelector(".u32-aviso");if(av){av.textContent=aviso;av.hidden=!aviso}
 const topo=b.querySelector(".lineX [data-do=new]");if(topo){const lx=topo.closest(".lineX");lx.hidden=modo==="com";if(!lx.querySelector("[data-u33best]")){const a=D.createElement("a");a.dataset.u33best="1";a.href="/?fichas=inimigos";a.target="_blank";a.rel="noopener";a.className="u33-best";a.textContent="Bestiário com inimigos prontos ↗";lx.appendChild(a)}}
 if(modo!=="meus")return;
 L.querySelectorAll("article[data-id]").forEach(a=>{
  const id=a.dataset.id,lx=a.querySelector(".lineX");if(!lx)return;
  let bt=lx.querySelector("[data-u32pub]");
  if(!bt){bt=D.createElement("button");bt.dataset.u32pub=id;lx.appendChild(bt)}
  const on=pub&&pub.has(id);
  bt.textContent=!eu()?"Publicar":on?"✓ Publicado":"Publicar";
  bt.classList.toggle("u32-on",!!on);
  bt.title=!eu()?"Entre na sua conta para publicar":on?"Toque para tirar da comunidade":"Deixa qualquer mestre copiar este inimigo (sem as anotações privadas)";
 });
}
let agendado=false;
new MutationObserver(()=>{if(agendado)return;agendado=true;requestAnimationFrame(()=>{agendado=false;try{decorar()}catch(e){}})}).observe(D.body,{childList:true,subtree:true});

D.addEventListener("input",e=>{
 if(modo==="com"&&e.target&&e.target.id==="orbSearch"&&e.target.closest("dialog.orb.forge")){e.stopImmediatePropagation();mostrarCom()}
},true);
D.addEventListener("click",async e=>{
 const t=e.target.closest&&e.target.closest("[data-u32aba],[data-u32pub],[data-u32copy]");
 if(!t||!t.closest("dialog.orb.forge"))return;
 e.preventDefault();e.stopPropagation();
 const b=caixa(),msg=b&&b.querySelector("#orbMsg");
 const diz=s=>{if(msg){msg.textContent=s;b.scrollTop=0}};
 try{
  if(t.dataset.u32aba){
   modo=t.dataset.u32aba;
   if(msg)msg.textContent="";
   if(modo==="com"){const h=b.querySelector("header h2");h&&(h.textContent="Inimigos da comunidade");mostrarCom()}else reabrir();
   decorar();return;
  }
  if(t.dataset.u32pub){
   if(!eu())return diz("Entre na sua conta para publicar inimigos.");
   const id=t.dataset.u32pub,item=meusItens().find(x=>String(x.id)===id);
   if(!item)return diz("Inimigo não encontrado. Reabra a biblioteca.");
   t.disabled=true;
   if(pub&&pub.has(id)){await despublicar(id);diz(item.nome+" saiu da comunidade.")}
   else{await publicar(item);diz(item.nome+" foi publicado. As anotações privadas ficaram de fora.")}
   t.disabled=false;decorar();return;
  }
  if(t.dataset.u32copy){
   const r=(com||[]).find(x=>String(x.id)===t.dataset.u32copy);if(!r)return;
   t.disabled=true;const novo=await copiar(r);
   reabrir();setTimeout(()=>{const m=caixa()&&caixa().querySelector("#orbMsg");m&&(m.textContent=novo.nome+" foi copiado para os seus inimigos.")},400);
  }
 }catch(err){t.disabled=false;diz(err.message||String(err))}
},true);
W.__inimigos32api={publicar,despublicar,copiar,sincronizar};
})();
