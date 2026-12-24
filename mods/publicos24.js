/* Perdedores · publicar personagens para todos.
   Em "Seus personagens", cada card ganha o botão Publicar. A ficha publicada aparece em
   Fichas prontas › Da comunidade, onde qualquer pessoa pode fazer uma cópia para si.
   Precisa da tabela public_characters (supabase/migration_v24_publicos.sql). */
(function(){
"use strict";
const W=window,D=document;
if(W.__publicos24)return;W.__publicos24=1;
const TAB="public_characters";
const sb=()=>W.PerdedoresSupabase&&W.PerdedoresSupabase.client;
const eu=()=>W.PerdedoresSupabase&&W.PerdedoresSupabase.user;
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let pub=null,carregando=false,aviso="";
const MAX=1500000;

function apelido(){try{return(W.HUB&&HUB.perfil&&HUB.perfil.apelido)||(eu().user_metadata&&eu().user_metadata.nickname)||"Jogador"}catch(e){return"Jogador"}}
function dados(id){try{return JSON.parse(localStorage.getItem(W.orbKey("perdedores_p_"+id))||"null")}catch(e){return null}}
function indice(){try{return JSON.parse(localStorage.getItem(W.orbKey("perdedores_personagens_v1"))||"[]")||[]}catch(e){return[]}}
function miniatura(url){
 return new Promise(ok=>{
  if(!url)return ok("");
  const im=new Image();im.onload=()=>{try{const k=Math.min(1,320/Math.max(im.naturalWidth,im.naturalHeight)),c=D.createElement("canvas");c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));const g=c.getContext("2d");g.fillStyle="#2c100b";g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);ok(c.toDataURL("image/jpeg",.78))}catch(e){ok("")}};im.onerror=()=>ok("");im.src=url;
 });
}
async function meus(){
 if(pub||carregando||!eu()||!sb())return;
 carregando=true;
 try{const{data,error}=await sb().from(TAB).select("char_id").eq("owner_id",eu().id);if(error)throw error;pub=new Set((data||[]).map(r=>r.char_id))}
 catch(e){console.warn("publicos",e);pub=new Set();aviso="Publicar ainda não está disponível neste servidor."}
 finally{carregando=false;try{decorar()}catch(e){}}
}
async function publicar(id){
 const d=dados(id),m=indice().find(x=>x.id===id)||{};
 if(!d)throw Error("Ficha não encontrada neste aparelho.");
 const copia=JSON.parse(JSON.stringify(d));
 const img=copia.img||{};
 const thumb=await miniatura((img.heroi&&img.heroi.url)||(img.civil&&img.civil.url)||"");
 // fotos grandes ficam de fora para a ficha publicada não pesar
 let tam=JSON.stringify(copia).length;
 for(const k of ["civil","heroi"]){if(tam>MAX&&img[k]){delete img[k];tam=JSON.stringify(copia).length}}
 if(tam>MAX)throw Error("A ficha está grande demais para publicar.");
 const habs=(copia.slots||[]).filter(s=>s&&s.nome&&s.tipo&&s.tipo!=="N/A").map(s=>s.nome).slice(0,8);
 const v=copia.v||{};
 const summary={nome:m.nome||v.Texto16||"Personagem",raca:m.raca||"",origem:m.origem||"",nivel:m.nivel||0,origem2:m.origem2||"",nivel2:m.nivel2||0,classe:m.classe||v.Classe||"",habs,thumb};
 const row={owner_id:eu().id,char_id:id,owner_name:apelido().slice(0,40),name:String(summary.nome).slice(0,80),summary,data:copia,updated_at:new Date().toISOString()};
 const{error}=await sb().from(TAB).upsert(row,{onConflict:"owner_id,char_id"});
 if(error)throw error;
 (pub||(pub=new Set())).add(id);
}
async function despublicar(id){
 const{error}=await sb().from(TAB).delete().eq("owner_id",eu().id).eq("char_id",id);
 if(error)throw error;pub&&pub.delete(id);
}
W.__publicarPersonagem=publicar;W.__despublicarPersonagem=despublicar;

