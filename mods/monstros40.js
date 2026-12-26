/* Perdedores · V40 · monstros do bestiário.
   1. Ataque básico regenera energia: 20% da energia máxima do monstro (mínimo 2), como a arma dos heróis.
      Não regenera com Ruptura, em reação nem em repetição de eco.
   2. Valores de dano com espaço ("2d6 + 2") ou com mais de um dado: o leitor do bestiário (boss.js) passou a aceitar.
      Monstros que já estavam em campo com o ataque básico lido como "narrativo" por causa disso são consertados aqui.
   3. A regeneração de HP dos monstros (campo regen do bestiário) entra no começo do turno deles. */
(function(){
"use strict";
const W=window;
if(W.__monstros40)return;
const DADO=/^(?:[1-9]\d?d[1-9]\d{0,2}|\d{1,6})(?:[+-](?:[1-9]\d?d[1-9]\d{0,2}|\d{1,5}))*$/i;
const ehDado=v=>DADO.test(String(v||"").replace(/\s+/g,""));
const regenBasico=a=>Math.max(2,Math.round((a&&a.en&&a.en.m||0)*.2));
function regenerar(a){
 a=a&&(C(a.id)||a);
 if(!a||!a.orbCreature||!a.en||!a.en.m||fora(a))return;
 if(typeof _ECO!=="undefined"&&_ECO)return;
 if(temEf(a,/^Ruptura/))return log(a.nome+" está com Ruptura: o ataque básico não regenera energia.");
 const antes=a.en.v,n=regenBasico(a);a.en.v=Math.min(a.en.m,a.en.v+n);
 if(a.en.v>antes)log(a.nome+" recupera "+(a.en.v-antes)+" de energia com o ataque básico ("+a.en.v+"/"+a.en.m+").");
}
function consertar(a){
 (a&&a.orbSkills||[]).forEach(s=>{
  if(!s)return;
  if(s.value&&/\s/.test(s.value)&&ehDado(s.value))s.value=String(s.value).replace(/\s+/g,"");
  if(s.basic&&s.kind==="Narrativa"&&!s.value&&ehDado(s.desc)){s.value=String(s.desc).replace(/\s+/g,"");s.kind="Dano";s.desc=""}
 });
}
function instalar(){
 if(typeof orbBoss!=="object"||!orbBoss.confirmAction||!orbBoss.selectAction||typeof executarAtaque!=="function")return false;
 W.__monstros40=1;
 const s0=orbBoss.selectAction;
 orbBoss.selectAction=function(a){try{consertar(a)}catch(e){}return s0.apply(this,arguments)};
 const c0=orbBoss.confirmAction;
 orbBoss.confirmAction=function(a){
  const q=UI.enemyPick,basico=q&&a&&q.actor===a.id&&q.id==="basic",n=M.log.length;
  try{consertar(a)}catch(e){}
  const r=c0.apply(this,arguments);
  try{if(basico&&M.log.length>n&&souMestre){regenerar(a);commit()}}catch(e){console.warn("monstros40",e)}
  return r;
 };
 const a0=executarAtaque;
 executarAtaque=function(p){
  const r=a0.apply(this,arguments);
  try{const de=p&&C(p.de);if(souMestre&&de&&de.orbCreature&&p.acao==="basico"&&!p.reac){regenerar(de);commit()}}catch(e){console.warn("monstros40",e)}
  return r;
 };
 // 3. Regeneração passiva entra no começo do turno do monstro (antes só entrava quando ele agia).
 const comecar=()=>{try{const a=atual();if(souMestre&&a&&a.orbCreature&&orbBoss.active(a)){const h=a.hp.v;orbBoss.start(a);if(a.hp.v>h){log(a.nome+" regenera "+(a.hp.v-h)+" de HP.");commit()}}}catch(e){console.warn("monstros40 regen",e)}};
 ["proximoTurno","rolarIniciativa"].forEach(n=>{if(typeof W[n]!=="function")return;const f=W[n];W[n]=function(){const r=f.apply(this,arguments);comecar();return r}});
 W.__monstros40api={comecar,regenBasico,regenerar,consertar,ehDado};
 return true;
}
if(!instalar()){const t=setInterval(()=>{if(instalar())clearInterval(t)},300)}
})();
