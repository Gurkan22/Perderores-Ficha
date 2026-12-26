/* Perdedores · V40 · arma na mesa: Cura e Salvaguarda da arma, Escudo Improvisado e Ancoragem (pedido do Igor, 26/12/2026).
   O que estava errado:
   - Arma de apoio (sem Dano) com Cura E Salvaguarda: a mesa só aplicava a Cura; a Salvaguarda sumia.
   - Arma de ataque (com Dano) com Cura ou Salvaguarda: a mesa ignorava as duas.
   - Escudo Improvisado só entrava no começo do turno: quem está na retaguarda (age fora da ordem) nunca ganhava;
     o nível III (também ao ser atacado, 1× por rodada) não existia.
   - Ancoragem: sem escudo da arma não havia o que ancorar; o escudo do Escudo Improvisado não era ancorado;
     o nível III (devolve 5 de dano quando o escudo ancorado é quebrado por um ataque) não existia.
   Regra adotada (a mesma das habilidades):
   - Arma de apoio (como habilidade de Cura/Escudo): Cura e Salvaguarda vão juntas para o alvo escolhido
     (ou para todos, com Irradiação), e os modificadores da arma valem nas duas partes (Exigente, Foco, Alinhamento,
     Médico de Campo, Irradiação...). Silenciada vale só no campo principal (o maior). Catalisador, Purificante e
     Vampírica continuam uma vez por uso.
   - Ritualística, Recarga/Sobrecarga e Superaquecimento valem também na arma de apoio (antes só no ataque).
   - Arma de ataque (como habilidade de Dano): ao acertar, a Cura e a Salvaguarda da arma vão para quem atacou,
     no valor cheio (autocura e autoescudo). O autoescudo é escudo da arma: a Ancoragem segura. */
