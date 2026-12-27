/* Perdedores · Bestiário: página de inimigos no estilo de "Seus personagens" e "Fichas prontas".
   Abas: Seus inimigos (com a foto em alta), Prontos (bestiário do Perdedores) e Da comunidade.
   Endereço: /?fichas=inimigos */
(function(){
"use strict";
function mecHtml(t){const c=(window.__mec37api||window.__mec37cat||{}).CAT;if(!c||!Array.isArray(t.mechs)||!t.mechs.length)return "";return `<h4>Mecânicas na mesa</h4><ul class="mec">${t.mechs.filter(m=>c[m.k]).map(m=>`<li><b>${esc(c[m.k].n)}</b>${m.fases&&m.fases.length?" <small>(fase "+m.fases.join(", ")+")</small>":""} — ${esc(c[m.k].r)} <i>Como vencer: ${esc(c[m.k].v)}</i></li>`).join("")}</ul>`}
const W=window,D=document;
if(W.__bestiario33)return;W.__bestiario33=1;
const sb=()=>W.PerdedoresSupabase&&W.PerdedoresSupabase.client;
const eu=()=>W.PerdedoresSupabase&&W.PerdedoresSupabase.user;
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const normal=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const REGS=["Genéricos","BloomHill","Cidade do Amanhã","Night City","Belford Roxo City","Marrakesh","Koravia","Ogami no Niwa","Terra del Sol","Atlantis","Paraíso dos Magos","Haima","Floresta Onírica","Buraco Celestial","Zona Nula","Bar Mágico","Abismo","Espaço","Qualquer lugar"];
const regKey=n=>({"BloomHill":"bloomhill","Cidade do Amanhã":"amanha","Night City":"night","Belford Roxo City":"belford","Marrakesh":"marrakesh","Koravia":"koravia","Ogami no Niwa":"ogami","Terra del Sol":"sol","Atlantis":"atlantis","Paraíso dos Magos":"magos","Haima":"haima","Floresta Onírica":"floresta","Buraco Celestial":"buraco","Zona Nula":"zona","Bar Mágico":"bar","Abismo":"abismo","Espaço":"espaco"})[n]||"qualquer";
const etapaDe=t=>{if(t.etapa)return +t.etapa;const l=String(t.level||"");if(/come[cç]o/i.test(l))return 1;if(/meio/i.test(l))return 2;if(/fim/i.test(l))return 3;const m=/rank\s*(\d)/i.exec(l);return m?(+m[1]<=1?1:+m[1]===2?2:3):""};
const papelDe=t=>t.papel||((/chefe/i.exec(t.level||"")||[])[0]?"Chefe":((/lacaio|soldado|elite/i.exec(t.level||"")||[""])[0].replace(/^./,c=>c.toUpperCase())));
const ETAPAS={1:"Começo",2:"Meio",3:"Fim"},PAPEIS=["Lacaio","Soldado","Elite","Chefe"],ordemPapel=t=>{const i=PAPEIS.indexOf(papelDe(t));return i<0?9:i};

const ESTILO=`:host{--bg:#140807;--card:#241110;--line:#5a2c22;--line2:#8a4a33;--txt:#fbeedd;--mut:#c9a993;--ouro:#ffbd45;--ouro2:#ff8f2b;--r:14px}
.page{min-height:100dvh;background:radial-gradient(ellipse at top left,#4a1d15 0,transparent 55%),radial-gradient(ellipse at bottom right,#2b0f22 0,transparent 50%),var(--bg);background-attachment:fixed;color:var(--txt);font:16px/1.5 Barlow,system-ui,sans-serif;text-align:left}
*{box-sizing:border-box;min-width:0}
.top{position:sticky;top:0;z-index:20;display:flex;align-items:center;gap:12px;padding:10px max(14px,env(safe-area-inset-left));background:rgba(20,8,7,.92);backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
.top .marca{font:24px Anton,Impact,sans-serif;letter-spacing:.06em;color:var(--ouro);text-decoration:none;text-transform:uppercase}
.top .volta{color:var(--mut);text-decoration:none;font-weight:600;font-size:14px;white-space:nowrap}@media(max-width:520px){.top .so-pc{display:none}}.top .esp{flex:1}
main{max-width:1180px;margin:0 auto;padding:18px max(14px,env(safe-area-inset-left)) 80px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;border:2px solid #0b0302;border-radius:10px;padding:10px 16px;background:var(--ouro);color:#200600;font-weight:800;cursor:pointer;text-decoration:none;box-shadow:3px 3px 0 #0b0302;font-family:inherit;font-size:15px}
.btn:active{transform:translate(2px,2px);box-shadow:1px 1px 0 #0b0302}.btn.sec{background:#3a1813;color:var(--txt);border-color:var(--line2);box-shadow:none}
.btn.ok{background:#2f7d3a;color:#fff;border-color:#174a1f;box-shadow:none}.btn:disabled{opacity:.55;cursor:default}
.hero{display:grid;gap:10px;padding:30px 22px 26px;margin-top:8px;border-radius:var(--r);border:2px solid #0b0302;box-shadow:4px 4px 0 #0b0302;background:linear-gradient(90deg,rgba(20,8,7,.96) 0%,rgba(20,8,7,.85) 45%,rgba(20,8,7,.3) 100%),url("/arte/nacoes/abismo/1.webp") 60% 40%/cover no-repeat,#1d0c0a}
@media(max-width:620px){.hero{background:linear-gradient(180deg,rgba(20,8,7,.5) 0%,rgba(20,8,7,.92) 60%),url("/arte/nacoes/abismo/1.webp") 50% 30%/cover no-repeat,#1d0c0a}}
.kick{font:700 12px Barlow,sans-serif;letter-spacing:.2em;text-transform:uppercase;color:var(--ouro2)}
h1{font:clamp(40px,8vw,84px)/1 Anton,Impact,sans-serif;text-transform:uppercase;margin:0;text-shadow:4px 4px 0 #0b0302}
.hero p{margin:0;max-width:600px}.hero .acoes{display:flex;gap:8px;flex-wrap:wrap;margin-top:6px}
.filters{display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:10px;margin-top:22px}
input,select{width:100%;background:#23100d;color:var(--txt);border:1px solid var(--line2);border-radius:9px;padding:11px 12px;color-scheme:dark;font:inherit}
.shelf{display:flex;flex-wrap:wrap;gap:8px;margin-top:18px}
.shelf button{background:#2a130f;color:var(--txt);font:700 15px Barlow,sans-serif;border:1px solid var(--line2);border-radius:30px;cursor:pointer;padding:8px 16px}
.shelf button[aria-pressed=true]{color:#220800;background:var(--ouro);border-color:var(--ouro)}
#count{margin:10px 0;color:var(--mut);font-size:14px}
h2.camp{display:flex;align-items:baseline;gap:12px;font:28px Anton,Impact,sans-serif;text-transform:uppercase;letter-spacing:.03em;margin:28px 0 12px;color:var(--ouro);line-height:1.2}
h2.camp::after{content:'';flex:1;border-top:1px solid var(--line);align-self:center}h2 small{color:var(--mut);font:600 15px Barlow,system-ui}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr));gap:18px}
article{display:flex;flex-direction:column;border:1px solid var(--line);border-radius:14px;background:var(--card);box-shadow:3px 4px 0 #090301;overflow:hidden}
article:hover,article:focus-within{border-color:var(--ouro)}
.flip{width:100%;display:block;text-align:left;background:none;color:inherit;border:0;padding:0;cursor:pointer;font:inherit}
.art{display:block;position:relative;isolation:isolate;height:250px;overflow:hidden;background:#1d0c0a}
.semarte{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:4px;background:radial-gradient(circle at 50% 40%,#4a1d15,#1a0907 70%);color:#ffbd45}.semarte b{font:64px/1 Anton,Impact,sans-serif;letter-spacing:.04em;opacity:.85}.semarte small{color:var(--mut);font-size:12px;letter-spacing:.12em;text-transform:uppercase}
.art img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 25%;image-rendering:auto}
.chip{position:absolute;left:10px;bottom:10px;background:#180905ee;padding:4px 10px;border-radius:6px;font-size:13px;font-weight:700}
.chip.r{left:auto;right:10px;color:#220800;background:var(--ouro)}.chip.boss{color:#fff;background:#a31d1d}
.summary{position:absolute;inset:0;background:#190805f2;padding:14px 16px;overflow:auto;opacity:0;transition:opacity .15s;line-height:1.35;font-size:14.5px}
.summary b{display:block;color:var(--ouro);margin:8px 0 3px}.summary b:first-child{margin-top:0}
.flip[aria-expanded=true] .summary{opacity:1}@media(hover:hover){.flip:hover .summary{opacity:1}}
.meta{display:block;padding:13px 14px 6px;color:var(--mut);font-size:14px}
.meta b{display:block;color:var(--txt);font:normal 23px/1.15 Anton,Impact,sans-serif;margin-bottom:4px}
.stats{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.stats span{background:#341611;border:1px solid var(--line);border-radius:6px;padding:2px 7px;font-size:12.5px;color:var(--txt)}
.actions{display:flex;gap:7px;margin-top:auto;padding:8px 12px 14px;flex-wrap:wrap}.actions .btn{flex:1;padding:9px 6px;font-size:14px;white-space:nowrap}
.notice{color:#ffcdac;font-size:13.5px;margin:0 14px}
.vazio{border:2px dashed var(--line2);border-radius:14px;padding:26px;text-align:center;color:var(--mut)}.vazio .btn{margin-top:10px}
dialog{max-width:min(760px,94vw);width:100%;border:2px solid #0b0302;border-radius:16px;padding:0;background:#1f0d0b;color:var(--txt);box-shadow:6px 6px 0 #0b0302}
dialog::backdrop{background:#000b}
.ficha .topo{display:grid;grid-template-columns:200px 1fr;gap:0}.ficha .topo .art{height:100%;min-height:220px}
.ficha .cab{padding:18px 20px}.ficha h3{font:34px/1.05 Anton,Impact,sans-serif;text-transform:uppercase;margin:4px 0 6px;color:var(--ouro)}
.ficha .corpo{padding:4px 20px 20px}.ficha h4{font:20px Anton,Impact,sans-serif;text-transform:uppercase;color:var(--ouro2);margin:16px 0 6px;letter-spacing:.03em}
.ficha .hab{border:1px solid var(--line);border-radius:10px;padding:9px 12px;margin:6px 0;background:#2a120f}
.ficha .hab b{color:var(--txt)}.ficha .hab small{color:var(--mut)}
.ficha .fase{border-left:3px solid var(--ouro);padding:4px 12px;margin:8px 0}
.ficha .fecha{position:absolute;right:10px;top:10px;z-index:2}
@media(max-width:620px){.filters{grid-template-columns:1fr 1fr 1fr}.filters input{grid-column:1/-1}.hero{padding:20px 15px}.ficha .topo{grid-template-columns:1fr}.ficha .topo .art{height:220px}}`;

let root,estado={aba:"prontos",meus:null,prontos:null,com:null,pub:new Set(),erro:{}};
function el(tag,parent,text,cls){const e=D.createElement(tag);if(cls)e.className=cls;if(text!=null&&text!=="")e.textContent=text;parent&&parent.append(e);return e}
function arte(t,box){
 const src=t.photo&&/^data:image\//.test(t.photo)?t.photo:(t.img&&/^\/arte\/[\w\/.-]+\.webp$/.test(t.img)?t.img:t.thumb||"");
 if(src){const im=el("img",box);im.alt="";im.decoding="async";im.loading="lazy";im.src=src;return}
 const sem=el("span",box,"","semarte");el("b",sem,(t.nome||"?").split(/\s+/).filter(w=>w.length>2||/^[A-ZÀ-Ú]/.test(w)).slice(0,2).map(w=>w[0]).join("").toUpperCase());el("small",sem,"Sem retrato");
}
async function pronto(){try{await(W.PerdedoresSupabase&&W.PerdedoresSupabase.ready)}catch(e){}}
async function carregarMeus(){
 await pronto();
 let itens=[];try{itens=JSON.parse(localStorage.getItem(W.orbKey("orb_creatures"))||"[]")||[]}catch(e){}
 if(eu()&&sb()){
  try{const{data,error}=await sb().from("creatures").select("id,data").eq("owner_id",eu().id);if(error)throw error;itens=(data||[]).map(r=>Object.assign({},r.data,{id:r.id}))}
  catch(e){estado.erro.meus="Sem acesso à nuvem agora. Mostrando as cópias deste navegador."}
  try{const{data}=await sb().from("public_creatures").select("creature_id").eq("owner_id",eu().id);estado.pub=new Set((data||[]).map(r=>String(r.creature_id)))}catch(e){}
 }
 estado.meus=itens;
}
async function carregarProntos(){
 try{const r=await fetch("/inimigos/prontos.json?v=40b");if(!r.ok)throw Error();estado.prontos=await r.json()}
 catch(e){estado.prontos=[];estado.erro.prontos="Não foi possível carregar os inimigos prontos."}
}
async function carregarCom(){
 await pronto();
 try{const c=sb();if(!c)throw Error();const{data,error}=await c.from("public_creatures").select("id,owner_id,owner_name,name,summary,data,updated_at").order("updated_at",{ascending:false}).limit(150);if(error)throw error;
  estado.com=(data||[]).map(r=>Object.assign({},r.data||{},{id:"pub-"+r.id,_pub:r,nome:r.name||(r.data||{}).nome,_dono:r.owner_name,_meu:eu()&&r.owner_id===eu().id,thumb:(r.summary||{}).thumb}))}
 catch(e){estado.com=[];estado.erro.com="A comunidade de inimigos ainda não está disponível neste servidor."}
}
function lista(){return estado.aba==="meus"?estado.meus:estado.aba==="com"?estado.com:estado.prontos}

function textoHab(h){return(h.value?h.value+(h.elem?" "+h.elem:"")+(h.kind&&h.kind!=="Dano"?" ("+h.kind.toLowerCase()+")":"")+" · ":"")+(h.cost!=null&&h.cost!==""?h.cost+" EN":"")}
function card(t,grid){
 const a=el("article",grid),flip=el("button",a,"","flip"),art=el("span",flip,"","art");
 arte(t,art);
 el("span",art,t.regiao||t.cat||"Inimigo","chip");
 const et=etapaDe(t),pp=papelDe(t);if(et||pp)el("span",art,[et?ETAPAS[et]:"",pp==="Chefe"&&et===3?"Chefe final":pp].filter(Boolean).join(" · "),"chip r"+(pp==="Chefe"?" boss":""));
 const sm=el("span",art,"","summary");
 if(t.sub){el("b",sm,"Quem é");el("span",sm,t.sub)}
 if(t.passive){el("b",sm,"Passiva");el("span",sm,t.passive)}
 if((t.skills||[]).length){el("b",sm,"Habilidades");el("span",sm,t.skills.map(h=>h.name).join(" · "))}
 const meta=el("span",flip,"","meta");el("b",meta,t.nome);
 el("span",meta,[t.cat,t.level].filter(Boolean).join(" · ")+(t._dono?" · por "+t._dono:""));
 const st=el("span",meta,"","stats");
 [["HP",(t.phases&&t.phases.length>1?t.phases.map(p=>p.hp).join("/"):t.hp)],["CA",t.ca],["CD",t.cd],["Ações",(t.turns||1)+"×"+(t.actions||1)]].forEach(([k,v])=>el("span",st,k+" "+v));
 flip.setAttribute("aria-expanded","false");
 flip.onclick=()=>flip.setAttribute("aria-expanded",String(flip.getAttribute("aria-expanded")!=="true"));
 const nota=el("span",a,"","notice");nota.setAttribute("role","status");
 const ac=el("div",a,"","actions");
 el("button",ac,"Ver ficha","btn sec").onclick=()=>ficha(t);
 if(estado.aba==="meus"){
  el("button",ac,"Editar","btn sec").onclick=()=>editar(t);
  const on=estado.pub.has(String(t.id)),pb=el("button",ac,on?"✓ Publicado":"Publicar","btn"+(on?" ok":""));
  pb.onclick=async()=>{
   if(!eu())return nota.textContent="Entre na sua conta para publicar.";
   const api=W.__inimigos32api;if(!api)return nota.textContent="Publicar não está disponível.";
   pb.disabled=true;
   try{if(estado.pub.has(String(t.id))){await api.despublicar(t.id);estado.pub.delete(String(t.id));nota.textContent="Saiu da comunidade."}
    else{await api.publicar(t);estado.pub.add(String(t.id));nota.textContent="Publicado. As anotações privadas ficaram de fora."}
    estado.com=null;const on2=estado.pub.has(String(t.id));pb.textContent=on2?"✓ Publicado":"Publicar";pb.className="btn"+(on2?" ok":"")}
   catch(e){nota.textContent=e.message||"Não foi possível publicar."}finally{pb.disabled=false}
  };
 }else if(t._meu){el("span",ac,"Publicado por você","notice")}
 else{const cp=el("button",ac,"Copiar","btn");cp.title="Copiar para Seus inimigos";cp.onclick=()=>copiar(t,cp,nota)}
}
async function copiar(t,bt,nota){
 const api=W.__inimigos32api;if(!api){nota.textContent="Copiar não está disponível agora.";return}
 bt.disabled=true;
 try{const d=JSON.parse(JSON.stringify(t));["_pub","_dono","_meu","thumb"].forEach(k=>delete d[k]);const novo=await api.copiar({data:d});
  if(estado.meus)estado.meus.unshift(novo);nota.textContent=novo.nome+" está em Seus inimigos e na mesa (Inimigos).";bt.textContent="✓ Copiado"}
 catch(e){nota.textContent=e.message||"Não foi possível copiar.";bt.disabled=false}
}
function abrirDialogoMesa(){const b=D.createElement("button");b.dataset.orbOpen="1";b.hidden=true;D.body.appendChild(b);b.click();b.remove()}
function esperar(sel,ms=4000){return new Promise(ok=>{const t0=Date.now(),f=()=>{const x=D.querySelector(sel);if(x||Date.now()-t0>ms)return ok(x);setTimeout(f,80)};f()})}
async function editar(t){
 abrirDialogoMesa();
 const art=await esperar(`dialog.orb.forge article[data-id="${CSS.escape(String(t.id))}"] [data-do=edit]`);
 if(art)art.click();
 vigiarDialogo();
}
async function criar(){abrirDialogoMesa();const b=await esperar("dialog.orb.forge [data-do=new]");b&&b.click();vigiarDialogo()}
function vigiarDialogo(){const dg=D.querySelector("dialog.orb.forge");if(!dg||dg.__b33)return;dg.__b33=1;dg.addEventListener("close",async()=>{estado.meus=null;if(estado.aba==="meus"){await carregarMeus();render()}})}

function ficha(t){
 let dg=root.querySelector("dialog");if(!dg){dg=el("dialog",root.querySelector(".page"))}
 const fases=(t.phases&&t.phases.length?t.phases:[t]);
 const habs=(t.skills||[]).map(h=>`<div class="hab"><b>${esc(h.name)}</b> <small>${esc(textoHab(h))}</small>${h.desc?`<div>${esc(h.desc)}</div>`:""}</div>`).join("")||"<p>Sem habilidades.</p>";
 const fs=fases.map((p,i)=>`<div class="fase"><b>${fases.length>1?"Fase "+(i+1)+(p.phaseName?" · "+esc(p.phaseName):""):"Atributos"}</b><div class="stats">${[["HP",p.hp],["Energia",p.en],["Sanidade",p.sp||"—"],["CA",p.ca],["CD",p.cd],["Bloqueio",p.bloq],["Iniciativa",(p.iniMod>=0?"+":"")+p.iniMod],["Ritmo",(p.turns||1)+" turno × "+(p.actions||1)+" ações"],["Ataque básico",p.basic||t.basic],p.regen?["Regenera",p.regen+" HP"]:null].filter(Boolean).map(([k,v])=>`<span>${k} ${esc(v)}</span>`).join("")}</div>${p.power?`<p><b>${esc(p.powerName||"Poder")}</b> <small>(${esc({burst:"Suprema aprimorada",domain:"Expansão de Domínio",form:"Transformação"}[p.power]||p.power)} · ${esc(p.powerCost)} EN)</small> ${esc(p.powerText||"")}${p.strike?" Dano "+esc(p.strike)+".":""}${p.heal?" Cura "+esc(p.heal)+".":""}${p.shield?" Escudo "+esc(p.shield)+".":""}</p>`:""}</div>`).join("");
 dg.innerHTML=`<div class="ficha"><button class="btn sec fecha" data-x>✕</button><div class="topo"><span class="art"></span><div class="cab"><span class="kick">${esc([t.regiao,t.level].filter(Boolean).join(" · "))}</span><h3>${esc(t.nome)}</h3><div>${esc(t.cat||"")}</div>${t.sub?`<p>${esc(t.sub)}</p>`:""}</div></div>
 <div class="corpo">${t.fraq||t.res?`<div class="stats">${t.fraq?`<span>Fraco a ${esc(t.fraq)}</span>`:""}${t.res?`<span>Resiste a ${esc(t.res)}</span>`:""}</div>`:""}
 ${t.passive?`<h4>Passiva</h4><p>${esc(t.passive)}</p>`:""}${mecHtml(t)}<h4>Habilidades</h4>${habs}<h4>${fases.length>1?"Fases":"Combate"}</h4>${fs}
 <div class="actions" style="padding:14px 0 0">${estado.aba!=="meus"&&!t._meu?'<button class="btn" data-cp>Copiar para meus inimigos</button>':""}<button class="btn sec" data-json>Baixar JSON</button></div><p class="notice" data-n></p></div></div>`;
 arte(t,dg.querySelector(".art"));
 dg.querySelector("[data-x]").onclick=()=>dg.close();
 dg.onclick=e=>{if(e.target===dg)dg.close()};
 const cp=dg.querySelector("[data-cp]");if(cp)cp.onclick=()=>copiar(t,cp,dg.querySelector("[data-n]"));
 dg.querySelector("[data-json]").onclick=()=>{const d=JSON.parse(JSON.stringify(t));["_pub","_dono","_meu","thumb","notes"].forEach(k=>delete d[k]);const a=D.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(d,null,2)],{type:"application/json"}));a.download=(t.nome||"inimigo").replace(/[^a-z0-9À-ÿ-]+/gi,"-")+".json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)};
 dg.showModal();
}

