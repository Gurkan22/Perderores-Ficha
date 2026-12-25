/* Perdedores · V40 · Moto da Motoqueira e Armadura Tecnológica no card da mesa.
   Livro (Motoqueira): pilota a moto enquanto o HP estiver acima de 10 (passiva fragmentada: 20);
   ao cair nesse valor perde a moto, e ela volta assim que for curada.
   → A "vida da moto" na mesa é o quanto falta para chegar nesse limite: HP atual − 10 (ou − 20).
   Livro (Armadura Tecnológica): o HP da armadura é a energia do usuário; fora dela o HP fica limitado a 10;
   com o HP da armadura em zero ela é destruída (fragmentada: precisa ser reparada narrativamente).
   → A barra da armadura mostra a energia enquanto ele está dentro dela.
   A foto da moto ou da armadura é só visual: aparece no card. Quem pode editar o personagem escolhe a foto. */
(function(){
"use strict";
const W=window,D=document;
if(W.__veiculo40)return;
const LS="perd_veic40_";
const temO=(a,id)=>(a&&a.orig||[]).some(o=>o&&o.id===id);
const ehPrim=(a,id)=>!!(a&&a.orig&&a.orig[0]&&a.orig[0].id===id);
const pct=(v,m)=>Math.max(0,Math.min(100,m>0?v/m*100:0));
const chaveLocal=a=>LS+String(a&&a.nome||"").toLowerCase().trim();
function tipoV(a){
 if(!a||a.lado!=="a"||a.inv)return null;
 if(temO(a,"motoqueira"))return"moto";
 if(temO(a,"armaduratecnologica"))return"arm";
 return null;
}
function estadoMoto(a){
 const lim=ehPrim(a,"motoqueira")?10:20,max=Math.max(1,a.hp.m-lim),v=Math.max(0,a.hp.v-lim);
 let pil=true;try{const c=contadores(a).find(c=>c.n==="Pilotando");pil=!c||valCt(a,c)>=1}catch(x){}
 const ok=typeof pilotando==="function"?pilotando(a):pil&&a.hp.v>lim;
 return{rot:"MOTO",v,max,txt:ok?v+"/"+max:!pil?"fora da moto":"caída · volta com cura (HP acima de "+lim+")",ok,cls:ok?"ok":"off"};
}
function estadoArm(a){
 const dentro=typeof naArm==="function"?naArm(a):!a.armQuebrada;
 if(a.armQuebrada)return{rot:"ARMADURA",v:0,max:1,txt:ehPrim(a,"armaduratecnologica")?"destruída":"quebrada · reparo narrativo",ok:!1,cls:"off"};
 if(!dentro)return{rot:"ARMADURA",v:0,max:1,txt:"fora da armadura · HP limitado a 10",ok:!1,cls:"off"};
 const v=Math.max(0,a.en.v),max=Math.max(1,a.en.m);
 return{rot:"ARMADURA",v,max,txt:v+"/"+max+" (energia)",ok:!0,cls:v>0?"ok":"off"};
}
function bloco(a){
 const t=tipoV(a);if(!t)return"";
 const s=t==="moto"?estadoMoto(a):estadoArm(a),img=a.veic40img||"",ed=typeof podeEditar==="function"&&podeEditar(a)&&UI.tela!=="tv";
 const ico=t==="moto"?"🏍":"🛡";
 return`<div class="veic40 ${t} ${s.cls}">${img?`<img class="v40img" src="${img}" alt="">`:`<span class="v40ico">${ico}</span>`}<div class="v40c"><div class="v40l"><b>${s.rot}</b><span>${esc(s.txt)}</span></div><div class="v40bar"><i style="width:${s.ok?pct(s.v,s.max):0}%"></i></div></div>${ed?`<button class="v40f" data-v40foto="${a.id}" title="Escolher foto ${t==="moto"?"da moto":"da armadura"}">📷</button>${img?`<button class="v40f" data-v40rm="${a.id}" title="Tirar a foto">✕</button>`:""}`:""}</div>`;
}
function reduzir(file){
 return new Promise(ok=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{try{const k=Math.min(1,200/Math.max(im.naturalWidth,im.naturalHeight)),c=D.createElement("canvas");c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));const g=c.getContext("2d");g.fillStyle="#111";g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);ok(c.toDataURL("image/jpeg",.75))}catch(e){ok("")}};im.onerror=()=>ok("");im.src=r.result};r.onerror=()=>ok("");r.readAsDataURL(file)})
}
function definir(id,url){
 const a=C(id);if(!a)return;
 if(url)a.veic40img=url;else delete a.veic40img;
 try{url?localStorage.setItem(chaveLocal(a),url):localStorage.removeItem(chaveLocal(a))}catch(x){}
 commit();render();
}
// leva a foto escolhida antes para o mesmo personagem em outra mesa
function lembrar(){
 try{
  for(const a of todos()){
   if(!tipoV(a)||a.veic40img||a._v40tent||!(typeof podeEditar==="function"&&podeEditar(a)))continue;
   a._v40tent=1;const u=localStorage.getItem(chaveLocal(a));
   if(u){a.veic40img=u;setTimeout(()=>{try{commit()}catch(x){}},0)}
  }
 }catch(x){}
}
function instalar(){
 if(typeof card!=="function"||typeof render!=="function"||typeof todos!=="function")return false;
 W.__veiculo40=1;
 const c0=card;
 card=function(a){
  const h=c0.apply(this,arguments);
  try{const b=bloco(a);if(b){const i=h.indexOf('<div class="stats">');return i>0?h.slice(0,i)+b+h.slice(i):h}}catch(x){console.warn("veiculo40",x)}
  return h;
 };
 const r0=render;
 render=function(){lembrar();return r0.apply(this,arguments)};
 D.addEventListener("click",ev=>{
  const f=ev.target.closest&&ev.target.closest("[data-v40foto]"),rm=ev.target.closest&&ev.target.closest("[data-v40rm]");
  if(!f&&!rm)return;
  ev.preventDefault();ev.stopImmediatePropagation();
  if(rm)return definir(rm.dataset.v40rm,"");
  const id=f.dataset.v40foto,inp=D.createElement("input");
  inp.type="file";inp.accept="image/*";
  inp.onchange=async()=>{const fl=inp.files&&inp.files[0];if(!fl)return;const u=await reduzir(fl);u?definir(id,u):(UI.aviso="Não consegui abrir essa imagem.",render())};
  inp.click();
 },!0);
 W.__veiculo40api={bloco,estadoMoto,estadoArm,definir};
 return true;
}
if(!instalar()){let k=0;const t=setInterval(()=>{if(instalar()||++k>200)clearInterval(t)},100)}
})();
