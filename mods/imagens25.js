/* Perdedores · imagens dos personagens e fichas importadas em "Seus personagens".
   1. As imagens grandes iam junto da ficha no armazenamento do navegador, que enchia; aí a ficha
      era salva sem imagem. Agora a imagem inteira fica no banco de imagens do navegador (IndexedDB)
      e a ficha guarda só uma miniatura (que também vai para a nuvem).
   2. Ficha aberta de um PDF (ou ficha pronta) agora entra em "Seus personagens", com as imagens do PDF. */
(function(){
"use strict";
const W=window,D=document;
if(W.__imagens25)return;
const n=x=>{const v=parseFloat(String(x??"").replace(",","."));return isNaN(v)?0:v};

/* ---------- banco de imagens ---------- */
let dbp=null;
function db(){return dbp||(dbp=new Promise((ok,bad)=>{try{const r=indexedDB.open("perdedores_img",1);r.onupgradeneeded=()=>r.result.createObjectStore("img");r.onsuccess=()=>ok(r.result);r.onerror=()=>bad(r.error)}catch(e){bad(e)}}))}
async function idbSet(k,v){const d=await db();return new Promise((ok,bad)=>{const t=d.transaction("img","readwrite");t.objectStore("img").put(v,k);t.oncomplete=()=>ok();t.onerror=()=>bad(t.error)})}
async function idbGet(k){const d=await db();return new Promise((ok,bad)=>{const t=d.transaction("img","readonly"),q=t.objectStore("img").get(k);q.onsuccess=()=>ok(q.result||null);q.onerror=()=>bad(q.error)})}
const chave=id=>{try{return W.orbKey("img_"+id)}catch(e){return "img_"+id}};
W.__imgIDB={get:id=>idbGet(chave(id)),set:(id,v)=>idbSet(chave(id),v)};

function reduzir(url,max,q){
 return new Promise(ok=>{if(!url)return ok("");const im=new Image();im.onload=()=>{try{const k=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight)),c=D.createElement("canvas");c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);ok(c.toDataURL("image/jpeg",q||.8))}catch(e){ok("")}};im.onerror=()=>ok("");im.src=url})
}
const b64=url=>String(url||"").split(",")[1]||"";

