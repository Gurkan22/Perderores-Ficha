// Padrões mecânicos anônimos. As fichas antigas não são fontes de custos.
window.V20=(()=>{
 const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
 const defs=[
 ['Reação em cadeia','Ao sofrer dano, recebe aumento de dano I por uma rodada.','dano',{fxN:['Aumento de dano I'],dur:1},'apanhar ferido furia ataque revidar raiva fortalecer'],
 ['Pele renovada','Ao sofrer dano com metade do HP ou menos, cura 4 HP.','dano',{cnd:'meio',curV:4},'regeneracao sobreviver ferido vida resistencia'],
 ['Última camada','Quando o escudo quebra, recupera energia. Recarga de 2 rodadas.','escudo',{rec:'ENERRGIA',restr:'cd',cdR:2},'barreira converter protecao bateria'],
 ['Couraça de impacto','A cada 3 acertos, consome as cargas e ganha 6 de escudo.','atacar',{escV:6,restr:'acum',acMax:3},'acumulo carga acertar impacto defender'],
 ['Contra-ataque','Ao bloquear, devolve 4 de dano ao atacante.','bloquear',{dmgV:4,dmgA:'atacante'},'defesa retalia refletir devolver aparar'],
 ['Rastro tóxico','Ao atacar com arma, aplica Envenenamento I.','arma',{fxN:['Envenenamento I'],dur:1},'veneno dot basico toxina ataque'],
 ['Pulso de abertura','No início do combate, concede 3 de escudo a todos os aliados.','inicio',{escV:3,escA:'aliados'},'equipe proteger barreira suporte area grupo'],
 ['Reserva de emergência','Quando um aliado cai, recupera 5 HP e remove um debuff de si.','aliadoCai',{curV:5,pur:1},'queda caido socorro sobreviver purificar'],
 ['Sangue frio','Ao derrotar um inimigo, recupera sanidade.','abate',{rec:'SP'},'sp mental executar eliminar mente'],
 ['Passo leve','Ao desviar, ganha 4 de escudo.','desviar',{escV:4},'esquiva agilidade defesa velocidade'],
 ['Segundo fôlego','No início do turno, se estiver ferido, recupera 3 HP.','turno',{cnd:'ferido',curV:3},'regenerar vida cura rodada'],
 ['Vínculo protetor','Ao conceder escudo, ganha 3 de escudo para si. Recarga de 1 rodada.','darEscudo',{escV:3,restr:'cd',cdR:1},'proteger retorno aliado suporte espelho'],
 ['Eco de cura','Ao curar, remove um debuff de si.','curar',{pur:1},'medico curandeiro limpar purificar suporte'],
 ['Descarga arcana','A cada 3 habilidades, consome as cargas e causa 6 de dano ao alvo.','hab',{restr:'acum',acMax:3,dmgV:6},'magia conjurar marcas acumulo carga feitico'],
 ['Recuo tático','Ao errar um ataque, recupera energia.','errar',{rec:'ENERRGIA'},'falhar municao recurso erro'],
 ['Janela crítica','Ao acertar um crítico, causa 5 de dano adicional ao alvo.','critico',{dmgV:5},'precisao golpe acerto critar ataque'],
 ['Retorno da maré','Ao usar a suprema, cura 4 HP de todos os aliados.','suprema',{curV:4,curA:'aliados'},'ultimate grupo suporte equipe dominio'],
 ['Concentração','No fim do turno, com metade da sanidade ou menos, recupera sanidade.','fimturno',{cnd:'spMeio',rec:'SP'},'mental sp medo foco loucura'],
 ['Resistência final','Ao receber um debuff, ganha 5 de escudo.','debuff',{escV:5},'controle status enfraquecimento maldicao resistencia'],
 ['Capacitor','A cada 10 pontos absorvidos pelo escudo, recupera 5 de energia.','escudo10',{livre:'recupera 5 de energia'},'perdido escudo energia converter bateria absorver'],
 ['Ponto de ruptura','Ao aplicar um debuff, causa 3 de dano ao alvo. Recarga de 1 rodada.','aplicaDebuff',{dmgV:3,restr:'cd',cdR:1},'controle marcar veneno fragilidade']
 ];
 const models=defs.map(([nome,d,gat,p,keywords],i)=>({g:'V20',k:'v20_'+i,nome,d,ic:'✦',narr:['A força do impacto volta pelos punhos como um pulso de calor.','Uma película se fecha sobre os ferimentos mais profundos.','Quando a barreira estilhaça, o núcleo absorve os fragmentos.','Cada golpe acrescenta uma placa à couraça.','O braço desvia a lâmina e devolve o impacto.','Uma película de toxina cobre a arma.','A primeira linha de defesa se abre sobre o grupo.','A queda de um companheiro desperta o instinto de sobrevivência.','O silêncio depois da vitória devolve a lucidez.','Uma camada de ar acompanha o movimento de esquiva.','A respiração se ajusta ao ritmo da luta.','Parte da barreira permanece em quem a criou.','Tratar outra pessoa também alivia o peso do curandeiro.','Uma faísca permanece no ar depois de cada conjuração.','O golpe que erra devolve parte do impulso ao corpo.','Um ponto vulnerável aparece por um instante.','Uma onda de alívio atravessa o grupo.','Respirar devagar ajuda a distinguir as vozes reais.','O organismo endurece ao sentir uma presença hostil.','A barreira transforma a pressão dos golpes em combustível.','A primeira brecha na defesa espalha rachaduras.'][i],pas:{gat,...p},keywords}));
 const roles=[
 [/cura|suporte|medic|regener|purifica/,'sustentação','Diferencie curar de receber cura. Defina destinatário e limite por rodada.'],
 [/escudo|tank|tanque|barreira|prote|bloque|defes/,'proteção','Separe conceder escudo, receber escudo e quebra. Não recalcule uma devolução com o próprio escudo gerado.'],
 [/veneno|dot\b|sangra|queima|debuff|controle/,'controle','Verifique se o alvo pode receber o efeito e diferencie aplicação, ativação e duração.'],
 [/critico|ataque|arma|acerto|dano|golpe/,'ofensiva','Separe atacar, acertar e causar dano. Diferencie dano de arma, habilidade e dano periódico.'],
 [/invoca|familiar|companheiro/,'invocação','Separe dono, Familiar e invocações. Identifique de quem é a ação e o recurso gasto.'],
 [/carga|acumul|marcas|a cada/,'acúmulos','Defina ganho, teto, consumo, reinício e se o contador pertence ao usuário ou a cada alvo.'],
 [/sanidade|\bsp\b|energia|sacrific/,'recursos','Verifique o saldo antes e depois do custo, o recurso correto e o teto de recuperação.'],
 [/dominio|suprema|ultimate|transforma/,'poder máximo','Separe critério, ativação e duração. No domínio padrão conte ativação e os dois inícios seguintes, sem duplicar o efeito.']
 ];
 const terms=s=>[...new Set(norm(s).match(/[a-z0-9]+/g)||[])].filter(w=>w.length>2&&!/^(uma|que|com|para|meu|por|cada|como|quero|quando|passiva|sempre|seu|ele|mais|tem|essa|sem|dos|das|nos|nas|fazer|ganha|recebe|pode|sobre)$/.test(w));
 function rank(q,list=models){
  const words=terms(q),signal=roles.filter(([re])=>re.test(norm(q)));
  return list.map(m=>{
   const desc=norm(m.nome+' '+m.d+' '+(m.keywords||'')),tokens=terms(desc);
   const score=words.reduce((n,w)=>n+(tokens.includes(w)?5:w.length>4&&tokens.some(t=>t.startsWith(w.slice(0,5)))?2:0),0)+signal.filter(([re])=>re.test(desc)).length;
   return {m,score}
  }).filter(x=>x.score>0||!q.trim()).sort((a,b)=>b.score-a.score).map(x=>x.m)
 }
 function plan(q,scope,existing=''){
  const focus=roles.filter(([re])=>re.test(norm(q)));
  const examples=rank(q).slice(0,3);
  const step={
   ident:'Ligue motivação, conflito e estilo de jogo sem inventar regras.',
   raca:'Compare o benefício racial com o recurso que limita a construção.',
   classe:'Cheque requisitos de origem, arma e função antes de selecionar a classe.',
   origem:'Compare a origem com a alternativa mais próxima e explique a diferença prática, inclusive a fraqueza.',
   atr:'Priorize os atributos usados nas fórmulas reais, sem ultrapassar tetos. Use pesos do esquema.',
   social:'Distribua os pesos pelas cenas que o personagem quer resolver.',
   arma:'Faça a arma complementar o turno básico. Confira alcance, rank e disponibilidade na retaguarda.',
   tal:'Confirme a origem de cada talento e diferencie escolhas novas das já presentes.',
   hab:'Planeje uma sequência executável com a energia disponível. Evite duplicar a passiva da origem.',
   rev:'Comece pela inconsistência de maior impacto. Cite o campo, a consequência e a correção mínima.',
   sup:'Defina um critério mensurável, alvo, custo, duração e limite. Respeite a tabela do tipo.',
   tudo:'Conecte origem, classe, atributos, arma, passiva e habilidades em uma sequência viável de dois turnos.'
  };
  return ['ETAPA '+scope+'. '+(step[scope]||'Respeite a etapa e o esquema pedidos.'),
    'Prioridades do pedido: '+(focus.map(x=>x[1]).join(', ')||'seguir a intenção explícita')+'. Preserve investimentos anteriores compatíveis. Não invente valores ausentes.',
    ...focus.slice(0,4).map(x=>x[2]),
    existing?'Mecânicas na ficha (dados): '+existing.slice(0,1050):'',
    ['hab','tudo','rev','passiva'].includes(scope)&&examples.length?'Referências de estrutura, não regras ou benefícios gratuitos. Adapte ao orçamento e não copie os nomes: '+examples.map(m=>m.d).join(' '):'',
    'Cheque conflito entre gatilhos, ciclos infinitos, alvos vazios e custo total. Se duas escolhas forem válidas, justifique a mais adequada ao pedido com uma consequência concreta no campo de explicação existente.'].filter(Boolean).join('\n')
 }
 // Só reescreve construções inequívocas. Percentuais e pormenores narrativos não viram bônus fixos.
 function legacy(raw){
  let s=norm(raw).replace(/\(\s*(?:bonus )?pvp\s*:[^()]{0,90}\)/g,' ').replace(/\s+/g,' ').trim();
  s=s.replace(/^(passiva[.:]? )?a cada (?:inicio|comeco) (?:de|do|do seu) turno\b/,'no inicio do seu turno')
   .replace(/^ao acertar ataques?\b/,'ao acertar um ataque')
   .replace(/^ao atacar inimigos? com (?:a |sua )?arma\b/,'ao atacar com arma')
   .replace(/^(?:sempre que|toda vez que|quando) (?:o usuario |voce )?(?:recebe|sofre|toma|receber|sofrer) dano\b/,'ao receber dano')
   .replace(/^(?:sempre que|toda vez que|quando) (?:o usuario |voce )?(?:lanca|lancar|usa|usar|utiliza|utilizar|conjura|conjurar) (?:uma )?habilidade\b/,'ao usar uma habilidade')
   .replace(/^(?:sempre que|toda vez que|quando) (?:o usuario |voce )?(?:acerta|acertar) (?:um )?(?:golpe|ataque)\b/,'ao acertar um ataque')
   .replace(/^todos os (?:seus )?ataques (?:causam|aplicam) /,'ao acertar um ataque: aplica ')
   .replace(/^(ao receber dano|ao acertar um ataque|no inicio do seu turno|ao usar uma habilidade),? (?:se cura|cura a si mesmo|recupera vida|ganha escudo|recebe escudo) (?:no valor de|igual a|equivalente a|com base em) (?:sua |seu )?(forca|destreza|constituicao|inteligencia|espirito|poder|percepcao)(?: \( *\d+ *\))?[.!]?$/, (m,g,v)=>g+': '+(m.includes('escudo')?'concede ['+v+'] de escudo':'cura ['+v+'] de hp'))
   .replace(/^a cada (dois|duas|tres|quatro|cinco|[2-9]) (ataques basicos|ataques|acertos|habilidades|turnos),? ((?:causa|ganha|cura|concede|recupera) \d+ de (?:hp|vida|escudo|energia|dano|sanidade)(?: no alvo)?)[.!]?$/,(_,n,k,e)=>{
    const lim=({dois:2,duas:2,tres:3,quatro:4,cinco:5})[n]||n;
    return ({'ataques basicos':'ao atacar com arma',ataques:'ao acertar um ataque',acertos:'ao acertar um ataque',habilidades:'ao usar uma habilidade',turnos:'no inicio do seu turno'})[k]+': '+e.replace(' de vida',' de hp')+'. ganha 1 acumulo a cada ativacao (max. '+lim+'); o efeito exige '+lim+' acumulos e os consome.'
   });
  return s.replace(/^a cada 10 (?:pontos? de |pts? de )?escudo (?:perdido|perdidos),? (?:converte|recupera|ganha) (\d+) (?:em |de )?energia[.!]?$/,'a cada 10 pontos absorvidos pelo escudo: recupera $1 de energia.')
    .replace(/^as curas (?:de [a-z]+ )?recebem um aumento base igual (\d+)x (?:seus? )?espirito[.]?$/,'sempre ativa: cura adicional com base em [$1 x espirito].')
    .replace(/^sempre que curar um aliado[,]? ele recebe (?:um buff de )?(aumento de (?:dano|defesa|precisao) i{1,3})(?: \[[^\]]+\])?[.]?$/,'ao curar: aplica $1 em um aliado por 1 rodada.')
    .replace(/^ao (sofrer|receber) (dano|um ataque),? (?:[a-z&]{2,16} )?recebe (aumento de (?:velocidade|dano|precisao|defesa) i{1,3})(?: \([^)]*\)| \[[^\]]+\])?[.]?$/,'ao receber dano: aplica $3 por 1 rodada.')
 }
 function risky(s){
  return /(?:\d+\s*%|metade do (?:valor|dano|escudo)|dobro do dano|a cada \d+ (?:pontos? de |de )?(?:escudo|sp|hp|vida) perdid|repete (?:a |o )?(?:ultima |ultimo )?(?:habilidade|ataque)|(?:reflete|devolve) (?:todo|parte)|a cada (?:dois|duas|tres|\d+) (?:ataques|acertos|habilidades|turnos)\b)/.test(s)&&!/(?:^|\b)(?:com |abaixo de |menos de )?(?:25|50)% (?:de |do )?(?:hp|vida)/.test(s)
 }
 return {models,norm,rank,plan,legacy,risky}
})();
