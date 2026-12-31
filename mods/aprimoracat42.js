/* Perdedores V42 · aprimorar a passiva de origem: as peças, as frases da ficha, o preço e a leitura.
   A passiva do livro fica inteira. Cada peça soma por cima dela, no momento em que ela já age:
     ot_<origem>_<momento>  também faz     "a Combustão também cura 12 de HP no aliado mais ferido"     { g, q, n, e }
                            também vale em "a Magia sem Restrição também dá +5 de dano com a arma"      { g, n }
     of_<origem>_<recurso>  também vem de  "usar uma habilidade também prepara 1 Poção"                 { ev, n }
     od_<origem>_<momento>  em dobro       "a cada 3 Combustões, uma causa o dobro de dano"             { n }
     ok_<origem>_<recurso>  carga          "Carga: a cada 3 Poções guardadas, a próxima dobra os dados" { n, x }
   Os momentos de cada origem estão em aprimoraori42.js. A frase daqui é a mesma que a mesa lê. */
(function () {
  "use strict";
  const W = window;
  if (W.APR42 || !W.V23 || !W.ORI41 || !W.APR42X) return;
  const O = W.ORI41, N = V23.N, X = W.APR42X, num = (x) => { const n = Number(x); return Number.isFinite(n) ? n : 0; };
  const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\\/]/g, "\\$&"), un1 = (L) => [...new Set(L)];
  const alt = (L) => "(?:" + un1(L.map((x) => esc(N(x)))).sort((a, b) => b.length - a.length).join("|") + ")";

  /* ==================== o que uma peça pode fazer ==================== */
  const G = { // [verbo, depois do número, preposição, nome no botão]
    cura: ["cura", "de HP", "em", "Curar"], esc: ["dá", "de escudo", "a", "Dar escudo"], en: ["devolve", "de energia", "a", "Energia"], sp: ["devolve", "de sanidade", "a", "Sanidade"],
    dano: ["causa", "de dano", "em", "Dano"], mental: ["causa", "de dano de sanidade", "em", "Ferir a mente"], golpe: ["dá", "de dano no próximo ataque", "de", "Próximo ataque mais forte"],
    buff: ["dá", "", "a", "Buff"], debuff: ["deixa", "", "em", "Debuff"], tira: ["tira", "", "de", "Tirar debuff"],
  };
  const B = { // bônus que também vale em outro lugar: [antes, depois, nome no botão, régua]
    arma: ["dá +", "de dano com a arma", "Dano com a arma", "dano"], hab: ["dá +", "de dano nas habilidades", "Dano nas habilidades", "dano"], apoio: ["dá +", "em curas e escudos", "Curas e escudos", "cura"],
    red: ["tira", "do dano recebido", "Menos dano recebido", "red"], ac: ["dá +", "de acerto", "Acerto", "acerto"], esq: ["dá +", "de esquiva", "Esquiva", "esquiva"],
  };
  const Q = { // em · a · de · nome no botão
    alvo: ["no alvo", "ao alvo", "do alvo", "No alvo"], prox: ["no inimigo mais próximo", "ao inimigo mais próximo", "do inimigo mais próximo", "No inimigo mais próximo"], outro: ["em outro inimigo", "a outro inimigo", "de outro inimigo", "Em outro inimigo"], inim: ["em cada inimigo", "a cada inimigo", "de cada inimigo", "Em todos os inimigos"],
    voce: ["em você", "a você", "de você", "Em você"], ferido: ["no aliado mais ferido", "ao aliado mais ferido", "do aliado mais ferido", "No aliado mais ferido"], grupo: ["em cada aliado", "a cada aliado", "de cada aliado", "No grupo todo"],
    bebe: ["em quem bebe", "a quem bebe", "de quem bebe", "Em quem bebe"], desv: ["em quem desviou", "a quem desviou", "de quem desviou", "Em quem desviou"], recebe: ["em quem recebe", "a quem recebe", "de quem recebe", "Em quem recebe"], curado: ["em quem foi curado", "a quem foi curado", "de quem foi curado", "Em quem você curou"],
  };
  const FALTA = { en: "com menos energia", sp: "com menos sanidade" }; // "ferido" não descreve quem está sem energia
  const quemTx = (g, q, i) => (q === "ferido" && FALTA[g] ? Q[q][i].replace("mais ferido", FALTA[g]) : Q[q][i]);
  const BUFF = ["Aumento de dano", "Aumento de defesa", "Aumento de precisão", "Aumento de velocidade", "Regeneração de vida", "Vampirismo", "Resistência mental", "Leveza"];
  const DEBUFF = ["Enfraquecimento", "Vulnerabilidade", "Lentidão", "Exaustão", "Queimadura", "Envenenamento", "Sangramento", "Friagem", "Eletrificado", "Ruína mental", "Dreno de energia"];
  const NV = ["", "I", "II", "III"], NAHORA = /^Friagem$/, RUIM = /^(dano|mental|debuff)$/, AREA = /^(grupo|inim)$/, DUR = 2;
  const nvMax = (e) => (e === "Exaustão" ? 2 : 3);

  /* ==================== de onde o recurso também pode vir ==================== */
  const FEV = { // [frase, nome no botão, espaço que abre]
    hab: ["usar uma habilidade", "Habilidade", 1], arma: ["acertar com a arma", "Ataque com a arma", 1], atingido: ["receber um golpe", "Golpe que você leva", 1], defesa: ["desviar ou bloquear", "Desvio ou bloqueio", 1], curar: ["curar ou dar escudo", "Cura ou escudo", 1],
    talento: ["usar um talento", "Talento", 1], critico: ["acertar um crítico", "Crítico", 2], abate: ["derrubar um inimigo", "Derrubar um inimigo", 2], aliadoAge: ["a ação de um aliado", "Ação de aliado", 0],
  };
  // ganhos que não são um contador: a própria origem age
  const PROPRIO = { magodatormenta: { lam: { v: 1, c: 1, mx: 1, fr: "lança {v} Lâmina Aérea", nm: "Lâmina Aérea" } }, magobardo: { toca: { v: 1, c: 3, cf: 1, mx: 1, fr: "toca a sua melodia", nm: "Melodia" } } };
  const ganhoDe = (id, rk) => { const p = (PROPRIO[id] || {})[rk]; if (p) return p; const r = O.resDe(id, rk); return r && r.ga ? Object.assign({ nm: r.m || r.bin ? r.s : r.pl }, r.ga) : null; };
  const RECS = []; // [origem, recurso]
  Object.keys(O.C).forEach((id) => { un1(Object.keys(O.C[id].res).concat(Object.keys(PROPRIO[id] || {}))).forEach((rk) => ganhoDe(id, rk) && RECS.push([id, rk])); });
  const recSo = (id, rk) => (O.resDe(id, rk) || {}).so;
  const tplGanho = (id, rk) => ganhoDe(id, rk).fr.replace(/^ganha /, "dá ").replace(/^fica energizado$/, "deixa você energizado");
  const ganhoTx = (id, rk, n) => O.frase(tplGanho(id, rk), n);
  // "dá (\d+) (?:Rocha Arcana|Rochas Arcanas)"
  function reGanho(id, rk, cap) {
    const T = [], t = N(tplGanho(id, rk).replace(/\{v\}/g, "§1").replace(/\[([^|\]]*)\|([^\]]*)\]/g, (_, s, p) => { T.push([s, p]); return "§2" + (T.length - 1) + "§"; }));
    let r = esc(t).replace(/§1/g, cap ? "(\\d+)" : "\\d+");
    T.forEach(([s, p], i) => { r = r.replace("§2" + i + "§", alt([s, p])); });
    return r;
  }

  /* ==================== momentos ==================== */
  const ponto = (id, pt) => (X[id] && X[id].pt[pt]) || null;
  const evDe = (id, pt) => { const p = ponto(id, pt); return p.ev || pt; };
  const gatDe = (id, ev) => (O.C[id].g || []).find((g) => g[0] === ev) || null; // [chave, texto, peso, ajuda, opções]
  const soDe = (id, pt) => { const p = ponto(id, pt), g = gatDe(id, evDe(id, pt)); return p.so || (g && g[4] && g[4].so) || ""; };
  const rodada1 = (id, pt) => { const p = ponto(id, pt), g = gatDe(id, evDe(id, pt)); return p.r1 != null ? !!p.r1 : !!(g && g[4] && g[4].r1); };
  const pesoPt = (id, pt) => { const p = ponto(id, pt), g = gatDe(id, evDe(id, pt)); return p.w != null ? p.w : g ? num(g[2]) : 0; };
  const vale = (id, pt, frag) => { const so = ponto(id, pt) && soDe(id, pt); return !!ponto(id, pt) && (!so || (so === "f") === !!frag); };
  const suj = (id, pt, bon) => { const p = ponto(id, pt); return (bon && p.sb) || p.s; };
  // em quem este efeito pode cair neste momento. ":p" no veto = só na passiva completa (frag = 0)
  function alvos(id, pt, g, frag) {
    const p = ponto(id, pt), no = p.no || [];
    if (RUIM.test(g)) return p.na ? ["prox", "inim"] : ["alvo", "outro", "inim"];
    return (p.al ? [p.al] : []).concat(["voce", "ferido", "grupo"]).filter((q) => !no.includes(g + "." + q) && !(frag === 0 && no.includes(g + "." + q + ":p")));
  }
  const nomes = (id, pt, g) => (g === "buff" ? BUFF : DEBUFF).filter((e) => !(ponto(id, pt).no || []).includes(g + "." + e));
  const faz = (id, pt, frag) => (ponto(id, pt).s ? Object.keys(G).filter((g) => alvos(id, pt, g, frag).length) : []);
  const temDob = (id, pt, frag) => { const d = (ponto(id, pt) || {}).dob; return d && !(frag && d.opf === null) ? d : null; };

  /* ==================== números e preço ==================== */
  // quanto vale 1 de poder. Cura, escudo, energia e sanidade partem de 10% do recurso (regra 12 do livro)
  const dez = (r, min) => { try { return Math.max(min, typeof recurso10 === "function" ? num(recurso10(r)) : 0); } catch (e) { return min; } };
  const UN = { dano: () => 8, mental: () => 4, golpe: () => 6, buff: () => 1, debuff: () => 1, tira: () => 1, cura: () => dez("HP", 6), esc: () => dez("HP", 6), en: () => dez("ENERRGIA", 4), sp: () => dez("SP", 4) };
  const recG = (g) => { const m = String(g).match(/^r:([a-z]+)_([a-z0-9]+)$/); return m ? { id: m[1], rk: m[2], ga: ganhoDe(m[1], m[2]) } : null; };
  // valor de N de poder ("u") e o caminho de volta
  const quanto = (g, u, id, frag) => { const r = recG(g); return B[g] ? O.DEGRAU[B[g][3]][Math.min(3, Math.max(1, u)) - 1] : r ? Math.min(r.ga.mx || 5, u * r.ga.v) : Math.max(1, Math.round(u * UN[g]())); };
  const degrau = (g, n) => { const d = O.DEGRAU[B[g][3]]; return n <= d[0] ? 1 : n <= d[1] ? 2 : n <= d[2] ? 3 : 3 + Math.ceil((n - d[2]) / d[0]); };
  const poder = (g, n) => { const r = recG(g); return B[g] ? degrau(g, n) : r ? Math.ceil(n / r.ga.v) : Math.ceil(n / UN[g]() - 1e-9); };
  const fragK = (id) => (O.fragK ? O.fragK(id) : 0);
  const cGa = (ga, frag) => (frag && ga.cf != null ? ga.cf : ga.c);
  const opsDob = (id, pt, frag) => {
    const d = ponto(id, pt).dob, vd = frag && d.vdf != null ? d.vdf : d.vd;
    return d.junta ? (frag && d.opf) || d.op : (d.ns || [5, 4, 3, 2]).slice().sort((a, b) => b - a).map((n) => [n, Math.max(1, Math.round(vd / n))]);
  };
  function custoDob(id, pt, n, frag) {
    const d = ponto(id, pt).dob, vd = frag && d.vdf != null ? d.vdf : d.vd;
    if (!d.junta) return Math.max(1, Math.round(vd / Math.max(1, n)));
    const L = opsDob(id, pt, frag), x = L.filter(([q]) => n >= q).pop();
    return x ? x[1] : L[0][1] + 1;
  }
  const partes = (k) => { const m = String(k).match(/^(o[tfdk])_([a-z]+)_([a-z0-9]+)$/); return m && X[m[2]] ? { t: m[1], id: m[2], pt: m[3] } : null; };
  function custo(f) {
    const p = partes(f.k), frag = p ? fragK(p.id) : 0;
    if (!p) return 0;
    if (p.t === "ok") return num(f.x) > 2 ? 2 : 1;
    if (p.t === "od") return custoDob(p.id, p.pt, num(f.n) || 3, frag);
    if (p.t === "of") { const ga = ganhoDe(p.id, p.pt); return cGa(ga, frag) * Math.ceil((num(f.n) || ga.v) / ga.v); }
    if (!f.g) return 1;
    const r = recG(f.g);
    if (r) return cGa(r.ga, fragK(r.id)) * poder(f.g, num(f.n) || r.ga.v);
    return poder(f.g, num(f.n) || 1) + (AREA.test(f.q) ? 1 : 0);
  }
  // espaço que o momento abre na barra (null = não conta)
  function peso(f) {
    const p = partes(f.k);
    if (!p || p.t === "ok") return null;
    if (p.t === "of") return (FEV[f.ev] || [0, 0, 0])[2];
    return p.t === "ot" && B[f.g] ? 0 : pesoPt(p.id, p.pt);
  }

  /* ==================== frases ==================== */
  function efeito(f) {
    const r = recG(f.g), n = num(f.n);
    if (r) return ganhoTx(r.id, r.rk, n || 1);
    if (B[f.g]) { const b = B[f.g]; return b[0] + (/\+$/.test(b[0]) ? "" : " ") + n + " " + b[1]; }
    const g = G[f.g], q = f.q || "voce";
    if (f.g === "golpe") return "dá +" + n + " de dano " + (q === "voce" ? "no seu próximo ataque" : "no próximo ataque " + quemTx(f.g, q, 2));
    if (f.g === "tira") return "tira " + n + (n > 1 ? " debuffs " : " debuff ") + quemTx(f.g, q, 2);
    if (f.g === "buff" || f.g === "debuff") return g[0] + " " + f.e + " " + NV[Math.min(3, Math.max(1, n))] + (NAHORA.test(f.e) ? "" : " por " + DUR + " rodadas") + " " + quemTx(f.g, q, f.g === "buff" ? 1 : 0);
    return g[0] + " " + n + " " + g[1] + " " + quemTx(f.g, q, g[2] === "em" ? 0 : 1);
  }
  const cargaTx = (id, c) => { const g = X[id].cg; return "Carga: a cada " + c.n + " " + g.nm + " guardadas, " + g.um + " dobra os dados, até " + c.x + (c.x > 1 ? " vezes" : " vez") + "; usar " + g.uso + " zera a conta."; };
  function frase(f) {
    const p = partes(f.k);
    if (!p) return "";
    if (p.t === "ok") return cargaTx(p.id, f).replace(/^Carga: |\.$/g, "");
    if (p.t === "od") return ponto(p.id, p.pt).dob.fr.replace("{n}", num(f.n) || 3);
    if (p.t === "of") return (FEV[f.ev] || FEV.hab)[0] + " também " + ganhoTx(p.id, p.pt, num(f.n) || ganhoDe(p.id, p.pt).v);
    return (!f.solta && !B[f.g] && rodada1(p.id, p.pt) ? "uma vez por rodada " : "") + suj(p.id, p.pt, !!B[f.g]) + " também " + efeito(f);
  }

  /* ==================== leitura ==================== */
  const DE = {}; // "no aliado mais ferido" → ferido
  Object.keys(Q).forEach((q) => [0, 1, 2].forEach((i) => { DE[N(Q[q][i])] = q; }));
  Object.keys(FALTA).forEach((g) => [0, 1, 2].forEach((i) => { DE[N(quemTx(g, "ferido", i))] = "ferido"; }));
  const NOMES = {}; BUFF.concat(DEBUFF).forEach((e) => { NOMES[N(e)] = e; });
  const RG = RECS.map(([id, rk]) => [new RegExp("^" + reGanho(id, rk, 1) + "$"), "r:" + id + "_" + rk]);
  function leEfeito(t) { // texto já normalizado, depois de "também"
    let m;
    const nv = (x) => NV.indexOf(String(x).toUpperCase());
    if ((m = t.match(/^cura (\d+) de hp (.+)$/))) return { g: "cura", n: +m[1], q: DE[m[2]] };
    if ((m = t.match(/^da (\d+) de escudo (.+)$/))) return { g: "esc", n: +m[1], q: DE[m[2]] };
    if ((m = t.match(/^devolve (\d+) de (energia|sanidade) (.+)$/))) return { g: m[2] === "energia" ? "en" : "sp", n: +m[1], q: DE[m[3]] };
    if ((m = t.match(/^causa (\d+) de dano de sanidade (.+)$/))) return { g: "mental", n: +m[1], q: DE[m[2]] };
    if ((m = t.match(/^causa (\d+) de dano (.+)$/))) return { g: "dano", n: +m[1], q: DE[m[2]] };
    if ((m = t.match(/^da \+(\d+) de dano no seu proximo ataque$/))) return { g: "golpe", n: +m[1], q: "voce" };
    if ((m = t.match(/^da \+(\d+) de dano no proximo ataque (.+)$/))) return { g: "golpe", n: +m[1], q: DE[m[2]] };
    if ((m = t.match(/^tira (\d+) debuffs? (.+)$/))) return { g: "tira", n: +m[1], q: DE[m[2]] };
    if ((m = t.match(/^(da|deixa) (.+?) (i{1,3})(?: por \d+ rodadas?)? ((?:no|ao|em|a) .+)$/)) && NOMES[m[2]]) return { g: m[1] === "da" ? "buff" : "debuff", e: NOMES[m[2]], n: nv(m[3]), q: DE[m[4]] };
    for (const b of Object.keys(B)) { const re = t.match(new RegExp("^" + esc(N(B[b][0])) + " ?(\\d+) " + esc(N(B[b][1])) + "$")); if (re) return { g: b, n: +re[1] }; }
    for (const [re, g] of RG) { m = t.match(re); if (m) return { g, n: m[1] ? +m[1] : 1 }; }
    return {};
  }
  // tudo o que este momento aceita, em uma regex
  const reNv = (L) => alt(L) + " i{1,3}(?: por \\d+ rodadas?)? ";
  function rePonto(id, pt) {
    const p = ponto(id, pt), R = [], ini = rodada1(id, pt) ? "(?:uma vez por rodada )?" : "", S = [];
    const quem = (g, i) => alt(alvos(id, pt, g).map((q) => quemTx(g, q, i)));
    faz(id, pt).forEach((g) => {
      if (g === "golpe") R.push("da \\+\\d+ de dano (?:" + alvos(id, pt, g).map((q) => esc(N(q === "voce" ? "no seu próximo ataque" : "no próximo ataque " + quemTx(g, q, 2)))).join("|") + ")");
      else if (g === "tira") R.push("tira \\d+ debuffs? " + quem(g, 2));
      else if (g === "buff") R.push("da " + reNv(nomes(id, pt, g)) + quem(g, 1));
      else if (g === "debuff") R.push("deixa " + reNv(nomes(id, pt, g)) + quem(g, 0));
      else R.push(esc(N(G[g][0])) + " \\d+ " + esc(N(G[g][1])) + " " + quem(g, G[g][2] === "em" ? 0 : 1));
    });
    if (p.s) { RECS.forEach(([i, rk]) => { if (i !== id && !(O.resDe(i, rk) || {}).c1 && !ganhoDe(i, rk).c1) R.push(reGanho(i, rk)); }); S.push(ini + esc(N(p.s)) + " tambem (?:" + R.join("|") + ")"); }
    if (p.bon) S.push(esc(N(p.sb || p.s)) + " tambem (?:" + p.bon.map((b) => esc(N(B[b][0])) + " ?\\d+ " + esc(N(B[b][1]))).join("|") + ")");
    return S.length ? new RegExp("^(?:" + S.join("|") + ")$") : null;
  }
  const fxs = [], marcas = [], SUJ = [];
  Object.keys(X).forEach((id) => {
    const o = X[id];
    if (!O.C[id]) return;
    Object.keys(o.pt).forEach((pt) => {
      const p = o.pt[pt], so = soDe(id, pt) || undefined, nm = "Aprimorar · " + p.t, re = rePonto(id, pt);
      if (re) {
        const key = "ot_" + id + "_" + pt, op = { id, so, tipo: "apr", pt, k: pt, tit: p.t, mudo: 1 };
        O.OP[key] = op;
        fxs.push([key, (f) => (f && f.g ? frase(Object.assign({ k: key }, f)) : p.t), re, (f) => custo(Object.assign({ k: key }, f)), 0, nm, (m) => leEfeito(m[0].slice(m[0].indexOf(" tambem ") + 8)), op]);
        p.s && SUJ.push(p.s); p.sb && SUJ.push(p.sb);
      }
      if (p.dob) {
        const key = "od_" + id + "_" + pt, op = { id, so, tipo: "apr", pt, k: pt, tit: p.t, mudo: 1 }, r = esc(N(p.dob.fr)).replace(esc("{n}"), "(\\d+)");
        O.OP[key] = op;
        fxs.push([key, (f) => frase({ k: key, n: (f && f.n) || 3 }), new RegExp("^" + r + "$"), (f) => custo(Object.assign({ k: key }, f)), 0, nm + " em dobro", (m) => ({ n: num(m[1]) }), op]);
        marcas.push(r.replace("(\\d+)", "\\d+"));
      }
    });
    [].concat(...Object.values(o.pt).map((p) => p.fo || [])).forEach((rk) => {
      const key = "of_" + id + "_" + rk, op = { id, so: recSo(id, rk), tipo: "apr", rk, k: rk, tit: ganhoDe(id, rk).nm, mudo: 1 };
      O.OP[key] = op;
      const gn = reGanho(id, rk, 1), sem = Object.values(o.pt).flatMap((p) => ([].concat(p.fo || []).includes(rk) ? p.semEv || [] : []));
      fxs.push([key, (f) => frase(Object.assign({ k: key }, f && f.ev ? f : { ev: "hab" })), new RegExp("^" + alt(Object.keys(FEV).filter((e) => !sem.includes(e)).map((e) => FEV[e][0])) + " tambem " + gn + "$"), (f) => custo(Object.assign({ k: key }, f)), 0, "Aprimorar · mais " + ganhoDe(id, rk).nm, (m) => {
        const t = m[0].slice(0, m[0].indexOf(" tambem ")), ev = Object.keys(FEV).find((e) => N(FEV[e][0]) === t);
        return { ev, n: m[1] ? +m[1] : 1 };
      }, op]);
    });
    if (o.cg) { const key = "ok_" + id + "_" + o.cg.rk, op = { id, tipo: "apr", rk: o.cg.rk, k: "carga", tit: "Carga que dobra", mudo: 1 }; O.OP[key] = op; fxs.push([key, (f) => (f && f.n ? frase(Object.assign({ k: key }, f)) : "carga que dobra"), /^carga que dobra de [a-z]+$/, (f) => custo(Object.assign({ k: key }, f)), 0, "Carga que dobra", () => ({}), op]); }
  });
  marcas.push(alt(SUJ.concat(Object.values(FEV).map((x) => x[0]))) + " tambem (?:cura|da|devolve|causa|tira|deixa|poe|prepara|guarda|faz nascer|carrega|adianta|lanca|toca)\\b");
  V23.registrar({ fx: fxs, marcas });
  const RECUSA = new RegExp("^(?:uma vez por rodada )?" + alt(SUJ.concat(Object.values(FEV).map((x) => x[0]))) + " tambem ");
  V23.recusa = (n) => RECUSA.test(n);

  /* ---------- carga que dobra e segunda parte da passiva ("E também:") ---------- */
  const RC = /(?:^|\s)Carga:\s*a cada (\d+) ([^.;]+?) guardad[oa]s?,\s*[oa] pr[oó]xim[oa] dobra os dados,\s*at[eé] (\d+) vez(?:es)?\s*;\s*usar [^.]*?zera a conta\s*\.?/i;
  const RP = /(?:^|\s)E tamb[eé]m:\s+/i;
  function instalarLeitor() {
    if (!W.V21 || !V21.__v23) return false;
    if (V21.__apr42) return true;
    V21.__apr42 = 1;
    const old = V21.read;
    V21.read = function (raw, name, h, legacy) {
      let tx;
      try { tx = V21.effective(raw, h); } catch (e) { return old.apply(this, arguments); }
      if (!RC.test(tx) && !RP.test(tx)) return old.apply(this, arguments);
      try { return ler(this, tx.replace(/^[\s\S]*?\bPASSIVA(?: \([^)]*\))?\.\s*/i, ""), String(name || "Passiva").slice(0, 40), legacy, old); } catch (e) { console.warn("aprimora42 leitor", e); return old.apply(this, arguments); }
    };
    return true;
  }
  function ler(ctx, tx, nome, legacy, old) {
    let m, carga = null, mestre = false;
    tx = tx.replace(/(^|\s)Aprova[cç][aã]o do mestre\./gi, () => { mestre = true; return " "; });
    if ((m = tx.match(RC))) {
      const id = Object.keys(X).find((k) => X[k].cg && N(X[k].cg.nm) === N(m[2]));
      if (id) { carga = { k: "ok_" + id + "_" + X[id].cg.rk, v: 0, n: Math.max(2, Math.min(9, +m[1])), x: Math.max(1, Math.min(4, +m[3])) }; tx = tx.replace(RC, " "); }
    }
    const out = { l: [], nao: [], v23: 1, partes: 0 };
    tx.split(RP).map((t) => t.trim()).filter((t) => /[a-z]/i.test(t)).forEach((t, i) => {
      const r = old.call(ctx, "PASSIVA. " + t, nome, 0, legacy), n = out.l.length;
      out.partes++;
      (r.l || []).forEach((p, j) => {
        if (i) { p.src = (p.src || nome) + "~" + (i + 1); if (p.v23 && p.v23.key) p.v23.key += "~" + (i + 1); }
        if (n) p.nome = nome + " (" + (n + j + 1) + ")";
        out.l.push(p);
      });
      out.nao.push(...(r.nao || []));
      if (r.certo) out.certo = 1;
    });
    if (carga) out.l.push({ nome: nome + (out.l.length ? " (" + (out.l.length + 1) + ")" : ""), src: nome + "#carga42", auto: 1, v2: 1, on: true, ev: "sempre", v23: { key: nome + "#carga42", conds: [], fx: [carga] } });
    if (mestre) out.l.forEach((p) => p.v23 && (p.v23.mestre = true));
    if (!out.l.length && !out.nao.length) out.nao.push("Descreva a mecânica");
    return out;
  }

  /* ==================== ideias prontas ==================== */
  // peças de uma ideia para este personagem (null = alguma não existe na versão dele)
  function pecasIdeia(id, L, frag) {
    const out = { apr: [], mel: {}, carga: null };
    for (const x of L) {
      if (x.T) {
        const [pt, g, q, u, e] = x.T;
        if (!vale(id, pt, frag)) return null;
        const f = { k: "ot_" + id + "_" + pt, g, n: quanto(g, u, id, frag) };
        if (!B[g]) f.q = ponto(id, pt).na && q === "alvo" ? "prox" : q;
        if (e) f.e = e;
        out.apr.push(f);
      } else if (x.F) {
        const [rk, ev, u] = x.F, so = recSo(id, rk), ga = ganhoDe(id, rk);
        if (so && (so === "f") !== !!frag) return null;
        out.apr.push({ k: "of_" + id + "_" + rk, ev, n: Math.min(ga.mx || 99, u * ga.v) });
      } else if (x.D) {
        const [pt, n] = x.D;
        if (!vale(id, pt, frag) || !temDob(id, pt, frag)) return null;
        const d = ponto(id, pt).dob, L2 = opsDob(id, pt, frag), i = d.junta && frag && d.opf ? d.op.findIndex(([q]) => q === n) : -1;
        out.apr.push({ k: "od_" + id + "_" + pt, n: i >= 0 ? L2[i][0] : n });
      } else if (x.mel) {
        for (const k of Object.keys(x.mel)) { const m = O.C[id].m.find((y) => y[0] === k); if (!m || !O.vale(m[5], frag)) return null; out.mel["om_" + id + "_" + k] = x.mel[k] > 1 ? x.mel[k] : m[3] || 1; }
      } else if (x.carga) out.carga = Object.assign({ k: "ok_" + id + "_" + X[id].cg.rk }, x.carga);
    }
    return out;
  }
  // a frase da passiva do livro em pedaços: [texto] ou [texto, momento]
  const pedacos = (id, frag) => String((frag && X[id].ff) || X[id].fr).split(/(\{[a-z]+\|[^}]*\})/).filter(Boolean).map((s) => { const m = s.match(/^\{([a-z]+)\|([^}]*)\}$/); return m ? [m[2], m[1]] : [s]; });

  W.APR42 = { X, G, B, Q, BUFF, DEBUFF, NV, FEV, RECS, DUR, RUIM, AREA, NAHORA, nvMax, quemTx, ponto, evDe, soDe, rodada1, pesoPt, vale, suj, alvos, nomes, faz, temDob, opsDob, custoDob, quanto, poder, custo, peso, recG, ganhoDe, ganhoTx, recSo, efeito, frase, cargaTx, partes, pecasIdeia, pedacos };
  if (!instalarLeitor()) { let n = 0; const t = setInterval(() => { if (instalarLeitor() || ++n > 600) clearInterval(t); }, 100); }
})();
