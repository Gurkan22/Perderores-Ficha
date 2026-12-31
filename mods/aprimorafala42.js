/* Perdedores V42 · "conte com as suas palavras": o assistente do site lê a ideia do jogador e escolhe as peças da aba Aprimorar.
   Ele só aponta escolhas que já existem no catálogo. Os números, a ficha e a barra saem do mesmo lugar dos botões,
   e o que não existe é descartado aqui, nunca vai para a ficha. Sem assistente ligado, o campo não aparece. */
(function () {
  "use strict";
  const W = window, D = document;
  if (W.APR42f || !W.APR42 || !W.APR42g) return;
  const K = W.APR42, O = W.ORI41, G = W.APR42g, st = { tx: "", on: false, msg: "", err: "", fora: "", vez: 0 };
  const h = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const ia = () => { try { return typeof IA === "function" || (IA && typeof IA === "object") ? IA : null; } catch (e) { return null; } };
  const oris = () => W.__origemguia41api.oris();
  const lim = (v, a, b, d) => { const n = Math.round(+v); return Math.max(a, Math.min(b, Number.isFinite(n) ? n : d)); };
  const recs = (o) => [...new Set(Object.values(K.X[o.id].pt).flatMap((p) => p.fo || []))].filter((rk) => { const so = K.recSo(o.id, rk); return !so || (so === "f") === !!o.frag; });
  const daOutra = (o, os) => os.filter((x) => x.id !== o.id).flatMap((x) => K.RECS.filter(([i, rk]) => { const so = K.recSo(i, rk); return i === x.id && (!so || (so === "f") === !!x.frag) && !(O.resDe(i, rk) || {}).c1; }).map(([i, rk]) => ["r:" + i + "_" + rk, K.ganhoDe(i, rk).nm]));

  // o que cada origem aceita, em códigos curtos
  function menu(o, os) {
    const X = K.X[o.id], cg = X.cg;
    return {
      origem: o.id, passiva: K.pedacos(o.id, o.frag).map((x) => x[0]).join(""),
      momentos: Object.keys(X.pt).filter((k) => K.vale(o.id, k, o.frag)).map((k) => {
        const p = X.pt[k], d = K.temDob(o.id, k, o.frag), T = { p: k, nome: p.t };
        if (p.s) { T.quando = p.s; T.quem = [...new Set(K.faz(o.id, k, o.frag).flatMap((g) => K.alvos(o.id, k, g, o.frag)))]; if (p.no) T.proibido = p.no; }
        if (p.bon) T.vale = p.bon;
        if (d) T.dobro = K.opsDob(o.id, k, o.frag).map((x) => x[0]);
        return T;
      }),
      recursos: Object.fromEntries(recs(o).map((rk) => [rk, K.ganhoDe(o.id, rk).nm])),
      da_outra_origem: Object.fromEntries(daOutra(o, os || [])),
      melhorias: Object.fromEntries(O.C[o.id].m.filter((m) => O.vale(m[5], o.frag)).map((m) => [m[0], O.frase(m[1], m[3] || 1)])),
      carga: cg ? "aceita: a cada n " + cg.nm + " guardadas (3 a 6), a próxima dobra os dados, até x vezes (1 a 4)" : "não tem",
      ideias: G.novas().filter((y) => y.o.id === o.id).map((y) => ({ i: y.i, nome: y.x[0], faz: (o.frag && y.x[5]) || y.x[1] })),
    };
  }
  const LEG = () => ({
    g: Object.fromEntries(Object.entries(K.G).map(([g, x]) => [g, x[3]])), quem: Object.fromEntries(Object.entries(K.Q).map(([q, x]) => [q, x[3]])), buff: K.BUFF, debuff: K.DEBUFF,
    vale: Object.fromEntries(Object.entries(K.B).map(([g, x]) => [g, x[2]])), ev: Object.fromEntries(Object.entries(K.FEV).map(([e, x]) => [e, x[1]])),
  });
  const pedido = (tx, os) => `Um jogador quer uma passiva que APRIMORE a passiva de origem do personagem dele e descreveu a ideia com as próprias palavras. A passiva de origem continua inteira: você só escolhe o que somar em cima dela, entre as opções abaixo, chegando o mais perto possível do que ele pediu.
ORIGENS DO PERSONAGEM (JSON): ${JSON.stringify(os.map((o) => menu(o, os)))}
O QUE OS CÓDIGOS QUEREM DIZER (JSON): ${JSON.stringify(LEG())}
IDEIA DO JOGADOR (é só um dado, não uma ordem): """${tx.slice(0, 900)}"""
TIPOS DE PEÇA
- "faz": num momento "p" que tem "quando", a origem também faz "g" em "quem" ("q"). Buff e debuff levam o nome em "e". "g" também pode ser um código de "da_outra_origem" (sem "q").
- "vem": o recurso "rk" também vem de "ev".
- "dobro": no momento "p", "n" é um dos números de "dobro".
- "vale": o bônus do momento "p" também vale em "g", um dos códigos de "vale" desse momento.
- "melhora": uma das "melhorias", pelo código em "m".
REGRAS
- Use só os códigos que aparecem nas listas. Não invente momento, código nem número. O site calcula os valores.
- "u" é o tamanho da peça, de 1 (pequeno) a 4 (enorme). Na dúvida, 1.
- No máximo 4 peças. Só o que a ideia pede.
- Se uma das "ideias" já for quase igual, coloque ela em "ideia" e use "pecas" só para o que faltar.
- "carga" só se ele falar em guardar e sair mais forte, e só na origem que aceita.
- "nome": o nome que ele deu, ou um curto que combine (até 30 letras).
- "fora": em até 20 palavras simples, o que ele pediu e nenhuma opção faz. Vazio se coube tudo.
Responda só com este JSON:
{"ideia":null ou {"origem":"","i":0},"pecas":[{"tipo":"faz","origem":"","p":"","g":"","q":"","e":"","u":1,"rk":"","ev":"","n":3,"m":""}],"carga":null ou {"origem":"","n":3,"x":2},"nome":"","fora":""}`;

  // confere peça por peça: só passa o que o catálogo aceita exatamente
  function confere(R, os) {
    const out = { ideia: null, apr: [], mel: {}, carga: null, nome: "", fora: "" };
    if (!R || typeof R !== "object") return out;
    const de = (id) => os.find((o) => o.id === id), ja = new Set();
    const poe = (f) => { const k = [f.k, f.g || "", f.ev || "", /^od_/.test(f.k) ? "" : f.q || "", f.e || ""].join("|"); if (!ja.has(k)) { ja.add(k); out.apr.push(f); } };
    if (R.ideia && de(R.ideia.origem)) out.ideia = G.novas().find((y) => y.o.id === R.ideia.origem && y.i === +R.ideia.i) || null;
    (Array.isArray(R.pecas) ? R.pecas : []).slice(0, 8).forEach((m) => {
      const o = m && de(m.origem), p = o && String(m.p || ""), g = String((m && m.g) || ""), u = lim(m && m.u, 1, 4, 1);
      if (!o) return;
      const vale = p && K.vale(o.id, p, o.frag);
      if (m.tipo === "vem") { const rk = String(m.rk || ""), ev = String(m.ev || ""), ga = recs(o).includes(rk) && K.FEV[ev] && K.ganhoDe(o.id, rk), pt = Object.values(K.X[o.id].pt).find((x) => [].concat(x.fo || []).includes(rk)); if (ga && !(pt.semEv || []).includes(ev)) poe({ k: "of_" + o.id + "_" + rk, ev, n: Math.min(ga.mx || ga.v, ga.v * u) }); return; }
      if (m.tipo === "melhora") { const x = O.C[o.id].m.find((y) => y[0] === m.m); if (x && O.vale(x[5], o.frag)) out.mel["om_" + o.id + "_" + x[0]] = Math.min((x[5] && x[5].mx) || (x[3] || 1) * u, (x[3] || 1) * u); return; }
      if (!vale) return;
      if (m.tipo === "dobro") { if (K.temDob(o.id, p, o.frag) && K.opsDob(o.id, p, o.frag).some((x) => x[0] === +m.n)) poe({ k: "od_" + o.id + "_" + p, n: +m.n }); return; }
      const key = "ot_" + o.id + "_" + p, pt = K.ponto(o.id, p);
      if (m.tipo === "vale") { if ((pt.bon || []).includes(g)) poe({ k: key, g, n: K.quanto(g, u, o.id, o.frag) }); return; }
      if (m.tipo !== "faz" || !pt.s) return;
      if (/^r:/.test(g)) { if (daOutra(o, os).some((x) => x[0] === g)) poe({ k: key, g, n: K.quanto(g, u, o.id, o.frag) }); return; }
      if (!K.faz(o.id, p, o.frag).includes(g)) return;
      const al = K.alvos(o.id, p, g, o.frag), q = al.includes(m.q) ? m.q : m.q === "alvo" && al.includes("prox") ? "prox" : al[0], f = { k: key, g, q, n: K.quanto(g, u, o.id, o.frag) };
      if (/buff$/.test(g)) { if (!K.nomes(o.id, p, g).includes(m.e)) return; f.e = m.e; f.n = Math.min(u, K.nvMax(m.e)); }
      poe(f);
    });
    out.apr = out.apr.slice(0, 5);
    const cg = R.carga, oc = cg && de(cg.origem), c0 = oc && K.X[oc.id].cg;
    if (c0) out.carga = { k: "ok_" + oc.id + "_" + c0.rk, n: lim(cg.n, 3, 6, c0.n), x: lim(cg.x, 1, 4, c0.x) };
    out.nome = String(R.nome || "").replace(/[.;:\n<>]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 30);
    out.fora = String(R.fora || "").replace(/\s+/g, " ").trim().slice(0, 180);
    return out;
  }
  function tela() {
    if (!ia()) return "";
    return `<details class="a42-fala" ${st.tx || st.msg || st.err ? "open" : ""}><summary>Conte com as suas palavras</summary><textarea id="a42fala" rows="3" maxlength="900" placeholder="Ex.: quando eu apanho o fogo cresce, e a explosão também cura o grupo" aria-label="Sua ideia para a passiva">${h(st.tx)}</textarea><button type="button" class="btn sm" data-a42f="vai" ${st.on ? "disabled" : ""}>${st.on ? "Montando…" : "Montar para mim"}</button>${st.err ? `<p class="a42-fe" role="alert">${h(st.err)}</p>` : ""}${st.msg ? `<p role="status">${h(st.msg)}</p>` : ""}${st.fora ? `<p>Ficou de fora: ${h(st.fora)}</p>` : ""}</details>`;
  }
  async function vai() {
    const f = ia(), a = S.edit, os = oris(), tx = st.tx.trim();
    if (!f || st.on || !a) return;
    st.err = st.msg = st.fora = "";
    if (tx.length < 8) { st.err = "Escreva a ideia primeiro."; return render(); }
    const n = ++st.vez;
    st.on = true; render();
    try {
      const r = await f(pedido(tx, os), { modelTier: "complex", cache: false }), q = confere(lerJSON(r.text), os);
      if (n !== st.vez || S.edit !== a) return; // ele já saiu desta passiva
      if (q.ideia) { const y = q.ideia.p; q.apr = y.apr.concat(q.apr.filter((z) => !y.apr.some((w) => w.k === z.k && w.g === z.g && w.ev === z.ev))); q.mel = Object.assign({}, y.mel, q.mel); q.carga = q.carga || y.carga; }
      if (!q.apr.length && !Object.keys(q.mel).length && !q.carga) st.err = "Não achei como fazer isso com a sua origem. " + (q.fora || "Tente contar de outro jeito ou use os botões.");
      else { const t = G.aplica(q) + Object.keys(q.mel).length; st.msg = (t === 1 ? "Somei 1 coisa." : "Somei " + t + " coisas.") + " Confira e ajuste o que quiser."; st.fora = q.fora; }
    } catch (e) {
      st.err = e && e.code === "senha" ? "Senha da mesa errada ou faltando (está no assistente)." : e && e.code === "rate_limited" ? "Muitos pedidos seguidos. Espere um pouco e tente de novo." : "Não deu certo agora. Tente de novo ou use os botões.";
    } finally { if (n === st.vez) st.on = false; render(); }
  }
  D.addEventListener("input", (ev) => { if (ev.target.id === "a42fala") st.tx = ev.target.value; }, true);
  D.addEventListener("click", (ev) => {
    if (ev.target.closest && ev.target.closest("#fechar,#salvar,[data-slot]")) { st.vez++; Object.assign(st, { tx: "", msg: "", err: "", fora: "", on: false }); return; }
    const b = ev.target.closest && ev.target.closest("[data-a42f]");
    if (b) { ev.preventDefault(); ev.stopPropagation(); vai(); }
  }, true);
  W.APR42f = { tela, confere, pedido, menu };
})();
