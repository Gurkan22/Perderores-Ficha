// Mesmas fórmulas dos campos calculados de ficha-v11.pdf. Só na importação.
orb.v11 = function (v) {
  const a = { ...v };
  const number = (x) => parseFloat(String(x).replace(",", ".")) || 0;
  const [co, es, ca, fo, de, it] = [
    "CONST",
    "ESP",
    "CARIS",
    "FORC",
    "DEST",
    "INT",
  ].map((k) => {
    if (a["_base_" + k] != null && !number(a[k]))
      a[k] = number(a["_base_" + k]) + number(a["_hum_" + k]);
    return number(a[k]);
  });
  orb.savedCombat(a);
  const lv = number(a.NIVELORIGEMTEXTO),
    scale = lv >= 15 ? 1 : lv >= 10 ? 0.75 : lv >= 5 ? 0.5 : 0.25;
  const cl = String(a.Classe || "")
    .toUpperCase()
    .trim();
  const bonus = (du, df, va, cu, et) =>
    ({
      DUELISTA: du,
      DEFENSOR: df,
      VANGUARDA: va,
      CURANDEIRO: cu,
      ESTRATEGISTA: et,
    })[cl] || 0;
  const hp =
    2 +
    lv +
    scale * (3.5 * co + es + 1.2 * ca + 2 * fo + 1.6 * de + 0.5 * it) +
    bonus(5, 20, 10, 0, 0);
  const en =
    5 +
    0.8 * lv +
    2.5 * es +
    3.5 * ca +
    4 * it +
    co +
    fo +
    2 * de +
    bonus(0, 5, 15, 20, 10);
  const sp = 10 + scale * (4 * ca + 2 * it + de) + bonus(0, 5, 5, 15, 20);
  for (const [k, now, calc] of [
    ["HP", "HP ATUAL", hp],
    ["ENERRGIA", "ENERGIA ATUAL", en],
    ["SP", "SANIDADE ATUAL", sp],
  ]) {
    const pair = String(a[k] ?? "").match(/^\s*(\d+)\s*\/\s*(\d+)\s*$/);
    if (pair) {
      a[k] = pair[2];
      a[now] ??= pair[1];
    }
    if (
      !(number(a[k]) > 0) &&
      (k === "HP" || lv || co || es || ca || fo || de || it)
    )
      a[k] = Math.max(1, number(a[now]), Number(calc.toFixed(2)));
  }
  return a;
};
// Apenas fichas inválidas. Um combatente com 0/80 deve continuar caído.
orb.restore = function (a, sheets) {
  if (!a?.ficha || a.hp?.m > 0 || a.pcAtivo) return;
  const matches = sheets.filter(
    (s) =>
      s.vf && (a.orbSheetId ? s.id === a.orbSheetId : s.vf.Texto16 === a.nome),
  );
  if (matches.length !== 1) return;
  const v = orb.v11(matches[0].vf);
  for (const [k, f, cur] of [
    ["hp", "HP", "HP ATUAL"],
    ["sp", "SP", "SANIDADE ATUAL"],
    ["en", "ENERRGIA", "ENERGIA ATUAL"],
  ]) {
    const m = Math.round(num(v[f]));
    if (!(a[k]?.m > 0) && m > 0)
      a[k] = {
        m,
        v: Math.min(
          m,
          Math.round(num(v[cur])) > 0 ? Math.round(num(v[cur])) : m,
        ),
      };
  }

  return a.hp?.m > 0;
};
// A lista de fichas e o estado da mesa podem chegar em qualquer ordem.
orb.recover = () => {
  const a = P[meuId];
  if (meuId && orb.restore(a, FICHAS)) {
    lastP[meuId] = JSON.stringify(a);
    salvarMeuPJ(a);
  }
};
// Campos de combate. Mesmas tabelas, descrições e fórmulas do guia V11.
(() => {
  orb.r11Efeito = id => Number.isInteger(+id) ? EF[+id] : null;
  const EF = [
      {
        id: 0,
        g: "buff",
        n: "Aumento de dano I",
        c: 1,
        por: "r",
        d: "Aumenta em 5 o dano do aliado",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 1,
        g: "buff",
        n: "Aumento de dano II",
        c: 2,
        por: "r",
        d: "Aumenta em 10 o dano do aliado",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 2,
        g: "buff",
        n: "Aumento de dano III",
        c: 3,
        por: "r",
        d: "Aumenta em 30 o dano do aliado",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 3,
        g: "buff",
        n: "Aumento de precisão I",
        c: 1,
        por: "r",
        d: "Aumenta o acerto em +1",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 4,
        g: "buff",
        n: "Aumento de precisão II",
        c: 2,
        por: "r",
        d: "Aumenta o acerto em +2",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 5,
        g: "buff",
        n: "Aumento de precisão III",
        c: 3,
        por: "r",
        d: "Aumenta o acerto em +4",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 6,
        g: "buff",
        n: "Vantagem",
        c: 1,
        por: "r",
        d: "Vantagem em todas as rolagens de um atributo escolhido",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 7,
        g: "buff",
        n: "Regeneração de energia I",
        c: 1,
        por: "r",
        d: "O aliado recupera 5 de energia por turno (não pode ser o próprio usuário)",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 8,
        g: "buff",
        n: "Regeneração de energia II",
        c: 2,
        por: "r",
        d: "O aliado recupera 10 de energia por turno (não pode ser o próprio usuário)",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 9,
        g: "buff",
        n: "Regeneração de energia III",
        c: 3,
        por: "r",
        d: "O aliado recupera 20 de energia por turno (não pode ser o próprio usuário)",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 10,
        g: "buff",
        n: "Vampirismo I",
        c: 1,
        por: "r",
        d: "Regenera 1d6 de HP ao atacar",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 11,
        g: "buff",
        n: "Vampirismo II",
        c: 2,
        por: "r",
        d: "Regenera 2d6 de HP ao atacar",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 12,
        g: "buff",
        n: "Vampirismo III",
        c: 3,
        por: "r",
        d: "Regenera 4d6 de HP ao atacar",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 13,
        g: "buff",
        n: "Consumidor mental I",
        c: 1,
        por: "r",
        d: "Regenera 1 de sanidade ao atacar",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 14,
        g: "buff",
        n: "Consumidor mental II",
        c: 2,
        por: "r",
        d: "Regenera 2 de sanidade ao atacar",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 15,
        g: "buff",
        n: "Consumidor mental III",
        c: 3,
        por: "r",
        d: "Regenera 4 de sanidade ao atacar",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 16,
        g: "buff",
        n: "Aumento de defesa I",
        c: 1,
        por: "r",
        d: "Reduz em 4 o dano recebido",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 17,
        g: "buff",
        n: "Aumento de defesa II",
        c: 2,
        por: "r",
        d: "Reduz em 8 o dano recebido",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 18,
        g: "buff",
        n: "Aumento de defesa III",
        c: 3,
        por: "r",
        d: "Reduz em 16 o dano recebido",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 19,
        g: "buff",
        n: "Regeneração de vida I",
        c: 1,
        por: "r",
        d: "Recupera 5 de HP por turno",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 20,
        g: "buff",
        n: "Regeneração de vida II",
        c: 2,
        por: "r",
        d: "Recupera 10 de HP por turno",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 21,
        g: "buff",
        n: "Regeneração de vida III",
        c: 3,
        por: "r",
        d: "Recupera 20 de HP por turno",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 22,
        g: "buff",
        n: "Amplificação I",
        c: 1,
        por: "a",
        d: "A próxima habilidade de alvo único do aliado atinge +1 alvo",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 23,
        g: "buff",
        n: "Amplificação II",
        c: 2,
        por: "a",
        d: "A próxima habilidade de alvo único do aliado atinge +2 alvos",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 24,
        g: "buff",
        n: "Amplificação III",
        c: 3,
        por: "a",
        d: "A próxima habilidade de alvo único do aliado atinge +3 alvos",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 25,
        g: "buff",
        n: "Resistência mental I",
        c: 1,
        por: "r",
        d: "Reduz em 2 o dano de sanidade recebido",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 26,
        g: "buff",
        n: "Resistência mental II",
        c: 2,
        por: "r",
        d: "Reduz em 4 o dano de sanidade recebido",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 27,
        g: "buff",
        n: "Resistência mental III",
        c: 3,
        por: "r",
        d: "Reduz em 8 o dano de sanidade recebido",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 28,
        g: "buff",
        n: "Leveza I",
        c: 1,
        por: "r",
        d: "Reduz em 5 o custo das habilidades do alvo (mínimo 0)",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 29,
        g: "buff",
        n: "Leveza II",
        c: 2,
        por: "r",
        d: "Reduz em 10 o custo das habilidades do alvo (mínimo 0)",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 30,
        g: "buff",
        n: "Leveza III",
        c: 3,
        por: "r",
        d: "Reduz em 20 o custo das habilidades do alvo (mínimo 0)",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 31,
        g: "buff",
        n: "Aumento de velocidade I",
        c: 1,
        por: "r",
        d: "+1 nas rolagens de desvio",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 32,
        g: "buff",
        n: "Aumento de velocidade II",
        c: 2,
        por: "r",
        d: "+2 nas rolagens de desvio",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 33,
        g: "buff",
        n: "Aumento de velocidade III",
        c: 3,
        por: "r",
        d: "+4 nas rolagens de desvio",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 34,
        g: "buff",
        n: "Multiplexação espacial",
        c: 4,
        por: "a",
        d: "A próxima habilidade de alvo único do aliado atinge todos em campo",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 35,
        g: "buff",
        n: "Dobro de efeito",
        c: 3,
        por: "a",
        d: "Dobra o Dano/Cura/Escudo da próxima habilidade de um aliado (não afeta Suprema nem Domínio)",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 36,
        g: "buff",
        n: "Avanço de turno",
        c: 1,
        por: "a",
        d: "Avança o turno de um aliado",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 37,
        g: "buff",
        n: "Turno extra",
        c: 4,
        por: "a",
        d: "Garante um turno extra para si ou um aliado (limite de um turno extra)",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 38,
        g: "buff",
        n: "Imunidade (removido)",
        c: 5,
        por: "a",
        d: "Removido no livro novo",
        fora: true,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 39,
        g: "buff",
        n: "Esquiva (removido)",
        c: 5,
        por: "a",
        d: "Removido no livro novo",
        fora: true,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 40,
        g: "buff",
        n: "Invulnerabilidade (removido)",
        c: 7,
        por: "a",
        d: "Removido no livro novo",
        fora: true,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 41,
        g: "aprim",
        n: "Autocura",
        c: 2,
        por: "a",
        d: "Cura o usuário em metade do dano causado",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 42,
        g: "aprim",
        n: "Purificação",
        c: 2,
        por: "a",
        d: "Remove um debuff do usuário ou do alvo (por debuff)",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 43,
        g: "aprim",
        n: "Turno extra",
        c: 4,
        por: "a",
        d: "Garante um turno extra para si ou um aliado (limite de um turno extra)",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 44,
        g: "debuff",
        n: "Enfraquecimento I",
        c: 1,
        por: "r",
        d: "Reduz em 4 o dano causado pelo alvo",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 45,
        g: "debuff",
        n: "Enfraquecimento II",
        c: 2,
        por: "r",
        d: "Reduz em 8 o dano causado pelo alvo",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 46,
        g: "debuff",
        n: "Enfraquecimento III",
        c: 3,
        por: "r",
        d: "Reduz em 16 o dano causado pelo alvo",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 47,
        g: "debuff",
        n: "Lentidão I",
        c: 1,
        por: "r",
        d: "Reduz o acerto do alvo em −1",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 48,
        g: "debuff",
        n: "Lentidão II",
        c: 2,
        por: "r",
        d: "Reduz o acerto do alvo em −2",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 49,
        g: "debuff",
        n: "Lentidão III",
        c: 3,
        por: "r",
        d: "Reduz o acerto do alvo em −4",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 50,
        g: "debuff",
        n: "Vulnerabilidade I",
        c: 1,
        por: "r",
        d: "O alvo recebe +8 de dano",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 51,
        g: "debuff",
        n: "Vulnerabilidade II",
        c: 2,
        por: "r",
        d: "O alvo recebe +16 de dano",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 52,
        g: "debuff",
        n: "Vulnerabilidade III",
        c: 3,
        por: "r",
        d: "O alvo recebe +35 de dano",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 53,
        g: "debuff",
        n: "Sangramento I",
        c: 1,
        por: "r",
        d: "1 acúmulo (1d10 por acúmulo ao agir, sem teto)",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 54,
        g: "debuff",
        n: "Sangramento II",
        c: 2,
        por: "r",
        d: "2 acúmulos (1d10 por acúmulo ao agir, sem teto)",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 55,
        g: "debuff",
        n: "Sangramento III",
        c: 3,
        por: "r",
        d: "3 acúmulos (1d10 por acúmulo ao agir, sem teto)",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 56,
        g: "debuff",
        n: "Dreno de energia I",
        c: 1,
        por: "r",
        d: "O alvo perde 1d6 de energia por turno",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 57,
        g: "debuff",
        n: "Dreno de energia II",
        c: 2,
        por: "r",
        d: "O alvo perde 2d6 de energia por turno",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 58,
        g: "debuff",
        n: "Dreno de energia III",
        c: 3,
        por: "r",
        d: "O alvo perde 4d6 de energia por turno",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 59,
        g: "debuff",
        n: "Ruína mental I",
        c: 1,
        por: "r",
        d: "O alvo perde 2 de sanidade por turno",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 60,
        g: "debuff",
        n: "Ruína mental II",
        c: 2,
        por: "r",
        d: "O alvo perde 4 de sanidade por turno",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 61,
        g: "debuff",
        n: "Ruína mental III",
        c: 3,
        por: "r",
        d: "O alvo perde 8 de sanidade por turno",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 62,
        g: "debuff",
        n: "Exaustão I",
        c: 1,
        por: "r",
        d: "−2 de CA no inimigo ou −2 de desvio no personagem",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 63,
        g: "debuff",
        n: "Exaustão II",
        c: 2,
        por: "r",
        d: "−6 de CA no inimigo ou −4 de desvio no personagem",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 64,
        g: "debuff",
        n: "Corta cura",
        c: 3,
        por: "r",
        d: "Impede que o alvo receba cura",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 65,
        g: "debuff",
        n: "Queimadura I",
        c: 1,
        por: "r",
        d: "1 acúmulo (1d6 por acúmulo ao agir, sem teto)",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 66,
        g: "debuff",
        n: "Queimadura II",
        c: 2,
        por: "r",
        d: "2 acúmulos (1d6 por acúmulo ao agir, sem teto)",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 67,
        g: "debuff",
        n: "Queimadura III",
        c: 3,
        por: "r",
        d: "3 acúmulos (1d6 por acúmulo ao agir, sem teto)",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 68,
        g: "debuff",
        n: "Envenenamento I",
        c: 1,
        por: "r",
        d: "1 acúmulo (1d4 verdadeiro por acúmulo ao agir)",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 69,
        g: "debuff",
        n: "Envenenamento II",
        c: 2,
        por: "r",
        d: "2 acúmulos (1d4 verdadeiro por acúmulo ao agir)",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 70,
        g: "debuff",
        n: "Envenenamento III",
        c: 3,
        por: "r",
        d: "3 acúmulos (1d4 verdadeiro por acúmulo ao agir)",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 71,
        g: "debuff",
        n: "Friagem I",
        c: 1,
        por: "a",
        d: "1 acúmulo de Friagem (−1 de desvio cada). Com 4, o alvo é Congelado",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 72,
        g: "debuff",
        n: "Friagem II",
        c: 2,
        por: "a",
        d: "2 acúmulos de Friagem (−1 de desvio cada). Com 4, o alvo é Congelado",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 73,
        g: "debuff",
        n: "Friagem III",
        c: 3,
        por: "a",
        d: "3 acúmulos de Friagem (−1 de desvio cada). Com 4, o alvo é Congelado",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 74,
        g: "debuff",
        n: "Atordoamento",
        c: 3,
        por: "a",
        d: "O alvo perde um turno",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 75,
        g: "debuff",
        n: "Confusão",
        c: 3,
        por: "r",
        d: "O alvo ataca um aliado ou inimigo aleatório",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 76,
        g: "debuff",
        n: "Jurado de morte",
        c: 2,
        por: "r",
        d: "Marca dois alvos que só podem atacar um ao outro",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 77,
        g: "debuff",
        n: "Eletrificado I",
        c: 1,
        por: "r",
        d: "Ao sofrer dano, causa 2 em todos os aliados dele",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 78,
        g: "debuff",
        n: "Eletrificado II",
        c: 2,
        por: "r",
        d: "Ao sofrer dano, causa 4 em todos os aliados dele",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 79,
        g: "debuff",
        n: "Eletrificado III",
        c: 3,
        por: "r",
        d: "Ao sofrer dano, causa 8 em todos os aliados dele",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 80,
        g: "debuff",
        n: "Infecção",
        c: 1,
        por: "r",
        d: "2 de dano ao agir por debuff ativo no alvo (acúmulos do mesmo DoT contam como um)",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 81,
        g: "debuff",
        n: "Dissociação",
        c: 2,
        por: "r",
        d: "Rola 1d100 no início do turno; abaixo de 20, perde o turno",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 82,
        g: "debuff",
        n: "Desvantagem",
        c: 2,
        por: "r",
        d: "Aplica desvantagem em um jogador (só em PvP)",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 83,
        g: "debuff",
        n: "Provocar",
        c: 1,
        por: "r",
        d: "Todos os inimigos passam a atacar o usuário",
        fora: false,
        tp: null,
        fn: null,
        req: { classe: "DEFENSOR" },
      },
      {
        id: 84,
        g: "debuff",
        n: "Amarras do destino",
        c: 3,
        por: "r",
        d: "O alvo não consegue desviar de nenhum ataque (não pode ser purificado)",
        fora: false,
        tp: null,
        fn: null,
        req: { origem: "DEVOTO - DESTINO", rot: "devotos do Destino" },
      },
      {
        id: 85,
        g: "buff",
        n: "Salvamento",
        c: 4,
        por: "a",
        d: "Reação: tira um aliado do caminho; o ataque erra ou o debuff não pega. 1×/Rodada, não vale contra Suprema/Domínio",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 86,
        g: "buff",
        n: "Resistência",
        c: 3,
        por: "r",
        d: "O alvo recebe metade do dano de um tipo de dano (nunca reduz duas vezes)",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 87,
        g: "buff",
        n: "Mobilidade",
        c: 1,
        por: "r",
        d: "O aliado troca entre Vanguarda e Retaguarda como ação livre",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 88,
        g: "aprim",
        n: "Carregável",
        c: 2,
        por: "a",
        d: "Gasta um turno carregando; no turno seguinte a habilidade dobra o efeito. Perde a carga se sofrer dano",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 89,
        g: "aprim",
        n: "Ataque Combinado",
        c: 2,
        por: "a",
        d: "Dobro de dano se usada no mesmo turno de um aliado",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 90,
        g: "aprim",
        n: "Execução",
        c: 3,
        por: "a",
        d: "+20 de dano contra alvos abaixo da metade do HP",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 91,
        g: "debuff",
        n: "Congelamento",
        c: 5,
        por: "a",
        d: "Atordoa e o alvo perde o próximo turno; ao sair, sofre 2d10 de dano",
        fora: false,
        tp: null,
        fn: null,
        req: { origem: "MAGO G", rot: "Mago Gélido" },
      },
      {
        id: 92,
        g: "debuff",
        n: "Fragilidade",
        c: 3,
        por: "r",
        d: "O alvo recebe o dobro do dano de um tipo de dano (nunca dobra duas vezes)",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 93,
        g: "debuff",
        n: "Dissipar",
        c: 2,
        por: "a",
        d: "Remove um buff do alvo (por buff)",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 94,
        g: "debuff",
        n: "Atraso de turno",
        c: 1,
        por: "a",
        d: "Atrasa o turno do alvo para o fim da ordem de iniciativa",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 95,
        g: "debuff",
        n: "Imobilizar",
        c: 2,
        por: "r",
        d: "O alvo não pode trocar entre Vanguarda e Retaguarda",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 96,
        g: "debuff",
        n: "Fratura",
        c: 2,
        por: "r",
        d: "Escudos recebidos pelo alvo valem metade",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 97,
        g: "debuff",
        n: "Deslocar",
        c: 3,
        por: "a",
        d: "Arremessa o alvo para a outra linha até o fim do próximo turno dele",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 98,
        g: "debuff",
        n: "Exposto",
        c: 3,
        por: "a",
        d: "O próximo ataque contra o alvo é um acerto crítico",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 99,
        g: "debuff",
        n: "Medo",
        c: 2,
        por: "r",
        d: "O alvo não pode escolher o usuário como alvo",
        fora: false,
        tp: null,
        fn: null,
        req: null,
      },
      {
        id: 100,
        g: "aprim",
        n: "Aparar",
        c: 3,
        por: "a",
        d: "Reação ao ser atacado: rola acerto contra o atacante; se acertar, anula o dano e causa o efeito",
        fora: false,
        tp: ["Dano"],
        fn: null,
        req: { classe: "DUELISTA", tp: ["Dano"] },
      },
      {
        id: 101,
        g: "aprim",
        n: "Interceptar",
        c: 3,
        por: "a",
        d: "Reação: recebe o golpe no lugar de um aliado, com o escudo entrando antes do dano",
        fora: false,
        tp: ["Escudo", "Escudo prolongado"],
        fn: null,
        req: { classe: "DEFENSOR", tp: ["Escudo", "Escudo prolongado"] },
      },
      {
        id: 102,
        g: "aprim",
        n: "Bênção Latente",
        c: 2,
        por: "a",
        d: "A cura fica guardada e dispara com o dobro quando o HP do aliado cair abaixo de 1/4",
        fora: false,
        tp: ["Cura"],
        fn: null,
        req: { classe: "CURANDEIRO", tp: ["Cura"] },
      },
      {
        id: 103,
        g: "aprim",
        n: "Contingência",
        c: 2,
        por: "a",
        d: "Prepara a habilidade no seu turno e a guarda para usar quando quiser (energia paga ao preparar)",
        fora: false,
        tp: "*",
        fn: null,
        req: { classe: "ESTRATEGISTA", tp: "*" },
      },
      {
        id: 104,
        g: "aprim",
        n: "Improviso",
        c: 2,
        por: "a",
        d: "A cada uso, escolhe se o valor principal sai como dano, cura ou escudo",
        fora: false,
        tp: ["Dano", "Cura", "Escudo"],
        fn: null,
        req: { classe: "VANGUARDA", tp: ["Dano", "Cura", "Escudo"] },
      },
      { id: 105, g: "aprim", n: "Alinhamento Negativo", c: 2, por: "a",
        d: "Força a ativação de todos os DoTs no inimigo atingido, sem consumir a duração.", fora: false, tp: null, fn: null, req: null },
    ],
    TIPOS = {
      Dano: {
        campos: "DCS",
        elem: 1,
        fx: ["aprim", "debuff"],
        txt: "Ataque direto em um ou mais alvos. Cura e Salvaguarda, se usadas, vão para o próprio usuário.",
      },
      DOT: {
        campos: "DCS",
        elem: 1,
        U: "dur",
        txt: "Dano contínuo: o valor é por rodada e a Utilidade vira a duração em rodadas.",
      },
      Escudo: {
        campos: "S",
        fx: ["buff", "aprim"],
        txt: "Proteção que absorve dano. Cai pela metade a cada rodada.",
      },
      "Escudo prolongado": {
        campos: "S",
        U: "dur",
        txt: "Escudo aplicado de novo a cada rodada. A Utilidade vira a duração.",
      },
      Cura: {
        campos: "CS",
        fx: ["buff", "aprim"],
        txt: "Restaura HP de um ou mais aliados.",
      },
      "Cura prolongada": {
        campos: "C",
        U: "dur",
        txt: "Cura por rodada. A Utilidade vira a duração.",
      },
      Buff: {
        campos: "",
        fx: ["buff"],
        txt: "Aplica efeitos positivos em aliados.",
      },
      Debuff: {
        campos: "",
        fx: ["debuff"],
        txt: "Aplica efeitos negativos em inimigos.",
      },
      Purificação: {
        campos: "C",
        fx: ["buff"],
        txt: "Remove todos os efeitos negativos do alvo. Cura e buffs são opcionais.",
      },
      Invocação: {
        campos: "DCS",
        elem: 1,
        U: "qtd",
        fx: ["buff", "debuff"],
        txt: "Cria aliados. Dano/Cura por ação da invocação e Salvaguarda como HP dela.",
      },
      Ressurreição: {
        campos: "C",
        txt: "Levanta aliados agravados ou em delírio. O campo Cura define quantos aliados.",
      },
      "Ataque extra": {
        campos: "DCS",
        elem: 1,
        U: "ataques",
        txt: "Ataques fora do turno, só na retaguarda. A Utilidade vira a quantidade de ataques por rodada.",
      },
      Passiva: {
        campos: "",
        semAlvo: 1,
        txt: "Sem custo de energia. Escreva o efeito e a condição de ativação na descrição.",
      },
    };
  function utl(a) {
    const r = TIPOS[a.tipo] || {};
    if ("Passiva" === a.tipo || "Ressurreição" === a.tipo) return 0;
    if ("dur" === r.U || "ataques" === r.U) return Math.max(1, a.U || 1);
    if (a.utlFicha && !a.fx.length && !r.U) return a.U || 0;
    let t = 0;
    for (const r of a.fx) {
      t += EF[r.id].c * Math.max(1, r.q || 1);
    }
    return ("qtd" === r.U && (t += Math.max(1, a.qtd || 1)), t);
  }
  function listaEf(a) {
    const r = a.fx.map((a) => {
      const r = EF[a.id],
        t = "[" + (r.fn || r.n) + "]";
      return "r" === r.por
        ? t + " por " + a.q + " rodada" + (a.q > 1 ? "s" : "")
        : "Purificação" === r.n || "Dissipar" === r.n
          ? t +
            " (" +
            a.q +
            " " +
            ("Dissipar" === r.n ? "buff" : "debuff") +
            (a.q > 1 ? "s" : "") +
            ")"
          : t + (a.q > 1 ? " (" + a.q + "×)" : "");
    });
    return r.length
      ? 1 === r.length
        ? r[0]
        : r.slice(0, -1).join(", ") + " e " + r[r.length - 1]
      : "";
  }
  const ELEM_ADJ = {
    PSIQUICO: "psíquico",
    QUÍMICO: "químico",
    QUIMICO: "químico",
    CÓSMICO: "cósmico",
    ELÉTRICO: "elétrico",
    AMALDIÇOADO: "amaldiçoado",
    CONCUSSIVO: "concussivo",
    CORTANTE: "cortante",
    ESPIRITUAL: "espiritual",
    MENTAL: "mental",
    PERFURANTE: "perfurante",
    SAGRADO: "sagrado",
  };
  function elemTxt(a) {
    if (!a.elem || "N/A" === a.elem) return "";
    const r = String(a.elem).toUpperCase();
    return ELEM_ADJ[r]
      ? " " + ELEM_ADJ[r]
      : " de " + String(a.elem).toLowerCase();
  }
  function durTxt(a) {
    return a > 1 ? " por rodada, durante " + a + " rodadas" : " por 1 rodada";
  }
  function alvosTxt(a, r) {
    const t = Math.max(1, a.QA || 1);
    return t > 1 ? ", em " + t + " " + r + "s" : "";
  }
  function resumoAuto(a) {
    const r = listaEf(a),
      t = [],
      l = Math.max(1, a.U || 1);
    switch (a.tipo) {
      case "Dano":
        (t.push("Causa " + a.D + " de dano" + elemTxt(a) + alvosTxt(a, "alvo")),
          a.C && t.push("Cura o usuário em " + a.C),
          a.S && t.push("Concede " + a.S + " de escudo ao usuário"),
          r && t.push("Aplica " + r));
        break;
      case "DOT":
        (t.push(
          "Causa " +
            a.D +
            " de dano" +
            elemTxt(a) +
            durTxt(l) +
            alvosTxt(a, "alvo"),
        ),
          a.C && t.push("Cura o usuário em " + a.C + " sempre que causar dano"),
          a.S &&
            t.push(
              "Concede " + a.S + " de escudo ao usuário sempre que causar dano",
            ));
        break;
      case "Escudo":
        (t.push("Concede " + a.S + " de escudo" + alvosTxt(a, "aliado")),
          r && t.push("Aplica " + r));
        break;
      case "Escudo prolongado":
        t.push(
          "Concede " + a.S + " de escudo" + durTxt(l) + alvosTxt(a, "aliado"),
        );
        break;
      case "Cura":
        (t.push("Cura " + a.C + " de HP" + alvosTxt(a, "aliado")),
          a.S && t.push("Concede " + a.S + " de escudo"),
          r && t.push("Aplica " + r));
        break;
      case "Cura prolongada":
        t.push("Cura " + a.C + " de HP" + durTxt(l) + alvosTxt(a, "aliado"));
        break;
      case "Buff":
        r && t.push("Aplica " + r + alvosTxt(a, "aliado"));
        break;
      case "Debuff":
        r && t.push("Aplica " + r + alvosTxt(a, "inimigo"));
        break;
      case "Purificação":
        (t.push(
          "Remove todos os efeitos negativos do alvo" + alvosTxt(a, "aliado"),
        ),
          a.C && t.push("Cura " + a.C + " de HP"),
          r && t.push("Aplica " + r));
        break;
      case "Invocação": {
        const l = Math.max(1, a.qtd || 1);
        (t.push(
          "Invoca " +
            l +
            " criatura" +
            (l > 1 ? "s" : "") +
            (a.S ? " com " + a.S + " de HP" : ""),
        ),
          a.D &&
            t.push("Cada invocação causa " + a.D + " de dano" + elemTxt(a)),
          a.C && t.push("Cada invocação cura " + a.C),
          r && t.push("Aplica " + r));
        break;
      }
      case "Ressurreição":
        t.push(
          "Reanima " + Math.max(1, a.C || 1) + " aliado" + (a.C > 1 ? "s" : ""),
        );
        break;
      case "Ataque extra":
        (t.push(
          "Libera " +
            l +
            " ataque" +
            (l > 1 ? "s" : "") +
            " extra" +
            (l > 1 ? "s" : "") +
            " por rodada, cada um causando " +
            a.D +
            " de dano" +
            elemTxt(a),
        ),
          a.C && t.push("Cada ataque cura o usuário em " + a.C),
          a.S && t.push("Cada ataque concede " + a.S + " de escudo"));
    }
    return t.length ? t.join(". ") + "." : "";
  }
  function textoDescBase(a) {
    return [(a.narr || "").trim(), !1 !== a.autoDesc ? resumoAuto(a) : ""]
      .filter(Boolean)
      .join(" ");
  }
  function calculated(a, i) {
    const event = {};
    const getField = (k) => {
      const key = i ? k.replace(/1/g, String(i)) : k;
      return { value: a[key] ?? "", valueAsString: String(a[key] ?? "") };
    };
    const doc = { getField };
    const fn = i
      ? function () {
          function normalizarTexto(a) {
            return (a || "")
              .toString()
              .toUpperCase()
              .trim()
              .replace(/\s+/g, " ")
              .replace(/[ÁÀÂÃÄ]/g, "A")
              .replace(/[ÉÈÊË]/g, "E")
              .replace(/[ÍÌÎÏ]/g, "I")
              .replace(/[ÓÒÔÕÖ]/g, "O")
              .replace(/[ÚÙÛÜ]/g, "U")
              .replace(/Ç/g, "C");
          }
          function lerNumero(a, r) {
            var t = this.getField(a);
            if (!t) return r;
            var l = parseFloat(t.valueAsString);
            return isNaN(l) ? r : l;
          }
          var a = lerNumero.call(this, "DANO1", 0),
            r = lerNumero.call(this, "CURA1", 0),
            t = lerNumero.call(this, "UTILIDADE1", 0),
            l = lerNumero.call(this, "SALVAGUARDA1", 0),
            c = lerNumero.call(this, "ESP", 0);
          c = Math.max(0, Math.floor(c));
          var u = lerNumero.call(this, "QA1", 0);
          u = Math.max(0, Math.floor(u));
          var m = lerNumero.call(this, "H1N", 0);
          m = Math.max(0, Math.floor(m));
          var A = this.getField("Classe"),
            b = normalizarTexto(A ? A.value : ""),
            E = this.getField("Tipo1"),
            O = normalizarTexto(E ? E.value : ""),
            I = 1,
            C = 1,
            R = 1,
            h = 1,
            T = !1,
            D = !1;
          switch (O) {
            case "DANO":
              ((I = 2), (C = 3), (R = 1), (h = 2));
              break;
            case "DOT":
            case "DANO CONTINUO":
              ((I = 2), (C = 2), (h = 2), (R = 0), (D = !0));
              break;
            case "ESCUDO":
              ((h = 3), (R = 1), (I = 0), (C = 0));
              break;
            case "ESCUDO PROLONGADO":
              ((h = 3), (R = 0), (I = 0), (C = 0), (D = !0));
              break;
            case "BUFF":
              ((R = 1), (I = 0), (C = 0), (h = 0));
              break;
            case "DEBUFF":
              ((R = 1.3), (I = 0), (C = 0), (h = 0));
              break;
            case "PURIFICACAO":
              ((R = 2), (C = 3), (I = 0), (h = 0));
              break;
            case "CURA":
              ((C = 2), (R = 1), (I = 0), (h = 3));
              break;
            case "CURA PROLONGADA":
              ((C = 2), (R = 0), (I = 0), (h = 0), (D = !0));
              break;
            case "PASSIVA":
              ((I = 0), (C = 0), (R = 0), (h = 0));
              break;
            case "INVOCACAO":
              ((I = 3.1), (C = 3.1), (R = 1), (h = 1));
              break;
            case "RESSURREICAO":
              ((I = 0), (C = 90), (h = 0), (R = 0));
              break;
            case "ATAQUE EXTRA":
              var N = Math.max(0, Math.floor(t)),
                M = 1 + 0.15 * Math.max(0, N - 1);
              ((I = 2.5 * M), (C = 3.5 * M), (h = 4 * M), (R = 1), (T = !0));
          }
          var U = 1,
            x = 1,
            F = 1,
            G = 1,
            V = 1;
          switch (b) {
            case "DUELISTA":
              U = 0.7;
              break;
            case "CURANDEIRO":
              x = 0.7;
              break;
            case "DEFENSOR":
              G = 0.7;
              break;
            case "VANGUARDA":
              V = 0.8;
          }
          "ESTRATEGISTA" === b &&
            ("BUFF" === O ||
            "DEBUFF" === O ||
            "PURIFICACAO" === O ||
            "INVOCACAO" === O
              ? (F = 0.5)
              : "ATAQUE EXTRA" !== O && (F = 0.9));
          var H = a,
            _ = r,
            z = l;
          if (D) {
            var B = Math.max(1, Math.floor(t));
            ((H = a * B), (_ = r * B), (z = l * B));
          }
          var y,
            w = H * I * 1.1,
            X = _ * C * 1.35,
            Q = 1.5 * z * h;
          if (T) {
            var J = Math.max(0, Math.floor(t));
            y = J > 0 ? 3 * (J + 1) : 0;
          } else y = D ? 0 : 10 * t * R;
          var K = w * U + X * x + y * F + Q * G;
          D && (K *= 0.8);
          var Z = Math.max(0, u - 1),
            W = 0;
          switch (O) {
            case "DANO":
            case "DOT":
            case "DANO CONTINUO":
            case "ESCUDO":
            case "ESCUDO PROLONGADO":
            case "ATAQUE EXTRA":
              W = 0.25;
              break;
            case "CURA":
            case "CURA PROLONGADA":
              W = 0.2;
              break;
            case "BUFF":
            case "DEBUFF":
            case "PURIFICACAO":
            case "INVOCACAO":
            default:
              W = 0.3;
              break;
            case "RESSURREICAO":
              W = 0.5;
              break;
            case "PASSIVA":
              W = 0;
          }
          (W > 0 && K > 0 && (K = K * (1 - W) * (1 + Z * W)),
            (K = (K * V) / (1 + 0.2 * m)),
            (K /= 1 + 0.02 * c),
            (K = Math.max(0, K)),
            (event.value = Number(K.toFixed(2))));
        }
      : function () {
          function norm(a) {
            var r = null == a ? "" : String(a);
            r = r.toUpperCase();
            for (var t = "", l = 0; l < r.length; l++) {
              var c = r.charAt(l),
                u = "ÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇÑ".indexOf(c);
              t += u >= 0 ? "AAAAAEEEEIIIIOOOOOUUUUCN".charAt(u) : c;
            }
            return t.replace(/^\s+|\s+$/g, "");
          }
          function num(a) {
            try {
              var r = getField(a);
              return null === r ? 0 : parseFloat(r.valueAsString) || 0;
            } catch (a) {
              return 0;
            }
          }
          var a = (function nivelOrigem() {
              for (
                var a = [
                    "NIVELORIGEM",
                    "NIVELORIGEMTEXTO",
                    "NIVELORI",
                    "NIVELOI",
                  ],
                  r = 0;
                r < a.length;
                r++
              )
                try {
                  var t = getField(a[r]);
                  if (null !== t) {
                    var l = parseFloat(t.valueAsString);
                    if (!isNaN(l)) return l;
                  }
                } catch (a) {}
              return 0;
            })(),
            r = num("FORC"),
            t = num("DEST"),
            l = num("CONST"),
            c = num("INT"),
            u = num("CARIS"),
            m = num("ESP"),
            A = num("Texto1"),
            b = num("Texto2"),
            E = num("Texto4"),
            O = norm(getField("Classe").value),
            I = norm(getField("ORIGEM").value),
            C = I.indexOf("PORTADOR") >= 0 || I.indexOf("RELIQUIA") >= 0,
            R = 0.25;
          (a >= 5 && (R = 0.5), a >= 12 && (R = 0.75), a >= 15 && (R = 1));
          var h = {
              DUELISTA: {
                bonus: 5,
                p: {
                  forc: 1,
                  des: 1.3,
                  con: 0.8,
                  int: 0.5,
                  esp: 0.5,
                  pdr: 0.9,
                },
              },
              CURANDEIRO: {
                bonus: 5,
                p: {
                  forc: 0.2,
                  des: 0.4,
                  con: 0.8,
                  int: 1.1,
                  esp: 1.5,
                  pdr: 1,
                },
              },
              ESTRATEGISTA: {
                bonus: 5,
                p: {
                  forc: 0.3,
                  des: 0.7,
                  con: 0.5,
                  int: 1.6,
                  esp: 0.9,
                  pdr: 1,
                },
              },
              DEFENSOR: {
                bonus: 5,
                p: {
                  forc: 1,
                  des: 0.5,
                  con: 1.6,
                  int: 0.4,
                  esp: 0.8,
                  pdr: 0.7,
                },
              },
              VANGUARDA: {
                bonus: 5,
                p: {
                  forc: 0.9,
                  des: 0.9,
                  con: 0.9,
                  int: 0.8,
                  esp: 0.8,
                  pdr: 0.7,
                },
              },
            },
            T = h.hasOwnProperty(O)
              ? h[O]
              : {
                  bonus: 0,
                  p: {
                    forc: 0.8,
                    des: 0.8,
                    con: 0.8,
                    int: 0.8,
                    esp: 0.8,
                    pdr: 0.8,
                  },
                },
            D = T.p,
            N =
              r * D.forc +
              t * D.des +
              l * D.con +
              c * D.int +
              u * D.esp +
              m * D.pdr,
            M = A + b + T.bonus + N * R;
          if ((I.indexOf("MERCENARIO") >= 0 && (M = 0), E < 0)) {
            var U = Math.abs(E),
              x = 0;
            if (((x += 1.5 * Math.min(U, 10)), U > 10))
              x += 2 * Math.min(U - 10, 15);
            if (U > 25) x += 3 * (U - 25);
            (C && (x /= 2), (M -= x));
          }
          event.value = Number(M.toFixed(2));
        };
    fn.call(doc);
    return event.value;
  }

  orb.savedCombat = (a) => {
    const n = (v) => parseFloat(String(v).replace(",", ".")) || 0;
    for (const key of ["DANO", "CURA", "SVL"]) {
      if (!n(a[key + "T"])) a[key + "T"] = n(a[key]) + n(a[key + "extra"]);
    }
    if (!Array.isArray(a._slots)) return;
    if (!n(a["RECUPERAÇÃO"]) && a["RECUPERAÇÃO"] == null)
      a["RECUPERAÇÃO"] = calculated(a, 0);
    a._slots.forEach((slot, index) => {
      if (typeof slot?.nome !== "string" || !slot.nome.trim()) return;
      const i = Number(slot.i) || index + 1;
      if (!Number.isInteger(i) || i < 1 || i > 6) return;
      const changed =
        !!a["HABILIDADE" + i] && a["HABILIDADE" + i] !== slot.nome;
      const h = {
        D: 0,
        C: 0,
        U: 0,
        S: 0,
        ...slot,
        fx: (Array.isArray(slot.fx) ? slot.fx : []).filter((f) => EF[f?.id]),
      };
      const map = {
        HABILIDADE: h.nome,
        Tipo: h.tipo,
        ELEMENTO: h.elem,
        DANO: h.D,
        CURA: h.C,
        SALVAGUARDA: h.S,
        UTILIDADE: h.fx.length ? utl(h) : h.U,
        QA: h.QA,
      };
      for (const [key, v] of Object.entries(map)) {
        if (
          v != null &&
          (changed || !a[key + i] || a[key + i] === "N/A" || a[key + i] === "0")
        )
          a[key + i] = v;
      }
      const levelKey = "H" + i + "N";
      const nextLevel = typeof V21 !== "undefined" ? V21.level(h.H ?? a[levelKey]) : h.H ?? a[levelKey] ?? 0;
      const levelChanged = a[levelKey] != null && Number(a[levelKey]) !== nextLevel;
      a[levelKey] = nextLevel;
      if (changed || !a["DESC" + i])
        a["DESC" + i] =
          (h.descMudou ? textoDescBase(h) : h.desc) ||
          h.desc ||
          textoDescBase(h);
      if (changed || levelChanged || !n(a["CUSTO" + i]))
        a["CUSTO" + i] = (!levelChanged && !h.mudou && n(h.custo)) || calculated(a, i);
    });
  };
})();
