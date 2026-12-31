/* Perdedores V41 · catálogo da interação entre a passiva criada e a passiva de origem.
   Uma entrada por origem (40), com a versão completa e a fragmentada:
     r / f   resumo da passiva de origem (completa / fragmentada)
     fq      a fraqueza ou o preço da origem, que nenhuma peça daqui tira (regra 2 do livro)
     res     recursos da origem: condição "com N ou mais", custo, ganho e escala (tp = até onde ele chega [completa, fragmentada])
     g       momentos da origem que viram gatilho   [chave, texto, peso, explicação, opções]
     c       estados da origem que viram condição   [chave, texto, peso, opções]
     m       melhorias da própria passiva de origem  [chave, frase, custo, valor de referência, título, opções]
     i       ideias prontas
   Opções: so "p" (só origem principal) ou "f" (só fragmentada), r1 (vale 1x por rodada), mx (valor máximo).
   Nas frases, {v} é o número e [um|vários] escolhe singular ou plural.
   O texto gerado aqui é o mesmo que a mesa lê (mods/origemmesa41.js aplica cada peça). */
(function () {
  "use strict";
  const W = window;
  if (W.ORI41 || !W.V23) return;
  const N = V23.N, num = (x) => { const n = Number(String(x ?? "").replace(",", ".")); return Number.isFinite(n) ? n : 0; };

  const C = {
    /* ---------------------------- MAGOS ---------------------------- */
    magoigneo: {
      n: "Mago Ígneo", p: "Combustão Arcana",
      r: "Três acertos de habilidade no mesmo inimigo causam a Combustão: 6d15 + INT + nível, Queimadura III e 1d10 de energia para você.",
      f: "Seis acertos de habilidade no mesmo inimigo causam a Combustão: 6d10 + INT + nível e um acúmulo de queimadura.",
      res: { marca: { tp: [2, 5], s: "marca de Combustão", pl: "marcas de Combustão", alvo: 1, st: [[1, 1]], cu: [1, [[1, 1], [2, 2]]], ga: { v: 1, c: 3, mx: 1, fr: "põe {v} marca de Combustão no alvo" }, es: 1 } },
      g: [["estoura", "Ao causar uma Combustão", 2, "Liga quando o inimigo junta as marcas e explode.", { z: "marca" }], ["marca", "Ao marcar um inimigo para a Combustão", 1, "Liga a cada acerto de habilidade que deixa marca."]],
      c: [["fim", "contra alvo a um acerto da Combustão", 2], ["chamas", "contra alvo em chamas", 1]],
      m: [["dano", "a Combustão causa +{v} de dano", 1, 10, "Explosão maior"], ["en", "a Combustão recupera +{v} de energia", 1, 5, "Mais energia de volta"], ["area", "a Combustão atinge outro inimigo com {v} de dano", 1, 10, "Fogo que salta"], ["dura", "a Queimadura da Combustão dura +1 rodada", 1, 0, "Queima por mais tempo"], ["sobra", "a Combustão deixa 1 marca no alvo", 2, 0, "Brasa acesa"], ["primeira", "a primeira Combustão do combate precisa de 1 marca a menos", 1, 0, "Pavio curto"]],
      i: [["Fogo que Salta", "A Combustão pega mais um inimigo.", "Quando um corpo estoura, a chama procura o próximo.", { mel: { area: 10, en: 5 } }], ["Pavio Aceso", "Acertar um crítico deixa uma marca a mais.", "Um golpe bem dado acende o pavio de novo.", { gat: "critico", gan: { marca: 1 } }], ["Cinza que Protege", "Cada Combustão vira escudo.", "As cinzas da explosão grudam no corpo e endurecem.", { gat: "@estoura", escV: "hp10", mel: { dano: 10 } }]],
    },
    magogelido: {
      n: "Mago Gélido", p: "Criogenia Arcana",
      r: "Três acertos de habilidade no mesmo inimigo causam o Congelamento Arcano: 6d10 + INT + nível, Congelamento e 1d6 de energia para você.",
      f: "Seis acertos de habilidade no mesmo inimigo causam o Congelamento Arcano: 6d10 + INT + nível e Friagem II.",
      res: { marca: { tp: [2, 5], s: "marca de Congelamento Arcano", pl: "marcas de Congelamento Arcano", alvo: 1, st: [[1, 1]], cu: [1, [[1, 1], [2, 2]]], ga: { v: 1, c: 3, mx: 1, fr: "põe {v} marca de Congelamento Arcano no alvo" }, es: 1 } },
      g: [["estoura", "Ao causar um Congelamento Arcano", 2, "Liga quando o inimigo junta as marcas e congela.", { z: "marca" }], ["marca", "Ao marcar um inimigo para o Congelamento Arcano", 1, "Liga a cada acerto de habilidade que deixa marca."]],
      c: [["fim", "contra alvo a um acerto do Congelamento Arcano", 2]],
      m: [["dano", "o Congelamento Arcano causa +{v} de dano", 1, 8, "Gelo mais fundo"], ["en", "o Congelamento Arcano recupera +{v} de energia", 1, 4, "Mais energia de volta"], ["area", "o Congelamento Arcano atinge outro inimigo com {v} de dano", 1, 10, "Estilhaços"], ["frio", "o Congelamento Arcano espalha Friagem I para outro inimigo", 1, 0, "Frio que se espalha"], ["sobra", "o Congelamento Arcano deixa 1 marca no alvo", 2, 0, "Geada que fica"], ["primeira", "o primeiro Congelamento Arcano do combate precisa de 1 marca a menos", 1, 0, "Inverno adiantado"]],
      i: [["Inverno que se Espalha", "Congelar um inimigo esfria o do lado.", "O frio nunca para no primeiro corpo.", { mel: { frio: 1, dano: 8 } }], ["Pele de Geada", "Cada Congelamento Arcano vira escudo.", "Uma crosta fina de gelo cobre a pele depois de cada feitiço.", { gat: "@estoura", escV: "hp10", mel: { en: 4 } }], ["Gelo Rachado", "Quem já está com Friagem ganha marca mais rápido.", "O que já está frio racha mais fácil.", { gat: "hab", cnd: "alvoFriagem", gan: { marca: 1 } }]],
    },
    magodatormenta: {
      n: "Mago da Tormenta", p: "Dança do Vendaval",
      r: "Quando você ou um aliado desvia, uma Lâmina Aérea causa 5 de dano no atacante e devolve 1d4 de energia.",
      f: "Quando você desvia, uma Lâmina Aérea causa 5 de dano no atacante.",
      res: { lam: { s: "Lâmina Aérea na rodada", pl: "Lâminas Aéreas na rodada", virt: "lam", st: [[2, 1], [3, 2]], es: 1 } },
      g: [["lamina", "Ao lançar uma Lâmina Aérea", 1, "Liga a cada Lâmina Aérea sua."], ["aliado", "Quando o desvio de um aliado lança uma Lâmina Aérea", 1, "Liga só quando quem desviou foi um aliado.", { so: "p" }]],
      c: [["ja", "se já lançou uma Lâmina Aérea nesta rodada", 1]],
      m: [["dano", "a Lâmina Aérea causa +{v} de dano", 1, 4, "Lâmina mais afiada"], ["en", "a Lâmina Aérea recupera +{v} de energia", 1, 2, "Vento que alimenta"], ["dupla", "a Lâmina Aérea atinge também outro inimigo", 1, 0, "Lâmina dupla"], ["cura", "a Lâmina Aérea cura {v} de HP de quem desviou", 1, 4, "Brisa que cura"], ["primeira", "a primeira Lâmina Aérea da rodada causa +{v} de dano", 1, 8, "Primeira rajada"]],
      i: [["Vento Cortante", "Lâmina Aérea mais forte e que devolve energia.", "O ar em volta dele nunca fica parado.", { mel: { dano: 4, en: 2 } }], ["Vendaval", "Cada Lâmina da rodada engrossa o próximo golpe.", "Uma brisa vira rajada, uma rajada vira tempestade.", { gat: "@lamina", esc: [["lam", "dano", 2, 1, 6]] }], ["Abraço do Ar", "Quem desvia também se recupera, e a lâmina corta dois.", "O mesmo vento que corta o inimigo segura o amigo.", { mel: { cura: 4, dupla: 1 } }]],
    },
    magoconstrutor: {
      n: "Mago Construtor", p: "Coração Rochoso",
      r: "Cria Rochas Arcanas a cada turno do grupo e ao dar escudo. A próxima habilidade de dano gasta todas: +3 de dano por rocha.",
      f: "Cria 12 Rochas Arcanas por aliado protegido. A próxima habilidade de dano gasta todas: +1 de dano por rocha.",
      res: { rocha: { s: "Rocha Arcana", pl: "Rochas Arcanas", ct: "^rochas arcanas", st: [[5, 1], [10, 1], [20, 2]], cu: [6, [[3, 1], [10, 2]]], ga: { v: 3, c: 1, mx: 12, fr: "ganha {v} [Rocha Arcana|Rochas Arcanas]" }, es: 5 } },
      g: [["ganha", "Ao ganhar Rochas Arcanas", 0, "Acontece quase todo turno.", { r1: 1 }], ["gasta", "Ao gastar as Rochas Arcanas numa habilidade", 2, "Liga quando a sua habilidade de dano leva as rochas embora.", { z: "rocha" }]],
      c: [["esc", "com um aliado protegido por escudo", 1]],
      m: [["golpe", "gastar as Rochas Arcanas causa +{v} de dano", 1, 6, "Pedra mais pesada"], ["guarda", "gastar as Rochas Arcanas guarda {v} delas", 1, 4, "Nem todas vão embora"], ["escudo", "os escudos do Coração Rochoso ganham +{v}", 1, 4, "Escudo mais grosso", { so: "p" }], ["en", "o Coração Rochoso recupera +{v} de energia por rodada", 1, 3, "Mais energia por rodada"], ["mais", "proteger um aliado cria +{v} [Rocha Arcana|Rochas Arcanas]", 1, 3, "Mais rochas ao proteger"], ["comeca", "começa o combate com {v} [Rocha Arcana|Rochas Arcanas]", 1, 5, "Começa com rochas"]],
      i: [["Muro de Pedra", "Gasta rochas para segurar o próximo golpe.", "A pedra sobe antes que ele levante o braço.", { gat: "dano", cus: ["rocha", 6], livre: "o próximo golpe recebido perde 8 de dano" }], ["Pedreira Cheia", "Já entra na luta com rochas e guarda algumas.", "Ele nunca chega de mãos vazias.", { mel: { comeca: 5, guarda: 4 } }], ["Avalanche", "Quando as rochas voam, outro inimigo também apanha.", "Ninguém fica de pé perto de um desabamento.", { gat: "@gasta", livre: "causa 5 de dano em outro inimigo", mel: { golpe: 6 } }]],
    },
    magoalquimista: {
      n: "Mago Alquimista", p: "Se é você que vai pagar…",
      r: "Cada ação de aliado gera uma Reação Alquímica; cinco viram uma Poção, que você usa como turno à parte.",
      f: "Cada habilidade prepara uma Poção: Curativa (1d6 + ESP) ou Venenosa (1d6 + INT).",
      res: { pocao: { s: "Poção", pl: "Poções", ct: "^pocoes$", st: [[1, 1], [3, 1]], cu: [1, [[1, 2]]], ga: { v: 1, c: 3, mx: 1, fr: "prepara {v} Poção" }, es: 1 }, reacao: { tp: [4], s: "Reação Alquímica", pl: "Reações Alquímicas", ct: "^reacoes alquimicas", so: "p", st: [[3, 1]], cu: [2, [[1, 1], [4, 2]]], ga: { v: 1, c: 1, mx: 4, fr: "ganha {v} [Reação Alquímica|Reações Alquímicas]" }, es: 1 } },
      g: [["pronta", "Ao preparar uma Poção", 1, "Liga quando uma Poção nova entra no inventário."], ["usa", "Ao usar uma Poção", 1, "Liga quando você gasta uma Poção."]],
      c: [],
      m: [["forte", "as Poções recuperam +{v}", 1, 4, "Dose mais forte"], ["veneno", "a Poção Venenosa causa {v} de dano na hora", 1, 8, "Veneno que queima"], ["dono", "usar uma Poção num aliado cura {v} de HP em você", 1, 4, "Um gole para mim"], ["escudo", "usar uma Poção dá {v} de escudo a quem bebe", 1, 5, "Dose que protege"], ["comeca", "começa o combate com 1 Poção pronta", 2, 0, "Já vem com uma pronta"]],
      i: [["Mão de Boticário", "Poções mais fortes e que ainda protegem.", "Ele sabe a medida certa até de olhos fechados.", { mel: { forte: 4, escudo: 5 } }], ["Cobaia", "Quando um aliado bebe, você também se cura.", "Todo frasco volta pela metade, e a metade é dele.", { mel: { dono: 8 } }], ["Estoque de Viagem", "Entra em combate com uma Poção pronta.", "A bolsa tilinta antes de a briga começar.", { mel: { comeca: 1 } }]],
    },
    magobardo: {
      n: "Mago Bardo", p: "Sinfonia Arcana",
      r: "Cada habilidade toca uma melodia (Guerra, Vital, Serenidade, Inspiração ou Solene), e você ganha 5 de energia por turno de aliado.",
      f: "Cada habilidade toca uma melodia curta: 1d6 + INT de dano ou de cura.",
      res: { mel: { s: "melodia diferente no combate", pl: "melodias diferentes no combate", virt: "mel", st: [[2, 1], [3, 2]], es: 1 } },
      g: [["toca", "Ao tocar uma melodia", 1, "Liga em toda melodia, qualquer que seja."], ["troca", "Ao tocar uma melodia diferente da última", 2, "Recompensa quem varia o repertório."], ["guerra", "Ao tocar a Melodia de Guerra", 1, "Só com a melodia de dano."], ["vital", "Ao tocar a Canção Vital", 1, "Só com a melodia de cura."], ["seren", "Ao tocar o Ritmo de Serenidade", 1, "Só com a melodia de sanidade.", { so: "p" }], ["insp", "Ao tocar o Ritmo de Inspiração", 1, "Só com a melodia de rolagens.", { so: "p" }], ["solene", "Ao tocar o Ritmo Solene", 1, "Só com a melodia de energia.", { so: "p" }]],
      c: [["tocou", "se já tocou uma melodia nesta rodada", 1]],
      m: [["guerra", "a Melodia de Guerra causa +{v} de dano", 1, 5, "Guerra mais alta"], ["vital", "a Canção Vital cura +{v}", 1, 5, "Vital mais doce"], ["seren", "o Ritmo de Serenidade recupera +{v} de sanidade", 1, 4, "Serenidade mais longa", { so: "p" }], ["insp", "o Ritmo de Inspiração dá +{v} nas rolagens", 1, 1, "Inspiração mais firme", { so: "p", mx: 2 }], ["solene", "o Ritmo Solene recupera +{v} de energia", 1, 3, "Solene mais cheio", { so: "p" }], ["en", "a Sinfonia Arcana recupera +{v} de energia por turno de aliado", 1, 1, "Plateia que anima", { so: "p", mx: 3 }]],
      i: [["Repertório", "Trocar de melodia deixa o próximo golpe mais forte.", "Quem repete música perde a plateia.", { gat: "@troca", esc: [["mel", "dano", 2, 1, 8]] }], ["Marcha de Guerra", "Guerra bate mais, Vital cura mais.", "O tambor marca o passo, a flauta segura a ferida.", { mel: { guerra: 5, vital: 5 } }], ["Refrão", "Cantar a Canção Vital também protege.", "Quando ele volta ao refrão, todo mundo respira.", { gat: "@vital", livre: "concede 6 de escudo ao aliado mais ferido" }]],
    },
    magohemomante: {
      n: "Mago Hemomante", p: "Rios de Sangue", fq: "as habilidades continuam custando HP",
      r: "Habilidades custam HP em vez de energia, energia vira HP (1:1) e o HP perdido carrega a Rajada Sanguínea.",
      f: "Habilidades custam HP em vez de energia, e energia vira HP (1:1).",
      res: { sangue: { s: "sangue guardado", pl: "sangue guardado", u: "ponto de sangue guardado", m: 1, ct: "^hp perdido", so: "p", st: [[10, 1], [20, 2]], cu: [10, [[5, 1], [15, 2]]], ga: { v: 5, c: 2, mx: 15, fr: "guarda {v} de sangue" }, es: 10 } },
      g: [["paga", "Ao pagar uma habilidade com HP", 1, "Liga toda vez que o seu sangue paga a conta."], ["rajada", "Ao soltar a Rajada Sanguínea", 2, "Liga quando você descarrega o sangue guardado.", { so: "p", z: "sangue" }], ["converte", "Ao converter energia em HP", 1, "Vale 1x por rodada.", { r1: 1 }]],
      c: [["pagou", "se já pagou uma habilidade com HP nesta rodada", 1]],
      m: [["pago", "as habilidades pagas com HP causam +{v} de dano", 1, 4, "Sangue que pesa"], ["rajada", "a Rajada Sanguínea causa +{v} de dano", 1, 4, "Rajada maior", { so: "p" }], ["dreno", "a Rajada Sanguínea cura {v} de HP em você", 1, 8, "Sangue que volta", { so: "p" }], ["sobra", "a Rajada Sanguínea deixa {v} de sangue guardado", 1, 5, "Veia que não seca", { so: "p" }], ["conv", "a primeira conversão de energia em HP da rodada cura +{v}", 1, 5, "Conversão mais forte"]],
      i: [["Sangue Chama Sangue", "Cada habilidade paga com HP carrega a Rajada.", "O que ele derrama nunca se perde.", { gat: "@paga", gan: { sangue: 5 } }], ["Maré Vermelha", "A Rajada bate mais e devolve vida.", "A onda vai cheia e volta quente.", { mel: { dreno: 8, rajada: 4 } }], ["Veia Aberta", "Com pouca vida, o sangue bate mais forte.", "Quanto menos sangue sobra, mais ele vale.", { cnd: "meio", mel: { pago: 8 } }]],
    },
    magoinvocador: {
      n: "Mago Invocador", p: "Elo Protetor",
      r: "Invocações ganham 3 x INT, você ganha +5 de dano e 2 de energia por turno para cada uma em campo, e elas custam metade.",
      f: "Invocações ganham dano e cura adicionais iguais à INT.",
      res: { inv: { s: "invocação em campo", pl: "invocações em campo", virt: "inv", st: [[2, 1], [3, 2]], cu: [1, [[1, 2]]], vb: "Sacrifica", es: 1 } },
      g: [["age", "Quando uma invocação sua age", 0, "Acontece muito: vale 1x por rodada.", { r1: 1 }], ["acerta", "Quando uma invocação sua acerta um inimigo", 1, "Vale 1x por rodada.", { r1: 1 }]],
      c: [],
      m: [["dano", "as invocações causam +{v} de dano", 1, 3, "Garras mais fortes"], ["cura", "as invocações curam +{v}", 1, 3, "Cura mais forte"], ["hp", "as invocações entram com +{v} de HP", 1, 8, "Corpo mais resistente"], ["esc", "as invocações entram com {v} de escudo", 1, 6, "Já nascem protegidas"], ["elo", "o Elo Protetor dá +{v} de dano por invocação em campo", 1, 1, "Elo mais forte", { so: "p", mx: 2 }], ["en", "o Elo Protetor recupera +{v} de energia por invocação", 1, 1, "Elo que alimenta", { so: "p", mx: 2 }]],
      i: [["Nascidos Prontos", "Invocações entram com mais vida e escudo.", "Nada que ele chama chega desprevenido.", { mel: { hp: 8, esc: 6 } }], ["Matilha Unida", "Cada invocação em campo segura parte do dano.", "Para chegar nele, é preciso passar por todas.", { esc: [["inv", "red", 1, 1, 4]] }], ["Último Serviço", "Sacrifica uma invocação, e o seu próximo golpe dói mais.", "O elo se rompe, e a força volta para o dono.", { cus: ["inv", 1, 1], livre: "o próximo ataque causa +12" }]],
    },
    magoilusionista: {
      n: "Mago Ilusionista", p: "Véu de Ilusão",
      r: "Dano e cura das habilidades vão para a sanidade, debuffs duram o dobro e custam menos, e o grupo recupera 3 de sanidade por rodada.",
      f: "Dano e cura das habilidades vão para a sanidade.",
      res: { deb: { s: "debuff no alvo", pl: "debuffs no alvo", virt: "deb", st: [], es: 1 } },
      g: [["ilusao", "Ao anular um golpe com uma ilusão", 2, "Liga quando você usa a reação “era uma ilusão”.", { so: "p" }], ["debuff", "Ao prolongar um debuff com o Véu de Ilusão", 1, "Liga quando um debuff seu entra com a duração do Véu.", { so: "p" }], ["delirio", "Ao zerar a sanidade de um inimigo", 2, "Raro: aguenta um efeito forte."]],
      c: [["metade", "contra alvo com metade da sanidade ou menos", 1], ["cheia", "contra alvo com a sanidade cheia", 1], ["zero", "contra alvo sem sanidade", 2]],
      m: [["dano", "as habilidades causam +{v} de dano na sanidade", 1, 4, "Pesadelo mais fundo"], ["cura", "as habilidades curam +{v} de sanidade", 1, 4, "Mente mais calma"], ["veu", "o Véu de Ilusão recupera +{v} de sanidade dos aliados por rodada", 1, 2, "Véu mais denso", { so: "p" }], ["dura", "o Véu de Ilusão prolonga os debuffs em mais 1 rodada", 2, 0, "Ilusão que demora", { so: "p" }], ["espelho", "anular um golpe com uma ilusão causa {v} de dano de sanidade no atacante", 1, 8, "Espelho partido", { so: "p" }], ["barato", "os debuffs gastam {v} de energia a menos", 1, 3, "Truque barato", { so: "p" }], ["buffs", "o Véu de Ilusão também dobra a duração dos buffs que você dá", 2, 0, "Ilusão que fortalece", { so: "p" }]],
      i: [["Espelho Partido", "Quem acerta a ilusão perde sanidade.", "Ele bate no reflexo e quem se quebra é ele.", { mel: { espelho: 8, veu: 2 } }], ["Pesadelo Longo", "Com a mente do alvo já fraca, cada debuff seu fere mais.", "O truque acaba, a imagem fica.", { gat: "aplicaDebuff", cnd: "@metade", livre: "causa 6 de dano de sanidade no alvo" }], ["Mente Frágil", "Bate mais em quem já está perdendo a razão.", "Depois da primeira rachadura, basta encostar.", { cnd: "@metade", mel: { dano: 8 } }]],
    },
    magoimperial: {
      n: "Mago Imperial", p: "Subjugamento Imperial",
      r: "Cada habilidade dá uma Marca; com duas, você age na hora com custo 0 e +3d6 + INT. Também pode pagar +10 de energia para conjurar de novo.",
      f: "Paga +15 de energia para conjurar de novo no mesmo turno, com +3d6 + INT de dano.",
      res: { marca: { s: "Marca de Subjugamento", pl: "Marcas de Subjugamento", ct: "^marcas de subjugamento", so: "p", st: [[1, 1]], cu: [1, [[1, 2]]], ga: { v: 1, c: 3, mx: 1, c1: 1, fr: "ganha {v} Marca de Subjugamento" } }, pago: { s: "turno pago no combate", pl: "turnos pagos no combate", virt: "pago", st: [[2, 1]], es: 1 } },
      g: [["marca", "Ao ganhar uma Marca de Subjugamento", 1, "Liga a cada habilidade que dá Marca.", { so: "p" }], ["completa", "Ao completar as 2 Marcas de Subjugamento", 2, "Liga quando o Subjugamento libera a ação.", { so: "p", z: "marca" }], ["paga", "Ao pagar energia pelo turno do Imperador", 2, "Liga quando você paga para conjurar de novo."]],
      c: [["turno", "no turno do Subjugamento", 2, { so: "p" }], ["pagou", "se já pagou pelo turno do Imperador nesta rodada", 1]],
      m: [["golpe", "a habilidade do Subjugamento causa +{v} de dano", 1, 8, "Peso da coroa"], ["area", "a habilidade do Subjugamento atinge outro inimigo com {v} de dano", 1, 10, "Todos se curvam"], ["volta", "pagar pelo turno do Imperador devolve {v} de energia", 1, 4, "Tributo de volta"], ["comeca", "começa o combate com 1 Marca de Subjugamento", 2, 0, "Entra marcado", { so: "p" }]],
      i: [["Punho do Império", "A habilidade do Subjugamento bate mais e devolve energia.", "Quando a coroa pesa, o chão racha.", { mel: { golpe: 8, volta: 4 } }], ["Ordem Direta", "Completar as Marcas dá força ao próximo aliado.", "Ele fala uma vez, e alguém obedece.", { gat: "@completa", livre: "o próximo aliado a agir ganha +5 de dano" }], ["Dívida com a Coroa", "Cada turno pago deixa você mais perigoso.", "O Imperador cobra, mas também empresta.", { esc: [["pago", "dano", 3, 1, 9]] }]],
    },
    magoselvagem: {
      n: "Mago Selvagem", p: "Magia sem Restrição", fq: "toda habilidade continua custando energia a mais (+10, ou +15 na fragmentada)",
      r: "Habilidades e ataques ganham 8 + INT + PDR + nível, e toda habilidade custa +10 de energia.",
      f: "Habilidades e ataques ganham INT + PDR, e toda habilidade custa +15 de energia.",
      res: { gasto: { s: "energia gasta na habilidade", pl: "energia gasta na habilidade", u: "ponto de energia gasta na habilidade", m: 1, virt: "gasto", st: [[30, 1]], es: 10 } },
      g: [["cara", "Ao usar uma habilidade de 30 ou mais de energia", 2, "Conta o que você pagou de verdade."], ["limite", "Ao gastar a última energia numa habilidade", 2, "Liga quando a energia chega a 0 ou passa disso."]],
      c: [],
      m: [["efeito", "a Magia sem Restrição dá +{v} de efeito", 1, 4, "Ainda mais solta"], ["multi", "a Magia sem Restrição dá +{v} de dano com mais de um alvo", 1, 6, "Descontrole em área"], ["basico", "a Magia sem Restrição dá +{v} de dano no ataque básico", 1, 5, "Mana nos punhos"], ["primeira", "a primeira habilidade do combate recebe +{v} da Magia sem Restrição", 1, 12, "Primeira explosão"], ["casca", "cada habilidade deixa {v} de escudo em você", 1, 4, "Casca de mana"]],
      i: [["Último Cartucho", "Gastar a última energia explode em todo mundo.", "Quando o poço seca, o que sobra é o trovão.", { gat: "@limite", dmgV: 8, dmgA: "inimigos" }], ["Casca de Mana", "Cada habilidade protege e bate mais.", "A magia que escapa vira armadura.", { mel: { casca: 4, efeito: 4 } }], ["Quanto Mais Caro", "Habilidade cara deixa a próxima ação mais forte.", "Ele nunca pergunta o preço.", { gat: "hab", esc: [["gasto", "dano", 1, 10, 5]] }]],
    },
    magodruida: {
      n: "Mago Druída", p: "Fauna e Flora",
      r: "Cada ação sua ou de aliado faz nascer uma vinha (1d6 + INT). Suas curas ganham INT e seus ataques envenenam.",
      f: "Cada ação sua ou de aliado faz nascer uma vinha (1d6 + INT), que age quando você age.",
      res: { vinha: { s: "vinha em campo", pl: "vinhas em campo", ct: "^vinhas em campo", st: [[3, 1], [5, 2]], cu: [1, [[1, 1], [3, 2]]], vb: "Sacrifica", ga: { v: 1, c: 2, mx: 2, fr: "faz nascer {v} [vinha|vinhas]" }, es: 1 } },
      g: [["nasce", "Quando uma vinha nasce", 0, "Acontece muito: vale 1x por rodada.", { r1: 1 }], ["ataca", "Quando uma vinha fere um inimigo", 0, "Acontece muito: vale 1x por rodada.", { r1: 1 }], ["morre", "Quando uma vinha morre", 1, "Vinha tem 1 de HP, então cai fácil."]],
      c: [["veneno", "contra alvo envenenado", 1]],
      m: [["dano", "as vinhas causam +{v} de dano", 1, 2, "Espinhos maiores"], ["hp", "as vinhas nascem com +{v} de HP", 1, 5, "Raiz mais funda"], ["veneno", "os seus ataques deixam 1 veneno a mais", 1, 0, "Seiva venenosa", { so: "p" }], ["cura", "as curas da Fauna e Flora ganham +{v}", 1, 4, "Folha que cura", { so: "p" }], ["bote", "a primeira vinha da rodada já nasce atacando", 1, 0, "Bote do broto"]],
      i: [["Jardim Faminto", "Vinhas mais fortes e mais difíceis de matar.", "O jardim cresce para o lado de quem sangra.", { mel: { dano: 2, hp: 5 } }], ["Poda", "Uma vinha morre no seu lugar e fecha a ferida.", "Ele corta um galho para salvar a árvore.", { gat: "dano", cus: ["vinha", 1], curV: "hp10" }], ["Broto Apressado", "A primeira vinha da rodada já nasce batendo.", "Mal a terra abre, o espinho sai.", { mel: { bote: 1, dano: 2 } }]],
    },
    /* ------------------------- SUPER-HUMANOS ------------------------- */
    mutante: {
      n: "Mutante", p: "Adaptação",
      r: "Cada habilidade dá 1 ponto de Adaptação (até 6): +1d6 por ponto. Dois pontos zeram o custo da próxima habilidade, e tudo ganha PDR.",
      f: "Cada habilidade dá 1 ponto de Adaptação (até 6): +1d6 por ponto nas habilidades.",
      res: { adapt: { tp: [6, 6], s: "Adaptação", pl: "Adaptação", u: "ponto de Adaptação", m: 1, ct: "^adaptacao$", st: [[3, 1], [6, 2]], cu: [2, [[1, 1], [3, 2]]], ga: { v: 1, c: 1, mx: 2, fr: "ganha {v} de Adaptação" }, es: 1 } },
      g: [["ganha", "Ao ganhar Adaptação", 1, "Liga quando o corpo aprende algo novo."], ["cheio", "Ao chegar ao máximo de Adaptação", 2, "Liga quando os pontos enchem."], ["gasta", "Ao gastar Adaptação para zerar um custo", 1, "Liga quando 2 pontos pagam a habilidade.", { so: "p" }]],
      c: [],
      m: [["ponto", "cada ponto de Adaptação dá +{v} de efeito", 2, 1, "Cada lição conta mais", { mx: 1 }], ["teto", "o máximo de Adaptação sobe para 8", 2, 0, "Corpo sem limite"], ["comeca", "começa o combate com {v} de Adaptação", 1, 1, "Já vem adaptado", { mx: 3 }], ["corpo", "o corpo adaptado dá +{v} de efeito nas habilidades", 1, 4, "Músculo novo", { so: "p" }], ["casca", "gastar Adaptação dá {v} de escudo", 1, 6, "Pele descartada", { so: "p" }]],
      i: [["Couro Novo", "Cada Adaptação endurece a pele.", "O corpo lembra de cada golpe e fecha a porta.", { gat: "@ganha", esc: [["adapt", "esc", 2, 1, 8]] }], ["Evolução Apressada", "Entra na luta adaptado e bate mais.", "Ele já mudou antes de vocês chegarem.", { mel: { comeca: 1, corpo: 4 } }], ["Ápice", "No máximo de Adaptação, o próximo golpe sai mais forte.", "Por um instante, não falta nada ao corpo.", { gat: "@cheio", livre: "o próximo ataque causa +18" }]],
    },
    mordidaradioativa: {
      n: "Mordida Radioativa", p: "Combo Espetacular", fq: "cada acerto dá −1 no próximo ataque da rodada, e bônus de acerto e vantagem não valem no combo",
      r: "Ataque básico ou talento emenda numa habilidade, que emenda num ataque, até errar ou acabar a energia.",
      f: "Ataque básico ou talento emenda numa habilidade, e vice-versa, com até duas ações a mais.",
      res: { acerto: { s: "acerto na rodada", pl: "acertos na rodada", ct: "^acertos na rodada", st: [[2, 1], [3, 2]], es: 1 } },
      g: [["emenda", "Ao emendar um golpe no combo", 1, "Liga a partir do segundo golpe do combo."], ["tres", "Ao chegar ao terceiro golpe do combo", 2, "Liga uma vez por combo."], ["fim", "Quando o combo acaba", 1, "Liga quando você erra ou o combo não tem mais como seguir."]],
      c: [["combo", "durante o combo", 1]],
      m: [["dano", "os golpes emendados causam +{v} de dano", 1, 3, "Ritmo de pancada"], ["en", "cada golpe emendado recupera {v} de energia", 1, 2, "Fôlego no combo"], ["escudo", "cada golpe emendado dá {v} de escudo", 1, 2, "Guarda no combo"], ["raspa", "errar no combo ainda causa {v} de dano", 1, 6, "De raspão"], ["abre", "o golpe que abre o combo causa +{v} de dano", 1, 5, "Abertura forte"]],
      i: [["Teia de Golpes", "Cada golpe emendado bate mais e protege.", "Um golpe puxa o outro, e nenhum deixa brecha.", { mel: { dano: 3, escudo: 2 } }], ["Gancho Final", "O terceiro golpe do combo explode.", "Um, dois, e o terceiro ninguém vê.", { gat: "@tres", dmgV: 16 }], ["Pausa para Respirar", "Quando o combo acaba, a energia volta.", "Ele só para para encher o peito.", { gat: "@fim", livre: "recupera 4 de energia" }]],
    },
    armabiologica: {
      n: "Arma Biológica", p: "Corpo Remodelado",
      r: "Cura que sobra vira vida extra, debuffs não pegam, sanidade vira HP e tudo ganha 3d4 + CON + PDR.",
      f: "Cura que sobra vira vida extra, e tudo ganha 3d4 + CON + PDR.",
      res: { extra: { s: "vida extra", pl: "vida extra", u: "ponto de vida extra", m: 1, virt: "extra", st: [[1, 1], [10, 1], [20, 2]], cu: [5, [[3, 1], [10, 2]]], ga: { v: 4, c: 1, mx: 20, fr: "ganha {v} de vida extra" }, es: 5 } },
      g: [["extra", "Ao ganhar vida extra", 1, "Liga quando a cura passa do seu máximo."], ["imune", "Ao ignorar um debuff", 1, "Liga quando um debuff bate e não pega.", { so: "p" }], ["converte", "Ao converter sanidade em HP", 1, "Vale 1x por rodada.", { so: "p", r1: 1 }]],
      c: [],
      m: [["efeito", "o Corpo Remodelado dá +{v} de efeito", 1, 4, "Corpo mais bruto"], ["cura", "as curas que você recebe ganham +{v}", 1, 3, "Carne que cresce"], ["conv", "a primeira conversão de sanidade em HP da rodada cura +{v}", 1, 5, "Troca vantajosa", { so: "p" }], ["rejeita", "ignorar um debuff causa {v} de dano em quem tentou", 1, 6, "Corpo que rejeita", { so: "p" }], ["golpe", "com vida extra os seus ataques causam +{v} de dano", 1, 5, "Excesso de vida"]],
      i: [["Excesso", "Com vida extra você bate mais, e cura rende mais.", "Tem carne demais nesse corpo, e ela quer briga.", { mel: { golpe: 5, cura: 3 } }], ["Corpo que Rejeita", "Quem tenta te enfraquecer se machuca.", "O veneno entra, olha em volta e volta correndo.", { mel: { rejeita: 6, efeito: 4 } }], ["Casca Viva", "Gasta vida extra para segurar o próximo golpe.", "A pele de sobra serve para isso.", { gat: "dano", cus: ["extra", 5], livre: "o próximo golpe recebido perde 8 de dano" }]],
    },
    ciborgue: {
      n: "Ciborgue", p: "Modificação Tecnológica",
      r: "Cada ação sua ou de aliado carrega um Míssil da Morte; a próxima habilidade gasta todos (1d6 cada). Tudo ganha 2INT + 2PDR.",
      f: "Cada ação sua ou de aliado carrega um Míssil da Morte; a próxima habilidade gasta todos (1d3 cada).",
      res: { missil: { s: "Míssil da Morte", pl: "Mísseis da Morte", ct: "^misseis da morte", st: [[3, 1], [5, 2]], cu: [2, [[1, 1], [4, 2]]], ga: { v: 1, c: 1, mx: 4, fr: "carrega {v} [Míssil da Morte|Mísseis da Morte]" }, es: 1 } },
      g: [["carrega", "Ao carregar um Míssil da Morte", 0, "Acontece muito: vale 1x por rodada.", { r1: 1 }], ["dispara", "Ao disparar os Mísseis da Morte", 1, "Liga quando a habilidade leva os mísseis.", { z: "missil" }]],
      c: [["vazio", "sem nenhum Míssil da Morte", 1]],
      m: [["cada", "cada Míssil da Morte causa +{v} de dano", 2, 1, "Ogiva melhor", { mx: 2 }], ["salva", "disparar os Mísseis da Morte causa +{v} de dano", 1, 5, "Salva reforçada"], ["guarda", "até {v} Mísseis da Morte ficam para a próxima rodada", 1, 3, "Compartimento extra"], ["efeito", "a Modificação Tecnológica dá +{v} de efeito", 1, 4, "Peças novas", { so: "p" }], ["comeca", "começa o combate com {v} [Míssil da Morte|Mísseis da Morte]", 1, 2, "Entra carregado"]],
      i: [["Paiol", "Entra carregado e não perde os mísseis na virada.", "Ele guarda munição até no lugar das costelas.", { mel: { guarda: 3, comeca: 2 } }], ["Contramedida", "Gasta um míssil para revidar.", "O sistema responde antes de ele pensar.", { gat: "dano", cus: ["missil", 1], livre: "contra-ataca com um ataque básico de até 10 de dano" }], ["Salva Dupla", "Os mísseis batem mais e um deles desvia para outro alvo.", "Sempre sobra um para o vizinho.", { gat: "@dispara", livre: "causa 5 de dano em outro inimigo", mel: { salva: 5 } }]],
    },
    herancacosmica: {
      n: "Herança Cósmica", p: "Sinal Cósmico",
      r: "O Sinal Cósmico muda com a classe: regenera o Duelista, dobra a cura do Curandeiro, fortalece os aliados do Estrategista, alimenta o Defensor e cura a Vanguarda ao agir.",
      f: "Versão menor do Sinal Cósmico da sua classe.",
      res: { sinal: { s: "Sinal Cósmico no combate", pl: "Sinais Cósmicos no combate", virt: "sinal", nt: "Conta uma vez por rodada.", st: [[3, 1], [6, 2]], es: 1 } },
      g: [["sinal", "Quando o Sinal Cósmico age", 1, "Liga quando o efeito da sua classe acontece. Vale 1x por rodada.", { r1: 1 }]],
      c: [["ja", "se o Sinal Cósmico já agiu nesta rodada", 1]],
      m: [["forte", "o Sinal Cósmico fica {v} mais forte", 1, 4, "Sinal mais forte", { x: "Soma no efeito da sua classe: HP e energia do Duelista, a cura dobrada do Curandeiro, o dano dos aliados do Estrategista, a energia do Defensor, o ataque extra e o HP da Vanguarda." }], ["aliado", "uma vez por rodada o Sinal Cósmico cura {v} de HP do aliado mais ferido", 1, 5, "Sinal que cura"], ["escudo", "uma vez por rodada o Sinal Cósmico dá {v} de escudo em você", 1, 5, "Sinal que protege"], ["en", "uma vez por rodada o Sinal Cósmico recupera {v} de energia", 1, 3, "Sinal que alimenta"], ["golpe", "uma vez por rodada o Sinal Cósmico causa {v} de dano no inimigo mais próximo", 1, 5, "Sinal que fere"]],
      i: [["Sinal Forte", "O efeito da sua classe cresce e ainda protege.", "Alguém lá em cima aumentou o volume.", { mel: { forte: 4, escudo: 5 } }], ["Estrela Guia", "O Sinal cura um aliado e devolve energia.", "A luz passa por ele e chega em quem precisa.", { mel: { aliado: 5, en: 3 } }], ["Eco das Estrelas", "Cada Sinal da luta deixa o próximo golpe mais forte.", "Quanto mais ele escuta, mais alto responde.", { gat: "@sinal", esc: [["sinal", "dano", 1, 1, 5]] }]],
    },
    mutanteespacial: {
      n: "Mutante Espacial", p: "Radiação Cósmica",
      r: "Cada turno seu (ou 2 ações de aliados) dá 1 de Radiação: +2 de dano por ponto e, a cada 5, 1d6 de energia por turno.",
      f: "Cada turno seu dá 1 de Radiação: +3 de dano por ponto.",
      res: { rad: { s: "Radiação Cósmica", pl: "Radiação Cósmica", u: "ponto de Radiação Cósmica", m: 1, ct: "^radiacao cosmica", st: [[5, 1], [10, 2]], cu: [3, [[2, 1], [5, 2]]], ga: { v: 1, c: 1, mx: 4, fr: "ganha {v} de Radiação Cósmica" }, es: 5 } },
      g: [["ganha", "Ao ganhar Radiação Cósmica", 0, "Acontece todo turno: vale 1x por rodada.", { r1: 1 }], ["cinco", "A cada 5 de Radiação Cósmica", 2, "Liga no 5, no 10, no 15…"], ["descarga", "Ao descarregar a energia da última habilidade", 1, "Liga no acerto que leva a energia da habilidade anterior.", { so: "p" }]],
      c: [],
      m: [["golpe", "a descarga da última habilidade causa +{v} de dano", 1, 4, "Descarga maior", { so: "p" }], ["en", "a Radiação Cósmica recupera +{v} de energia por turno", 1, 3, "Núcleo quente", { so: "p" }], ["dano", "a Radiação Cósmica dá +{v} de dano", 1, 4, "Brilho perigoso"], ["comeca", "começa o combate com {v} de Radiação Cósmica", 1, 2, "Já chega irradiado"]],
      i: [["Meia-Vida", "A cada 5 de Radiação, uma onda acerta todos.", "De tempos em tempos, o corpo dele apita.", { gat: "@cinco", dmgV: 8, dmgA: "inimigos" }], ["Núcleo Instável", "Entra irradiado e bate mais.", "Ninguém fica muito tempo do lado dele.", { mel: { dano: 4, comeca: 2 } }], ["Escudo de Radiação", "Quanto mais Radiação, menos dano recebido.", "O golpe se desfaz antes de chegar.", { esc: [["rad", "red", 1, 5, 4]] }]],
    },
    visitante: {
      n: "Visitante", p: "Ruptura Temporal",
      r: "Recupera 1d4 + PDR de energia por turno, usa talentos fora do turno e ganha Dobras Temporais (até 2) para mexer no tempo.",
      f: "A cada 3 ações suas ou 12 de aliados ganha uma Dobra Temporal (até 2) para mexer no tempo.",
      res: { dobra: { s: "Dobra Temporal", pl: "Dobras Temporais", ct: "^dobra temporal", st: [[1, 1], [2, 2]], cu: [1, [[1, 2]]], ga: { v: 2, c: 1, mx: 4, fr: "adianta a próxima Dobra Temporal em {v} [ação de aliado|ações de aliados]" } } },
      g: [["ganha", "Ao ganhar uma Dobra Temporal", 2, "Demora para acontecer: aguenta um efeito forte."], ["gasta", "Ao gastar uma Dobra Temporal", 2, "Liga em quem recebeu a Dobra."], ["fora", "Ao usar um talento fora do seu turno", 1, "Só o Visitante faz isso.", { so: "p" }]],
      c: [["vazio", "sem nenhuma Dobra Temporal", 1]],
      m: [["en", "a Ruptura Temporal recupera +{v} de energia no seu turno", 1, 3, "Minuto a mais", { so: "p" }], ["cura", "gastar uma Dobra Temporal cura {v} de HP de quem recebe", 1, 8, "Ferida que não houve"], ["escudo", "gastar uma Dobra Temporal dá {v} de escudo a quem recebe", 1, 8, "Instante congelado"], ["golpe", "gastar uma Dobra Temporal causa {v} de dano no inimigo mais próximo", 1, 8, "Tempo que corta"], ["comeca", "começa o combate com 1 Dobra Temporal", 3, 0, "Chega adiantado"], ["dobrac", "a Dobra do dano também dobra a próxima cura de quem recebe", 1, 0, "Cura em dobro"], ["dobrae", "a Dobra do dano também dobra o próximo escudo de quem recebe", 1, 0, "Escudo em dobro"]],
      i: [["Eco do Futuro", "Quem recebe a Dobra se cura e ganha escudo.", "Ele devolve o minuto em que ninguém estava ferido.", { mel: { cura: 8, escudo: 8 } }], ["Relógio Adiantado", "Derrubar um inimigo adianta a próxima Dobra.", "Cada queda é um tique a mais no relógio dele.", { gat: "abate", gan: { dobra: 4 } }], ["Instante Roubado", "Gastar uma Dobra dá força ao próximo aliado.", "O segundo que faltava a um sobra para o outro.", { gat: "@gasta", livre: "o próximo aliado a agir ganha +10 de dano" }]],
    },
    supersoldado: {
      n: "Super Soldado", p: "Escudo Cinético",
      r: "Cada acerto dá uma carga de Energização (até 3): 1d4 de escudo por carga em cada turno. Ataques e habilidades ganham FOR + DES.",
      f: "Cada acerto dá uma carga de Energização (até 3): 1d4 de escudo por carga em cada turno. Habilidades ganham FOR.",
      res: { carga: { tp: [3, 3], s: "carga de Energização", pl: "cargas de Energização", ct: "^energizacao", st: [[2, 1], [3, 1]], cu: [1, [[1, 1], [3, 2]]], ga: { v: 1, c: 1, mx: 2, fr: "ganha {v} [carga|cargas] de Energização" }, es: 1 } },
      g: [["carga", "Ao ganhar uma carga de Energização", 1, "Liga quando o acerto carrega o escudo."], ["cheio", "Ao completar as cargas de Energização", 2, "Liga quando a última carga entra."], ["forma", "Quando o Escudo Cinético se forma", 0, "Liga no começo do seu turno, se houver carga."]],
      c: [],
      m: [["escudo", "o Escudo Cinético dá +{v} de escudo por turno", 1, 3, "Escudo mais denso"], ["teto", "o máximo de cargas de Energização sobe para 4", 1, 0, "Bateria maior"], ["dano", "o Escudo Cinético dá +{v} de dano", 1, 4, "Soco com peso"], ["sobra", "acertar com as cargas cheias causa +{v} de dano", 1, 5, "Carga que transborda"], ["comeca", "começa o combate com {v} [carga|cargas] de Energização", 1, 1, "Entra aquecido", { mx: 3 }]],
      i: [["Carga Máxima", "Uma carga a mais, e golpe forte com elas cheias.", "O soro ainda não achou o limite.", { mel: { teto: 1, sobra: 5 } }], ["Blindagem Viva", "Mais escudo por turno e mais dano.", "O treino dele sempre foi apanhar em pé.", { mel: { escudo: 3, dano: 4 } }], ["Descarga", "Gasta as cargas num golpe só.", "Três batidas para carregar, uma para derrubar.", { gat: "hab", cus: ["carga", 3], dmgV: 24 }]],
    },
    parasita: {
      n: "Parasita", p: "Relação Simbiótica", fq: "a Forma Simbiótica continua gastando energia ao agir e no fim da rodada, e nela você não recupera energia pela arma nem por passivas",
      r: "Alterna entre a Forma Base (+3 de esquiva, +10 de energia por turno de aliado) e a Simbiótica (3 x PDR, vantagem, ação a mais e dano que cura).",
      f: "Alterna para a Forma Simbiótica (PDR de efeito, vantagem, ação a mais e dano que cura), que gasta mais energia.",
      res: { rod: { s: "rodada seguida na Forma Simbiótica", pl: "rodadas seguidas na Forma Simbiótica", virt: "rod", st: [[2, 1]], es: 1 } },
      g: [["entra", "Ao assumir a Forma Simbiótica", 2, "Liga quando o parasita toma a frente."], ["volta", "Ao voltar à Forma Base", 2, "Liga quando você retoma o corpo."], ["dreno", "Ao se curar com um golpe da Forma Simbiótica", 1, "Liga quando o dano vira cura."]],
      c: [["simb", "na Forma Simbiótica", 1], ["base", "na Forma Base", 1]],
      m: [["efeito", "a Forma Simbiótica dá +{v} de efeito", 1, 4, "Garras maiores"], ["casca", "a Forma Simbiótica tira {v} do dano recebido", 1, 3, "Couro vivo"], ["dreno", "a Forma Simbiótica cura +{v} por golpe", 1, 3, "Boca extra"], ["base", "a Forma Base recupera +{v} de energia por turno de aliado", 1, 2, "Descanso do hóspede", { so: "p" }], ["troca", "trocar de forma dá {v} de escudo", 1, 8, "Muda da pele"]],
      i: [["Fome", "Na Forma Simbiótica, bate e se cura mais.", "Ele só fica quieto de barriga cheia.", { mel: { efeito: 4, dreno: 3 } }], ["Troca de Pele", "Cada troca de forma deixa um escudo.", "A casca velha ainda aguenta um golpe.", { mel: { troca: 8, casca: 3 } }], ["Fora de Controle", "Quanto mais tempo na forma, mais dano.", "Cada minuto dele lá fora é mais difícil de trazer para dentro.", { cnd: "@simb", esc: [["rod", "dano", 3, 1, 12]] }]],
    },
    /* ------------------------- SEM PODERES ------------------------- */
    mercenario: {
      n: "Mercenário", p: "Instinto Letal", fq: "a arma continua sem devolver energia, e qualquer outra regeneração de energia perde 20",
      r: "Ataques com a arma ganham nível + 2DES + 2FOR, e a arma tem 30 + nível pontos a mais.",
      f: "Ataques com a arma ganham DES + FOR.",
      res: { golpe: { s: "acerto com a arma no combate", pl: "acertos com a arma no combate", virt: "golpe", st: [[3, 1], [6, 2]], es: 1 } },
      g: [["arma", "Ao acertar com a arma", 1, "Liga a cada ataque básico que acerta."], ["crit", "Ao acertar um crítico com a arma", 2, "Raro: aguenta um efeito forte."], ["tres", "A cada 3 acertos com a arma", 2, "Conta os acertos da luta inteira."], ["abate", "Ao derrubar um inimigo com a arma", 2, "Só conta se o golpe final foi da arma."]],
      c: [["semhab", "se ainda não usou habilidade neste combate", 2]],
      m: [["efeito", "o Instinto Letal dá +{v} de efeito com a arma", 1, 4, "Mão mais pesada"], ["primeiro", "o primeiro ataque com a arma no combate causa +{v} de dano", 1, 12, "Tiro de abertura"], ["mira", "o crítico com a arma causa +{v} de dano", 1, 12, "Ponto certo"], ["ferida", "a arma causa +{v} de dano em quem ela já feriu", 1, 5, "Mesma ferida"], ["sangue", "acertar com a arma cura {v} de HP em você", 1, 3, "Sangue frio"]],
      i: [["Primeiro Sangue", "Abre a luta forte e insiste na mesma ferida.", "O primeiro tiro é o cartão de visita.", { mel: { primeiro: 12, ferida: 5 } }], ["Só Aço", "Sem usar habilidade, a arma bate muito mais.", "Magia falha na hora errada. Metal não.", { cnd: "@semhab", mel: { efeito: 12 } }], ["Ritmo de Tiro", "Cada acerto da luta aumenta o dano.", "Depois do terceiro, ele nem mira mais.", { esc: [["golpe", "dano", 1, 1, 6]] }]],
    },
    assassino: {
      n: "Assassino", p: "Execução Perfeita",
      r: "Duas ações de ataque por rodada, +5 + 3DES em habilidade de alvo único e uma ação na hora ao derrotar um inimigo.",
      f: "+2DES em habilidade de alvo único e uma ação na hora ao derrotar um inimigo.",
      res: { morto: { s: "inimigo derrotado por você", pl: "inimigos derrotados por você", virt: "morto", st: [[1, 1], [2, 2]], es: 1 } },
      g: [["segundo", "No segundo ataque da rodada", 1, "Liga antes de o segundo ataque sair.", { so: "p" }], ["execucao", "Ao ganhar o turno da Execução Perfeita", 2, "Liga quando um inimigo cai e você age de novo."], ["unico", "Ao acertar uma habilidade em um só alvo", 1, "Liga na habilidade de alvo único."]],
      c: [["turno", "no turno da Execução Perfeita", 2], ["seg", "durante o segundo ataque da rodada", 1, { so: "p" }]],
      m: [["unico", "a Execução Perfeita causa +{v} de dano em alvo único", 1, 4, "Corte preciso"], ["segundo", "o segundo ataque da rodada causa +{v} de dano", 1, 5, "Segunda lâmina", { so: "p" }], ["turno", "o turno da Execução Perfeita causa +{v} de dano", 1, 10, "Um puxa o outro"], ["fraco", "a Execução Perfeita causa +{v} de dano em quem tem metade do HP ou menos", 1, 6, "Misericórdia"], ["sombra", "derrotar um inimigo dá {v} de escudo", 1, 8, "Some na sombra"]],
      i: [["Segunda Lâmina", "O segundo ataque sai mais forte, e o alvo único sofre mais.", "A primeira faca distrai. A segunda trabalha.", { mel: { segundo: 5, unico: 4 } }], ["Rastro de Corpos", "Cada inimigo derrubado aumenta o seu dano.", "Ele conta os mortos em voz baixa.", { esc: [["morto", "dano", 3, 1, 9]] }], ["Golpe de Misericórdia", "Termina quem já está caindo, e emenda no próximo.", "Ninguém fica no chão por muito tempo.", { mel: { fraco: 6, turno: 10 } }]],
    },
    detetive: {
      n: "Detetive", p: "Perito Criminal",
      r: "Aponta os pontos fracos: todos ganham 3 x Percepção de dano por 2 rodadas. O ataque básico tem acerto garantido.",
      f: "Aponta os pontos fracos: todos ganham 2 x Percepção de dano por 2 rodadas.",
      res: { ponto: { s: "ponto fraco apontado no combate", pl: "pontos fracos apontados no combate", virt: "ponto", st: [[2, 1]], es: 1 } },
      g: [["aponta", "Ao apontar os pontos fracos", 1, "Liga quando você usa o Perito Criminal."], ["aliado", "Quando um aliado acerta um ponto fraco", 1, "Vale 1x por rodada, com o Perito ativo.", { r1: 1 }]],
      c: [["ativo", "com os pontos fracos à mostra", 1]],
      m: [["dano", "o Perito Criminal dá +{v} de dano a todos", 1, 2, "Laudo mais fino"], ["dura", "o Perito Criminal dura +1 rodada", 2, 0, "Pista que não esfria"], ["acerto", "o Perito Criminal dá +1 de acerto a todos", 2, 0, "Mira guiada"], ["basico", "o ataque garantido causa +{v} de dano", 1, 5, "Tiro certo", { so: "p" }], ["escudo", "apontar os pontos fracos dá {v} de escudo aos aliados", 1, 5, "Todo mundo avisado"]],
      i: [["Cobertura", "Apontar os pontos fracos também protege o grupo.", "Ele avisa de onde vem o próximo golpe.", { mel: { escudo: 5, dano: 2 } }], ["Dossiê", "Cada leitura da luta deixa você mais certeiro.", "Na terceira página, já se sabe o fim.", { esc: [["ponto", "acerto", 1, 1, 2]] }], ["Caso Aberto", "Com a pista à mostra, os aliados te carregam.", "Cada acerto deles é uma nota no caderno.", { gat: "@aliado", livre: "o próximo ataque causa +12" }]],
    },
    armaduratecnologica: {
      n: "Armadura Tecnológica", p: "Armadura Tecnológica", fq: "sem a armadura o seu HP continua limitado a 10, e armadura quebrada não volta na luta",
      r: "Dentro da armadura: energia a mais, o dano vai para a energia e habilidades ganham 2INT + nível. Ao sair, a energia recarrega em dobro.",
      f: "Dentro da armadura, a energia vira o seu HP, habilidades custam 10 e agir gasta 5.",
      res: { abs: { s: "dano absorvido pela armadura", pl: "dano absorvido pela armadura", u: "ponto de dano absorvido pela armadura", m: 1, virt: "abs", st: [[20, 1]], es: 10 } },
      g: [["entra", "Ao entrar na armadura", 1, "Vale 1x por rodada.", { r1: 1 }], ["sai", "Ao sair da armadura", 1, "Vale 1x por rodada.", { r1: 1 }], ["absorve", "Quando a armadura absorve um golpe", 1, "Liga a cada golpe que a armadura segura."], ["quebra", "Quando a armadura quebra", 2, "Acontece no máximo uma vez por luta."]],
      c: [["dentro", "dentro da armadura", 0], ["fora", "fora da armadura", 2]],
      m: [["casca", "a armadura tira {v} de cada golpe", 1, 3, "Placa mais grossa"], ["hab", "a armadura dá +{v} de efeito nas habilidades", 1, 4, "Canais limpos", { so: "p" }], ["recarga", "a recarga da armadura recupera +{v} de energia", 1, 5, "Carregador rápido", { so: "p" }], ["boom", "a Autodestruição causa +{v} de dano", 1, 20, "Último protocolo", { so: "p" }], ["placas", "uma vez por rodada entrar na armadura dá {v} de escudo", 1, 8, "Partida blindada"], ["devolve", "cada golpe absorvido devolve {v} de dano ao atacante", 1, 3, "Placa reativa"]],
      i: [["Placas Reativas", "Cada golpe na armadura perde força e volta em parte.", "Bater nele é bater numa porta trancada.", { mel: { casca: 3, devolve: 3 } }], ["Partida a Frio", "Entrar na armadura dá escudo, e ela aguenta mais.", "O visor acende antes do coração acelerar.", { mel: { placas: 8, casca: 3 } }], ["Protocolo de Pane", "Quando a armadura quebra, ela leva alguém junto.", "Se é para perder, que não seja sozinha.", { gat: "@quebra", dmgV: 16, dmgA: "inimigos" }]],
    },
    motoqueira: {
      n: "Motoqueira", p: "Espírito da Estrada", fq: "a moto continua caindo com 10 de HP (20 na fragmentada)",
      r: "Pilotando a moto: DoTs nos inimigos ganham 3DES, habilidades de DoT custam menos, curas prolongadas ganham 3DES e o ataque básico força os DoTs.",
      f: "Pilotando a moto: DoTs nos inimigos ganham 2DES.",
      res: { dots: { s: "DoT ativo nos inimigos", pl: "DoTs ativos nos inimigos", virt: "dots", st: [[2, 1], [4, 2]], es: 1 } },
      g: [["forca", "Ao forçar os DoTs com o ataque básico", 1, "Liga quando o ataque acorda o dano contínuo.", { so: "p" }], ["ronco", "Quando um DoT recebe o bônus da moto", 0, "Acontece muito: vale 1x por rodada.", { r1: 1 }], ["cai", "Ao cair da moto", 2, "Liga quando o HP derruba você."], ["volta", "Ao voltar para a moto", 2, "Liga quando a cura põe você de pé de novo."]],
      c: [["moto", "pilotando a moto", 0], ["ape", "sem a moto", 2]],
      m: [["dot", "a moto dá +{v} de dano aos DoTs", 1, 3, "Motor mais bravo"], ["cura", "a moto dá +{v} nas curas e escudos em aliados", 1, 4, "Carona segura", { so: "p" }], ["forca", "forçar os DoTs causa +{v} de dano", 1, 5, "Freada seca", { so: "p" }], ["barato", "as habilidades de DoT gastam {v} de energia a menos", 1, 3, "Tanque econômico", { so: "p" }], ["queda", "cair da moto dá {v} de escudo", 1, 12, "Cair rolando"], ["curas", "forçar os DoTs também força as curas contínuas do grupo", 2, 0, "Ronco que cura", { so: "p" }]],
      i: [["Asfalto Quente", "DoTs mais fortes, e cair não dói tanto.", "Onde ela passa, o chão fica marcado.", { mel: { dot: 3, queda: 12 } }], ["Rastro de Fogo", "Cada DoT nos inimigos aumenta o seu dano.", "Ela sente o cheiro de quem está queimando.", { esc: [["dots", "dano", 1, 1, 6]] }], ["A Pé e com Raiva", "Sem a moto, o próximo golpe é bem mais forte.", "Mexeram com a moto, agora ficou pessoal.", { gat: "@cai", livre: "o próximo ataque causa +18" }]],
    },
    engenheiro: {
      n: "Engenheiro", p: "Oficina de Campo",
      r: "Cada turno de aliado dá 1 de Sucata para montar engenhocas quando quiser. Tudo ganha INT.",
      f: "A cada 2 ações de aliado ganha 1 de Sucata para montar engenhocas.",
      res: { sucata: { s: "Sucata", pl: "Sucata", u: "Sucata", m: 1, ct: "^sucata$", st: [[3, 1], [6, 2]], cu: [1, [[1, 1], [3, 2]]], ga: { v: 1, c: 1, mx: 3, fr: "ganha {v} de Sucata" }, es: 1 } },
      g: [["ganha", "Ao ganhar Sucata", 0, "Acontece muito: vale 1x por rodada.", { r1: 1 }], ["monta", "Ao montar uma engenhoca", 1, "Liga a cada engenhoca montada."]],
      c: [],
      m: [["devolve", "montar uma engenhoca devolve {v} de Sucata", 1, 1, "Sobra de peça", { mx: 2 }], ["efeito", "a Oficina de Campo dá +{v} de efeito", 1, 4, "Ferramenta boa", { so: "p" }], ["hp", "as engenhocas entram com +{v} de HP", 1, 8, "Chapa reforçada"], ["dano", "as engenhocas causam +{v} de dano", 1, 3, "Calibre maior"], ["comeca", "começa o combate com {v} de Sucata", 1, 2, "Bolso cheio"], ["escudo", "montar uma engenhoca dá {v} de escudo em você", 1, 5, "Bancada de cobertura"]],
      i: [["Sobra de Peça", "Entra com Sucata e gasta menos em cada engenhoca.", "Na oficina dele nada vira lixo.", { mel: { devolve: 1, comeca: 2 } }], ["Gambiarra", "Gasta Sucata para improvisar um escudo.", "Uma tampa, dois parafusos, e aguenta.", { gat: "dano", cus: ["sucata", 1], escV: "hp10" }], ["Engrenagem Reforçada", "Engenhocas mais duras e que batem mais.", "Ele aperta cada parafuso duas vezes.", { mel: { hp: 8, dano: 3 } }]],
    },
    cacador: {
      n: "Caçador", p: "Predatório",
      r: "Marca uma presa. Na frente, você ganha +5 de dano quando ela ou você age; atrás, o grupo ganha. Quando a presa age, você ataca.",
      f: "Marca uma presa. Na frente, você ganha +5 quando ela age (até 45); atrás, o grupo ganha +3.",
      res: { bonus: { tp: [0, 45], s: "Bônus da presa", pl: "Bônus da presa", u: "ponto de Bônus da presa", m: 1, ct: "^bonus da presa", st: [[10, 1], [20, 2]], cu: [5, [[5, 1], [10, 2]]], ga: { v: 2, c: 1, mx: 10, fr: "ganha {v} de Bônus da presa" }, es: 5 } },
      g: [["age", "Quando a presa age", 1, "Liga a cada ação da presa."], ["acerta", "Ao acertar a presa", 1, "Liga a cada acerto na presa."], ["cai", "Quando a presa cai", 2, "Não importa quem deu o golpe final."], ["marca", "Ao marcar uma presa", 1, "Vale 1x por rodada.", { r1: 1 }]],
      c: [["presa", "contra a presa", 1], ["outro", "contra quem não é a presa", 1]],
      m: [["cresce", "o Bônus da presa cresce +{v} quando ela age", 1, 1, "Faro mais fino", { mx: 3 }], ["matilha", "os aliados causam +{v} de dano na presa", 1, 3, "Caçada em grupo"], ["bote", "o ataque extra na presa causa +{v} de dano", 1, 5, "Bote", { so: "p" }], ["sangue", "a presa com metade do HP ou menos sofre +{v} de dano seu", 1, 6, "Cheiro de sangue"], ["troca", "derrubar a presa dá {v} de escudo", 1, 8, "Pele de troféu"]],
      i: [["Fome da Caçada", "O bônus cresce mais rápido, e a presa ferida sofre mais.", "Quanto mais ela corre, melhor ele sente.", { mel: { cresce: 1, sangue: 6 } }], ["Matilha", "Todo mundo bate mais forte na presa.", "Ele aponta, o grupo cerca.", { mel: { matilha: 3, sangue: 6 } }], ["Gosto da Caça", "Acertar a presa cura você.", "A primeira mordida é dele.", { gat: "@acerta", curV: "hp10" }]],
    },
    desperto: {
      n: "Desperto", p: "Despertar", fq: "as suas habilidades continuam causando metade do efeito",
      r: "Habilidades com metade do efeito, uma por rodada fora da ação principal, e recuperam energia. O ataque básico pode gastar energia 1:1.",
      f: "O ataque básico pode gastar energia 1:1, e agir recupera ESP de energia.",
      res: { carga: { s: "energia no ataque básico", pl: "energia no ataque básico", u: "ponto de energia no ataque básico", m: 1, virt: "carga", st: [[10, 1], [20, 2]], es: 5 } },
      g: [["extra", "Ao usar a habilidade extra do Despertar", 1, "Liga na habilidade que não gasta a sua ação.", { so: "p" }], ["solta", "Ao acertar um ataque básico carregado", 1, "Liga quando o golpe leva energia junto."], ["regen", "Ao recuperar energia pelo Despertar", 0, "Vale 1x por rodada.", { r1: 1 }]],
      c: [["carregado", "com o ataque básico carregado", 1]],
      m: [["carga", "o ataque básico carregado causa +{v} de dano", 1, 5, "Punho cheio"], ["regen", "as habilidades do Despertar recuperam +{v} de energia", 1, 3, "Respiração longa", { so: "p" }], ["corpo", "o Despertar dá +{v} de dano corpo a corpo", 1, 4, "Corpo desperto", { so: "p" }], ["sobra", "o ataque básico carregado devolve {v} de energia", 1, 4, "Energia que volta"], ["combo", "a habilidade extra do Despertar dá +{v} de dano ao próximo ataque básico", 1, 6, "Um-dois", { so: "p" }], ["agir", "o Despertar recupera +{v} de energia ao agir", 1, 2, "Fluxo constante", { so: "f" }]],
      i: [["Punho Carregado", "O básico com energia bate mais e devolve um pouco.", "Ele solta o ar junto com o golpe.", { mel: { carga: 5, sobra: 4 } }], ["Um-Dois", "A habilidade prepara, o soco termina.", "O primeiro só serve para abrir a guarda.", { mel: { combo: 6, corpo: 4 } }], ["Eco do Golpe", "Acertar carregado espalha a força.", "A onda passa por um e chega no outro.", { gat: "@solta", livre: "causa 10 de dano em outro inimigo" }]],
    },
    magnata: {
      n: "Magnata", p: "Capitalismo",
      r: "Começa com 2 Fundos e recebe 1d6 por rodada para pagar até 4 serviços quando quiser.",
      f: "Recebe 1d3 Fundos por rodada para pagar até 2 serviços.",
      res: { fundo: { s: "Fundo", pl: "Fundos", ct: "^fundos$", st: [[5, 1], [10, 2]], cu: [1, [[1, 1], [3, 2]]], ga: { v: 1, c: 1, mx: 3, fr: "ganha {v} [Fundo|Fundos]" }, es: 1 } },
      g: [["recebe", "Ao receber Fundos no começo da rodada", 0, "Liga todo começo de rodada."], ["servico", "Ao pagar um serviço", 1, "Liga a cada serviço pago."], ["contrata", "Ao contratar um minion", 1, "Liga a cada contratação."], ["zera", "Ao gastar o último Fundo", 2, "Liga quando o caixa chega a 0.", { z: "fundo" }]],
      c: [["vazio", "sem nenhum Fundo", 2]],
      m: [["rende", "os Fundos rendem +{v} por rodada", 1, 1, "Juros", { mx: 3 }], ["troco", "pagar um serviço devolve {v} [Fundo|Fundos]", 1, 1, "Troco", { mx: 2 }], ["comeca", "começa o combate com +{v} [Fundo|Fundos]", 1, 2, "Caixa dois"], ["minion", "os minions ficam {v} mais fortes", 1, 3, "Bônus por desempenho", { x: "Soma no que o minion da sua classe faz: dano, cura, escudo ou bônus de dano. Na Vanguarda, ele também dá esse valor de escudo em você quando age." }], ["hp", "os minions entram com +{v} de HP", 1, 8, "Plano de saúde"]],
      i: [["Juros", "Começa com mais dinheiro e rende mais.", "O dinheiro dele trabalha enquanto ele dorme.", { mel: { rende: 1, comeca: 2 } }], ["Seguro de Vida", "Gasta Fundos para segurar um golpe.", "Tem sempre alguém pago para ficar na frente.", { gat: "dano", cus: ["fundo", 1], livre: "o próximo golpe recebido perde 8 de dano" }], ["Folha de Pagamento", "Minions mais fortes e mais resistentes.", "Funcionário satisfeito bate melhor.", { mel: { minion: 3, hp: 8 } }]],
    },
    /* --------------------------- DIVINOS --------------------------- */
    astro: {
      n: "Astro", p: "Popularidade", fq: "apanhar continua tirando Fãs, e a falha crítica leva metade",
      r: "Junta Fãs usando habilidades, atacando e desviando. Cada Fã deixa a trilha de carreira mais forte, e eles zeram quando ela age.",
      f: "Escolhe uma trilha de carreira menor, que ajuda os aliados.",
      res: { fa: { s: "Fã", pl: "Fãs", ct: "^fas$", so: "p", st: [[5, 1], [10, 2]], cu: [2, [[2, 1], [5, 2]]], ga: { v: 1, c: 1, mx: 4, fr: "ganha {v} [Fã|Fãs]" }, es: 2 }, show: { s: "trilha tocada no combate", pl: "trilhas tocadas no combate", virt: "show", nt: "Conta uma vez por rodada.", st: [[3, 1]], es: 1 } },
      g: [["ganha", "Ao ganhar Fãs", 0, "Acontece muito: vale 1x por rodada.", { so: "p", r1: 1 }], ["trilha", "Quando a trilha de carreira age", 1, "Vale 1x por rodada.", { r1: 1 }], ["perde", "Ao perder Fãs", 1, "Liga quando você apanha ou tropeça.", { so: "p" }]],
      c: [],
      m: [["trilha", "a trilha de carreira fica {v} mais forte", 1, 3, "Hit do momento", { x: "Soma no que a sua trilha faz: cura, energia, dano ou desconto nas habilidades do grupo." }], ["guarda", "a trilha de carreira guarda {v} [Fã|Fãs]", 1, 2, "Fã de carteirinha", { so: "p" }], ["comeca", "começa o combate com {v} [Fã|Fãs]", 1, 3, "Fila na porta", { so: "p" }], ["critico", "acertar um crítico rende {v} [Fã|Fãs]", 1, 3, "Lance de plateia", { so: "p" }], ["palco", "uma vez por rodada a trilha de carreira dá {v} de escudo em você", 1, 4, "Segurança do palco"]],
      i: [["Palco Cheio", "A trilha rende mais e ainda protege você.", "Com a casa cheia, nada encosta nele.", { mel: { trilha: 3, palco: 4 } }], ["Bis", "Acertar um crítico levanta a plateia.", "Eles pediram mais um, e ele deu.", { mel: { critico: 3, comeca: 3 } }], ["Turnê Longa", "Cada vez que a trilha age, você bate mais.", "Na última cidade, a voz já está quente.", { esc: [["show", "dano", 1, 1, 6]] }]],
    },
    devoto: {
      n: "Devoto", p: "Espírito Santo",
      r: "Cada talento dá 2 de Devoção; com 15 vem o Julgamento Divino. O Favor do seu celestial age sozinho.",
      f: "O Favor do seu celestial age sozinho.",
      res: { dev: { tp: [14], s: "Devoção", pl: "Devoção", u: "ponto de Devoção", m: 1, ct: "^devocao", so: "p", st: [[5, 1], [10, 2]], cu: [3, [[2, 1], [5, 2]]], ga: { v: 1, c: 1, mx: 3, fr: "ganha {v} de Devoção" }, es: 3 }, fav: { s: "Favor Divino no combate", pl: "Favores Divinos no combate", virt: "fav", nt: "Conta uma vez por rodada.", st: [[3, 1]], es: 1 } },
      g: [["ganha", "Ao ganhar Devoção", 1, "Liga a cada ganho, de talento ou do Favor.", { so: "p" }], ["julg", "Ao completar a Devoção", 2, "Liga junto com o Julgamento Divino.", { so: "p", z: "dev" }], ["favor", "Quando o Favor Divino age", 1, "Vale 1x por rodada.", { r1: 1 }]],
      c: [["julg", "durante o Julgamento Divino", 2, { so: "p" }]],
      m: [["talento", "cada talento dá +{v} de Devoção", 1, 1, "Fé teimosa", { so: "p", mx: 2 }], ["favor", "o Favor Divino fica {v} mais forte", 1, 3, "Mão mais pesada", { x: "Soma no número do Favor do seu celestial: cura, dano, energia ou sangramento. No Tempo vira energia, no Destino vira dano na marca e no Caos reforça a habilidade repetida." }], ["comeca", "começa o combate com {v} de Devoção", 1, 3, "Chega rezado", { so: "p" }], ["graca", "completar a Devoção cura {v} de HP dos aliados", 1, 8, "Graça", { so: "p" }], ["manto", "uma vez por rodada o Favor Divino dá {v} de escudo em você", 1, 4, "Manto"]],
      i: [["Mão do Celestial", "O Favor fica mais forte e ainda protege.", "Ele sente o toque no ombro antes de cada golpe.", { mel: { favor: 3, manto: 4 } }], ["Fé Teimosa", "Junta Devoção mais rápido.", "Reza em pé, reza correndo, reza sangrando.", { mel: { talento: 1, comeca: 3 } }], ["Ladainha", "Cada Favor da luta deixa você mais forte.", "Na terceira vez, a prece já sai sozinha.", { esc: [["fav", "dano", 1, 1, 6]] }]],
    },
    receptaculo: {
      n: "Receptáculo", p: "Dualidade", fq: "com a sanidade em 0, a entidade continua tomando o corpo",
      r: "Depois de agir, o próximo turno sai energizado: +3d6 + ESP de dano, +2d6 + ESP de cura e +5 de acerto. Depois, um turno para recarregar.",
      f: "Depois de uma rodada, o próximo turno sai energizado: +2d6 + ESP de dano, +1d6 + ESP de cura e +5 de acerto.",
      res: { energ: { s: "energia da Dualidade", pl: "energia da Dualidade", bin: 1, ct: "^energizado$", st: [], cu: [1, [[1, 2]]], ga: { v: 1, c: 3, mx: 1, fr: "fica energizado pela Dualidade" } }, desc: { s: "descarga da Dualidade no combate", pl: "descargas da Dualidade no combate", virt: "desc", st: [[2, 1]], es: 1 } },
      g: [["energiza", "Ao ficar energizado", 1, "Liga quando a energia da Dualidade enche."], ["solta", "Ao soltar a energia da Dualidade", 1, "Liga no golpe ou na cura que leva a energia.", { z: "energ" }]],
      c: [["on", "com a energia da Dualidade pronta", 1], ["off", "sem a energia da Dualidade", 1]],
      m: [["dano", "a Dualidade causa +{v} de dano", 1, 5, "Voz mais alta"], ["cura", "a Dualidade cura +{v}", 1, 4, "Mão emprestada"], ["calma", "soltar a energia da Dualidade recupera {v} de sanidade", 1, 3, "Silêncio na cabeça"], ["pele", "soltar a energia da Dualidade dá {v} de escudo", 1, 5, "Casca do hóspede"], ["comeca", "começa o combate energizado", 2, 0, "Ela já estava acordada"]],
      i: [["Duas Vozes", "A Dualidade bate e cura mais.", "Quando ele fala, outra voz fala junto.", { mel: { dano: 5, cura: 4 } }], ["Respiro", "Soltar a energia acalma a mente e protege.", "Por um segundo, a cabeça fica só dele.", { mel: { calma: 3, pele: 5 } }], ["Hóspede Inquieto", "Cada descarga acerta mais um inimigo.", "Ela nunca se contenta com um só.", { gat: "@solta", livre: "causa 5 de dano em outro inimigo", mel: { dano: 5 } }]],
    },
    cavaleirosdeesmeralda: {
      n: "Cavaleiros de Esmeralda", p: "Caminho da Humanidade",
      r: "A arma ganha ESP, a cura ganha 3 x ESP e limpa um debuff, curar aliado devolve 5 de energia e usar talento reduz outra recarga.",
      f: "A arma ganha ESP e fere criaturas da noite.",
      res: { red: { tp: [3], s: "recarga reduzida na rodada", pl: "recargas reduzidas na rodada", ct: "^reducoes de recarga", so: "p", st: [[2, 1]], es: 1 }, lam: { s: "acerto com a arma de esmeralda", pl: "acertos com a arma de esmeralda", virt: "golpe", st: [[3, 1]], es: 1 } },
      g: [["arma", "Ao ferir com a arma de esmeralda", 1, "Liga a cada ataque básico que acerta."], ["limpa", "Ao limpar um debuff com a sua cura", 1, "Liga quando a cura tira um debuff.", { so: "p" }], ["reduz", "Ao reduzir a recarga de um talento", 1, "Liga até 3 vezes por rodada.", { so: "p" }]],
      c: [],
      m: [["arma", "a arma de esmeralda causa +{v} de dano", 1, 4, "Lâmina verde"], ["sangue", "a arma de esmeralda cura {v} de HP em você", 1, 3, "Verde que cura"], ["cura", "a cura da Humanidade ganha +{v}", 1, 4, "Mão mais quente", { so: "p" }], ["en", "curar alguém do grupo recupera +{v} de energia", 1, 2, "Gratidão", { so: "p" }], ["limpa", "a cura da Humanidade limpa 1 debuff a mais", 1, 0, "Limpeza completa", { so: "p" }], ["reduz", "a Humanidade reduz 1 recarga a mais por rodada", 1, 0, "Disciplina", { so: "p" }]],
      i: [["Lâmina Verde", "A arma bate mais e cura você.", "A esmeralda bebe um pouco do que derrama.", { mel: { arma: 4, sangue: 3 } }], ["Mão que Limpa", "A cura tira mais debuffs e devolve energia.", "Onde ele toca, a praga vai embora.", { mel: { limpa: 1, en: 2 } }], ["Juramento", "Reduzir uma recarga protege quem está pior.", "Cada passo do treino tem um nome para defender.", { gat: "@reduz", livre: "concede 6 de escudo ao aliado mais ferido" }]],
    },
    andarilho: {
      n: "Andarilho", p: "Caminho da Corrupção",
      r: "Perder HP dá Corrupção (até 40): +2 de efeito por ponto. Consumir HP num golpe vira o dobro em dano, e tudo ganha 4 + nível.",
      f: "Perder HP dá Corrupção (até 20): +1 de dano por ponto.",
      res: { cor: { tp: [40, 20], s: "Corrupção", pl: "Corrupção", u: "ponto de Corrupção", m: 1, ct: "^corrupcao", st: [[5, 1], [10, 2]], cu: [3, [[2, 1], [5, 2]]], ga: { v: 1, c: 1, mx: 3, fr: "ganha {v} de Corrupção" }, es: 5 } },
      g: [["ganha", "Ao ganhar Corrupção", 1, "Liga quando o HP cai e a mancha cresce."], ["consome", "Ao consumir HP num golpe", 1, "Liga quando você paga o golpe com vida.", { so: "p" }]],
      c: [],
      m: [["efeito", "o Caminho da Corrupção dá +{v} de efeito", 1, 4, "Mancha mais escura", { so: "p" }], ["golpe", "consumir HP num golpe causa +{v} de dano", 1, 6, "Preço justo", { so: "p" }], ["volta", "consumir HP num golpe cura {v} de HP se ele acertar", 1, 4, "Troco em sangue", { so: "p" }], ["fundo", "perder HP rende +{v} de Corrupção", 2, 1, "Fundo do poço", { mx: 1 }], ["comeca", "começa o combate com {v} de Corrupção", 1, 2, "Já vem manchado"], ["casca", "ganhar Corrupção dá {v} de escudo", 1, 3, "Casca podre"]],
      i: [["Preço Justo", "Pagar com vida bate mais e devolve um pouco.", "Ele paga com sangue e cobra cada gota.", { mel: { golpe: 6, volta: 4 } }], ["Fundo do Poço", "Cada perda de HP conta em dobro na Corrupção.", "Quanto mais fundo, mais ele enxerga.", { mel: { fundo: 1 } }], ["Casca Podre", "Cada ganho de Corrupção vira escudo.", "A ferida seca vira couro.", { mel: { casca: 3, comeca: 2 } }]],
    },
    portadordereliquia: {
      n: "Portador de Relíquia", p: "O Coração da Relíquia",
      r: "Gera Pulsos (até 10) que dão energia ao grupo todo começo de rodada, ou gasta todos numa Sobrecarga em um aliado.",
      f: "Gera 1 Pulso por turno seu (até 4), que dá energia ao grupo todo começo de rodada.",
      res: { pulso: { tp: [10, 4], s: "Pulso", pl: "Pulsos", ct: "^pulsos?$", st: [[3, 1], [6, 2]], cu: [1, [[1, 1], [3, 2]]], ga: { v: 1, c: 2, mx: 2, fr: "ganha {v} [Pulso|Pulsos]" }, es: 1 } },
      g: [["ganha", "Ao ganhar um Pulso", 0, "Acontece quase todo turno: vale 1x por rodada.", { r1: 1 }], ["onda", "Quando a Relíquia energiza os aliados", 0, "Liga no começo da rodada, se houver Pulso."], ["sobrecarga", "Ao usar a Sobrecarga", 2, "Liga em quem recebeu a Sobrecarga.", { so: "p", z: "pulso" }]],
      c: [],
      m: [["onda", "a Relíquia recupera +{v} de energia dos aliados por rodada", 1, 2, "Batida mais forte"], ["carga", "a Sobrecarga dá +{v} de efeito", 1, 8, "Sobrecarga maior", { so: "p" }], ["guarda", "a Sobrecarga guarda {v} [Pulso|Pulsos]", 1, 2, "Pulso que fica", { so: "p" }], ["comeca", "começa o combate com {v} [Pulso|Pulsos]", 1, 2, "Relíquia desperta"], ["escudo", "a Relíquia dá {v} de escudo aos aliados por rodada", 1, 3, "Luz que protege"], ["calma", "a Relíquia recupera {v} de sanidade dos aliados por rodada", 1, 2, "Luz que acalma"]],
      i: [["Batida do Coração", "A onda da Relíquia dá mais energia e escudo.", "Quando ela bate, todo mundo sente no peito.", { mel: { onda: 2, escudo: 3 } }], ["Reserva", "Entra com Pulsos e não gasta todos.", "Ele nunca deixa a chama apagar.", { mel: { guarda: 2, comeca: 2 } }], ["Pulso de Defesa", "Gasta um Pulso para levantar um escudo.", "A Relíquia protege quem a carrega.", { gat: "dano", cus: ["pulso", 1], escV: "hp10" }]],
    },
    ocultista: {
      n: "Ocultista", p: "Ocultismo", fq: "o ataque básico continua sem recuperar energia",
      r: "Habilidades geram 2 Runas e ataques básicos geram 1. Cada Runa dá +3 de efeito, ou vira 5 de energia quando você quiser.",
      f: "Habilidades geram 2 Runas. Cada Runa dá +1 de efeito, ou vira 5 de energia quando você quiser.",
      res: { runa: { s: "Runa do Oculto", pl: "Runas do Oculto", ct: "^runas do oculto", st: [[5, 1], [10, 1], [20, 2]], cu: [2, [[1, 1], [5, 2]]], ga: { v: 1, c: 1, mx: 4, fr: "ganha {v} [Runa do Oculto|Runas do Oculto]" }, es: 5 } },
      g: [["ganha", "Ao ganhar Runas do Oculto", 0, "Acontece muito: vale 1x por rodada.", { r1: 1 }], ["quebra", "Ao trocar Runas por energia", 1, "Vale 1x por rodada.", { r1: 1 }]],
      c: [],
      m: [["troca", "cada Runa trocada recupera +{v} de energia", 1, 1, "Tinta mais forte", { mx: 3 }], ["efeito", "o Ocultismo dá +{v} de efeito nas habilidades", 1, 4, "Palavra proibida"], ["rodada", "o Ocultismo recupera +{v} de energia por rodada", 1, 3, "Sussurro constante", { so: "p" }], ["comeca", "começa o combate com {v} [Runa do Oculto|Runas do Oculto]", 1, 3, "Pele já escrita"], ["basico", "o ataque básico gera +{v} Runa do Oculto", 1, 1, "Riscar com a lâmina", { so: "p", mx: 1 }]],
      i: [["Escrita Rápida", "Entra com Runas e as habilidades batem mais.", "A pele dele já veio rabiscada.", { mel: { comeca: 3, efeito: 4 } }], ["Véu de Símbolos", "Cada 5 Runas seguram um pouco do dano.", "Os símbolos giram e o golpe se perde neles.", { esc: [["runa", "red", 1, 5, 4]] }], ["Preço da Runa", "Gasta Runas para a habilidade ferir mais.", "Uma palavra apagada, uma ferida aberta.", { gat: "hab", cus: ["runa", 2], dmgV: 16 }]],
    },
    condenado: {
      n: "Condenado", p: "Maldição", fq: "cura e sanidade vindas dos aliados continuam virando energia",
      r: "Autocura e regeneração de HP triplicadas, 2d10 + ESP de HP e energia por rodada, +ESP + PDR nos ataques, e volta de um golpe fatal pagando sanidade.",
      f: "Autocura e regeneração de HP em dobro. Cura de aliado vira energia.",
      res: { perdido: { s: "HP perdido no combate", pl: "HP perdido no combate", u: "ponto de HP perdido no combate", m: 1, virt: "perdido", st: [[40, 1]], es: 10 } },
      g: [["recusa", "Quando a cura de um aliado vira energia", 1, "Liga quando alguém tenta curar você."], ["retorna", "Ao voltar de um golpe fatal", 2, "Raro e dramático: aguenta um efeito forte.", { so: "p" }], ["rodada", "Quando a Maldição regenera você", 0, "Liga no fim de cada rodada.", { so: "p" }], ["autocura", "Ao usar a autocura da Maldição", 1, "Liga quando você mesmo se cura."]],
      c: [["retornou", "se já voltou de um golpe fatal neste combate", 2, { so: "p" }]],
      m: [["ataque", "a Maldição dá +{v} de dano nos ataques", 1, 4, "Ódio antigo", { so: "p" }], ["rodada", "a Maldição regenera +{v} de HP e energia por rodada", 1, 3, "Prisão que alimenta", { so: "p" }], ["rancor", "voltar de um golpe fatal causa {v} de dano no atacante", 1, 15, "Rancor", { so: "p" }], ["folego", "voltar de um golpe fatal deixa você com +{v} de HP", 1, 10, "Fôlego de condenado", { so: "p" }], ["recusa", "a cura recusada rende +{v} de energia", 1, 4, "Corrente que range"], ["auto", "a autocura da Maldição ganha +{v}", 1, 5, "Ferida que fecha"]],
      i: [["Rancor", "Quem te derruba leva o troco, e você volta mais inteiro.", "Ele volta sempre, e volta com raiva.", { mel: { rancor: 15, folego: 10 } }], ["Dor que Ensina", "Cada 10 de HP perdido na luta aumenta o seu dano.", "A corrente aperta, e ele aprende.", { esc: [["perdido", "dano", 1, 10, 5]] }], ["Mão Fechada", "A sua cura rende mais, e a dos outros vira mais energia.", "Ele não aceita ajuda, mas guarda o gesto.", { mel: { auto: 5, recusa: 4 } }]],
    },
    bruxa: {
      n: "Bruxa", p: "Pacto",
      r: "Habilidades ganham ESP + INT + PDR + nível. Uma vez por rodada, 5 + 1d10 de sanidade pagam uma habilidade a mais.",
      f: "Uma vez por rodada, 5 + 1d10 de sanidade pagam uma habilidade a mais.",
      res: { pago: { s: "sanidade entregue ao Pacto", pl: "sanidade entregue ao Pacto", u: "ponto de sanidade entregue ao Pacto", m: 1, virt: "pacto", st: [[10, 1], [25, 2]], es: 5 } },
      g: [["sela", "Ao selar o Pacto", 2, "Liga quando a sanidade paga a habilidade."]],
      c: [["turno", "no turno do Pacto", 2], ["selou", "se já selou o Pacto nesta rodada", 1]],
      m: [["golpe", "a habilidade do Pacto causa +{v} de dano", 1, 8, "Cláusula extra"], ["efeito", "o Pacto dá +{v} de dano nas habilidades", 1, 4, "Letra miúda", { so: "p" }], ["calma", "o Pacto recupera +{v} de sanidade por rodada", 1, 1, "Perdão parcial", { so: "p", mx: 3 }], ["cura", "selar o Pacto cura {v} de HP em você", 1, 6, "Sangue por sangue"], ["escudo", "selar o Pacto dá {v} de escudo", 1, 6, "Proteção contratual"]],
      i: [["Cláusula Extra", "A habilidade do Pacto bate mais e protege você.", "Ela sempre lê o contrato até o fim.", { mel: { golpe: 8, escudo: 6 } }], ["Juros do Pacto", "Quanto mais sanidade entregue, mais dano.", "O outro lado paga bem a quem deve muito.", { esc: [["pago", "dano", 1, 5, 6]] }], ["Letra Miúda", "Selar o Pacto fere a mente do alvo.", "A assinatura é dela, a conta é dele.", { gat: "@sela", livre: "causa 8 de dano de sanidade no alvo" }]],
    },
    semideus: {
      n: "Semideus", p: "Carcaça Divina",
      r: "Vantagem em todos os testes, +2ESP nas habilidades, +2FOR com a arma, mais defesa e esquiva, e 1 ponto de momento por rodada.",
      f: "Vantagem em todos os testes, +ESP nas habilidades e +FOR com a arma.",
      res: { mom: { s: "ponto de momento", pl: "pontos de momento", virt: "mom", tp: "VEL", st: [[1, 1], [2, 1]], cu: [1, [[1, 2]]], es: 1 } },
      g: [["arma", "Ao ferir com a força divina", 1, "Liga a cada ataque básico que acerta."], ["volta", "Quando a Carcaça Divina devolve momento", 1, "No máximo uma vez por rodada, se faltar momento.", { so: "p" }]],
      c: [],
      m: [["hab", "a Carcaça Divina dá +{v} de efeito nas habilidades", 1, 4, "Sangue antigo"], ["arma", "a Carcaça Divina dá +{v} de dano com a arma", 1, 4, "Braço de titã"], ["cheio", "com o momento cheio a Carcaça Divina dá +{v} de dano", 1, 5, "Postura divina"], ["gasto", "gastar momento dá +{v} de dano ao próximo ataque", 1, 8, "Instante divino"], ["sangue", "recuperar momento cura {v} de HP em você", 1, 5, "Icor", { so: "p" }], ["aura", "a Carcaça Divina cura {v} de HP por rodada", 1, 4, "Pele de estátua"]],
      i: [["Filho do Céu", "Bate mais com a arma e com as habilidades.", "O pai nunca apareceu, mas deixou o braço.", { mel: { arma: 4, hab: 4 } }], ["Vontade Divina", "Momento cheio ou gasto, os dois viram dano.", "Ele escolhe a hora, e a hora obedece.", { mel: { cheio: 5, gasto: 8 } }], ["Sangue Dourado", "Fecha as feridas um pouco a cada rodada.", "O corte brilha antes de sumir.", { mel: { aura: 4, hab: 4 } }]],
    },
  };

  /* ==================== frases, leitura e pesos ==================== */
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\\/]/g, "\\$&");
  const frase = (tpl, v) => tpl.replace(/\{v\}/g, v).replace(/\[([^|\]]*)\|([^\]]*)\]/g, (_, s, p) => (num(v) === 1 ? s : p));
  // regex da frase, já sem acento: {v} vira número e [um|vários] aceita os dois
  function reFrase(tpl) {
    const toks = [];
    const t = N(tpl.replace(/\{v\}/g, "§1").replace(/\[([^|\]]*)\|([^\]]*)\]/g, (_, s, p) => { toks.push([s, p]); return "§2" + (toks.length - 1) + "§"; }));
    let r = esc(t).replace(/\\\+§1/g, "\\+?(\\d+)").replace(/§1/g, "(\\d+)");
    toks.forEach(([s, p], i) => { r = r.replace("§2" + i + "§", "(?:" + esc(N(s)) + "|" + esc(N(p)) + ")"); });
    return new RegExp("^" + r + "$");
  }
  const nomesRe = (r) => { const L = [...new Set([r.pl, r.s].map(N))].sort((x, y) => y.length - x.length).map(esc); return "(?:" + L.join("|") + ")"; };
  const TIPOS = {
    dano: ["+{v} de dano", "Dano", 5, 1], acerto: ["+{v} de acerto", "Acerto", 1, 1], esquiva: ["+{v} de esquiva", "Esquiva", 1, 1], cura: ["+{v} em curas e escudos", "Curas e escudos", 4, 1], red: ["-{v} no dano recebido", "Menos dano recebido", 2, 1],
    en: ["recupera {v} de energia", "Energia", 4, 0], hp: ["cura {v} de HP", "HP", 5, 0], sp: ["recupera {v} de sanidade", "Sanidade", 4, 0], esc: ["ganha {v} de escudo", "Escudo", 6, 0], alvo: ["causa {v} de dano no alvo", "Dano no alvo", 8, 0],
  };
  const ESC_RE = "(?:\\+?(\\d+) de (dano|acerto|esquiva)|\\+?(\\d+) em curas e escudos|-(\\d+) no dano recebido|recupera (\\d+) de (energia|sanidade)|cura (\\d+) de hp|ganha (\\d+) de escudo|causa (\\d+) de dano no alvo)";
  // n = até quantos do recurso contam (sem n, conta tudo o que ele chega a ter). m = teto do bônus, só nas fichas antigas
  function escTxt(r, f) {
    const t = TIPOS[f.t] || TIPOS.dano, c = Math.max(1, num(f.c) || 1), u = r.u || r.s;
    return t[0].replace("{v}", f.v) + (c === 1 ? " por " + u : " a cada " + c + " " + (r.m ? "de " + r.s : r.pl)) + (num(f.n) > 0 ? ", contando até " + f.n : num(f.m) > 0 ? ", até " + (f.t === "red" ? "-" : t[3] ? "+" : "") + f.m : "");
  }
  // o maior bônus que a escala alcança
  const tetoRec = (k) => { const o = OP[k], r = o && resDe(o.id, o.rk), t = W.ORI41 && W.ORI41.tetoK ? num(W.ORI41.tetoK(k)) : 0; return t || (r && Array.isArray(r.tp) && num(r.tp[0])) || 10 * num((r && r.es) || 1); };
  const escMax = (f) => (num(f.m) > 0 && !(num(f.n) > 0) ? num(f.m) : num(f.v) * Math.floor((num(f.n) || tetoRec(f.k)) / Math.max(1, num(f.c) || 1)));
  // custo da escala: quanto o maior bônus vale na mesma régua das outras peças
  const DEGRAU = { dano: [5, 10, 15], acerto: [1, 2, 4], esquiva: [1, 2, 4], cura: [4, 8, 12], red: [2, 4, 6], en: [4, 8, 12], hp: [6, 12, 18], sp: [4, 8, 12], esc: [6, 12, 18], alvo: [8, 16, 24] };
  function escPeso(f) { const d = DEGRAU[f.t] || DEGRAU.dano, m = escMax(f); if (m <= 0) return 0; return m <= d[0] ? 1 : m <= d[1] ? 2 : m <= d[2] ? 3 : 3 + Math.ceil((m - d[2]) / (3 * d[0])); }

  const recTxt = (r, n) => (r.m ? "de " + r.s : num(n) === 1 ? r.s : r.pl);
  function custoTxt(id, rk, n, btn) {
    const r = C[id].res[rk], vb = r.vb || "Gasta";
    if (r.bin) return (btn ? "Custa" : vb) + " a " + r.s + (btn ? " para ativar." : " cada vez que liga.");
    const q = n + " " + recTxt(r, n) + (r.alvo ? " do alvo" : "");
    return btn ? "Custa " + q + " para ativar." : vb + " " + q + " cada vez que liga.";
  }
  function custoPeso(o) { const r = C[o.id] && C[o.id].res[o.rk]; if (!r || !r.cu) return 1; let w = 0; r.cu[1].forEach(([min, p]) => { if (num(o.n) >= min) w = p; }); return w; }
  const resDe = (id, rk) => C[id] && C[id].res[rk];
  const OP = {}; // chave de peça -> {id, so, tipo, k, rk}
  const reg = { gat: [], cnd: [], fx: [], param: [], frases: [], marcas: [] };

  Object.entries(C).forEach(([id, o]) => {
    (o.g || []).forEach(([k, l, w, x, op]) => { const key = "og_" + id + "_" + k; op = Object.assign({ id, tipo: "g", k }, op || {}); OP[key] = op; reg.gat.push([key, l, w, "", x || "", op]); });
    (o.c || []).forEach(([k, l, w, op]) => { const key = "oc_" + id + "_" + k; op = Object.assign({ id, tipo: "c", k }, op || {}); OP[key] = op; reg.cnd.push([key, l, w, "", op]); });
    Object.entries(o.res || {}).forEach(([rk, r]) => {
      const base = "on_" + id + "_" + rk, nm = nomesRe(r), so = r.so, pre = r.alvo ? "contra alvo com " : "com ";
      OP[base] = { id, so, tipo: "c", rk };
      if (!r.bin) {
        (r.st || []).forEach(([n, w]) => { const key = base + ":" + n; OP[key] = { id, so, tipo: "c", rk, n }; reg.cnd.push([key, pre + n + " ou mais " + (r.m ? "de " + r.s : r.pl), w, "", OP[key]]); });
        reg.param.push([new RegExp("^" + pre + "(\\d+) ou mais (?:de )?" + nm), (m) => base + ":" + m[1], base]);
        reg.marcas.push(pre + "\\d+ ou mais (?:de )?" + nm);
      }
      if (r.cu) {
        const corpo = r.bin ? "a " + nm : "(\\d+) (?:de )?" + nm + (r.alvo ? " do alvo" : "");
        const auto = new RegExp("^(?:gasta|sacrifica) " + corpo + " cada vez que liga$"), bt = new RegExp("^custa " + corpo + " para ativar$");
        reg.frases.push((n, f, lim) => { const a = n.match(auto), b = a ? null : n.match(bt); if (!a && !b) return false; lim.ori = { id, rk, n: r.bin ? 1 : num((a || b)[1]), btn: b ? 1 : 0 }; return true; });
        reg.marcas.push("(?:gasta|sacrifica|custa) " + corpo.replace("(\\d+)", "\\d+") + " (?:cada vez que liga|para ativar)");
      }
      if (r.ga) { const key = "or_" + id + "_" + rk; OP[key] = { id, so, tipo: "gan", rk, mx: r.ga.mx, c1: r.ga.c1 }; reg.fx.push([key, (f) => frase(r.ga.fr, f.v || r.ga.v), reFrase(r.ga.fr), r.ga.c, r.ga.v, "Gerar " + (r.m || r.bin ? r.s : r.pl), (m) => ({ v: m[1] ? num(m[1]) : 1 }), OP[key]]); }
      if (r.es) {
        const key = "oe_" + id + "_" + rk; OP[key] = { id, so, tipo: "esc", rk };
        const re = new RegExp("^" + ESC_RE + " (?:por (?:ponto de )?" + nm + "|a cada (\\d+) (?:de )?" + nm + ")(?:,? ate [+-]?(\\d+)|,? contando ate (\\d+))?$");
        reg.fx.push([key, (f) => escTxt(r, f.t ? f : { t: "dano", v: 1, c: r.es, n: 5 * r.es }), re, (f) => escPeso(Object.assign({ k: key }, f)), 0, "Crescer com " + (r.m ? r.s : r.pl), (m) => {
          const t = m[2] || (m[3] ? "cura" : m[4] ? "red" : m[6] === "energia" ? "en" : m[6] === "sanidade" ? "sp" : m[7] ? "hp" : m[8] ? "esc" : "alvo");
          return { t, v: num(m[1] || m[3] || m[4] || m[5] || m[7] || m[8] || m[9]), c: num(m[10]) || 1, m: num(m[11]), n: num(m[12]) };
        }, OP[key]]);
      }
    });
    (o.m || []).forEach(([k, fr, c, ref, tit, op]) => { const key = "om_" + id + "_" + k; op = Object.assign({ id, tipo: "mel", k, tit }, op || {}); OP[key] = op; const tem = /\{v\}/.test(fr); reg.fx.push([key, (f) => frase(fr, tem ? f.v || ref : 0), reFrase(fr), c, tem ? ref : 0, tit, (m) => ({ v: tem ? num(m[1]) : 1 }), op]); });
  });
  V23.registrar(reg);

  // peso e nome de condição com um número que não está na lista ("com 7 ou mais Rochas Arcanas")
  function partes(k) { const m = String(k).match(/^on_([a-z]+)_([a-z0-9]+):(\d+)$/); return m && resDe(m[1], m[2]) ? { id: m[1], rk: m[2], n: +m[3], r: resDe(m[1], m[2]) } : null; }
  V23.condPeso = (k) => { const p = partes(k); if (!p) return null; let w = 0; (p.r.st || []).forEach(([n, x]) => { if (p.n >= n) w = x; }); return w; };
  V23.condRotulo = (k) => { const p = partes(k); return p ? (p.r.alvo ? "contra alvo com " : "com ") + p.n + " ou mais " + (p.r.m ? "de " + p.r.s : p.r.pl) : null; };
  V23.custoPeso = custoPeso;
  V23.custoRotulo = (o) => custoTxt(o.id, o.rk, o.n, o.btn).replace(/\.$/, "").replace(/^./, (c) => c.toLowerCase());

  W.ORI41 = { C, OP, TIPOS, frase, escTxt, escPeso, escMax, tetoRec, DEGRAU, custoTxt, custoPeso, recTxt, resDe, partes,
    // a peça cabe nesta versão da origem? frag = origem secundária
    vale: (op, frag) => !op || !op.so || (op.so === "f") === !!frag,
    chaveOri: (k) => /^o(?:[gcnmretfdk])_/.test(String(k)), idDe: (k) => { const m = String(k).match(/^o[a-z]_([a-z]+)_/); return m ? m[1] : null; } };
})();
