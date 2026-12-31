/* Perdedores V42 · mesa: o que a passiva criada soma por cima da passiva de origem.
   O efeito do livro acontece igual. Aqui só se ouve o que a origem acabou de fazer (OUVE, em origemmesa41.js) e se acrescenta:
     também faz      no mesmo momento, mais um efeito
     também vem de   outro jeito de ganhar o recurso, sem tirar o do livro
     em dobro        a cada N, o efeito da origem conta duas vezes
     carga           Poções guardadas dobram os dados da próxima
   Uma peça nunca se liga sozinha pelo que ela mesma causou (CADEIA). */
(function () {
  "use strict";
  const W = window, D = document;
  if (W.__aprimoramesa42 || !W.APR42 || !W.V23) return;
  const K = W.APR42;

  // onde o motor avisa que um bônus da origem entrou: momentos próprios e efeitos que podem sair em dobro
  const MEV = {}, DOB = {};
  Object.entries(K.X).forEach(([id, o]) => Object.entries(o.pt).forEach(([pt, p]) => {
    const m = String(p.ev || "").match(/^m:(.+)$/);
    if (m) (MEV[id] = MEV[id] || {})[m[1]] = pt;
    if (p.dob) [].concat(p.dob.mk).forEach((k) => { (DOB[id] = DOB[id] || {})[k] = pt; });
  }));

  function instalar() {
    if (!W.orbMesa || !W.__origem41mesa || typeof mecExec !== "function") return false;
    W.__aprimoramesa42 = 1;
    const V = W.__origem41mesa, { mel, ativas, pecas, qtd, gera, m41, OUVE } = V;
    const { depois, momento, acao, como, cura, fere, fereSp, daEsc, daEn, daSp, grupo, perto, vivo, novo, limpo, gastou, jaFoi, umaVez, laminaDepois, agora } = V.ferr;
    const rod = () => (typeof M !== "undefined" && M.rodada) || 0;
    const min1 = (t) => t.charAt(0).toLowerCase() + t.slice(1), nmDob = (p) => (p.dob && p.dob.nm) || min1(p.t) + " em dobro"; // "a Combustão em dobro"
    const rotP = (a, p) => "Passiva " + limpo(p.nome) + " (" + a.nome + ")";
    const inimigo = (a, t) => (t && t.lado !== a.lado ? t : null);
    let CADEIA = null; // peças que já agiram neste encadeamento
    const naCadeia = (k, fn) => { const ant = CADEIA; CADEIA = new Set(ant || []); CADEIA.add(k); try { return fn(); } finally { CADEIA = ant; } };
    OUVE.herda = (fn) => { const c = CADEIA; return () => { const ant = CADEIA; CADEIA = c; try { return fn(); } finally { CADEIA = ant; } }; };

    /* ==================== contas ==================== */
    const AT_N = { INT: "int", ESP: "espirito", PDR: "poder", DES: "dest", FOR: "forc", CON: "bloq", PER: "percep" };
    function rola(a, x, P, id) {
      return String(x).split("+").reduce((s, t) => {
        let m;
        if ((m = t.match(/^(P?)(\d*)d(\d+)$/))) { const n = (num(m[2]) || 1) * (m[1] ? num(P) : 1); return s + (n > 0 ? rolar(n + "d" + m[3]).t : 0); }
        if ((m = t.match(/^(?:(\d+)x)?P$/))) return s + (num(m[1]) || 1) * num(P);
        if ((m = t.match(/^(?:(\d+)x)?([A-Z]+)$/))) return s + (num(m[1]) || 1) * (m[2] === "NIV" ? nvO(a, id) : aN(a, AT_N[m[2]]));
        return s + num(t);
      }, 0);
    }

    /* ==================== quem recebe e o que recebe ==================== */
    const pior = (L, r) => L.filter((c) => c[r] && c[r].m && vivo(c)).sort((x, y) => x[r].v / x[r].m - y[r].v / y[r].m)[0] || null;
    function destinos(a, id, p, f, alvo, para, soInimigo) {
      const ini = inimigo(a, alvo), veta = (g) => (p.no || []).some((x) => x === g + ".voce" || (x === g + ".voce:p" && oP(a, id))); // o preço da origem não deixa voltar para você
      switch (f.q) {
        case "alvo": return [ini ? (vivo(ini) ? ini : null) : soInimigo ? null : perto(a)];
        case "prox": return [ini && vivo(ini) ? ini : perto(a)];
        case "outro": return [perto(a, ini ? [ini] : [])];
        case "inim": return inis(a).filter((c) => !c.inv);
        case "voce": return [a];
        case "grupo": return grupo(a).filter((c) => c.id !== a.id || !veta(f.g));
        case "ferido": return [pior(grupo(a).filter((c) => c.id !== a.id || (f.g !== "en" && !veta(f.g))), f.g === "en" ? "en" : f.g === "sp" ? "sp" : "hp")];
        default: { const c = para || (alvo && !ini ? alvo : null); return [c && c.lado === a.lado ? c : f.q === "recebe" ? a : null]; }
      }
    }
    function golpe(t, v, key, nm) { // a mesma peça não acumula antes de o reforço ser usado
      if (!(num(t.carga23) > 0)) delete t.apr42;
      const g = t.apr42 || (t.apr42 = {});
      if (g[key]) return;
      g[key] = 1;
      t.carga23 = num(t.carga23) + v;
      log(nm + ": " + t.nome + " ganha +" + v + " no próximo ataque.");
    }
    function tira(t, n, nm) {
      const L = [];
      for (let i = t.ef.length - 1; i >= 0 && L.length < n; i--) { const e = t.ef[i]; if (e.g === "d" && !e.inf) { L.push(e.nome); t.ef.splice(i, 1); } }
      L.length && log(nm + ": " + t.nome + " perde " + L.join(", ") + ".");
    }
    function entrega(a, p, f, t, nm) {
      const n = num(f.n);
      t = t && novo(t);
      if (!t || !vivo(t)) return;
      switch (f.g) {
        case "dano": return fere(a, t, n, p.el || null, nm);
        case "mental": return fereSp(a, t, n, nm);
        case "cura": return cura(a, t, n, nm);
        case "esc": return daEsc(a, t, n, nm);
        case "en": return daEn(t, n, nm);
        case "sp": return daSp(t, n, nm);
        case "golpe": return golpe(t, n, a.id + f.k + f.q, nm);
        case "tira": return tira(t, n, nm);
        case "buff": case "debuff": { const e = f.e + " " + K.NV[Math.min(3, Math.max(1, n))]; log(nm + ": " + e + " em " + t.nome + "."); return como(a, () => addEfeito(t, e, f.g === "buff" ? "b" : "d", K.NAHORA.test(f.e) ? 1 : K.DUR, 0)); }
      }
    }
    // Lâmina Aérea fora do desvio: a mesma do livro, com os talentos dela
    function lamina(a, t, nm) {
      const id = "magodatormenta", x = m41(a), turb = tT(a, /^lamina turbulenta/) ? 5 : 0;
      if (!t) return;
      if (x.lamR !== rod()) { x.lamR = rod(); x.lamN = 0; }
      log(nm + ": mais uma Lâmina Aérea.");
      const mais = mel(a, id, "dano", t) + (x.lamN ? 0 : mel(a, id, "primeira", t));
      fere(a, t, 5 + turb + mais, "Vento", "Lâmina Aérea (" + a.nome + ")");
      if (oP(a, id)) daEn(a, rolar("1d4").t, "Dança do Vendaval");
      const c = ctK(a, /^corrente aerea/); c && mudaCt(a, c, 1, true);
      if (tT(a, /^redemoinho perfeito/)) a.en.v = ganhaEn(a, rolar("1d6").t);
      laminaDepois({ mago: a, dono: a, mais: 0, v: 5 }, novo(t));
    }
    function ganho(a, id, rk, n, alvo, nm) {
      const ini = inimigo(a, alvo), t = ini && vivo(ini) ? ini : perto(a);
      if (!oT(a, id)) return;
      if (id === "magodatormenta" && rk === "lam") return lamina(a, t, nm);
      if (id === "magobardo" && rk === "toca") { log(nm + ": a melodia toca de novo."); return void melodia(a, { alvos: t ? [{ id: t.id }] : [] }); }
      gera(a, id, rk, n, t, nm);
    }

    /* ==================== também faz ==================== */
    function tambem(a, id, pt, alvo, para, soInimigo) {
      const key = "ot_" + id + "_" + pt, p = K.ponto(id, pt);
      if (!p || !pecas(a).has(key) || (CADEIA && CADEIA.has(a.id + key))) return;
      depois(() => {
        const x = novo(a), t = alvo ? novo(alvo) : null, r1 = K.rodada1(id, pt);
        if (!x || !vivo(x) || (r1 && jaFoi(x, key))) return;
        naCadeia(a.id + key, () => momento(() => {
          const L = ativas(x, key, t).filter((y) => y.f.g && !K.B[y.f.g]);
          if (!L.length) return;
          gastou(x, L, t);
          r1 && umaVez(x, key);
          L.forEach(({ p: pas, f }) => {
            const nm = rotP(x, pas), r = K.recG(f.g);
            if (r) return ganho(novo(x), r.id, r.rk, num(f.n) || 1, t, nm);
            destinos(novo(x), id, p, f, t && novo(t), para && novo(para), soInimigo).forEach((c) => entrega(novo(x), p, f, c, nm));
          });
        }));
      });
    }

    /* ==================== em dobro ==================== */
    const ULT = new Map(); // última vez que cada dobro contou
    const marca = (a) => { const g = agora(); return g.atq && g.atq.inv && g.atq.a !== a.id ? g.atq : g.mom; }; // cada invocação conta o próprio ataque
    const CLS = ["duel", "curand", "estrateg", "defens", "vanguard"];
    function contaDob(a, id, k) { // a conta do livro para este personagem
      const d = K.ponto(id, DOB[id][k]).dob, frag = oF(a, id) ? 1 : 0;
      if (d.cls) { const c = CLS.find((x) => new RegExp(x).test(clsO(a))); return (c && d.cls[c][frag]) || ""; }
      if (d.xs) return d.xs[k][frag];
      return (frag && d.xf) || d.x;
    }
    const quantos = (a, id, P) => (!P ? 0 : P === "sangue5" ? Math.floor(qtd(a, id, "sangue") / 5) : qtd(a, id, P));
    function dobro(a, id, k, alvo) {
      const pt = DOB[id][k], key = "od_" + id + "_" + pt;
      if (!pecas(a).has(key)) return null;
      const d = K.ponto(id, pt).dob, L = ativas(a, key, alvo);
      if (!L.length) return null;
      const n = Math.max(1, Math.min(...L.map((y) => num(y.f.n) || 3))), P = quantos(a, id, d.P), u = a.id + key, mk = marca(a), g = ULT.get(u);
      let vez;
      if (g && g.mk === mk) vez = g.vez;
      else {
        if (d.junta) vez = qtd(a, id, d.conta || d.P) >= n;
        else { const m = m41(a), c = (m.dob = m.dob || {}); c[key] = num(c[key]) + 1; vez = c[key] >= n; if (vez) c[key] = 0; }
        ULT.set(u, { mk, vez });
        if (vez) { gastou(a, L, alvo); log(rotP(a, L[0].p) + ": " + nmDob(K.ponto(id, pt)) + "."); }
      }
      const x = vez ? contaDob(a, id, k) : "";
      return x ? { v: rola(a, x, P, id), nm: limpo(L[0].p.nome) } : null;
    }

    OUVE.momento = (a, id, k, alvo, para) => {
      if (a.inv || a.lado !== "a") return;
      const p = K.ponto(id, k);
      if (p && !p.ev) tambem(a, id, k, alvo, para);
      if (id === "motoqueira" && k === "forca") { const x = momento(() => mel(a, id, "curas", alvo)); if (x) { const nm = V.ferr.rot(a); depois(() => forcaCuras(novo(a), nm)); } }
    };
    OUVE.melhora = (a, id, k, alvo) => {
      if (!souMestre || !a || a.inv || a.lado !== "a") return null;
      const pt = MEV[id] && MEV[id][k];
      if (pt && pecas(a).has("ot_" + id + "_" + pt) && !(id === "ocultista" && !(qtd(a, id, "runa") > 0))) {
        const u = a.id + "own" + id + pt, mk = marca(a);
        if (ULT.get(u) !== mk) { ULT.set(u, mk); tambem(a, id, pt, inimigo(a, alvo), null, 1); }
      }
      return DOB[id] && DOB[id][k] ? dobro(a, id, k, alvo) : null;
    };

    /* ==================== também vem de ==================== */
    const EVF = { hab: "hab", curar: "curar", desviar: "defesa", bloquear: "defesa", aliadoAge: "aliadoAge", critico: "critico", abate: "abate", atingido: "atingido", talento: "talento" };
    function fonte(a, ev, alvo) {
      if (!souMestre || !a || a.lado !== "a" || a.inv || fora(a)) return;
      const S = [...pecas(a)].filter((k) => /^of_/.test(k));
      S.forEach((key) => {
        const u = a.id + key + ev, p = K.partes(key);
        if (!p || (CADEIA && CADEIA.has(u))) return;
        depois(() => {
          const x = novo(a), t = alvo ? novo(alvo) : null;
          if (!x || !vivo(x)) return;
          naCadeia(u, () => momento(() => {
            const L = ativas(x, key, t).filter((y) => y.f.ev === ev);
            if (!L.length) return;
            gastou(x, L, t);
            L.forEach(({ p: pas, f }) => ganho(novo(x), p.id, p.pt, num(f.n) || 1, t, rotP(x, pas)));
          }));
        });
      });
    }
    OUVE.fonte = fonte;
    const pe0 = pasEv;
    pasEv = function (a, ev, alvo) {
      const r = pe0.apply(this, arguments);
      if (EVF[ev] && a && a.lado === "a" && !a.inv && !(ev === "aliadoAge" && alvo && alvo.inv)) { try { fonte(a, EVF[ev], alvo && alvo.id ? alvo : null); } catch (e) { console.warn("aprimora42 fonte", e); } }
      return r;
    };

    /* ==================== melhorias novas ==================== */
    // Motoqueira: o ronco adianta as curas contínuas do grupo, sem gastar a duração
    function forcaCuras(a, nm) {
      grupo(a).forEach((c) => (c.ef || []).slice().forEach((e) => {
        let k = null;
        try { k = tick(c, e); } catch (x) {}
        if (!k || !(k.s > 0) || !/^(hp|sp|esc|en)$/.test(k.rec)) return;
        const v = rolar(String(k.dado)).t, t = novo(c), r = nm + ", " + e.nome;
        if (k.rec === "hp") cura(a, t, v, r); else if (k.rec === "esc") daEsc(a, t, v, r); else if (k.rec === "en") daEn(t, v, r); else daSp(t, v, r);
      }));
    }
    // Ilusionista: o Véu também dobra a duração dos buffs dados por habilidade
    const af0 = addEfeito;
    addEfeito = function (t, nome, g, dur) {
      const de = souMestre && t && g === "b" && num(dur) > 0 && EF_CTX ? C(EF_CTX.de) : null;
      if (!de || de.lado !== "a" || de.inv || !oP(de, "magoilusionista") || !momento(() => mel(de, "magoilusionista", "buffs", null))) return af0.apply(this, arguments);
      const A = [...arguments];
      A[3] = num(dur) * 2;
      log(V.ferr.rot(de) + ": " + nome + " dura o dobro em " + t.nome + ".");
      return af0.apply(this, A);
    };
    // Visitante: a Dobra do dano também deixa a próxima cura ou o próximo escudo em dobro
    const APOIO = { cura: ["Dobra: cura em dobro", "a próxima cura"], escudo: ["Dobra: escudo em dobro", "o próximo escudo"] };
    const gd0 = gastarDobra;
    gastarDobra = function (a, k, id) {
      const r = gd0.apply(this, arguments);
      try {
        const x = r === true && k === "dobro" && souMestre ? novo(a) : null, t = x && C(id);
        if (t) ["cura", "escudo"].forEach((q) => { if (!momento(() => mel(x, "visitante", q === "cura" ? "dobrac" : "dobrae", t))) return; efX(t, APOIO[q][0], { dur: 0, inf: true, dobro42: q }); log(V.ferr.rot(x) + ": " + APOIO[q][1] + " de " + t.nome + " também sai em dobro."); });
      } catch (e) { console.warn("aprimora42 dobra", e); }
      return r;
    };
    const ec0 = executarCura0;
    executarCura0 = function (e) {
      const a = e && C(e.de), q = e && /^(hp|sp)$/.test(e.tipo) ? "cura" : e && e.tipo === "esc" ? "escudo" : "", d = souMestre && a && q && (a.ef || []).find((x) => x.dobro42 === q);
      if (!d) return ec0.apply(this, arguments);
      const v = 2 * rolar(e.val).t, A = [...arguments];
      a.ef = a.ef.filter((x) => x !== d);
      log("Dobra Temporal: " + a.nome + " dobra " + (q === "cura" ? "a cura" : "o escudo") + " (" + v + ").");
      A[0] = Object.assign({}, e, { val: String(v) });
      return ec0.apply(this, A);
    };

    /* ==================== carga das Poções ==================== */
    const ALQ = "magoalquimista", ctPocao = (a) => contadores(a).find((x) => x.orig === ALQ && x.n === "Poções");
    function cargaDe(a) {
      const key = "ok_" + ALQ + "_pocao";
      if (!a || a.inv || a.lado !== "a" || !oT(a, ALQ) || !pecas(a).has(key)) return null;
      let r = null;
      pasTodas(a).forEach((p) => ((p.v23 && p.v23.fx) || []).forEach((f) => { if (f.k === key && !r) r = { p, f }; }));
      return r;
    }
    // depois de uma Poção forte, as que sobraram não contam de novo
    function contaCarga(a) {
      const h = cargaDe(a), c = h && ctPocao(a);
      if (!c) return null;
      const f = h.f, n = valCt(a, c), velhas = Math.min(num(a.cg42), n), novas = velhas > 0 ? n - velhas : Math.max(0, n - 1);
      const teto = f.x > 2 && !a.dobra42 ? 2 : f.x, cheio = Math.floor(novas / f.n);
      return { f, p: h.p, n, novas, velhas, dobra: Math.min(teto, cheio), preso: cheio > teto && f.x > teto, falta: cheio < teto ? (cheio + 1) * f.n - novas + (n ? 0 : 1) : 0 };
    }
    const DADO = { curativa: "1d6", euforica: "1d6", venenosa: "1d6" }; // a Doida não tem dado para dobrar
    const PO = { doida: "Doida", venenosa: "Venenosa", curativa: "Curativa", euforica: "Eufórica" };
    const TXP = { doida: "5 + INT de energia", curativa: "1d6 + ESP de HP", euforica: "1d6 + INT de sanidade", venenosa: ["1 veneno por 6 rodadas", "1d6 + INT de dano"] };
    const mx0 = mecExec;
    mecExec = function (a, o) {
      const cg = souMestre && a && o && o.k === "pocao" ? contaCarga(a) : null;
      if (!cg || cg.n < 1) return mx0.apply(this, arguments);
      return acao(() => {
        const tipo = o.tipo, frag = oF(a, ALQ), forte = DADO[tipo] ? cg.dobra : 0, vezes = Math.pow(2, forte), alvo = C(o.alvo) || a;
        const bebe = tipo === "venenosa" && frag && alvo.lado === a.lado ? inis(a)[0] : alvo;
        if (forte) log(rotP(a, cg.p) + ": " + cg.n + " Poções guardadas, esta sai x" + vezes + ".");
        const r = mx0.apply(this, arguments), x = novo(a), dep = valCt(x, ctPocao(x));
        if (dep >= cg.n) return r; // a mesa não gastou a Poção
        x.cg42 = forte ? dep : Math.min(cg.velhas, dep);
        if (!forte || !bebe) return r;
        const t = novo(bebe), nm = rotP(x, cg.p), doses = !frag && tT(x, /^reacao em cadeia/) ? 2 : 1;
        for (let i = 0; i < doses; i++) {
          if (tipo === "venenosa" && !frag) { como(x, () => addEfeito(t, "Envenenamento", "d", 6, vezes - 1)); continue; }
          const v = rolar(vezes - 1 + DADO[tipo].slice(1)).t;
          if (tipo === "curativa") cura(x, t, v, nm); else if (tipo === "euforica") daSp(t, v, nm); else fere(x, t, v, null, nm);
        }
        return r;
      });
    };
    const rotuloPocao = (a, tipo) => {
      const cg = contaCarga(a), d = cg && DADO[tipo] ? cg.dobra : 0, frag = oF(a, ALQ) ? 1 : 0;
      let x = Array.isArray(TXP[tipo]) ? TXP[tipo][frag] : TXP[tipo];
      if (d) x = x.replace("1d6", Math.pow(2, d) + "d6").replace("1 veneno", Math.pow(2, d) + " venenos");
      return PO[tipo] + " · " + x;
    };
    const cargaFrase = (cg) => (cg.n === 1 ? "1 guardada" : cg.n + " guardadas") + ", a próxima sai " + (cg.dobra ? "x" + Math.pow(2, cg.dobra) : "normal") + "." + (cg.falta && !cg.preso ? (cg.falta > 1 ? " Faltam " : " Falta ") + cg.falta + " para x" + Math.pow(2, cg.dobra + 1) + "." : "") + (cg.preso ? " O x" + Math.pow(2, cg.dobra + 1) + " espera o mestre liberar." : "");
    const mm0 = mecModal;
    mecModal = function (a, k) {
      const r = mm0.apply(this, arguments);
      try {
        const cg = k === "pocao" && typeof UI.modal === "function" ? contaCarga(a) : null;
        if (!cg) return r;
        const f0 = UI.modal, ts = oF(a, ALQ) ? ["curativa", "venenosa"] : ["curativa", "doida", "euforica", "venenosa"];
        abrir(() => String(f0()).replace(/(<select id="mPoc">)[\s\S]*?(<\/select>)/, (_, x, y) => x + ts.map((t) => `<option value="${t}">${esc(rotuloPocao(a, t))}</option>`).join("") + y).replace("</p>", ` <b>${esc(cargaFrase(cg))}</b></p>`));
        UI.mecC = a.id;
      } catch (e) { console.warn("aprimora42 poção", e); }
      return r;
    };

    /* ==================== cartão da passiva de origem e painel ==================== */
    // o texto do livro continua igual; embaixo, o que a passiva do personagem soma nele
    const mp0 = mPassiva;
    mPassiva = function (a, id) {
      const r = mp0.apply(this, arguments);
      try {
        const x = a && novo(a), L = [], de = new Set();
        if (!x || x.inv || !K.X[id] || !oT(x, id) || typeof UI.modal !== "function") return r;
        pasTodas(x).forEach((p) => V.ferr.fxDe(p).forEach((f) => { if (/^o[tfdkmr]_/.test(f.k) && W.ORI41.idDe(f.k) === id) { de.add(limpo(p.nome)); L.push(/^ok_/.test(f.k) ? K.cargaTx(id, f).replace(/\.$/, "") : (f.prox ? "na próxima vez " : "") + V23.fxTxt(f.k, f.v, f)); } }));
        if (!L.length) return r;
        const f0 = UI.modal;
        abrir(() => String(f0()) + `<div class="a42-mesa"><b>Com ${esc([...de].join(" e "))}</b><ul>${L.map((t) => `<li>${esc(t.charAt(0).toUpperCase() + t.slice(1))}.</li>`).join("")}</ul></div>`);
      } catch (e) { console.warn("aprimora42 cartão", e); }
      return r;
    };
    const pn0 = pasPainel;
    pasPainel = function (a) {
      let h = pn0.apply(this, arguments);
      try {
        if (!h || !a || a.inv) return h;
        let add = "";
        const poe = (n, t) => { add += `<div class="pas-it2"><b>${esc(limpo(n))}</b> <small>${esc(t)}</small></div>`; };
        pasTodas(a).forEach((p) => ((p.v23 && p.v23.fx) || []).forEach((f) => {
          const k = /^od_/.test(f.k) && K.partes(f.k), x = k && K.ponto(k.id, k.pt), d = x && x.dob;
          if (!d || !oT(a, k.id) || d.junta) return;
          const n = num(f.n) || 3, foi = num(((a.ori41 || {}).dob || {})[f.k]);
          poe(p.nome, foi >= n - 1 ? "na próxima vez, " + nmDob(x) : nmDob(x) + ": " + foi + " de " + n);
        }));
        const cg = contaCarga(a);
        if (cg) {
          poe(cg.p.nome, cargaFrase(cg));
          if (cg.f.x > 2 && souMestre) add += `<div class="pas-it2"><button class="b" data-dobra42="${a.id}">${a.dobra42 ? "Limitar a carga ao x4" : "Liberar a carga até x" + Math.pow(2, cg.f.x)}</button></div>`;
        }
        if (add) h = h.replace(/<\/div>\s*$/, add + "</div>");
      } catch (e) { console.warn("aprimora42 painel", e); }
      return h;
    };
    D.addEventListener("click", (ev) => {
      const b = ev.target.closest && ev.target.closest("[data-dobra42]");
      if (!b || !souMestre) return;
      ev.preventDefault(); ev.stopImmediatePropagation();
      const a = C(b.dataset.dobra42);
      if (!a) return;
      a.dobra42 = a.dobra42 ? 0 : 1;
      log(a.nome + ": " + (a.dobra42 ? "o mestre liberou a carga inteira." : "a carga volta a parar no x4."));
      commit(); render();
    }, true);

    const ic0 = pasIniCombate;
    pasIniCombate = function () { try { todos().forEach((a) => { delete a.cg42; delete a.apr42; }); ULT.clear(); } catch (e) {} return ic0.apply(this, arguments); };
    W.__aprimora42mesa = { tambem, fonte, dobro, contaCarga, cargaFrase, rotuloPocao, rola, destinos, lamina, ganho };
    return true;
  }
  if (!instalar()) { const t = setInterval(() => { if (instalar()) clearInterval(t); }, 150); }
})();
