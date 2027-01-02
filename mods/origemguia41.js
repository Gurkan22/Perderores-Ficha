/* Perdedores V41 · criação: a passiva criada conversa com a passiva de origem.
   Entra no passo a passo que já existe, sem tirar nada:
   Ideia      três ideias prontas da origem do personagem
   Ativação   aba "Da sua origem" nos gatilhos e nas condições
   Custo      pagar com o recurso da origem ou juntar acúmulos com ela
   Efeito     cartão "Passiva de origem": aprimorar (aprimoraguia42.js), gerar e crescer com o recurso
   Revisão    lista do que muda na passiva de origem
   As frases saem do catálogo (origemcat41.js), que é o mesmo que a mesa lê. */
(function () {
  "use strict";
  const W = window, D = document;
  if (W.__origemguia41 || !W.ORI41 || !W.V23) return;
  const { C, OP, TIPOS, frase, escTxt, escMax, custoTxt, custoPeso, recTxt, partes, vale, idDe, chaveOri } = W.ORI41;
  const GRUPO = "Da sua origem";
  const n0 = (x) => { const n = Number(String(x ?? "").replace(",", ".")); return Number.isFinite(n) ? n : 0; };
  const h = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const minus = (s) => String(s || "").charAt(0).toLowerCase() + String(s || "").slice(1);
  const maius = (s) => String(s || "").charAt(0).toUpperCase() + String(s || "").slice(1);
  const st = (W.__o41 = W.__o41 || { de: null, sub: "mel" });
  let FXM = null;
  const FXK = () => { if (!FXM) { FXM = {}; V23.FX.forEach((f) => { FXM[f[0]] = f; }); } return FXM; };

  // origens do personagem: a principal usa a passiva inteira, a secundária usa a fragmentada
  function oris() {
    const L = [];
    try { const a = livroOrigem(); if (a && C[a.id]) L.push({ id: a.id, frag: 0 }); } catch (e) {}
    try { const b = livroOrigem2(); if (b && C[b.id] && !L.some((x) => x.id === b.id)) L.push({ id: b.id, frag: 1 }); } catch (e) {}
    return L;
  }
  const base = (k) => (OP[k] ? OP[k] : OP[String(k).split(":")[0]]);
  // a peça serve para este personagem?
  function cabe(k) {
    if (!chaveOri(k)) return true;
    const id = idDe(k), o = oris().find((x) => x.id === id);
    if (!o || !vale(base(k), o.frag)) return false;
    const p = partes(k), t = p && tetoNat(o, p.rk);
    return !(t && p.n > t); // "com 6 ou mais Pulsos" não existe para quem só chega a 4
  }
  const maxT = (x, n) => `O máximo ${x.m || n === 1 ? "é" : "são"} ${n} ${recTxt(x, n)}`;
  const momento = () => { try { return n0(String(calc("VEL")).replace("+", "")); } catch (e) { return 0; } };
  // até onde o recurso chega: marca some quando estoura, Pulso para em 10… (0 = não tem limite)
  function tetoNat(o, rk, r) {
    const x = C[o.id].res[rk];
    if (!x || !x.tp) return 0;
    let t = x.tp === "VEL" ? momento() : x.tp[o.frag ? 1 : 0] || 0;
    if (r && t) {
      const M = ori(r).mel, g = OP[r.gat];
      if ("om_mutante_teto" in M && o.id === "mutante") t = 8;
      if ("om_supersoldado_teto" in M && o.id === "supersoldado") t = 4;
      if (g && g.z === rk && idDe(r.gat) === o.id && (x.alvo || o.id === "devoto")) t += 1; // na hora que completa, conta a última também
    }
    return t;
  }
  V23.cabe = (k) => !/^o[tfdk]_/.test(String(k)) && cabe(k); // as peças de aprimorar só entram pelo cartão da origem
  const rAtual = () => { try { return S.edit && S.edit.tipo === "Passiva" ? pasDe(S.edit) : null; } catch (e) { return null; } };
  W.ORI41.fragK = (id) => { const o = oris().find((x) => x.id === id); return o ? o.frag : 0; };
  W.ORI41.tetoK = (k) => { const o = oris().find((x) => x.id === idDe(k)); return o ? tetoNat(o, OP[k].rk, rAtual()) : 0; };
  const A42 = () => W.APR42g || null;
  V23.ganhosOrigem = () => oris().flatMap((o) => C[o.id].g.filter((g) => vale(g[4], o.frag)).map((g) => ["og_" + o.id + "_" + g[0], "1 " + minus(g[1])]));
  const ori = (r) => {
    const o = r.ori && typeof r.ori === "object" ? r.ori : (r.ori = {});
    o.mel = o.mel || {}; o.gan = o.gan || {}; o.esc = Array.isArray(o.esc) ? o.esc : []; o.apr = Array.isArray(o.apr) ? o.apr : [];
    if (!("cus" in o)) o.cus = null;
    if (!("cg" in o)) o.cg = null;
    // o limite do Crescer era do bônus ("até +5") e passou a ser do recurso ("contando até 5")
    o.esc.forEach((e) => { if (n0(e.m) > 0) { e.n = Math.ceil(n0(e.m) / Math.max(1, n0(e.v))) * Math.max(1, n0(e.c)); delete e.m; } });
    return o;
  };
  const gatW = (k) => (GATILHOS.find((g) => g[0] === k) || [0, "", 0])[2] || 0;
  const usaOri = (r) => { const o = ori(r); return !!(Object.keys(o.mel).length || Object.keys(o.gan).length || o.esc.length || o.apr.length || o.cg || o.cus || chaveOri(r.gat) || [r.cnd, ...(r.cnd23 || [])].some((k) => k && chaveOri(k)) || (r.ac23 && r.ac23.on && chaveOri(r.ac23.ganho))); };

  /* ---------- texto ---------- */
  const fixa = (k) => /_(comeca|teto)$/.test(k); // vale desde o começo da luta
  // bônus parado (soma o tempo todo): não "liga", então não tem quando cobrar sozinho
  const parado = (r) => !!((r.fx || []).length || (r.atr || []).length || r.crit || r.vant || ori(r).esc.some((e) => (TIPOS[e.t] || [])[3]));
  // "junta e dispara" sai sozinha quando completa, então cobra sozinha
  const modoBtn = (r) => { const c = ori(r).cus; return !!c && r.restr !== "acum" && (c.m === "btn" || (r.gat === "sempre" && parado(r))); };
  // a melhoria vale sempre, ou fica pronta para um uso só?
  function permanente(r, k) {
    if (fixa(k)) return true;
    if (modoBtn(r) || /^(acum|hp|san)$/.test(r.restr)) return false; // pagou ou juntou: fica pronta para a próxima vez
    const ac = r.ac23;
    if (ac && ac.on && n0(ac.pat) > 0 && !ac.dobra) return true;
    if (r.gat === "sempre") return true;
    return chaveOri(r.gat) && idDe(r.gat) === idDe(k);
  }
  const ordem = (k) => V23.FX.findIndex((f) => f[0] === k);
  function frases(r) {
    return grupos(r).flatMap((g) => g[1]);
  }
  // as frases por tipo, na ordem em que vão para a ficha
  function grupos(r) {
    const o = ori(r), A = A42();
    return [
      ["Soma", A ? A.frases(r) : []],
      ["Melhora", Object.keys(o.mel).filter((k) => FXK()[k]).sort((a, b) => ordem(a) - ordem(b)).map((k) => (permanente(r, k) ? "" : "na próxima vez ") + V23.fxTxt(k, o.mel[k]))],
      ["Gera", Object.keys(o.gan).filter((k) => FXK()[k] && n0(o.gan[k]) > 0).map((k) => V23.fxTxt(k, o.gan[k]))],
      ["Cresce", o.esc.filter((e) => FXK()[e.k] && n0(e.v) > 0 && escMax(e) > 0).map((e) => V23.fxTxt(e.k, e.v, e))],
    ];
  }
  const nivelP = (a) => (W.__passiva38api ? W.__passiva38api.nivelP(a) : 0);
  function custoQtd(a, c) { return Math.max(1, Math.ceil(n0(c.n) / (1 + 0.2 * nivelP(a)))); }
  const custoOk = (c) => !!(c && C[c.id] && C[c.id].res[c.rk]);
  function custoFrase(a, r) { const c = ori(r).cus; return custoOk(c) ? custoTxt(c.id, c.rk, custoQtd(a, c), modoBtn(r) ? 1 : 0) : ""; }
  const comFrases = (r, F, fn) => { // empresta as frases ao "efeito próprio" só enquanto o texto ou a conta é feita
    const bak = r.livre;
    if (F.length) r.livre = [String(bak || "").trim().replace(/[.;\s]+$/, ""), ...F].filter(Boolean).join("; ");
    try { return fn(); } finally { r.livre = bak; }
  };

  /* ---------- lista de gatilhos e condições do personagem atual ---------- */
  function sincroniza(r) {
    const L = oris(), G = (W.__V23T || {}).GAT_GRUPOS;
    if (G) {
      let g = G.find((x) => x[0] === GRUPO);
      const ks = L.flatMap((o) => C[o.id].g.filter((x) => vale(x[4], o.frag)).map((x) => "og_" + o.id + "_" + x[0]));
      if (r && chaveOri(r.gat) && !ks.includes(r.gat)) ks.push(r.gat);
      if (!g && ks.length) G.unshift((g = [GRUPO, []]));
      if (g) { g[1] = ks; if (!ks.length) G.splice(G.indexOf(g), 1); }
    }
    const CN = (W.V20 && V20.conditions) || [], usadas = r ? [r.cnd, ...(r.cnd23 || [])] : [];
    CN.forEach((c) => { if (chaveOri(c[0])) c[3] = cabe(c[0]) || usadas.includes(c[0]) ? GRUPO : "—"; });
    if (Array.isArray(W.__V23CG) && !W.__V23CG.includes(GRUPO)) W.__V23CG.push(GRUPO);
  }
  // tira das listas de escolha as peças das outras origens
  function limpaListas(t, r) {
    const some = new Set(), fica = new Set([r.gat, r.cnd, ...(r.cnd23 || []), r.ac23 && r.ac23.ganho].filter(Boolean));
    V23.GAT.concat(V23.CND).forEach((g) => { if (chaveOri(g[0]) && !cabe(g[0]) && !fica.has(g[0])) { some.add(h(g[0])); some.add(h(g[1])); } });
    return t.replace(/<option value="([^"]*)"[^>]*>[^<]*<\/option>/g, (m, v) => (some.has(v) ? "" : m));
  }

  /* ---------- peças da tela ---------- */
  const custoPeca = (k, v, f) => V23.custoFx([Object.assign({ k, v }, f || {})]);
  const esp = (n) => (n ? `<em class="o41-esp">usa ${n} de poder</em>` : "");
  const passo = (ref) => (ref >= 10 ? 5 : ref >= 5 ? 2 : 1);
  const num2 = (at, v, min, max, pre) => `<span class="o41-st"><button type="button" data-o41="${at}|-" ${v <= min ? "disabled" : ""} aria-label="diminuir">−</button><b>${pre || ""}${v}</b><button type="button" data-o41="${at}|+" ${v >= max ? "disabled" : ""} aria-label="aumentar">+</button></span>`;
  const rotO = (o) => C[o.id].n + (o.frag ? " · fragmentada" : "");
  function origemAtual(r) {
    const L = oris(), o = ori(r);
    if (!L.length) return null;
    const ks = Object.keys(o.mel).concat(Object.keys(o.gan), o.esc.map((e) => e.k));
    return L.find((x) => x.id === st.de) || L.find((x) => ks.some((k) => idDe(k) === x.id)) || L[0];
  }
  const troca = (o) => { const L = oris(); return L.length < 2 ? "" : `<div class="p40-tabs o41-ori">${L.map((x) => `<button type="button" class="p40-tab ${x.id === o.id ? "on" : ""}" data-o41="de|${x.id}">${h(C[x.id].n)}${x.frag ? " <small>fragmentada</small>" : ""}</button>`).join("")}</div>`; };

  function cartoesMelhorar(r, o, so) { // so = lista de melhorias (sem ela, todas)
    const M = ori(r).mel, livre = r.gat === "sempre" || r.gat === "inicio";
    return C[o.id].m.filter((m) => vale(m[5], o.frag) && (!so || so.includes(m[0]))).map((m) => {
      const k = "om_" + o.id + "_" + m[0], op = m[5] || {}, tem = /\{v\}/.test(m[1]), on = k in M, ref = m[3] || 1, v = on ? n0(M[k]) || ref : ref, mx = op.mx || ref * 4;
      const trava = fixa(k) && !livre && !on;
      const txt = h(maius(frase(m[1], v))).replace(/(\+?\d+)/, "<b>$1</b>");
      return `<div class="o41-c ${on ? "on" : ""} ${trava ? "trava" : ""}"><button type="button" class="o41-t" data-o41="mel|${k}" aria-pressed="${on}" ${trava ? "disabled" : ""}><strong>${h(m[4])}</strong><span>${txt}</span>${op.x ? `<small>${h(op.x)}</small>` : ""}${trava ? "<small>Só com a ativação “Sempre ativa” ou “No início do combate”.</small>" : ""}</button><div class="o41-p">${on && tem && mx > 1 ? num2("melv|" + k, v, 1, mx) : "<i></i>"}${esp(custoPeca(k, v))}</div></div>`;
    }).join("");
  }
  function cartoesGerar(r, o) {
    const G = ori(r).gan;
    return Object.entries(C[o.id].res).filter(([, x]) => x.ga && vale(x, o.frag)).map(([rk, x]) => {
      const k = "or_" + o.id + "_" + rk, on = k in G, v = on ? n0(G[k]) || x.ga.v : x.ga.v, mx = x.ga.mx || 5;
      return `<div class="o41-c ${on ? "on" : ""}"><button type="button" class="o41-t" data-o41="gan|${k}" aria-pressed="${on}"><strong>${h(maius(frase(x.ga.fr, v)))}</strong><span>${r.gat === "sempre" ? "No começo de cada turno seu" : "Toda vez que a passiva liga"}</span></button><div class="o41-p">${on && mx > 1 ? num2("ganv|" + k, v, 1, mx) : "<i></i>"}${esp(custoPeca(k, v))}</div></div>`;
    }).join("");
  }
  // deixa a escala dentro do que o recurso alcança. n = 0 conta tudo; acerto e esquiva param em +4 (regra dos acúmulos)
  const tetoDe = (r, k) => { const o = oris().find((x) => x.id === idDe(k)); return o ? tetoNat(o, OP[k].rk, r) : 0; };
  function acertaEsc(r, e) {
    const t = tetoDe(r, e.k), mx = /^(acerto|esquiva)$/.test(e.t) ? 4 : 0, lim = (v, a, b) => Math.max(a, Math.min(b, Math.round(v)));
    e.v = lim(n0(e.v), 1, mx || 10); e.c = lim(n0(e.c), 1, t ? Math.min(20, t) : 20);
    let n = n0(e.n) ? lim(n0(e.n) / e.c, 1, 60) * e.c : 0;
    if (!t && !n) n = 5 * e.c;
    if (mx && e.v * Math.floor((n || t) / e.c) > mx) n = Math.max(1, Math.floor(mx / e.v)) * e.c;
    e.n = t && n >= Math.floor(t / e.c) * e.c && !(mx && e.v * Math.floor(t / e.c) > mx) ? 0 : n;
    return e;
  }
  function linhasCrescer(r, o) {
    const E = ori(r).esc, L = Object.entries(C[o.id].res).filter(([, x]) => x.es && vale(x, o.frag));
    if (!L.length) return "";
    const lin = E.map((e, i) => {
      if (idDe(e.k) !== o.id) return "";
      acertaEsc(r, e);
      const x = C[o.id].res[OP[e.k].rk], tn = tetoNat(o, OP[e.k].rk, r), al = escMax(e), n = e.n || Math.floor(tn / e.c) * e.c, parou = /^(acerto|esquiva)$/.test(e.t) && al + n0(e.v) > 4;
      const nota = ["No máximo, " + (TIPOS[e.t] || TIPOS.dano)[0].replace("{v}", al) + ".", parou && "Acerto e esquiva param em +4.", !e.n && tn && maxT(x, tn) + ".", x.nt, x.tp === "VEL" && !momento() && "O personagem ainda está sem momento, que vem da Velocidade."].filter(Boolean).join(" ");
      return `<div class="o41-e"><p><b>${h(maius(escTxt(x, e)))}</b> ${esp(custoPeca(e.k, e.v, e))}${nota ? `<small>${h(nota)}</small>` : ""}</p><div class="o41-eg">
 <label>O que cresce<select data-o41s="esct|${i}">${Object.entries(TIPOS).map(([t, d]) => `<option value="${t}" ${t === e.t ? "selected" : ""}>${d[1]}</option>`).join("")}</select></label>
 <div><small>Quanto</small>${num2("escv|" + i, e.v, 1, /^(acerto|esquiva)$/.test(e.t) ? 4 : 10)}</div><div><small>A cada</small>${num2("escc|" + i, e.c, 1, tn ? Math.min(20, tn) : 20)}</div><div><small>Conta até</small>${num2("escn|" + i, n, e.c, parou || (tn && !e.n) ? n : tn || 60 * e.c)}</div>
 <button type="button" class="lnk o41-x" data-o41="escx|${i}">Tirar</button></div></div>`;
    }).join("");
    const mais = E.length < 2 ? L.map(([rk, x]) => `<button type="button" class="chip" data-o41="esca|oe_${o.id}_${rk}">+ crescer com ${h(x.m ? x.s : x.pl)}</button>`).join("") : "";
    return lin + (mais ? `<div class="chips">${mais}</div>` : "");
  }
  function blocoEfeito(r) {
    const o = origemAtual(r), abre = S.pwAb === "ori" ? "open" : "", A = A42();
    if (!o) return `<details class="pw-blk o41" ${abre} data-pwab="ori"><summary>Passiva de origem <small>aprimorar a sua</small></summary><p class="muted small">Escolha a origem do personagem primeiro. Aqui aparecem as formas de aprimorar a passiva dela.</p></details>`;
    const c = C[o.id], R = Object.values(c.res), O = ori(r);
    const abas = [["mel", "Aprimorar"], R.some((x) => x.ga && vale(x, o.frag)) && ["gan", "Gerar"], R.some((x) => x.es && vale(x, o.frag)) && ["esc", "Crescer com ela"]].filter(Boolean);
    const sub = abas.some((x) => x[0] === st.sub) ? st.sub : "mel";
    const marca = { mel: Object.keys(O.mel).some((k) => idDe(k) === o.id) || (!!A && A.usa(r, o.id)), gan: Object.keys(O.gan).some((k) => idDe(k) === o.id), esc: O.esc.some((e) => idDe(e.k) === o.id) };
    const dica = { mel: A ? "" : "Toque no que você quer melhorar. Dá para somar mais de um.", gan: "A passiva passa a dar o recurso da origem.", esc: "O bônus acompanha o que a origem já junta. O limite conta quantos entram, e não o tamanho do bônus." }[sub];
    const uso = Object.keys(O.mel).some((k) => !permanente(r, k)) ? `<p class="o41-n">Com a ativação “${h((GATILHOS.find((g) => g[0] === r.gat) || [0, ""])[1])}”, a melhoria fica pronta e vale para a próxima vez que a origem agir.</p>` : "";
    return `<details class="pw-blk o41" ${abre} data-pwab="ori"><summary>Passiva de origem <small>aprimorar a ${h(c.p)}</small></summary>
 ${troca(o)}<div class="o41-cab"><b>${h(c.p)}</b> <small>${h(rotO(o))}</small>${sub === "mel" && A ? "" : `<p>${h(o.frag ? c.f : c.r)}</p>`}${c.fq ? `<p class="o41-fq">Regra 2: ${h(c.fq)}.</p>` : ""}</div>
 <div class="p40-tabs o41-sub">${abas.map(([k, t]) => `<button type="button" class="p40-tab ${k === sub ? "on" : ""} ${marca[k] ? "tem" : ""}" data-o41="sub|${k}">${t}</button>`).join("")}</div>
 ${dica ? `<p class="p40-dica">${dica}</p>` : ""}${sub === "mel" && A ? A.bloco(r, o, uso) : `<div class="o41-l ${sub === "esc" ? "um" : ""}">${sub === "mel" ? cartoesMelhorar(r, o) : sub === "gan" ? cartoesGerar(r, o) : linhasCrescer(r, o)}</div>${sub === "mel" ? uso : ""}`}</details>`;
  }
  const cusMax = (c) => { const o = oris().find((x) => x.id === c.id), x = C[c.id].res[c.rk]; return Math.min(x.m ? 40 : 20, (o && tetoNat(o, c.rk)) || 99); };
  function blocoCusto(r) {
    const L = oris(), c = ori(r).cus;
    if (!L.length) return "";
    const gasta = L.flatMap((o) => Object.entries(C[o.id].res).filter(([, x]) => x.cu && vale(x, o.frag)).map(([rk, x]) => [o, rk, x]));
    const junta = L.flatMap((o) => C[o.id].g.filter((g) => vale(g[4], o.frag)).map((g) => ["og_" + o.id + "_" + g[0], g[1]]));
    const ac = r.ac23 || {}, btn = modoBtn(r), forca = !!c && r.gat === "sempre" && parado(r);
    const cartas = gasta.map(([o, rk, x]) => {
      const on = !!c && c.id === o.id && c.rk === rk, n = on ? c.n : x.cu[0];
      return `<button type="button" class="pw-card ${on ? "on" : ""}" data-o41="cus|${o.id}|${rk}"><b>${h(maius(x.m || x.bin ? x.s : x.pl))}</b><small>${h(custoTxt(o.id, rk, n, on && btn ? 1 : 0))}</small><em>+${custoPeso({ id: o.id, rk, n })} de espaço</em></button>`;
    }).join("");
    const x = custoOk(c) ? C[c.id].res[c.rk] : null;
    const aj = x ? `<div class="o41-caj">${x.bin ? "" : `<div><small>Quanto de cada vez</small>${num2("cusv", c.n, 1, cusMax(c))}</div>`}<div class="chips"><button type="button" class="chip ${btn ? "" : "on"}" data-o41="cusm|auto" ${forca ? "disabled" : ""}>Paga sozinha quando liga</button>${r.restr === "acum" ? "" : `<button type="button" class="chip ${btn ? "on" : ""}" data-o41="cusm|btn">Eu escolho a hora, no botão Ativar</button>`}</div></div><p class="p40-dica">${r.restr === "acum" ? "Paga quando junta os acúmulos e dispara." : forca ? "Bônus que fica sempre ligado só cobra quando você aperta Ativar." : x.tp === "VEL" && !momento() ? "O personagem ainda está sem momento, que vem da Velocidade." : "Sem o recurso, a passiva não liga."}</p>` : "";
    return `<div class="pw-blk o41 o41-cus">${gasta.length ? `<p class="pw-gt">Pagar com a origem <small class="muted">opcional</small></p><div class="pw-cards">${cartas}</div>${aj}` : ""}<p class="pw-gt">Juntar acúmulos com a origem <small class="muted">opcional · o bônus fica em Ajustes finos</small></p><div class="chips">${junta.map(([k, l]) => `<button type="button" class="chip ${ac.on && ac.ganho === k ? "on" : ""}" data-o41="acu|${k}">1 ${h(minus(l))}</button>`).join("")}</div></div>`;
  }
  const chaveG = (id, k) => (String(k).startsWith("@") ? "og_" + id + "_" + k.slice(1) : k);
  const chaveC = (id, k) => (String(k).startsWith("@") ? (/:/.test(k) ? "on_" : "oc_") + id + "_" + k.slice(1) : k);
  function ideiaCabe(o, x) {
    const q = x[3], ks = [q.gat && chaveG(o.id, q.gat), q.cnd && chaveC(o.id, q.cnd), ...Object.keys(q.mel || {}).map((k) => "om_" + o.id + "_" + k), ...Object.keys(q.gan || {}).map((k) => "or_" + o.id + "_" + k), ...(q.esc || []).map((e) => "oe_" + o.id + "_" + e[0])].filter(Boolean);
    return ks.every((k) => vale(base(k), o.frag)) && (!q.cus || vale(C[o.id].res[q.cus[0]], o.frag));
  }
  const ideias = () => oris().flatMap((o) => C[o.id].i.map((x, i) => ({ o, x, i })).filter(({ o: p, x }) => ideiaCabe(p, x)));
  function blocoIdeias() {
    const L = ideias(), O = oris(), A = A42(), nv = A ? A.ideias() : "";
    if (!L.length && !nv) return "";
    return `<div class="o41 o41-id"><p class="pw-gt">Ideias para aprimorar a sua passiva de origem <small class="muted">${O.map((o) => h(C[o.id].p)).join(" e ")}</small></p><div class="pm-grid">${nv}${(nv && !st.todas ? [] : L).map(({ o, x, i }) => `<button type="button" class="pm-card" data-o41="ideia|${o.id}|${i}"><b>${h(x[0])}</b><small>${h(x[1])}</small>${O.length > 1 ? `<i class="o41-tag">${h(C[o.id].n)}</i>` : ""}</button>`).join("")}</div>${nv && L.length ? `<button type="button" class="lnk o41-mais" data-o41="todas" aria-expanded="${!!st.todas}">${st.todas ? "Menos ideias" : "Mais ideias"}</button>` : ""}<p class="p40-dica">Tocar numa ideia monta a passiva inteira, e depois é só trocar o que quiser. O nome e a história que você escreveu ficam.</p></div>`;
  }
  function resumoOrigem(a, r) {
    if (!usaOri(r)) return "";
    const o = ori(r), it = [];
    const g = chaveOri(r.gat) && V23.GAT.find((x) => x[0] === r.gat); g && it.push(["Liga", minus(g[1])]);
    [r.cnd, ...(r.cnd23 || [])].filter((k) => k && chaveOri(k)).forEach((k) => { const c = V23.CND.find((x) => x[0] === k); it.push(["Só vale", (c && c[1]) || (V23.condRotulo && V23.condRotulo(k)) || ""]); });
    grupos(r).forEach(([t, L]) => L.forEach((f) => it.push([t, f])));
    if (o.cg && A42()) it.push(["Carga", A42().cargaTx(r).replace(/^Carga: /, "")]);
    if (r.ac23 && r.ac23.on && chaveOri(r.ac23.ganho)) { const x = V23.GAT.find((y) => y[0] === r.ac23.ganho); x && it.push(["Acumula", "1 " + minus(x[1])]); }
    const c = custoFrase(a, r); c && it.push(["Custo", minus(c.replace(/\.$/, ""))]);
    if (!it.length) return "";
    const fq = [...new Set(oris().map((x) => C[x.id].fq).filter(Boolean))];
    return `<div class="o41 o41-rev"><p class="pw-gt">Com a sua passiva de origem <small class="muted">que continua inteira</small></p><ul>${it.map(([t, f]) => `<li><small>${t}</small><span>${h(f)}</span></li>`).join("")}</ul>${fq.length ? `<p class="o41-fq">Continua valendo (regra 2): ${h(fq.join("; "))}.</p>` : ""}</div>`;
  }

  /* ---------- instalação ---------- */
  function instalar() {
    if (W.orbMesa || typeof textoPassiva !== "function" || typeof telaPassiva !== "function" || !W.__v23guia || !W.__passiva38 || !W.V20 || !V20.conditions) return false;
    W.__origemguia41 = 1;
    const nova0 = novaPas;
    novaPas = function () { return Object.assign(nova0.apply(this, arguments), { ori: { mel: {}, gan: {}, esc: [], apr: [], cg: null, cus: null }, cnd23: [], lim23: [], ac23: null }); };

    const tx0 = textoPassiva;
    textoPassiva = function (a) {
      const r = pasDe(a), arg = arguments;
      if (r.regra21) return tx0.apply(this, arg);
      const F = frases(r), c = custoFrase(a, r);
      if (!F.length && !c) return tx0.apply(this, arg);
      let out = comFrases(r, F, () => tx0.apply(this, arg));
      if (c && out) {
        const solta = modoBtn(r) && r.gat === "sempre", fim = (t) => { t = String(t).replace(/\s*$/, "") + " " + c; return solta ? t.replace("Sempre ativa", "Quando quiser") : t; };
        out = fim(out);
        if (r.txt) r.txt = fim(r.txt);
      }
      return out;
    };

    const av0 = avaliarPassiva;
    avaliarPassiva = function (a) {
      let r = null;
      const arg = arguments;
      try { r = pasDe(a); } catch (e) {}
      if (!r || r.regra21) return av0.apply(this, arg);
      const F = frases(r), o = ori(r), res = comFrases(r, F, () => av0.apply(this, arg));
      try {
        if (!res) return res;
        const n = n0(res.nivelPas), L = oris(), ac = r.ac23;
        let mais = 0;
        const volta = custoOk(o.cus) && n0(o.gan["or_" + o.cus.id + "_" + o.cus.rk]) >= (C[o.cus.id].res[o.cus.rk].bin ? 1 : custoQtd(a, o.cus)); // gasta e devolve o mesmo tanto
        if (custoOk(o.cus) && !volta) mais += custoPeso(o.cus);
        volta && res.A.push(["", "A passiva devolve o mesmo que gasta, então o custo não abre espaço."]);
        if (ac && ac.on && chaveOri(ac.ganho)) mais += Math.max(0, gatW(ac.ganho) - gatW(r.gat));
        const apr = A42() ? A42().espaco(r, res, F) : 0; // o momento da origem em que as peças agem abre espaço, como um gatilho
        mais += apr;
        if (mais) { res.limite = Math.max(res.limite, Math.min(6 + n, res.limite + mais)); res.cond += mais; }
        // peças que não são deste personagem
        const usadas = [r.gat, r.cnd, ...(r.cnd23 || []), ...Object.keys(o.mel), ...Object.keys(o.gan), ...o.esc.map((e) => e.k), ...o.apr.map((e) => e.k), o.cg && o.cg.k, o.cus && "on_" + o.cus.id + "_" + o.cus.rk, ac && ac.on && ac.ganho].filter((k) => k && chaveOri(k));
        if (L.length) {
          const fora = [...new Set(usadas.filter((k) => !L.some((x) => x.id === idDe(k))).map((k) => C[idDe(k)] && C[idDe(k)].n))].filter(Boolean);
          fora.length && res.E.push(["", "Esta passiva usa peças de " + fora.join(" e ") + ", e o personagem não tem essa origem."]);
          usadas.some((k) => L.some((x) => x.id === idDe(k)) && !cabe(k)) && res.E.push(["", "Uma das peças só existe na passiva de origem completa. Na fragmentada ela não funciona."]);
        }
        // "começa o combate com…" e "o máximo sobe" valem desde o início: não combinam com gatilho raro
        const cedo = Object.keys(o.mel).filter(fixa);
        cedo.length && r.gat !== "sempre" && r.gat !== "inicio" && res.E.push(["14", "“" + maius(V23.fxTxt(cedo[0], o.mel[cedo[0]])) + "” vale desde o início da luta: deixe a ativação em “Sempre ativa”."]);
        A42() && A42().erros(r, res).forEach((e) => res.E.push(e));
        // só tem peça que vale desde o início: ali o custo e a espera não são cobrados, então não abrem espaço
        const resto = F.length > cedo.length || (r.fx || []).length || (r.atr || []).length || r.rec || r.crit || r.vant || String(r.livre || "").trim() || n0(r.dmgV) || n0(r.curV) || n0(r.escV) || (ac && ac.on);
        if (cedo.length && !resto && (o.cus || r.restr !== "nenhuma")) { res.limite = Math.min(res.limite, 2 + n); res.A.push(["", "O que vale desde o início da luta não cobra o custo. Tire o custo ou junte outro efeito."]); }
        // o momento escolhido leva o recurso embora, e não sobra para pagar
        const gz = chaveOri(r.gat) && OP[r.gat];
        if (gz && gz.z && o.cus && o.cus.id === idDe(r.gat) && o.cus.rk === gz.z && !Object.keys(o.mel).some((k) => idDe(k) === o.cus.id && /_(sobra|guarda)$/.test(k))) { const x = C[o.cus.id].res[gz.z]; res.A.push(["", "Nessa hora " + (x.alvo ? "o alvo" : "você") + " fica sem " + x.pl + ", e não dá para pagar. Troque a ativação ou o custo."]); }
        // recurso que vira ação a mais: uma vez por combate
        Object.keys(o.gan).forEach((k) => { if (OP[k] && OP[k].c1 && !(r.lim23 || []).includes("c1")) res.E.push(["3", "Ganhar " + C[idDe(k)].res[OP[k].rk].s + " vira ação a mais. Marque o limitador “1x por combate”."]); });
        // regra 2: a passiva não tira o preço da origem
        const txt = F.concat(String(r.livre || "")).join(" ").toLowerCase(), tem = (id) => L.some((x) => x.id === id);
        if (tem("magoselvagem") && (/custa \d+ a menos|energia da habilidade usada/.test(txt) || (ac && ac.on && (ac.bon === "custo" || ac.bon2 === "custo"))) && !res.E.some((e) => e[0] === "2")) res.E.push(["2", "O Mago Selvagem paga energia a mais em toda habilidade. A passiva não pode reduzir isso."]);
        const dahEn = r.rec === "ENERRGIA" || /recupera \d+ de energia/.test(txt);
        if (tem("parasita") && o.esc.some((e) => e.k === "oe_parasita_rod" && e.t === "en")) res.E.push(["2", "Na Forma Simbiótica você não recupera energia por passivas. Troque o que cresce com as rodadas."]);
        if (tem("parasita") && dahEn && [r.cnd, ...(r.cnd23 || [])].includes("oc_parasita_simb")) res.A.push(["2", "Na Forma Simbiótica você não recupera energia por passivas: esse ganho não acontece."]);
        if (tem("mordidaradioativa") && (r.vant || (ac && ac.on && (ac.bon === "acerto" || ac.bon2 === "acerto")) || o.esc.some((e) => e.t === "acerto"))) res.A.push(["2", "Bônus de acerto e vantagem não valem durante o combo."]);
        if (res.poder > 0) res.A = res.A.filter(([, t]) => !/ainda não faz nada/.test(t));
        const b = res.poder, E = res.limite;
        res.nivel = res.E.length ? "proibida" : b < 1 ? "vazia" : b <= E - 1 ? "fraca" : b <= E ? "equilibrada" : b <= E + 1 ? "forte" : "acima";
      } catch (e) { console.warn("origem41 balanço", e); }
      return res;
    };

    const tela0 = telaPassiva;
    telaPassiva = function (a) {
      let t, r;
      try { r = pasDe(a); ori(r); sincroniza(r); } catch (e) { console.warn("origem41", e); }
      t = tela0.apply(this, arguments);
      try {
        const wz = Math.max(0, Math.min(PW.length - 1, r.wz || 0)), todo = !!r.wzOff, L = oris();
        t = limpaListas(t, r);
        if (r.regra21) return t;
        if (wz === 0 || todo) t = t.replace('<details class="pas-modelos" id="galeriaPas">', (m) => blocoIdeias() + m);
        if (wz === 1 && !todo) {
          // resumo da passiva de origem no topo da aba, e etiqueta quando há duas origens
          const pt = '<p class="pw-gt">' + GRUPO + "</p>";
          t = t.replace(pt, () => pt + `<div class="o41-res">${L.map((o) => `<p><b>${h(C[o.id].p)}.</b> ${h(o.frag ? C[o.id].f : C[o.id].r)}</p>`).join("")}</div>`);
          if (L.length > 1) t = t.replace(/data-pw="gat\|og_([a-z]+)_[^"]*"><b>/g, (m, id) => m.slice(0, -3) + `<i class="o41-tag">${h((C[id] || {}).n)}</i><b>`);
          // a aba de condições da origem vem primeiro (e some se não houver nenhuma)
          const cg = t.match(new RegExp('<p class="pw-cg">' + GRUPO + '</p><div class="chips">[\\s\\S]*?</div>'));
          if (cg) { t = t.replace(cg[0], ""); if (/data-pcnd="o/.test(cg[0])) t = t.replace('<p class="pw-cg">Você</p>', (m) => cg[0] + m); }
        }
        if (wz === 2 || todo) t = t.replace('<div class="pw-blk v23-lim">', (m) => blocoCusto(r) + m);
        if (wz === 4 && !todo) t = t.replace(/<details class="pw-blk"[^>]*data-pwab="fx">/, (m) => blocoEfeito(r) + m);
        if (todo) t = t.replace(/<details class="pw-blk"[^>]*data-pwab="dmg">/, (m) => blocoEfeito(r) + m);
        if (wz === PW.length - 1 && !todo) t = t.replace(/<div class="prev">[\s\S]*?<\/p><\/div>/, (m) => m + resumoOrigem(a, r));
      } catch (e) { console.warn("origem41 tela", e); }
      return t;
    };

    const toca = () => { try { lerEditor(); lerPassiva(); } catch (e) {} };
    const pronto = (r) => { r.v = 2; S.edit.mudou = S.edit.descMudou = true; S.edit.autoDesc = true; render(); };
    const passoV = (v, d, ref, mx) => { const p = passo(ref); let n = d === "+" ? v + p : v - p; if (d === "+" && v === 1 && p > 1) n = p; return Math.min(mx, Math.max(1, n)); };
    function aplicarIdeia(id, i) {
      const x = C[id] && C[id].i[i]; if (!x) return;
      const p = pasDe(S.edit), wzOff = p.wzOff, q = JSON.parse(JSON.stringify(x[3]));
      delete p.regra21; delete p.txt;
      Object.assign(p, novaPas());
      const o = ori(p);
      q.gat && (p.gat = chaveG(id, q.gat)); q.cnd && (p.cnd = chaveC(id, q.cnd));
      Object.entries(q.mel || {}).forEach(([k, v]) => { o.mel["om_" + id + "_" + k] = v; });
      Object.entries(q.gan || {}).forEach(([k, v]) => { o.gan["or_" + id + "_" + k] = v; });
      (q.esc || []).forEach(([rk, t, v, c, m]) => o.esc.push(acertaEsc(p, { k: "oe_" + id + "_" + rk, t, v, c, n: Math.ceil(m / v) * c })));
      q.cus && (o.cus = { id, rk: q.cus[0], n: q.cus[1], m: q.cus[2] ? "btn" : "auto" });
      ["curV", "escV"].forEach((k) => { q[k] === "hp10" && (q[k] = recurso10("HP")); });
      ["gat", "cnd", "mel", "gan", "esc", "cus"].forEach((k) => delete q[k]);
      Object.assign(p, q, { wzOff });
      (S.edit.nome || "").trim() || (S.edit.nome = x[0]);
      (S.edit.narr || "").trim() || (S.edit.narr = x[2]);
      if (!wzOff) p.wz = PW.length - 1;
      textoPassiva(S.edit);
      pronto(p);
      const e = D.getElementById("editor"); e && !wzOff && e.scrollIntoView({ block: "start" });
    }
    D.addEventListener("click", (ev) => {
      const b = ev.target.closest && ev.target.closest("[data-o41]");
      if (!b || typeof S === "undefined" || !S.edit || S.edit.tipo !== "Passiva") return;
      ev.preventDefault(); ev.stopPropagation();
      if (b.disabled) return;
      toca();
      const r = pasDe(S.edit), o = ori(r), P = b.dataset.o41.split("|"), k = P[1];
      switch (P[0]) {
        case "de": st.de = k; S.pwAb = "ori"; return render();
        case "sub": st.sub = k; S.pwAb = "ori"; return render();
        case "ideia": return aplicarIdeia(k, +P[2]);
        case "todas": st.todas = !st.todas; return render();
        case "mel": if (k in o.mel) delete o.mel[k]; else o.mel[k] = FXK()[k][4] || 1; S.pwAb = "ori"; return pronto(r);
        case "melv": { const f = FXK()[k]; o.mel[k] = passoV(n0(o.mel[k]) || 1, P[2], f[4], (OP[k] && OP[k].mx) || f[4] * 4); return pronto(r); }
        case "gan": if (k in o.gan) delete o.gan[k]; else o.gan[k] = FXK()[k][4] || 1; S.pwAb = "ori"; return pronto(r);
        case "ganv": o.gan[k] = Math.max(1, Math.min(OP[k].mx || 5, n0(o.gan[k]) + (P[2] === "+" ? 1 : -1))); return pronto(r);
        case "esca": {
          const c = C[idDe(k)].res[OP[k].rk].es || 1, n = Math.floor(tetoDe(r, k) / c); // começa num bônus pequeno
          o.esc.push(acertaEsc(r, { k, t: "dano", v: n ? Math.max(1, Math.floor(5 / n)) : 1, c, n: 0 })); S.pwAb = "ori"; return pronto(r);
        }
        case "escx": o.esc.splice(+k, 1); return pronto(r);
        case "escv": case "escc": case "escn": {
          const e = o.esc[+k], d = P[2] === "+" ? 1 : -1;
          if (!e) return;
          const vezes = Math.max(1, Math.round((n0(e.n) || Math.floor(tetoDe(r, e.k) / e.c) * e.c) / e.c)); // quantos degraus contam agora
          if (P[0] === "escn") e.n = Math.max(1, vezes + d) * e.c;
          else if (P[0] === "escc") { e.c = Math.max(1, n0(e.c) + d); if (e.n) e.n = vezes * e.c; }
          else e.v = Math.max(1, n0(e.v) + d);
          acertaEsc(r, e);
          return pronto(r);
        }
        case "cus": o.cus = o.cus && o.cus.id === k && o.cus.rk === P[2] ? null : { id: k, rk: P[2], n: C[k].res[P[2]].cu[0], m: "auto" }; return pronto(r);
        case "cusv": if (o.cus) o.cus.n = Math.max(1, Math.min(cusMax(o.cus), n0(o.cus.n) + (P[1] === "+" ? 1 : -1))); return pronto(r);
        case "cusm": if (o.cus) o.cus.m = k; return pronto(r);
        case "acu": {
          const ac = r.ac23 || (r.ac23 = { on: false, teto: 5, ganho: "gat", valT: "causa", valS: 10, perda: "", local: "self", bon: "dano", bonV: 2, bon2: "", bon2V: 1, pat: 0, dobra: false, gasta: "", gastaV: 2, crit: false, inicio: 0, aliado: false });
          if (ac.on && ac.ganho === k) ac.on = false; else { ac.on = true; ac.ganho = k; r.restr === "acum" && (r.restr = "nenhuma"); if (W.__p40) W.__p40.adv = true; }
          return pronto(r);
        }
      }
    }, true);
    D.addEventListener("change", (ev) => {
      const s = ev.target.closest && ev.target.closest("[data-o41s]");
      if (!s || !S.edit || S.edit.tipo !== "Passiva") return;
      toca();
      const r = pasDe(S.edit), e = ori(r).esc[+s.dataset.o41s.split("|")[1]];
      if (e) { e.t = s.value; acertaEsc(r, e); }
      pronto(r);
    });
    return true;
  }
  W.__origemguia41api = { oris, cabe, frases, ideias, ideiaCabe, usaOri, permanente, ori, tetoNat, acertaEsc, tetoDe, cartoesMelhorar, origemAtual, comFrases, num2, esp, custoPeca, modoBtn, rotO };
  if (!instalar()) { const t = setInterval(() => { if (instalar()) clearInterval(t); }, 200); }
})();
