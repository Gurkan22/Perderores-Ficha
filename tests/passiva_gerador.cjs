// R15e: a mesa entende o texto que a criação de ficha escreve para passivas?
// Roda o gerador (textoPassiva da criação) e o leitor (pasLerTexto da mesa) sobre combinações de opções.
const fs=require("fs");
global.window=global;require("../mods/v20.js");require("../mods/v21.js");
const html=fs.readFileSync("index.html","utf8");
const blob=id=>{const tag=`<script type="text/plain" id="${id}">`;const i=html.indexOf(tag)+tag.length;return html.slice(i,html.indexOf("</script>",i))};
const guia=blob("js-guia"),mesa=blob("js-mesa");
const pega=(src,ini,fimRe)=>{const i=src.indexOf(ini);if(i<0)throw new Error("não achei "+ini);let d=0,j=src.indexOf("{",i);for(;j<src.length;j++){if(src[j]=="{")d++;else if(src[j]=="}"){d--;if(!d)break}}return src.slice(i,j+1)};
const pegaConst=(src,nome)=>{const mm=new RegExp("(?<![\\w$])"+nome+"=").exec(src);const i=mm.index;let j=i+nome.length+1,d=0,q=null;for(;j<src.length;j++){const c=src[j];if(q){if(c=="\\"){j++;continue}if(c==q)q=null;continue}if(c=='"'||c=="'"||c=="`"){q=c;continue}if(c=="["||c=="{"||c=="(")d++;else if(c=="]"||c=="}"||c==")"){d--;if(!d){j++;break}}}return src.slice(i,j)};
// mesa
const EFm=eval(pegaConst(mesa,"EF").slice(3));
global.EF=EFm;global.EF_NOMES=EFm.map(a=>a[1]).sort((a,e)=>e.length-a.length);
global.norm=a=>String(a||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
global.num=(a,e)=>{const o=parseFloat(String(a).replace(",","."));return isNaN(o)?(e||0):o};
global.infoEf=a=>EFm.find(e=>e[1]===a)||EFm.find(e=>e[1]===String(a).split(":")[0]);
const ini=mesa.indexOf("const PAS_EV="),fim=mesa.indexOf("let _PASHAB=");
eval(mesa.slice(ini,fim)+";global.pasLerTexto=pasLerTexto;global.pasResumo=pasResumo;");
// criação de ficha
const G={};
["GATILHOS","RESTR","ALVOS","ATR_P","REC"].forEach(n=>{G[n]=eval("("+pegaConst(guia,n).slice(n.length+1)+")")});
const EFg=EFm.map((e,i)=>({id:i,n:e[1],d:e[3],g:"b"===e[0]?"buff":"debuff"}));
const textoPassiva=new Function("GATILHOS","RESTR","ALVOS","ATR_P","REC","EF","pasDe",pega(guia,"function textoPassiva(")+";return textoPassiva")(G.GATILHOS,G.RESTR,G.ALVOS,G.ATR_P,G.REC,EFg,a=>a.pas);
const id=n=>EFg.find(e=>e.n===n).id;
let falhas=0,n=0;
function caso(nome,pas,espera){n++;const base={gat:"sempre",cond:"",restr:"nenhuma",acMax:5,custoV:0,cdR:2,fx:[],atr:[],alvo:"self",dur:0,rec:"",recV:0,crit:!1,vant:!1,livre:"",flags:{}};const p=Object.assign(base,pas);const txt="Narrativa qualquer. "+textoPassiva({pas:p,narr:""});const r=pasLerTexto(txt,"P"),e=r.l[0]||{};const erros=[];for(const k in espera){const g=JSON.stringify(e[k]),w=JSON.stringify(espera[k]);g!==w&&erros.push(k+": "+g+" ≠ "+w)}r.l.length!==1&&erros.push(r.l.length+" entradas");if(erros.length){falhas++;console.log("FALHOU "+nome+"\n   texto: "+txt+"\n   "+erros.join("\n   ")+"\n   lido: "+JSON.stringify(r.l))}else console.log("ok  "+nome+" → "+pasResumo(e))}
const ev={sempre:"sempre",turno:"turno",atacar:"acertar",hab:"hab",dano:"atingido",curar:"curar",abate:"abate",aliado:"aliadoAge",rodada:"turno"};
for(const g in ev)caso("gatilho "+g,{gat:g,rec:"HP",recV:10},{ev:ev[g],rHP:10});
caso("gatilho outro vira botão",{gat:"outro",cond:"quando a lua estiver cheia",rec:"ENERRGIA",recV:7},{ev:"manual",rEN:7});
caso("condição metade do HP",{gat:"turno",cond:"quando estiver abaixo de metade do HP",rec:"HP",recV:12},{ev:"turno",cond:"meio",rHP:12});
caso("buff em si",{gat:"atacar",fx:[{id:id("Aumento de dano I")}]},{ev:"acertar",gEf:["Aumento de dano I"]});
caso("buff em aliado com duração",{gat:"curar",alvo:"aliado",dur:2,fx:[{id:id("Aumento de precisão I")}]},{ev:"curar",gEf:["Aumento de precisão I"],gAlvo:"aliado",gDur:2});
caso("buff em área",{gat:"rodada",alvo:"area",dur:1,fx:[{id:id("Aumento de defesa I")}]},{ev:"turno",gEf:["Aumento de defesa I"],gAlvo:"aliados",gDur:1});
caso("debuff sempre vira ao acertar",{gat:"sempre",fx:[{id:id("Sangramento I")}]},{ev:"acertar",gEf:["Sangramento I"]});
caso("dois efeitos",{gat:"dano",fx:[{id:id("Vulnerabilidade I")},{id:id("Lentidão I")}]},{ev:"atingido",gEf:["Vulnerabilidade I","Lentidão I"]});
caso("um atributo",{gat:"sempre",atr:["FOR"]},{ev:"sempre",fxF:"forca",fxEm:"dc"});
caso("dois atributos",{gat:"hab",atr:["PDR","INT"]},{ev:"hab",fxF:"poder + inteligencia",fxEm:"dc"});
caso("espírito",{gat:"sempre",atr:["ESP"]},{fxF:"espirito"});
caso("sanidade",{gat:"turno",rec:"SP",recV:4},{rSP:4});
caso("crítico e vantagem",{gat:"sempre",crit:!0,vant:!0},{crit:1,vant:1});
caso("acúmulos",{gat:"atacar",restr:"acum",acMax:4,fx:[{id:id("Queimadura II")}]},{ev:"acertar",stMax:4,stModo:"cheio",ganho:"acertar",gEf:["Queimadura II"]});
caso("acúmulos sempre ganham por turno",{gat:"sempre",restr:"acum",acMax:3,rec:"HP",recV:20},{stMax:3,ganho:"turno",rHP:20});
caso("custo em HP",{gat:"dano",restr:"hp",custoV:8,fx:[{id:id("Aumento de defesa II")}]},{ev:"manual",custo:{r:"hp",v:8},gEf:["Aumento de defesa II"]});
caso("custo em sanidade",{gat:"atacar",restr:"san",custoV:3,rec:"HP",recV:15},{ev:"manual",custo:{r:"sp",v:3},rHP:15});
caso("recarga",{gat:"abate",restr:"cd",cdR:3,rec:"ENERRGIA",recV:12},{ev:"abate",cd:3,rEN:12});
caso("efeito próprio com número",{gat:"atacar",livre:"+5 de dano no golpe"},{ev:"acertar",dano:5});
caso("tudo junto",{gat:"dano",restr:"cd",cdR:2,alvo:"self",fx:[{id:id("Aumento de defesa I")}],atr:["CON"],rec:"HP",recV:9,crit:!0},{ev:"atingido",cd:2,gEf:["Aumento de defesa I"],fxF:"constituicao",rHP:9,crit:1});
// R15i: gerador novo da criação (gatilhos, condições, onde valem, dano, cura, escudo, purificar)
{const GN=eval("("+pegaConst(guia,"GAT_NOVOS").slice(10)+")"),CNDg=eval("("+pegaConst(guia,"CND").slice(4)+")"),ONDEg=eval("("+pegaConst(guia,"ONDE").slice(5)+")");
const G2=G.GATILHOS.slice();GN.forEach(g=>G2.splice(G2.length-1,0,g));
const i0=guia.indexOf("textoPassiva=function(a){"),i1=guia.indexOf("const _lerPas13");
const tp2=new Function("GATILHOS","RESTR","ALVOS","ATR_P","REC","EF","pasDe","CND","ONDE","num","pasNomeAtr","let textoPassiva;"+guia.slice(i0,i1)+";return textoPassiva")(G2,G.RESTR,G.ALVOS,G.ATR_P,G.REC,EFg,a=>a.pas,CNDg,ONDEg,global.num,a=>(G.ATR_P.find(r=>r[0]===a)||[0,a])[1]);
const caso2=(nome,pas,espera)=>{n++;const base={gat:"sempre",cond:"",restr:"nenhuma",acMax:5,custoV:0,cdR:2,fx:[],atr:[],alvo:"self",dur:0,rec:"",recV:0,crit:!1,vant:!1,livre:"",flags:{},cnd:"",onde:[],dmgV:0,dmgA:"alvo",dmgT:!1,curV:0,curA:"self",escV:0,escA:"self",pur:0,purA:"self"};const p=Object.assign(base,pas);const txt="Narrativa. "+tp2({pas:p});const r=pasLerTexto(txt,"P"),e=r.l[0]||{};const erros=[];for(const k in espera){const g=JSON.stringify(e[k]),w=JSON.stringify(espera[k]);g!==w&&erros.push(k+": "+g+" ≠ "+w)}r.l.length!==1&&erros.push(r.l.length+" entradas");if(erros.length){falhas++;console.log("FALHOU "+nome+"\n   texto: "+txt+"\n   "+erros.join("\n   ")+"\n   lido: "+JSON.stringify(r.l))}else console.log("ok  "+nome+" → "+pasResumo(e))};
const ev2={fimturno:"fimturno",inicio:"inicioCombate",critico:"critico",errar:"errar",suprema:"suprema",talento:"talento",aplicaDebuff:"debuffApl",inimigoCai:"inimigoCai",esquiva:"defendeu",escudo:"escudoQuebra",debuff:"debuffRec",curado:"curado",aliadoCai:"aliadoCai"};
for(const g in ev2)caso2("gatilho novo "+g,{gat:g,rec:"HP",recV:10},{ev:ev2[g],rHP:10});
CNDg.filter(c=>c[0]).forEach(c=>caso2("condição "+c[0],{gat:"turno",cnd:c[0],rec:"HP",recV:8},{ev:"turno",cond:c[0],rHP:8}));
caso2("dano no alvo",{gat:"atacar",dmgV:6},{ev:"acertar",dano:6});
caso2("dano verdadeiro em todos",{gat:"critico",dmgV:12,dmgA:"inimigos",dmgT:!0},{ev:"critico",dmg:12,gAlvo:"inimigos",dmgV:1});
caso2("dano no atacante",{gat:"dano",dmgV:5,dmgA:"atacante"},{ev:"atingido",dmg:5,gAlvo:"alvo"} /* em "ao ser atingido", alvo = quem atacou */);
caso2("cura em todos os aliados",{gat:"aliadoCai",curV:10,curA:"aliados"},{ev:"aliadoCai",rHP:10,rAlvo:"aliados"});
caso2("escudo em um aliado",{gat:"curar",escV:9,escA:"aliado"},{ev:"curar",rES:9,rAlvo:"aliado"});
caso2("purificar a si",{gat:"turno",pur:1},{pur:1,purA:""});
caso2("purificar todos",{gat:"inicio",pur:2,purA:"aliados"},{ev:"inicioCombate",pur:2,purA:"aliados"});
caso2("onde valem: arma",{gat:"sempre",atr:["FOR"],onde:["arma"]},{ctx:["arma"]});
caso2("onde valem: hab + suprema + talento",{gat:"atacar",atr:["PDR"],onde:["hab","suprema","talento"]},{ctx:["hab","suprema","talento"]});
caso2("tudo junto novo",{gat:"turno",cnd:"alvoDebuff",dmgV:6,dmgA:"inimigos",pur:1,onde:["hab","suprema"],restr:"cd",cdR:2},{ev:"turno",cond:"alvoDebuff",dmg:6,gAlvo:"inimigos",pur:1,ctx:["hab","suprema"],cd:2});
}
console.log("\n"+(n-falhas)+"/"+n+" ok");process.exit(falhas?1:0);