/* abrir uma ficha publicada: faz uma cópia no aparelho e abre */
W.__abrirPublico=async function(pid){
 const c=sb();if(!c)throw Error("Sem conexão com o servidor.");
 const{data,error}=await c.from(TAB).select("name,owner_name,summary,data").eq("id",pid).single();
 if(error)throw error;
 const d=data.data||{};
 const id="p"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
 try{localStorage.setItem(W.orbKey("perdedores_p_"+id),JSON.stringify(d))}catch(e){throw Error("Sem espaço neste navegador para copiar a ficha.")}
 const m=data.summary||{};
 const meta={id,nome:data.name||m.nome||"Personagem",raca:m.raca||"",origem:m.origem||"",nivel:m.nivel||0,origem2:m.origem2||"",nivel2:m.nivel2||0,classe:m.classe||"",t:Date.now(),de:data.owner_name||""};
 const L=indice();L.unshift(meta);try{localStorage.setItem(W.orbKey("perdedores_personagens_v1"),JSON.stringify(L))}catch(e){}
 try{W.PerdedoresSupabase&&eu()&&W.PerdedoresSupabase.saveCharacter(id,d,meta).catch(()=>{})}catch(e){}
 if(typeof history!=="undefined"&&/fichas=prontas/.test(location.search))history.replaceState(null,"","/");
 S.pid=id;await baixarV10(d);
};

/* ficha publicada acompanha as mudanças salvas */
function ligarSalvar(){
 const P=W.PerdedoresSupabase;if(!P||P.__pub24)return;
 const s0=P.saveCharacter;
 P.saveCharacter=function(id,ser,meta,vf){
  const r=s0.apply(this,arguments);
  try{if(pub&&pub.has(id))Promise.resolve(r).then(()=>publicar(id)).catch(e=>console.warn("publicos",e))}catch(e){}
  return r;
 };
 P.__pub24=1;
}
W.__ligarSalvarPub=()=>{const P=W.PerdedoresSupabase;if(P)P.__pub24=0;ligarSalvar();
}

/* botão nos cards de "Seus personagens" */
function decorar(){
 const pg=D.querySelector(".u22-pg");if(!pg)return;
 if(eu())meus();
 let nota=pg.querySelector(".u24-pub-nota");
 if(!nota){nota=D.createElement("p");nota.className="u24-pub-nota";const n=pg.querySelector(".u22-pg-n");n&&n.after(nota)}
 nota.textContent=!eu()?"Entre na sua conta para publicar seus personagens para todos.":aviso||"Publicar deixa qualquer pessoa ver e copiar a ficha em Fichas prontas › Da comunidade. Dá para tirar quando quiser.";
 pg.querySelectorAll(".u22-c").forEach(card=>{
  const b=card.querySelector('[data-u22prox="dup"]');if(!b)return;
  const id=b.dataset.id,box=card.querySelector(".u22-c-ac2");if(!box)return;
  let bt=box.querySelector("[data-u24pub]");
  if(!eu()||aviso){bt&&bt.remove();return}
  const on=!!(pub&&pub.has(id));
  if(!bt){bt=D.createElement("button");bt.type="button";bt.setAttribute("data-u24pub",id);box.prepend(bt)}
  bt.textContent=pub?(on?"✓ Publicado":"Publicar"):"…";
  bt.className=on?"u24-pub on":"u24-pub";
  bt.title=on?"Toque para tirar da comunidade":"Deixar todos verem e copiarem";
 });
}
D.addEventListener("click",async e=>{
 const b=e.target.closest&&e.target.closest("[data-u24pub]");if(!b)return;
 e.preventDefault();e.stopPropagation();
 if(!pub||b.disabled)return;
 const id=b.dataset.u24pub,on=pub.has(id),nome=(indice().find(x=>x.id===id)||{}).nome||"este personagem";
 if(!on&&!confirm("Publicar "+nome+" para todos?\n\nQualquer pessoa vai poder ver a ficha e fazer uma cópia dela em Fichas prontas › Da comunidade. As próximas mudanças salvas também aparecem lá. Você pode tirar quando quiser."))return;
 b.disabled=true;b.textContent=on?"Tirando…":"Publicando…";
 try{on?await despublicar(id):await publicar(id)}catch(err){alert((on?"Não deu para tirar: ":"Não deu para publicar: ")+(err&&err.message||err))}
 b.disabled=false;decorar();
},true);
function instalar(){
 if(typeof render!=="function"||typeof S==="undefined")return false;
 const r0=render;
 render=function(){const r=r0.apply(this,arguments);setTimeout(()=>{try{decorar()}catch(e){}},0);return r};
 try{W.render=render}catch(e){}
 ligarSalvar();
 return true;
}
if(!instalar()){let k=0;const t=setInterval(()=>{if(instalar()||++k>200)clearInterval(t)},100)}
const t2=setInterval(()=>{if(W.PerdedoresSupabase){ligarSalvar();clearInterval(t2)}},500);
})();
