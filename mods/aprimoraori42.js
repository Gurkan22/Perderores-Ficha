/* Perdedores V42 · o que dá para aprimorar em cada passiva de origem (dados; as regras estão em aprimoracat42.js).
   A passiva do livro nunca muda. A passiva criada soma por cima dela.
     fr / ff  a passiva do livro em uma frase (completa / fragmentada), com os momentos entre {chave|texto}
     pt       os momentos:
       t    título · s  sujeito da frase da ficha ("a Combustão também cura…"). Sem s, só tem melhorias · sb  sujeito dos bônus em outro lugar
       ev   momento da mesa (padrão: a própria chave, que é um gatilho da V41). "m:x" = na hora em que a melhoria x age
       w r1 peso e "uma vez por rodada" dos momentos próprios (os da V41 usam o peso do gatilho)
       so   "p" só na completa, "f" só na fragmentada · na  sem alvo inimigo de pé nessa hora · al  quem recebe
       mel  melhorias da V41 que moram aqui (melF na fragmentada)
       fo   recurso que ganha a opção "Também vem de"
       dob  sair em dobro: mk = melhoria em que o dobro entra, x = conta do livro (xf na fragmentada), vd = quanto ela vale em poder,
            fr = frase, nm = como o registro chama (padrão: título + "em dobro"). Com "junta", depende de quantos recursos saem juntos: op = [[quantos, custo], …]
       bon  bônus que também pode valer em outro lugar · no  escolhas que tirariam o preço da origem (regra 2), se pagariam sozinhas ou não fariam nada (":p" = só na completa)
     id       ideias prontas: [nome, o que faz, história, peças, peças da fragmentada, o que faz na fragmentada (os dois últimos, só quando mudam)]. Peças: T momento efeito alvo tamanho [nome] · F recurso gatilho tamanho · D momento N · mel · carga */
