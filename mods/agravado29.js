/* Perdedores · Agravado e Delírio pelo livro (Recursos → Morte, Estado agravado, Estado de Delírio).
   - HP em zero: agravado. Sanidade em zero: delírio. Não age.
   - Perde 1d6 (HP ou sanidade) a cada turno de aliado OU de inimigo (decisão do Igor, 25/12/2026; o livro diz só
     "Turno de aliado"). Turno = a vez de alguém na iniciativa, a ação da rodada de quem está na retaguarda e cada turno extra. Reação, ataque extra,
     ação livre, segunda ação de ataque do Assassino e combo não são turno.
   - Cura só tira o valor do negativo, nunca passa de zero (teto aplicado também às curas diretas, capAg no index).
   - Sai do estado só com Ressurreição (reviver).
   - Morre quando o HP ou a sanidade fica negativo no tamanho do total.
   V40: antes a perda vinha de qualquer ação (inclusive reação) e o aliado nunca morria em −máximo.
   V40b: Andarilho não morre por HP negativo; Reflexo Muscular e a entidade do Contrapeso não sangram enquanto estão de pé. */
(function(){
"use strict";
const W=window;
if(W.__agravado29)return;
const TURNO_FORA=new Set(["extra","extra-passiva"]);   // turnos que não passam pela vez na iniciativa
const podeMorrer=t=>!!t&&t.lado==="a"&&!t.inv&&!t.famOwner&&!t.ilusao&&!t.imortal;
// V40: o Andarilho não morre por HP negativo (passiva principal e fragmentada); a sanidade continua valendo
const morrePor=(t,key)=>!(key==="hp"&&typeof temOrig==="function"&&temOrig(t,"andarilho"));
// V40: Reflexo Muscular segue de pé com HP 0 (o dano vai para a sanidade) e a entidade do Contrapeso age com sanidade 0
const ativoMesmoAssim=(t,key)=>key==="hp"?!!t.reflexo:!!t.entidade;
function matar(t,key){
 if(t.morreu)return;
 const r=t[key];
 t.morreu=true;t.morreu29=1;r.v=-r.m;
 log(t.nome+" morreu: "+(key==="hp"?(t.pcAtivo?"PC":"HP"):"sanidade")+" chegou a −"+r.m+" (negativo no tamanho do total).");
}
function checarMortes(){
 for(const t of todos()){
  if(!podeMorrer(t))continue;
  if(t.morreu29&&(t.hp.v>-t.hp.m||!morrePor(t,"hp"))&&!(t.sp&&t.sp.m&&t.sp.v<=-t.sp.m)){delete t.morreu;delete t.morreu29;continue}  // o mestre corrigiu os valores à mão
  if(t.morreu)continue;
  for(const key of ["hp","sp"]){const r=t[key];if(r&&r.m&&r.v<=-r.m&&morrePor(t,key)){matar(t,key);break}}
 }
}
function perder(ator){
 for(const t of todos()){
  if(!t||t===ator||t.lado!=="a"||t.inv||t.famOwner||t.ilusao||t.imortal||morto(t))continue;
  for(const key of ["hp","sp"]){
   const r=t[key];
   if(!r||!r.m||r.v>0||morto(t)||ativoMesmoAssim(t,key))continue;
   const pc=t.pcAtivo&&key==="hp",perda=pc?1:rolar("1d6").t,antes=r.v;
   r.v=antes-perda;
   const rot=key==="hp"?(pc?"PC":"HP"):(t.pcAtivo?"PM":"sanidade");
   log(t.nome+" · "+(key==="hp"?"Agravado":"Delírio")+" · "+(pc?"1 PC":"1d6 = "+perda)+" · "+rot+" de "+antes+" para "+r.v+" no turno de "+ator.nome+".");
   if(r.v<=-r.m&&morrePor(t,key))matar(t,key);
  }
 }
}
const ativo=()=>souMestre&&!M.livre;
const aliadoQueAge=a=>!!a&&!a.inv&&!a.famOwner;   // qualquer lado: aliado ou inimigo
function instalar(){
 if(!W.orb||typeof registrar!=="function"||typeof todos!=="function"||typeof rolar!=="function"||typeof aplicarDano!=="function"||typeof commit!=="function")return false;
 W.__agravado29=1;
 // Vez de alguém (aliado ou inimigo) na iniciativa. Uma vez por vez, mesmo que o mestre volte nela.
 W.orb.decay=function(a){
  try{
   if(!ativo()||!aliadoQueAge(a)||impedido(a))return;
   const k=M.rodada+"."+M.vez;
   if(a.ag29k===k)return;
   a.ag29k=k;perder(a);
  }catch(x){console.warn("agravado29",x)}
 };
 // Turnos que não passam pela iniciativa: a ação da rodada na retaguarda e os turnos extras.
 const r0=registrar;
 registrar=function(a,e){
  const ehTurno=!!(a&&e&&e.cat)&&(TURNO_FORA.has(e.cat)||(e.cat==="principal"&&a.pos==="tras"));
  const r=r0.apply(this,arguments);
  try{if(ehTurno&&ativo()&&aliadoQueAge(a))perder(C(a.id)||a)}catch(x){console.warn("agravado29",x)}
  return r;
 };
 const d0=aplicarDano;
 aplicarDano=function(){const r=d0.apply(this,arguments);try{checarMortes()}catch(x){}return r};
 const c0=commit;
 commit=function(){try{if(souMestre)checarMortes()}catch(x){}return c0.apply(this,arguments)};
 W.__perdaAgravado=perder;W.__checarMortes=checarMortes;
 return true;
}
if(!instalar()){let k=0;const t=setInterval(()=>{if(instalar()||++k>200)clearInterval(t)},100)}
})();