function instalar(){
 if(typeof guardarPersonagem!=="function"||typeof salvarRascunho!=="function"||typeof carregarBytes!=="function"||typeof S==="undefined")return false;
 W.__imagens25=1;

 /* miniaturas guardadas por id, para não refazer a cada gravação */
 const mini={};
 async function prepararMini(id,img){
  const out={};
  for(const k of ["heroi","civil"]){const im=img&&img[k];if(!im||!im.url)continue;
   const sig=im.url.length+":"+im.url.slice(-40);
   if(mini[id]&&mini[id][k]&&mini[id][k].sig===sig){out[k]=mini[id][k].v;continue}
   const u=await reduzir(im.url,420,.78);if(!u)continue;
   const v={url:u,tipo:"jpg",fit:im.fit||"cover",mini:1};(mini[id]=mini[id]||{})[k]={sig,v};out[k]=v}
  return out;
 }

 /* 1. qualquer gravação de ficha no navegador guarda só a miniatura; a imagem inteira vai para o IndexedDB.
       A nuvem continua recebendo a ficha com a imagem. */
 const set0=Storage.prototype.setItem;
 Storage.prototype.setItem=function(k,v){
  try{
   if(this===localStorage&&typeof v==="string"&&v.length>150000&&/perdedores_p_/.test(String(k))&&v.includes('"img"')){
    const d=JSON.parse(v),img=d&&d.img;
    if(img&&["heroi","civil"].some(x=>img[x]&&img[x].url&&!img[x].mini)){
     const id=String(k).split("perdedores_p_")[1];
     const cheia=JSON.parse(JSON.stringify(img));["heroi","civil"].forEach(x=>{cheia[x]&&delete cheia[x].b64});
     idbSet(chave(id),cheia).catch(e=>console.warn("imagens",e));
     const pronta=mini[id]&&["heroi","civil"].every(x=>!img[x]||!img[x].url||(mini[id][x]&&mini[id][x].sig===img[x].url.length+":"+img[x].url.slice(-40)));
     const out={};if(pronta)["heroi","civil"].forEach(x=>{if(img[x]&&img[x].url)out[x]=mini[id][x].v});
     if(img.veiculo&&img.veiculo.url)out.veiculo=img.veiculo;   // V40: foto da moto/armadura já é pequena e fica na ficha
     d.img=out;const r=set0.call(this,k,JSON.stringify(d));
     if(!pronta)prepararMini(id,img).then(m=>{try{const atual=JSON.parse(localStorage.getItem(k)||"null");if(!atual)return;atual.img=Object.assign(m,img.veiculo&&img.veiculo.url?{veiculo:img.veiculo}:{});set0.call(localStorage,k,JSON.stringify(atual));try{render()}catch(e){}}catch(e){}});
     return r;
    }
   }
  }catch(e){}
  return set0.apply(this,arguments);
 };
 /* ao gerar o PDF, a imagem precisa do conteúdo em base64 */
 if(typeof imagensPDF==="function"){const ip0=imagensPDF;imagensPDF=function(){try{["heroi","civil"].forEach(k=>{const i=S.img&&S.img[k];if(i&&i.url&&!i.b64){i.b64=b64(i.url);i.tipo=/^data:image\/png/.test(i.url)?"png":"jpg"}})}catch(e){}return ip0.apply(this,arguments)}}

 /* 2. ficha aberta de PDF: vira um personagem salvo */
 const ATRK=["FORC","DEST","CONST","INT","CARIS","ESP"];
 function rascunhoDoPdf(){
  const F=S.F,calcK=new Set((F.co&&F.co.length?F.co:[]).concat(Object.keys(F.scripts||{}).filter(k=>F.scripts[k]&&F.scripts[k].C)));
  const v={};
  for(const k of Object.keys(F.vals)){
   const t=F.tipos[k];
   if(!t||!/^(tx|ch|cb)$/.test(t))continue;
   if(/^B_/.test(k)||ATRK.includes(k)||/_af_image$|^icon_|^img_/i.test(k))continue;
   const entrada=(typeof ORDEM!=="undefined"&&ORDEM.includes(k))||/^(HABILIDADE|Tipo|ELEMENTO|DANO|CURA|SALVAGUARDA|UTILIDADE|QA|DESC)[1-6]$|^H[1-6]N$/.test(k)||/^(DESCRICAOTALENTO|CDTALENTO|TALENTO)[1-4]$|^anotações|^Habilidade suprema/.test(k)||!!(F.scripts[k]&&(F.scripts[k].Bl||F.scripts[k].V));
   if(!entrada&&calcK.has(k))continue;
   v[k]=F.vals[k];
  }
  Object.assign(v,S.v);
  ATRK.forEach(a=>{v["_base_"+a]=String(baseAtr(a));if(ehHumano())v["_hum_"+a]=String(humAtr(a))});
  // atributos sociais sem o bônus dos traços (os traços somam de novo quando a ficha abre)
  try{const tr=["traços positivos1","traços positivos2","traços positivos3","traços positivos4","Traços negativos","Traços negativos2"],bon={};
   tr.forEach(f=>{const b=W.__bonusTraco&&W.__bonusTraco(val(f));b&&(bon[b.a]=(bon[b.a]||0)+b.v)});
   SOC.forEach(([k])=>{v[k]=String(n(calc(k))-(bon[semAc(k).toUpperCase()]||0))});
   // traço no formato antigo ("Destemido: +2 Coragem") vira o nome da lista, que a ficha reconhece
   tr.forEach(f=>{const x=String(val(f)||"");if(!x||!x.includes(":"))return;const key=semAc(x.split(":")[0]).toUpperCase().replace(/[-\/]/g," ").replace(/\s+/g," ").trim();if(typeof TRACOS!=="undefined"&&TRACOS[key])v[f]=nomeTraco(key)});
  }catch(e){}
  v.__mig=JSON.stringify(Object.keys(v).filter(k=>!k.startsWith("_")&&!ATRK.includes(k)));
  return JSON.stringify({img:S.img||{},v,slots:S.slots,armaFx:S.armaFx,armaNarr:S.armaNarr,passo:S.passo,pv:3,evo:S.evo||null,existente:true,vet:!!S.veterano,sup:S.sup||null,ia:S.ia?{foco:S.ia.foco,manter:S.ia.manter,por:S.ia.por}:null,t:Date.now()});
 }
 W.__rascunhoDoPdf=rascunhoDoPdf;
 const sr0=salvarRascunho;
 salvarRascunho=function(){
  if(S.F&&S.origemArq==="arquivo"){try{guardarPersonagem(rascunhoDoPdf())}catch(e){console.warn("salvar ficha importada",e)}return}
  return sr0.apply(this,arguments);
 };

 /* imagens dentro do PDF importado */
 async function imagensDoPdf(bytes){
  const out={};
  try{
   const L=W.PDFLib;if(!L||!bytes)return out;
   const{PDFDocument,PDFName}=L,doc=await PDFDocument.load(bytes,{ignoreEncryption:true}),form=doc.getForm();
   const achar=(o,d)=>{if(!o||d>4)return null;const dict=o.dict||o,res=dict.lookup&&dict.lookup(PDFName.of("Resources")),xo=res&&res.lookup(PDFName.of("XObject"));if(!xo||!xo.entries)return null;for(const[,ref]of xo.entries()){const x=doc.context.lookup(ref);if(!x||!x.dict)continue;const st=String(x.dict.get(PDFName.of("Subtype"))||"");if(st==="/Image")return x;if(st==="/Form"){const r=achar(x,d+1);if(r)return r}}return null};
   for(const[k,campo]of [["heroi","Imagem1_af_image"],["civil","CIVIL_af_image"]]){
    try{const b=form.getButton(campo),ap=b.acroField.getWidgets()[0].getAppearances(),nn=ap&&ap.normal,o=nn&&(nn.dict?nn:doc.context.lookup(nn)),im=achar(o,0);if(!im)continue;
     if(!/DCTDecode/.test(String(im.dict.get(PDFName.of("Filter"))||"")))continue;
     const url=await new Promise(ok=>{const fr=new FileReader();fr.onload=()=>ok(fr.result);fr.onerror=()=>ok("");fr.readAsDataURL(new Blob([im.contents],{type:"image/jpeg"}))});
     const r=await reduzir(url,1400,.86);if(r)out[k]={url:r,tipo:"jpg",fit:"cover"};
    }catch(e){}
   }
  }catch(e){console.warn("imagens do pdf",e)}
  return out;
 }
 W.__imagensDoPdf=imagensDoPdf;

 const cb0=carregarBytes;
 carregarBytes=async function(bytes,nome,origem,draft){
  const r=await cb0.apply(this,arguments);
  try{
   if(!S.F)return r;
   if(draft&&S.pid){
    // ficha salva: troca a miniatura pela imagem inteira, se este aparelho tiver
    const cheia=await idbGet(chave(S.pid)).catch(()=>null);
    if(cheia&&Object.keys(cheia).length){S.img=Object.assign({},S.img,cheia);try{render()}catch(e){}}
   }else if(!draft&&S.origemArq==="arquivo"){
    let im=await imagensDoPdf(S.bytes);
    const pr=String(nome||"").match(/(\d-\d{2})\.pdf$/);
    if(!im.heroi&&pr){try{const res=await fetch("/prontas/img/"+pr[1]+".webp");if(res.ok){const bl=await res.blob();const url=await new Promise(ok=>{const fr=new FileReader();fr.onload=()=>ok(fr.result);fr.onerror=()=>ok("");fr.readAsDataURL(bl)});const r2=await reduzir(url,1400,.86);if(r2)im=Object.assign({},im,{heroi:{url:r2,tipo:"jpg",fit:"contain"}})}}catch(e){}}
    if(Object.keys(im).length&&!Object.keys(S.img||{}).length)S.img=im;
    S.pid=null;salvarRascunho();try{render()}catch(e){}
   }
  }catch(e){console.warn("imagens25",e)}
  return r;
 };
 return true;
}
if(!instalar()){let k=0;const t=setInterval(()=>{if(instalar()||++k>200)clearInterval(t)},100)}
})();
