// Compilador compartilhado. Nada de eval de texto do jogador.
window.V21=(()=>{
 const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim()
 const events={
  agir:'Ao agir',apoio21:'Ao curar um aliado',ataque21:'Ao atacar',acertar:'Ao acertar um ataque',errar:'Ao errar um ataque',critico:'Ao acertar um crítico',arma:'Ao usar a arma',
  atingido:'Ao ser atingido',tentativa21:'Ao receber um ataque',dano21:'Ao sofrer dano',causa21:'Ao causar dano',abs21:'Ao absorver dano',desviar:'Ao esquivar',bloquear:'Ao bloquear',
  esc21:'Ao ganhar escudo',en21:'Ao recuperar energia',gasto21:'Ao gastar energia',abate:'Ao eliminar um inimigo',hab:'Ao usar uma habilidade',talento:'Ao usar um talento',suprema:'Ao usar a suprema',dom21:'Ao abrir o domínio',fam21:'No início do turno do familiar',turno:'No início do turno',fimturno:'No fim do turno',fimRodada:'No fim da rodada',inicioCombate:'Ao iniciar o combate',debuffRec:'Ao receber um debuff',aliadoAge:'Quando um aliado age',inimigoAge:'Quando um inimigo age'
 }
 const conditions={'com escudo':'escudo','sem escudo':'semEscudo','com vida cheia':'cheio','com energia cheia':'enCheia','com metade do hp ou menos':'meio','com um debuff':'debuff','com um buff':'buff','contra um inimigo com sangramento':'bleed','contra alvo com escudo':'alvoEscudo','sem ter sofrido dano no turno anterior':'anterior','durante o dominio':'dominio','transformado':'transf','na vanguarda':'vanguarda','na retaguarda':'retaguarda'}
 const words={um:1,uma:1,dois:2,duas:2,tres:3,quatro:4,cinco:5,seis:6,dez:10}
 function level(x){return Number.isInteger(+x)&&+x>=0&&+x<=5?+x:0}
 function effective(text,h){
  let t=String(text||'').replace(/\s*\(\s*(?:b[oô]nus )?pvp\s*:[^()]{0,100}\)/gi,'').replace(/^[\s\S]*?\bpassiva\.\s+/i,'').trim(),n=level(h)
  if(!/^mesa personalizada\s*\|/i.test(t)){
   if(/(?:^|[|;\n. ])(?:n[ií]vel|nv\.?|n)\s*\d+\s*\+?\s*:|a cada (?:\d+ )?ponto[s]? (?:investido|de habilidade)/i.test(t))throw Error('Progressão sem confirmação da mesa')
   return t
  }
  let lines=[],last=-1
  for(let part of t.split('|').slice(1)){
   let m=part.trim().match(/^N([0-5])(\+)?:\s*(.+)$/i)
   if(!m||+m[1]<=last||last===-1&&(m[1]!=='0'||m[2]))throw Error('Comece em N0 e use níveis crescentes até N5')
   last=+m[1]
   if(last<=n){
    if(!m[2])lines=[]
    lines.push(m[3].replace(/\b(\d+)\s*\+\s*(\d+)\s*[x×*]\s*N\b/gi,(_,a,b)=>+a+b*n).replace(/[. ]+$/,''))
   }
  }
  if(!lines.length)throw Error('Falta N0')
  return lines.join('. ')
 }
 function clause(s){
  let x=norm(s).replace(/[.!]$/,'').replace(/\b(atq|atk)\b/g,'ataque').replace(/\b(energai|eneriga|en)\b/g,'energia').replace(/\bregenera[r]?a?\b/g,'recupera')
  x=x.replace(/^(?:sempre que|toda vez que|quando|cada vez que) (?:o usuario |voce |eu )?/,'ao ').replace(/^ao (?:for atingido e )?(?:sofre|recebe|toma|receber|tomar|sofrer) dano|^(?:sofrer|receber) dano/,'ao sofrer dano').replace(/^ao (?:desviar|esquivar|esquiva|se esquivar)/,'ao esquivar').replace(/^ao acertar (?:um )?(?:ataque |golpe )?critico/,'ao acertar um critico').replace(/^ao (?:derrotar|abater) um inimigo/,'ao eliminar um inimigo').replace(/^ao acertar (?:um golpe|ataques)\b/,'ao acertar um ataque').replace(/^ao (?:utilizar|conjurar) uma habilidade/,'ao usar uma habilidade')
  let v={},p={v21:v},ev
  const count=x.match(/^(?:a cada|apos) (\d+|dois|duas|tres|quatro|cinco|dez) (ataques basicos|ataques|criticos consecutivos|acertos no mesmo alvo|golpes recebidos|inimigos eliminados|turnos|(?:pontos? de )?energia (?:consumida|gastos?|consumidos?)|(?:pontos? de )?dano (?:recebido|sofrido)|(?:pontos? de )?escudo (?:absorvido|perdido))\b/)
  if(count){
   v.step=+count[1]||words[count[1]]
   if(!v.step||v.step>100000)return null
   let unit=count[2].replace(/^pontos? de /,'')
   ev=({'ataques':'ataque21','ataques basicos':'arma','criticos consecutivos':'critico','acertos no mesmo alvo':'acertar','golpes recebidos':'atingido','inimigos eliminados':'abate','turnos':'turno'})[unit]||(/energia/.test(unit)?'gasto21':/escudo/.test(unit)?'abs21':'dano21')
   v.amount=/energia|dano|escudo/.test(unit);v.perTarget=/mesmo/.test(unit);v.streak=/consecutivos/.test(unit);x=x.slice(count[0].length)
  }else if(/^para cada inimigo diferente atingido/.test(x)){
   ev='acertar';v.unique=true;x=x.replace(/^para cada inimigo diferente atingido/,'')
  }else{
   ev=Object.keys(events).find(k=>x.startsWith(norm(events[k])))
   if(!ev)return null
   x=x.slice(norm(events[ev]).length)
  }
  p.ev=ev
  if(ev==="apoio21")v.ally=true
  x=x.replace(/,?\s*(?:apenas |no maximo )?(uma|duas|tres|\d+) vez(?:es)? por (turno|rodada|combate)$/,(_,n,period)=>{
   p[{turno:'limT',rodada:'limR',combate:'limC'}[period]]=words[n]||+n;return ''
  })
  if([p.limT,p.limR,p.limC].includes(0))return null
  x=x.replace(/^\s*[:,]?\s*/,'')
  if(x.includes(',')){
   let i=x.indexOf(','),c=x.slice(0,i).replace(/^(?:se |estando |quando )/,'').replace(/contra (?:um )?(?:alvo|inimigo) (?:com sangramento|sangrando)/g,'contra um inimigo com sangramento')
   v.any=c.split(' ou ').map(group=>group.split(' e ').map(k=>{
    const neg=/^(nao |exceto |salvo )/.test(k),id=Object.hasOwn(conditions,k.replace(/^(nao |exceto |salvo )/,''))?conditions[k.replace(/^(nao |exceto |salvo )/,'')]:null
    return id?(neg?'!':'')+id:null
   }))
   if(v.any.flat().includes(null))return null
   x=x.slice(i+1).trim()
  }
  for(let fx of x.split(/ e |;\s*/)){
   fx=fx.replace(/^(?:tambem |o usuario |voce )/,'').replace(/\b(?:equivalente a|igual a|no valor de) /,'')
   let m=fx.match(/^(?:ganha|recupera|recupere|restaura|restaure|recebe|receba|concede|cura|converte|obtem|regenere|causa) \+?(\d+|(?:(?:\d+)\s*x\s*)?(?:inteligencia|destreza|forca|espirito|constituicao|poder|percepcao|int|des|for|esp|con|pdr)) (?:pontos? )?(?:(?:de|em) )?(energia|hp|vida|sanidade|sp|escudo|dano|momento)( em todos os aliados| em todos os inimigos| no alvo| no atacante| no proximo ataque)?$/)
   if(!m){
    let b=fx.match(/^ganha escudo (percepcao|inteligencia|poder)$/)
    if(b&&!p.rES){p.rES=b[1];continue}
    b=fx.match(/^aplica (sangramento|envenenamento|queimadura|aumento de dano|aumento de defesa) i(?: no alvo)? por (\d+) rodadas?$/)
    if(!b||!+b[2]||p.gEf||p.gAlvo&&p.gAlvo!==(b[1].startsWith('aumento')?'self':'alvo'))return null
    p.gEf=[b[1][0].toUpperCase()+b[1].slice(1)+' I'];p.gDur=+b[2];p.gAlvo=b[1].startsWith('aumento')?'self':'alvo';continue
   }
   let k=({energia:'rEN',hp:'rHP',vida:'rHP',sanidade:'rSP',sp:'rSP',escudo:'rES',momento:'rMO',dano:m[3]===' no proximo ataque'?'dano':'dmg'})[m[2]]
   if(p[k]||m[1]==='0'||+m[1]>100000||m[3]&&!((k==='dmg'&&/inimigos|alvo|atacante/.test(m[3]))||k==='dano'||k.startsWith('r')&&/aliados/.test(m[3])))return null
   if(k.startsWith('r')){
    const to=m[3]?'aliados':'self'
    if(p.rAlvo&&p.rAlvo!==to)return null
    p.rAlvo=to
   }
   if(k==='dmg'){
    const to=m[3]?.includes('inimigos')?'inimigos':'alvo'
    if(p.gAlvo&&p.gAlvo!==to)return null
    p.gAlvo=to
   }
   p[k]=+m[1]||m[1]
  }
  if((p.dmg||p.gAlvo==='alvo')&&p.gAlvo!=='inimigos'&&!/^(ataque21|acertar|critico|arma|dano21|causa21|atingido|tentativa21|desviar|bloquear|abs21|hab|errar|inimigoAge)$/.test(ev))return null
  if(v.any?.every(group=>group.some(k=>group.includes('!'+k))||group.includes('escudo')&&group.includes('semEscudo')))return null
  v.text=s;return p
 }
 function read(raw,name,h,legacy){
  let text
  try{text=effective(raw,h)}catch(e){return {l:[],nao:[e.message],invalid:true}}
  const bad=t=>({l:[],nao:[t]})
  if(!text)return bad('Descreva a mecânica')
  let t=norm(text)
  if(/^(?:[a-z]+ )?recebe um aumento (?:na sua|de) defesa igual (?:a )?2\s*x\s*(?:sua )?constituicao[.]?$/.test(t))
   return {l:[{nome:name,src:name+'#0',auto:1,on:true,ev:'sempre',red:'2 x constituicao'}],nao:[]}
  if(/^sempre que cura ou escudo forem fornecidos, e limpado um debuff do alvo[.]?$/.test(t))
   return {l:[{nome:name,src:name+'#0',auto:1,on:true,ev:'curar',pur:1,purA:'destinatario',v21:{recipient:true,text}}],nao:[]}
  if(/^regeneracao de vida i \[recupera 5 de hp (?:\( *pvp:[^)]*\) )?por acao\] - 1 utl[.]?$/.test(t))
   return {l:[{nome:name,src:name+'#0',auto:1,on:true,ev:'agir',rHP:5,v21:{text}}],nao:[]}
  // Textos de fichas anteriores com um único significado mecânico.
  if(/^sempre que acertar um inimigo (\d+) vezes [^.;]+(?:aplica|aplicar) exaustao ii(?: \[[^\]]+\])?[.]?$/.test(t)){
   const step=Number(t.match(/\d+/)[0])
   if(step>0&&step<=100)return {l:[{nome:name,src:name+'#0',auto:1,on:true,ev:'acertar',gAlvo:'alvo',gEf:['Exaustão II'],gDur:1,v21:{step,perTarget:true,text:'A cada '+step+' acertos no mesmo alvo, aplica Exaustão II por 1 rodada.'}}],nao:[]}
  }
  if(/^ao receber um ataque[,]? recebe aumento de dano i(?: \[[^\]]+\])?(?: \( *bonus pvp: 1 pc\))?[.]?$/.test(t))text='Ao receber um ataque, aplica Aumento de dano I por 1 rodada.'
  if(/^reduz o custo de todas as habilidades em -5 (?:\( *bonus pvp: 1 pc\) )?de energia[.]?$/.test(t))return legacy('Sempre ativa: aplica Leveza I.')
  if(/^ataques de [a-z]+ causam envenenamento i\. o alvo sofre 1d4 de dano verdadeiro ao agir[.]?$/.test(t))return legacy('Ataques aplicam Envenenamento I.')
  if(/^cura o usuario com base em metade do dano infligido\. \(arredondado (?:pra|para) cima\)[.]?$/.test(t))return {l:[{nome:name,src:name+'#0',auto:1,on:true,ev:'causa21',v21:{half:true,text}}],nao:[]}
  if(/^sempre que curar um aliado ele recebe um buff de aumento de dano i( \[[^\]]+\])?[.]?$/.test(t))return {l:[{nome:name,src:name+'#0',auto:1,on:true,ev:'curarVida',gEf:['Aumento de dano I'],gAlvo:'aliado',gDur:1,v21:{ally:true,text}}],nao:[]}
  if(/\bou um dos |\bse eliminar um alvo|inimigo ferido.+sangramento|(?:nao|nunca) (?:deve|pode|ira|vai|recebera) |sem limite de (?:cargas|acumulos)/.test(t.replace(/\[[^\]]*\]/g,"")))return bad(text)
  if(/^ao sofrer dano, [^,]{1,24} recebe aumento de velocidade ii \(\+9/.test(t))return {...bad('Valor divergente do catálogo · '+text),invalid:true}
  if(/^(?:ao|sempre que|quando) .*\b(?:exceto se|a menos que|desde que)\b/.test(t))return bad(text)
  if(/^(?:narrativ[oa]|fora de combate)|fala a palavra|enquanto tiver alguem|caso esteja montad|se estiver montad|a cada lamina aerea|sacrifica metade|acoes avancadas em campo|ou mais dots|alvos infligidos por|perante a presenca|vantagem nos testes do atributo/.test(t))return bad(text)
  if(/\d\s*%/.test(t.replace(/\[[^\]]*\]/g,"")))return {...bad('Percentual livre exige revisão · '+text),invalid:true}
  if(/com escudo e sem escudo|sem escudo e com escudo/.test(t)&&!t.includes(' ou '))return {...bad('Condições incompatíveis · '+text),invalid:true}
  const lines=text.split(/(?:\.\s+|[\r\n]+)/).map(s=>s.trim()).filter(Boolean)
  // O gerador antigo codificava o evento de acerto recebido com este cabeçalho.
  if(/(?:^\s*|\bpassiva\.\s+)ao receber dano:/i.test(String(raw))&&!/\b(?:nao|exceto|salvo|apenas se)\b/.test(t))return legacy(text)
  const strict=lines.map(clause)
  if(strict.length&&strict.every(Boolean)){
   return {l:strict.map((p,i)=>({...p,...(p.ev==='suprema'&&!p.ctx?{ctx:['suprema']}:{}),nome:String(name||'Passiva').slice(0,40)+(i?' ('+(i+1)+')':''),src:String(name||'Passiva').slice(0,40)+'#'+i,auto:1,on:true})),nao:[]}
  }
  if(/^(?:mesa personalizada\s*\|)/i.test(String(raw).replace(/^[\s\S]*?\bpassiva\.\s+/i,''))||/\b(?:exceto|salvo|nao (?:ganha|recebe|recupera|ativa|aplica|causa)|turno anterior|consecutivos|mesmo alvo|diferente atingido|por turno e|\d+ vezes a |a cada \d+ ataques,)|\bse .+ ou |\bcontra .+ e (?:com|sem) /.test(t))return bad(text)
  if(/^todos os ataques de .{1,25} causam envenenamento i \[/.test(t)&&!t.replace(/\[[^\]]*\]/g,'').trim().match(/ i .+/))text='Ataques aplicam Envenenamento I.'
  if(lines.length===1&&/^(?:ao sofrer dano|ao receber dano|ao causar dano|ao atacar|ao ganhar escudo|ao recuperar energia|ao gastar energia|ao absorver dano|ao receber um ataque|a cada \d+ acertos)\s*,/.test(t)){
   /* V22 · se o leitor clássico entende a frase inteira (ex.: recarga de um talento), usa a leitura clássica */
   const r0=/\b(?:cooldown|recarga|cd)\b/.test(t)&&!/\b(?:se|caso|enquanto|desde)\b/.test(t)?legacy(text):null;if(r0&&r0.l&&r0.l.length&&!(r0.nao||[]).length&&!r0.l.some(p=>p.ev==='manual'||p._semTeto))return r0
   return bad(text)
  }
  if(lines.length>1&&strict.some(Boolean)&&!/^passiva\./i.test(String(raw))&&!/\bpassiva\. /i.test(String(raw))){
   const out={l:[],nao:[]}
   for(const [i,line] of lines.entries()){
    if(strict[i])out.l.push({...strict[i],nome:name,src:name+"#"+i,auto:1,on:true})
    else out.nao.push(line)
   }
   return out
  }
  const r=legacy(text)
  if(r.l.some(p=>p._semTeto)&&!r.nao.length)r.nao.push(text)
  if(r.l.some(p=>p.ev==='manual')&&!r.nao.length)r.nao.push("Ativação manual · confirme o custo e a condição na mesa.")
  return r
 }
 return {events,conditions,effective,level,norm,read,clause}
})()
V21.next=(slot,n)=>{
 const raw=slot.pas?.regra21||slot.pas?.txt||slot.desc||''
 try{
  let now=V21.effective(raw,n)
  if(!/mesa personalizada\s*\|/i.test(raw))return ' · Sem ganho automático de potência. Compare o custo das ativas.'
  return ' · N'+n+' — '+now+(n<5?' → N'+(n+1)+' — '+V21.effective(raw,n+1):' · máximo')
 }catch{return ' · Revise a progressão antes de investir.'}
}
V21.report=r=>[
 r.invalid?'Inconsistente':!r.l.length?'Manual':r.nao.length?'Parcial':r.l.every(x=>x.v21)?'Automática · regra estruturada':'Leitura clássica · confirme os detalhes',
 ...r.l.map(p=>p.v21?(V21.events[p.ev]||'Apoio')+' → '+p.v21.text:window.guiaPas.resumo(p)),
 ...r.nao.map(x=>'Revisar · '+x),
 ...(r.nao.length?['Separe o evento e cada efeito. Exemplo de estrutura — Ao sofrer dano, ganha 5 de escudo. Preserve os limites originais.']:[])
].join('\n')
