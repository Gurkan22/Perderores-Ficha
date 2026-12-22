// Execute com Node 20+ na raiz. Ambiente de lógica sem conta, rede ou navegador.
const assert=require("node:assert/strict");
const fs=require('fs'),vm=require('vm'),read=p=>fs.readFileSync(p,'utf8');
let checks=0;
function check(value,msg){assert.ok(value,msg);checks++}
function load(mode,sim=false){
let html=read('index.html'),s=html.split('id="js-'+mode+'">')[1].split('</script>')[0]
let noop=()=>{},node=new Proxy(function(){},{get(t,k){if(k==='querySelectorAll'||k==='getElementsByClassName')return ()=>[];if(k==='querySelector'||k==='getElementById')return id=>['#app','app','body','ov','modal','log','aviso'].includes(id)?node:null;if(k==='then')return undefined;return node},apply(){return node}})
let timers=[],ctx={MutationObserver:class{observe(){}},Element:class {},console,document:node,navigator:{},location:{protocol:'file:',search:'',hash:''},URLSearchParams,localStorage:{getItem:()=>null,setItem:noop},sessionStorage:node,addEventListener:noop,setTimeout:(fn,ms)=>timers.push({fn,ms}),clearTimeout:id=>{if(timers[id-1])timers[id-1].off=true},setInterval:noop,clearInterval:noop,requestAnimationFrame:noop,crypto,structuredClone,innerWidth:1300,innerHeight:850,orbMesa:mode==='mesa'}
 ctx.TextEncoder=TextEncoder;ctx.fetch=async()=>({ok:false,json:async()=>({})});
 ctx.simulador21=sim;ctx.window=ctx;vm.createContext(ctx);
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
const m=load("mesa"),g=load("guia"),lab=load("mesa",true)
const setup=(s,body)=>m('start18();x.en.v=1;x.habs='+JSON.stringify([s].flat().map((desc,i)=>({desc,tipo:"Passiva",nome:"P"+i})))+';'+body)
const parse=s=>m('return pasLerTexto('+JSON.stringify(s)+',"P")')
for(let s of ['Ao receber dano, recupera 5 de energia.','Sempre que for atingido e sofrer dano, regenere 5 EN.','Sofrer dano restaura 5 pontos de energia.','Receber dano concede +5 de energia.','Quando sofre dano, ganha 5 de energia.']){
 check(parse(s).l[0]?.ev==='dano21',s)
 check(setup(s,'x.esc=10;inj(10);if(x.en.v!==1)return false;inj(5);return x.en.v===6'),s)
}
const combined='Ao acertar um crítico contra um inimigo com sangramento e sem escudo, recupera 10 de energia e ganha 5 de escudo, uma vez por rodada.'
check(setup(combined,'hit({crit:true});if(x.en.v!==1)return false;y.ef=[{g:"d",nome:"Sangramento I",dur:2}];hit({crit:true});x.esc=0;hit({crit:true});if(x.en.v!==11)return false;M.rodada++;hit({crit:true});return x.en.v===21&&x.esc===5'),"crítico composto")
check(setup('Ao acertar um ataque com escudo ou com vida cheia, ganha 3 de escudo.','hit();x.hp.v=50;hit();return x.esc===6'),"OU")
check(setup('Ao acertar um ataque exceto com escudo, ganha 3 de escudo.','hit();hit();return x.esc===3'),"negação")
for(let s of ['Ao sofrer dano, não ganha 3 de escudo.','Ao atacar, ganha 3 de escudo se houver lua.','Narrativo: ganha 5 de escudo','Ao atacar com escudo e sem escudo, ganha 1 de escudo','Ao atacar, ganha 15% de escudo','Nível 4: ganha 9 de escudo','Ao atacar, ganha 1 de escudo e voa.'])check(parse(s).nao.length>0,s)
check(setup('A cada 3 ataques, ganha 4 de escudo.','hit();hit({ok:false});if(x.esc)return false;hit();return x.esc===4'),"tentativas")
check(setup('A cada dois críticos consecutivos, ganha 3 de escudo.','hit({crit:true});hit();hit({crit:true});if(x.esc)return false;hit({crit:true});return x.esc===3'),"consecutivos")
check(setup('A cada 20 pontos de energia consumidos, ganha 5 de escudo.','x.habs.unshift({});x.en.v=30;spell({custo:8});if(x.esc)return false;spell({custo:12});return x.esc===5'),"pagamento")
check(setup('A cada 10 pontos de dano recebido, recupera 2 de energia.','inj(7);inj(18);if(x.en.v!==5)return false;inj(5);return x.en.v===7'),"resto")
check(setup('No início do turno sem ter sofrido dano no turno anterior, ganha 3 de escudo.','inicioDaVez(x);inj(1);inicioDaVez(x);if(x.esc)return false;inicioDaVez(x);return x.esc===3'),"turno")
check(setup('Ao atacar, ganha 1 de escudo, uma vez por combate.','hit();hit();if(x.esc!==1)return false;pasIniCombate();hit();return x.esc===2'),"combate")
check(setup('Ao atacar, ganha 1 de escudo, uma vez por turno.','hit();hit();if(x.esc!==1)return false;inicioDaVez(x);hit();return x.esc===2'),"vez")
check(setup('Para cada inimigo diferente atingido, ganha 2 de escudo.','hit();hit();z.lado="i";hit({alvo:z.id});return x.esc===4'),"distintos")
check(setup('A cada 2 acertos no mesmo alvo, ganha 3 de escudo.','hit();z.lado="i";hit({alvo:z.id});if(x.esc)return false;hit();return x.esc===3'),"alvos")
check(setup(['Ao receber dano, ganha 5 de escudo.','Ao ganhar escudo, recupera 3 de energia.','Ao recuperar energia, ganha 2 de dano no próximo ataque.','Ao recuperar energia, ganha 1 de escudo.'],'inj(5);if(x.esc!==6||x.en.v!==4||pasDano(x)!==2)return false;hit();return pasDano(x)===0&&loss()===12'),"cadeia e consumo")
check(setup('Ao causar dano, ganha 1 de escudo.','hit();hit({ok:false});return x.esc===1'),"causar")
check(setup('Ao atacar, concede 4 de escudo em todos os aliados.','hit();return x.esc===4&&z.esc===4&&!y.esc'),"grupo")
check(setup('Ao acertar um ataque, aplica Sangramento I no alvo por 2 rodadas.','hit();return y.ef.some(e=>e.nome==="Sangramento"&&e.dur===2)'),"DoT")
const progress="Mesa personalizada | N0: Ao atacar, ganha 2+1xN de escudo | N2+: Ao esquivar, recupera 3 de energia | N5: Ao atacar, ganha 12 de escudo"
for(const n of [0,1,2,3,4,5,1,0]){
 check(setup(progress,`x.habs[0].H=${n};hit();if(x.esc!==2)return false;x.esc=0;x.autoriza21=true;hit();pasEv(x,"desviar",y);return x.esc===${n===5?12:2+n}&&x.en.v===${n>=2&&n<5?4:1}`),"progressão "+n)
 check(g('return guiaPas.ler('+JSON.stringify(progress)+',"A",'+n+').l[0].rES')===(n===5?12:2+n),'guia '+n)
}
check(setup(progress,'x.autoriza21=true;x.habs[0].H=5;hit();x.habs[0].H=0;hit();pasEv(x,"desviar",y);return x.esc===14&&x.en.v===1'),"redistribuição")
const snap=setup('A cada 3 ataques, ganha 4 de escudo.','hit();hit();return JSON.stringify(M)')
const peer=load('mesa')
check(peer('M=JSON.parse('+JSON.stringify(snap)+');souMestre=false;pasEv(M.c[0],"ataque21",M.c[1]);return !M.c[0].esc'),"cliente sem autoridade")
check(peer('souMestre=true;pasEv(M.c[0],"ataque21",M.c[1]);return M.c[0].esc===4'),"reconexão")
check(lab('return ensaio21("Ao sofrer dano, ganha 5 de escudo.",0,"dano21").includes("HP 50 · EN 20 · SP 20 · escudo 5")'),"simulador")
check(g('return telaPassiva({nome:"T",tipo:"Passiva",i:1,fx:[]}).includes("v21txt")'),"oficina")
for(const ev of g('return Object.keys(V21.events)')){
 check(lab('return ensaio21("Ao atacar, ganha 5 de escudo.",0,"'+ev+'",1).includes("Depois")'),"simular "+ev)
}
for(let H=0;H<=5;H++){
 for(const tipo of ["Dano","Passiva"]){
  const cost=m(`let f={_slots:[{i:1,tipo:"${tipo}",nome:"T",H:${H},D:20,QA:1,mudou:true}]};orb.savedCombat(f);return f.CUSTO1`)
  check(cost===(tipo==="Passiva"?0:+(33/(1+H*.2)).toFixed(2)),tipo+" nível "+H)
 }
}
check(m('let f={H1N:5,CUSTO1:16.5,_slots:[{i:1,tipo:"Dano",nome:"T",H:0,D:20,QA:1,mudou:true}]};orb.savedCombat(f);return f.H1N===0&&f.CUSTO1===33'),"recalcular ativa ao redistribuir")
check(setup('Recebe um aumento na sua defesa igual 2xsua constituicao','x.constituicao=3;inj(10);return x.hp.v===96'),"defesa")
check(setup('Sempre que cura ou escudo forem fornecidos, é limpado um debuff do alvo.','z.ef=[{g:"d",nome:"Lentidão I",dur:2}];executarCura0({de:x.id,tipo:"hp",alvos:[z.id],val:"5",acao:"basico"});return !z.ef.length&&z.hp.v===25'),"purificação")
check(setup('Sempre que curar um aliado ele recebe um buff de aumento de dano I','executarCura0({de:x.id,tipo:"hp",alvos:[z.id],val:"5",acao:"basico"});return z.ef.some(e=>e.nome==="Aumento de dano I")'),"buff de cura")
check(setup('Sempre que acertar um inimigo 2 vezes a luz se prende a ele o deixando pesado e causando aplica exaustão II','hit();if(y.ef.length)return false;hit();return y.ef.some(e=>e.nome==="Exaustão II")'),"segundo acerto")
check(setup('Cura o usuario com base em metade do dano infligido. (arredondado pra cima)','x.hp.v=50;hit({dano:"9"});return x.hp.v===55'),"autocura")
check(setup('Reduz o custo de todas as habilidades em -5 de energia.','pasIniCombate();return custoHab(x,{custo:12})===7'),"leveza")
check(setup("Ao sofrer dano, ganha 4 de escudo.",'hit({de:y.id,alvo:x.id,ok:false});return x.esc===0'),"esquiva sem dano")
check(setup("Ao receber um ataque, ganha 4 de escudo.",'hit({de:y.id,alvo:x.id,ok:false});return x.esc===4'),"esquiva conta como tentativa")
check(setup("Ao atacar, ganha 2 de escudo. Ao ganhar escudo, recupera 2 de energia.",'hit();return x.esc===2&&x.en.v===3'),"múltiplas frases")
check(m('const f=pet18();x.habs=[{nome:"Pet",tipo:"Passiva",desc:"No início do turno do familiar, ganha 2 de escudo."}];inicioDaVez(f);return x.esc===2'),"turno do familiar")
check(g('let h={i:1,tipo:"Passiva",nome:"R",H:2,fx:[],narr:"Um sinal.",pas:{regra21:'+JSON.stringify(progress)+'}};let t=textoDesc(h);return t.includes("N5:")&&h.pas.txt.includes("N0:")&&guiaPas.ler(t,"R",h.H).l.length===2'),"persistência de patamares")
console.log(checks+" verificações V21")
// Coorte anotada de desenvolvimento. V20 usa o caminho clássico preservado.
const cohort=JSON.parse(read("tests/casos-v21.json"))
for(const old of [true,false]){
 const misses=[]
 for(const [id,text,ev,fields] of cohort){
  const r=m('return pasLerTexto('+JSON.stringify(text)+',"T",0,'+old+')'),p=r.l[0]||{}
  const same=ev===p.ev&&Object.entries(fields).every(([k,v])=>JSON.stringify(k.split('.').reduce((obj,s)=>obj?.[s],p))===JSON.stringify(v))
  const grouped=id===109&&p.ev==="abs21"&&p.v21.step===10&&p.rEN===5
  if(r.l.length!==1||r.nao.length||!(grouped||same))misses.push(id)
 }
 console.log(old?'Clássico':'V21',cohort.length-misses.length,'de',cohort.length,'· divergências',misses.join(', '))
 if(!old)assert.deepEqual(misses,[115])
}
const v11=g(`S.F={vals:{Pontos_Extras_Habilidade:"5",Pontos_Habilidade_Disponiveis:"5",H1N:"0",DESC1:"",CUSTO1:"0"},tipos:{},opcoes:{},scripts:{},co:["Pontos_Habilidade_Disponiveis","CUSTO1"],docJS:[]}
for(const k in S.F.vals)S.F.tipos[k]="tx"
S.slots=[{i:1,nome:"T",tipo:"Passiva",fx:[],H:0,mudou:true,descMudou:true,pas:{regra21:${JSON.stringify(progress)}}}]
return [0,1,2,3,4,5,1,0].map(n=>{S.slots[0].H=n;recalcular()
 const r=guiaPas.ler(calc("DESC1"),"Teste",calc("H1N"))
 return [Number(calc("Pontos_Habilidade_Disponiveis")),r.l[0]?.rES,r.nao.length]
})`)
assert.equal(JSON.stringify(v11),JSON.stringify([[5,2,0],[4,3,0],[3,4,0],[2,5,0],[1,6,0],[0,12,0],[4,3,0],[5,2,0]]))
assert.equal(parse("Ao sofrer dano, ganha 4 de escudo ( PVP: 1 PC | valor 4 ), uma vez por turno.").l[0]?.limT,1)
console.log("Saldo, anotações de PvP e reversão OK")
