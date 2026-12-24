/* Perdedores · correções da ficha ao aprimorar depois de subir de nível.
   1. Traços sociais: trocar ou tirar um traço de uma ficha já salva tira o bônus antigo e põe o novo.
   2. Humano: os 4 pontos de raça voltam para o quadro próprio ao reabrir a ficha e não contam no limite do nível.
   3. Aprimorar atributos: o valor não volta mais para baixo quando passa do máximo; a ficha só avisa. */
(function(){
"use strict";
const W=window;
if(W.__ficha24)return;
const SOC_K=["CORAGEM","INFLUENCIA","CARISMA","ASTUCIA","EMPATIA"];
const TPOS=[1,2,3,4].map(i=>"traços positivos"+i),TNEG=["Traços negativos","Traços negativos2"],TALL=TPOS.concat(TNEG);
const sa=s=>String(s??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/[-\/]/g," ").replace(/\s+/g," ").trim();
const n=x=>{const v=parseFloat(String(x??"").replace(",","."));return isNaN(v)?0:v};

/* Bônus de cada traço, a partir da tabela TRACOS ("CORAGEM +2", "ASTÚCIA −1"). */
function bonusTraco(v){
 let k=sa(v);if(!k||k==="N/A"||k==="—")return null;
 let t=null;try{t=TRACOS[k]||TRACOS[sa(String(v).split(":")[0])]}catch(e){}
 if(!t)return null;
 const m=String(t).match(/^(\S+)\s*([+\-−])\s*(\d+)/);if(!m)return null;
 return {a:sa(m[1]),v:(m[2]==="+"?1:-1)*+m[3]};
}
W.__bonusTraco=bonusTraco;

function instalar(){
 if(W.__ficha24||typeof alteracoes!=="function"||typeof carregarBytes!=="function"||typeof S==="undefined")return false;
 W.__ficha24=1;

 /* 1. Traços: o motor da ficha soma o bônus do traço novo, mas não sabe qual era o traço salvo.
       Aqui o bônus do traço salvo sai do atributo antes, e um traço que não mudou não é aplicado de novo. */
 const alt0=alteracoes;
 alteracoes=function(){
  const r=alt0.apply(this,arguments);
  try{
   if(!S.F||!S.F.vals)return r;
   const F=S.F.vals,ajuste={};let mexeu=false;
   TALL.forEach(f=>{
    if(!(f in r))return;
    const velho=F[f]||"",novo=r[f]||"";
    if(sa(velho)===sa(novo)){delete r[f];mexeu=true;return}
    const b=bonusTraco(velho);if(b){ajuste[b.a]=(ajuste[b.a]||0)-b.v}
    mexeu=true;
   });
   if(!mexeu)return r;
   const out={};
   SOC_K.forEach(k=>{if(k in r||ajuste[k]){out[k]=String(n(k in r?r[k]:F[k])+(ajuste[k]||0))}});
   for(const k in r)if(!(k in out))out[k]=r[k];
   return out;
  }catch(e){console.warn("ficha24 traços",e);return r}
 };

 /* 2. Humano: reconstrói os pontos de raça de uma ficha aberta do PDF. */
 function humanoDoPdf(){
  try{
   if(!ehHumano())return;
   if(ATR.some(([a])=>("_hum_"+a) in S.v))return;
   const L=Math.min(20,nivel()),M=MAX_ATR[L],base={};
   ATR.forEach(([a])=>base[a]=baseAtr(a));
   let resta=4;const hum={};
   // primeiro o que passa do máximo do nível: só pode ter vindo dos pontos de humano
   ATR.forEach(([a])=>{const ex=Math.max(0,base[a]-M),q=Math.min(ex,resta);if(q>0){hum[a]=q;resta-=q}});
   // o resto vai para os atributos mais altos, 1 em cada, liberando espaço no limite
   ATR.map(([a])=>a).filter(a=>!hum[a]&&base[a]>=1).sort((x,y)=>base[y]-base[x]).forEach(a=>{if(resta>0){hum[a]=1;resta--}});
   if(resta===4)return;
   ATR.forEach(([a])=>{const h=hum[a]||0;S.v["_base_"+a]=String(base[a]-h);S.v["_hum_"+a]=String(h)});
   recalcular();
  }catch(e){console.warn("ficha24 humano",e)}
 }
 W.__humanoDoPdf=humanoDoPdf;
 const cb0=carregarBytes;
 carregarBytes=async function(){
  const r=await cb0.apply(this,arguments);
  try{if(S.F&&S.v){humanoDoPdf();typeof render==="function"&&render()}}catch(e){}
  return r;
 };

 /* 3. Aprimorar atributos depois de subir de nível: sem trava que derruba o valor. */
 if(typeof evAtr==="function"){
  evAtr=function(){
   const L=Math.min(20,nivel()),M=MAX_ATR[L],h=ehHumano();
   const hum=h?`<section class="hum-box"><div class="row between"><b>Bônus de humano</b><span class="${4===humTotal()?"ok":"warn"}">${humTotal()}/4 distribuídos</span></div><p class="muted small">Esses 4 pontos ficam por cima do valor base e não contam no limite do nível.</p><div class="g3">${ATR.map(([a,r,t])=>stepper("h_"+a,r+" <em>"+t+"</em>",humAtr(a),0,4)).join("")}</div></section>`:"";
   return hum+`<p class="muted small">No nível ${L}, o valor <b>base</b> de cada atributo vai até ${M}. O bônus da raça${h?", os pontos de humano":""} e o da origem ficam por cima e não contam no limite.</p><div class="g3">${ATR.map(([a,t,l])=>{const c=baseAtr(a);return`<div class="atr ${c>M?"acima":""}">${stepper("a_"+a,t+" <em>"+l+"</em>",c,0,null)}<small class="tot-atr" data-base="${a}">${totalAtrTxt(a)}</small>${c>M?`<small class="warn">base acima do máximo do nível (${M})</small>`:""}</div>`}).join("")}</div>`;
  };
 }

 /* Mostra o total com traços embaixo de cada atributo social. */
 function totSoc(h){
  try{
   SOC.forEach(([k])=>{
    const i=h.indexOf('id="s_'+k+'"');if(i<0)return;
    const j=h.indexOf("</div></div>",i);if(j<0)return;
    const v=n(val(k)),c=n(calc(k)),d=c-v;
    const t=`<small class="tot-atr tot-soc">${d?`pontos ${fmt(v)} <span class="rb ${d<0?"neg":""}">${d>0?"+":""}${fmt(d)} traço</span> = `:"total "}<b data-calc="${k}">${fmt(c)}</b></small>`;
    const st=h.lastIndexOf('<div class="stp">',i);if(st<0)return;
    h=h.slice(0,st)+'<div class="atr">'+h.slice(st,j+12)+t+"</div>"+h.slice(j+12);
   });
  }catch(e){}
  return h;
 }
 if(typeof evSoc==="function"){const es0=evSoc;evSoc=function(){return totSoc(es0.apply(this,arguments))}}
 if(typeof pSocial==="function"){const ps0=pSocial;pSocial=function(){return totSoc(ps0.apply(this,arguments))}}
 try{if(TOUR&&TOUR.social){const i=TOUR.social.findIndex(x=>x[0]===".passo-c .g3");i>=0&&(TOUR.social[i][1]="Os pontos de cada atributo vão de 0 a 5. Os traços entram por cima: as qualidades somam e os defeitos tiram, então o total pode passar de 5 ou ficar abaixo de zero. O total aparece embaixo de cada atributo.")}}catch(e){}
 /* Avisos falsos em fichas abertas do PDF:
    - Buff/Debuff "sem efeito" quando a ficha já tem Utilidade gasta (os efeitos estão na descrição);
    - atributo social acima de 5 ou negativo só por causa dos traços. */
 if(typeof errosTodos==="function"){
  const et0=errosTodos;
  errosTodos=function(){
   const r=et0.apply(this,arguments);
   try{
    const bonus={};TALL.forEach(f=>{const b=bonusTraco(val(f));b&&(bonus[b.a]=(bonus[b.a]||0)+b.v)});
    return r.filter(e=>{
     let m=String(e.t).match(/^"(.+)" é (Buff|Debuff) mas não tem nenhum efeito\.$/);
     if(m){const sl=(S.slots||[]).find(x=>x.nome===m[1]);if(sl&&sl.utlFicha&&!(sl.fx||[]).length&&n(sl.U)>0)return false}
     if(e.passo==="social"){
      for(const [k,nome] of SOC){
       if(String(e.t).startsWith(nome+" está")){const base=n(calc(k))-(bonus[sa(k)]||0);if(/negativo/.test(e.t)?base>=0:base<=5)return false}
      }
     }
     return true;
    });
   }catch(x){return r}
  };
 }
 /* Imagens dos personagens: cópia também no IndexedDB, que tem bem mais espaço que o localStorage.
    Assim a foto não some quando o navegador fica sem espaço e a ficha é salva sem ela. */
 const IMG24=W.__IMG24=W.__IMG24||{};
 function idb(){return new Promise((ok,bad)=>{try{const r=indexedDB.open("perdedores-img",1);r.onupgradeneeded=()=>r.result.createObjectStore("img");r.onsuccess=()=>ok(r.result);r.onerror=()=>bad(r.error)}catch(e){bad(e)}})}
 async function idbPut(k,v){try{const d=await idb();d.transaction("img","readwrite").objectStore("img").put(v,k)}catch(e){}}
 async function idbCarregar(){try{const d=await idb();const st=d.transaction("img").objectStore("img");const ks=await new Promise(ok=>{const r=st.getAllKeys();r.onsuccess=()=>ok(r.result||[]);r.onerror=()=>ok([])});const vs=await new Promise(ok=>{const r=st.getAll();r.onsuccess=()=>ok(r.result||[]);r.onerror=()=>ok([])});ks.forEach((k,i)=>{IMG24[k]=vs[i]});try{render()}catch(e){}}catch(e){}}
 const chaveImg=id=>{try{return W.orbKey("img_"+id)}catch(e){return "img_"+id}};
 W.__imgDe=id=>IMG24[chaveImg(id)]||null;
 function guardarImg(){try{if(!S.pid||!S.img)return;const v={};["heroi","civil"].forEach(k=>{const i=S.img[k];i&&i.url&&(v[k]={url:i.url,tipo:i.tipo||"jpg",fit:i.fit||"cover",w:i.w,h:i.h})});const k=chaveImg(S.pid);if(!Object.keys(v).length){if(IMG24[k]){delete IMG24[k];idbPut(k,{})}return}IMG24[k]=v;idbPut(k,v)}catch(e){}}
 if(typeof guardarPersonagem==="function"){const gp0=guardarPersonagem;guardarPersonagem=function(){const r=gp0.apply(this,arguments);guardarImg();return r}}
 const cb1=carregarBytes;
 carregarBytes=async function(){
  const r=await cb1.apply(this,arguments);
  try{if(S.pid&&S.img&&!S.img.heroi&&!S.img.civil){const v=W.__imgDe(S.pid);if(v&&(v.heroi||v.civil)){S.img=JSON.parse(JSON.stringify(v));render()}}}catch(e){}
  return r;
 };
 idbCarregar();
 /* Bônus de raça sem campo B_ (fichas antigas): usa a tabela do livro. */
 try{
  const ba0=baseAtr,COD={FORC:"FOR",DEST:"DES",CONST:"CON",INT:"INT",CARIS:"ESP",ESP:"PDR"};
  baseAtr=function(a){
   if(("_base_"+a) in S.v||!S.F||!S.F.vals)return ba0.apply(this,arguments);
   const b=S.F.vals["B_"+a];
   if(b!==undefined&&b!==null&&String(b).trim()!=="")return ba0.apply(this,arguments);
   let bon=0;try{const u=RACAS[RACA_LIVRO[val("RAÇAS")]];bon=n(u&&u.attr&&u.attr[COD[a]])+n(bonusOrigAtr(a))}catch(e){}
   return n(S.F.vals[a])-bon;
  };
 }catch(e){}
 return true;
}
if(!instalar()){let k=0;const t=setInterval(()=>{if(instalar()||++k>200)clearInterval(t)},100)}
})();