(function(){
"use strict";
const W=window,D=document;
if(W.__arma40)return;
const rod=()=>(typeof M!=="undefined"&&M.rodada)||1;
const nArma=a=>(a&&a.arma)||{};
let PROF=0;
// ancora o escudo que a arma acabou de dar (mesma regra da Ancoragem: nível I −5, nível II −2, nível III sem defeito)
function ancorar(dono,alvo,ganho){
 const n=typeof aprT==="function"?aprT(dono,"Ancoragem"):0;if(!n||!(ganho>0)||!alvo)return;
 let r=ganho;if(n<3){const def=n===1?5:2,t=Math.min(r,def);alvo.esc=Math.max(0,(alvo.esc||0)-t);r-=t}
 if(r>0){alvo.escAnc=(alvo.escAnc||0)+r;alvo.escAncN=Math.max(alvo.escAncN||0,n);alvo.escAncDe=dono.id}
 try{log("Ancoragem: "+Math.max(0,r)+" de escudo de "+alvo.nome+" fica ancorado"+(n<3?" (defeito −"+(n===1?5:2)+")":"")+".")}catch(e){}
}
// campo principal da arma (Silenciada vale só nele): o maior entre dano, cura e salvaguarda (empate: dano, cura, salvaguarda)
function principal(w){const d=w.d||0,c=w.c||0,s=w.s||0;return d>0&&d>=c&&d>=s?"d":c>0&&c>=s?"hp":s>0?"esc":""}
// roda f() com a arma sem um aprimoramento (Silenciada fora do campo principal)
function semApr(dono,nome,f){
 const w=nArma(dono),ap=w.aprim;if(!Array.isArray(ap)||!temA(dono,nome))return f();
 const nn=x=>typeof norm==="function"?norm(x):String(x).toLowerCase();
 w.aprim=ap.filter(x=>nn(x)!==nn(nome));try{return f()}finally{w.aprim=ap}
}
// segunda parte do uso da arma de apoio: Salvaguarda com os modificadores da arma, sem custo e sem regenerar de novo
function parteArma(dono,alvos,tipo,val){
 if(!(val>0))return;
 const q={de:dono.id,alvos:alvos.slice(),tipo,val:String(val),acao:"basico",semCusto:true,arma:true,_arm40:1};
 PROF++;
 try{principal(nArma(dono))===tipo?executarCura0(q):semApr(dono,"Silenciada",()=>executarCura0(q))}
 finally{PROF--}
}
// autocura e autoescudo da arma de ataque (valor cheio, como nas habilidades de Dano)
function autoArma(de,w){
 if(w.c>0)aplicarCura(de,w.c,"hp");
 if(w.s>0){const e0=de.esc||0,g=typeof fratura==="function"?fratura(de,w.s):w.s;de.esc=e0+g;log(de.nome+" ganha "+g+" de escudo (salvaguarda da arma).");ancorar(de,de,g)}
}
function escudoImprovisado(a,motivo){
 a=C(a.id)||a;const def=Math.max(0,parseInt(String(a.def||"0").replace("+",""))||0);if(!def)return 0;
 const e0=a.esc||0;const g=typeof fratura==="function"?fratura(a,def):def;a.esc=e0+g;
 log(a.nome+" ganha "+g+" de escudo (Escudo Improvisado"+(motivo?", "+motivo:"")+").");
 ancorar(a,a,(a.esc||0)-e0);a.escImp40=rod();return g;
}
function instalar(){
 if(typeof executarCura0!=="function"||typeof executarAtaque0!=="function"||typeof temA!=="function"||typeof aprT!=="function"||typeof aplicarTick!=="function"||typeof fimRodada!=="function")return false;
 W.__arma40=1;
 /* E. arma de apoio também tem Ritualística, Recarga (e Sobrecarga) e Superaquecimento, como no ataque */
 function cargaApoio(dono){
  const T=n=>aprT(dono,n),notas=[];let mult=1,soma=0;
  if(dono.armaOffR&&dono.armaOffR>=rod()){log("A arma de "+dono.nome+" está inutilizável nesta rodada (superaquecida).");return null}
  if(T("Ritualística")&&!dono.ritual){
   const n=T("Ritualística");
   if(n===1){dono.ritual="pronto";log(dono.nome+" faz o preparo da arma ritualística (a ação é o preparo; o próximo uso sai em dobro).");return null}
   if(n===2){if((dono.en.v||0)<5)log(dono.nome+" não tem os 5 de energia do preparo: a arma ritualística não funciona.");else{const a=dono.en.v;dono.en.v-=5;try{checarEnergia(dono,a)}catch(e){}dono.ritual="pronto";log(dono.nome+" prepara a arma ritualística (−5 EN).")}}
   if(n===3)dono.ritual="pronto";
  }
  if(dono.ritual==="pronto"&&!temA(dono,"Recarga")){const k=T("Ritualística")===3?3:2;mult*=k;notas.push("Ritualística ×"+k);dono.ritual="usado"}
  if(temA(dono,"Recarga")){const sc=T("Sobrecarga"),rc=T("Recarga"),k=sc?[3,3,4][sc-1]:rc===3?3:2;mult*=k;notas.push((sc?"Sobrecarga":"Recarga")+" ×"+k);dono.recUsoR=rod();dono.recArma=rod()+1+(typeof temDf==="function"&&temDf(dono,"Recarga lenta")?2:0)}
  if(T("Superaquecimento")){const n=dono.sq&&dono.sq.r>=rod()-1?dono.sq.n+1:1;dono.sq={n,r:rod()};if(n===3){const b=T("Superaquecimento")===3?25:15;soma+=b;notas.push("Superaquecimento +"+b+" (3º uso seguido)")}const lim=[3,4,0][T("Superaquecimento")-1];if(lim&&n>=lim){dono.armaOffR=rod()+1;dono.sq=null;log("A arma de "+dono.nome+" superaquece: inutilizável na próxima rodada.")}}
  if(notas.length)log("Arma de "+dono.nome+": "+notas.join(", ")+".");
  return {mult,soma};
 }
 const aplicaCarga=(val,k)=>!k||(k.mult===1&&!k.soma)?String(val):String(Math.max(0,Math.round((typeof rolar==="function"?rolar(String(val)).t:num(val))*k.mult)+k.soma));
 /* A. arma de apoio com Cura e Salvaguarda: as duas */
 const ec0=executarCura0;
 executarCura0=function(p){
  const dono=p&&C(p.de),w=nArma(dono);
  const topoApoio=souMestre&&p&&p.arma&&!p._arm40&&p.acao==="basico"&&dono&&!(w.d>0);
  let k=null;
  if(topoApoio){k=cargaApoio(dono);if(!k){commit();return}}
  if(k&&(k.mult!==1||k.soma))p=Object.assign({},p,{val:aplicaCarga(p.val,k)});
  const duplo=souMestre&&p&&p.arma&&!p._arm40&&p.acao==="basico"&&p.tipo==="hp"&&w.s>0&&!(w.d>0);
  const med=dono&&dono.medAnt;
  const anc=p&&p.arma&&p.tipo==="esc"?(p.alvos||[]).map(id=>{const c=C(id);return c&&[c,c.escAnc||0]}).filter(Boolean):[];
  const self=this,args=[p].concat(Array.prototype.slice.call(arguments,1));
  const r=duplo&&principal(w)!=="hp"?semApr(dono,"Silenciada",()=>ec0.apply(self,args)):ec0.apply(this,args);
  // escudo ancorado pela Ancoragem da arma: guarda o nível (o nível III devolve dano quando o escudo quebra)
  try{const n=anc.length&&dono?aprT(dono,"Ancoragem"):0;if(n)anc.forEach(([c,a0])=>{if((c.escAnc||0)>a0){c.escAncN=Math.max(c.escAncN||0,n);c.escAncDe=dono.id;log("Ancoragem: "+(c.escAnc-a0)+" de escudo de "+c.nome+" fica ancorado"+(n<3?" (defeito −"+(n===1?5:2)+")":"")+".")}})}catch(e){}
  if(duplo){try{dono.medAnt=med;parteArma(dono,(p.alvos||[]).slice(),"esc",Number(aplicaCarga(w.s,k)));commit()}catch(e){console.warn("arma40 apoio",e)}}
  return r;
 };
 /* B. arma de ataque: autocura e autoescudo ao acertar; C. Escudo Improvisado nível III; D. Ancoragem nível III */
 const ea0=executarAtaque0;
 executarAtaque0=function(p){
  const de=p&&C(p.de),al=p&&C(p.alvo);
  if(!souMestre||!de||!al)return ea0.apply(this,arguments);
  const topo=PROF===0;
  // Escudo Improvisado III: ao ser atacado, 1× por rodada (antes do golpe)
  try{if(topo&&de.lado!==al.lado&&!fora(al)&&temA(al,"Escudo Improvisado")&&aprT(al,"Escudo Improvisado")>=3&&al.escImpAtk40!==rod()){al.escImpAtk40=rod();escudoImprovisado(al,"ao ser atacado")}}catch(e){}
  const escAntes=al.esc||0,ancAntes=Math.min(escAntes,al.escAnc||0),ancN=al.escAncN||0;
  PROF++;let r;
  try{r=ea0.apply(this,arguments)}finally{PROF--}
  try{
   const w=nArma(de);
   if(topo&&p.acao==="basico"&&p.ok&&!p.esquivou&&de.lado==="a"&&w.d>0&&!de.inv&&(w.c>0||w.s>0)&&!fora(de))autoArma(de,w);
   // Ancoragem III: o escudo ancorado foi quebrado por este ataque → devolve 5 ao atacante
   if(topo&&de.lado!==al.lado&&ancAntes>0&&ancN>=3&&escAntes>0&&(al.esc||0)<=0&&!fora(de)){
    log("Ancoragem: o escudo de "+al.nome+" quebra e devolve 5 de dano a "+de.nome+".");
    aplicarDano(de,5,null,"hp",false);
   }
   if((al.esc||0)<=0){al.escAnc=0;al.escAncN=0}
   commit();
  }catch(e){console.warn("arma40 ataque",e)}
  return r;
 };
 /* C. Escudo Improvisado: o escudo do começo do turno também é ancorado e marca a rodada */
 const at0=aplicarTick;
 aplicarTick=function(k){
  const esc=/\.escimp$/.test(String(k||""));const a=esc&&atual();const e0=a?(a.esc||0):0;
  const r=at0.apply(this,arguments);
  try{if(a&&(a.esc||0)>e0){ancorar(a,a,(a.esc||0)-e0);a.escImp40=rod();commit()}}catch(e){}
  return r;
 };
 /* C. Escudo Improvisado na retaguarda: quem age fora da ordem ganha na primeira ação da rodada */
 ["executarAtaque0","executarHab0","executarCura0"].forEach(n=>{
  const f=W[n];if(typeof f!=="function")return;
  W[n]=function(p){
   try{const a=p&&C(p.de);if(souMestre&&a&&a.lado==="a"&&!a.inv&&a.pos==="tras"&&!p._arm40&&!p.semCusto&&PROF===0&&temA(a,"Escudo Improvisado")&&a.escImp40!==rod())escudoImprovisado(a,"retaguarda")}catch(e){}
   return f.apply(this,arguments);
  };
 });
 if(typeof usarTalento==="function"){const u0=usarTalento;usarTalento=function(a){try{const c=a&&C(a.id);if(souMestre&&c&&c.pos==="tras"&&temA(c,"Escudo Improvisado")&&c.escImp40!==rod())escudoImprovisado(c,"retaguarda")}catch(e){}return u0.apply(this,arguments)}}
 /* rótulos: arma de apoio mostra cura e escudo */
 if(typeof mArmaCura==="function"){const m0=mArmaCura;mArmaCura=function(a){const r=m0.apply(this,arguments);try{const w=nArma(a);if(w.c>0&&w.s>0&&typeof UI.modal==="function"){const f=UI.modal;UI.modal=function(){return String(f.apply(this,arguments)).replace(": cura da arma</h3>",": cura e escudo da arma</h3>").replace(/Cura (\d+)( em todos os aliados| em um aliado)/,"Cura $1 e escudo "+w.s+"$2")};render()}}catch(e){}return r}}
 const rd0=render;
 render=function(){const r=rd0.apply(this,arguments);try{D.querySelectorAll('[data-act="agBas"][data-c]').forEach(b=>{const a=C(b.dataset.c),w=nArma(a),s=b.querySelector("small");if(!s||!a)return;
   if(!(w.d>0)&&w.c>0&&w.s>0&&!/escudo/.test(s.textContent))s.textContent=s.textContent.replace(/^cura (\d+)/,"cura $1 · escudo "+w.s);
   else if(w.d>0&&(w.c>0||w.s>0)&&!/autocura|autoescudo/.test(s.textContent))s.textContent=s.textContent.replace(/^(dano [^·]+)/,"$1"+(w.c>0?" · autocura "+w.c:"")+(w.s>0?" · autoescudo "+w.s:"")+" ");
  })}catch(e){}return r};
 W.__arma40api={parteArma,escudoImprovisado,ancorar,principal,autoArma};
 return true;
}
if(!instalar()){const t=setInterval(()=>{if(instalar())clearInterval(t)},300)}
})();
