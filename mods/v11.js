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
