/* Perdedores · V40 · bônus de atributo da raça e da origem ao levar a ficha para a mesa.
   A ficha salva pelo guia guarda o valor base (_base_FORC etc.). Quando a cópia calculada (vf) não veio junto
   (ficha duplicada, ficha antiga, falha no cálculo na hora de salvar), a mesa montava o atributo só com base + pontos de humano,
   sem o bônus da raça e sem o bônus permanente da origem. Aqui o bônus entra, com as mesmas tabelas da Ficha V11. */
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
function instalar(){
 if(typeof orb!=="object"||typeof orb.v11!=="function")return false;
 if(orb.v11.__a40)return true;
 const f=orb.v11;
 orb.v11=function(v){return f.call(this,completar(v))};
 orb.v11.__a40=1;
 window.__atributos40api={completar,bonus,raca};
 return true;
}
if(!instalar()){const t=setInterval(()=>{if(instalar())clearInterval(t)},200)}
})();
