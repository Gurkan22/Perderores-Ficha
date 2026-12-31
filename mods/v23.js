/* Perdedores V23 · passivas: acúmulos (por acúmulo, patamar, disparo, gastar), 24 gatilhos,
   46 condições, 30 efeitos e 9 limitadores. Dossiê aprovado em 24/12/2026.
   O leitor só entra quando o texto usa uma peça nova; passivas antigas seguem pelo leitor de sempre. */
(function(){
"use strict";
if(window.V23)return;
const W=window;
const N=s=>String(s??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[−–—]/g,"-").replace(/\s+/g," ").trim();
const num=x=>{const n=Number(String(x??"").replace(",","."));return Number.isFinite(n)?n:0};

/* ============================ VOCABULÁRIO ============================ */
// [chave, rótulo canônico, peso, grupo, explicação]
const GAT=[
 ["hpMeio23","Ao ficar com metade do HP ou menos",2,"Na defesa","Liga quando a vida cruza a metade para baixo, não a cada golpe."],
 ["hpQuarto23","Ao ficar com 1/4 do HP ou menos",2,"Na defesa","Liga quando a vida cruza 1/4 para baixo. Raro: aguenta um efeito forte."],
 ["acGanha23","Ao ganhar um acúmulo",1,"Acúmulos","Liga a cada acúmulo que a passiva ganha."],
 ["acTeto23","Ao atingir o teto de acúmulos",1,"Acúmulos","Liga quando os acúmulos chegam ao teto."],
 ["acPerde23","Ao perder ou gastar acúmulos",1,"Acúmulos","Liga quando os acúmulos caem, zeram ou são gastos."],
 ["primeira23","Na sua primeira ação de cada rodada",1,"Ritmo da luta","Liga uma vez por rodada, no começo da sua primeira ação."],
 ["mesmoAlvo23","Ao acertar o mesmo alvo duas vezes seguidas",1,"No ataque","Liga no segundo acerto seguido no mesmo inimigo."],
 ["outroAlvo23","Ao acertar um alvo diferente do último",1,"No ataque","Recompensa quem espalha os golpes."],
 ["buffRec23","Ao receber um buff de um aliado",1,"Com a equipe","Liga quando um aliado coloca um buff em você."],
 ["limpou23","Ao remover um debuff",1,"Com a equipe","Liga quando você limpa um debuff de si ou de um aliado."],
 ["dotApl23","Ao aplicar um DoT",1,"No ataque","Sangramento, queimadura ou envenenamento."],
 ["dotDano23","Quando um DoT seu causa dano",0,"No ataque","Muito frequente: nasce com 1x por rodada."],
 ["aliadoErrado23","Quando um inimigo erra um ataque contra um aliado",1,"Com a equipe","Reação para tanques e suportes."],
 ["aliadoAtingido23","Quando um aliado é atingido",1,"Com a equipe","Muito frequente: nasce com 1x por rodada."],
 ["aliadoSup23","Quando um aliado usa a suprema",2,"Com a equipe","Raro: aguenta um efeito forte."],
 ["repete23","Ao usar a mesma habilidade duas vezes seguidas",1,"No ataque","Recompensa quem insiste numa habilidade."],
 ["linha23","Ao trocar de linha",1,"Ritmo da luta","Vanguarda ↔ retaguarda."],
 ["momento23","Ao gastar um ponto de momento",2,"Ritmo da luta","Liga quando você gasta momento."],
 ["enNeg23","Ao ficar com energia negativa",1,"Na defesa","Liga quando a energia passa de 0 para baixo."],
 ["spSofre23","Ao sofrer dano de sanidade",1,"Na defesa","Liga quando você perde sanidade por dano."],
 ["spCausa23","Ao causar dano de sanidade",1,"No ataque","Liga quando você tira sanidade de um inimigo."],
 ["sobrecura23","Ao ser curado acima da vida máxima",1,"Na defesa","Liga quando a cura passa do máximo. O excedente vai para o efeito."],
 ["escAliado23","Quando o escudo de um aliado quebra",1,"Com a equipe","Liga quando o escudo de um aliado chega a 0."],
 ["invoca23","Ao invocar",1,"Com a equipe","Liga quando uma invocação sua entra em campo."],
 ["invCai23","Quando uma invocação sua cai",1,"Com a equipe","Liga quando uma invocação sua é derrotada."]
];
// [chave, rótulo (minúsculo), peso, grupo]
const CND=[
 ["acN:3","com 3 ou mais acúmulos",1,"Acúmulos"],["acN:5","com 5 ou mais acúmulos",1,"Acúmulos"],
 ["acTeto","com os acúmulos no teto",1,"Acúmulos"],["acZero","sem nenhum acúmulo",1,"Acúmulos"],
 ["alvoAcN:3","contra alvo com 3 ou mais acúmulos seus",1,"Acúmulos"],
 ["vinganca","contra o último inimigo que te atacou",1,"Memória"],["atacouAliado","contra quem atacou um aliado nesta rodada",1,"Memória"],
 ["foco","contra o mesmo alvo do seu turno anterior",1,"Memória"],["trocaAlvo","contra um alvo diferente do anterior",1,"Memória"],
 ["alvoNovo","contra um alvo que ainda não foi atingido neste combate",2,"Memória"],["meFeriu","contra um inimigo que já te causou dano neste combate",0,"Memória"],
 ["primeiraAcao","na sua primeira ação da rodada",1,"Ritmo"],["rodadas12","nas duas primeiras rodadas",1,"Ritmo"],
 ["posSuprema","até 2 rodadas depois de usar a suprema",2,"Ritmo"],["posCrit","até o fim do turno depois de um crítico",2,"Ritmo"],
 ["agiuPrimeiro","se agiu antes de todos os inimigos nesta rodada",1,"Ritmo"],["semArmaTurno","se ainda não usou a arma neste turno",1,"Ritmo"],
 ["habTurnoAnt","se usou uma habilidade no turno anterior",1,"Ritmo"],["rodada5","a partir da quinta rodada",2,"Ritmo"],
 ["enNeg","com energia negativa",2,"Recursos"],["esc10","com 10 ou mais de escudo",1,"Recursos"],["momCheio","com o momento cheio",1,"Recursos"],
 ["semMom","sem nenhum ponto de momento",1,"Recursos"],["perdeu20","tendo perdido 20 ou mais de HP neste combate",1,"Recursos"],["gastouEn","tendo gasto energia neste turno",0,"Recursos"],
 ["alvoDot","contra alvo com qualquer DoT",1,"Alvo"],["alvo2deb","contra alvo com 2 ou mais debuffs",2,"Alvo"],["alvoCtrl","contra alvo atordoado, imobilizado ou congelado",2,"Alvo"],
 ["alvoFriagem","contra alvo com Friagem",1,"Alvo"],["alvoInv","contra invocações",1,"Alvo"],["alvoGrande","contra alvo com mais vida máxima que você",1,"Alvo"],
 ["alvoMenosHp","contra alvo com menos HP atual que você",1,"Alvo"],["alvoJaAgiu","contra alvo que já agiu nesta rodada",1,"Alvo"],["alvoNaoAgiu","contra alvo que ainda não agiu nesta rodada",1,"Alvo"],
 ["dupla","contra alvo atingido por um aliado nesta rodada",1,"Alvo"],["alvoIsolado","contra alvo sozinho na linha dele",2,"Alvo"],["alvoProvoca","contra alvo que está te provocando",1,"Alvo"],
 ["linhaAliado","com um aliado na mesma linha",0,"Equipe"],["sozinhoLinha","sozinho na sua linha",2,"Equipe"],
 ["vinculoPe","enquanto o aliado escolhido estiver de pé",1,"Equipe"],["vinculoCaido","enquanto o aliado escolhido estiver caído",2,"Equipe"],
 ["temInv","com uma invocação sua em campo",1,"Equipe"],["aliados2buff","com 2 ou mais aliados com buff",1,"Equipe"],
 ["maisAliados","com mais aliados que inimigos de pé",1,"Equipe"],["dominioAliado","dentro do domínio de um aliado",2,"Equipe"],
 ["provocando","enquanto estiver provocando",1,"Estado"],["marcado","enquanto estiver marcado ou com Jurado de morte",2,"Estado"]
];
// Limitadores da criação: [chave, rótulo, peso]
const LIM=[["c1","1x por combate",2],["r1","1x por rodada",1],["alvo1","1x por alvo em cada combate",1],["en","Custa energia ao disparar",1],
 ["defL","Defeito leve (−2 em algo)",1],["defP","Defeito pesado (−4 em algo)",2],["canal","Canalizar (gasta a ação principal)",2],["res","Só com reserva de energia",1],["mestre","Aprovação do mestre (narrativa)",0]];
// Efeitos novos: [chave, frase canônica com {v}, regex, custo, valor padrão, rótulo curto]
const FX=[
 ["conv1","a cura acima da vida máxima vira dano no inimigo mais próximo, até {v}",/^a cura acima da vida maxima vira dano no inimigo mais proximo,? ate (\d+)$/,1,6,"Excedente de cura vira dano"],
 ["conv2","a cura acima da vida máxima vira dano de sanidade no inimigo mais próximo, até {v}",/^a cura acima da vida maxima vira dano de sanidade no inimigo mais proximo,? ate (\d+)$/,1,6,"Excedente vira dano de sanidade"],
 ["conv3","a cura acima da vida máxima vira escudo, até {v}",/^(?:a cura acima da vida maxima|o excedente) vira escudo,? ate (\d+)$/,1,10,"Excedente de cura vira escudo"],
 ["bloq","o dano bloqueado vira cura, até {v} por golpe",/^o dano bloqueado vira cura,? ate (\d+) por golpe$/,1,5,"Dano bloqueado vira cura"],
 ["escAtk","o escudo perdido vira dano no atacante, até {v} por golpe",/^o escudo perdido vira dano no atacante,? ate (\d+) por golpe$/,1,5,"Escudo perdido vira dano"],
 ["roubo","rouba {v} de vida",/^rouba (\d+) de vida$/,1,3,"Roubo de vida"],
 ["spEn","o dano de sanidade sofrido vira energia, até {v} por golpe",/^o dano de sanidade sofrido vira energia,? ate (\d+) por golpe$/,1,4,"Sanidade perdida vira energia"],
 ["contra","contra-ataca com um ataque básico de até {v} de dano",/^contra-?ataca com um ataque basico de ate (\d+) de dano$/,2,10,"Contra-ataque"],
 ["divide","divide com você o dano que o aliado escolhido recebe, até {v} por golpe",/^divide com voce o dano que o aliado escolhido recebe,? ate (\d+) por golpe$/,2,8,"Divide o dano do aliado"],
 ["barreira","o próximo golpe recebido perde {v} de dano",/^o proximo golpe recebido perde (\d+) de dano$/,1,8,"Barreira de um uso"],
 ["carga","o próximo ataque causa +{v}",/^o proximo ataque causa \+?(\d+)(?: de dano)?$/,1,6,"Carga no próximo ataque"],
 ["ricochete","causa {v} de dano em outro inimigo",/^causa (\d+) de dano em outro inimigo$/,1,5,"Ricochete"],
 ["duplo","o próximo ataque básico atinge também um segundo inimigo",/^o proximo ataque basico atinge tambem um segundo inimigo$/,2,0,"Golpe duplo"],
 ["spDano","causa {v} de dano de sanidade no alvo",/^causa (\d+) de dano de sanidade no alvo$/,1,4,"Dano de sanidade"],
 ["caAlvo","reduz a CA do alvo em 1 (até −{v})",/^reduz a ca do alvo em 1 \(ate -?(\d+)\)$/,1,5,"−1 de CA por acerto"],
 ["marca","marca o alvo: os aliados causam +{v} de dano nele por 1 rodada",/^marca o alvo: os aliados causam \+?(\d+) de dano nele por 1 rodada$/,2,4,"Marca o alvo"],
 ["rouba","rouba um buff do alvo",/^rouba um buff do alvo$/,2,0,"Rouba um buff"],
 ["prolonga","prolonga os debuffs do alvo em 1 rodada",/^prolonga os debuffs do alvo em 1 rodada$/,1,0,"Prolonga debuffs"],
 ["detona","detona os DoTs do alvo",/^detona os dots do alvo$/,2,0,"Detona os DoTs"],
 ["escFerido","concede {v} de escudo ao aliado mais ferido",/^concede (\d+) de escudo ao aliado mais ferido$/,1,6,"Escudo no aliado mais ferido"],
 ["buffMais","os buffs que você aplica duram +1 rodada",/^os buffs que voce aplica duram \+?1 rodada$/,2,0,"Buffs duram +1 rodada"],
 ["puxa","puxa para si 1 debuff de um aliado",/^puxa para si 1 debuff de um aliado$/,1,0,"Puxa um debuff"],
 ["curaFerido","cura {v} de HP do aliado com menos HP",/^cura (\d+) de hp do aliado com menos hp$/,1,5,"Cura o aliado mais ferido"],
 ["proxAliado","o próximo aliado a agir ganha +{v} de dano",/^o proximo aliado a agir ganha \+?(\d+) de dano$/,1,5,"Próximo aliado +dano"],
 ["reembolso","recupera até {v} da energia da habilidade usada",/^recupera ate (\d+) da energia da habilidade usada$/,1,4,"Reembolso de energia"],
 ["descHab","a próxima habilidade custa {v} a menos",/^a proxima habilidade custa (\d+) a menos$/,1,4,"Próxima habilidade mais barata"],
 ["cdTal","reduz em 1 rodada a recarga de um talento",/^reduz em 1 rodada a recarga de um talento$/,1,0,"−1 na recarga de um talento"],
 ["momento","ganha 1 ponto de momento",/^ganha 1 ponto de momento$/,3,0,"Ganha momento (regra 13)"],
 ["tiraDot","remove 1 acúmulo de DoT de si",/^remove 1 acumulo de dot de si$/,1,0,"Tira 1 acúmulo de DoT"],
 ["troca","converte até {v} de sanidade em energia",/^converte ate (\d+) de sanidade em energia$/,1,5,"Troca sanidade por energia"],
 // V40: guarda parte do dano recebido por algumas rodadas; o jogador solta no próximo ataque quando quiser (fração com teto: exceção às regras 3 e 11)
 ["armazena","guarda metade do dano recebido, até {v} por golpe e {t} no total, por 2 rodadas, para soltar no próximo ataque",/^guarda (metade|um terco|um quarto) do dano recebido,? ate (\d+) por golpe e (\d+) no total,? por (\d+) rodadas?,? para soltar no proximo ataque$/,2,10,"Guarda dano para soltar",m=>({v:num(m[2]),fr:{metade:.5,"um terco":1/3,"um quarto":.25}[m[1]],tot:num(m[3]),n:Math.max(1,num(m[4]))})]
];
const FXK=Object.fromEntries(FX.map(f=>[f[0],f]));
const fxTxt=(k,v,f)=>{const d=FXK[k];if(!d)return "";return typeof d[1]==="function"?d[1](Object.assign({v},f||{})):d[1].replace("{v}",v).replace("{t}",3*num(v))};
// Bônus por acúmulo (A1)
const BON=[["dano","+{v} de dano",/^\+?(\d+) de dano$/],["red","-{v} no dano recebido",/^-(\d+) (?:no|de) dano recebido$/],["acerto","+{v} de acerto",/^\+?(\d+) de acerto$/],["esquiva","+{v} de esquiva",/^\+?(\d+) de esquiva$/],
 ["cura","+{v} em curas e escudos",/^\+?(\d+) em curas e escudos$/],["escGanho","ganha {v} de escudo ao ganhar o acúmulo",/^ganha (\d+) de escudo ao ganhar o acumulo$/],["sp","+{v} de dano de sanidade",/^\+?(\d+) de dano de sanidade$/],
 ["custo","-{v} no custo da próxima habilidade",/^-(\d+) no custo da proxima habilidade$/],["ca","-{v} de CA no alvo",/^-(\d+) de ca no alvo$/],["dmgAlvo","+{v} de dano recebido pelo alvo",/^\+?(\d+) de dano recebido pelo alvo$/]];
const BONL={dano:"Dano",red:"Redução de dano recebido",acerto:"Acerto",esquiva:"Esquiva",cura:"Curas e escudos",escGanho:"Escudo ao ganhar",sp:"Dano de sanidade",custo:"Custo da próxima habilidade",ca:"CA do alvo (acúmulos no alvo)",dmgAlvo:"Dano recebido pelo alvo (acúmulos no alvo)"};
// Ganho por valor (AG2)
const VAL=[["causa","de dano causado","causa21"],["recebe","de dano recebido","dano21"],["abs","de escudo absorvido","abs21"],["en","de energia gasta","gastoEn23"],["sp","de SP perdido","spSofre23"]];
const PERDA=[["ap2","perde 1 no fim de um turno em que não ganhou",1],["ap3","perde todos ao errar um ataque",1],["ap4","perde 1 ao receber dano",1],["ap5","perde todos ao ser atingido por um crítico",1],["ap6","perde todos ao trocar de linha",1],["ap7","não zera entre combates",-2]];
const GASTA=[["danoHab","+{v} de dano na próxima habilidade"],["dano","+{v} de dano no próximo ataque"],["alvo","causa {v} de dano no alvo"],["en","recupera {v} de energia"],["hp","cura {v} de HP"],["esc","ganha {v} de escudo"]];

const V23={GAT,CND,LIM,FX,BON,BONL,VAL,PERDA,GASTA,N,fxTxt,versao:23};
W.V23=V23;
/* V41: outras peças entram por aqui sem mexer no vocabulário acima (hoje, as da passiva de origem).
   gat/cnd/fx seguem o mesmo formato; param = [regex, m=>chave] para condições com número;
   frases = [(frase normalizada, frase, limites)=>true] para custos próprios; marcas = trechos que chamam este leitor. */
const PARAM=[],FRASES=[],MARCAS=[];
V23.registrar=o=>{
 (o.gat||[]).forEach(g=>{if(!GAT.some(x=>x[0]===g[0])){GAT.push(g);NEWEV.add(g[0])}});
 (o.cnd||[]).forEach(c=>{if(!CND.some(x=>x[0]===c[0])){CND.push(c);MINE_C.add(c[0].split(":")[0])}});
 (o.fx||[]).forEach(f=>{if(!FXK[f[0]]){FX.push(f);FXK[f[0]]=f}});
 (o.param||[]).forEach(x=>{PARAM.push(x);x[2]&&MINE_C.add(x[2])});
 FRASES.push(...(o.frases||[]));MARCAS.push(...(o.marcas||[]));
 MARK=null;delete V23._maps;
 W.__v23guia&&listasGuia();W.__v23mesa&&listasMesa(); // a tela pode ter aberto antes
};

/* ============================ LEITOR ============================ */
function labelMaps(){
 if(V23._maps)return V23._maps;
 const ev={},cnd={};
 GAT.forEach(g=>{ev[N(g[1])]=g[0]});
 try{Object.entries(V21.events).forEach(([k,l])=>{ev[N(l)]=ev[N(l)]||k})}catch(e){}
 try{(typeof PAS_EV!=="undefined"?PAS_EV:[]).forEach(e=>{ev[N(e[1])]=ev[N(e[1])]||e[0]})}catch(e){}
 // rótulos da criação (gatilhos antigos) → eventos da mesa
 const old={"sempre ativa":"sempre","quando quiser":"sempre","no inicio do seu turno":"turno","ao atacar ou acertar":"acertar","ao usar uma habilidade":"hab","ao receber dano":"atingido","ao curar ou dar escudo":"curar","ao derrotar um inimigo":"abate","quando um aliado agir":"aliado","uma vez por rodada":"rodada","a cada 10 pontos absorvidos pelo escudo":"escudo10","no fim do seu turno":"fimturno","no inicio do combate":"inicioCombate","ao acertar um critico":"critico","ao errar um ataque":"errar","ao usar a suprema":"suprema","ao usar um talento":"talento","ao aplicar um debuff":"debuffApl","quando qualquer inimigo cai":"inimigoCai","ao esquivar ou bloquear":"defendeu","quando o seu escudo quebra":"escudoQuebra","ao receber um debuff":"debuffRec","ao receber cura ou escudo":"curado","quando um aliado cai":"aliadoCai","quando um aliado age":"aliadoAge","quando o aliado escolhido age":"aliadoX","quando um inimigo age":"inimigoAge","quando o inimigo escolhido age":"inimigoX","ao agir (qualquer acao)":"agir","ao agir":"agir","no fim da rodada":"fimRodada","ao usar a arma (ataque basico)":"arma","ao desviar":"desviar","ao bloquear (defender)":"bloquear","ao dar escudo":"darEscudo","ao aplicar um buff em um aliado":"buffApl","ao acertar um ataque":"acertar"};
 Object.entries(old).forEach(([l,k])=>{ev[l]=ev[l]||k});
 CND.forEach(c=>{cnd[N(c[1])]=c[0]});
 try{Object.entries(V21.conditions).forEach(([l,k])=>{cnd[l]=cnd[l]||k})}catch(e){}
 try{(typeof PAS_COND!=="undefined"?PAS_COND:[]).forEach(c=>{c[0]&&(cnd[N(c[1])]=cnd[N(c[1])]||c[0])})}catch(e){}
 const oldC={"com metade do hp ou menos":"meio","com 1/4 do hp ou menos":"quarto","com o hp cheio":"cheio","enquanto tiver escudo":"escudo","sem escudo":"semEscudo","na vanguarda":"vanguarda","na retaguarda":"retaguarda","enquanto estiver com um buff":"buff","enquanto estiver com um debuff":"debuff","com a energia cheia":"enCheia","com metade da energia ou menos":"enMeio","com metade da sanidade ou menos":"spMeio","transformado":"transf","dentro do seu dominio":"dominio","contra alvos com debuff":"alvoDebuff","contra alvos com metade do hp ou menos":"alvoMeio","contra alvos com o hp cheio":"alvoCheio","contra alvos marcados":"alvoMarcado","contra alvos com escudo":"alvoEscudo","sendo o unico aliado de pe":"sozinho","com um aliado caido":"aliadoCaido","com mais inimigos que aliados de pe":"cercado","na primeira rodada do combate":"rodada1","sem ter recebido dano nesta rodada":"intacto","tendo recebido dano nesta rodada":"ferido","sem nenhum buff":"semBuff","sem nenhum debuff":"semDebuff","com 1/4 da energia ou menos":"enPouca","com 1/4 da sanidade ou menos":"spQuarto","contra alvos com 1/4 do hp ou menos":"alvoQuarto","contra alvos com buff":"alvoBuff","contra alvos sem escudo":"alvoSemEscudo","contra chefes":"alvoBoss","contra alvos na vanguarda":"alvoVanguarda","contra alvos na retaguarda":"alvoRetaguarda","com algum aliado com metade do hp ou menos":"aliadoMeio","com um so inimigo de pe":"inimigoUnico","com 3 ou mais inimigos de pe":"muitosInimigos","em rodadas pares":"rodadaPar","em rodadas impares":"rodadaImpar","a partir da 3a rodada":"rodada3"};
 Object.entries(oldC).forEach(([l,k])=>{cnd[l]=cnd[l]||k});
 return V23._maps={ev,cnd};
}
// condição paramétrica
function condKey(s){
 s=N(s).replace(/^(?:e |so se |so vale se )/,"");
 const m=labelMaps().cnd;
 if(m[s])return m[s];
 for(const [re,f] of PARAM){const x=s.match(re);if(x&&x[0].length===s.length)return f(x)}
 let r=s.match(/^com (\d+) ou mais acumulos$/);if(r)return "acN:"+r[1];
 r=s.match(/^contra alvo com (\d+) ou mais acumulos seus$/);if(r)return "alvoAcN:"+r[1];
 r=s.match(/^(?:so )?com (\d+) ou mais de (energia|sanidade)$/);if(r)return (r[2]==="energia"?"resEn:":"resSp:")+r[1];
 return null;
}
function evKey(s){
 s=N(s).replace(/[.:]$/,"");
 return labelMaps().ev[s]||null;
}
const NEWEV=new Set(GAT.map(g=>g[0]));
const MINE_C=new Set(CND.map(c=>c[0].split(":")[0]).concat(["acN","alvoAcN","resEn","resSp","canal23"]));
let MARK=null;
function marker(){
 if(MARK)return MARK;
 const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
 const parts=GAT.map(g=>esc(N(g[1]))).concat(CND.map(c=>esc(N(c[1])).replace(/\b3\b|\b5\b/g,"\\d+")),
  ["acumulos? \\(ate \\d+\\)","por acumulo:","com \\d+ ou mais acumulos","ao juntar \\d+ acumulos","pode gastar os acumulos","1x por (?:combate|rodada|alvo)","postura: escolha no inicio do combate","defeito: [+-]\\d+ de (?:esquiva|acerto|dano)","canalizar: gasta a acao principal","so com \\d+ ou mais de (?:energia|sanidade)","aprovacao do mestre"],
  FX.filter(f=>!/^(cdTal|momento)$/.test(f[0])&&!(f[7]&&f[7].mudo)) /* V40: carga, roubo, ricochete e dano de sanidade só com a frase completa da lista (antes caíam no leitor antigo e viravam bônus de dano) */.map(f=>(f[0]==="carga"?"o proximo ataque causa \\+?(\\d+)":f[2].source.replace(/^\^|\$$/g,""))+"(?=$|[.;])")); /* V40: "carga" só pela frase exata da lista; "+20 de dano" segue no leitor antigo */
 MARK=new RegExp("(?:^|[\\s.:;,(])(?:"+parts.concat(MARCAS).join("|")+")");
 return MARK;
}
function temV23(t){try{return marker().test(N(t))}catch(e){return false}}
V23.tem=temV23;

function splitFrases(t){
 // tira descrições entre colchetes (os números das passivas vêm fora deles) e anotações de PvP
 t=String(t||"").replace(/\s*\(\s*(?:b[oô]nus )?pvp\s*:[^()]*\)/gi,"").replace(/\[[^\]]*\]/g,m=>/\d+\s*d\s*\d+|[+x×*]/i.test(m)&&m.length<40?m:"");
 t=t.replace(/^[\s\S]*?\bPASSIVA\.\s*/i,"").replace(/\r?\n+/g," ");
 const out=[];let cur="",dep=0;
 for(let i=0;i<t.length;i++){
  const c=t[i];if(c==="("||c==="[")dep++;if(c===")"||c==="]")dep=Math.max(0,dep-1);
  if(c==="."&&dep===0&&(i+1>=t.length||/\s/.test(t[i+1]))){cur.trim()&&out.push(cur.trim());cur=""}
  else cur+=c;
 }
 cur.trim()&&out.push(cur.trim().replace(/\.$/,""));
 return out;
}
// separa a lista de efeitos e extrai as frases novas
function lerEfeitos(txt){
 const fx=[],resto=[];let ok=true;
 const partes=String(txt).split(/\s*;\s*|,\s+(?=(?:ganha|recupera|causa|cura|concede|aplica|remove|reduz|rouba|o |a |os |marca|detona|prolonga|puxa|converte|divide|contra-?ataca)\b)|\s+e\s+(?=(?:ganha|recupera|causa|cura|concede|aplica|remove|reduz|rouba|o |a |os |marca|detona|prolonga|puxa|converte|divide|contra-?ataca)\b)/i);
 for(const p0 of partes){
  let p=N(p0).replace(/[.]$/,""),prox=0;if(!p)continue;
  if(p.startsWith("na proxima vez ")){prox=1;p=p.slice(15)} // V41: a melhoria fica pronta para um uso só
  let hit=null;
  for(const f of FX){const m=p.match(f[2]);if(m){hit={k:f[0],v:m[1]?num(m[1]):0};if(typeof f[6]==="function")Object.assign(hit,f[6](m));break}}
  if(hit&&prox)hit.prox=1;
  if(hit)fx.push(hit);else resto.push(p0.trim());
 }
 return {fx,resto:resto.join("; ")};
}
// efeitos antigos: usa o leitor de sempre numa frase "Sempre ativa: ..."
function payloadAntigo(txt,legacy){
 if(!String(txt||"").trim())return {campos:{},nao:[]};
 // V42: frase de aprimorar a origem que a mesa não conhece fica para revisar, em vez de virar efeito solto no leitor antigo
 if(V23.recusa){const L=String(txt).split(/\s*;\s*/),R=L.filter(x=>V23.recusa(N(x)));if(R.length){const r=payloadAntigo(L.filter(x=>!R.includes(x)).join("; "),legacy);return {campos:r.campos||{},nao:r.nao.concat(R),certo:1}}}
 let r;try{r=legacy("Sempre ativa: "+txt.replace(/[.;\s]+$/,"")+".")}catch(e){r=null}
 if(!r||!r.l||!r.l.length)return {campos:null,nao:[txt]};
 const campos={};
 r.l.forEach(p=>{for(const k in p){if(/^(nome|src|auto|on|ev|v21|cond|ctx)$/.test(k))continue;if(campos[k]==null)campos[k]=p[k]}});
 if(r.l[0].ctx)campos.ctx=r.l[0].ctx;
 return {campos,nao:r.nao||[]};
}
function lerConds(str){
 let s=N(str).replace(/^\(|\)$/g,"").trim();const out=[];
 const m=labelMaps().cnd,labels=Object.keys(m).sort((x,y)=>y.length-x.length);
 const param=[[/^com (\d+) ou mais acumulos/,x=>"acN:"+x[1]],[/^contra alvo com (\d+) ou mais acumulos seus/,x=>"alvoAcN:"+x[1]],[/^(?:so )?com (\d+) ou mais de (energia|sanidade)/,x=>(x[2]==="energia"?"resEn:":"resSp:")+x[1]]];
 let guard=0;
 while(s&&guard++<10){
  s=s.replace(/^(?:,|e |so se |so vale se )\s*/,"").trim();if(!s)break;
  let hit=null;
  for(const [re,f] of [...PARAM,...param]){const x=s.match(re);if(x&&/^(?:$|[\s,])/.test(s.slice(x[0].length))){hit=[x[0],f(x)];break}}
  if(!hit){const L=labels.find(l=>s.startsWith(l)&&(s.length===l.length||/^[\s,]/.test(s.slice(l.length))));if(L)hit=[L,m[L]]}
  if(!hit)return null;
  out.push(hit[1]);s=s.slice(hit[0].length).trim();
 }
 return out;
}
function lerCabecalho(h){
 // "Gatilho (cond, cond)" | "Gatilho, cond e cond" | "Sempre ativa (cond)"
 const s=String(h).trim();
 let ev=evKey(s);if(ev)return {ev,conds:[],gl:s};
 const pm=s.match(/^(.+?)\s*\((.+)\)$/);
 if(pm&&evKey(pm[1])){const c=lerConds(pm[2]);if(c)return {ev:evKey(pm[1]),conds:c,gl:pm[1]}}
 const ci=s.indexOf(", ");
 if(ci>0&&evKey(s.slice(0,ci))){const c=lerConds(s.slice(ci+2));if(c)return {ev:evKey(s.slice(0,ci)),conds:c,gl:s.slice(0,ci)}}
 return null;
}
// condição escrita à mão pelo jogador: fica o que a mesa reconhece, o resto o mestre confere
function condsSoltas(str){const out=[];String(str||"").split(/\s*,\s*/).forEach(x=>{const c=lerConds(x);c&&out.push(...c)});return out}
function lerAcumulo(corpo,ac){
 for(const parte0 of corpo.split(/\s*;\s*/)){
  const p=N(parte0);if(!p)continue;
  let m;
  if((m=p.match(/^ganha (1|2) (?:acumulos? )?(.+)$/))){
   const qt=+m[1],resto=m[2];
   let v=resto.match(/^a cada (\d+) (de dano causado|de dano recebido|de escudo absorvido|de energia gasta|de sp perdido)$/);
   if(v){const val=VAL.find(x=>x[1]===v[2]);ac.valor={ev:val[2],step:Math.max(1,+v[1])};continue}
   if(/^igual ao numero de inimigos vivos$/.test(resto)){ac.dyn="inimigos";continue}
   if(/^igual ao numero de debuffs no alvo$/.test(resto)){ac.dyn="debuffs";continue}
   if(/^no inicio do seu turno$/.test(resto)){ac.ganhos.push({ev:"turno",conds:[],qt,ag3:1});continue}
   const cab=lerCabecalho(resto.replace(/^(?:ao|quando|na|no)\b/,x=>x));
   if(cab){ac.ganhos.push({ev:cab.ev,conds:cab.conds,qt,gl:cab.gl});continue}
   return "Não entendi como ganha: "+parte0;
  }
  if(/^dobra em critico$|^ganho dobrado em critico$/.test(p)){ac.critDobra=1;continue}
  if((m=p.match(/^comeca (?:o combate )?com (\d+)$/))){ac.inicio=+m[1];continue}
  if(/^zera no fim do combate$/.test(p))continue;
  const pd=PERDA.find(x=>N(x[1])===p);if(pd){ac.perdas.push(pd[0]);continue}
  if(/^ficam no alvo,? um por vez$/.test(p)){ac.local="alvo1";continue}
  if(/^ficam no alvo$/.test(p)){ac.local="alvo";continue}
  if(/^(?:invocacoes contam|conta invocacoes)$/.test(p)){ac.inv=1;continue}
  return "Não entendi a regra de acúmulo: "+parte0;
 }
 return null;
}
function read23(raw,name,h,legacy){
 const nome=String(name||"Passiva").slice(0,40);
 const frases=splitFrases(raw);
 if(!frases.length)return {l:[],nao:["Descreva a mecânica"]};
 const nao=[],trig=[];let ac=null,por={},pat=null,disp=null,gasta=null,lim={},post=null,defeito={},canal=0,mestre=false,ctxAll=null,certo=0;
 for(const f of frases){
  const n=N(f);let m;
  if((m=n.match(/^acumulos? \(ate (\d+)\)\s*:\s*(.+)$/))){
   ac=ac||{teto:Math.min(10,Math.max(1,+m[1])),ganhos:[],perdas:[],local:"self"};ac.teto=Math.min(10,Math.max(1,+m[1]));
   const e=lerAcumulo(f.slice(f.indexOf(":")+1),ac);e&&nao.push(e);continue;
  }
  if((m=n.match(/^por acumulo\s*:\s*(.+)$/))){
   for(const it of m[1].split(/\s*,\s*|\s+e\s+(?=[+\-]|ganha)/)){const b=BON.find(x=>x[2].test(it.trim()));if(!b){nao.push("Bônus por acúmulo não reconhecido: "+it);continue}por[b[0]]=num(it.trim().match(b[2])[1])}
   continue;
  }
  if((m=n.match(/^com (\d+) ou mais acumulos\s*[:,]\s*(.+)$/))){
   const n2=+m[1],corpo=f.slice(f.search(/[:,]/)+1).trim();
   if(/^os bonus dobram$/.test(N(corpo))){pat=pat||{n:n2};pat.dobra=n2;continue}
   const ef=lerEfeitos(corpo),pa=payloadAntigo(ef.resto,legacy);
   if(pa.campos===null){nao.push(...pa.nao);continue}
   pat={n:n2,campos:pa.campos,fx:ef.fx};nao.push(...pa.nao);continue;
  }
  if((m=n.match(/^ao juntar (\d+) acumulos\s*[:,]\s*(.+?)(?:,? e zera)?$/))){
   const corpo=f.slice(f.search(/[:,]/)+1).replace(/,?\s*e zera\s*$/i,"").trim(),ef=lerEfeitos(corpo),pa=payloadAntigo(ef.resto,legacy);
   if(pa.campos===null){nao.push(...pa.nao);continue}
   disp={n:+m[1],campos:pa.campos,fx:ef.fx};nao.push(...pa.nao);continue;
  }
  if((m=n.match(/^pode gastar os acumulos\s*:\s*(.+) por acumulo gasto$/))){
   const g=GASTA.find(x=>new RegExp("^"+N(x[1]).replace(/[+]/g,"\\+").replace("{v}","(\\d+)")+"$").test(m[1]));
   if(!g){nao.push("Gasto de acúmulos não reconhecido: "+f);continue}
   gasta={tipo:g[0],v:num(m[1].match(/(\d+)/)[1])};continue;
  }
  if((m=n.match(/^ganha 1 acumulo a cada ativacao \(max\.? (\d+)\)[;,]? o efeito exige \d+ acumulos e os consome$/))){lim.junta=Math.min(20,Math.max(1,+m[1]));continue} // V41: "Precisa juntar acúmulos" também com as peças novas
  if(/^1x por combate$/.test(n)){lim.limC=1;continue}
  if(/^1x por rodada$/.test(n)){lim.limR=1;continue}
  if(/^1x por alvo em cada combate$/.test(n)){lim.porAlvo=1;continue}
  if((m=n.match(/^recarga de (\d+) rodadas?$/))){lim.cd=+m[1];continue}
  if((m=n.match(/^custa (\d+) de (energia|sanidade|hp) para ativar$/))){lim.custo={r:{energia:"en",sanidade:"sp",hp:"hp"}[m[2]],v:+m[1]};continue}
  if((m=n.match(/^so com (\d+) ou mais de (energia|sanidade)$/))){lim.res=(m[2]==="energia"?"resEn:":"resSp:")+m[1];continue}
  if(/^aprovacao do mestre$/.test(n)){mestre=true;continue}
  if(FRASES.some(h=>h(n,f,lim)))continue;
  if((m=n.match(/^canalizar\s*:\s*gasta a acao principal para ligar por (\d+) rodadas?$/))){canal=Math.max(1,+m[1]);continue}
  if((m=n.match(/^defeito\s*:\s*(.+)$/))){
   for(const it of m[1].split(/\s*,\s*|\s+e\s+/)){const x=N(it);let r;
    if((r=x.match(/^-(\d+) de esquiva$/)))defeito.desvio=-r[1];else if((r=x.match(/^-(\d+) de acerto$/)))defeito.acerto=-r[1];else if((r=x.match(/^-(\d+) de dano$/)))defeito.dano=-r[1];else if((r=x.match(/^\+(\d+) de dano recebido$/)))defeito.red=-r[1];else nao.push("Defeito não reconhecido: "+it)}
   continue;
  }
  if((m=n.match(/^postura\s*:\s*escolha no inicio do combate\s*:\s*(.+)$/))){
   const corpo=f.slice(f.toLowerCase().indexOf("combate:")+8).trim();
   const pm=corpo.match(/^(.+?)\s*\((.+?)\)\s+ou\s+(.+?)\s*\((.+)\)$/);
   if(!pm){nao.push("Postura: use “A (efeito) ou B (efeito)”.");continue}
   post=[[pm[1],pm[2]],[pm[3],pm[4]]];continue;
  }
  if((m=n.match(/^os bonus valem em (.+)$/))){const L=[];m[1].split(/\s*,\s*|\s+e\s+/).forEach(x=>{x=N(x);/arma/.test(x)&&L.push("arma");/habilidade/.test(x)&&L.push("hab");/suprema/.test(x)&&L.push("suprema");/talento/.test(x)&&L.push("talento")});L.length&&(ctxAll=L);continue}
  // frase com gatilho: "Gatilho (cond): efeitos"
  const ci=f.indexOf(":");
  if(ci>0){
   const cab=lerCabecalho(f.slice(0,ci));
   if(cab){const ef=lerEfeitos(f.slice(ci+1)),pa=payloadAntigo(ef.resto,legacy);if(pa.certo)certo=1;if(pa.campos===null){nao.push(...pa.nao);continue}nao.push(...pa.nao);trig.push({ev:cab.ev,conds:cab.conds,campos:pa.campos,fx:ef.fx,gl:cab.gl});continue}
   // V41: gatilho ou condição escrita à mão junto das peças desta lista. O gatilho conhecido continua valendo; o desconhecido vira ativação manual
   const cp=f.slice(0,ci).trim(),pm=cp.match(/^(.+?)\s*\((.+)\)$/),gk=pm&&evKey(pm[1]),ef=lerEfeitos(f.slice(ci+1));
   if(ef.fx.length||(gk&&NEWEV.has(gk))){
    const pa=payloadAntigo(ef.resto,legacy);if(pa.campos===null){nao.push(...pa.nao);continue}
    nao.push(...pa.nao);gk||nao.push("Ativação manual · confirme o custo e a condição na mesa.");certo=1;
    trig.push({ev:gk||"manual",conds:pm?condsSoltas(pm[2]):[],campos:pa.campos,fx:ef.fx,gl:pm&&gk?pm[1]:cp});continue;
   }
  }else{ // V41: melhoria de origem escrita sozinha, sem gatilho, vale sempre
   const ef=lerEfeitos(f);if(ef.fx.length&&!ef.resto&&ef.fx.every(x=>/^o[mretfd]_/.test(x.k))){trig.push({ev:"sempre",conds:[],campos:{},fx:ef.fx});continue}
  }
  // frase solta: tenta o leitor antigo
  let r=null;try{r=legacy(f+".")}catch(e){}
  if(r&&r.l&&r.l.length&&!(r.nao||[]).length){r.l.forEach(p=>trig.push({ev:p.ev||"sempre",conds:p.cond?[p.cond]:[],campos:Object.fromEntries(Object.entries(p).filter(([k])=>!/^(nome|src|auto|on|ev|cond)$/.test(k))),fx:[],old:1}));continue}
  nao.push(f);
 }
 // monta os objetos da mesa
 const l=[];let i=0;
 const base=(extra)=>Object.assign({nome:nome+(i?" ("+(i+1)+")":""),src:nome+"#v23:"+i,auto:1,v2:1,on:true},extra);
 const key=nome+"#v23";
 const aplicaLim=p=>{lim.limC&&(p.limC=1);lim.limR&&(p.limR=1);lim.cd&&(p.cd=lim.cd);lim.custo&&(p.custo=lim.custo,p.evOrig=p.ev,p.ev="manual");lim.ori&&p.v23&&(p.v23.oriC=lim.ori,lim.ori.btn&&p.ev!=="manual"&&(p.evOrig=p.ev,p.ev="manual"));ctxAll&&!p.ctx&&(p.ctx=ctxAll);return p};
 const v23de=(o)=>Object.assign({key,mestre},o);
 const conds=t=>{const L=t.conds.slice();lim.res&&L.push(lim.res);return L};
 if(ac||disp||pat||gasta||Object.keys(por).length){
  ac=ac||{teto:disp?disp.n:5,ganhos:[],perdas:[],local:"self",semTeto:!ac};
  if(!ac.ganhos.length&&!ac.valor&&!ac.dyn){
   // sem ganho escrito: os gatilhos das frases viram a fonte de acúmulos
   if(trig.length&&!pat&&!disp){trig.forEach(t=>ac.ganhos.push({ev:t.ev,conds:t.conds,qt:1}))}
   else nao.push("Diga como os acúmulos são ganhos (ex.: “Acúmulos (até 5): ganha 1 ao acertar um ataque.”)");
  }
  const h=base({ev:"__v23ac",ganho:"__v23",stMax:disp?disp.n:ac.teto,st:0,stModo:disp?"cheio":undefined});
  if(por.dano)h.stDano=por.dano;if(por.red)h.stRed=por.red;if(por.acerto)h.stAc=por.acerto;if(por.esquiva)h.stDv=por.esquiva;
  if(ac.local!=="self"){["stDano","stRed","stAc","stDv"].forEach(k=>{if(h[k]){h["t_"+k]=h[k];delete h[k]}})}
  if(disp){Object.assign(h,disp.campos)}
  h.v23=v23de({ac:{ganhos:ac.ganhos,perdas:ac.perdas,local:ac.local,inicio:ac.inicio||0,valor:ac.valor||null,dyn:ac.dyn||null,critDobra:!!ac.critDobra,inv:!!ac.inv},por,pat:pat||null,gasta:gasta||null,fx:disp?disp.fx:[],holder:1});
  if(((por.acerto||0)*h.stMax)>4||((por.esquiva||0)*h.stMax)>4)nao.push("Acerto ou esquiva por acúmulo passa de +4 no teto.");
  aplicaLim(h);delete h.evOrig;if(h.ev==="manual"&&!disp)h.ev="__v23ac";
  l.push(h);i++;
  if(trig.length&&!ac.semTeto&&ac.ganhos.every(g=>trig.some(t=>t.ev===g.ev))&&!Object.keys(trig[0].campos).length&&!trig[0].fx.length)trig.length=0;
 }
 trig.forEach(t=>{
  if(ac&&ac.ganhos.some(g=>g.ev===t.ev&&!Object.keys(t.campos).length&&!t.fx.length))return;
  const p=base(Object.assign({},t.campos,{ev:t.ev}));
  const cs=conds(t);cs.length&&(p.cond=cs[0]);
  p.v23=v23de({conds:cs.slice(1),fx:t.fx,porAlvo:!!lim.porAlvo,gl:t.gl||""});
  if((/^(dotDano23|aliadoAtingido23)$/.test(t.ev)||((GAT.find(g=>g[0]===t.ev)||[])[5]||{}).r1)&&!lim.limR&&!lim.limC){p.limR=1;p.v23.r1a=1} // r1a: limite que veio do gatilho, não da ficha
  if(t.fx.some(f=>f.k==="roubo"))p.rHP=(num(p.rHP)||0)+t.fx.find(f=>f.k==="roubo").v;
  if(t.fx.some(f=>f.k==="cdTal")){p.cdRed=1;p.cdUm=1}
  if(t.fx.some(f=>f.k==="momento"))p.rMO=1;
  aplicaLim(p);
  if(lim.junta&&!canal){const g=p.evOrig||p.ev;p.stMax=lim.junta;p.stModo="cheio";p.st=0;p.ganho=/^(sempre|manual)$/.test(g)?"turno":g;p.ev==="sempre"&&(p.ev="turno")}
  if(canal){p.ev="sempre";p.cond=p.cond||"canal23";if(p.cond!=="canal23")p.v23.conds.push("canal23")}
  l.push(p);i++;
 });
 if(canal){const a=base({ev:"manual",v23:v23de({canal,fx:[{k:"canalLiga",v:canal}]})});l.push(a);i++}
 if(post){
  post.forEach(([rot,corpo],ix)=>{const ef=lerEfeitos(corpo),pa=payloadAntigo(ef.resto,legacy);if(pa.campos===null){nao.push(...pa.nao);return}
   const p=base(Object.assign({},pa.campos,{ev:"sempre"}));p.v23=v23de({post:{k:key,ix,nome:rot.trim()},fx:ef.fx,conds:[]});l.push(p);i++});
 }
 if(Object.keys(defeito).length){const p=base(Object.assign({ev:"sempre"},defeito));p.v23=v23de({defeito:1,fx:[],conds:[]});l.push(p);i++}
 if(!l.length&&!nao.length)nao.push("A passiva ainda não faz nada que a mesa entenda.");
 return {l,nao,v23:1,certo,meta:{lim,post,defeito,canal,mestre,ac,por,pat,disp,gasta,trig}};
}
V23.read=read23;
function instalarLeitor(){
 if(typeof W.V21==="undefined"||V21.__v23)return !!(W.V21&&V21.__v23);
 const old=V21.read;
 V21.read=function(raw,name,h,legacy){
  if(typeof legacy==="function")V23._legacy=legacy;
  try{
   let txt;try{txt=V21.effective(raw,h)}catch(e){txt=raw}
   if(temV23(txt)){
    const r=read23(txt,name,h,legacy);
    if((!r.nao.length||r.certo)&&r.l.length)return r;
    let o=null;try{o=old.apply(this,arguments)}catch(e){}
    if(o&&o.l&&o.l.length&&!(o.nao||[]).length)return o;
    return r;
   }
  }catch(e){console.warn("v23 leitor",e)}
  return old.apply(this,arguments);
 };
 V21.__v23=1;
 const rep=V21.report;
 V21.report=r=>r&&r.v23?[(r.nao.length?"Parcial":"Automática")+" · acúmulos e combos",...r.l.map(p=>resumo23(p)),...r.nao.map(x=>"Revisar · "+x)].join("\n"):rep(r);
 return true;
}
// V41: efeitos antigos que vêm junto das peças novas também aparecem no resumo (antes saía só "efeitos da lista")
let RS0=null;
function velhos23(p){
 if(!RS0)return "";
 try{
  const q=Object.assign({},p,{ev:"sempre",cond:"",ctx:null,custo:null,cd:0,limR:0,limC:0,stMax:0,stModo:""}),k=((p.v23||{}).fx||[]).map(f=>f.k);delete q.v23;
  k.includes("roubo")&&delete q.rHP;k.includes("cdTal")&&(delete q.cdRed,delete q.cdUm);k.includes("momento")&&delete q.rMO;
  const t=String(RS0(q)||"").replace(/^[^:]*:\s*/,"").replace(/ \(os bônus valem na próxima ação\)/,"");
  return /nada que a mesa entenda/.test(t)?"":t.replace(/ · /g,"; ");
 }catch(e){return ""}
}
// na criação, o nome do gatilho vem da lista da própria tela
const rotGuia=k=>{try{return typeof GATILHOS!=="undefined"&&Array.isArray(GATILHOS)?(GATILHOS.find(g=>evKey(g[1])===k)||[])[1]||"":""}catch(e){return ""}};
const minI=t=>String(t||"").replace(/^./,c=>c.toLowerCase());
function limites23(p){
 const v=p.v23||{},a=[];
 p.stModo==="cheio"&&num(p.stMax)>0&&!v.holder&&a.push("junta "+p.stMax+" e dispara");
 p.limR&&!v.r1a&&a.push("1x por rodada");p.limC&&a.push("1x por combate");v.porAlvo&&a.push("1x por alvo");
 p.cd&&a.push("recarga de "+p.cd+" rodada"+(p.cd>1?"s":""));
 p.custo&&p.custo.v&&a.push("custa "+p.custo.v+" de "+({hp:"HP",sp:"sanidade",en:"energia"}[p.custo.r]||p.custo.r));
 return a.length?" · "+a.join(" · "):"";
}
function resumo23(p){
 const v=p.v23||{},a=[];
 const EVN=typeof PAS_EVN!=="undefined"?PAS_EVN:{},ev=(GAT.find(g=>g[0]===p.ev)||[])[1]||(p.ev==="manual"?(v.gl&&!p.evOrig&&!/^sempre ativa$/.test(N(v.gl))?v.gl+", ao tocar em Ativar":"Ao tocar em Ativar"):"")||EVN[p.ev]||(W.V21&&V21.events[p.ev])||rotGuia(p.ev)||(p.ev==="sempre"?"Sempre ativa":p.ev);
 if(v.holder){
  const ac=v.ac;
  a.push("Acúmulos até "+p.stMax+(ac.local==="alvo"?" (no alvo)":ac.local==="alvo1"?" (no alvo, um por vez)":""));
  ac.ganhos.forEach(g=>a.push("ganha "+(g.qt||1)+" "+minI((GAT.find(x=>x[0]===g.ev)||[])[1]||EVN[g.ev]||(W.V21&&V21.events[g.ev])||rotGuia(g.ev)||g.ev)));
  ac.valor&&a.push("ganha 1 a cada "+ac.valor.step+" "+(VAL.find(x=>x[2]===ac.valor.ev)||[0,""])[1]);
  ac.dyn&&a.push(ac.dyn==="inimigos"?"= inimigos vivos":"= debuffs no alvo");
  ac.perdas.forEach(k=>a.push((PERDA.find(x=>x[0]===k)||[0,k])[1]));
  Object.entries(v.por||{}).forEach(([k,x])=>a.push((BON.find(b=>b[0]===k)||[0,k])[1].replace("{v}",x)+" por acúmulo"));
  v.pat&&a.push("com "+v.pat.n+"+ acúmulos"+(v.pat.dobra?" os bônus dobram":": efeito extra"));
  p.stModo==="cheio"&&a.push("ao juntar "+p.stMax+": dispara e zera");
  v.gasta&&a.push("pode gastar: "+(GASTA.find(x=>x[0]===v.gasta.tipo)||[0,""])[1].replace("{v}",v.gasta.v)+" por acúmulo");
  return a.join(" · ");
 }
 const fx=(v.fx||[]).map(f=>(f.prox?"na próxima vez ":"")+fxTxt(f.k,f.v,f));
 const cs=[p.cond,...(v.conds||[])].filter(Boolean).map(k=>(CND.find(c=>c[0]===k)||[0,(V23.condRotulo&&V23.condRotulo(k))||k])[1]);
 const oc=v.oriC&&V23.custoRotulo?" · "+V23.custoRotulo(v.oriC):"";
 return ev+(cs.length?" ("+cs.join(", ")+")":"")+": "+([fx.join("; "),velhos23(p)].filter(Boolean).join("; ")||"efeitos da lista")+(v.post?" · postura “"+v.post.nome+"”":"")+(v.defeito?" · defeito":"")+(v.canal?" · canalizar "+v.canal+" rodada(s)":"")+(v.mestre?" · precisa de aprovação do mestre":"")+limites23(p)+oc;
}
V23.resumo=resumo23;

/* ============================ MESA ============================ */
function listasMesa(){
  GAT.forEach(([k,l,,grp,,o])=>{o&&o.id||PAS_EV.some(e=>e[0]===k)||PAS_EV.push([k,l,grp]);PAS_EVN[k]=l;PAS_NAT[k]=PAS_NAT[k]||""});
  ["acGanha23","acTeto23","acPerde23","critRec23","gastoEn23"].forEach(k=>{PAS_NAT[k]=""});
  CND.forEach(([k,l,,grp,o])=>{o&&o.id||PAS_COND.some(c=>c[0]===k)||PAS_COND.push([k,l,grp])});
}
function instalarMesa(){
 if(!W.orbMesa||typeof pasEv!=="function"||W.__v23mesa)return;
 W.__v23mesa=1;
 const g=k=>W[k];
 let VAL23=null,CRIT23=false,DOT23=0,DIV23=0;
 const M_=()=>(typeof M!=="undefined"?M:{});
 const mem=c=>c.m23||(c.m23={atingidos:[],danoDe:[],hpPerdido:0});
 const viv=c=>c&&!fora(c);
 const lados=(a)=>({al:todos().filter(c=>c.lado===a.lado&&!c.inv),ini:todos().filter(c=>c.lado!==a.lado&&!c.inv&&!fora(c))});
 const nm=(a,p)=>"Passiva "+p.nome+" ("+a.nome+")";
 const holders=a=>{try{return pasTodas(a).filter(p=>p.v23&&p.v23.holder)}catch(e){return []}};
 const holderDe=(a,key)=>holders(a).find(h=>h.v23.key===key);
 const temEf_=(c,re)=>(c&&c.ef||[]).some(e=>re.test(e.nome));
 const DOTRE=/^(Sangramento|Queimadura|Envenenamento)/;
 const ehDot_=e=>DOTRE.test(e.nome);
 const rodada=()=>(M_().rodada||0);
 const agiram=()=>{const m=M_();m.m23=m.m23||{};if(!m.m23.ag||m.m23.ag.r!==rodada())m.m23.ag={r:rodada(),ids:[]};return m.m23.ag.ids};

 /* ---------- acúmulos ---------- */
 function acSet(a,h,n,alvo,motivo){
  const v=h.v23,ac=v.ac,max=num(h.stMax);
  if(ac.local!=="self"){
   if(!alvo||alvo.lado===a.lado)return;
   v.stT=v.stT||{};
   if(ac.local==="alvo1"&&v.alvoAt&&v.alvoAt!==alvo.id){v.stT={};}
   v.alvoAt=alvo.id;
   const ant=num(v.stT[alvo.id]),novo=Math.max(0,Math.min(max,n));
   if(novo===ant)return;v.stT[alvo.id]=novo;
   log(a.nome+" · "+h.nome+": "+novo+"/"+max+" acúmulos em "+alvo.nome+".");
   if(novo>ant){v.got=1;pasEv(a,"acGanha23",alvo,novo-ant);if(novo>=max&&ant<max){pasEv(a,"acTeto23",alvo);if(h.stModo==="cheio"&&pasPode(h)){v.stT[alvo.id]=0;log(a.nome+" · "+h.nome+": acúmulos completos em "+alvo.nome+".");pasEv(a,"acPerde23",alvo,novo);pasDispara(a,h,alvo)}}}else pasEv(a,"acPerde23",alvo,ant-novo);
   return;
  }
  const ant=num(h.st),novo=Math.max(0,Math.min(max,n));
  if(novo===ant)return;
  h.st=novo;log(a.nome+" · "+h.nome+": "+novo+"/"+max+" acúmulos"+(motivo?" ("+motivo+")":"")+".");
  if(novo>ant){
   v.got=1;
   if(v.por&&v.por.escGanho){const e=fratura(a,v.por.escGanho*(novo-ant));a.esc=(a.esc||0)+e;log(nm(a,h)+": +"+e+" de escudo.")}
   pasEv(a,"acGanha23",alvo,novo-ant);
   if(v.pat&&ant<v.pat.n&&novo>=v.pat.n&&v.pat.campos){try{pasDispara(a,patSint(a,h),alvo)}catch(x){}}
   if(novo>=max&&ant<max){pasEv(a,"acTeto23",alvo);
    if(h.stModo==="cheio"&&pasPode(h)){h.st=0;log(a.nome+" · "+h.nome+": acúmulos completos.");pasEv(a,"acPerde23",alvo,novo);pasDispara(a,h,alvo)}}
  }else pasEv(a,"acPerde23",alvo,ant-novo);
 }
 function acGanhos(a,ev,alvo,valor){
  holders(a).forEach(h=>{
   const ac=h.v23.ac;if(ac.dyn)return;
   if(!ac.inv&&alvo&&alvo.inv&&/^(aliado|aliadoAge|aliadoX)$/.test(ev))return;
   ac.ganhos.forEach(g0=>{
    if(g0.ev!==ev)return;
    if(num(h.limR)>0){if(h.v23.gR===rodada()&&num(h.v23.gN)>=num(h.limR))return;h.v23.gR!==rodada()&&(h.v23.gR=rodada(),h.v23.gN=0);h.v23.gN=num(h.v23.gN)+1}
    if(num(h.limC)>0){if(num(h.v23.gC)>=num(h.limC))return;h.v23.gC=num(h.v23.gC)+1}
    if(g0.conds&&g0.conds.length&&!condsOk(a,g0.conds,h,alvo))return;
    const qt=(g0.qt||1)*(ac.critDobra&&CRIT23?2:1);
    const cur=ac.local==="self"?num(h.st):num((h.v23.stT||{})[alvo&&alvo.id]);
    acSet(a,h,cur+qt,alvo);
   });
   if(ac.valor&&ac.valor.ev===ev&&valor>0){
    h.v23.vacc=num(h.v23.vacc)+Math.floor(valor);
    const n=Math.floor(h.v23.vacc/ac.valor.step);h.v23.vacc%=ac.valor.step;
    if(n>0){const cur=ac.local==="self"?num(h.st):num((h.v23.stT||{})[alvo&&alvo.id]);acSet(a,h,cur+n,alvo,"valor")}
   }
  });
 }
 function acPerdas(a,ev,alvo){
  holders(a).forEach(h=>{
   const ps=h.v23.ac.perdas||[];if(!ps.length||h.v23.ac.dyn)return;
   const cur=num(h.st);
   if(ev==="errar"&&ps.includes("ap3"))acSet(a,h,0,null,"errou");
   if(ev==="dano21"&&ps.includes("ap4")&&cur>0)acSet(a,h,cur-1,null,"recebeu dano");
   if(ev==="critRec23"&&ps.includes("ap5"))acSet(a,h,0,null,"crítico recebido");
   if(ev==="linha23"&&ps.includes("ap6"))acSet(a,h,0,null,"trocou de linha");
   if(ev==="fimturno"&&ps.includes("ap2")){if(!h.v23.got&&cur>0)acSet(a,h,cur-1,null,"turno sem ganhar");}
   if(ev==="fimturno")h.v23.got=0;
  });
 }
 function patSint(a,h){
  const v=h.v23,c=Object.assign({},v.pat.campos||{});
  return Object.assign(c,{nome:h.nome+" (patamar)",src:h.src+"#pat",auto:1,v2:1,on:true,ev:"sempre",v23:{key:v.key,fx:v.pat.fx||[],conds:[],sint:1}});
 }

 /* ---------- condições ---------- */
 function cond23(a,k,p,alvoForce){
  const t0=alvoForce||_PASALVO,t=t0&&t0.lado!==a.lado?t0:null,m=mem(a),[base,arg]=String(k).split(":"),n=num(arg);
  const {al,ini}=lados(a);
  const hold=()=>p&&(p.v23&&p.v23.holder?p:holderDe(a,p.v23&&p.v23.key));
  switch(base){
   case "acN":{const h=hold();return !!h&&num(h.st)>=n}
   case "acTeto":{const h=hold();return !!h&&num(h.st)>=num(h.stMax)}
   case "acZero":{const h=hold();return !h||num(h.st)===0}
   case "alvoAcN":{const h=hold();return !!h&&!!t&&num((h.v23.stT||{})[t.id])>=n}
   case "vinganca":return !!t&&m.ultAtk===t.id
   case "atacouAliado":return !!t&&!!t.m23&&t.m23.atacouR===rodada()&&(t.m23.atacouIds||[]).some(id=>id!==a.id&&al.some(x=>x.id===id))
   case "foco":return !!t&&m.alvoTurnoAnt===t.id
   case "trocaAlvo":return !!t&&!!m.alvoAnt&&m.alvoAnt!==t.id
   case "alvoNovo":return !!t&&!(m.atingidos||[]).includes(t.id)
   case "meFeriu":return !!t&&(m.danoDe||[]).includes(t.id)
   case "primeiraAcao":return !(m.acoesR&&m.acoesR.r===rodada()&&m.acoesR.n>0)
   case "rodadas12":return rodada()<=2
   case "posSuprema":return m.supR!=null&&rodada()-m.supR<=2
   case "posCrit":return m.critT!=null&&m.critT===(M_().turn21||0)
   case "agiuPrimeiro":{const ids=agiram();return !ini.some(x=>ids.includes(x.id))}
   case "semArmaTurno":return !m.armaTurno
   case "habTurnoAnt":return !!m.habTurnoAnt
   case "rodada5":return rodada()>=5
   case "enNeg":return !!a.en&&a.en.v<0
   case "esc10":return (a.esc||0)>=10
   case "momCheio":return !!a.mom&&a.mom.m>0&&a.mom.v>=a.mom.m
   case "semMom":return !(a.mom&&a.mom.v>0)
   case "perdeu20":return num(m.hpPerdido)>=20
   case "gastouEn":return !!m.gastouEnTurno
   case "alvoDot":return !!t&&(t.ef||[]).some(ehDot_)
   case "alvo2deb":return !!t&&(t.ef||[]).filter(e=>e.g==="d").length>=2
   case "alvoCtrl":return !!t&&temEf_(t,/^(Atordoamento|Imobilizar|Congelamento)/)
   case "alvoFriagem":return !!t&&temEf_(t,/^Friagem/)
   case "alvoInv":return !!t&&!!t.inv
   case "alvoGrande":return !!t&&num(t.hp&&t.hp.m)>num(a.hp&&a.hp.m)
   case "alvoMenosHp":return !!t&&num(t.hp&&t.hp.v)<num(a.hp&&a.hp.v)
   case "alvoJaAgiu":return !!t&&agiram().includes(t.id)
   case "alvoNaoAgiu":return !!t&&!agiram().includes(t.id)
   case "dupla":return !!t&&!!t.m23&&!!t.m23.hitBy&&t.m23.hitBy.r===rodada()&&t.m23.hitBy.ids.some(id=>id!==a.id&&al.some(x=>x.id===id))
   case "alvoIsolado":return !!t&&todos().filter(x=>x.lado===t.lado&&!x.inv&&!fora(x)&&(x.pos==="tras")===(t.pos==="tras")).length===1
   case "alvoProvoca":return !!t&&temEf_(t,/^Provocar/)
   case "linhaAliado":return al.some(x=>x.id!==a.id&&!fora(x)&&(x.pos==="tras")===(a.pos==="tras"))
   case "sozinhoLinha":return !al.some(x=>x.id!==a.id&&!fora(x)&&(x.pos==="tras")===(a.pos==="tras"))
   case "vinculoPe":{const id=pasEscolhido(a,p||{});const v=id&&C(id);return !!v&&!fora(v)}
   case "vinculoCaido":{const id=pasEscolhido(a,p||{});const v=id&&C(id);return !!v&&fora(v)}
   case "temInv":return todos().some(c=>c.inv&&!fora(c)&&typeof donoDe==="function"&&donoDe(c)&&donoDe(c).id===a.id)
   case "aliados2buff":return al.filter(x=>!fora(x)&&(x.ef||[]).some(e=>e.g==="b"&&!/^Domínio: /.test(e.nome))).length>=2
   case "maisAliados":return al.filter(x=>!fora(x)).length>ini.length
   case "dominioAliado":return temEf_(a,/^Domínio: /)
   case "provocando":return temEf_(a,/^Provocar/)
   case "marcado":return temEf_(a,/^(Marcação|Jurado de morte)/)
   case "resEn":return !!a.en&&a.en.v>=n
   case "resSp":return !!a.sp&&a.sp.v>=n
   case "canal23":{const L=pasTodas(a).filter(x=>x.v23&&x.v23.canal&&x.v23.key===(p&&p.v23&&p.v23.key));return L.some(x=>num(x.v23.ativoAte)>=rodada())}
  }
  if(V23.condExtra){const r=V23.condExtra(base,n,a,p,t,t0);if(r!==undefined)return !!r}
  return true;
 }
 function condsOk(a,ks,p,alvo){
  const ant=_PASALVO;if(alvo)_PASALVO=alvo;
  try{return ks.every(k=>MINE_C.has(String(k).split(":")[0])?cond23(a,k,p):pasCondOk0(a,{cond:k}))}finally{_PASALVO=ant}
 }
 const pasCondOk0=pasCondOk;
 pasCondOk=function(a,p){
  if(!p)return true;
  const c=p.cond;
  if(c&&MINE_C.has(String(c).split(":")[0])){if(!cond23(a,c,p))return false}
  else if(!pasCondOk0(a,p))return false;
  const ex=p.v23&&p.v23.conds;
  if(ex&&ex.length)return ex.every(k=>MINE_C.has(String(k).split(":")[0])?cond23(a,k,p):pasCondOk0(a,{cond:k}));
  return true;
 };

 /* ---------- lista ativa (patamar, postura, acúmulos dinâmicos) ---------- */
 const pasDe0=pasDe;
 pasDe=function(a){
  let L=pasDe0.apply(this,arguments);
  if(!a||!L.some(p=>p.v23))return L;
  try{
   const post=a.post23||{};
   L=L.filter(p=>!(p.v23&&p.v23.post)||num(post[p.v23.post.k])===p.v23.post.ix);
   const extra=[];
   L.forEach(p=>{
    const v=p.v23;if(!v||!v.holder)return;
    if(v.ac.dyn){const n=v.ac.dyn==="inimigos"?lados(a).ini.length:((_PASALVO&&_PASALVO.lado!==a.lado?_PASALVO.ef:[])||[]).filter(e=>e.g==="d").length;p.st=Math.min(num(p.stMax),n)}
    if(v.pat&&num(p.st)>=v.pat.n){
     if(v.pat.campos)extra.push(patSint(a,p));
     if(v.pat.dobra&&num(p.st)>=v.pat.dobra)extra.push({nome:p.nome+" (dobro)",src:p.src+"#dobro",auto:1,v2:1,on:true,ev:"__v23ac",stMax:p.stMax,st:p.st,stDano:p.stDano,stRed:p.stRed,stAc:p.stAc,stDv:p.stDv,v23:{sint:1,key:v.key,fx:[]}});
    }
   });
   return L.concat(extra);
  }catch(e){console.warn("v23 pasDe",e);return L}
 };
 const temPay0=pasTemPayload;
 pasTemPayload=function(p){return temPay0.apply(this,arguments)||!!(p&&p.v23&&p.v23.fx&&p.v23.fx.some(f=>!/^(conv1|conv2|bloq|escAtk|spEn|divide|buffMais)$/.test(f.k)||(f.k==="conv3")))};

 /* ---------- efeitos ---------- */
 const inimigoProx=(a,ex)=>{const L=lados(a).ini.filter(c=>c!==ex);return L.find(c=>c.pos!=="tras")||L[0]||null};
 function fx23(a,p,f,alvo){
  const n=nm(a,p),v=num(f.v);
  const tInim=alvo&&alvo.lado!==a.lado&&!fora(alvo)?alvo:(a._pasAlvo&&C(a._pasAlvo))||null;
  switch(f.k){
   case "conv3":if(VAL23>0&&p.ev==="sobrecura23"){const e=fratura(a,Math.min(v,VAL23));a.esc=(a.esc||0)+e;log(n+": o excedente vira "+e+" de escudo.")}break;
   case "contra":if(tInim){const d=Math.min(v,Math.max(1,Math.round(num(a.arma&&a.arma.d)||v)));log(n+": contra-ataque de "+d+" em "+tInim.nome+".");aplicarDano(tInim,d,a.arma&&a.arma.elem||null,"hp",false)}break;
   case "barreira":a.barr23=v;log(n+": o próximo golpe recebido perde "+v+" de dano.");break;
   case "carga":a.carga23=num(a.carga23)+v;log(n+": +"+v+" no próximo ataque.");break;
   case "ricochete":{const o=inimigoProx(a,tInim);o&&(log(n+": ricochete de "+v+" em "+o.nome+"."),aplicarDano(o,v,null,"hp",false))}break;
   case "duplo":a.duplo23=1;log(n+": o próximo ataque básico atinge dois inimigos.");break;
   case "spDano":tInim&&(log(n+": "+v+" de dano de sanidade em "+tInim.nome+"."),aplicarDano(tInim,v,null,"sp",false));break;
   case "caAlvo":if(tInim){tInim.ca23=tInim.ca23||{};tInim.ca23[a.id]=Math.min(v,num(tInim.ca23[a.id])+1);log(n+": CA de "+tInim.nome+" −"+tInim.ca23[a.id]+".")}break;
   case "marca":tInim&&(tInim.marca23={lado:a.lado,v,ate:rodada()+1},log(n+": "+tInim.nome+" marcado (+"+v+" de dano dos aliados)."));break;
   case "rouba":if(tInim){const i=(tInim.ef||[]).findIndex(e=>e.g==="b"&&!e.inf&&!/^Domínio: /.test(e.nome));if(i>=0){const e=tInim.ef.splice(i,1)[0];addEfeito(a,e.nome,"b",Math.max(1,num(e.dur)||1),num(e.st)||0);log(n+": rouba "+e.nome+" de "+tInim.nome+".")}}break;
   case "prolonga":if(tInim){let k=0;(tInim.ef||[]).forEach(e=>{e.g==="d"&&num(e.dur)>0&&(e.dur++,k++)});k&&log(n+": debuffs de "+tInim.nome+" +1 rodada.")}break;
   case "detona":if(tInim){(tInim.ef||[]).filter(ehDot_).forEach(e=>{const st=Math.max(1,num(e.st)||1),dado=/^Sangramento/.test(e.nome)?"d10":/^Queimadura/.test(e.nome)?"d6":"d4",r=rolar(st+dado);log(n+": detona "+e.nome+" ("+r.t+").");aplicarDano(tInim,r.t,/^Envenenamento/.test(e.nome)?"Verdadeiro":null,"hp",false)})}break;
   case "escFerido":{const q=pasQuem(a,"aliado","b",null)[0];if(q){const e=fratura(q,v);q.esc=(q.esc||0)+e;log(n+": "+q.nome+" ganha "+e+" de escudo.")}}break;
   case "puxa":{const al=lados(a).al.filter(c=>c.id!==a.id&&!fora(c));for(const c of al){const i=(c.ef||[]).findIndex(e=>e.g==="d"&&!e.inf);if(i>=0){const e=c.ef.splice(i,1)[0];a.ef.push(e);log(n+": puxa "+e.nome+" de "+c.nome+".");break}}}break;
   case "curaFerido":{const q=pasQuem(a,"aliado","b",null)[0];q&&(log(n+": cura "+q.nome+"."),aplicarCura(q,v,"hp"))}break;
   case "proxAliado":M_().prox23={lado:a.lado,de:a.id,v};log(n+": o próximo aliado a agir ganha +"+v+" de dano.");break;
   case "reembolso":{const c=Math.min(v,num(mem(a).ultCusto));if(c>0&&a.en){const o=a.en.v;a.en.v=ganhaEn(a,c);log(n+": recupera "+(a.en.v-o)+" de energia.")}}break;
   case "descHab":a.desc23=num(a.desc23)+v;log(n+": a próxima habilidade custa "+v+" a menos.");break;
   case "tiraDot":{const e=(a.ef||[]).find(ehDot_);if(e){num(e.st)>1?e.st--:a.ef.splice(a.ef.indexOf(e),1);log(n+": remove 1 acúmulo de "+e.nome+".")}}break;
   case "armazena":if(W.__armazenar40api)W.__armazenar40api.abrir(a,p,f);break;
   case "troca":if(a.sp&&a.en){const q=Math.min(v,Math.max(0,a.sp.v));if(q>0){a.sp.v-=q;const o=a.en.v;a.en.v=ganhaEn(a,q);log(n+": troca "+q+" de sanidade por "+(a.en.v-o)+" de energia.")}}break;
   case "canalLiga":{p.v23.ativoAte=rodada()+num(f.v)-1;const L=pasTodas(a).filter(x=>x.v23&&x.v23.key===p.v23.key&&x!==p);L.forEach(x=>x.v23.ativoAte=p.v23.ativoAte);try{typeof marcarAcao==="function"&&marcarAcao(a.id)}catch(x){}log(n+": canalizado por "+f.v+" rodada(s); usa a ação principal.")}break;
   default:V23.fxExtra&&V23.fxExtra(a,p,f,alvo,tInim,n);
  }
 }
 const disp0=pasDispara0;
 pasDispara0=function(a,p,alvo){
  if(p&&p.v23&&p.v23.porAlvo&&alvo){p.v23.usados=p.v23.usados||{};if(p.v23.usados[alvo.id])return log("Passiva "+p.nome+": já usada em "+alvo.nome+" neste combate.");p.v23.usados[alvo.id]=1}
  const r=disp0.apply(this,arguments);
  try{(p&&p.v23&&p.v23.fx||[]).forEach(f=>fx23(a,p,f,alvo))}catch(x){console.warn("v23 fx",x)}
  return r;
 };
 // passivas com efeitos de conversão (V40: valem com qualquer gatilho; o efeito já tem o momento próprio)
 const ativasCom=(a,k,evs)=>{try{return pasDe(a).filter(p=>p.v23&&p.v23.fx&&p.v23.fx.some(f=>f.k===k)&&(!evs||evs.includes(p.ev)))}catch(e){return []}};
 const fxV=(p,k)=>num((p.v23.fx.find(f=>f.k===k)||{}).v);
 // V40: "Divide o dano do aliado" protege quantos aliados o jogador marcar em combate (ou todos); sem custo extra, quem paga é quem divide
 const protegidos=(c,p)=>{const k=p.src||p.nome,L=(c.pasEscN||{})[k];if(L==="todos")return todos().filter(x=>x.lado===c.lado&&x.id!==c.id&&!x.inv).map(x=>x.id);if(Array.isArray(L))return L;const um=pasEscolhido(c,p);return um?[um]:[]};
 W.__divide40prot=protegidos;

 /* ---------- eventos ---------- */
 const pasEv_=pasEv;
 pasEv=function(a,ev,alvo,value){
  const pv=VAL23;VAL23=value;
  try{pasEv_.apply(this,arguments)}finally{VAL23=pv}
  if(!a||!souMestre||fora(a)||String(ev).startsWith("ac")&&ev.endsWith("23"))return;
  try{
   if(ev==="acertar"&&alvo&&alvo.lado!==a.lado){const m=mem(a),prev=m.ultHit;m.ultHit=alvo.id;if(prev===alvo.id)pasEv(a,"mesmoAlvo23",alvo);else if(prev)pasEv(a,"outroAlvo23",alvo)}
   acGanhos(a,ev,alvo,value);acPerdas(a,ev,alvo);
  }catch(x){console.warn("v23 ev",x)}
 };
 const ini0=pasIniCombate;
 pasIniCombate=function(){
  const guard=[];
  try{todos().forEach(c=>holders(c).forEach(h=>{(h.v23.ac.perdas||[]).includes("ap7")&&guard.push([h,num(h.st)])}))}catch(e){}
  const r=ini0.apply(this,arguments);
  try{
   const m=M_();m.m23={};delete m.prox23;
   todos().forEach(c=>{c.m23={atingidos:[],danoDe:[],hpPerdido:0,pos:c.pos,mom:c.mom&&c.mom.v};delete c.barr23;delete c.carga23;delete c.duplo23;delete c.desc23;delete c.ca23;delete c.marca23;
    pasTodas(c).forEach(p=>{if(!p.v23)return;p.v23.usados={};p.v23.stT={};p.v23.vacc=0;p.v23.gC=0;p.v23.gR=null;p.v23.got=0;delete p.v23.ativoAte;if(p.v23.holder)p.st=num(p.v23.ac.inicio)})});
   guard.forEach(([h,st])=>h.st=st);
  }catch(x){console.warn("v23 ini",x)}
  return r;
 };

 // dano: barreira, carga, marca, próximo aliado, divide, acúmulos no alvo, memória e gatilhos
 const ad0=aplicarDano;
 aplicarDano=function(t,v,tp,rec,bloq){
  if(!t||!souMestre||DIV23)return ad0.apply(this,arguments);
  rec=rec||"hp";
  const ator=(_PASATOR&&C(_PASATOR))||(typeof orb!=="undefined"&&orb.attacker)||null;
  const inimigo=ator&&ator.lado!==t.lado;
  let val=num(v);
  try{
   if(rec==="hp"&&val>0){
    if(t.barr23>0){const b=Math.min(val,t.barr23);val-=b;log(t.nome+": a barreira absorve "+b+".");delete t.barr23}
    if(inimigo&&!DOT23){
     if(ator.carga23>0){val+=ator.carga23;log(ator.nome+": +"+ator.carga23+" de carga.");delete ator.carga23}
     const px=M_().prox23;if(px&&px.lado===ator.lado&&px.de!==ator.id){val+=px.v;log(ator.nome+": +"+px.v+" (passiva de aliado).");delete M_().prox23}
     if(t.marca23&&t.marca23.lado===ator.lado&&rodada()<=t.marca23.ate)val+=t.marca23.v;
     holders(ator).forEach(h=>{const n2=num((h.v23.stT||{})[t.id]);if(!n2)return;const b=n2*(num(h.t_stDano)+num(h.v23.por&&h.v23.por.dmgAlvo));b&&(val+=b,log(ator.nome+" · "+h.nome+": +"+b+" ("+n2+" acúmulos no alvo)."))});
    }
    // divide com o protetor
    if(inimigo&&val>0){
     const prot=todos().filter(c=>c.lado===t.lado&&c.id!==t.id&&!fora(c));
     for(const c of prot){const L=ativasCom(c,"divide");const fk="divide",p=L.find(p=>protegidos(c,p).includes(t.id));if(!p)continue;const q=Math.min(fxV(p,fk),Math.ceil(val/2));if(q>0){val-=q;DIV23++;try{log(nm(c,p)+": recebe "+q+" no lugar de "+t.nome+".");ad0(c,q,tp,"hp",bloq||!DOT23) /* V40: o bloqueio de quem divide entra contra ataques e habilidades */}finally{DIV23--}}break}
    }
   }
  }catch(x){console.warn("v23 dano pre",x)}
  const hp0=t.hp&&t.hp.v,sp0=t.sp&&t.sp.v,esc0=t.esc||0,args=[t,val,tp,rec,bloq];
  const r=ad0.apply(this,args);
  try{
   const res=t[rec],perdeu=Math.max(0,(rec==="hp"?hp0:rec==="sp"?sp0:0)-(res?res.v:0)),abs=num(r&&r.abs);
   if(rec==="hp"){
    const m=t.hp.m;
    if(hp0>m/2&&t.hp.v<=m/2&&t.hp.v>0)pasEv(t,"hpMeio23",ator);
    if(hp0>m/4&&t.hp.v<=m/4&&t.hp.v>0)pasEv(t,"hpQuarto23",ator);
    if(perdeu>0)mem(t).hpPerdido=num(mem(t).hpPerdido)+perdeu;
    const mit=Math.max(0,val-perdeu-abs);
    if(inimigo&&mit>0)ativasCom(t,"bloq").forEach(p=>{const c=Math.min(fxV(p,"bloq"),mit);c>0&&(log(nm(t,p)+": o dano bloqueado vira "+c+" de cura."),aplicarCura(t,c,"hp"))});
    if(inimigo&&abs>0)ativasCom(t,"escAtk").forEach(p=>{const c=Math.min(fxV(p,"escAtk"),abs);c>0&&(log(nm(t,p)+": o escudo perdido vira "+c+" de dano em "+ator.nome+"."),ad0(ator,c,null,"hp",false))});
    if(esc0>0&&(t.esc||0)<=0)todos().filter(c=>c.lado===t.lado&&c.id!==t.id&&!fora(c)).forEach(c=>pasEv(c,"escAliado23",t));
   }
   if(rec==="sp"&&perdeu>0){pasEv(t,"spSofre23",ator,perdeu);ator&&pasEv(ator,"spCausa23",t,perdeu);
    ativasCom(t,"spEn").forEach(p=>{const c=Math.min(fxV(p,"spEn"),perdeu);if(c>0&&t.en){const o=t.en.v;t.en.v=ganhaEn(t,c);log(nm(t,p)+": +"+(t.en.v-o)+" de energia.")}})}
   if(inimigo&&(perdeu>0||abs>0)){
    const mt=mem(t),ma=mem(ator);mt.ultAtk=ator.id;mt.danoDe.includes(ator.id)||mt.danoDe.push(ator.id);
    ma.atingidos.includes(t.id)||ma.atingidos.push(t.id);
    mt.hitBy=mt.hitBy&&mt.hitBy.r===rodada()?mt.hitBy:{r:rodada(),ids:[]};mt.hitBy.ids.includes(ator.id)||mt.hitBy.ids.push(ator.id);
    if(!DOT23)todos().filter(c=>c.lado===t.lado&&c.id!==t.id&&!fora(c)&&!c.inv).forEach(c=>pasEv(c,"aliadoAtingido23",t));
    if(rec==="hp"&&!DOT23){const sp=holders(ator).reduce((s,h)=>s+num(h.v23.por&&h.v23.por.sp)*num(h.st),0);sp>0&&t.sp&&t.sp.m&&(log(ator.nome+": +"+sp+" de dano de sanidade (acúmulos)."),ad0(t,sp,null,"sp",false))}
   }
   if(DOT23&&perdeu>0){const donos=[...new Set((t.ef||[]).filter(ehDot_).map(e=>e.de23).filter(Boolean))];donos.forEach(id=>{const d=C(id);d&&!fora(d)&&pasEv(d,"dotDano23",t,perdeu)})}
  }catch(x){console.warn("v23 dano pos",x)}
  return r;
 };
 // cura: excedente
 const ac0=aplicarCura;
 aplicarCura=function(t,v,res){
  if(!t||!souMestre||(res||"hp")!=="hp")return ac0.apply(this,arguments);
  const antes=t.hp.v,max=t.hp.m,cur=(_PCURA&&C(_PCURA.de))||(_PASATOR&&C(_PASATOR))||null;
  const r=ac0.apply(this,arguments);
  try{
   const exc=antes>0?Math.max(0,antes+Math.round(num(v))-max):0;
   if(exc>0){
    pasEv(t,"sobrecura23",cur,exc);
    if(cur&&cur.lado===t.lado){
     ativasCom(cur,"conv1").forEach(p=>{const o=inimigoProx(cur);const c=Math.min(fxV(p,"conv1"),exc);o&&c>0&&(log(nm(cur,p)+": o excedente vira "+c+" de dano em "+o.nome+"."),ad0(o,c,null,"hp",false))});
     ativasCom(cur,"conv2").forEach(p=>{const o=inimigoProx(cur);const c=Math.min(fxV(p,"conv2"),exc);o&&c>0&&o.sp&&o.sp.m&&(log(nm(cur,p)+": o excedente vira "+c+" de dano de sanidade em "+o.nome+"."),ad0(o,c,null,"sp",false))});
     ativasCom(cur,"conv3").forEach(p=>{const c=Math.min(fxV(p,"conv3"),exc);if(c>0){const e=fratura(t,c);t.esc=(t.esc||0)+e;log(nm(cur,p)+": o excedente vira "+e+" de escudo em "+t.nome+".")}});
    }
    // V40: a passiva de quem recebe a cura também vale, com qualquer gatilho (a do gatilho "ao ser curado acima da vida máxima" já dispara pelo evento)
    if(cur!==t)ativasCom(t,"conv3").filter(p=>p.ev!=="sobrecura23").forEach(p=>{const c=Math.min(fxV(p,"conv3"),exc);if(c>0){const e=fratura(t,c);t.esc=(t.esc||0)+e;log(nm(t,p)+": o excedente vira "+e+" de escudo.")}});
   }
  }catch(x){console.warn("v23 cura",x)}
  return r;
 };
 // efeitos: buffs mais longos, buff recebido, DoT aplicado (marca o dono)
 const ae0=addEfeito;
 addEfeito=function(a,nome,g,dur,st,fixo){
  const ator=(_PASATOR&&C(_PASATOR))||(typeof EF_CTX!=="undefined"&&EF_CTX&&C(EF_CTX.de))||null;
  try{if(souMestre&&g==="b"&&ator&&a&&a.lado===ator.lado&&!fixo&&num(dur)>0&&ativasCom(ator,"buffMais").length){arguments[3]=num(dur)+1}}catch(x){}
  const n0=a&&a.ef?a.ef.length:0;
  const r=ae0.apply(this,arguments);
  try{
   if(souMestre&&a&&ator&&!_PASDISP){
    if(g==="b"&&ator!==a&&ator.lado===a.lado)pasEv(a,"buffRec23",ator);
    if(g==="d"&&DOTRE.test(nome)&&ator.lado!==a.lado){(a.ef||[]).filter(e=>e.nome===nome&&!e.de23).forEach(e=>e.de23=ator.id);pasEv(ator,"dotApl23",a)}
   }else if(a&&ator&&g==="d"&&DOTRE.test(nome)&&ator.lado!==a.lado){(a.ef||[]).filter(e=>e.nome===nome&&!e.de23).forEach(e=>e.de23=ator.id)}
  }catch(x){}
  return r;
 };
 // CA e custo
 const ca0=caEfetiva;
 caEfetiva=function(t){
  let r=ca0.apply(this,arguments);
  try{if(t){if(t.ca23)r-=Object.values(t.ca23).reduce((s,x)=>s+num(x),0);todos().forEach(c=>{if(c.lado===t.lado)return;holders(c).forEach(h=>{const n2=num((h.v23.stT||{})[t.id]);n2&&h.v23.por&&h.v23.por.ca&&(r-=n2*h.v23.por.ca)})})}}catch(x){}
  return r;
 };
 const ch0=custoHab;
 custoHab=function(a,h){
  let r=ch0.apply(this,arguments);
  try{if(a){if(a.desc23>0)r=Math.max(0,r-a.desc23);holders(a).forEach(x=>{x.v23.por&&x.v23.por.custo&&(r=Math.max(0,r-x.v23.por.custo*num(x.st)))})}}catch(e){}
  return r;
 };
 const cf0=pasCuraF;
 pasCuraF=function(a){let r=cf0.apply(this,arguments);try{holders(a).forEach(h=>{h.v23.por&&h.v23.por.cura&&(r+=h.v23.por.cura*num(h.st))})}catch(e){}return r};
 // DoTs: dono e tique
 ["aplicarTick","forcarDots"].forEach(fn=>{if(typeof W[fn]!=="function")return;const o=W[fn];W[fn]=function(){DOT23++;try{return o.apply(this,arguments)}finally{DOT23--}}});
 try{aplicarTick=W.aplicarTick;forcarDots=W.forcarDots}catch(e){}
 // ações: primeira da rodada, mesma habilidade, erros, críticos, limpeza de debuffs, custo usado
 const debs=()=>Object.fromEntries(todos().map(c=>[c.id,(c.ef||[]).filter(e=>e.g==="d").length]));
 function antesDaAcao(a,t){
  if(!a||!souMestre||fora(a))return;
  const m=mem(a);
  if(!(m.acoesR&&m.acoesR.r===rodada()&&m.acoesR.n>0)&&m.primR!==rodada()){m.primR=rodada();pasEv(a,"primeira23",t&&t.lado!==a.lado?t:null)}
 }
 function limpeza(a,antes){
  try{if(!a||!souMestre)return;const depois=debs();Object.entries(antes).forEach(([id,n])=>{const c=C(id);c&&c.lado===a.lado&&num(depois[id])<n&&pasEv(a,"limpou23",c)})}catch(e){}
 }
 const ea0=executarAtaque0;
 executarAtaque0=function(o){
  const a=o&&C(o.de),t=o&&C(o.alvo);
  if(!a||!souMestre)return ea0.apply(this,arguments);
  antesDaAcao(a,t);
  if(t&&t.lado!==a.lado){const mt=mem(t);mt.ultAtk=a.id;const ma=mem(a);ma.atacouR===rodada()||(ma.atacouR=rodada(),ma.atacouIds=[]);ma.atacouIds.includes(t.id)||ma.atacouIds.push(t.id)}
  const dup=a.duplo23&&o.acao==="basico"&&o.ok;
  const pc=CRIT23;CRIT23=!!(o.ok&&o.crit);
  let r;try{r=ea0.apply(this,arguments)}finally{CRIT23=pc}
  try{
   const m=mem(a);if(t&&t.lado!==a.lado)m.alvoAnt=t.id;if(o.acao==="basico")m.armaTurno=1;
   if(o.ok&&o.crit){m.critT=M_().turn21||0;t&&pasEv(t,"critRec23",a)}
   if(t&&!o.ok&&t.lado!==a.lado)todos().filter(c=>c.lado===t.lado&&c.id!==t.id&&!fora(c)&&!c.inv).forEach(c=>pasEv(c,"aliadoErrado23",t));
   if(dup){delete a.duplo23;const o2=inimigoProx(a,t);if(o2){let d=0;try{d=Math.round(rolar(String(o.dano||"0")).t)}catch(e){d=Math.round(num(o.dano))}d>0&&(log(a.nome+": o golpe atinge também "+o2.nome+"."),aplicarDano(o2,d,o.tipo||null,"hp",false))}}
  }catch(x){console.warn("v23 ataque",x)}
  return r;
 };
 const eh0=executarHab0;
 executarHab0=function(e){
  const a=e&&C(e.de);
  if(!a||!souMestre||e._cont)return eh0.apply(this,arguments);
  antesDaAcao(a,(e.alvos||[]).map(x=>C(x.id)).find(t=>t&&t.lado!==a.lado));
  const m=mem(a);
  if(m.ultHab===e.i)pasEv(a,"repete23",null);
  let custo=0;try{custo=custoHab(a,(a.habs||[])[e.i]||{})}catch(x){}
  m.ultCusto=custo; // V40: o reembolso de energia lê o custo da habilidade que está sendo usada
  const antes=debs(),en0=a.en&&a.en.v;
  (e.alvos||[]).forEach(x=>{const t=C(x.id);if(t&&t.lado!==a.lado){mem(t).ultAtk=a.id}});
  const pc=CRIT23;CRIT23=(e.alvos||[]).some(x=>x.ok&&x.crit);
  let r;try{r=eh0.apply(this,arguments)}finally{CRIT23=pc}
  try{
   m.ultHab=e.i;M_().seq23=(M_().seq23||0)+1;m.ultHabSeq=M_().seq23;m.ultCusto=custo;m.habTurno=1;
   if(a.desc23>0)delete a.desc23;
   (e.alvos||[]).forEach(x=>{const t=C(x.id);if(!t||t.lado===a.lado)return;m.alvoAnt=t.id;if(x.ok&&x.crit){m.critT=M_().turn21||0;pasEv(t,"critRec23",a)}if(!x.ok)todos().filter(c=>c.lado===t.lado&&c.id!==t.id&&!fora(c)&&!c.inv).forEach(c=>pasEv(c,"aliadoErrado23",t))});
   limpeza(a,antes);
  }catch(x){console.warn("v23 hab",x)}
  return r;
 };
 if(typeof executarCura0==="function"){const ec0=executarCura0;executarCura0=function(e){const a=e&&C(e.de);if(!a||!souMestre)return ec0.apply(this,arguments);antesDaAcao(a);const antes=debs();const r=ec0.apply(this,arguments);limpeza(a,antes);return r}}
 const ut0=usarTalento;
 usarTalento=function(a,t,o){if(!a||!souMestre)return ut0.apply(this,arguments);antesDaAcao(a);const antes=debs();const r=ut0.apply(this,arguments);limpeza(a,antes);return r};
 const as0=ativarSuprema;
 ativarSuprema=function(a){const r=as0.apply(this,arguments);try{if(a&&souMestre){mem(a).supR=rodada();todos().filter(c=>c.lado===a.lado&&c.id!==a.id&&!fora(c)&&!c.inv).forEach(c=>pasEv(c,"aliadoSup23",a))}}catch(x){}return r};
 const rg0=registrar;
 registrar=function(a,e,o){const r=rg0.apply(this,arguments);try{if(souMestre&&a&&e&&e.cat&&e.cat!=="livre"){const m=mem(a);m.acoesR=m.acoesR&&m.acoesR.r===rodada()?m.acoesR:{r:rodada(),n:0};m.acoesR.n++;const ids=agiram();ids.includes(a.id)||ids.push(a.id);const px=M_().prox23;px&&px.lado===a.lado&&px.de!==a.id&&px.armado&&delete M_().prox23;px&&px.de===a.id&&(px.armado=1)}}catch(x){}return r};
 const iv0=inicioDaVez;
 inicioDaVez=function(a){try{if(a&&souMestre){const m=mem(a);m.habTurnoAnt=!!m.habTurno;m.habTurno=0;m.armaTurno=0;m.gastouEnTurno=0;m.alvoTurnoAnt=m.alvoAnt||null}}catch(x){}return iv0.apply(this,arguments)};
 const ce0=checarEnergia;
 checarEnergia=function(a,ant){const r=ce0.apply(this,arguments);try{if(a&&a.en&&souMestre&&num(ant)>a.en.v){mem(a).gastouEnTurno=1;acGanhos(a,"gastoEn23",null,num(ant)-a.en.v);num(ant)>=0&&a.en.v<0&&pasEv(a,"enNeg23",null)}}catch(x){}return r};
 // trocas de linha, momento gasto e invocações: comparação a cada gravação
 const cm0=commit;
 commit=function(){
  try{if(souMestre&&!W.__v23cm){W.__v23cm=1;try{todos().forEach(c=>{const m=mem(c);
   if(m.pos!==undefined&&m.pos!==c.pos&&!fora(c)){pasEv(c,"linha23",null)}m.pos=c.pos;
   const mv=c.mom&&c.mom.v;if(m.mom!=null&&mv!=null&&mv<m.mom&&!fora(c))pasEv(c,"momento23",null);m.mom=mv;
   if(c.inv){const vivo=!fora(c),d=typeof donoDe==="function"&&donoDe(c);if(d){if(m.invVivo===undefined&&vivo)pasEv(d,"invoca23",c);if(m.invVivo===true&&!vivo)pasEv(d,"invCai23",c)}m.invVivo=vivo}
  })}finally{W.__v23cm=0}}}catch(x){console.warn("v23 commit",x)}
  return cm0.apply(this,arguments);
 };
 // painel: gastar acúmulos, postura, aliado escolhido, acúmulos no alvo
 const pp0=pasPainel;
 pasPainel=function(a){
  let h=pp0.apply(this,arguments);
  try{
   const L=pasTodas(a).filter(p=>p.v23);if(!L.length||!h)return h;
   const dono=souMestre||meu()&&meu().id===a.id;if(!dono)return h;
   let add="";
   L.forEach(p=>{const v=p.v23,k=esc(p.src||p.nome);
    if(v.holder&&v.gasta&&num(p.st)>0)add+=`<div class="pas-it2"><b>${esc(p.nome)}</b> <button class="b sm" data-v23gasta="${esc(a.id)}|${k}">Gastar ${num(p.st)} acúmulo(s)</button><small style="display:block">${esc((GASTA.find(x=>x[0]===v.gasta.tipo)||[0,""])[1].replace("{v}",v.gasta.v))} por acúmulo</small></div>`;
    if(v.holder&&v.ac.local!=="self"){const T=Object.entries(v.stT||{}).filter(([,n])=>n>0).map(([id,n])=>{const c=C(id);return c?esc(c.nome)+" "+n:""}).filter(Boolean);add+=`<div class="pas-it2"><b>${esc(p.nome)}</b> <small>acúmulos nos alvos: ${T.join(" · ")||"nenhum"}</small></div>`}
    if(v.post&&v.post.ix===0){const ops=L.filter(x=>x.v23.post&&x.v23.post.k===v.post.k);const cur=num((a.post23||{})[v.post.k]);add+=`<label class="fld" style="margin:4px 0"><span>Postura de ${esc(p.nome.replace(/ \(\d+\)$/,""))}</span><select data-v23post="${esc(a.id)}|${esc(v.post.k)}">${ops.map(x=>`<option value="${x.v23.post.ix}" ${x.v23.post.ix===cur?"selected":""}>${esc(x.v23.post.nome)}</option>`).join("")}</select></label>`}
    const temDiv=(v.fx||[]).some(f=>f.k==="divide");
    if(temDiv){const Ls=todos().filter(c=>c.id!==a.id&&!c.inv&&c.lado===a.lado),cur=protegidos(a,p),tod=(a.pasEscN||{})[p.src||p.nome]==="todos",k=esc(a.id)+"|"+esc(p.src||p.nome);
     add+=`<div class="pas-it2 div40"><b>${esc(p.nome)}</b> <small>aliados protegidos${cur.length?"":" (marque quem a passiva protege)"}</small><div class="div40l"><label class="tal"><input type="checkbox" data-div40="${k}|*" ${tod?"checked":""}> Todos os aliados</label>${Ls.map(c=>`<label class="tal"><input type="checkbox" data-div40="${k}|${esc(c.id)}" ${tod||cur.includes(c.id)?"checked":""} ${tod?"disabled":""}> ${esc(c.nome)}</label>`).join("")}</div></div>`}
    const precisaVinc=[p.cond,...(v.conds||[])].some(c=>/^vinculo/.test(c||""))&&!temDiv;
    if(precisaVinc){const sel=pasEscolhido(a,p),Ls=todos().filter(c=>c.id!==a.id&&!c.inv&&c.lado===a.lado);add+=`<label class="fld" style="margin:4px 0"><span>Aliado escolhido · ${esc(p.nome)}${sel?"":" (escolha para a passiva funcionar)"}</span><select data-pasesc="${esc(a.id)}|${esc(p.src||p.nome)}"><option value="">—</option>${Ls.map(c=>`<option value="${esc(c.id)}" ${c.id===sel?"selected":""}>${esc(c.nome)}</option>`).join("")}</select></label>`}
    if(v.canal){const at=num(v.ativoAte)>=rodada();add+=`<div class="pas-it2"><b>${esc(p.nome)}</b> <small>${at?"canalizada até a rodada "+v.ativoAte:"use Ativar para canalizar ("+v.canal+" rodada(s))"}</small></div>`}
   });
   if(add)h=h.replace(/<\/div>\s*$/,add+"</div>");
  }catch(x){console.warn("v23 painel",x)}
  return h;
 };
 function gastar(a,src){
  const h=holders(a).find(x=>(x.src||x.nome)===src);if(!h||!h.v23.gasta)return;
  const n=num(h.st);if(n<=0)return;const g2=h.v23.gasta,v=g2.v*n,nmx=nm(a,h);
  h.st=0;log(a.nome+" gasta "+n+" acúmulo(s) de "+h.nome+".");
  if(g2.tipo==="danoHab"||g2.tipo==="dano"){a.carga23=num(a.carga23)+v;log(nmx+": +"+v+" de dano no próximo "+(g2.tipo==="danoHab"?"golpe de habilidade":"ataque")+".")}
  else if(g2.tipo==="alvo"){const t=(a._pasAlvo&&C(a._pasAlvo))||inimigoProx(a);t&&(log(nmx+": "+v+" de dano em "+t.nome+"."),aplicarDano(t,v,null,"hp",false))}
  else if(g2.tipo==="en"&&a.en){const o=a.en.v;a.en.v=ganhaEn(a,v);log(nmx+": +"+(a.en.v-o)+" de energia.")}
  else if(g2.tipo==="hp")aplicarCura(a,v,"hp");
  else if(g2.tipo==="esc"){const e=fratura(a,v);a.esc=(a.esc||0)+e;log(nmx+": +"+e+" de escudo.")}
  pasEv(a,"acPerde23",null,n);
 }
 V23.gastar=gastar;
 document.addEventListener("click",ev=>{
  const b=ev.target.closest&&ev.target.closest("[data-v23gasta]");if(!b)return;
  ev.preventDefault();ev.stopPropagation();
  const [id,src]=b.dataset.v23gasta.split("|"),a=C(id);if(!a)return;
  if(souMestre){typeof emLote==="function"?emLote(()=>gastar(a,src)):gastar(a,src);commit()}else pedir({alvo:a.id,op:"v23gasta",src});
 },true);
 document.addEventListener("change",ev=>{
  const s=ev.target.closest&&ev.target.closest("[data-v23post]");if(!s)return;
  const [id,k]=s.dataset.v23post.split("|"),a=C(id);if(!a)return;
  if(souMestre){a.post23=Object.assign({},a.post23,{[k]:num(s.value)});log(a.nome+": postura trocada.");commit()}else pedir({alvo:a.id,op:"v23post",k,v:num(s.value)});
 },true);
 const ep0=executarPedido0;
 executarPedido0=function(p){
  if(p&&(p.op==="v23gasta"||p.op==="v23post")){const a=C(p.de);if(!a||p.de!==p.alvo)return;if(p.op==="v23gasta")gastar(a,String(p.src||""));else{a.post23=Object.assign({},a.post23,{[String(p.k)]:num(p.v)});log(a.nome+": postura trocada.")}return commit()}
  return ep0.apply(this,arguments);
 };
 const cl0=classificar;
 classificar=function(a,e){return e&&(e.op==="v23gasta"||e.op==="v23post")?{cat:"livre"}:cl0.apply(this,arguments)};
 const rs0=pasResumo;
 RS0=rs0;
 pasResumo=function(p){return p&&p.v23?resumo23(p):rs0.apply(this,arguments)};
 // rótulos na lista de gatilhos e condições da mesa
 try{
  listasMesa();
 }catch(x){}
 // editor da mesa: passivas V23 ficam somente leitura, para não perder acúmulos e condições
 if(typeof pasItem==="function"){const pi0=pasItem;pasItem=function(p,i){if(p&&p.v23){const v=p.v23,st=v.holder?`<small>Acúmulos agora: ${num(p.st)}/${num(p.stMax)}${v.ac.local!=="self"?" · no alvo":""}</small>`:"";return `<div class="pas-it2 v23-it"><b>${esc(p.nome)}</b><p>${esc(resumo23(p))}</p>${st}<small>Edite o texto na ficha para manter acúmulos, condições e limites.</small><button class="b sm" data-pasdel="${i}">Desativar</button></div>`}return pi0.apply(this,arguments)}}
 // contador de acúmulos no cartão e no alvo
 function selos(){
  try{
   document.querySelectorAll("button.tok[data-c]").forEach(bt=>{
    const c=C(bt.dataset.c);if(!c)return;
    const L=[];
    holders(c).forEach(h=>{if(h.v23.ac.local==="self"&&num(h.st)>0)L.push(["❖ "+h.nome.replace(/ \(\d+\)$/,"")+" "+num(h.st)+"/"+num(h.stMax),h.nome])});
    todos().forEach(o=>{if(o.lado===c.lado)return;holders(o).forEach(h=>{const n=num((h.v23.stT||{})[c.id]);n&&L.push(["◆ "+n+"/"+num(h.stMax),o.nome+" · "+h.nome])})});
    let box=bt.querySelector(".v23-selos");
    const html=L.map(([t,ti])=>`<span class="v23-badge" title="${esc(ti)}">${esc(t)}</span>`).join("");
    if(!L.length){box&&box.remove();return}
    if(!box){box=document.createElement("span");box.className="v23-selos";(bt.querySelector(".trec")||bt).appendChild(box)}
    box.innerHTML!==html&&(box.innerHTML=html);
   });
  }catch(x){}
 }
 V23.selos=selos;
 const rd0=render;
 render=function(){const r=rd0.apply(this,arguments);selos();return r};
 try{W.render=render}catch(x){}
 V23.mesa=1;
}

/* ============================ BALANÇO ============================ */
const DEGRAU={dano:[5,10,15],sp:[5,10,15],dmgAlvo:[5,10,15],red:[2,4,6],acerto:[1,2,4],esquiva:[1,2,4],cura:[4,8,12],escGanho:[4,8,12],custo:[4,8,12],ca:[2,4,5]};
function custoTeto(tipo,total){const d=DEGRAU[tipo]||DEGRAU.dano;total=Math.abs(num(total));if(!total)return 0;for(let i=0;i<3;i++)if(total<=d[i])return i+1;return 4}
V23.custoTeto=custoTeto;
const LIMW={limC:2,limR:1,porAlvo:1,custo:1,cd:1,res:1};
const AGW={valor:1,dyn:1};
const APW=Object.fromEntries(PERDA.map(x=>[x[0],x[2]]));
function pesoGat(label,ev){
 const n=N(label||"");
 const g=GAT.find(x=>N(x[1])===n);if(g)return g[2];
 try{if(typeof GATILHOS!=="undefined"&&Array.isArray(GATILHOS)){const o=GATILHOS.find(x=>Array.isArray(x)&&N(x[1])===n);if(o)return num(o[2])}}catch(e){}
 const D={sempre:0,turno:0,fimturno:0,acertar:1,atingido:1,hab:1,curar:1,abate:2,critico:2,errar:2,suprema:2,inicioCombate:2,aliadoCai:2,inimigoCai:1,talento:1};
 return D[ev]!=null?D[ev]:1;
}
function pesoCnd(k){
 const c=CND.find(x=>x[0]===k);if(c)return c[2];
 if(V23.condPeso){const w=V23.condPeso(k);if(w!=null)return w}
 const b=String(k).split(":")[0];if(b==="acN"||b==="alvoAcN")return 1;if(b==="resEn"||b==="resSp")return 0;
 try{const o=(W.V20&&V20.conditions||[]).find(x=>x[0]===k);if(o)return num(o[2])}catch(e){}
 return 1;
}
function custoCampos(c){
 if(!c)return 0;let s=0;const v=k=>{const x=c[k];if(x==null||x==="")return 0;const n=num(x);return n||(String(x).trim()?5:0)};
 if(v("dano"))s+=Math.ceil(v("dano")/5);
 if(v("acerto"))s+=Math.abs(v("acerto"));if(v("desvio"))s+=Math.abs(v("desvio"));
 if(v("red")>0)s+=Math.ceil(v("red")/3);
 if(v("cura"))s+=Math.ceil(v("cura")/4);
 if(v("rES"))s+=Math.ceil(v("rES")/6);if(v("rHP"))s+=Math.ceil(v("rHP")/5);
 if(v("rEN"))s+=Math.ceil(v("rEN")/4);if(v("rSP"))s+=Math.ceil(v("rSP")/4);
 if(v("dmg"))s+=Math.ceil(v("dmg")/5);
 if(c.gEf)s+=Math.max(1,num(c.gQtd)||1);
 if(v("pur"))s+=v("pur");if(c.cdRed)s+=1;if(c.rMO)s+=3;
 if(c.crit)s+=2;if(c.vant)s+=2;
 const al=[c.rAlvo,c.gAlvo,c.dmgA];if(al.some(x=>/^(aliados|inimigos)$/.test(x||"")))s+=2;else if(al.includes("aliado"))s+=1;
 return s;
}
function custoFx(L){return (L||[]).reduce((s,f)=>{const d=FXK[f.k];if(!d)return s;const ref=d[4];if(typeof d[3]==="function")return s+d[3](f);let c=d[3]*(ref>0&&f.v>ref?Math.ceil(f.v/ref):1);if(f.k==="armazena"){f.fr>=.5&&c++;num(f.n)>2&&c++;num(f.tot)>3*num(f.v)&&c++}return s+c},0)}
V23.custoFx=custoFx;
const PROIBIDO=[[/dobr(a|ar) o dano|dano em dobro|dano dobrado/,"11","Dobrar o dano equivale a percentual. Use um valor fixo."],[/(?<!guarda )metade d[oa] (dano|cura|escudo)|(\d+) ?%/,"11","Frações e percentuais viram “até X”."],[/reviv|traz(er)? .{0,20}de volta/,"3","Reviver é exclusivo de habilidade ativa."],[/turno extra a cada|ganha um turno extra/,"3","Turno extra garantido não pode ser passivo."],[/nao pode ser alvo|imune a habilidades/,"3","Imunidade permanente não cabe em passiva."],[/(esquiva|desvia|desvio) com (poder|espirito|inteligencia|forca|constituicao|percepcao)/,"10","O desvio sempre usa o próprio atributo."],[/vantagem em todas/,"9","Vantagem precisa de condição."],[/acumula infinitamente|sem limite de acumulos/,"6","Todo acúmulo precisa de teto."],[/(ignora|anula|remove) a fraqueza/,"2","A passiva não anula a fraqueza da origem."]];
function proibidos(t){const n=N(t);return PROIBIDO.filter(([re])=>re.test(n)).map(([,r,m])=>[r,m])}
V23.proibidos=proibidos;
function nivelDe(b,E,erros){return erros?"proibida":b<1?"vazia":b<=E-1?"fraca":b<=E?"equilibrada":b<=E+1?"forte":"acima"}
function balanco(texto){
 if(!V23._legacy&&W.guiaPas){try{guiaPas.ler("Sempre ativa: +1 de dano.","x",0)}catch(e){}}
 const legacy=V23._legacy||(()=>({l:[],nao:[]}));
 const r=read23(texto,"Balanço",0,legacy),m=r.meta||{},A=[];
 let gat=0,conds=new Set(),lim=0,ac=0,poder=0;
 (m.trig||[]).forEach(t=>{const proprio=t.fx.length&&!Object.keys(t.campos||{}).length&&t.fx.every(f=>/^(conv1|conv2|conv3|bloq|escAtk|spEn)$/.test(f.k));proprio||(gat=Math.max(gat,pesoGat(t.gl,t.ev)));t.conds.forEach(c=>conds.add(c));poder+=custoCampos(t.campos)+custoFx(t.fx)});
 r.l.filter(p=>p.v23&&!p.v23.holder&&!p.v23.post&&!p.v23.defeito&&!p.v23.canal).forEach(p=>{if(!(m.trig||[]).length){gat=Math.max(gat,pesoGat(p.v23.gl,p.ev));p.cond&&conds.add(p.cond);(p.v23.conds||[]).forEach(c=>conds.add(c));poder+=custoCampos(p)+custoFx(p.v23.fx)}});
 const L=m.lim||{};Object.keys(LIMW).forEach(k=>{if(L[k])lim+=LIMW[k]});
 if(L.ori&&V23.custoPeso)lim+=V23.custoPeso(L.ori);
 if(m.post){lim+=1;m.post.forEach(([,corpo])=>{const ef=lerEfeitos(corpo),pa=payloadAntigo(ef.resto,legacy);poder+=custoCampos(pa.campos)+custoFx(ef.fx)})}
 if(m.defeito&&Object.keys(m.defeito).length){const mx=Math.max(...Object.values(m.defeito).map(x=>Math.abs(num(x))));lim+=mx>2?2:1}
 if(m.canal)lim+=2;
 const h=r.l.find(p=>p.v23&&p.v23.holder);
 if(h){
  const v=h.v23,a=v.ac,teto=num(h.stMax);
  (a.ganhos||[]).forEach(g=>{if(!g.ag3)gat=Math.max(gat,pesoGat(g.gl,g.ev));(g.conds||[]).forEach(c=>conds.add(c))});
  if(a.valor)ac+=1;if(a.dyn)ac+=1;if(a.inicio)ac-=1;if(a.critDobra)poder+=1;
  (a.perdas||[]).forEach(k=>ac+=APW[k]||0);if(a.local==="alvo1")ac+=1;
  const por=v.por||{};if(Object.keys(por).length){ac+=1;Object.entries(por).forEach(([k,x])=>{const c=custoTeto(k,x*teto);poder+=c;c>3&&A.push(["6",(BONL[k]||k)+" passa do teto da tabela de acúmulos."])})}
  if(v.pat){ac+=1;if(v.pat.campos)poder+=custoCampos(v.pat.campos)+custoFx(v.pat.fx);if(v.pat.dobra)Object.entries(por).forEach(([k,x])=>poder+=custoTeto(k,x*teto))}
  if(h.stModo==="cheio"){ac+=1;poder+=custoCampos(h)+custoFx(v.fx)}
  if(v.gasta){ac+=1;const t=/^(danoHab|dano|alvo)$/.test(v.gasta.tipo)?"dano":"cura";poder+=custoTeto(t,v.gasta.v*teto)}
  if(((por.acerto||0)*teto)>4||((por.esquiva||0)*teto)>4)A.push(["6","Acerto e esquiva por acúmulo param em +4 no teto."]);
 }
 const cw=Math.min(3,[...conds].reduce((s,c)=>s+pesoCnd(c),0));
 const limite=Math.min(6,2+gat+cw+lim+ac);
 const E=proibidos(texto);
 r.nao.forEach(x=>A.push(["14","A mesa não entendeu: "+x]));
 return {poder,limite,cond:cw,gat,E,A,nivel:nivelDe(poder,limite,E.length),leitura:r};
}
V23.balanco=balanco;

/* ============================ CRIAÇÃO ============================ */
const CG23=["Acúmulos","Memória","Ritmo","Equipe"];
const CG_MAP={Acúmulos:"Acúmulos",Memória:"Memória",Ritmo:"Ritmo",Recursos:"Você",Estado:"Você",Alvo:"O alvo",Equipe:"Equipe"};
const MODELOS=[
 ["Ritmo de Combate","lutador","Cada acerto aumenta o dano; parar de acertar esfria.","A cada golpe certeiro o corpo encontra o ritmo da luta.","Acúmulos (até 5): ganha 1 ao acertar um ataque; perde 1 no fim de um turno em que não ganhou. Por acúmulo: +2 de dano."],
 ["Pele de Pedra","tanque","Cada golpe recebido endurece a pele; no máximo, defesa extra.","Os golpes deixam marcas que viram couraça.","Acúmulos (até 4): ganha 1 ao ser atingido. Por acúmulo: -1 no dano recebido. Com 4 ou mais acúmulos: aplica Aumento de defesa I."],
 ["Colheita","caçador","Cada inimigo derrotado deixa o próximo golpe mais forte.","Cada presa abatida alimenta a próxima caçada.","Acúmulos (até 5): ganha 1 ao derrotar um inimigo. Por acúmulo: +3 de dano."],
 ["Terceiro Golpe","duelista","Três acertos seguidos no mesmo alvo explodem em dano.","O terceiro corte sempre acha a brecha aberta pelos dois primeiros.","Acúmulos (até 3): ganha 1 ao acertar um ataque; ficam no alvo, um por vez. Ao juntar 3 acúmulos: causa 8 de dano no alvo e zera."],
 ["Último Fôlego","sobrevivente","Com 1/4 do HP, uma vez por combate, escudo e defesa.","Quando tudo parece perdido, o corpo se recusa a cair.","Ao ficar com 1/4 do HP ou menos: ganha 12 de escudo; aplica Aumento de defesa I por 2 rodadas. 1x por combate."],
 ["Olho por Olho","vingador","Mais dano contra quem te acertou por último.","Quem bate primeiro descobre que a conta volta.","Sempre ativa (contra o último inimigo que te atacou): +4 de dano."],
 ["Dupla Perfeita","parceiro","Contra alvo que um aliado acertou nesta rodada: acerto e ricochete.","Dois ataques, um mesmo alvo, nenhuma saída.","Ao acertar um ataque (contra alvo atingido por um aliado nesta rodada): +1 de acerto; causa 5 de dano em outro inimigo."],
 ["Transbordar","curandeiro","A cura que passa da vida máxima vira escudo.","A cura que não cabe no corpo vira proteção.","Ao ser curado acima da vida máxima: a cura acima da vida máxima vira escudo, até 10."],
 ["Colheita de Sangue","hemomante","Aplicar um DoT devolve vida, uma vez por rodada.","Cada ferida aberta alimenta quem a abriu.","Ao aplicar um DoT: recupera 3 de HP. 1x por rodada."],
 ["Detonação","atirador de DoT","Contra alvo com 2 ou mais debuffs, detona os DoTs.","As toxinas acumuladas esperam só um gatilho.","Ao acertar um ataque (contra alvo com 2 ou mais debuffs): detona os DoTs do alvo. 1x por alvo em cada combate."],
 ["Postura do Guardião","defensor","No início do combate escolha atacar ou guardar.","O escudo sobe ou a lâmina avança: a escolha é feita antes do primeiro golpe.","Postura: escolha no início do combate: Ataque (+4 de dano) ou Guarda (reduz o dano recebido em 3)."],
 ["Fome de Poder","mago","Cada habilidade carrega um acúmulo; gaste tudo num golpe.","A magia que não é usada pesa nas mãos até ser liberada.","Acúmulos (até 6): ganha 1 ao usar uma habilidade. Pode gastar os acúmulos: +2 de dano na próxima habilidade por acúmulo gasto."],
 ["Primeira Impressão","assassino","Primeira ação da rodada contra quem ainda não agiu: golpe mais forte.","O primeiro golpe chega antes de o inimigo entender a luta.","Na sua primeira ação de cada rodada (contra alvo que ainda não agiu nesta rodada): o próximo ataque causa +6."],
 ["Âncora","suporte","Divide o dano que o aliado escolhido recebe.","Enquanto o outro estiver de pé, a dor é dividida.","Sempre ativa (enquanto o aliado escolhido estiver de pé): divide com você o dano que o aliado escolhido recebe, até 8 por golpe."]
].map(([nome,estilo,d,narr,regra],i)=>({g:"V23",k:"v23_"+i,nome,d:estilo+" · "+d,ic:"❖",narr,pas:{regra21:regra}}));
V23.modelos=MODELOS;
const FXG={"Conversões":["conv1","conv2","conv3","bloq","escAtk","roubo","spEn"],"Reações":["contra","divide","barreira","armazena"],"No ataque":["carga","ricochete","duplo","spDano","caAlvo","marca","rouba","prolonga","detona"],"Na equipe":["escFerido","buffMais","puxa","curaFerido","proxAliado"],"Recursos":["reembolso","descHab","cdTal","momento","tiraDot","troca"]};
const LIMTXT={c1:"1x por combate.",r1:"1x por rodada.",alvo1:"1x por alvo em cada combate.",canal:"Canalizar: gasta a ação principal para ligar por 2 rodadas.",mestre:"Aprovação do mestre."};
const DEFT={esquiva:"de esquiva",acerto:"de acerto",dano:"de dano",recebido:"de dano recebido"};
function acDe(r){return r.ac23||(r.ac23={on:false,teto:5,ganho:"gat",valT:"causa",valS:10,perda:"",local:"self",bon:"dano",bonV:2,bon2:"",bon2V:1,pat:0,dobra:false,gasta:"",gastaV:2,crit:false,inicio:0,aliado:false})}
const minus=s=>String(s||"").charAt(0).toLowerCase()+String(s||"").slice(1);
function frasesAc(r,cabGanho){
 const a=acDe(r),out=[],g=[];
 if(a.ganho==="gat")g.push("ganha 1 "+(cabGanho?minus(cabGanho):"no início do seu turno"));
 else if(a.ganho==="turno")g.push("ganha 1 no início do seu turno");
 else if(a.ganho==="valor"){const v=VAL.find(x=>x[0]===a.valT)||VAL[0];g.push("ganha 1 a cada "+Math.max(1,num(a.valS))+" "+v[1])}
 else if(a.ganho==="inimigos")g.push("ganha 1 igual ao número de inimigos vivos");
 else if(a.ganho==="debuffs")g.push("ganha 1 igual ao número de debuffs no alvo");
 else{const og=GAT.find(x=>x[0]===a.ganho);og&&g.push("ganha 1 "+minus(og[1]))}
 a.aliado&&g.push("ganha 1 quando um aliado age");
 a.crit&&g.push("dobra em crítico");
 num(a.inicio)>0&&g.push("começa com "+Math.min(num(a.inicio),num(a.teto)));
 a.perda&&g.push((PERDA.find(x=>x[0]===a.perda)||[0,""])[1]);
 a.local==="alvo"&&g.push("ficam no alvo");a.local==="alvo1"&&g.push("ficam no alvo, um por vez");
 out.push("Acúmulos (até "+Math.max(1,Math.min(10,num(a.teto)))+"): "+g.join("; ")+".");
 const bons=[[a.bon,a.bonV],[a.bon2,a.bon2V]].filter(([k,v])=>k&&num(v)>0).map(([k,v])=>BON.find(b=>b[0]===k)[1].replace("{v}",num(v)));
 bons.length&&out.push("Por acúmulo: "+bons.join(", ")+".");
 a.dobra&&num(a.pat)>0&&out.push("Com "+num(a.pat)+" ou mais acúmulos: os bônus dobram.");
 a.gasta&&num(a.gastaV)>0&&out.push("Pode gastar os acúmulos: "+GASTA.find(x=>x[0]===a.gasta)[1].replace("{v}",num(a.gastaV))+" por acúmulo gasto.");
 return out;
}
function limFrases(r){
 const L=r.lim23||[],o=[];
 L.forEach(k=>{if(LIMTXT[k])o.push(LIMTXT[k])});
 if(L.includes("defL")||L.includes("defP")){const v=L.includes("defP")?4:2,t=r.def23||"esquiva";o.push("Defeito: "+(t==="recebido"?"+":"-")+v+" "+DEFT[t]+".")}
 if(L.includes("res"))o.push("Só com "+Math.max(1,num(r.res23)||20)+" ou mais de energia.");
 return o;
}
// gatilhos, grupos, textos e condições nas listas da criação
function listasGuia(){
 const T=W.__V23T||{},CN=V20.conditions;
 GAT.forEach(([k,l,w,grp,txt])=>{GATILHOS.some(x=>x[0]===k)||GATILHOS.push([k,l,w]);try{GAT_TXT[k]=txt}catch(e){}
  const G=T.GAT_GRUPOS;if(G&&grp){let g=G.find(x=>x[0]===grp);g||(G.push(g=[grp,[]]));g[1].includes(k)||g[1].push(k)}});
 CND.forEach(([k,l,w,grp])=>{CN.some(x=>x[0]===k)||CN.push([k,l,w,CG_MAP[grp]||grp])});
}
function instalarGuia(){
 if(W.orbMesa||W.__v23guia||typeof GATILHOS==="undefined"||!Array.isArray(GATILHOS)||!W.__V23T||typeof telaPassiva!=="function")return;
 if(!W.V20||!V20.conditions||!W.__PM)return;
 W.__v23guia=1;
 const T=W.__V23T,CN=V20.conditions;
 // gatilhos, grupos e textos
 listasGuia();
 W.__V23CG=CG23;
 // modelos
 MODELOS.forEach(m=>{W.__PM.some(x=>x.k===m.k)||W.__PM.push(m)});
 try{if(W.guiaPas&&!guiaPas.__v23){const rs=RS0=guiaPas.resumo;guiaPas.resumo=p=>p&&p.v23?resumo23(p):rs(p);guiaPas.__v23=1}}catch(e){}
 T.PAS_GRUPOS&&!T.PAS_GRUPOS.some(g=>g[0]==="V23")&&T.PAS_GRUPOS.splice(1,0,["V23","Acúmulos e combos","❖"]);
 // texto da ficha
 const tx0=textoPassiva;
 textoPassiva=function(a){
  const r=pasDe(a);if(r.regra21)return tx0.apply(this,arguments);
  let out=tx0.apply(this,arguments);
  try{
   const extra=(r.cnd23||[]).filter(k=>k&&k!==r.cnd).map(k=>(CN.find(c=>c[0]===k)||[0,""])[1]).filter(Boolean);
   const cl=(CN.find(c=>c[0]===r.cnd)||[0,""])[1];
   if(extra.length&&cl)out=out.replace("("+cl,"("+[cl,...extra].join(", "));
   const ac=acDe(r),corpo=out.replace(/^PASSIVA\.\s*/,"");
   let pre=[],pos=[];
   if(ac.on){
    const ci=corpo.indexOf(": "),cab=ci>0?corpo.slice(0,ci):"",resto=ci>0?corpo.slice(ci+2):corpo;
    const cabG=/^sempre ativa/i.test(cab)?"":cab;
    pre=frasesAc(r,cabG);
    let principal=corpo;
    const vazio=/^(\.|…)/.test(resto.trim())||!resto.trim();
    if(vazio)principal=resto.replace(/^\.\s*/,"");
    else if(num(ac.pat)>0&&!ac.dobra)principal="Com "+num(ac.pat)+" ou mais acúmulos: "+resto;
    out="PASSIVA. "+pre.join(" ")+(principal.trim()?" "+principal.trim():"");
   }
   pos=limFrases(r);
   if(pos.length)out=out.replace(/\s*$/,"")+" "+pos.join(" ");
   r.txt=out;
  }catch(x){console.warn("v23 texto",x)}
  return out;
 };
 // balanço
 const av0=avaliarPassiva;
 avaliarPassiva=function(a){
  let o,liv=null,r0=null;
  try{r0=pasDe(a);if(r0&&!r0.regra21&&r0.livre){const sp=String(r0.livre).split(/\s*;\s*/),keep=sp.filter(x=>!lerEfeitos(x).fx.length);if(keep.length!==sp.length){liv=r0.livre;r0.livre=keep.join("; ")}}}catch(x){}
  try{o=av0.apply(this,arguments)}finally{if(liv!=null)r0.livre=liv}
  try{
   const r=pasDe(a),t=r.regra21?"PASSIVA. "+r.regra21:String(r.txt||textoPassiva(a)||"");
   if(r.regra21){
    if(!temV23(t))return o;
    const b=balanco(t);o.poder=b.poder;o.limite=b.limite;o.cond=b.cond;b.E.forEach(e=>o.E.push(e));b.A.forEach(x=>o.A.push(x));o.v23=b;
    o.A=o.A.filter(([,x])=>!/ainda não faz nada/.test(x));
   }else{
    let lim=0,pod=0;
    const cw=(CN.find(c=>c[0]===r.cnd)||[0,0,0])[2]||0,ex=(r.cnd23||[]).filter(k=>k&&k!==r.cnd).reduce((s,k)=>s+((CN.find(c=>c[0]===k)||[0,0,1])[2]||0),0);
    lim+=Math.min(3,cw+ex)-Math.min(3,cw);
    (r.lim23||[]).forEach(k=>{const l=LIM.find(x=>x[0]===k);l&&(lim+=l[2])});
    const ac=acDe(r);
    if(ac.on){
     const teto=Math.max(1,Math.min(10,num(ac.teto)));
     [[ac.bon,ac.bonV],[ac.bon2,ac.bon2V]].forEach(([k,v])=>{if(k&&num(v)>0){pod+=custoTeto(k,num(v)*teto)}});
     if(ac.bon&&num(ac.bonV)>0||ac.bon2&&num(ac.bon2V)>0)lim+=1;
     if(num(ac.pat)>0){lim+=1;if(ac.dobra)[[ac.bon,ac.bonV],[ac.bon2,ac.bon2V]].forEach(([k,v])=>{k&&num(v)>0&&(pod+=custoTeto(k,num(v)*teto))})}
     if(ac.gasta&&num(ac.gastaV)>0){lim+=1;pod+=custoTeto(/^(danoHab|dano|alvo)$/.test(ac.gasta)?"dano":"cura",num(ac.gastaV)*teto)}
     if(ac.ganho==="valor"||ac.ganho==="inimigos"||ac.ganho==="debuffs")lim+=1;
     if(num(ac.inicio)>0)lim-=1;if(ac.crit)pod+=1;
     if(ac.perda)lim+=APW[ac.perda]||0;if(ac.local==="alvo1")lim+=1;
     if(((ac.bon==="acerto"||ac.bon==="esquiva")&&num(ac.bonV)*teto>4))o.A.push(["6","Acerto e esquiva por acúmulo param em +4 no teto."]);
     o.A=o.A.filter(([,x])=>!/ainda não faz nada/.test(x));
    }
    const fx=lerEfeitos(String(r.livre||"")).fx;pod+=custoFx(fx);
    o.poder+=pod;o.limite+=lim;o.cond+=Math.min(3,cw+ex)-Math.min(3,cw);
    proibidos(t).forEach(e=>o.E.some(x=>x[1]===e[1])||o.E.push(e));
   }
   o.limite=Math.min(6,o.limite);
   o.nivel=o.nivel==="proibida"||o.E.length?"proibida":nivelDe(o.poder,o.limite,0);
  }catch(x){console.warn("v23 balanço",x)}
  return o;
 };
 // leitura dos campos novos
 const lp0=lerPassiva;
 lerPassiva=function(){
  lp0.apply(this,arguments);
  try{const a=S.edit;if(!a||a.tipo!=="Passiva")return;const r=pasDe(a),ac=acDe(r),$i=id=>document.getElementById(id);
   const val=(id,k,f)=>{const e=$i(id);if(!e)return;ac[k]=e.type==="checkbox"?e.checked:f?f(e.value):e.value};
   val("a23teto","teto",x=>Math.max(1,Math.min(10,parseInt(x)||1)));val("a23ganho","ganho");val("a23valT","valT");val("a23valS","valS",x=>Math.max(1,parseInt(x)||1));
   val("a23perda","perda");val("a23local","local");val("a23bon","bon");val("a23bonV","bonV",x=>Math.max(0,parseInt(x)||0));val("a23bon2","bon2");val("a23bon2V","bon2V",x=>Math.max(0,parseInt(x)||0));
   val("a23pat","pat",x=>Math.max(0,parseInt(x)||0));val("a23dobra","dobra");val("a23gasta","gasta");val("a23gastaV","gastaV",x=>Math.max(0,parseInt(x)||0));
   val("a23crit","crit");val("a23inicio","inicio",x=>Math.max(0,parseInt(x)||0));val("a23aliado","aliado");
   const d=$i("l23def");d&&(r.def23=d.value);const rs=$i("l23res");rs&&(r.res23=Math.max(1,parseInt(rs.value)||20));
  }catch(x){console.warn("v23 ler",x)}
 };
 // telas
 const sel=(id,ops,v)=>`<select id="${id}">${ops.map(([k,l])=>`<option value="${esc(k)}" ${String(k)===String(v)?"selected":""}>${esc(l)}</option>`).join("")}</select>`;
 const nIn=(id,v,mn,mx)=>`<input id="${id}" type="number" min="${mn}" max="${mx}" value="${num(v)}" inputmode="numeric">`;
 function acHtml(r){
  const a=acDe(r),bonOps=[["","—"],...BON.map(b=>[b[0],BONL[b[0]]])];
  return `<div class="pw-blk v23-ac" data-v23ac><div class="v23-hd"><b>Acúmulos</b><label class="tog"><input type="checkbox" data-v23acon ${a.on?"checked":""}> ganha bônus por acúmulo</label></div>
  ${a.on?`<p class="muted small">Cada acúmulo soma o bônus, até o teto. Todo acúmulo precisa de teto e zera no fim do combate, salvo se você escolher outra perda.</p>
  <div class="v23-g">
   <label>Teto${nIn("a23teto",a.teto,1,10)}</label>
   <label>Como ganha${sel("a23ganho",[["gat","1 a cada vez que o gatilho acontece"],["turno","1 no início do seu turno"],["valor","1 a cada X de um valor"],["inimigos","igual aos inimigos vivos"],["debuffs","igual aos debuffs no alvo"],...(V23.ganhosOrigem?V23.ganhosOrigem():[])],a.ganho)}</label>
   ${a.ganho==="valor"?`<label>Valor${sel("a23valT",VAL.map(v=>[v[0],v[1]]),a.valT)}</label><label>A cada${nIn("a23valS",a.valS,1,99)}</label>`:""}
   <label>Bônus por acúmulo${sel("a23bon",bonOps,a.bon)}</label><label>Valor${nIn("a23bonV",a.bonV,0,15)}</label>
   <label>Segundo bônus${sel("a23bon2",bonOps,a.bon2)}</label><label>Valor${nIn("a23bon2V",a.bon2V,0,15)}</label>
   <label>Como perde${sel("a23perda",[["","zera no fim do combate"],...PERDA.map(x=>[x[0],x[1]])],a.perda)}</label>
   <label>Onde fica${sel("a23local",[["self","em você"],["alvo","no alvo (cada inimigo guarda os seus)"],["alvo1","no alvo, um por vez"]],a.local)}</label>
   <label>Patamar (com N ou mais)${nIn("a23pat",a.pat,0,10)}</label>
   <label class="tog"><input type="checkbox" id="a23dobra" ${a.dobra?"checked":""}> no patamar os bônus dobram</label>
   <label>Pode gastar${sel("a23gasta",[["","não"],...GASTA.map(g=>[g[0],g[1].replace("{v}","X")+" por acúmulo"])],a.gasta)}</label><label>X${nIn("a23gastaV",a.gastaV,0,15)}</label>
   <label>Começa com${nIn("a23inicio",a.inicio,0,10)}</label>
   <label class="tog"><input type="checkbox" id="a23crit" ${a.crit?"checked":""}> ganho dobrado em crítico</label>
   <label class="tog"><input type="checkbox" id="a23aliado" ${a.aliado?"checked":""}> um aliado agindo também dá 1</label>
  </div><p class="muted small">Com patamar e sem “dobram”, o efeito da etapa “O que ela faz” só liga com N ou mais acúmulos.</p>`:""}</div>`;
 }
 function limHtml(r){
  const L=r.lim23||[];
  return `<div class="pw-blk v23-lim"><p class="pw-gt">Limitadores <small class="muted">opcional · cada um abre espaço</small></p><div class="chips">${LIM.map(([k,l,w])=>`<button type="button" class="chip ${L.includes(k)?"on":""}" data-v23lim="${k}" title="+${w} de espaço">${esc(l)}${w?" · +"+w:""}</button>`).join("")}</div>
  ${L.includes("defL")||L.includes("defP")?`<label>Defeito em${sel("l23def",[["esquiva","esquiva"],["acerto","acerto"],["dano","dano causado"],["recebido","dano recebido (+)"]],r.def23||"esquiva")}</label>`:""}
  ${L.includes("res")?`<label>Reserva mínima de energia${nIn("l23res",r.res23||20,1,99)}</label>`:""}</div>`;
 }
 function fxHtml(){
  return `<details class="pw-blk" ${S.pwAb==="v23fx"?"open":""} data-pwab="v23fx"><summary>Efeitos especiais <small>conversões, reações, marcas, recursos</small></summary><p class="muted small">Toque para acrescentar. Os números são o valor de referência do nível 0; ajuste no texto livre.</p>${Object.entries(FXG).map(([g,ks])=>`<p class="pw-cg">${g}</p><div class="chips">${ks.map(k=>{const f=FXK[k],t=fxTxt(k,f[4]);return `<button type="button" class="chip" data-psug="${esc(t)}" title="custo ${f[3]}">${esc(f[5])}</button>`}).join("")}</div>`).join("")}</details>`;
 }
 const tp0=telaPassiva;
 telaPassiva=function(a){
  let h=tp0.apply(this,arguments);
  try{
   const r=pasDe(a),wz=Math.max(0,Math.min(PW.length-1,r.wz||0)),todo=!!r.wzOff;
   (r.cnd23||[]).forEach(k=>{h=h.split(`class="chip " data-pcnd="${k}"`).join(`class="chip on" data-pcnd="${k}"`)});
   if((r.cnd23||[]).length)h=h.replace('<small class="muted">opcional · cada condição abre espaço para mais poder</small>','<small class="muted">até 3 condições somadas (peso máximo 3) · toque de novo para tirar</small>');
   else h=h.replace('<small class="muted">opcional · cada condição abre espaço para mais poder</small>','<small class="muted">opcional · toque em mais de uma para somar (até 3)</small>');
   if((wz===2||todo)&&!r.regra21)h=h.replace('<div id="pasBar"',limHtml(r)+acHtml(r)+'<div id="pasBar"');
   if((wz===4||todo)&&!r.regra21)h=h.includes('<details class="pw-blk" data-pwab="ext">')?h.replace('<details class="pw-blk" data-pwab="ext">',fxHtml()+'<details class="pw-blk" data-pwab="ext">'):h.replace('<div id="pasBar"',fxHtml()+'<div id="pasBar"');
   h=h.replace('<button type="button" class="btn ghost sm" data-lab21="compose">Gerar texto</button></details>','<button type="button" class="btn ghost sm" data-lab21="compose">Gerar texto</button></details>'+lab23Html());
  }catch(x){console.warn("v23 tela",x)}
  return h;
 };
 document.addEventListener("click",ev=>{
  const b=ev.target.closest&&ev.target.closest("[data-pcnd],[data-v23lim],[data-v23acon]");
  if(!b||!S.edit||S.edit.tipo!=="Passiva")return;
  if(b.hasAttribute("data-v23acon")){try{lerEditor(),lerPassiva()}catch(x){}const r=pasDe(S.edit),a=acDe(r);a.on=b.checked;a.on&&r.restr==="acum"&&(r.restr="nenhuma");r.v=2;S.edit.mudou=S.edit.descMudou=true;render();return}
  ev.preventDefault();ev.stopImmediatePropagation();
  try{lerEditor(),lerPassiva()}catch(x){}
  const r=pasDe(S.edit);
  if(b.hasAttribute("data-v23lim")){const k=b.dataset.v23lim,L=r.lim23||(r.lim23=[]),i=L.indexOf(k);if(i>=0)L.splice(i,1);else{L.push(k);k==="defL"&&(r.lim23=L.filter(x=>x!=="defP"));k==="defP"&&(r.lim23=L.filter(x=>x!=="defL"))}}
  else{const k=b.dataset.pcnd||"",X=r.cnd23||(r.cnd23=[]);
   if(!k){r.cnd="";r.cnd23=[]}
   else if(!r.cnd)r.cnd=k;
   else if(k===r.cnd){r.cnd=X.shift()||""}
   else if(X.includes(k))X.splice(X.indexOf(k),1);
   else if(X.length<2)X.push(k);
   else X[1]=k;}
  r.v=2;S.edit.mudou=S.edit.descMudou=true;render();
 },true);
 document.addEventListener("change",ev=>{
  const e=ev.target;if(!e||!e.id||!/^(a23|l23)/.test(e.id)||!S.edit||S.edit.tipo!=="Passiva")return;
  try{lerEditor(),lerPassiva()}catch(x){}S.edit.mudou=S.edit.descMudou=true;render();
 });
 // regra personalizada: montador V23
 function lab23Html(){
  const cabe=k=>!V23.cabe||V23.cabe(k);
  const gats=[["","—"],...GATILHOS.filter(g=>g[0]!=="outro"&&cabe(g[0])).map(g=>[g[1],g[1]])];
  const cnds=[["","—"],...CN.filter(c=>c[0]&&cabe(c[0])).map(c=>[c[1],c[1]])];
  const fxs=[["","—"],...FX.filter(f=>cabe(f[0])).map(f=>[fxTxt(f[0],f[4]),f[5]+" · "+fxTxt(f[0],f[4])]),...(T.PAS_SUG||[]).map(t=>[t,t])];
  const lims=[["","—"],...["1x por combate.","1x por rodada.","1x por alvo em cada combate.","Recarga de 2 rodadas.","Canalizar: gasta a ação principal para ligar por 2 rodadas.","Só com 20 ou mais de energia.","Aprovação do mestre."].map(x=>[x,x])];
  const bonOps=[["","—"],...BON.map(b=>[b[0],BONL[b[0]]])];
  return `<details class="v23-lab"><summary>Montar com acúmulos, gatilhos e efeitos especiais</summary>
  <div class="v23-g">
   <label>Quando${sel("rp23gat",gats,"")}</label>
   <label>Condição${sel("rp23c1",cnds,"")}</label><label>E também${sel("rp23c2",cnds,"")}</label><label>E também${sel("rp23c3",cnds,"")}</label>
   <label>Efeito${sel("rp23fx",fxs,"")}</label><label>Outro efeito${sel("rp23fx2",fxs,"")}</label>
   <label>Limite${sel("rp23lim",lims,"")}</label>
  </div>
  <p class="pw-cg">Acúmulos</p>
  <div class="v23-g">
   <label>Teto (0 = sem acúmulos)${nIn("rp23teto",0,0,10)}</label>
   <label>Ganha${sel("rp23ganho",[["gat","1 quando o gatilho acontece"],["turno","1 no início do seu turno"],["causa","1 a cada 10 de dano causado"],["recebe","1 a cada 10 de dano recebido"],["inimigos","igual aos inimigos vivos"],["debuffs","igual aos debuffs no alvo"]],"gat")}</label>
   <label>Bônus por acúmulo${sel("rp23bon",bonOps,"dano")}</label><label>Valor${nIn("rp23bonV",2,0,15)}</label>
   <label>Perde${sel("rp23perda",[["","zera no fim do combate"],...PERDA.map(x=>[x[0],x[1]])],"")}</label>
   <label>Onde fica${sel("rp23local",[["self","em você"],["alvo","no alvo"],["alvo1","no alvo, um por vez"]],"self")}</label>
   <label>Modo do efeito acima${sel("rp23modo",[["cada","liga a cada gatilho"],["pat","só com N ou mais acúmulos"],["disp","ao juntar o teto, dispara e zera"],["dobra","patamar: os bônus dobram"]],"cada")}</label>
   <label>N do patamar${nIn("rp23n",3,1,10)}</label>
   <label>Pode gastar${sel("rp23gasta",[["","não"],...GASTA.map(g=>[g[0],g[1].replace("{v}","X")])],"")}</label><label>X${nIn("rp23gastaV",2,0,15)}</label>
  </div>
  <button type="button" class="btn ghost sm" data-v23lab>Gerar texto</button></details>`;
 }
 document.addEventListener("click",ev=>{
  const b=ev.target.closest&&ev.target.closest("[data-v23lab]");if(!b)return;ev.preventDefault();
  const v=id=>{const e=document.getElementById(id);return e?String(e.value).trim():""};
  const gat=v("rp23gat"),cs=[v("rp23c1"),v("rp23c2"),v("rp23c3")].filter(Boolean),fx=[v("rp23fx"),v("rp23fx2")].filter(Boolean),teto=num(v("rp23teto")),modo=v("rp23modo"),n=Math.max(1,num(v("rp23n")));
  const cab=(gat||"Sempre ativa")+(cs.length?" ("+cs.join(", ")+")":"");
  const out=[];
  if(teto>0){
   const g=[],gm=v("rp23ganho");
   if(gm==="gat")g.push(gat&&!/^sempre ativa$/i.test(gat)?"ganha 1 "+minus(gat)+(cs.length?" ("+cs.join(", ")+")":""):"ganha 1 no início do seu turno");
   else if(gm==="turno")g.push("ganha 1 no início do seu turno");
   else if(gm==="causa")g.push("ganha 1 a cada 10 de dano causado");else if(gm==="recebe")g.push("ganha 1 a cada 10 de dano recebido");
   else if(gm==="inimigos")g.push("ganha 1 igual ao número de inimigos vivos");else g.push("ganha 1 igual ao número de debuffs no alvo");
   v("rp23perda")&&g.push(PERDA.find(x=>x[0]===v("rp23perda"))[1]);
   v("rp23local")==="alvo"&&g.push("ficam no alvo");v("rp23local")==="alvo1"&&g.push("ficam no alvo, um por vez");
   out.push("Acúmulos (até "+Math.min(10,teto)+"): "+g.join("; ")+".");
   v("rp23bon")&&num(v("rp23bonV"))>0&&out.push("Por acúmulo: "+BON.find(x=>x[0]===v("rp23bon"))[1].replace("{v}",num(v("rp23bonV")))+".");
   if(modo==="dobra")out.push("Com "+Math.min(n,teto)+" ou mais acúmulos: os bônus dobram.");
   if(fx.length){if(modo==="pat")out.push("Com "+Math.min(n,teto)+" ou mais acúmulos: "+fx.join("; ")+".");else if(modo==="disp")out.push("Ao juntar "+teto+" acúmulos: "+fx.join("; ")+" e zera.");else if(modo!=="dobra"||fx.length)out.push(cab+": "+fx.join("; ")+".")}
   v("rp23gasta")&&num(v("rp23gastaV"))>0&&out.push("Pode gastar os acúmulos: "+GASTA.find(x=>x[0]===v("rp23gasta"))[1].replace("{v}",num(v("rp23gastaV")))+" por acúmulo gasto.");
  }else out.push(cab+": "+(fx.join("; ")||"…")+".");
  v("rp23lim")&&out.push(v("rp23lim"));
  const ta=document.getElementById("v21txt");if(ta){ta.value=out.join(" ");const c=document.querySelector('[data-lab21="check"]');c&&c.click()}
 });
}
V23.instalarGuia=instalarGuia;

/* ============================ INSTALAÇÃO ============================ */
function tentar(){instalarLeitor();instalarMesa();try{instalarGuia()}catch(e){console.warn("v23 guia",e)}}
tentar();
const pronto=()=>W.V21&&V21.__v23&&(W.orbMesa?W.__v23mesa:(W.__v23guia||typeof GATILHOS==="undefined"));
if(!pronto()){let n=0;const t=setInterval(()=>{tentar();if(pronto()||++n>100)clearInterval(t)},100)}
})();