(function () {
  "use strict";
  const BON = ["red", "ac", "esq"];
  const T = (p, g, q, u, e) => ({ T: [p, g, q, u || 1, e || ""] }), F = (rk, ev, u) => ({ F: [rk, ev, u || 1] }), D = (p, n) => ({ D: [p, n] });
  const BEBE = "bebe", RECEBE = "recebe", DESV = "desv", CURADO = "curado";

  window.APR42X = {
    /* ------------------------------ MAGOS ------------------------------ */
    magoigneo: {
      fr: "A cada {marca|3 acertos de habilidade} no mesmo inimigo, vem {estoura|a Combustão}: 6d15 + INT + nível de dano, Queimadura III e 1d10 de energia para você.",
      ff: "A cada {marca|6 acertos de habilidade} no mesmo inimigo, vem {estoura|a Combustão}: 6d10 + INT + nível de dano e um acúmulo de Queimadura.",
      pt: {
        estoura: { t: "A Combustão", s: "a Combustão", el: "Fogo", mel: ["dano", "area", "en", "dura"], dob: { mk: "dano", x: "6d15+INT+NIV", xf: "6d10+INT+NIV", vd: 7.9, vdf: 6, fr: "a cada {n} Combustões, uma causa o dobro de dano" } },
        marca: { t: "As marcas da Combustão", s: "cada marca da Combustão", el: "Fogo", mel: ["primeira", "sobra"], fo: "marca" },
      },
      id: [
        ["Chama da Fênix", "A Combustão também cura e protege quem está pior.", "O fogo que derruba o inimigo é o mesmo que fecha a ferida do amigo.", [T("estoura", "cura", "ferido", 2), T("estoura", "esc", "ferido", 2)]],
        ["Punho em Brasa", "Atacar com a arma também deixa marca de Combustão.", "Ele acende a lâmina com a palma da mão, e ela não apaga mais.", [F("marca", "arma")]],
        ["Supernova", "A cada 3 Combustões, uma sai com o dobro de dano, e todas protegem você.", "O fogo espera quieto. Quando cansa de esperar, leva a rua inteira.", [D("estoura", 3), T("estoura", "esc", "voce", 1)], [D("estoura", 3), T("estoura", "esc", "voce", 2)]],
      ],
    },
    magogelido: {
      fr: "A cada {marca|3 acertos de habilidade} no mesmo inimigo, vem {estoura|o Congelamento Arcano}: 6d10 + INT + nível de dano, Congelamento e 1d6 de energia para você.",
      ff: "A cada {marca|6 acertos de habilidade} no mesmo inimigo, vem {estoura|o Congelamento Arcano}: 6d10 + INT + nível de dano e Friagem II.",
      pt: {
        estoura: { t: "O Congelamento Arcano", s: "o Congelamento Arcano", el: "Gelo", mel: ["dano", "area", "frio", "en"], dob: { mk: "dano", x: "6d10+INT+NIV", vd: 6, fr: "a cada {n} Congelamentos Arcanos, um causa o dobro de dano" } },
        marca: { t: "As marcas do gelo", s: "cada marca do Congelamento Arcano", el: "Gelo", mel: ["primeira", "sobra"], fo: "marca" },
      },
      id: [
        ["Muralha de Geada", "O Congelamento Arcano também dá escudo ao grupo.", "O gelo sobe do chão e fecha um muro em volta deles.", [T("estoura", "esc", "grupo", 3)]],
        ["Lâmina do Inverno", "Atacar com a arma também deixa marca de gelo.", "A neve que cai na espada dele nunca derrete.", [F("marca", "arma")]],
        ["Zero Absoluto", "A cada 3 congelamentos, um sai com o dobro de dano, e todos deixam o alvo lento.", "Primeiro some o barulho. Depois, o resto.", [D("estoura", 3), T("estoura", "debuff", "alvo", 2, "Lentidão")]],
      ],
    },
    magodatormenta: {
      fr: "Quando você ou um aliado desvia, sai {lamina|uma Lâmina Aérea}: 5 de dano no atacante e 1d4 de energia para você. Você também tem +2 de desvio.",
      ff: "Quando você desvia, sai {lamina|uma Lâmina Aérea}: 5 de dano no atacante.",
      pt: {
        lamina: { t: "A Lâmina Aérea", s: "a Lâmina Aérea", el: "Vento", al: DESV, mel: ["dano", "primeira", "dupla", "cura", "en"], fo: "lam", dob: { mk: "dano", x: "5", vd: 0.6, fr: "a cada {n} Lâminas Aéreas, uma causa o dobro de dano" } },
        aliado: { t: "A Lâmina de um aliado", s: "a Lâmina Aérea de um aliado", el: "Vento", al: DESV },
      },
      id: [
        ["Vento que Abraça", "A Lâmina Aérea também dá escudo a quem desviou e reforça o próximo ataque dele.", "O ar que levou o golpe embora volta como abraço.", [T("lamina", "esc", "desv", 2), T("lamina", "golpe", "desv", 1)]],
        ["Esgrima do Vento", "Atacar com a arma também lança uma Lâmina Aérea, que enfraquece o alvo. Uma a cada duas sai em dobro.", "A espada chega primeiro. O vento, logo depois.", [F("lam", "arma"), T("lamina", "debuff", "alvo", 1, "Enfraquecimento"), D("lamina", 2)]],
        ["Olho do Furacão", "Cada golpe que ele leva também lança uma Lâmina, e ela deixa o alvo lento.", "No meio dele está tudo calmo. Em volta, ninguém fica de pé.", [F("lam", "atingido"), T("lamina", "debuff", "alvo", 2, "Lentidão")]],
      ],
    },
    magoconstrutor: {
      fr: "Cada turno do grupo {ganha|junta Rochas Arcanas}, e dar escudo junta mais 6. A sua próxima habilidade de dano {gasta|gasta todas}: +3 de dano por Rocha. {escudo|Os seus escudos} ganham 1d4 + CON, você tem +5 de defesa e, com um aliado de escudo, {en|a rodada devolve 2 de energia}.",
      ff: "Cada aliado que você protege com escudo {ganha|junta 12 Rochas Arcanas}. A sua próxima habilidade de dano {gasta|gasta todas}: +1 de dano por Rocha. Com um aliado de escudo, {en|a rodada devolve 2 de energia}.",
      pt: {
        gasta: { t: "Gastar as Rochas", s: "gastar as Rochas Arcanas", mel: ["golpe", "guarda"], dob: { mk: "golpe", x: "3xP", xf: "P", P: "rocha", junta: 1, op: [[10, 3], [20, 2], [30, 2]], opf: [[12, 3], [24, 2], [36, 2]], nm: "as Rochas Arcanas valem o dobro", fr: "gastar {n} Rochas Arcanas ou mais causa o dobro do dano delas" } },
        ganha: { t: "Juntar Rochas", s: "juntar Rochas Arcanas", na: 1, mel: ["mais", "comeca"], fo: "rocha" },
        escudo: { t: "Os seus escudos", so: "p", mel: ["escudo"] },
        en: { t: "A energia da rodada", mel: ["en"] },
      },
      id: [
        ["Punho de Pedra", "Atacar com a arma também junta Rochas, e gastar muitas dobra o dano delas.", "Ele fecha a mão, e a rua inteira vem junto.", [F("rocha", "arma"), D("gasta", 30)]],
        ["Mestre de Obras", "Quando as Rochas voam, o grupo ganha escudo.", "Onde a pedra cai, já nasce parede.", [T("gasta", "esc", "grupo", 3)]],
        ["Pedreira Viva", "Cada golpe recebido também solta Rochas.", "Batem nele, e ele fica maior.", [F("rocha", "atingido", 3)]],
      ],
    },
    magoalquimista: {
      fr: "A cada 5 ações de aliado, você {pronta|prepara uma Poção}. Você decide quando {usa|usar uma}, como turno à parte: Doida (5 + INT de energia), Venenosa (1 veneno por 6 rodadas), Curativa (1d6 + ESP de HP) ou Eufórica (1d6 + INT de sanidade).",
      ff: "Cada habilidade sua {pronta|prepara uma Poção}. Você decide quando {usa|usar uma}: Curativa (1d6 + ESP de HP) ou Venenosa (1d6 + INT de dano).",
      cg: { rk: "pocao", nm: "Poções", um: "a próxima", uso: "a Poção forte", n: 3, x: 2 },
      pt: {
        pronta: { t: "Preparar Poção", s: "preparar uma Poção", na: 1, mel: ["comeca"], fo: ["pocao", "reacao"], cg: 1 },
        usa: { t: "Usar Poção", s: "usar uma Poção", na: 1, al: BEBE, mel: ["forte", "veneno", "dono", "escudo"] },
      },
      id: [
        ["Mega Poção", "Cada habilidade também faz uma Poção, e guardar Poções dobra a próxima.", "Ele nunca bebe o primeiro frasco. Espera a estante encher e mistura tudo.", [F("pocao", "hab"), { carga: { n: 3, x: 2 } }], [T("usa", "esc", "bebe", 3), { carga: { n: 3, x: 2 } }], "Guardar Poções dobra a próxima, e quem bebe ganha escudo."],
        ["Bomba de Bolso", "Usar uma Poção também fere todos os inimigos.", "O que sobra no fundo do frasco, ele joga.", [T("usa", "dano", "inim", 2)]],
        ["Rodada por Conta da Casa", "Usar uma Poção também cura o grupo.", "Um frasco no chão, uma névoa doce, e todo mundo respira melhor.", [T("usa", "cura", "grupo", 2)]],
      ],
    },
    magobardo: {
      fr: "Cada habilidade sua {toca|toca uma melodia}: {guerra|Guerra} causa 5d6 + INT de dano, {vital|Vital} cura 5d6 + ESP, {seren|Serenidade} devolve 2d6 + ESP de sanidade, {insp|Inspiração} dá +4 nas rolagens do grupo e {solene|Solene} dá 13 de energia aos outros. Cada turno de aliado {en|devolve 5 de energia a você}.",
      ff: "Cada habilidade sua {toca|toca uma melodia curta}: {guerra|Guerra} causa 1d6 + INT de dano e {vital|Vital} cura 1d6 + INT.",
      pt: {
        toca: { t: "Tocar uma melodia", s: "cada melodia", fo: "toca" },
        guerra: { t: "Melodia de Guerra", s: "a Melodia de Guerra", mel: ["guerra"], dob: { mk: "guerra", x: "5d6+INT", xf: "1d6+INT", vd: 2.8, vdf: 1.1, nm: "a Melodia de Guerra em dobro", fr: "a cada {n} Melodias de Guerra, uma causa o dobro de dano" } },
        vital: { t: "Canção Vital", s: "a Canção Vital", mel: ["vital"], dob: { mk: "vital", x: "5d6+ESP", xf: "1d6+INT", vd: 2.3, vdf: 0.9, nm: "a Canção Vital em dobro", fr: "a cada {n} Canções Vitais, uma cura o dobro" } },
        seren: { t: "Ritmo de Serenidade", s: "o Ritmo de Serenidade", mel: ["seren"], dob: { mk: "seren", x: "2d6+ESP", vd: 2, nm: "o Ritmo de Serenidade em dobro", fr: "a cada {n} Ritmos de Serenidade, um devolve o dobro de sanidade" } },
        insp: { t: "Ritmo de Inspiração", s: "o Ritmo de Inspiração", mel: ["insp"] },
        solene: { t: "Ritmo Solene", s: "o Ritmo Solene", mel: ["solene"], dob: { mk: "solene", x: "13", vd: 4.9, nm: "o Ritmo Solene em dobro", fr: "a cada {n} Ritmos Solenes, um dá o dobro de energia" } },
        en: { t: "A energia da plateia", so: "p", mel: ["en"] },
        troca: { t: "Trocar de melodia", s: "trocar de melodia" },
      },
      id: [
        ["Coral", "Cada melodia também dá escudo ao grupo.", "Ele puxa o refrão, e o grupo inteiro canta junto.", [T("toca", "esc", "grupo", 2)]],
        ["Trovador de Rua", "Atacar com a arma também toca a melodia.", "O violão dele tem corda de aço e gosto de briga.", [F("toca", "arma")], [F("toca", "arma"), T("toca", "esc", "voce", 2)], "Atacar com a arma também toca a melodia, e cada melodia protege você."],
        ["Virada de Bateria", "Trocar de melodia deixa o grupo mais forte, e você mais ainda.", "Quando o ritmo muda, todo mundo sabe que é agora.", [T("troca", "buff", "grupo", 2, "Aumento de dano"), T("troca", "golpe", "voce", 1)]],
      ],
    },
    magohemomante: {
      fr: "As suas habilidades {paga|custam HP} no lugar da energia. O HP perdido fica guardado, e {rajada|a Rajada Sanguínea} solta tudo em todos os inimigos: 1d10 de dano a cada 5 de HP. Você também pode {converte|trocar energia por HP}, 1 por 1.",
      ff: "As suas habilidades {paga|custam HP} no lugar da energia, e você pode {converte|trocar energia por HP}, 1 por 1.",
      pt: {
        rajada: { t: "A Rajada Sanguínea", s: "a Rajada Sanguínea", el: "Perfurante", mel: ["rajada", "dreno", "sobra"], fo: "sangue", dob: { mk: "rajada", x: "Pd10", P: "sangue5", conta: "sangue", junta: 1, op: [[30, 4], [40, 4], [50, 3]], fr: "a Rajada Sanguínea causa o dobro de dano com {n} de sangue guardado ou mais" } },
        paga: { t: "Pagar com HP", s: "pagar uma habilidade com HP", mel: ["pago"], no: ["cura.voce"] },
        converte: { t: "Trocar energia por HP", s: "trocar energia por HP", na: 1, mel: ["conv"], no: ["en.voce", "en.grupo"] },
      },
      id: [
        ["Doador", "A Rajada Sanguínea também cura o grupo.", "O sangue é dele. A vida, de quem precisar.", [T("rajada", "cura", "grupo", 3)], [T("converte", "cura", "grupo", 2)], "Trocar energia por HP também cura o grupo."],
        ["Maré Cheia", "Com muito sangue guardado, a Rajada sai em dobro.", "Ele segura até não caber mais. Aí abre a mão.", [D("rajada", 30)], [T("paga", "golpe", "voce", 2), T("paga", "esc", "voce", 1)], "Pagar com HP também reforça o seu próximo ataque e protege você."],
        ["Transfusão", "Pagar com HP também cura e acalma quem está pior.", "Ele abre a veia, e o outro respira.", [T("paga", "cura", "ferido", 2), T("paga", "sp", "ferido", 1)]],
      ],
    },
    magoinvocador: {
      fr: "{acerta|O ataque e a cura das invocações} ganham 3 x INT, e invocar custa metade da energia. Com elas em campo, você ganha {elo|+5 de dano por invocação}, e o seu turno devolve {en|2 de energia por invocação}.",
      ff: "{acerta|O ataque e a cura das invocações} ganham INT.",
      pt: {
        acerta: { t: "O ataque das invocações", s: "o ataque das invocações", mel: ["dano", "cura", "hp", "esc"], dob: { mk: "dano", x: "3xINT", xf: "INT", vd: 5, vdf: 1.7, nm: "o Elo Protetor em dobro", fr: "a cada {n} ataques das invocações, um leva o Elo Protetor em dobro" } },
        elo: { t: "O seu bônus por invocação", so: "p", mel: ["elo"] },
        en: { t: "A energia por invocação", so: "p", mel: ["en"] },
        age: { t: "A ação das invocações", s: "a ação das invocações", na: 1 },
      },
      id: [
        ["Pastor", "O ataque das invocações também cura quem está pior.", "Ele cuida do rebanho, e o rebanho cuida dos outros.", [T("acerta", "cura", "ferido", 3)]],
        ["Matilha que Protege", "O ataque das invocações também dá escudo ao grupo.", "Elas mordem de costas para ele, sempre em volta.", [T("acerta", "esc", "grupo", 2)]],
        ["Alfa", "A cada 3 ataques das invocações, um bate com o dobro do bônus. Elas também enfraquecem o alvo.", "Uma delas é maior que as outras. Ele nunca diz qual.", [D("acerta", 3), T("acerta", "debuff", "alvo", 1, "Enfraquecimento")], [D("acerta", 3), T("acerta", "debuff", "alvo", 2, "Enfraquecimento")]],
      ],
    },
    magoilusionista: {
      fr: "O dano e a cura das suas habilidades {hab|vão para a sanidade}. {debuff|Os seus debuffs} duram o dobro e custam menos. No fim de cada rodada, {veu|o Véu devolve 3 de sanidade ao grupo}.",
      ff: "O dano e a cura das suas habilidades {hab|vão para a sanidade}.",
      pt: {
        hab: { t: "O golpe na mente", s: "cada golpe na mente", ev: "m:dano", w: 1, mel: ["dano", "cura"] },
        debuff: { t: "Os seus debuffs", s: "o debuff que o Véu prolonga", mel: ["dura", "barato", "buffs"] },
        veu: { t: "A calma do Véu", s: "a calma do Véu", ev: "m:veu", w: 0, so: "p", na: 1, mel: ["veu"] },
        ilusao: { t: "Era uma ilusão", s: "anular um golpe com uma ilusão", mel: ["espelho"] },
        delirio: { t: "Zerar a sanidade", s: "zerar a sanidade de um inimigo", na: 1 },
      },
      id: [
        ["Sonho Bom", "A calma do Véu também cura o grupo.", "Nem toda mentira machuca. As dele embalam.", [T("veu", "cura", "grupo", 1)], [T("hab", "sp", "grupo", 1), T("hab", "cura", "ferido", 1)], "Cada golpe na mente também acalma o grupo e cura quem está pior."],
        ["Pesadelo Coletivo", "Cada golpe na mente também tira sanidade dos outros.", "Ele não fala nada. Eles começam a ouvir.", [T("hab", "mental", "inim", 2)]],
        ["Miragem", "Cada golpe na mente enfraquece o alvo e protege você.", "O muro não existe, mas a flecha acredita.", [T("hab", "debuff", "alvo", 2, "Enfraquecimento"), T("hab", "esc", "voce", 1)]],
      ],
    },
    magoimperial: {
      fr: "Cada habilidade sua {marca|dá 1 Marca}. Com 2, vem {completa|o Subjugamento}: você age na hora, sem custo e com +3d6 + INT de dano. Você também pode {paga|pagar 10 de energia a mais} para conjurar de novo.",
      ff: "Você pode {paga|pagar 15 de energia a mais} para conjurar de novo no mesmo turno, com +3d6 + INT de dano.",
      pt: {
        completa: { t: "O Subjugamento", s: "o Subjugamento", na: 1, no: ["en.voce"], mel: ["golpe", "area"], dob: { mk: "golpe", x: "3d6+INT", vd: 2, fr: "a cada {n} Subjugamentos, um leva o dobro do bônus" } },
        marca: { t: "As Marcas", s: "cada Marca de Subjugamento", mel: ["comeca"] },
        paga: { t: "O turno do Imperador", s: "pagar pelo turno do Imperador", no: ["en.voce"], mel: ["volta"], melF: ["golpe", "area", "volta"] },
      },
      id: [
        ["Decreto de Abrigo", "O Subjugamento também dá escudo ao grupo.", "A ordem é uma só: ninguém cai hoje.", [T("completa", "esc", "grupo", 3)], [T("paga", "esc", "grupo", 3)], "Pagar pelo turno do Imperador também dá escudo ao grupo."],
        ["Estandarte", "O Subjugamento deixa o grupo mais forte e devolve a sua calma.", "Quando a bandeira sobe, até quem está cansado avança.", [T("completa", "buff", "grupo", 2, "Aumento de dano"), T("completa", "sp", "voce", 1)], [T("paga", "buff", "grupo", 2, "Aumento de dano"), T("paga", "sp", "voce", 1)], "Pagar pelo turno do Imperador deixa o grupo mais forte e devolve a sua calma."],
        ["Peso da Coroa", "A cada 2 Subjugamentos, um leva o dobro do bônus, e todos ferem a mente do inimigo mais próximo.", "Na segunda ordem, ninguém ousa ficar em pé.", [D("completa", 2), T("completa", "mental", "alvo", 3)], [T("paga", "mental", "inim", 3)], "Pagar pelo turno do Imperador também fere a mente de todos os inimigos."],
      ],
    },
    magoselvagem: {
      fr: "{golpe|Tudo que você faz} ganha 8 + INT + PDR + nível em dano, cura e escudo. Em troca, toda habilidade custa 10 de energia a mais.",
      ff: "{golpe|Tudo que você faz} ganha INT + PDR em dano, cura e escudo. Em troca, toda habilidade custa 15 de energia a mais.",
      pt: {
        golpe: { t: "A Magia sem Restrição", s: "a Magia sem Restrição", ev: "m:efeito", w: 1, mel: ["efeito", "multi", "basico", "primeira", "casca"], bon: BON, no: ["en.voce", "en.grupo", "buff.Leveza"], dob: { mk: "efeito", x: "8+INT+PDR+NIV", xf: "INT+PDR", vd: 5.6, vdf: 2, fr: "a cada {n} ações, uma leva a Magia sem Restrição em dobro" } },
        cara: { t: "Habilidade cara", s: "gastar 30 ou mais de energia numa habilidade", no: ["en.voce", "en.grupo"] },
        limite: { t: "A última energia", s: "gastar a última energia numa habilidade", no: ["en.voce", "en.grupo"] },
      },
      id: [
        ["Casca Bruta", "A Magia sem Restrição também segura parte do dano recebido.", "A pele dele engrossa até a magia escorrer.", [T("golpe", "red", "", 2)]],
        ["Seiva", "A Magia sem Restrição também cura quem está pior.", "Onde a magia vaza, o mato cresce, e a carne também.", [T("golpe", "cura", "ferido", 3)]],
        ["Fio Desencapado", "A cada 3 ações, uma leva o bônus em dobro, e todas soltam faísca no alvo.", "Ele nunca sabe qual delas vai ser. Ninguém sabe.", [D("golpe", 3), T("golpe", "dano", "alvo", 1)], [D("golpe", 3), T("golpe", "dano", "alvo", 2)]],
      ],
    },
    magodruida: {
      fr: "Cada ação do grupo {nasce|faz nascer uma vinha}, e as vinhas atacam quando o grupo age: {ataca|1d6 + INT de dano}. As suas curas {cura|ganham INT}, e os seus ataques {veneno|deixam veneno}.",
      ff: "Cada ação do grupo {nasce|faz nascer uma vinha}, e as vinhas atacam quando você age: {ataca|1d6 + INT de dano}.",
      pt: {
        ataca: { t: "O ataque das vinhas", s: "o ataque das vinhas", mel: ["dano"], dob: { mk: "dano", x: "1d6+INT", vd: 9, ns: [5, 8, 10], fr: "a cada {n} ataques de vinha, um causa o dobro de dano" } },
        nasce: { t: "Nascer uma vinha", s: "o nascimento de uma vinha", na: 1, mel: ["hp", "bote"], fo: "vinha" },
        cura: { t: "As suas curas", so: "p", mel: ["cura"] },
        veneno: { t: "O veneno do ataque", so: "p", mel: ["veneno"] },
        morre: { t: "A morte de uma vinha", s: "a morte de uma vinha" },
      },
      id: [
        ["Jardim de Cura", "O ataque das vinhas também cura quem está pior.", "Onde ele pisa, nasce remédio.", [T("ataca", "cura", "ferido", 2)]],
        ["Cerca Viva", "Uma vinha que morre deixa escudo no grupo.", "O galho cai, e os outros se fecham no lugar.", [T("morre", "esc", "grupo", 2)]],
        ["Primavera", "Curar também faz nascer vinha, e a que morre devolve sanidade.", "Cada gesto dele acorda uma semente.", [F("vinha", "curar"), T("morre", "sp", "ferido", 1)]],
      ],
    },
    /* --------------------------- SUPER-HUMANOS --------------------------- */
    mutante: {
      fr: "Cada habilidade sua {ganha|dá 1 ponto de Adaptação}, até 6, e cada ponto {ponto|soma 1d6} nas suas habilidades. Você pode {gasta|gastar 2 pontos} para zerar um custo. As suas habilidades também {corpo|ganham PDR}.",
      ff: "Cada habilidade sua {ganha|dá 1 ponto de Adaptação}, até 6, e cada ponto {ponto|soma 1d6} nas suas habilidades.",
      pt: {
        ganha: { t: "Ganhar Adaptação", s: "cada ponto de Adaptação", mel: ["comeca", "teto"], fo: "adapt" },
        ponto: { t: "A força dos pontos", w: 1, mel: ["ponto"], dob: { mk: "ponto", x: "1d6", vd: 2.2, nm: "a Adaptação em dobro", fr: "a cada {n} habilidades, uma leva a Adaptação em dobro" } },
        gasta: { t: "Gastar Adaptação", s: "gastar Adaptação", mel: ["casca"] },
        corpo: { t: "O corpo adaptado", so: "p", mel: ["corpo"], s: "a habilidade do corpo adaptado", sb: "o corpo adaptado", ev: "m:corpo", w: 1, bon: ["arma", "red", "ac", "esq"] },
        cheio: { t: "Adaptação no máximo", s: "chegar ao máximo de Adaptação" },
      },
      id: [
        ["Pele que Aprende", "Cada ponto de Adaptação também vira escudo.", "Da segunda vez, o mesmo golpe já não entra.", [T("ganha", "esc", "voce", 3)]],
        ["Dor que Ensina", "Receber um golpe também dá Adaptação, e a cada 3 habilidades ela vale o dobro.", "Cada osso que quebra volta com mais ponta.", [F("adapt", "atingido", 2), D("ponto", 3)]],
        ["Ápice", "No máximo de Adaptação, o grupo inteiro fica mais forte.", "Por um instante, não falta nada a ninguém.", [T("cheio", "buff", "grupo", 3, "Aumento de dano")]],
      ],
    },
    mordidaradioativa: {
      fr: "{abre|Um ataque ou talento} puxa uma habilidade, que puxa outro ataque, e assim vai até {fim|você errar ou ficar sem energia}. {emenda|Cada golpe emendado} tira 1 do próximo acerto, e bônus de acerto e vantagem não valem no combo.",
      ff: "{abre|Um ataque ou talento} puxa uma habilidade, ou o contrário, com até duas ações a mais, e {emenda|cada golpe emendado} conta. Errar é {fim|o fim do combo}.",
      pt: {
        emenda: { t: "O golpe emendado", s: "cada golpe emendado", mel: ["dano", "en", "escudo"], no: ["buff.Aumento de precisão"] },
        abre: { t: "O golpe que abre o combo", mel: ["abre"] },
        fim: { t: "O fim do combo", s: "o fim do combo", mel: ["raspa"] },
        tres: { t: "O terceiro golpe", s: "o terceiro golpe do combo", no: ["buff.Aumento de precisão"] },
      },
      id: [
        ["Passo em Dupla", "Cada golpe emendado também protege quem está pior.", "Ele bate olhando para trás, para ver quem precisa.", [T("emenda", "esc", "ferido", 3)]],
        ["Teia de Golpes", "Cada golpe emendado também acerta outro inimigo.", "Um soco começa num rosto e termina em outro.", [T("emenda", "dano", "outro", 3)]],
        ["Gancho Final", "O terceiro golpe do combo deixa o alvo exposto e recupera o seu fôlego.", "Um, dois, e o terceiro ninguém vê.", [T("tres", "debuff", "alvo", 2, "Vulnerabilidade"), T("tres", "en", "voce", 2)]],
      ],
    },
    armabiologica: {
      fr: "{golpe|Tudo que você faz} ganha 3d4 + CON + PDR em dano, cura e escudo. A cura que passa do máximo {extra|vira vida extra}, {imune|os debuffs não pegam em você} e dá para {converte|trocar sanidade por HP}.",
      ff: "{golpe|Tudo que você faz} ganha 3d4 + CON + PDR em dano, cura e escudo. A cura que passa do máximo {extra|vira vida extra}.",
      pt: {
        golpe: { t: "O Corpo Remodelado", s: "o Corpo Remodelado", ev: "m:efeito", w: 1, no: ["tira.voce:p"], mel: ["efeito", "golpe"], bon: BON, dob: { mk: "efeito", x: "3d4+CON+PDR", vd: 3.5, fr: "a cada {n} ações, uma leva o Corpo Remodelado em dobro" } },
        extra: { t: "Ganhar vida extra", s: "ganhar vida extra", na: 1, mel: ["cura"], fo: "extra", no: ["cura.voce", "cura.grupo", "tira.voce:p"] },
        imune: { t: "O debuff que não pega", s: "ignorar um debuff", no: ["tira.voce"], mel: ["rejeita"] },
        converte: { t: "Trocar sanidade por HP", s: "trocar sanidade por HP", na: 1, mel: ["conv"], no: ["sp.voce", "sp.grupo", "tira.voce"] },
      },
      id: [
        ["Hospedeiro Generoso", "Ganhar vida extra também cura quem está pior.", "O corpo dele fabrica mais do que precisa.", [T("extra", "cura", "ferido", 3)]],
        ["Carapaça Orgânica", "O Corpo Remodelado também segura parte do dano recebido.", "Os ossos subiram para o lado de fora.", [T("golpe", "red", "", 2)]],
        ["Contágio", "Ignorar um debuff devolve outro em quem tentou.", "O que tentaram pôr nele volta com o nome trocado.", [T("imune", "debuff", "alvo", 2, "Enfraquecimento"), T("imune", "esc", "voce", 1)], [T("extra", "debuff", "alvo", 2, "Enfraquecimento"), T("extra", "esc", "voce", 1)], "Ganhar vida extra também enfraquece o inimigo mais próximo e protege você."],
      ],
    },
    ciborgue: {
      fr: "Cada ação do grupo {carrega|carrega 1 Míssil da Morte}. A sua próxima habilidade {dispara|dispara todos}: 1d6 de dano cada. {golpe|Tudo que você faz} ganha 2 x INT + 2 x PDR. Míssil parado some no fim da rodada.",
      ff: "Cada ação do grupo {carrega|carrega 1 Míssil da Morte}. A sua próxima habilidade {dispara|dispara todos}: 1d3 de dano cada. Míssil parado some no fim da rodada.",
      pt: {
        dispara: { t: "A salva de Mísseis", s: "a salva de Mísseis", mel: ["cada", "salva"], dob: { mk: "salva", x: "Pd6", xf: "Pd3", P: "missil", junta: 1, op: [[3, 3], [5, 2], [8, 1]], opf: [[3, 2], [5, 1], [8, 1]], fr: "a salva de {n} Mísseis ou mais causa o dobro de dano" } },
        carrega: { t: "Carregar Míssil", s: "carregar um Míssil da Morte", na: 1, mel: ["comeca", "guarda"], fo: "missil" },
        golpe: { t: "A Modificação Tecnológica", s: "a Modificação Tecnológica", ev: "m:efeito", w: 1, so: "p", mel: ["efeito"], bon: BON, dob: { mk: "efeito", x: "2xINT+2xPDR", vd: 4, fr: "a cada {n} ações, uma leva a Modificação Tecnológica em dobro" } },
      },
      id: [
        ["Drones Médicos", "A salva de Mísseis também cura o grupo.", "Metade das ogivas ele trocou por curativos.", [T("dispara", "cura", "grupo", 2)]],
        ["Defesa Antiaérea", "Receber um golpe também carrega Mísseis.", "O radar apita antes do soco.", [F("missil", "atingido", 3)]],
        ["Bombardeio", "Com 5 Mísseis ou mais, a salva sai em dobro, e sempre sobra um para outro inimigo.", "Ele não mira em ninguém. Ele cobre o quarteirão.", [D("dispara", 5), T("dispara", "dano", "outro", 1)], [D("dispara", 5), T("dispara", "dano", "outro", 2)]],
      ],
    },
    herancacosmica: {
      fr: "{sinal|O Sinal Cósmico} muda com a sua classe: o Duelista recupera HP e energia ao ferir com habilidade, o Curandeiro dobra a próxima cura, o Estrategista dá dano aos aliados, o Defensor ganha energia quando apanha e o Vanguarda se cura ao agir.",
      ff: "{sinal|O Sinal Cósmico} muda com a sua classe, numa versão menor: HP para o Duelista, cura para o Curandeiro, dano para os aliados do Estrategista, energia para o Defensor e ataque extra mais forte para o Vanguarda.",
      pt: {
        sinal: { t: "O Sinal Cósmico", s: "o Sinal Cósmico", na: 1, mel: ["forte", "aliado", "escudo", "en", "golpe"], dob: { mk: "forte", cls: { duel: ["4d6+PDR", "1d6+PDR"], estrateg: ["2d10+PDR", "PDR"], defens: ["1d6", "1d3"], vanguard: ["1d10+ESP", "PDR"], curand: ["", "1d6+PDR"] }, vd: 4, vdf: 1.5, fr: "a cada {n} Sinais Cósmicos, um vem em dobro" } },
      },
      id: [
        ["Estrela Guardiã", "O Sinal Cósmico também dá escudo ao grupo.", "Lá do alto, alguém pôs a mão na frente.", [T("sinal", "esc", "grupo", 2)]],
        ["Chuva de Meteoros", "O Sinal Cósmico também fere todos os inimigos.", "Quando ele levanta o dedo, o céu responde.", [T("sinal", "dano", "inim", 2)]],
        ["Constelação", "O Sinal Cósmico também fortalece o próximo ataque de todos.", "Cada um deles é um ponto. Ele é a linha.", [T("sinal", "golpe", "grupo", 2)]],
      ],
    },
    mutanteespacial: {
      fr: "Cada turno seu, ou 2 ações de aliados, {ganha|dá 1 de Radiação}. Cada ponto {rad|soma 2 de dano}, e a cada 5 o seu turno {en|devolve 1d6 de energia}. Depois de uma habilidade, o próximo acerto {descarga|descarrega metade da energia gasta} em dano.",
      ff: "Cada turno seu {ganha|dá 1 de Radiação}, e cada ponto {rad|soma 3 de dano}.",
      pt: {
        rad: { t: "O golpe irradiado", s: "o golpe irradiado", sb: "a Radiação Cósmica", ev: "m:dano", w: 1, mel: ["dano"], bon: ["apoio", "red", "ac", "esq"], dob: { mk: "dano", x: "2xP", xf: "3xP", P: "rad", vd: 2.5, nm: "a Radiação Cósmica em dobro", fr: "a cada {n} golpes, um leva a Radiação em dobro" } },
        ganha: { t: "Ganhar Radiação", s: "ganhar Radiação Cósmica", na: 1, mel: ["comeca"], fo: "rad" },
        en: { t: "A energia do turno", so: "p", mel: ["en"] },
        descarga: { t: "A descarga", s: "a descarga da Radiação", mel: ["golpe"] },
        cinco: { t: "A cada 5 de Radiação", s: "juntar mais 5 de Radiação Cósmica" },
      },
      id: [
        ["Aurora", "O golpe irradiado também cura o grupo.", "Todo mundo respira melhor quando ele acende.", [T("rad", "cura", "grupo", 2)]],
        ["Reator de Impacto", "Receber um golpe também dá Radiação, e a cada 3 golpes ela vale o dobro.", "Bater nele é dar corda no reator.", [F("rad", "atingido", 2), D("rad", 3)]],
        ["Eclipse", "A cada 5 de Radiação, todos os inimigos enfraquecem.", "A luz some, e ninguém mais sabe para onde bater.", [T("cinco", "debuff", "inim", 3, "Enfraquecimento")]],
      ],
    },
    visitante: {
      fr: "Cada turno seu {en|devolve 1d4 + PDR de energia}. A cada 2 ações suas, ou 8 de aliados, {ganha|vem uma Dobra Temporal}, até 2. {gasta|Gastar uma} repete, anula, muda a ordem, zera recargas ou dobra um dano. Os seus talentos também saem {fora|fora do seu turno}.",
      ff: "A cada 3 ações suas, ou 12 de aliados, {ganha|vem uma Dobra Temporal}, até 2. {gasta|Gastar uma} repete, anula, muda a ordem, zera recargas ou dobra o seu próximo dano.",
      pt: {
        gasta: { t: "Gastar uma Dobra", s: "gastar uma Dobra Temporal", na: 1, al: RECEBE, mel: ["cura", "escudo", "golpe", "dobrac", "dobrae"] },
        ganha: { t: "Ganhar uma Dobra", s: "ganhar uma Dobra Temporal", na: 1, mel: ["comeca"], fo: "dobra" },
        en: { t: "O começo do seu turno", s: "o começo do seu turno", ev: "m:en", w: 0, so: "p", na: 1, mel: ["en"], no: ["en.voce"], dob: { mk: "en", x: "1d4+PDR", vd: 0.9, nm: "a energia do turno em dobro", fr: "a cada {n} turnos seus, um devolve o dobro de energia" } },
        fora: { t: "Talento fora do turno", s: "usar um talento fora do seu turno" },
      },
      id: [
        ["Segunda Chance", "A Dobra que dobra o dano também dobra a próxima cura, e gastar uma cura quem recebe.", "Ele volta alguns segundos e chega antes da ferida.", [{ mel: { dobrac: 1 } }, T("gasta", "cura", "recebe", 3)]],
        ["Relógio do Grupo", "Gastar uma Dobra também devolve energia a todos.", "Cada um ganha um segundo que não era seu.", [T("gasta", "en", "grupo", 3)]],
        ["Instante Parado", "Ganhar uma Dobra também dá escudo ao grupo.", "O golpe fica suspenso no ar, sem pressa de cair.", [T("ganha", "esc", "grupo", 3)]],
      ],
    },
    supersoldado: {
      fr: "Cada acerto {carga|dá 1 carga de Energização}, até 3, e todo turno {forma|o Escudo Cinético se forma}: 1d4 de escudo por carga. {golpe|Os seus ataques e habilidades} ganham FOR + DES de dano.",
      ff: "Cada acerto {carga|dá 1 carga de Energização}, até 3, e todo turno {forma|o Escudo Cinético se forma}: 1d4 de escudo por carga. {golpe|As suas habilidades} ganham FOR de dano.",
      pt: {
        forma: { t: "O Escudo Cinético", s: "o Escudo Cinético", na: 1, mel: ["escudo"], dob: { mk: "escudo", x: "Pd4", P: "carga", vd: 0.8, fr: "a cada {n} Escudos Cinéticos, um vem em dobro" } },
        carga: { t: "Ganhar carga", s: "cada carga de Energização", mel: ["teto", "comeca"], fo: "carga" },
        golpe: { t: "O golpe do soldado", s: "o golpe do Super Soldado", sb: "o corpo de Super Soldado", ev: "m:dano", w: 1, mel: ["dano", "sobra"], bon: ["apoio", "red", "ac", "esq"], dob: { mk: "dano", x: "FOR+DES", xf: "FOR", vd: 2, vdf: 1, nm: "o bônus de Super Soldado em dobro", fr: "a cada {n} golpes do Super Soldado, um leva o bônus em dobro" } },
        cheio: { t: "Cargas completas", s: "completar as cargas de Energização" },
      },
      id: [
        ["Escudeiro", "O Escudo Cinético também protege quem está pior.", "O escudo é grande. Cabe mais um atrás dele.", [T("forma", "esc", "ferido", 2)]],
        ["Saco de Pancada", "Receber um golpe também dá carga, e cada carga acalma você.", "Podem bater. Ele está só começando a esquentar.", [F("carga", "atingido", 2), T("carga", "sp", "voce", 1)]],
        ["Investida", "Completar as cargas joga tudo no próximo ataque e cura um pouco.", "Ele guarda a força nos calcanhares.", [T("cheio", "golpe", "voce", 3), T("cheio", "cura", "voce", 1)]],
      ],
    },
    parasita: {
      fr: "Na Forma Base você tem +3 de esquiva, e {base|cada turno de aliado} devolve 10 de energia. {entra|Assumir a Simbiótica} dá 3 x PDR de dano, vantagem e uma ação a mais, e {dreno|o dano que você causa} cura você. Agir nela gasta energia, até você {volta|voltar à Base}.",
      ff: "{entra|Assumir a Forma Simbiótica} dá PDR de dano, vantagem e uma ação a mais, e {dreno|o dano que você causa} cura você. Agir nela gasta 20 de energia, até você {volta|voltar à Base}.",
      pt: {
        dreno: { t: "O golpe da Simbiótica", s: "o golpe da Forma Simbiótica", mel: ["efeito", "dreno"], no: ["en.voce", "en.grupo"], dob: { mk: "efeito", x: "3xPDR", xf: "PDR", vd: 3, vdf: 1, nm: "o bônus da Forma Simbiótica em dobro", fr: "a cada {n} golpes da Forma Simbiótica, um leva o bônus em dobro" } },
        entra: { t: "Assumir a Simbiótica", s: "assumir a Forma Simbiótica", na: 1, mel: ["troca", "casca"], no: ["en.voce", "en.grupo"] },
        base: { t: "O turno de um aliado", s: "o turno de um aliado na Forma Base", ev: "m:base", w: 0, r1: 1, so: "p", na: 1, mel: ["base"], no: ["en.voce"], dob: { mk: "base", x: "10", vd: 3.7, nm: "a energia da Forma Base em dobro", fr: "a cada {n} turnos de aliado na Forma Base, um devolve o dobro de energia" } },
        volta: { t: "Voltar à Base", s: "voltar à Forma Base", na: 1 },
      },
      id: [
        ["Cordão", "O golpe da Simbiótica também cura quem está pior.", "O bicho aprendeu a dividir. Um fio de carne liga os dois.", [T("dreno", "cura", "ferido", 3)]],
        ["Carapaça", "Assumir a Simbiótica também dá escudo e assusta os inimigos.", "Ele parou de querer sair. Agora só quer que ninguém entre.", [T("entra", "esc", "voce", 2), T("entra", "debuff", "inim", 1, "Enfraquecimento")]],
        ["Fome Antiga", "A cada 3 golpes da Simbiótica, um leva o bônus em dobro, e todos deixam sangramento.", "Os dois primeiros são dele. O terceiro é do bicho.", [D("dreno", 3), T("dreno", "debuff", "alvo", 2, "Sangramento")]],
      ],
    },
    /* ---------------------------- SEM PODERES ---------------------------- */
    mercenario: {
      fr: "{arma|Cada ataque com a arma} ganha nível + 2 x DES + 2 x FOR, e ela tem 30 + nível pontos a mais. Em troca, a arma não recupera energia, e qualquer outra regeneração de energia perde 20.",
      ff: "{arma|Cada ataque com a arma} ganha DES + FOR.",
      pt: {
        arma: { t: "O ataque com a arma", s: "o Instinto Letal", mel: ["efeito", "ferida", "sangue", "primeiro", "mira"], bon: ["hab", "red", "ac", "esq"], no: ["en.voce", "en.grupo"], dob: { mk: "efeito", x: "NIV+2xDES+2xFOR", xf: "DES+FOR", vd: 6, vdf: 2, nm: "o Instinto Letal em dobro", fr: "a cada {n} ataques com a arma, um leva o Instinto Letal em dobro" } },
        crit: { t: "Crítico com a arma", s: "acertar um crítico com a arma", no: ["en.voce", "en.grupo"] },
        tres: { t: "O terceiro acerto", s: "cada terceiro acerto com a arma", no: ["en.voce", "en.grupo"] },
        abate: { t: "Derrubar com a arma", s: "derrubar um inimigo com a arma", na: 1, no: ["en.voce", "en.grupo"] },
      },
      id: [
        ["Escolta", "O Instinto Letal também protege quem está pior.", "Contrato é contrato: o cliente volta inteiro.", [T("arma", "esc", "ferido", 3)]],
        ["Truque Sujo", "O Instinto Letal também vale nas habilidades.", "A arma distrai. O golpe vem de outro lugar.", [T("arma", "hab", "", 2)]],
        ["Cano Quente", "A cada 3 ataques, um leva o Instinto Letal em dobro, e cada tiro prepara o próximo.", "Ele conta os tiros em voz baixa. O terceiro tem dono.", [D("arma", 3), T("arma", "golpe", "voce", 1)], [D("arma", 3), T("arma", "golpe", "voce", 2)]],
      ],
    },
    assassino: {
      fr: "{unico|Habilidade em um só alvo} causa +5 + 3 x DES de dano. Você ataca duas vezes por rodada, contando {segundo|o segundo ataque}, e derrubar um inimigo dá {execucao|um turno na hora}.",
      ff: "{unico|Habilidade em um só alvo} causa +2 x DES de dano, e derrubar um inimigo dá {execucao|um turno na hora}.",
      pt: {
        unico: { t: "A Execução Perfeita", s: "a Execução Perfeita", mel: ["unico", "fraco"], bon: ["arma", "apoio", "red", "ac", "esq"], dob: { mk: "unico", x: "5+3xDES", xf: "2xDES", vd: 4, vdf: 2, fr: "a cada {n} Execuções Perfeitas, uma leva o bônus em dobro" } },
        segundo: { t: "O segundo ataque", s: "o segundo ataque da rodada", mel: ["segundo"] },
        execucao: { t: "O turno na hora", s: "o turno da Execução Perfeita", na: 1, mel: ["turno", "sombra"] },
      },
      id: [
        ["Lâmina Nua", "A Execução Perfeita também vale na arma.", "Sem truque, sem magia. Só o aço, e o aço basta.", [T("unico", "arma", "", 2)]],
        ["Manto de Sombras", "A Execução Perfeita também dá escudo e velocidade a você.", "Ele acerta e some. Quem revida corta o escuro.", [T("unico", "esc", "voce", 2), T("unico", "buff", "voce", 1, "Aumento de velocidade")]],
        ["Anjo da Guarda", "Derrubar um inimigo também cura o grupo.", "Ele aprendeu a matar para que os outros não precisassem morrer.", [T("execucao", "cura", "grupo", 3)]],
      ],
    },
    detetive: {
      fr: "Você {aponta|aponta os pontos fracos}, e o grupo inteiro ganha 3 x Percepção de dano por 2 rodadas. O seu ataque básico {basico|pode acertar sempre}.",
      ff: "Você {aponta|aponta os pontos fracos}, e o grupo inteiro ganha 2 x Percepção de dano por 2 rodadas.",
      pt: {
        aponta: { t: "Apontar os pontos fracos", s: "o Perito Criminal", na: 1, mel: ["dano", "dura", "acerto", "escudo"], dob: { mk: "dano", x: "3xPER", xf: "2xPER", vd: 12, vdf: 8, nm: "o Perito Criminal em dobro", fr: "a cada {n} usos do Perito Criminal, um dá o dobro de dano" } },
        basico: { t: "O ataque garantido", so: "p", mel: ["basico"] },
        aliado: { t: "O acerto de um aliado", s: "o acerto de um aliado num ponto fraco" },
      },
      id: [
        ["Rota de Fuga", "O Perito Criminal também deixa o grupo mais resistente.", "Ele já viu por onde o golpe vai passar.", [T("aponta", "buff", "grupo", 2, "Aumento de defesa")]],
        ["Interrogatório", "O Perito Criminal também enfraquece todos os inimigos.", "Ele sabe o nome de todos, e o que cada um esconde.", [T("aponta", "debuff", "inim", 2, "Enfraquecimento")]],
        ["Caso Encerrado", "O acerto de um aliado num ponto fraco também devolve energia a você e reforça o seu próximo ataque.", "Cada golpe deles é uma linha a menos no relatório.", [T("aliado", "en", "voce", 2), T("aliado", "golpe", "voce", 1)]],
      ],
    },
    armaduratecnologica: {
      fr: "{entra|Entrar na armadura} dá 10 + nível de energia a mais. Lá dentro, {absorve|o dano vai para a energia} e {hab|as habilidades} ganham 2 x INT + nível. {sai|Sair dela} recarrega a energia em dobro. Quando ela {quebra|quebra}, você pode se autodestruir. Sem armadura, o seu HP para em 10.",
      ff: "{entra|Entrar na armadura} faz a energia virar o seu HP: {absorve|ela segura os golpes}, habilidades custam 10 e agir gasta 5, até você {sai|sair} ou ela {quebra|quebrar}.",
      pt: {
        absorve: { t: "O golpe absorvido", s: "cada golpe que a armadura absorve", no: ["en.voce:p"], mel: ["casca", "devolve"] },
        entra: { t: "Entrar na armadura", s: "entrar na armadura", na: 1, no: ["en.voce:p"], mel: ["placas"] },
        hab: { t: "As habilidades de dentro", s: "a habilidade de dentro da armadura", sb: "a armadura", ev: "m:hab", w: 1, no: ["en.voce"], so: "p", mel: ["hab"], bon: ["arma"], dob: { mk: "hab", x: "2xINT+NIV", vd: 4, nm: "o bônus da armadura em dobro", fr: "a cada {n} habilidades de dentro da armadura, uma leva o bônus em dobro" } },
        sai: { t: "Sair da armadura", s: "sair da armadura", na: 1, no: ["cura.voce:p"], mel: ["recarga"] },
        quebra: { t: "A armadura quebrar", s: "a quebra da armadura", no: ["cura.voce:p"], mel: ["boom"] },
      },
      id: [
        ["Protocolo Médico", "Entrar na armadura também cura o grupo.", "A primeira ordem do sistema é salvar os outros.", [T("entra", "cura", "grupo", 2)]],
        ["Placa Reativa", "Cada golpe que a armadura absorve fere quem bateu e reforça o seu próximo ataque.", "Bater nele é encostar num fio desencapado.", [T("absorve", "dano", "alvo", 2), T("absorve", "golpe", "voce", 1)]],
        ["Pulso de Apagão", "Quando a armadura quebra, todos os inimigos ficam expostos.", "Um clarão, e a rua inteira desliga.", [T("quebra", "debuff", "inim", 3, "Vulnerabilidade")]],
      ],
    },
    motoqueira: {
      fr: "Na moto, {ronco|os DoTs nos inimigos} ganham 3 x DES e custam menos, {cura|as curas e escudos prolongados} ganham 3 x DES, e o seu ataque básico {forca|força os DoTs do alvo}. Com 10 de HP você {cai|cai da moto}, e a cura põe você {volta|de volta nela}.",
      ff: "Na moto, {ronco|os DoTs nos inimigos} ganham 2 x DES. Com 20 de HP você {cai|cai da moto}, e a cura põe você {volta|de volta nela}.",
      pt: {
        ronco: { t: "Os DoTs com a moto", s: "o ronco da moto", mel: ["dot", "barato"] },
        forca: { t: "Forçar os DoTs", s: "forçar os DoTs", mel: ["forca", "curas"] },
        cura: { t: "As curas prolongadas", so: "p", mel: ["cura"] },
        cai: { t: "Cair da moto", s: "cair da moto", mel: ["queda"] },
        volta: { t: "Voltar para a moto", s: "voltar para a moto", na: 1 },
      },
      id: [
        ["Ronco que Cura", "Forçar os DoTs também força as curas contínuas do grupo.", "O motor bate no peito de todo mundo.", [{ mel: { curas: 1 } }], [T("volta", "cura", "grupo", 3)], "Voltar para a moto também cura o grupo."],
        ["Escolta de Estrada", "Forçar os DoTs também protege o grupo.", "Ela anda do lado de fora da pista, sempre.", [T("forca", "esc", "grupo", 2)], [T("ronco", "esc", "grupo", 1)], "O ronco da moto também protege o grupo."],
        ["Ficou Pessoal", "Cair da moto enche você de fúria.", "Mexeram com a moto. Agora ficou pessoal.", [T("cai", "buff", "voce", 2, "Aumento de dano"), T("cai", "golpe", "voce", 2)]],
      ],
    },
    engenheiro: {
      fr: "Cada turno de aliado {ganha|dá 1 de Sucata}, e com ela você {monta|monta engenhocas} quando quiser. {golpe|Tudo que você faz} ganha INT em dano, cura e escudo.",
      ff: "A cada 2 ações de aliado {ganha|vem 1 de Sucata}, e com ela você {monta|monta engenhocas}.",
      pt: {
        monta: { t: "Montar uma engenhoca", s: "montar uma engenhoca", na: 1, mel: ["devolve", "hp", "dano", "escudo"] },
        ganha: { t: "Ganhar Sucata", s: "ganhar Sucata", na: 1, mel: ["comeca"], fo: "sucata" },
        golpe: { t: "A Oficina de Campo", s: "a Oficina de Campo", ev: "m:efeito", w: 1, so: "p", mel: ["efeito"], bon: BON, dob: { mk: "efeito", x: "INT", vd: 1, fr: "a cada {n} ações, uma leva a Oficina de Campo em dobro" } },
      },
      id: [
        ["Desmanche", "Atacar com a arma também dá Sucata.", "Tudo que ele acerta solta uma peça.", [F("sucata", "arma", 3)]],
        ["Colete Improvisado", "Montar uma engenhoca também protege o grupo.", "Placa de rua, corrente de bicicleta e muita fé.", [T("monta", "esc", "grupo", 2)]],
        ["Curto-Circuito", "Montar uma engenhoca também fere todos os inimigos.", "Metade das ideias dele explode. A outra metade também.", [T("monta", "dano", "inim", 2)]],
      ],
    },
    cacador: {
      fr: "Você {marca|marca uma presa}. {age|Quando ela age}, você ataca na hora. Na linha de frente, a sua ação e a dela somam +5 de dano em você. Na de trás, a ação dela soma +5 no resto do grupo.",
      ff: "Você {marca|marca uma presa}. {age|Quando ela age}, você ganha +5 de dano, cura e escudo na linha de frente, até 45. Na de trás, quem ganha é o grupo: +3 de dano, até 20.",
      pt: {
        age: { t: "A presa agir", s: "a ação da presa", mel: ["cresce", "matilha", "bote"], fo: "bonus", dob: { mk: "cresce", x: "5", xf: "5", vd: 6, nm: "o Bônus da presa em dobro", fr: "a cada {n} ações da presa, uma soma o dobro" } },
        marca: { t: "Marcar a presa", s: "marcar uma presa" },
        acerta: { t: "Acertar a presa", s: "acertar a presa", mel: ["sangue"] },
        cai: { t: "A presa cair", s: "a queda da presa", na: 1, mel: ["troca"] },
      },
      id: [
        ["Isca", "A ação da presa também a enfraquece e protege você.", "Ela corre, e a armadilha vai junto.", [T("age", "debuff", "alvo", 2, "Enfraquecimento"), T("age", "esc", "voce", 1)]],
        ["Matilha de Dois", "Acertar a presa também fortalece o próximo ataque do grupo.", "Ele morde primeiro. Os outros terminam.", [T("acerta", "golpe", "grupo", 2)]],
        ["Banquete", "A queda da presa cura o grupo inteiro.", "O que ele derruba, todo mundo come.", [T("cai", "cura", "grupo", 3)]],
      ],
    },
    desperto: {
      fr: "As suas habilidades fazem metade do efeito, mas {regen|devolvem energia} em vez de gastar, e {extra|uma por rodada} não gasta a sua ação. O ataque básico pode {solta|levar energia junto}, 1 por 1, e {corpo|o corpo a corpo} ganha ESP + FOR.",
      ff: "O ataque básico pode {solta|levar energia junto}, 1 por 1, e {regen|agir devolve ESP de energia}.",
      pt: {
        solta: { t: "O ataque carregado", s: "o ataque básico carregado", mel: ["carga", "sobra"] },
        extra: { t: "A habilidade extra", s: "a habilidade extra do Despertar", mel: ["combo"] },
        regen: { t: "A energia que volta", s: "recuperar energia pelo Despertar", na: 1, mel: ["regen", "agir"], no: ["en.voce"] },
        corpo: { t: "O corpo a corpo", s: "o golpe corpo a corpo", sb: "o Despertar", ev: "m:corpo", w: 1, so: "p", mel: ["corpo"], bon: BON, dob: { mk: "corpo", x: "ESP+FOR", vd: 2, nm: "o Despertar em dobro", fr: "a cada {n} golpes corpo a corpo, um leva o Despertar em dobro" } },
      },
      id: [
        ["Palma Aberta", "O ataque carregado também dá escudo ao grupo.", "A mão que bate é a mesma que segura.", [T("solta", "esc", "grupo", 2)]],
        ["Respiração Partilhada", "A habilidade extra também devolve energia e calma a um aliado.", "Ele inspira. O outro expira.", [T("extra", "en", "ferido", 2), T("extra", "sp", "ferido", 1)], [T("regen", "en", "ferido", 1), T("regen", "sp", "ferido", 1)], "Recuperar energia também devolve energia e calma a um aliado."],
        ["Mil Socos", "A cada 2 golpes corpo a corpo, um leva o Despertar em dobro, e todos abrem a guarda do alvo.", "Mil manhãs batendo no mesmo tronco.", [D("corpo", 2), T("corpo", "debuff", "alvo", 2, "Vulnerabilidade")], [T("solta", "debuff", "alvo", 2, "Vulnerabilidade"), T("solta", "golpe", "voce", 1)], "O ataque carregado também abre a guarda do alvo e prepara o próximo golpe."],
      ],
    },
    magnata: {
      fr: "Você começa com 2 Fundos e {recebe|recebe 1d6 por rodada}. Com eles você {servico|paga serviços} quando quiser, e um deles {contrata|contrata um minion}.",
      ff: "Você {recebe|recebe 1d3 Fundos por rodada}. Com eles você {servico|paga serviços}, e um deles {contrata|contrata um minion}.",
      pt: {
        servico: { t: "Pagar um serviço", s: "pagar um serviço", na: 1, mel: ["troco"] },
        recebe: { t: "A renda da rodada", s: "a renda da rodada", na: 1, mel: ["rende", "comeca"], fo: "fundo", dob: { mk: "rende", x: "1d6", xf: "1d3", vd: 3.5, vdf: 2, fr: "a cada {n} rodadas, uma rende o dobro de Fundos" } },
        contrata: { t: "Contratar um minion", s: "contratar um minion", na: 1, mel: ["minion", "hp"] },
        zera: { t: "Gastar o último Fundo", s: "gastar o último Fundo", na: 1 },
      },
      id: [
        ["Mecenas", "Pagar um serviço também devolve energia ao grupo.", "Ele não luta melhor que ninguém. Ele paga melhor.", [T("servico", "en", "grupo", 2)]],
        ["Seguro de Vida", "Receber um golpe também rende Fundos.", "A apólice cobre tudo, inclusive soco.", [F("fundo", "atingido", 3)]],
        ["Tudo ou Nada", "Gastar o último Fundo deixa o grupo mais forte.", "Quando o cofre abre, até a parede sai ganhando.", [T("zera", "buff", "grupo", 3, "Aumento de dano")]],
      ],
    },
    /* ------------------------------ DIVINOS ------------------------------ */
    astro: {
      fr: "Habilidade, ataque e desvio {ganha|rendem Fãs}. Cada Fã deixa {trilha|a trilha de carreira} mais forte, e eles zeram quando ela age. Apanhar {perde|tira 1 Fã}, e a falha crítica leva metade.",
      ff: "Você escolhe {trilha|a trilha de carreira}, numa versão menor que ajuda os aliados.",
      pt: {
        trilha: { t: "A trilha de carreira", s: "a trilha de carreira", na: 1, mel: ["trilha", "guarda", "palco"] },
        ganha: { t: "Ganhar Fãs", s: "ganhar Fãs", na: 1, mel: ["comeca", "critico"], fo: "fa", semEv: ["atingido"] },
        perde: { t: "Perder Fãs", s: "perder Fãs" },
      },
      id: [
        ["Show Beneficente", "A trilha de carreira também cura o grupo.", "Metade da bilheteria vai para quem precisa.", [T("trilha", "cura", "grupo", 2)]],
        ["Estrela de Ação", "Derrubar um inimigo também rende Fãs.", "Ele faz as próprias cenas de luta.", [F("fa", "abate", 4)], [T("trilha", "golpe", "voce", 2), T("trilha", "buff", "voce", 1, "Aumento de velocidade")], "A trilha de carreira também reforça o seu próximo ataque e deixa você mais rápido."],
        ["Queridinho da Plateia", "Perder Fãs dá escudo a você e raiva no próximo golpe.", "Quanto mais ele sofre, mais alto eles gritam.", [T("perde", "esc", "voce", 2), T("perde", "golpe", "voce", 1)], [T("trilha", "esc", "voce", 2), T("trilha", "sp", "voce", 1)], "A trilha de carreira também protege e acalma você."],
      ],
    },
    devoto: {
      fr: "Cada talento {ganha|dá 2 de Devoção}. Com 15, vem {julg|o Julgamento Divino}, e a conta zera. {favor|O Favor Divino} do seu celestial age sozinho.",
      ff: "{favor|O Favor Divino} do seu celestial age sozinho.",
      pt: {
        favor: { t: "O Favor Divino", s: "o Favor Divino", na: 1, mel: ["favor", "manto"] },
        ganha: { t: "Ganhar Devoção", s: "ganhar Devoção", na: 1, mel: ["talento", "comeca"], fo: "dev", dob: { mk: "talento", x: "2", vd: 2, nm: "a Devoção do talento em dobro", fr: "a cada {n} talentos, um dá o dobro de Devoção" } },
        julg: { t: "O Julgamento Divino", s: "o Julgamento Divino", na: 1, mel: ["graca"] },
      },
      id: [
        ["Fé de Batalha", "Atacar com a arma também dá Devoção.", "Ele reza com a espada, e a espada responde.", [F("dev", "arma", 3)], [T("favor", "golpe", "voce", 3)], "O Favor Divino também fortalece o seu próximo ataque."],
        ["Mãos que Servem", "O Favor Divino também cura o grupo.", "O templo dele é quem está caído.", [T("favor", "cura", "grupo", 2)]],
        ["Dia do Juízo", "O Julgamento Divino também enfraquece todos os inimigos.", "O céu abre, e ninguém consegue olhar.", [T("julg", "debuff", "inim", 3, "Vulnerabilidade")], [T("favor", "debuff", "inim", 2, "Vulnerabilidade")], "O Favor Divino também deixa todos os inimigos expostos."],
      ],
    },
    receptaculo: {
      fr: "Depois de ferir, curar ou aplicar efeito, você {energiza|fica energizado}. {solta|O próximo ataque} leva +3d6 + ESP de dano, a próxima cura ou escudo em aliado leva +2d6 + ESP, e você tem +5 de acerto. Depois vem um turno para recarregar.",
      ff: "Depois de uma rodada, você {energiza|fica energizado}. {solta|O próximo ataque} leva +2d6 + ESP de dano, a próxima cura ou escudo em aliado leva +1d6 + ESP, e você tem +5 de acerto. Depois vem um turno para recarregar.",
      pt: {
        solta: { t: "Soltar a energia", s: "a Dualidade", mel: ["dano", "cura", "calma", "pele"], dob: { mk: ["dano", "cura"], xs: { dano: ["3d6+ESP", "2d6+ESP"], cura: ["2d6+ESP", "1d6+ESP"] }, vd: 2, vdf: 1.5, nm: "a Dualidade em dobro", fr: "a cada {n} descargas da Dualidade, uma vem em dobro" } },
        energiza: { t: "Ficar energizado", s: "ficar energizado", na: 1, mel: ["comeca"], fo: "energ" },
      },
      id: [
        ["Voz Calma", "A Dualidade também devolve sanidade ao grupo.", "A outra voz também sabe cantar baixinho.", [T("solta", "sp", "grupo", 2)]],
        ["Dois Corações", "Ficar energizado também cura e protege você.", "Um bate para bater. O outro, para continuar.", [T("energiza", "cura", "voce", 2), T("energiza", "esc", "voce", 1)]],
        ["Coro", "A cada 3 descargas, uma vem em dobro, e todas ferem a mente do alvo.", "De vez em quando, as duas vozes dizem a mesma coisa.", [D("solta", 3), T("solta", "mental", "alvo", 2)]],
      ],
    },
    cavaleirosdeesmeralda: {
      fr: "{arma|A arma de esmeralda} ganha ESP. {cura|A sua cura} ganha 3 x ESP e {limpa|limpa 1 debuff}, e cada aliado curado {en|devolve 5 de energia}. Usar um talento {reduz|reduz outra recarga}.",
      ff: "{arma|A arma de esmeralda} ganha ESP e fere criaturas da noite.",
      pt: {
        arma: { t: "A arma de esmeralda", s: "a arma de esmeralda", mel: ["arma", "sangue"], bon: ["hab", "red", "ac", "esq"], dob: { mk: "arma", x: "ESP", vd: 1, fr: "a cada {n} golpes da arma de esmeralda, um leva o bônus em dobro" } },
        cura: { t: "A cura da Humanidade", s: "a cura da Humanidade", ev: "m:cura", w: 1, so: "p", na: 1, mel: ["cura"], dob: { mk: "cura", x: "3xESP", vd: 1.5, fr: "a cada {n} curas da Humanidade, uma leva o bônus em dobro" } },
        limpa: { t: "Limpar um debuff", s: "limpar um debuff", na: 1, al: CURADO, mel: ["limpa"] },
        en: { t: "A energia de volta", so: "p", mel: ["en"] },
        reduz: { t: "Reduzir uma recarga", s: "reduzir uma recarga", na: 1, mel: ["reduz"] },
      },
      id: [
        ["Lâmina que Benze", "A arma de esmeralda também cura quem está pior.", "A espada verde corta de um lado e fecha do outro.", [T("arma", "cura", "ferido", 3)]],
        ["Corrente de Fé", "A cura da Humanidade também dá escudo ao grupo.", "Um aperta a mão do outro, e o escudo fecha.", [T("cura", "esc", "grupo", 2)], [T("arma", "esc", "grupo", 2)], "A arma de esmeralda também dá escudo ao grupo."],
        ["Juramento de Guerra", "A arma de esmeralda também fortalece as habilidades.", "Houve um dia em que rezar não bastou.", [T("arma", "hab", "", 2)]],
      ],
    },
    andarilho: {
      fr: "Cada vez que você perde HP {ganha|ganha 1 de Corrupção}, até 40, e cada ponto soma 2 em dano, cura e escudo. Você pode {consome|gastar HP num golpe}: cada 1 vira 2 de dano. {golpe|Tudo que você faz} ganha 4 + nível. Com 0 de HP você cai.",
      ff: "Cada turno em que você perde HP {ganha|dá 1 de Corrupção}, até 20, e cada ponto soma 1 de dano. Com 0 de HP você cai.",
      pt: {
        ganha: { t: "Ganhar Corrupção", s: "ganhar Corrupção", mel: ["fundo", "comeca", "casca"], fo: "cor", no: ["cura.voce"] },
        consome: { t: "Gastar HP num golpe", s: "gastar HP num golpe", mel: ["golpe", "volta"], no: ["cura.voce"] },
        golpe: { t: "O Caminho da Corrupção", s: "o Caminho da Corrupção", ev: "m:efeito", w: 1, so: "p", mel: ["efeito"], bon: BON, dob: { mk: "efeito", x: "4+NIV", vd: 2.8, fr: "a cada {n} ações, uma leva o Caminho da Corrupção em dobro" } },
      },
      id: [
        ["Mártir", "Gastar HP num golpe também cura quem está pior.", "A dor é dele. O alívio, não.", [T("consome", "cura", "ferido", 3)], [T("ganha", "cura", "ferido", 3)], "Ganhar Corrupção também cura quem está pior."],
        ["Casco Podre", "Ganhar Corrupção também dá escudo e assusta quem bateu.", "A carne já morreu faz tempo. O golpe não acha onde doer.", [T("ganha", "esc", "voce", 2), T("ganha", "debuff", "alvo", 1, "Enfraquecimento")]],
        ["Ferida Aberta", "Atacar com a arma também dá Corrupção.", "Ele aperta o cabo até sangrar. Aí começa.", [F("cor", "arma", 3)]],
      ],
    },
    portadordereliquia: {
      fr: "Cada turno seu, ou 4 de aliados, {ganha|gera 1 Pulso}, até 10. Todo começo de rodada, {onda|a onda da Relíquia} devolve 1d4 de energia por Pulso, mais ESP, ao grupo inteiro. Ou você gasta todos numa {sobrecarga|Sobrecarga} em um aliado.",
      ff: "Cada turno seu {ganha|gera 1 Pulso}, até 4. Todo começo de rodada, {onda|a onda da Relíquia} devolve 1d4 de energia por Pulso, mais ESP, ao grupo inteiro.",
      pt: {
        onda: { t: "A onda da Relíquia", s: "a onda da Relíquia", na: 1, mel: ["onda", "escudo", "calma"], dob: { mk: "onda", x: "Pd4+ESP", P: "pulso", vd: 8.5, vdf: 7.5, fr: "a cada {n} ondas da Relíquia, uma dá o dobro de energia" } },
        ganha: { t: "Ganhar Pulso", s: "ganhar um Pulso", na: 1, mel: ["comeca"], fo: "pulso" },
        sobrecarga: { t: "A Sobrecarga", s: "a Sobrecarga", na: 1, al: RECEBE, mel: ["carga", "guarda"], dob: { mk: "carga", x: "20+Pd6+NIV", P: "pulso", junta: 1, op: [[5, 4], [8, 3], [10, 2]], fr: "a Sobrecarga de {n} Pulsos ou mais dá o dobro de efeito" } },
      },
      id: [
        ["Sino do Refúgio", "A onda da Relíquia também dá escudo ao grupo.", "O sino toca uma vez por rodada, e o mundo lá fora fica longe.", [T("onda", "esc", "grupo", 1)]],
        ["Coração que Sangra", "Receber um golpe também gera Pulso, e a onda acalma o grupo.", "Cada pancada faz a Relíquia bater mais forte.", [F("pulso", "atingido"), { mel: { calma: 1 } }]],
        ["Luz de Guerra", "A Sobrecarga também fortalece o próximo ataque do grupo.", "Quando ela acende, as lâminas acendem juntas.", [T("sobrecarga", "golpe", "grupo", 3)], [T("onda", "golpe", "grupo", 1)], "A onda da Relíquia também fortalece o próximo ataque do grupo."],
      ],
    },
    ocultista: {
      fr: "Cada habilidade {ganha|escreve 2 Runas}, e o ataque básico escreve 1. Cada Runa guardada {runa|soma 3 nas habilidades}, ou você pode {quebra|quebrar uma} por 5 de energia. O começo da rodada {rodada|devolve 1d6 de energia}, e o ataque básico não recupera nenhuma.",
      ff: "Cada habilidade {ganha|escreve 2 Runas}. Cada Runa guardada {runa|soma 1 nas habilidades}, ou você pode {quebra|quebrar uma} por 5 de energia.",
      pt: {
        runa: { t: "A habilidade com Runas", s: "a habilidade com Runas", sb: "a escrita das Runas", ev: "m:efeito", w: 1, mel: ["efeito"], bon: ["arma", "red", "ac", "esq"], dob: { mk: "efeito", x: "3xP", xf: "P", P: "runa", vd: 3.6, vdf: 1.2, nm: "as Runas em dobro", fr: "a cada {n} habilidades, uma leva as Runas em dobro" } },
        ganha: { t: "Escrever Runas", s: "escrever Runas", na: 1, mel: ["comeca", "basico"], fo: "runa" },
        quebra: { t: "Quebrar Runas", s: "quebrar Runas", na: 1, mel: ["troca"], no: ["en.voce"] },
        rodada: { t: "A energia da rodada", so: "p", mel: ["rodada"] },
      },
      id: [
        ["Selo de Proteção", "Quebrar Runas também protege quem está pior.", "A palavra se apaga, e o golpe para no ar.", [T("quebra", "esc", "ferido", 3)]],
        ["Cicatriz Escrita", "Receber um golpe também escreve Runas.", "Cada corte já nasce com um significado.", [F("runa", "atingido", 3)]],
        ["Runas no Aço", "As Runas também fortalecem a arma.", "Ele riscou a lâmina até ela aprender a ler.", [T("runa", "arma", "", 2)]],
      ],
    },
    condenado: {
      fr: "{autocura|A sua autocura} vale o triplo, e no fim da rodada {rodada|a Maldição devolve 2d10 + ESP} de HP e de energia. {golpe|Os seus ataques} ganham ESP + PDR. Cura de aliado {recusa|vira energia}, e um golpe fatal cobra sanidade: você {retorna|volta}.",
      ff: "{autocura|A sua autocura} vale o dobro, e cura de aliado {recusa|vira energia}.",
      pt: {
        rodada: { t: "A regeneração da Maldição", s: "a regeneração da Maldição", na: 1, mel: ["rodada"], dob: { mk: "rodada", x: "2d10+ESP", vd: 3.6, fr: "a cada {n} rodadas, uma regenera o dobro" } },
        autocura: { t: "A autocura", s: "a autocura da Maldição", na: 1, mel: ["auto"], no: ["cura.voce"] },
        golpe: { t: "O ódio da Maldição", s: "o ódio da Maldição", ev: "m:ataque", w: 1, so: "p", mel: ["ataque"], bon: ["hab", "red", "ac", "esq"], dob: { mk: "ataque", x: "ESP+PDR", vd: 2, fr: "a cada {n} ataques, um leva o ódio da Maldição em dobro" } },
        recusa: { t: "A cura recusada", s: "a cura recusada", na: 1, mel: ["recusa"], no: ["cura.voce", "cura.grupo", "sp.voce", "sp.grupo"] },
        retorna: { t: "Voltar do golpe fatal", s: "voltar de um golpe fatal", mel: ["rancor", "folego"] },
      },
      id: [
        ["Dor Dividida", "A regeneração da Maldição também cura quem está pior.", "A maldição só sabe curar. Ele escolheu quem mais.", [T("rodada", "cura", "ferido", 2)], [T("autocura", "cura", "ferido", 3)], "A sua autocura também cura quem está pior."],
        ["Corrente que Morde", "Voltar de um golpe fatal fere todos os inimigos.", "Ele volta sempre, e nunca volta sozinho.", [T("retorna", "dano", "inim", 3)], [T("autocura", "dano", "inim", 2)], "A sua autocura também fere todos os inimigos."],
        ["Mão Fechada", "A cura recusada também protege o grupo.", "Ele não aceita ajuda. Mas devolve.", [T("recusa", "esc", "grupo", 2)]],
      ],
    },
    bruxa: {
      fr: "{golpe|As suas habilidades} ganham ESP + INT + PDR + nível de dano. Uma vez por rodada, você pode {sela|selar o Pacto}: 5 + 1d10 de sanidade pagam uma habilidade a mais. No fim da rodada {calma|voltam 1d2 de sanidade}.",
      ff: "Uma vez por rodada, você pode {sela|selar o Pacto}: 5 + 1d10 de sanidade pagam uma habilidade a mais.",
      pt: {
        sela: { t: "Selar o Pacto", s: "selar o Pacto", mel: ["golpe", "cura", "escudo"], no: ["sp.voce", "sp.grupo"] },
        golpe: { t: "A palavra do Pacto", s: "a palavra do Pacto", ev: "m:efeito", w: 1, so: "p", mel: ["efeito"], bon: ["arma", "apoio", "red", "ac", "esq"], no: ["sp.voce", "sp.grupo"], dob: { mk: "efeito", x: "ESP+INT+PDR+NIV", vd: 5, fr: "a cada {n} habilidades, uma leva a palavra do Pacto em dobro" } },
        calma: { t: "O fim da rodada", s: "o perdão do Pacto", ev: "m:calma", w: 0, so: "p", na: 1, mel: ["calma"], no: ["sp.voce"] },
      },
      id: [
        ["Curandeira do Brejo", "A palavra do Pacto também fortalece as curas e os escudos.", "Ela conhece a erva, o osso e a palavra.", [T("golpe", "apoio", "", 2)], [T("sela", "cura", "grupo", 3)], "Selar o Pacto também cura o grupo."],
        ["Círculo de Sal", "Selar o Pacto também dá escudo ao grupo.", "Ela risca o chão, e o mal dá a volta.", [T("sela", "esc", "grupo", 3)]],
        ["Praga", "Selar o Pacto deixa todos os inimigos fracos e lentos.", "Ela diz o nome deles bem devagar.", [T("sela", "debuff", "inim", 1, "Enfraquecimento"), T("sela", "debuff", "inim", 1, "Lentidão")]],
      ],
    },
    semideus: {
      fr: "Vantagem em todos os testes, +5 de defesa e +2 de esquiva. {hab|As suas habilidades} ganham 2 x ESP, {arma|os ataques com a arma} ganham 2 x FOR, e toda rodada {volta|volta 1 ponto de momento}.",
      ff: "Vantagem em todos os testes. {hab|As suas habilidades} ganham ESP, e {arma|os ataques com a arma} ganham FOR.",
      pt: {
        hab: { t: "A habilidade divina", s: "a habilidade divina", sb: "o sangue divino", ev: "m:hab", w: 1, mel: ["hab"], bon: BON, dob: { mk: "hab", x: "2xESP", xf: "ESP", vd: 2, vdf: 1, fr: "a cada {n} habilidades divinas, uma leva o bônus em dobro" } },
        arma: { t: "O braço divino", s: "o braço divino", mel: ["arma"], dob: { mk: "arma", x: "2xFOR", xf: "FOR", vd: 2, vdf: 1, fr: "a cada {n} golpes do braço divino, um leva o bônus em dobro" } },
        volta: { t: "Recuperar momento", s: "recuperar momento", na: 1, mel: ["sangue"] },
      },
      id: [
        ["Escudo do Pai", "O braço divino também protege quem está pior.", "Ele nunca viu o pai, mas herdou o jeito de ficar na frente.", [T("arma", "esc", "ferido", 3)]],
        ["Pele de Mármore", "O sangue divino também segura parte do dano recebido.", "A espada bate nele e sai com o fio gasto.", [T("hab", "red", "", 2)]],
        ["Sangue Dourado", "A habilidade divina também cura o grupo.", "O corte brilha antes de sumir.", [T("hab", "cura", "grupo", 2)]],
      ],
    },
  };
})();