function render(){
 const q=s=>root.querySelector(s),groups=q("#groups"),count=q("#count");
 root.querySelectorAll(".shelf button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.aba===estado.aba)));
 const L=lista();groups.replaceChildren();
 if(!L){count.textContent="Carregando…";return}
 const term=normal(q("input").value.trim()),reg=q("#fReg").value,fe=q("#fEtapa").value,fp=q("#fPapel").value;
 const m=L.filter(t=>(!reg||(t.regiao||"")===reg)&&(!fe||String(etapaDe(t))===fe)&&(!fp||papelDe(t)===fp)&&normal([t.nome,t.cat,t.level,t.regiao,t.sub,t._dono,...(t.skills||[]).map(h=>h.name)].join(" ")).includes(term));
 const erro=estado.erro[estado.aba];
 if(estado.aba==="meus"&&!L.length){
  count.textContent=erro||"";
  const v=el("div",groups,"","vazio");el("p",v,"Você ainda não tem inimigos. Crie um do zero ou copie um dos prontos.");
  const bb=el("div",v);el("button",bb,"+ Criar inimigo","btn").onclick=criar;el("span",bb," ");el("button",bb,"Ver prontos","btn sec").onclick=()=>trocar("prontos");return;
 }
 count.textContent=erro||(m.length?m.length+" de "+L.length+(estado.aba==="meus"?" inimigos seus":estado.aba==="com"?" inimigos publicados por outros mestres":" inimigos prontos")+". Toque no retrato para ver a passiva e as habilidades.":(L.length?"Nenhum resultado nesta seleção.":"Ninguém publicou inimigos ainda. Publique os seus na aba Seus inimigos."));
 const ordem=estado.aba==="prontos"?REGS:[...new Set(m.map(t=>t.regiao||t.cat||"Outros"))].sort((a,b)=>a.localeCompare(b,"pt-BR"));
 for(const g of ordem){
  const l=m.filter(t=>(estado.aba==="prontos"?t.regiao:(t.regiao||t.cat||"Outros"))===g).sort((a,b)=>(etapaDe(a)||0)-(etapaDe(b)||0)||ordemPapel(a)-ordemPapel(b));
  if(!l.length)continue;
  const sec=el("section",groups),h=el("h2",sec,g,"camp");el("small",h,String(l.length));
  const grid=el("div",sec,"","cards");l.forEach(t=>card(t,grid));
 }
}
async function trocar(aba){
 estado.aba=aba;render();
 if(aba==="meus"&&!estado.meus){await carregarMeus();render()}
 if(aba==="com"&&!estado.com){await carregarCom();render()}
 if(aba==="prontos"&&!estado.prontos){await carregarProntos();render()}
}
W.abrirBestiario=async function(){
 if(W.__bestiarioAberto)return;W.__bestiarioAberto=1;
 D.title="Inimigos • Perdedores";
 const css=D.createElement("style");css.textContent="html,body{margin:0!important;display:block!important;height:auto!important;min-height:100%;overflow:visible!important;background:#140807!important}body::before,body::after{display:none!important}body #root{display:block!important;max-width:none!important;width:100%!important;height:auto!important;overflow:visible!important;margin:0!important;padding:0!important}";
 D.head.append(css);
 const font=D.createElement("link");font.rel="stylesheet";font.href="https://fonts.googleapis.com/css2?family=Anton&family=Barlow:wght@400;500;600;700;800&display=swap";D.head.append(font);
 const host=D.getElementById("root");host.innerHTML="";
 root=host.shadowRoot||host.attachShadow({mode:"open"});
 root.innerHTML=`<style>${ESTILO}</style><div class="page"><header class="top"><a class="volta" href="/">← Perdedores</a><a class="marca" href="?fichas=inimigos">Inimigos</a><span class="esp"></span><a class="volta so-pc" href="?fichas=prontas">Fichas prontas</a><a class="volta" href="/biblioteca/">Biblioteca</a></header>
 <main><section class="hero"><span class="kick">Perdedores RPG · Arquivo do mestre</span><h1>Bestiário</h1><p>Seus inimigos, um bestiário pronto com criaturas de todas as nações e os inimigos publicados por outros mestres. Copie o que quiser: a cópia vai para a sua lista e aparece na mesa, em Inimigos.</p><div class="acoes"><button class="btn" data-novo>+ Criar inimigo</button></div></section>
 <div class="filters"><input type="search" placeholder="Buscar nome, tipo ou habilidade" aria-label="Buscar inimigo"><select id="fReg" aria-label="Região"><option value="">Todas as regiões</option>${REGS.map(r=>`<option>${r}</option>`).join("")}</select><select id="fEtapa" aria-label="Etapa da campanha"><option value="">Toda a campanha</option><option value="1">Começo de campanha</option><option value="2">Meio de campanha</option><option value="3">Fim de campanha</option></select><select id="fPapel" aria-label="Papel"><option value="">Todos os papéis</option><option>Lacaio</option><option>Soldado</option><option>Elite</option><option>Chefe</option></select></div>
 <nav class="shelf" aria-label="Coleções"><button data-aba="meus">Seus inimigos</button><button data-aba="prontos">Prontos</button><button data-aba="com">Da comunidade</button></nav>
 <p id="count" role="status">Carregando…</p><div id="groups"></div></main></div>`;
 root.querySelector(".filters").oninput=render;
 root.querySelector(".shelf").onclick=e=>{const b=e.target.closest("[data-aba]");b&&trocar(b.dataset.aba)};
 root.querySelector("[data-novo]").onclick=criar;
 await Promise.all([carregarProntos(),carregarMeus()]);
 estado.aba=estado.meus&&estado.meus.length?"meus":"prontos";
 const sh=root.querySelectorAll(".shelf button");sh[1].textContent="Prontos · "+estado.prontos.length;sh[0].textContent="Seus inimigos · "+estado.meus.length;
 render();
};
if(W.__abrirBestiarioPend||new URLSearchParams(location.search).get("fichas")==="inimigos"){
 const go=()=>W.abrirBestiario();D.readyState==="loading"?D.addEventListener("DOMContentLoaded",go):setTimeout(go,0);
}
})();
