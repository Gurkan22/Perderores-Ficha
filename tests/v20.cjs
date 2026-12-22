// Execute com Node 20+ na raiz. Ambiente de lógica sem conta, rede ou navegador.
const assert=require("node:assert/strict");
const fs=require('fs'),vm=require('vm'),read=p=>fs.readFileSync(p,'utf8');
let checks=0;
function check(value,msg){assert.ok(value,msg);checks++}
function load(mode){
let html=read('index.html'),s=html.split('id="js-'+mode+'">')[1].split('</script>')[0]
let noop=()=>{},node=new Proxy(function(){},{get(t,k){if(k==='querySelectorAll'||k==='getElementsByClassName')return ()=>[];if(k==='querySelector'||k==='getElementById')return id=>['#app','app','body','ov','modal','log','aviso'].includes(id)?node:null;if(k==='then')return undefined;return node},apply(){return node}})
let timers=[],ctx={MutationObserver:class{observe(){}},Element:class {},console,document:node,navigator:{},location:{protocol:'file:',search:'',hash:''},URLSearchParams,localStorage:{getItem:()=>null,setItem:noop},sessionStorage:node,addEventListener:noop,setTimeout:(fn,ms)=>timers.push({fn,ms}),clearTimeout:id=>{if(timers[id-1])timers[id-1].off=true},setInterval:noop,clearInterval:noop,requestAnimationFrame:noop,crypto,structuredClone,innerWidth:1300,innerHeight:850,orbMesa:mode==='mesa'}
 ctx.TextEncoder=TextEncoder;ctx.fetch=async()=>({ok:false,json:async()=>({})});
 ctx.window=ctx;vm.createContext(ctx);
 function run(code){return vm.runInContext(code,ctx,{displayErrors:false})}
 for(const k of ['v20','v21','rules','boss','v11','domain'])run(read('mods/'+k+'.js'));
 run(html.split('<script>')[1].split('</script>')[0]);run(s);
 if(mode==='mesa'){
  run('mostrarFx=()=>{};render=()=>{todos()};MODO="local";souMestre=true;M=clone(DEMO);P={};');
  for(const file of ['combate_r11','r18','r19'])run(read('tests/'+file+'.py').split('ev("""')[1].split('"""')[0])
 }else{
  run("S.F={vals:{HP:80,SP:30,ENERRGIA:30},opcoes:{},tipos:{}};S.calc={vals:S.F.vals};S.bank=FichaAcro.talentos(S.F);render=()=>{};lerTudo=()=>{}")
 }
 return code=>run('(()=>{'+code+'})()')
}
async function test(){
 const g=load('guia'),m=load('mesa');
 const templates=g(`return V20.models.map(model=>{
  const h={nome:model.nome,tipo:"Passiva",fx:[],narr:model.narr,pas:Object.assign(novaPas(),model.pas)},p=h.pas;
  p.fx=(p.fxN||[]).map(n=>({id:EF.findIndex(e=>e.n===n),q:1}));if(p.rec)p.recV=recurso10(p.rec);
  const t=textoPassiva(h),v=guiaPas.ler(t,h.nome);
  return {t,v,errors:avaliarPassiva(h).E,name:h.nome}
 })`);
 check(templates.length===21,"modelos");
 for(const {t,v,errors,name} of templates){
  check(v.l.length===1&&!v.nao.length&&!errors.length,name);
  const text=JSON.stringify(t);
  check(m('return pasLerTexto('+text+',"P").l[0].ev')===v.l[0].ev,"gatilho "+name)
 }
 check(g("return V20.rank('quero ficar mais forte quando recebo dano')[0].pas.gat")==="dano","busca reativa");
 check(g("return V20.rank('quando meu escudo quebrar recuperar energia')[0].pas.gat")==="escudo","quebra");
 check(g(`return telaPassiva({i:0,nome:'',tipo:'Passiva',narr:'Ao receber dano, ganha 5 de escudo.',fx:[]}).includes('data-draft20')`),"importar frase");
 check(g(`const h={i:0,tipo:'Passiva',nome:'Aço',narr:'',fx:[],pas:{...novaPas(),gat:'dano',escV:5,wz:PW.length-1}};return telaPassiva(h).includes("data-ajuste20")`),"ajustar");
 check(m("start18();x.percep='+7';x.habs[1]={tipo:'Passiva',nome:'P',desc:'Ao acertar ataques ganha escudo equivalente a percepção'};hit();return x.esc===7"),"percepção");
 check(m("start18();x.hp.v=20;x.dest=7;x.habs[1]={tipo:'Passiva',nome:'P',desc:'A cada início de turno se cura no valor de destreza (4 (bônus PvP: 1 PC))'};inicioDaVez(x);return x.hp.v===27"),"atributo");
 check(m("start18();x.habs[1]={tipo:'Passiva',nome:'P',desc:'A cada 10 pontos de escudo perdido, converte 5 em energia.'};x.esc=35;x.en.v=3;inj(7);let a=x.en.v;inj(18);return a===3&&x.en.v===13&&x.abs20===5&&x.esc===10"),"absorção");
 check(m("pasIniCombate();return x.abs20===0"),"novo combate");
 check(m(`start18();x.habs[1]={tipo:"Passiva",nome:"Carga",desc:"A cada dois ataques básicos, causa 8 de dano no alvo."};let cast=()=>executarAtaque({de:x.id,alvo:y.id,arma:true,acao:'basico',ok:true,dano:'10'});M.livre=false;cast();let first=loss();proximoTurno();proximoTurno();proximoTurno();cast();return first===10&&loss()===28&&pasTodas(x)[0].st===0`),"carga e consumo");
 check(m(`start18();x.habs[1]={tipo:"Passiva",nome:"P",desc:"Ao bloquear: causa 4 de dano no atacante."};hit({de:y.id,alvo:x.id,dano:'8',bloq:true});return loss()===4`),"retaliação");
 check(m(`start18('magoimperial');x.habs[1]={tipo:'Passiva',nome:'Subjugamento Imperial',desc:'conjura a habilidade como turno extra'};spell();spell();return !!temX(x,'Subjugamento Imperial')&&!pasAutoSync(x).length&&!x.pasNao.length`),"R19b");
 check(m("let f=pet18();proximoTurno();return loss()===10&&atual()===f&&!restaAlgo(f)"),"R19a");
 check(g(`return !diagnosticarPassivaIA({passiva:{nome:"Loop",gatilho:"curado",alvo:"self",restricao:"nenhuma",efeitos:[],cura:5}}).aplicavel`),"ciclo");
 check(g(`return validarPlano20("dominio",{itens:[{n:"Cura 1",q:1}],efeito:"Cura"}).sel["Cura 1"]===1`),"domínio");
 for(const items of [[{n:'Cura 1'},{n:'Cura 2'}],[{n:'Cura 1',q:7}],[{n:'Inexistente'}],[{n:'Dano 5'},{n:'Escudo 5'}]]){
  check(g('try{validarPlano20("dominio",{efeito:"x",itens:'+JSON.stringify(items)+'});return false}catch{return true}'),"recusar proposta")
 }
 const variants=g(`return [...S19.editor().matchAll(/<p><b>([^<>]+)<\\/b> · ([^<]+)<br>([^<]+)<\\/p>/g)].map(m=>[S19.criterion(m[2]).k,S19.read(m[3])])`);
 check(variants.length===6,"supremas");
 for(const [k,r] of variants)check(k!=="manual"&&!r.bad.length&&r.list.length,"leitura "+k);
 for(const scope of g("return Object.keys(ESC)")){
  const ok=await g(`return (async()=>{S.ia.escopo='${scope}';cur().texto='Quero proteger o grupo';let calls=0;IA=async msgs=>{calls++;return {text:JSON.stringify(calls===1?{resposta:'OK',identidade:{nome:'Original'}}:{identidade:{nome:'Trocado'},passiva:{nome:'Casca',gatilho:'dano',restricao:'nenhuma',alvo:'self',escudo:5,efeitos:[],narr:'A pele cria placas de metal sobre o corpo.'}})}};await pedirIA();const needs=ESC[escAtual()].k.includes("passiva");return !S.ia.erro&&calls===(needs?2:1)&&cur().resp?.identidade.nome==='Original'&&(!needs||cur().resp?.passiva?.nome==='Casca')})()`);
  check(ok,"escopo "+scope)
 }
 console.log(checks+" verificações da V20 concluídas.")
}
test().catch(e=>{console.error(e.message,e.stack?.slice(-480));process.exitCode=1})
