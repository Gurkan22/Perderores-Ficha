/* Perdedores · V40 · bônus de atributo da raça e da origem ao levar a ficha para a mesa.
   A ficha salva pelo guia guarda o valor base (_base_FORC etc.). Quando a cópia calculada (vf) não veio junto
   (ficha duplicada, ficha antiga, falha no cálculo na hora de salvar), a mesa montava o atributo só com base + pontos de humano,
   sem o bônus da raça e sem o bônus permanente da origem. Aqui o bônus entra, com as mesmas tabelas da Ficha V11.
   V40: Condenado faz defesa e esquiva com o Espírito (se maior) e Devoto da Liberdade desvia com o Espírito. */
(function(){
"use strict";
const N=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/-/g," ").replace(/\s+/g," ").trim();
const num=x=>parseFloat(String(x??"").replace(",","."))||0;
const RACA={AUTOMATRON:{CONST:1,INT:1},FADA:{INT:1,CARIS:1},"CRIATURA FANTASTICA":{INT:1,ESP:1},ABISSAL:{CARIS:-2,ESP:4},BESTIAL:{DEST:1,CONST:1},FAYNE:{CONST:1,CARIS:1},KITSUNE:{DEST:1,CARIS:1},"HOMEM CAMELO":{FORC:1,CONST:1},"MEIO CETRA":{CARIS:2},ATLANTE:{DEST:1,CONST:1},ANJO:{CARIS:4,ESP:-2},HOMUNCULUS:{INT:4}};
const ORIG={"MAGO BARDO":{CARIS:1,INT:1},"MAGO SELVAGEM":{INT:2},"ARMA BIOLOGICA":{CONST:2},CIBORGUE:{INT:2},DESPERTO:{FORC:2},BRUXA:{ESP:2},SEMIDEUS:{FORC:2}};
const ORIG2={"MAGO SELVAGEM":{INT:2}}; // origem secundária: só o que a Ficha V11 soma
function raca(v){
 let r=N(v["RAÇAS"]);
 const al={"HOMENS CAMELO":"HOMEM CAMELO",ANJOS:"ANJO",HOMUNCULO:"HOMUNCULUS",HOMUNCULOS:"HOMUNCULUS",FADAS:"FADA",KITSUNES:"KITSUNE",ATLANTES:"ATLANTE",BESTIAIS:"BESTIAL",ABISSAIS:"ABISSAL",FAYNES:"FAYNE",AUTOMATRONS:"AUTOMATRON","CRIATURAS FANTASTICAS":"CRIATURA FANTASTICA","MEIO CETRAS":"MEIO CETRA"};
 return al[r]||r;
}
const KS=["FORC","DEST","CONST","INT","CARIS","ESP"];
function bonus(v,k,base){
 const r=raca(v);
 const br=r==="HOMUNCULUS"&&k==="CARIS"?-base:((RACA[r]||{})[k]||0);
 return br+((ORIG[N(v.ORIGEM)]||{})[k]||0)+((ORIG2[N(v.ORIGEM1)]||{})[k]||0);
}
function completar(v){
 if(!v||typeof v!=="object")return v;
 const a=Object.assign({},v);let mud=0;
 KS.forEach(k=>{
  if(a["_base_"+k]==null||num(a[k]))return;
  const base=num(a["_base_"+k])+num(a["_hum_"+k]);
  a[k]=String(Math.max(0,base+bonus(a,k,base)));
  delete a["_base_"+k];delete a["_hum_"+k];mud=1;
 });
 return a;
}
// Condenado (bônus permanente, origem principal): ações defensivas (defesa e esquiva) com o Espírito, quando maior.
// A Ficha V11 nova já calcula DEF e ESQUIVA assim. Ficha salva com o cálculo antigo é corrigida ao entrar na mesa:
// só troca quando o valor salvo é exatamente o do cálculo antigo (valor editado à mão fica como está).
const prog=x=>x<=1?null:x===2?0:x>=15?x:x-1;
const condV=v=>/^(CONDENADO|AMALDICOADO)$/.test(N(v&&v.ORIGEM));
function talDef(v){
 const T=[["OSSOS SINTETICOS",10],["ARMADURA DE GRANITO",5],["PELE ESTELAR",5]];let t=0;
 const tal=[1,2,3,4].map(i=>N(v["TALENTO"+i]));
 T.forEach(([n,b])=>{if(tal.some(x=>x&&x.indexOf(n)>=0))t+=b});
 return t;
}
function defensivas(f,v){
 try{
  if(!f||!v||!condV(v))return f;
  const dest=Math.round(num(v.DEST)),esp=Math.round(num(v.CARIS)),con=Math.round(num(v.CONST));
  const exE=num(v.Pontos_Extras_ESQ),exD=num(v.Pontos_Extras_DEF),r=raca(v);
  const esq=x=>{const p=prog(x);return p==null?"DSV":"+"+(p+exE)+(r==="KITSUNE"?" V":"")};
  if(esp>dest){const atual=String(f.esquiva||"").trim().replace(/\s+/g," ");if(atual===esq(dest))f.esquiva=esq(esp)}
  if(esp>con){
   const outros=exD+({"HOMEM CAMELO":5,VAMPIRO:3}[r]||0)+talDef(v);
   const atual=String(f.def||"").trim();
   if(atual==="+"+(2+con+outros))f.def="+"+(2+esp+outros);
  }
 }catch(e){}
 return f;
}
// o bloqueio (ação de defesa) do Condenado reduz pelo Espírito quando ele é maior que a Constituição;
// a.bloq continua sendo a Constituição nas fórmulas (contra-ataque, invocações, passivas)
function bloqCond(a){try{return a&&a.lado==="a"&&typeof primaria==="function"&&primaria(a,"condenado")&&num(a.espirito)>num(a.bloq)?num(a.espirito):0}catch(e){return 0}}
function instalarMesa(){
 if(typeof calcDano!=="function"||calcDano.__a40)return typeof calcDano==="function";
 const c0=calcDano;
 calcDano=function(a,e,o,r,i){
  const b=i&&r==="hp"?bloqCond(a):0;if(!b)return c0.apply(this,arguments);
  const ant=a.bloq;a.bloq=b;try{return c0.apply(this,arguments)}finally{a.bloq=ant}
 };calcDano.__a40=1;
 if(typeof mAcao==="function"&&!mAcao.__a40){const m0=mAcao;mAcao=function(a){const res=m0.apply(this,arguments);try{const b=bloqCond(a);if(b&&typeof UI.modal==="function"){const f=UI.modal;UI.modal=function(){return String(f.apply(this,arguments)).replace(/Bloqueou \(−\d+ da Constituição\)/,"Bloqueou (−"+b+" do Espírito, Condenado)")};render()}}catch(x){}return res};mAcao.__a40=1}
 if(typeof card==="function"&&!card.__a40){const k0=card;card=function(a){let h=k0.apply(this,arguments);try{const b=bloqCond(a);if(b)h=String(h).replace("<em>BLOQ</em>"+a.bloq+"</span>","<em>BLOQ</em>"+b+"</span>")}catch(x){}return h};card.__a40=1}
 return true;
}
function instalar(){
 if(typeof orb!=="object"||typeof orb.v11!=="function")return false;
 if(orb.v11.__a40)return true;
 const f=orb.v11;
 orb.v11=function(v){return f.call(this,completar(v))};
 orb.v11.__a40=1;
 if(typeof fichaDeV==="function"&&!fichaDeV.__a40){const fd=fichaDeV;fichaDeV=async function(v){const f=await fd.apply(this,arguments);try{return defensivas(f,orb.v11(v||{}))}catch(e){return f}};fichaDeV.__a40=1}
 try{instalarMesa()}catch(e){}
 window.__atributos40api={completar,bonus,raca,defensivas,bloqCond};
 return true;
}
if(!instalar()){const t=setInterval(()=>{if(instalar())clearInterval(t)},200)}
})();
