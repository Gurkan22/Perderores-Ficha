/* Perdedores · V40 · Moto da Motoqueira e Armadura Tecnológica no card da mesa.
   Livro (Motoqueira): pilota a moto enquanto o HP estiver acima de 10 (passiva fragmentada: 20);
   ao cair nesse valor perde a moto, e ela volta assim que for curada.
   → A "vida da moto" na mesa é o quanto falta para chegar nesse limite: HP atual − 10 (ou − 20).
   Livro (Armadura Tecnológica): o HP da armadura é a energia do usuário; fora dela o HP fica limitado a 10;
   com o HP da armadura em zero ela é destruída (fragmentada: precisa ser reparada narrativamente).
   → A barra da armadura mostra a energia enquanto ele está dentro dela.
   Foto da moto ou da armadura: escolhida na etapa de imagens da ficha (como as fotos de herói e civil),
   guardada com o personagem (navegador e nuvem) em S.img.veiculo. Não vai para o PDF: o PDF só recebe
   os quadros de IMG_CAMPOS (herói e civil). Na mesa ela aparece só no card. */
(function(){
"use strict";
const W=window,D=document;
const temO=(a,id)=>(a&&a.orig||[]).some(o=>o&&o.id===id);
const ehPrim=(a,id)=>!!(a&&a.orig&&a.orig[0]&&a.orig[0].id===id);
const pct=(v,m)=>Math.max(0,Math.min(100,m>0?v/m*100:0));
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
 const s=t==="moto"?estadoMoto(a):estadoArm(a),img=/^data:image\/(jpeg|png|webp);base64,/.test(a.veic40img||"")?a.veic40img:"";
 const ico=t==="moto"?"🏍":"🛡";
 return`<div class="veic40 ${t} ${s.cls}">${img?`<img class="v40img" src="${img}" alt="">`:`<span class="v40ico">${ico}</span>`}<div class="v40c"><div class="v40l"><b>${s.rot}</b><span>${esc(s.txt)}</span></div><div class="v40bar"><i style="width:${s.ok?pct(s.v,s.max):0}%"></i></div></div></div>`;
}
function reduzir(file){
 return new Promise(ok=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{try{const k=Math.min(1,400/Math.max(im.naturalWidth,im.naturalHeight)),c=D.createElement("canvas");c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));const g=c.getContext("2d");g.fillStyle="#111";g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);ok(c.toDataURL("image/jpeg",.8))}catch(e){ok("")}};im.onerror=()=>ok("");im.src=r.result};r.onerror=()=>ok("");r.readAsDataURL(file)})
}
/* ---------- ficha (guia): quadro extra na etapa de imagens ---------- */
const semAc=x=>String(x||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
function tipoFicha(){
 const v=k=>{try{return val(k)}catch(e){return(S&&S.v&&S.v[k])||""}};
 const o=[v("ORIGEM"),v("ORIGEM1")].map(semAc).join(" ");
 if(/motoqueir/.test(o))return"moto";if(/armadura tecnolog/.test(o))return"arm";
 return S&&S.img&&S.img.veiculo?"veic":null;
}
function caixaFicha(){
 const t=tipoFicha();if(!t)return"";
 const im=S.img&&S.img.veiculo,n=t==="moto"?"Foto da moto":t==="arm"?"Foto da armadura":"Foto do veículo";
 return`<div class="imgbox v40box"><b>${n}</b><small class="muted">Só aparece no card da mesa. Não vai para o PDF.</small>
  <label class="imgpick ${im?"tem":""}">${im?`<img src="${im.url}" alt="" style="object-fit:${im.fit==="contain"?"contain":"cover"}">`:"<span>Toque para escolher</span>"}<input type="file" accept="image/*" data-img="veiculo" hidden></label>
  ${im?`<div class="row"><button class="fb ${im.fit!=="contain"?"on":""}" data-imgfit="veiculo|cover">Preencher</button><button class="fb ${im.fit==="contain"?"on":""}" data-imgfit="veiculo|contain">Inteira</button><button class="x" data-imgrm="veiculo" aria-label="remover">×</button></div>`:""}</div>`;
}
function instalarFicha(){
 if(typeof blocoImagens!=="function"||typeof S==="undefined"||typeof salvarRascunho!=="function"||typeof val!=="function")return false;
 if(W.__veiculo40ficha)return true;W.__veiculo40ficha=1;
 const b0=blocoImagens;
 blocoImagens=function(){
  const h=b0.apply(this,arguments);
  try{const c=caixaFicha();if(c){const i=h.lastIndexOf("</div>");return i>0?h.slice(0,i)+c+h.slice(i):h+c}}catch(e){console.warn("veiculo40",e)}
  return h;
 };
 // a foto do veículo é guardada já pequena (400 px), para não pesar na ficha salva
 D.addEventListener("change",async ev=>{
  const inp=ev.target;if(!inp||!inp.matches||!inp.matches('input[type=file][data-img="veiculo"]'))return;
  ev.stopImmediatePropagation();
  const f=inp.files&&inp.files[0];if(!f)return;
  try{typeof lerTudo==="function"&&lerTudo()}catch(e){}
  const u=await reduzir(f);
  if(!u){try{alertaLocal("Não consegui abrir essa imagem.")}catch(e){}return}
  S.img=S.img||{};S.img.veiculo={url:u,tipo:"jpg",fit:"contain",mini:1};
  salvarRascunho();render();
 },!0);
 W.__veiculo40ficha_api={caixaFicha,tipoFicha};
 return true;
}
/* ---------- cartão do personagem: bolinha com a foto da moto/armadura ao lado do ícone da origem ---------- */
W.cartaoVeic40=async function(m,r){
 try{
  const url=r&&r.img&&r.img.veiculo&&r.img.veiculo.url;if(!url)return;
  const im=await new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=url});if(!im)return;
  const x=592,y=752,R=60;
  m.save();
  m.fillStyle="#120302";m.beginPath();m.arc(x+5,y+5,R,0,7);m.fill();
  const g=m.createRadialGradient(x-16,y-16,8,x,y,R);g.addColorStop(0,"#ffe08a");g.addColorStop(1,"#f08a1a");
  m.fillStyle=g;m.beginPath();m.arc(x,y,R,0,7);m.fill();m.lineWidth=6;m.strokeStyle="#120302";m.stroke();
  m.beginPath();m.arc(x,y,R-7,0,7);m.clip();
  const k=Math.max(2*(R-7)/im.width,2*(R-7)/im.height),w=im.width*k,h=im.height*k;
  m.drawImage(im,x-w/2,y-h/2,w,h);
  m.restore();
 }catch(e){console.warn("veiculo40 cartão",e)}
};
/* ---------- mesa: a foto vem com o personagem salvo ---------- */
function fotoVeic(o){try{const d=o&&("string"==typeof o.dados?JSON.parse(o.dados):o.dados||o),im=d&&d.img||{};return im.veiculo&&im.veiculo.url||""}catch(x){return""}}
function instalarMesa(){
 if(typeof card!=="function"||typeof todos!=="function"||typeof fichaDeV!=="function"||typeof fichasDe!=="function")return false;
 if(W.__veiculo40)return true;W.__veiculo40=1;
 const c0=card;
 card=function(a){
  const h=c0.apply(this,arguments);
  try{const b=bloco(a);if(b){const i=h.indexOf('<div class="stats">');return i>0?h.slice(0,i)+b+h.slice(i):h}}catch(x){console.warn("veiculo40",x)}
  return h;
 };
 const fd0=fichasDe;
 fichasDe=async function(){const l=await fd0.apply(this,arguments);try{(l||[]).forEach(o=>{const f=fotoVeic(o);f&&o.vf&&(o.vf._veic=f)})}catch(x){}return l};
 const fv0=fichaDeV;
 fichaDeV=async function(v){const r=await fv0.apply(this,arguments);try{const f=v&&v._veic;if(r&&f&&!r.veic40img)r.veic40img=f}catch(x){}return r};
 W.__veiculo40api={bloco,estadoMoto,estadoArm,fotoVeic};
 return true;
}
function instalar(){const a=instalarFicha(),b=instalarMesa();return a&&b}
if(!instalar()){const t=setInterval(()=>{if(instalar())clearInterval(t)},400)}
})();
