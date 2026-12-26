/* Perdedores · V40 · efeito de passiva "Guarda dano para soltar" (pedido do Igor, 26/12/2026).
   Frase: "guarda metade do dano recebido, até 10 por golpe e 30 no total, por 2 rodadas, para soltar no próximo ataque".
   Frações aceitas: metade, um terço, um quarto (exceção às regras 3 e 11, sempre com teto por golpe e total).
   - Gatilho "Sempre ativa": guarda sempre; o que foi guardado vale por N rodadas contadas do primeiro golpe guardado.
   - Outro gatilho: quando ele dispara, abre a janela de N rodadas para guardar.
   - Guarda o dano que realmente entrou (HP perdido + escudo gasto), na fração escrita, até o teto por golpe e o teto total.
   - "Soltar dano guardado" na folha (ação livre, o jogador pede ao mestre): o total vira bônus de dano no próximo ataque.
   - Se não soltar até o fim do prazo, perde. */
(function(){
"use strict";
const W=window,D=document;
const rod=()=>(typeof M!=="undefined"&&M.rodada)||1;
function passivas(a){try{return (pasDe(a)||[]).filter(p=>p&&p.v23&&(p.v23.fx||[]).some(f=>f.k==="armazena"))}catch(e){return []}}
const fxDe=p=>(p.v23.fx||[]).find(f=>f.k==="armazena");
function janela(a,p,f,inicio){
 const g=a.arm40,vivo=g&&g.ate>=rod();
 a.arm40={src:p.src,nome:p.nome,fr:f.fr||.5,cap:+f.v||10,max:+f.tot||3*(+f.v||10),ate:inicio+(+f.n||2)-1,tot:vivo?g.tot:0};
 return a.arm40;
}
function abrir(a,p,f){
 if(!souMestre||!a)return;a=C(a.id)||a;
 const g=janela(a,p,f,rod());
 log(a.nome+" · "+p.nome+": guarda dano até o fim da rodada "+g.ate+".");
}
function guardar(t,perdeu){
 if(!(perdeu>0)||fora(t))return;
 let g=t.arm40;
 if(!g||g.ate<rod()){
  const p=passivas(t).find(p=>p.ev==="sempre");if(!p)return;
  g=janela(t,p,fxDe(p),rod());
 }
 const add=Math.min(g.cap,Math.floor(perdeu*g.fr),Math.max(0,g.max-g.tot));
 if(add>0){g.tot+=add;log(t.nome+" guarda "+add+" de dano ("+g.tot+"/"+g.max+").")}
}
function soltar(a){
 a=C(a.id)||a;const g=a.arm40;if(!g||!(g.tot>0))return false;
 a.carga23=(+a.carga23||0)+g.tot;
 log("💥 "+a.nome+" solta o dano guardado: +"+g.tot+" no próximo ataque.");
 delete a.arm40;return true;
}
function instalar(){
 if(typeof aplicarDano!=="function"||typeof itensFolha!=="function"||typeof fimRodada!=="function"||typeof todos!=="function"||!W.V23)return false;
 W.__armazenar40=1;
 const d0=aplicarDano;
 aplicarDano=function(t,v,tp,rec){
  if(!t||!souMestre||(rec&&rec!=="hp")||!t.hp)return d0.apply(this,arguments);
  const hp0=t.hp.v,e0=t.esc||0;
  const r=d0.apply(this,arguments);
  try{const perdeu=Math.max(0,hp0-t.hp.v)+Math.max(0,e0-(t.esc||0));(t.arm40||passivas(t).length)&&guardar(t,perdeu)}catch(x){console.warn("armazenar40",x)}
  return r;
 };
 const f0=fimRodada;
 fimRodada=function(){
  try{if(souMestre)todos().forEach(a=>{const g=a.arm40;if(g&&rod()>=g.ate){g.tot>0&&log(a.nome+" não soltou o dano guardado ("+g.tot+") e perde.");delete a.arm40}})}catch(x){}
  return f0.apply(this,arguments);
 };
 if(typeof rolarIniciativa==="function"){const r0=rolarIniciativa;rolarIniciativa=function(){try{todos().forEach(a=>delete a.arm40)}catch(x){}return r0.apply(this,arguments)}}
 itensFolha=(f=>function(a){const o=f.apply(this,arguments);try{const g=a&&a.arm40;if(g&&g.tot>0)o.push({g:"Livre",ico:"💥",nome:"Soltar dano guardado",sub:"+"+g.tot+" no próximo ataque · até a rodada "+g.ate,d:{op:"arm40"},at:`data-arm40="${a.id}"`})}catch(e){}return o})(itensFolha);
 if(typeof ACAO_OPS!=="undefined"&&Array.isArray(ACAO_OPS)&&!ACAO_OPS.includes("arm40"))ACAO_OPS.push("arm40");
 if(typeof classificar==="function")classificar=(f=>function(e,o){return o&&o.op==="arm40"?{cat:"livre"}:f.apply(this,arguments)})(classificar);
 D.addEventListener("click",ev=>{
  const b=ev.target.closest&&ev.target.closest("[data-arm40]");if(!b)return;
  ev.preventDefault();ev.stopImmediatePropagation();
  const a=C(b.dataset.arm40);if(!a)return;try{fecharFolha()}catch(e){}
  if(souMestre){soltar(a)&&commit();render()}else{pedir({op:"arm40",de:a.id});render()}
 },true);
 aplicarAuto=(f=>function(){if(souMestre&&UI.pedidos){let m=0;UI.pedidos.slice().forEach(q=>{if(q.op!=="arm40")return;_fechaPed(q);const a=C(q.de);a&&soltar(a)&&(m=1)});m&&(commit(),render())}return f.apply(this,arguments)})(aplicarAuto);
 // marcador no token: quanto está guardado
 render=(f=>function(){const r=f.apply(this,arguments);try{D.querySelectorAll(".tok[data-c]").forEach(el=>{const a=C(el.dataset.c);let s=el.querySelector(".tk-arm40");const g=a&&a.arm40;if(g&&g.tot>0){if(!s){s=D.createElement("span");s.className="tk-arm40";el.appendChild(s)}s.textContent="💥"+g.tot;s.title="Dano guardado: "+g.tot+" (solta no próximo ataque, até a rodada "+g.ate+")"}else s&&s.remove()})}catch(e){}return r})(render);
 return true;
}
W.__armazenar40api={abrir,guardar,soltar,passivas};
if(!instalar()){const t=setInterval(()=>{if(W.__armazenar40||instalar())clearInterval(t)},300)}
})();
