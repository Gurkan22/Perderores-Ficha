/* Perdedores V41 · mesa: aplica de verdade as peças da passiva criada que conversam com a passiva de origem.
   As frases são as do catálogo (origemcat41.js). O motor antigo fica como está: aqui só se observa o que
   a origem acabou de fazer e se soma o que a passiva pede.
     og_<origem>_<momento>  gatilho    dispara na hora em que a origem age
     oc_… e on_…:N          condição   lê o estado e os recursos da origem
     p.v23.oriC             custo      paga com o recurso; sem recurso a passiva não liga
     or_…                   ganho      a passiva gera o recurso
     oe_…                   escala     o efeito cresce com o recurso, até o máximo
     om_…                   melhoria   soma na própria passiva de origem
     ot_, of_, od_, ok_     aprimorar  peças da V42, aplicadas por aprimoramesa42.js a partir do que OUVE recebe daqui
   A fraqueza de cada origem continua valendo (regra 2 do livro): nada daqui a retira. */
(function () {
  "use strict";
  const W = window, D = document;
  if (W.__origemmesa41 || !W.ORI41 || !W.V23) return;
  const { OP, idDe, chaveOri, resDe, recTxt, frase } = W.ORI41;
  const FIXA = /_(comeca|teto)$/, VAZIO = new Set();
  const PARADA = { dano: "o", acerto: "o", esquiva: "d", red: "d", cura: "c" }; // bônus parado → grupo do motor
  const CAMPO = { dano: "dano", acerto: "acerto", esquiva: "desvio", red: "red", cura: "cura" };
  const EST = { arma: "dano", hab: "dano", apoio: "cura", red: "red", ac: "acerto", esq: "esquiva" }; // V42: bônus que também vale em outro lugar
  const tipoPar = (f) => (/^oe_/.test(f.k) ? f.t : /^ot_/.test(f.k) ? EST[f.g] : ""), paradaDe = (f) => PARADA[tipoPar(f)] || "";
  let ESPERA = 0;

  function instalar() {
    if (!W.orbMesa || !W.__v23mesa || typeof bonusOrigem2 !== "function" || typeof itensFolha !== "function" || typeof rajada !== "function" || !W.__pas2) return false;
    // entra depois dos outros mods da mesa, para ver o resultado final de cada ação
    if (!(W.__magnata40 && W.__invmesa40 && W.__desperto40 && W.__invocador40) && ++ESPERA < 60) return false;
    W.__origemmesa41 = 1;

    /* ==================== ferramentas ==================== */
    const rod = () => (typeof M !== "undefined" && M.rodada) || 0;
    const m41 = (a) => a.ori41 || (a.ori41 = {}); // memória do combate, guardada no combatente
    const vivo = (c) => !!c && !fora(c);
    const novo = (a) => (a && C(a.id)) || a;
    const dele = (a, id, re) => { try { return contadores(a).find((c) => !c.alvo && c.orig === id && re.test(nt(c.n))) || null; } catch (e) { return null; } };
    const RE = {};
    const recCt = (a, id, rk) => { const r = resDe(id, rk); return r && r.ct ? dele(a, id, RE[r.ct] || (RE[r.ct] = new RegExp(r.ct))) : null; };
    const ctMarca = (a, id) => { try { return contadores(a).find((c) => c.alvo && c.orig === id) || null; } catch (e) { return null; } };
    const valor = (a, id, rk) => { const c = recCt(a, id, rk); return c ? num(valCt(a, c)) : 0; };
    let ATQ = null, HAB = null, HIT = null, LAMP = null, ENG = null;            // o que está acontecendo agora
    let FUNDO = 0, GASTO = 0, TRILHA = 0, EMENDA = 0, SEG = 0, EXEC = 0, HCF = 0; // marcadores da ação em curso
    let MOMN = Date.now(), MOM = MOMN, NOMES = "";
    const quem = () => (_PASATOR && C(_PASATOR)) || (typeof orb !== "undefined" && orb.attacker) || (ATQ && C(ATQ.a)) || (HAB && C(HAB.a)) || null;
    const alvoAgora = () => (ATQ ? C(ATQ.t) : HAB && HAB.alvo ? C(HAB.alvo) : null);
    const como = (a, fn) => { const ant = _PASATOR; _PASATOR = a.id; try { return orb.source(a, fn); } finally { _PASATOR = ant; } };
    const linha = (L) => L.find((c) => c.pos !== "tras") || L[0] || null;
    const perto = (a, menos) => linha(inis(a).filter((c) => !c.inv && !(menos || []).includes(c)));
    const grupo = (a) => ali(a).filter((c) => !c.inv);
    const grupoTodo = () => todos().filter((a) => a.lado === "a" && !a.inv && !fora(a));
    const ferido = (a) => grupo(a).filter((c) => c.hp && c.hp.m).sort((x, y) => x.hp.v / x.hp.m - y.hp.v / y.hp.m)[0] || a;
    const minhasInv = (a) => (a.invs || []).filter((i) => !fora(i));
    const daEsc = (de, t, v, nm) => { if (!t || !(v > 0)) return; const e = fratura(t, v); t.esc = (t.esc || 0) + e; log(nm + ": " + t.nome + " ganha " + e + " de escudo."); e > 0 && pasEv(t, "esc21", de, e); };
    const daEn = (t, v, nm) => { if (!t || !t.en || !t.en.m || !(v > 0)) return; const o = t.en.v; t.en.v = ganhaEn(t, v); t.en.v !== o && log(nm + ": " + t.nome + " recupera " + (t.en.v - o) + " de energia."); };
    const daSp = (t, v, nm) => { if (!t || !t.sp || !t.sp.m || !(v > 0)) return; log(nm + ":"); aplicarCura(t, v, "sp"); };
    const cura = (a, t, v, nm) => { if (!t || !(v > 0)) return; log(nm + ":"); como(a, () => aplicarCura(t, v, "hp")); };
    const fere = (a, t, v, tipo, nm) => { if (!vivo(t) || !(v > 0)) return; log(nm + ": " + v + " de dano em " + t.nome + "."); como(a, () => aplicarDano(t, v, tipo || null, "hp", false)); };
    const fereSp = (a, t, v, nm) => { if (!vivo(t) || !(v > 0)) return; const sp = t.sp && t.sp.m; log(nm + ": " + v + " de dano" + (sp ? " de sanidade" : "") + " em " + t.nome + "."); como(a, () => aplicarDano(t, v, null, sp ? "sp" : "hp", false)); };
    // peças com "uma vez por rodada" no próprio texto
    const jaFoi = (a, k) => ((a.ori41 || {}).r1 || {})[k] === rod();
    const umaVez = (a, k) => { if (jaFoi(a, k)) return false; const m = m41(a); (m.r1 = m.r1 || {})[k] = rod(); return true; };

    // V42 (aprimoramesa42.js): recebe cada momento, cada bônus aplicado e cada acerto com a arma. herda leva junto o que já agiu
    const OUVE = { momento: null, melhora: null, fonte: null, herda: null };

    /* ---------- fila: o que a origem causou só dispara depois que a ação termina ---------- */
    let PROF = 0, SOLTA = 0;
    const FILA = [], FIM = [], SNAP = new Map(), CRED = new Map(), PAGA = new Set(), CONTA = new Map();
    const dentro = () => PROF > 0 || SOLTA > 0;
    const depois = (f) => { const fn = OUVE.herda ? OUVE.herda(f) : f; if (PROF > 0 && !chain21) FILA.push(fn); else fn(); };
    const limpaTmp = () => { SNAP.clear(); CRED.clear(); PAGA.clear(); CONTA.clear(); };
    // foto do recurso que a ação levou: condição e escala ainda enxergam o valor de antes
    const guarda = (a, k, v) => { if (dentro()) { const c = a.id + "|" + k; SNAP.set(c, Math.max(num(SNAP.get(c)), v)); } };
    function esvazia() {
      if (!FILA.length && !FIM.length) return limpaTmp();
      const fez = FILA.length;
      let n = 0;
      SOLTA++;
      try {
        while (FILA.length && n++ < 240) { const f = FILA.shift(); try { f(); } catch (e) { console.warn("origem41 fila", e); } }
        FILA.length = 0;
        FIM.splice(0).forEach((f) => { try { f(); } catch (e) {} });
      } finally { SOLTA--; limpaTmp(); }
      if (fez) { try { commit(); } catch (e) {} }
    }
    function acao(fn) {
      const ant = MOM;
      if (!PROF) MOM = ++MOMN;
      PROF++;
      try { return fn(); } finally { PROF--; MOM = ant; if (!PROF && !SOLTA) esvazia(); }
    }
    // um "momento" da origem: todas as melhorias da mesma passiva contam como um uso só
    const momento = (fn) => { const ant = MOM; MOM = ++MOMN; try { return fn(); } finally { MOM = ant; } };

    /* ==================== recursos da origem ==================== */
    function virtual(a, k, alvo) {
      const m = a.ori41 || {};
      switch (k) {
        case "lam": return m.lamR === rod() ? num(m.lamN) : 0;
        case "mel": return (m.mel || []).length;
        case "inv": return minhasInv(a).length;
        case "deb": return alvo ? (alvo.ef || []).filter((e) => e.g === "d").length : 0;
        case "extra": return a.hp ? Math.max(0, a.hp.v - a.hp.m) : 0;
        case "rod": return simbAtiva(a) && m.simbDe != null ? rod() - m.simbDe + 1 : 0;
        case "dots": return inis(a).reduce((s, c) => s + (c.ef || []).filter((e) => ehDot(e)).length, 0);
        case "carga": return Math.max(0, Math.min(num(a.despCarga), a.en ? a.en.v : 0));
        case "perdido": return num((a.m23 || {}).hpPerdido);
        case "mom": return a.mom ? Math.max(0, num(a.mom.v)) : 0;
        default: return num(m[k]); // pago, gasto, sinal, golpe, morto, ponto, abs, show, fav, desc, pacto
      }
    }
    // inimigo que carrega (ou vai carregar) as marcas
    function alvoMarca(a, id, alvo, ganho) {
      if (alvo && alvo.lado !== a.lado && vivo(alvo)) return alvo;
      const u = a._pasAlvo && C(a._pasAlvo);
      if (u && u.lado !== a.lado && vivo(u)) return u;
      if (ganho) { const g = alvoAgora(); return g && g.lado !== a.lado && vivo(g) ? g : perto(a); }
      const c = ctMarca(a, id), n = (t) => num((a.marcas || {})[t.id + "|" + c.key]);
      return c ? inis(a).sort((x, y) => n(y) - n(x))[0] || null : null;
    }
    function saldo(a, id, rk, alvo) {
      const r = resDe(id, rk);
      if (!r || !oT(a, id)) return 0;
      if (r.alvo) { const t = alvoMarca(a, id, alvo), c = ctMarca(a, id); return t && c ? num((a.marcas || {})[t.id + "|" + c.key]) : 0; }
      if (r.ct) return valor(a, id, rk);
      return virtual(a, r.virt, alvo && alvo.lado !== a.lado ? alvo : null);
    }
    function qtd(a, id, rk, alvo) {
      const r = resDe(id, rk) || {}, c = r.ct ? recCt(a, id, rk) : null;
      if (r.alvo) {
        const k = alvo && alvo.lado !== a.lado && ctMarca(a, id);
        return k ? Math.max(num((a.marcas || {})[alvo.id + "|" + k.key]), num(SNAP.get(a.id + "|" + alvo.id + k.key))) : 0;
      }
      return Math.max(saldo(a, id, rk, alvo), num(SNAP.get(a.id + "|" + (c ? c.key : "v:" + r.virt))));
    }
    function gasta(a, id, rk, n, alvo, p) {
      const r = resDe(id, rk);
      GASTO++;
      try {
        log("Passiva " + limpo(p.nome) + " (" + a.nome + "): " + (r.vb ? "sacrifica " : "gasta ") + (r.bin ? "a " + r.s : n + " " + recTxt(r, n)) + ".");
        if (r.alvo) { const t = alvoMarca(a, id, alvo), c = ctMarca(a, id); if (t && c) { const k = t.id + "|" + c.key; a.marcas[k] = Math.max(0, num(a.marcas[k]) - n); } }
        else if (r.virt === "inv") minhasInv(a).filter((i) => !i.imortal).sort((x, y) => x.hp.v - y.hp.v).slice(0, n).forEach((i) => { i.hp.v = 0; log(i.nome + " se desfaz."); caiu(i, null); });
        else if (r.virt === "extra") a.hp.v -= n;
        else if (r.virt === "mom") a.mom.v -= n;
        else { const c = recCt(a, id, rk); c && mudaCt(a, c, -n, true); }
      } finally { GASTO--; }
    }
    function completaImp(a) { // duas Marcas: igual ao motor, para quando a passiva dá a segunda
      const c = recCt(a, "magoimperial", "marca");
      mudaCt(a, c, -valCt(a, c), true);
      ganhaExtra(a, 1);
      efX(a, "Subjugamento Imperial", { dur: 1, conta: "t", semCusto: 1, dmgHab: vX(a, "3d6+inteligencia") });
      try { orb.crown(a); } catch (e) {}
      log(a.nome + " completa 2 marcas: turno extra imediato, próxima habilidade sem custo e com +3d6 + INT.");
    }
    function gera(a, id, rk, v, alvo, nm) {
      const r = resDe(id, rk);
      if (!r || !oT(a, id)) return;
      if (r.alvo) {
        const t = alvoMarca(a, id, alvo, 1), c = ctMarca(a, id);
        if (!t || !c) return;
        log(nm + ": " + frase(r.ga.fr, v).replace("no alvo", "em " + t.nome) + ".");
        for (let i = 0; i < v; i++) vivo(t) && marcaAlvo(a, c, t);
        return;
      }
      if (id === "armabiologica") { a.hp.v += v; log(nm + ": +" + v + " de vida extra (" + a.hp.v + "/" + a.hp.m + ")."); a.hp.v > a.hp.m && E(a, id, "extra", null, v); return; }
      if (id === "visitante") { log(nm + ": " + frase(r.ga.fr, v) + "."); for (let i = 0; i < v; i++) { const q = dele(a, id, /^acoes de aliados/); q && mudaCt(a, q, 1, true); } return; }
      if (id === "devoto") return devGanha(a, v, nm.replace(/^Passiva /, "").replace(/ \([^)]*\)$/, ""));
      const c = recCt(a, id, rk);
      if (!c) return;
      if (r.bin) { if (valCt(a, c)) return; mudaCt(a, c, 1, true); return void log(nm + ": " + a.nome + " fica energizado."); }
      if (id === "magoimperial") {
        if (temX(a, "Subjugamento Imperial")) return;
        mudaCt(a, c, v, true);
        log(nm + ": +" + v + " Marca de Subjugamento (" + valCt(a, c) + "/2).");
        if (valCt(a, c) >= 2) completaImp(a);
        return;
      }
      if (c.conv) for (let i = 0; i < v; i++) mudaCt(a, c, 1, true); else mudaCt(a, c, v, true);
      id === "magodruida" || log(nm + ": " + frase(r.ga.fr, v) + (c.conv ? "" : " (" + valCt(a, c) + (c.m ? "/" + c.m : "") + ")") + ".");
    }
    // n = quantos do recurso contam no máximo (sem n, contam todos). m = teto do bônus, das fichas antigas
    const escala = (a, f, alvo) => {
      const o = OP[f.k];
      if (!o || !oT(a, o.id)) return 0;
      const q = qtd(a, o.id, o.rk, alvo), n = num(f.n), v = num(f.v) * Math.floor((n > 0 ? Math.min(q, n) : q) / Math.max(1, num(f.c) || 1));
      return num(f.m) > 0 ? Math.min(num(f.m), v) : v;
    };

    /* ==================== melhorias: quem usa, limites e uso único ==================== */
    const limpo = (n) => String(n || "").replace(/ \((?:\d+|patamar)\)$/, "");
    const chaveP = (a, p) => a.id + "|" + (p.src || p.nome);
    const fxDe = (p) => { const v = p.v23; return v ? (v.fx || []).concat((v.pat && v.pat.fx) || []) : []; };
    // peças de origem que as passivas do combatente usam
    function pecas(a) {
      if (!a || a.inv || a.lado !== "a" || !(a.orig || []).length) return VAZIO;
      let L, s = null;
      try { L = pasTodas(a); } catch (e) { return VAZIO; }
      const add = (k) => { if (k && chaveOri(k)) (s = s || new Set()).add(k); };
      L.forEach((p) => {
        const v = p.v23;
        if (!v) return;
        fxDe(p).forEach((f) => add(f.k));
        add(p.ev); add(p.cond); (v.conds || []).forEach(add);
        v.ac && (v.ac.ganhos || []).forEach((g) => { add(g.ev); (g.conds || []).forEach(add); });
      });
      return s || VAZIO;
    }
    // vale sempre (passiva sempre ativa ou ligada pela própria origem) ou fica pronta para um uso só?
    const ehPerm = (p, f) => FIXA.test(f.k) || (!f.prox && !("cheio" === p.stModo && num(p.stMax) > 0) && (p.ev === "sempre" || (chaveOri(p.ev) && idDe(p.ev) === idDe(f.k))));
    const autoC = (p) => { const o = p.v23 && p.v23.oriC; return o && !o.btn ? o : null; };
    function podeOm(a, p, alvo) {
      const v = p.v23, u = v.om || {};
      if (u.m === MOM) return true;
      if (!v.sint) {
        if (num(p.cd) > 0 && num(u.ate) > rod()) return false;
        if (num(p.limR) > 0 && !v.r1a && u.r === rod() && num(u.n) >= num(p.limR)) return false;
        if (num(p.limC) > 0 && num(u.c) >= num(p.limC)) return false;
        if (v.porAlvo && alvo && (u.t || []).includes(alvo.id)) return false;
      }
      const o = autoC(p);
      return !o || PAGA.has(chaveP(a, p)) || saldo(a, o.id, o.rk, alvo) >= o.n;
    }
    function ativas(a, key, alvo) {
      const L = [];
      if (!a || !pecas(a).has(key)) return L;
      const ant = _PASALVO, vistas = new Set();
      if (alvo) _PASALVO = alvo;
      try {
        pasDe(a).forEach((p) => ((p.v23 && p.v23.fx) || []).forEach((f) => { if (f.k === key && !vistas.has(f) && ehPerm(p, f) && (FIXA.test(key) || podeOm(a, p, alvo))) { vistas.add(f); L.push({ p, f }); } }));
        pasTodas(a).forEach((p) => fxDe(p).forEach((f) => { if (f.k === key && f.arm && !vistas.has(f)) { vistas.add(f); L.push({ p, f, arm: 1 }); } }));
      } finally { _PASALVO = ant; }
      return L;
    }
    function gastou(a, L, alvo) {
      const ps = new Set();
      L.forEach((x) => { if (x.arm) delete x.f.arm; else if (!FIXA.test(x.f.k)) ps.add(x.p); });
      ps.forEach((p) => {
        const v = p.v23, u = v.om || (v.om = {});
        if (u.m === MOM) return;
        if (u.r !== rod()) { u.r = rod(); u.n = 0; }
        u.m = MOM; u.n = num(u.n) + 1; u.c = num(u.c) + 1;
        if (num(p.cd) > 0) u.ate = rod() + num(p.cd);
        if (v.porAlvo && alvo) (u.t = u.t || []).push(alvo.id);
        const o = autoC(p), k = chaveP(a, p);
        if (o && !PAGA.has(k)) { gasta(a, o.id, o.rk, o.n, alvo, p); if (dentro()) { PAGA.add(k); CRED.set(k, num(CRED.get(k)) + 1); } }
      });
    }
    // soma da melhoria (0 = ninguém tem). olha = só consultar, sem gastar uso
    function mel(a, id, k, alvo, olha) {
      const L = ativas(a, "om_" + id + "_" + k, alvo);
      let r = 0;
      if (L.length) {
        NOMES = [...new Set(L.map((x) => limpo(x.p.nome)))].join(" e ");
        if (!olha) { const nm = NOMES; gastou(a, L, alvo); NOMES = nm; }
        r = L.reduce((s, x) => s + (num(x.f.v) || 1), 0);
      }
      if (!olha && OUVE.melhora) { const nm = NOMES, x = OUVE.melhora(a, id, k, alvo); NOMES = x ? (r && nm !== x.nm ? nm + " e " + x.nm : x.nm) : nm; if (x) r += x.v; }
      return r;
    }
    const rot = (a) => "Passiva " + NOMES + " (" + a.nome + ")";

    /* ==================== gatilhos ==================== */
    function E(a, id, k, alvo, v, para) { // para = quem desviou, bebeu ou recebeu, quando não é o alvo
      if (!souMestre || !a || !oT(a, id) || fora(a)) return;
      if (OUVE.momento) try { OUVE.momento(a, id, k, alvo || null, para || null); } catch (e) { console.warn("aprimora42 momento", e); }
      const ev = "og_" + id + "_" + k, c = a.id + ev, n = num(CONTA.get(c)) + 1;
      if (n > 24 || !pecas(a).has(ev)) return;
      CONTA.set(c, n);
      depois(() => { const x = novo(a); vivo(x) && pasEv(x, ev, novo(alvo) || null, v); });
    }

    /* ==================== condições ==================== */
    const comboVivo = (a) => { try { const c = !!a && (a.orig || []).some((o) => o && o.id === "mordidaradioativa") && ecoLer(a).combo; return !!c && c.k === chaveVez(); } catch (e) { return false; } };
    const meiaVida = (t) => !!t && !!t.hp && t.hp.v <= t.hp.m / 2;
    const marcasEm = (a, id, t) => { const c = ctMarca(a, id); return c && t ? num((a.marcas || {})[t.id + "|" + c.key]) : -1; };
    const COND = {
      magoigneo_fim: (a, t) => !!t && marcasEm(a, "magoigneo", t) >= faltam(a, "magoigneo", t),
      magoigneo_chamas: (a, t) => !!t && (t.ef || []).some((e) => /^Queimadura|^Combust/.test(e.nome)),
      magogelido_fim: (a, t) => !!t && marcasEm(a, "magogelido", t) >= faltam(a, "magogelido", t),
      magodatormenta_ja: (a) => virtual(a, "lam") > 0,
      magoconstrutor_esc: (a) => grupo(a).some((c) => c.id !== a.id && (c.esc || 0) > 0),
      magobardo_tocou: (a) => (a.ori41 || {}).melR === rod(),
      magohemomante_pagou: (a) => (a.ori41 || {}).hemoR === rod(),
      magoilusionista_metade: (a, t) => !!t && !!t.sp && t.sp.m > 0 && t.sp.v <= t.sp.m / 2,
      magoilusionista_cheia: (a, t) => !!t && !!t.sp && t.sp.m > 0 && t.sp.v >= t.sp.m,
      magoilusionista_zero: (a, t) => !!t && !!t.sp && t.sp.m > 0 && t.sp.v <= 0,
      magoimperial_turno: (a) => !!temX(a, "Subjugamento Imperial") || !!(HAB && HAB.a === a.id && HAB.sub),
      magoimperial_pagou: (a) => (a.ori41 || {}).pagoR === rod(),
      magodruida_veneno: (a, t) => !!t && (t.ef || []).some((e) => /^Envenenamento/.test(e.nome)),
      mordidaradioativa_combo: (a) => !!EMENDA || comboVivo(a),
      ciborgue_vazio: (a) => valor(a, "ciborgue", "missil") === 0,
      herancacosmica_ja: (a) => (a.ori41 || {}).sinalR === rod(),
      visitante_vazio: (a) => valor(a, "visitante", "dobra") === 0,
      parasita_simb: (a) => simbAtiva(a),
      parasita_base: (a) => !simbAtiva(a),
      mercenario_semhab: (a) => !num((a.ori41 || {}).habN),
      assassino_turno: (a) => !!EXEC || !!(a.ori41 || {}).exec,
      assassino_seg: () => !!SEG,
      detetive_ativo: (a) => !!temX(a, "Perito Criminal"),
      armaduratecnologica_dentro: (a) => naArm(a),
      armaduratecnologica_fora: (a) => !naArm(a),
      motoqueira_moto: (a) => pilotando(a),
      motoqueira_ape: (a) => !pilotando(a),
      cacador_presa: (a, t) => !!t && a.presa === t.id,
      cacador_outro: (a, t) => !!t && a.presa !== t.id,
      desperto_carregado: (a) => num(a.despCarga) > 0,
      magnata_vazio: (a) => valor(a, "magnata", "fundo") === 0,
      devoto_julg: (a) => emJulg(a),
      receptaculo_on: (a) => qtd(a, "receptaculo", "energ") > 0,
      receptaculo_off: (a) => qtd(a, "receptaculo", "energ") === 0,
      condenado_retornou: (a) => num((a.ori41 || {}).ret) > 0,
      bruxa_turno: (a) => !!a.pactoX || !!(HAB && HAB.a === a.id && HAB.pacto),
      bruxa_selou: (a) => a.pactoR === rod() && !a.pactoX,
    };
    const extra0 = V23.condExtra;
    V23.condExtra = (base, n, a, p, t, t0) => {
      if (!chaveOri(base)) return extra0 ? extra0(base, n, a, p, t, t0) : undefined;
      const id = idDe(base), k = String(base).slice(("oc_" + id + "_").length);
      if (!oT(a, id)) return false;
      if (/^on_/.test(base)) return qtd(a, id, k, t) >= n;
      const f = COND[id + "_" + k];
      return f ? !!f(a, t) : false;
    };

    /* ==================== a passiva criada: custo, efeitos e bônus que crescem ==================== */
    const fxe0 = V23.fxExtra;
    V23.fxExtra = (a, p, f, alvo, tInim, nm) => {
      if (!chaveOri(f.k)) return fxe0 && fxe0(a, p, f, alvo, tInim, nm);
      const o = OP[f.k], t2 = f.k.slice(0, 2);
      if (!o || !oT(a, o.id)) return;
      if (/^o[mtfd]$/.test(t2)) { if (estDe(f) ? estPerm(p, f) : ehPerm(p, f)) return; f.arm = 1; if (estDe(f)) f.seq = num(M.pasSeq); return void log(nm + ": “" + o.tit + "” fica pronta para a próxima vez."); }
      if (t2 === "or") return gera(a, o.id, o.rk, num(f.v) || 1, tInim || alvo, nm);
      if (t2 !== "oe" || PARADA[f.t]) return;
      const v = escala(a, f, tInim || alvo);
      if (!v) return;
      if (f.t === "en") daEn(a, v, nm);
      else if (f.t === "sp") daSp(a, v, nm);
      else if (f.t === "hp") cura(a, a, v, nm);
      else if (f.t === "esc") daEsc(a, a, v, nm);
      else if (f.t === "alvo") fere(a, tInim || perto(a), v, null, nm);
    };
    const falta = (o, tem) => { const r = resDe(o.id, o.rk); return r.bin ? "falta a " + r.s : "precisa de " + o.n + " " + recTxt(r, o.n) + (r.alvo ? " no alvo" : "") + ", tem " + num(tem); };
    const d0 = pasDispara0;
    pasDispara0 = function (a, p, alvo) {
      const o = p && p.v23 && p.v23.oriC;
      if (o && souMestre) {
        const k = chaveP(a, p), tem = saldo(a, o.id, o.rk, alvo);
        if (num(CRED.get(k)) > 0) CRED.set(k, CRED.get(k) - 1); // já pagou neste mesmo momento, na melhoria
        else if (tem < o.n) {
          const av = m41(a).av || (m41(a).av = {});
          if (av[p.src] !== rod()) { av[p.src] = rod(); log("Passiva " + limpo(p.nome) + " (" + a.nome + ") não liga: " + falta(o, tem) + "."); }
          if ("cheio" === p.stModo && num(p.stMax) > 0) p.st = num(p.stMax); // os acúmulos esperam até dar para pagar
          return;
        } else gasta(a, o.id, o.rk, o.n, alvo, p);
      }
      return d0.apply(this, arguments);
    };
    const at0 = pasAtivar;
    pasAtivar = function (a, key) {
      try {
        const p = pasDe(a).find((x) => pasChave(x) === key), o = p && p.v23 && p.v23.oriC;
        if (o) { const tem = saldo(a, o.id, o.rk, null); if (tem < o.n) { const t = a.nome + ": " + limpo(p.nome) + " não liga, " + falta(o, tem) + "."; UI.aviso = t; return void log(t); } }
      } catch (e) {}
      return at0.apply(this, arguments);
    };
    const pa0 = pasPrecisaAlvo;
    pasPrecisaAlvo = function (a, k) {
      const r = pa0.apply(this, arguments);
      if (r) return r;
      try {
        const p = pasDe(a).find((x) => pasChave(x) === k), v = p && p.v23;
        if (!v || !inis(a).length) return r;
        const o = v.oriC && resDe(v.oriC.id, v.oriC.rk);
        return !!(o && o.alvo) || (v.fx || []).some((f) => f.t === "alvo" || (/^or_/.test(f.k) && (resDe(OP[f.k].id, OP[f.k].rk) || {}).alvo));
      } catch (e) { return r; }
    };
    // V43: bônus que "também vale em outro lugar" vale o tempo todo com a passiva sempre ativa ou ligada pela própria origem.
    // Com outra ativação, juntando ou pagando, fica pronto e só é gasto na ação em que ele entra (arma, cura, golpe recebido...).
    const estDe = (f) => /^ot_/.test(f.k) && paradaDe(f);
    const estPerm = (p, f) => ehPerm(p, f) && (p.ev === "sempre" || !(autoC(p) || (num(p.limR) > 0 && !(p.v23 && p.v23.r1a)) || num(p.limC) > 0 || num(p.cd) > 0));
    const naArma = () => !HAB && !!(ATQ && ATQ.bas), emAcao = () => !!(HAB || ATQ);
    const estCtx = (f) => !emAcao() || (f.g === "arma" ? naArma() : f.g === "hab" ? !!HAB : f.g === "apoio" ? !HAB || !!HAB.cur : true);
    if (typeof pasCuraF === "function") { const pc0 = pasCuraF; pasCuraF = function () { if (HAB) HAB.cur = 1; return pc0.apply(this, arguments); }; }
    const grParado = (p, f) => { const g = estDe(f) ? "" : paradaDe(f); return g && !("cheio" === p.stModo && num(p.stMax) > 0 ? "" : PAS_NAT[p.ev || "sempre"] || "").includes(g) ? g : ""; };
    const ag0 = pasArmGrps;
    pasArmGrps = function (p) {
      let r = ag0.apply(this, arguments);
      if (p && p.v23 && p.v23.fx) p.v23.fx.forEach((f) => { const g = grParado(p, f); if (g && !r.includes(g)) r += g; });
      return r;
    };
    const tp0 = pasTemPayload;
    pasTemPayload = function (p) {
      const fx = (p && p.v23 && p.v23.fx) || [];
      if (!fx.some((f) => chaveOri(f.k))) return tp0.apply(this, arguments);
      if (tp0.call(this, Object.assign({}, p, { v23: Object.assign({}, p.v23, { fx: fx.filter((f) => !chaveOri(f.k)) }) }))) return true;
      return fx.some((f) => /^or_/.test(f.k) || (/^o[mtfd]_/.test(f.k) && !(estDe(f) ? estPerm(p, f) : ehPerm(p, f))) || (/^oe_/.test(f.k) && !PARADA[f.t]) || !!grParado(p, f));
    };
    const fixoEst = (a, f) => { const id = idDe(f.k); return oT(a, id) && (id !== "armaduratecnologica" || naArm(a)) ? num(f.n) : 0; };
    // bônus parado que cresce com o recurso ou que também vale em outro lugar: entra na soma como qualquer outro bônus da passiva
    const de0 = pasDe;
    pasDe = function (a) {
      const L = de0.apply(this, arguments);
      try {
        if (!a || a.inv || a.lado !== "a") return L;
        let X = null;
        const t = _PASALVO && _PASALVO.lado !== a.lado ? _PASALVO : null;
        L.forEach((p) => ((p.v23 && p.v23.fx) || []).forEach((f, i) => {
          const g = paradaDe(f);
          const est = /^ot_/.test(f.k);
          if (!g || !(est ? estPerm(p, f) || f.arm : pasVale(p, g))) return;
          const v = est ? fixoEst(a, f) : escala(a, f, t);
          v && (X = X || []).push({ nome: p.nome, src: (p.src || p.nome) + "#oe" + i, auto: 1, v2: 1, on: true, ev: "__oe41", armado: 1, armSeq: 0, ctx: est && /^(arma|hab)$/.test(f.g) ? [f.g] : p.ctx, [CAMPO[tipoPar(f)]]: v, v23: { key: p.v23.key, sint: 1, conds: [], fx: [] } });
        }));
        return X ? L.concat(X) : L;
      } catch (e) { return L; }
    };
    // bônus pronto só é gasto por uma ação em que ele valeu
    const co0 = pasConsome;
    pasConsome = function (a, g, seq) {
      if (!a) return;
      pasTodas(a).forEach((p) => fxDe(p).forEach((f) => { if (f.arm && estDe(f) === g && num(f.seq) < seq && estCtx(f)) delete f.arm; }));
      const fica = pasDe(a).filter((p) => { if (!p.armado || g !== "o" || !emAcao()) return false; const c = [].concat(p.ctx || []).filter(Boolean); return c.length && !c.some((x) => (x === "arma" ? naArma() : x === "hab" ? !!HAB : true)); }); // passiva "só na arma" não se gasta em habilidade
      const r = co0.apply(this, arguments);
      fica.forEach((p) => { p.armado = 1; });
      return r;
    };
    const ic0 = pasIniCombate;
    pasIniCombate = function () {
      try { todos().forEach(prepara); } catch (e) { console.warn("origem41 início", e); }
      return ic0.apply(this, arguments);
    };
    const COMECA = { magoconstrutor: "rocha", magoalquimista: "pocao", magoimperial: "marca", mutante: "adapt", ciborgue: "missil", mutanteespacial: "rad", visitante: "dobra", supersoldado: "carga", engenheiro: "sucata", magnata: "fundo", astro: "fa", devoto: "dev", receptaculo: "energ", andarilho: "cor", portadordereliquia: "pulso", ocultista: "runa" };
    function prepara(a) { // combate novo: memória limpa e "começa o combate com…"
      if (!a) return;
      delete a.ori41;
      if (a.inv || a.lado !== "a") return;
      pasTodas(a).forEach((p) => { if (p.v23) delete p.v23.om; fxDe(p).forEach((f) => delete f.arm); });
      const S = pecas(a);
      (a.orig || []).forEach((o) => {
        if (!o || !COMECA[o.id] || !S.has("om_" + o.id + "_comeca")) return;
        const v = mel(a, o.id, "comeca"), c = recCt(a, o.id, COMECA[o.id]);
        if (!v || !c) return;
        const quer = Math.min((c.ini || 0) + v, c.m || Infinity);
        if (valCt(a, c) < quer) { a.ac[c.key] = quer; log(rot(a) + ": começa o combate com " + (c.m === 1 ? "a energia pronta" : quer + " de " + c.n) + "."); }
        if (o.id === "ciborgue") a.missR = rod();
      });
    }

    /* ==================== contadores: ganhar, encher e gastar ==================== */
    const TETO = { mutante: [/^adaptacao$/, 8], supersoldado: [/^energizacao/, 4] };
    const TK = new Map(); // combatente → [chave das passivas, tem o teto?]
    function temTeto(a, id) {
      const k = a.pasAutoK || "", g = TK.get(a.id + id);
      if (g && g[0] === k && k) return g[1];
      TK.set(a.id + id, [k, false]);
      let r = false;
      try { r = pasTodas(a).some((p) => fxDe(p).some((f) => f.k === "om_" + id + "_teto")); } catch (e) {}
      TK.set(a.id + id, [a.pasAutoK || "", r]);
      return r;
    }
    const ct0 = contadores;
    contadores = function (a) {
      const L = ct0.apply(this, arguments);
      if (a && a.orig && L.length) a.orig.forEach((o) => { const t = o && TETO[o.id]; if (t && temTeto(a, o.id)) L.forEach((c) => { if (c.orig === o.id && t[0].test(nt(c.n))) c.m = t[1]; }); });
      return L;
    };
    let MANUAL = 0; // o mestre ajustando no + e − não conta como a origem agindo
    D.addEventListener("click", (ev) => { if (ev.target.closest && ev.target.closest('[data-act="pc+"],[data-act="pc-"]')) { MANUAL = 1; setTimeout(() => { MANUAL = 0; }, 0); } }, true);
    const mc0 = mudaCt;
    mudaCt = function (a, c) {
      if (!souMestre || !a || !c || a.lado !== "a" || a.inv) return mc0.apply(this, arguments);
      const antes = valCt(a, c), r = mc0.apply(this, arguments);
      try { const dep = valCt(a, c); if (dep !== antes && !MANUAL) mudou(a, c, antes, dep); } catch (e) { console.warn("origem41 contador", e); }
      return r;
    };
    function mudou(a, c, antes, dep) {
      const id = c.orig, n = nt(c.n), up = dep > antes, q = Math.abs(dep - antes), casca = () => depois(() => momento(() => { const v = mel(a, id, "casca"); v && daEsc(a, novo(a), v, rot(a)); }));
      if (!up) guarda(a, c.key, antes);
      switch (id) {
        case "magoconstrutor": up && /^rochas/.test(n) && E(a, id, "ganha", null, q); break;
        case "magoalquimista": up && /^pocoes/.test(n) && E(a, id, "pronta", null, q); break;
        case "magoimperial": if (up && /^marcas/.test(n)) { E(a, id, "marca", alvoAgora()); dep >= 2 && E(a, id, "completa", alvoAgora()); } break;
        case "mutante": if (/^adaptacao/.test(n)) { if (up) { E(a, id, "ganha", alvoAgora(), q); dep >= c.m && E(a, id, "cheio", alvoAgora()); } else casca(); } break;
        case "ciborgue": up && /^misseis/.test(n) && E(a, id, "carrega", null, q); break;
        case "mutanteespacial": if (up && /^radiacao/.test(n)) { E(a, id, "ganha", null, q); Math.floor(dep / 5) > Math.floor(antes / 5) && E(a, id, "cinco", alvoAgora()); } break;
        case "visitante": up && /^dobra/.test(n) && E(a, id, "ganha", null, q); break;
        case "supersoldado": if (up && /^energizacao/.test(n)) { E(a, id, "carga", alvoAgora(), q); dep >= c.m && E(a, id, "cheio", alvoAgora()); } break;
        case "engenheiro": up && /^sucata/.test(n) && E(a, id, "ganha", null, q); break;
        case "magnata": if (/^fundos/.test(n)) { if (up) FUNDO && E(a, id, "recebe", null, q); else dep <= 0 && E(a, id, "zera", alvoAgora()); } break;
        case "astro": if (/^fas/.test(n)) { if (up) E(a, id, "ganha", null, q); else GASTO || TRILHA || E(a, id, "perde", quem() !== a ? quem() : null, q); } break;
        case "receptaculo": up && /^energizado/.test(n) && E(a, id, "energiza", alvoAgora()); break;
        case "cavaleirosdeesmeralda": up && /^reducoes/.test(n) && E(a, id, "reduz", null); break;
        case "andarilho": if (up && /^corrupcao/.test(n)) { E(a, id, "ganha", quem() !== a ? quem() : null, q); casca(); } break;
        case "portadordereliquia": up && /^pulsos/.test(n) && E(a, id, "ganha", null, q); break;
        case "ocultista": up && /^runas/.test(n) && E(a, id, "ganha", null, q); break;
      }
    }

    /* ==================== Ígneo e Gélido: marcas ==================== */
    // quantas marcas bastam para o próximo acerto estourar
    const faltam = (a, id, t) => { const c = ctMarca(a, id); return c ? c.m - 1 - (!(a.ori41 || {})["est_" + id] && mel(a, id, "primeira", t, 1) ? 1 : 0) : 99; };
    const ma0 = marcaAlvo;
    marcaAlvo = function (a, c, t) {
      const id = c && c.orig;
      if (!souMestre || !a || !t || !/^(magoigneo|magogelido)$/.test(id)) return ma0.apply(this, arguments);
      return momento(() => {
        a.marcas = a.marcas || {};
        const k = t.id + "|" + c.key, antes = num(a.marcas[k]), fogo = id === "magoigneo";
        if (antes + 1 < c.m && antes >= faltam(a, id, t)) { mel(a, id, "primeira", t); a.marcas[k] = c.m - 1; log(rot(a) + ": " + (fogo ? "a primeira Combustão" : "o primeiro Congelamento Arcano") + " vem uma marca antes."); }
        if (num(a.marcas[k]) + 1 < c.m) { const r = ma0.apply(this, arguments); E(a, id, "marca", t); return r; }
        const ant = HIT, dano = mel(a, id, "dano", t), nd = dano && rot(a), dura = fogo ? mel(a, id, "dura", t) : 0, nu = dura && rot(a);
        if (dano) log(nd + ": +" + dano + " de dano " + (fogo ? "na Combustão." : "no Congelamento Arcano."));
        HIT = { lado: a.lado, t: t.id, mais: dano, n: 1, v: new Set(), dura, nu };
        let r;
        try { r = ma0.apply(this, arguments); } finally { HIT = ant; }
        m41(a)["est_" + id] = 1;
        guarda(a, t.id + c.key, c.m);
        const en = mel(a, id, "en", t); en && daEn(a, en, rot(a));
        const o = perto(a, [t]), ar = o ? mel(a, id, "area", t) : 0; ar && fere(a, o, ar, fogo ? "Fogo" : "Gelo", rot(a));
        if (!fogo && vivo(o) && mel(a, id, "frio", t)) { log(rot(a) + ": o frio alcança " + o.nome + "."); como(a, () => addEfeito(o, "Friagem I", "d", 1, 0)); }
        if (vivo(t) && mel(a, id, "sobra", t)) { a.marcas[k] = Math.max(num(a.marcas[k]), 1); log(rot(a) + ": 1 marca continua em " + t.nome + "."); }
        E(a, id, "estoura", t);
        return r;
      });
    };

    /* ==================== dano, cura e efeitos ==================== */
    // Lâmina Aérea: descobre de quem é (de quem desviou ou do mago que protege o aliado)
    function laminaAntes(t, v, tipo) {
      if (tipo !== "Vento") return null;
      let mago = null, dono = null;
      if (LAMP && !LAMP.ok && t.id === LAMP.at) { LAMP.ok = 1; mago = dono = C(LAMP.df); }
      else if (ATQ && ATQ.lam && ATQ.lam.length && t.id === ATQ.a && (v === 5 || v === 10)) { mago = C(ATQ.lam.shift()); dono = C(ATQ.t); }
      if (!mago) return null;
      const m = m41(mago), id = "magodatormenta";
      if (m.lamR !== rod()) { m.lamR = rod(); m.lamN = 0; }
      const d = mel(mago, id, "dano", t), nd = NOMES, pr = m.lamN ? 0 : mel(mago, id, "primeira", t);
      if (d + pr) { NOMES = pr && d && NOMES !== nd ? nd + " e " + NOMES : pr ? NOMES : nd; log(rot(mago) + ": +" + (d + pr) + " de dano na Lâmina Aérea."); }
      return { mago, dono, mais: d + pr, v };
    }
    function laminaDepois(L, t) {
      const a = L.mago, id = "magodatormenta";
      m41(a).lamN = num(m41(a).lamN) + 1;
      const en = mel(a, id, "en", t); en && daEn(a, en, rot(a));
      if (mel(a, id, "dupla", t)) { const o = perto(a, [t]); o && fere(a, o, L.v + L.mais, "Vento", rot(a)); }
      const h = mel(a, id, "cura", t); h && L.dono && cura(a, L.dono, h, rot(a));
      E(a, id, "lamina", t, undefined, L.dono);
      L.dono && L.dono.id !== a.id && E(a, id, "aliado", t, undefined, L.dono);
    }
    // alguém (ou alguma invocação) acabou de cair
    function caiu(t, de) {
      if (t.inv) { const d = donoDe(t); if (d && ehVinha(t)) E(d, "magodruida", "morre", de && de.lado !== d.lado ? de : null); return; }
      if (t.lado === "a") return;
      todos().filter((c) => c.lado !== t.lado && !c.inv && c.presa === t.id && ehCacador(c)).forEach((c) => { E(c, "cacador", "cai", t); depois(() => momento(() => { const v = mel(c, "cacador", "troca", t); v && daEsc(c, c, v, rot(c)); })); });
      if (de && !de.inv && de.lado === "a" && oT(de, "assassino")) {
        m41(de).morto = num(m41(de).morto) + 1;
        depois(() => momento(() => { const v = mel(de, "assassino", "sombra", t); v && daEsc(de, de, v, rot(de)); }));
      }
    }
    const ad0 = aplicarDano;
    aplicarDano = function (t, v, tipo, rec) {
      if (!souMestre || !t || !t.hp) return ad0.apply(this, arguments);
      const A = [...arguments], de = quem(), hp = !rec || rec === "hp";
      let val = num(v), lam = null, f = null;
      try {
        if (val > 0 && hp) {
          if (HIT && HIT.mais && HIT.n > 0 && t.lado !== HIT.lado && (!HIT.t || HIT.t === t.id) && !HIT.v.has(t.id) && !(HIT.direto && ATQ)) { HIT.n--; HIT.v.add(t.id); val += HIT.mais; }
          lam = laminaAntes(t, val, tipo);
          if (lam) val += lam.mais;
          if (t.lado === "a" && !t.inv && tipo !== "Verdadeiro") {
            if (oT(t, "parasita") && simbAtiva(t)) { const c = Math.min(val, mel(t, "parasita", "casca", de)); if (c) { val -= c; log(rot(t) + ": −" + c + " no dano recebido."); } }
            if (naArm(t)) { const c = Math.min(val, mel(t, "armaduratecnologica", "casca", de)); if (c) { val -= c; log(rot(t) + ": a armadura segura " + c + " do golpe."); } }
          }
          A[1] = val;
        }
        f = { hp: t.hp.v, sp: t.sp ? t.sp.v : 0, en: t.en ? t.en.v : 0, q: !!t.armQuebrada, vivo: !fora(t), arm: hp && val > 0 && naArm(t) };
      } catch (e) { console.warn("origem41 dano", e); }
      const r = ad0.apply(this, A);
      try { f && danoDepois(novo(t), de, hp, rec, val, f, lam); } catch (e) { console.warn("origem41 dano depois", e); }
      return r;
    };
    function danoDepois(t, de, hp, rec, val, f, lam) {
      const inim = de && de.lado !== t.lado ? de : null;
      if (lam) laminaDepois(lam, t);
      if (t.lado === "a" && !t.inv && val > 0) {
        if (f.arm) {
          const n = Math.max(0, f.en - t.en.v), id = "armaduratecnologica";
          if (n > 0) {
            m41(t).abs = num(m41(t).abs) + n;
            if (inim) depois(() => momento(() => { const v = mel(t, id, "devolve", inim); v && fere(t, novo(inim), v, null, rot(t)); }));
            E(t, id, "absorve", inim, n);
          }
          if (!f.q && t.armQuebrada) E(t, id, "quebra", inim);
        }
        if (hp && t.hp.v < f.hp && oT(t, "herancacosmica") && /defens/.test(clsO(t))) { const v = mel(t, "herancacosmica", "forte", inim); v && daEn(t, v, rot(t)); sinal(t, inim); }
        if (hp && oP(t, "condenado") && t.sp && t.sp.v < f.sp && t.hp.v === 1 && f.hp - val < 1) {
          m41(t).ret = num(m41(t).ret) + 1;
          const fo = mel(t, "condenado", "folego", inim); if (fo) { t.hp.v += fo; log(rot(t) + ": volta com +" + fo + " de HP."); }
          if (inim) depois(() => momento(() => { const v = mel(t, "condenado", "rancor", inim); v && fere(t, novo(inim), v, null, rot(t)); }));
          E(t, "condenado", "retorna", inim);
        }
      }
      if (rec === "sp" && inim && inim.lado === "a" && t.sp && t.sp.m && f.sp > 0 && t.sp.v <= 0) E(inim, "magoilusionista", "delirio", t);
      if (f.vivo && fora(t)) caiu(t, inim);
      vigia(t);
    }
    const viuExtra = (t, antes) => { const n = Math.max(0, t.hp.v - t.hp.m) - Math.max(0, antes - t.hp.m); n > 0 && E(t, "armabiologica", "extra", null, n); };
    const ac0 = aplicarCura;
    aplicarCura = function (t, v, res) {
      if (!souMestre || !t || !t.hp || t.lado !== "a" || t.inv) return ac0.apply(this, arguments);
      const A = [...arguments], bio = res === "hp" && oT(t, "armabiologica") && num(v) > 0, antes = t.hp.v;
      if (bio) { const c = momento(() => mel(t, "armabiologica", "cura")); if (c) { A[1] = num(v) + c; log(rot(t) + ": +" + c + " na cura recebida."); } }
      const r = ac0.apply(this, A);
      try {
        const x = novo(t);
        if (bio) {
          // Corpo Remodelado: a cura acima do máximo vira vida extra também quando vem de talento, passiva ou item
          const cheia = antes + Math.round(num(A[1]));
          if (r !== false && antes > 0 && cheia > x.hp.m && !_DESP) x.hp.v = Math.max(x.hp.v, cheia);
          viuExtra(x, antes);
        }
        vigia(x);
      } catch (e) { console.warn("origem41 cura", e); }
      return r;
    };
    const ge0 = ganhaEn;
    ganhaEn = function (a, v) {
      // regra 2: na Forma Simbiótica o parasita não deixa a passiva criada recuperar energia
      if (a && v > 0 && _PASDISP > 0 && _PASATOR === a.id && a.lado === "a" && !a.inv && oT(a, "parasita") && simbAtiva(a)) { log(a.nome + " (Forma Simbiótica) não recupera energia por passivas."); return a.en.v; }
      return ge0.apply(this, arguments);
    };
    const ae0 = addEfeito;
    addEfeito = function (a, nome, g, dur) {
      if (!souMestre || !a) return ae0.apply(this, arguments);
      const A = [...arguments], de = (EF_CTX && C(EF_CTX.de)) || quem(), inim = de && de.lado !== a.lado;
      if (HIT && HIT.dura && /^Queimadura/.test(nome) && a.id === HIT.t) { A[3] = num(dur) + HIT.dura; log(HIT.nu + ": a Queimadura dura mais " + HIT.dura + " rodada."); HIT.dura = 0; }
      const imune = g === "d" && a.lado === "a" && oP(a, "armabiologica") && !(a.ef || []).some((e) => e.nome === "Imunidade");
      const r = ae0.apply(this, A);
      try {
        if (imune) {
          if (inim) depois(() => momento(() => { const v = mel(a, "armabiologica", "rejeita", de); v && fere(a, novo(de), v, null, rot(a)); }));
          E(a, "armabiologica", "imune", inim ? de : null);
        }
        if (g === "d" && inim && num(dur) > 0 && EF_CTX && oP(de, "magoilusionista")) {
          const e = (a.ef || []).filter((x) => x.nome === nome).pop();
          if (e) { if (num(e.dur) > 0 && mel(de, "magoilusionista", "dura", a)) { e.dur++; log(rot(de) + ": " + nome + " dura mais 1 rodada."); } E(de, "magoilusionista", "debuff", a); }
        }
      } catch (e) { console.warn("origem41 efeito", e); }
      return r;
    };

    /* ==================== bônus que entram no golpe, na cura e no escudo ==================== */
    const FOTO = (a) => { try { return contadores(a).filter((c) => !c.alvo).map((c) => [c, valCt(a, c)]); } catch (e) { return []; } };
    function extras(a, kind, alvo, F, x0) {
      const out = [], t = alvo || alvoAgora(), hab = kind === "hab", habC = kind === "habCura", bas = kind === "basico", of = /^(hab|basico|ataque)$/.test(kind), cu = /^(cura|habCura)$/.test(kind), eu = _CSELF > 0, tc = a._curaTipo;
      const P = (id) => oP(a, id), S = (id, k, mult) => { const v = mel(a, id, k, t) * (mult == null ? 1 : mult); v && out.push(["Passiva " + NOMES, v]); return v; };
      // o motor acabou de gastar este contador no golpe?
      const levou = (id, re) => { const p = F.find(([c]) => c.orig === id && re.test(nt(c.n))); if (!p || !p[1] || valCt(a, p[0]) >= p[1]) return 0; guarda(a, p[0].key, p[1]); return p[1]; };
      (a.orig || []).forEach((o) => {
        const id = o && o.id;
        if (!id || !oT(a, id)) return;
        switch (id) {
          case "magoconstrutor": {
            const n = levou(id, /^rochas/);
            if (n) { S(id, "golpe"); const g = Math.min(n, mel(a, id, "guarda", t)); if (g) { a.ac[recCt(a, id, "rocha").key] = g; log(rot(a) + ": " + g + " Rochas Arcanas ficam guardadas."); } E(a, id, "gasta", t, n); }
            break;
          }
          case "magohemomante": hab && HAB && HAB.hemo && S(id, "pago"); break;
          case "magoinvocador": if (P(id) && of) { const n = minhasInv(a).length; n && S(id, "elo", n); } break;
          case "magoilusionista": hab && S(id, "dano"); habC && tc !== "esc" && S(id, "cura"); break;
          case "magoimperial": hab && (temX(a, "Subjugamento Imperial") || a._subUlt) && S(id, "golpe"); break;
          case "magoselvagem": S(id, "efeito"); hab && _NALV > 1 && S(id, "multi"); bas && S(id, "basico"); (hab || habC) && !num(m41(a).habN) && S(id, "primeira"); break;
          case "magodruida": P(id) && cu && tc === "hp" && S(id, "cura"); break;
          case "mutante": if (hab || habC) { const n = qtd(a, id, "adapt"); n && S(id, "ponto", n); P(id) && S(id, "corpo"); } break;
          case "mordidaradioativa": if (of) { if (EMENDA) S(id, "dano"); else if (!(ATQ && ATQ.reac)) S(id, "abre"); } break;
          case "armabiologica": S(id, "efeito"); of && virtual(a, "extra") > 0 && S(id, "golpe"); break;
          case "ciborgue": {
            const n = levou(id, /^misseis/);
            if (n) { S(id, "cada", n); S(id, "salva"); E(a, id, "dispara", t, n); }
            P(id) && S(id, "efeito");
            break;
          }
          case "herancacosmica":
            of && _HABT === "Ataque extra" && /vanguard/.test(clsO(a)) && S(id, "forte");
            cu && HCF && !eu && S(id, "forte");
            break;
          case "mutanteespacial":
            of && qtd(a, id, "rad") > 0 && S(id, "dano");
            if (of && x0.me > 0 && !a._meProx) { S(id, "golpe"); E(a, id, "descarga", t, x0.me); }
            break;
          case "supersoldado":
            ((P(id) && of) || hab) && S(id, "dano");
            if (of) { const c = recCt(a, id, "carga"); c && valCt(a, c) >= c.m && S(id, "sobra"); }
            break;
          case "parasita": simbAtiva(a) && (of || (cu && !eu)) && S(id, "efeito"); break;
          case "mercenario":
            (bas || (kind === "cura" && !eu && a.arma)) && S(id, "efeito");
            if (bas && !m41(a).tiro) { S(id, "primeiro"); m41(a).tiro = 1; }
            if (bas && ATQ && ATQ.crit) { const v = mel(a, id, "mira", t); if (v) ATQ.fim = [v, NOMES]; } // entra depois do ×2 do crítico
            break;
          case "assassino": hab && _NALV === 1 && S(id, "unico"); of && SEG && S(id, "segundo"); of && EXEC && S(id, "turno"); break;
          case "detetive": P(id) && bas && S(id, "basico"); break;
          case "armaduratecnologica": P(id) && naArm(a) && (hab || habC) && S(id, "hab"); break;
          case "motoqueira": P(id) && habC && !eu && pilotando(a) && S(id, "cura"); break;
          case "engenheiro": P(id) && S(id, "efeito"); break;
          case "desperto":
            if (P(id) && bas) { r11Corpo(a) && S(id, "corpo"); const u = num(m41(a).um2); if (u) { delete m41(a).um2; out.push(["Passiva (habilidade extra)", u]); } }
            if (x0.carga > 0 && !a.despCarga) {
              guarda(a, "v:carga", x0.carga);
              bas && S(id, "carga");
              const s = Math.min(x0.carga, mel(a, id, "sobra", t)); if (s) { const nm = rot(a); depois(() => daEn(novo(a), s, nm)); }
              bas && E(a, id, "solta", t, x0.carga);
            }
            break;
          case "devoto":
            if (of && fav(a, "Destruição")) { S(id, "favor"); favor(a, t); }
            if (hab && _NALV > 1 && fav(a, "Espaço")) { S(id, "favor"); favor(a, t); }
            fav(a, "Liberdade") && a.libN && S(id, "favor");
            of && _CAOS > 0 && fav(a, "Caos") && S(id, "favor");
            break;
          case "receptaculo":
            if (levou(id, /^energizado/)) {
              S(id, of ? "dano" : "cura");
              m41(a).desc = num(m41(a).desc) + 1;
              depois(() => momento(() => { const x = novo(a); let v = mel(x, id, "calma"); v && daSp(x, v, rot(x)); v = mel(x, id, "pele"); v && daEsc(x, x, v, rot(x)); }));
              E(a, id, "solta", t);
            }
            break;
          case "cavaleirosdeesmeralda": bas && S(id, "arma"); P(id) && cu && tc === "hp" && S(id, "cura"); break;
          case "andarilho":
            P(id) && !eu && S(id, "efeito");
            if (x0.andHP > 0 && !a.andHP && of) {
              S(id, "golpe");
              const v = mel(a, id, "volta", t); if (v) { const nm = rot(a); depois(() => cura(a, novo(a), v, nm)); }
              E(a, id, "consome", t, x0.andHP);
            }
            break;
          case "ocultista": (hab || habC) && S(id, "efeito"); break;
          case "condenado": P(id) && (bas || kind === "ataque") && S(id, "ataque"); break;
          case "bruxa": hab && P(id) && S(id, "efeito"); hab && HAB && HAB.pacto && S(id, "golpe"); break;
          case "semideus":
            (hab || (habC && !(P(id) && eu))) && S(id, "hab");
            bas && S(id, "arma");
            of && a.mom && a.mom.m > 0 && a.mom.v >= a.mom.m && S(id, "cheio");
            break;
        }
      });
      if (of) { const g = num(m41(a).momG); if (g) { delete m41(a).momG; out.push(["Passiva (momento gasto)", g]); } }
      // Herança Cósmica do Estrategista e minion estrategista do Magnata: o reforço vai para quem ataca
      if (of) grupo(a).forEach((c) => {
        if (c.id !== a.id && oT(c, "herancacosmica") && /estrateg/.test(clsO(c))) { const v = mel(c, "herancacosmica", "forte", t); v && out.push(["Passiva " + NOMES + " (" + c.nome + ")", v]); sinal(c, t); }
        if (oT(c, "magnata")) { const q = minhasInv(c).filter((i) => i.mg === "estr" && i.alvoAliado === a.id).length; if (q) { const v = mel(c, "magnata", "minion", t); v && out.push(["Passiva " + NOMES + " (" + c.nome + ")", v * q]); } }
      });
      return out;
    }
    // o que depende de quem recebe o golpe
    function extrasAlvo(a, kind, t) {
      const out = [];
      if (!t || t.lado === a.lado || a.lado !== "a" || !/^(hab|basico|ataque)$/.test(kind)) return out;
      const S = (c, id, k) => { const v = mel(c, id, k, t); v && out.push(["Passiva " + NOMES + (c === a ? "" : " (" + c.nome + ")"), v]); };
      if (!a.inv) {
        kind === "basico" && oT(a, "mercenario") && (m41(a).feridos || []).includes(t.id) && S(a, "mercenario", "ferida");
        oT(a, "assassino") && meiaVida(t) && S(a, "assassino", "fraco");
        if (oT(a, "cacador") && a.presa === t.id) { meiaVida(t) && S(a, "cacador", "sangue"); ATQ && ATQ.bote && S(a, "cacador", "bote"); }
        fav(a, "Destino") && (t.ef || []).some((e) => e.marcaDe === a.id) && S(a, "devoto", "favor");
      }
      ali(a).forEach((c) => { c.id !== a.id && ehCacador(c) && c.presa === t.id && S(c, "cacador", "matilha"); });
      return out;
    }
    function extrasInv(i) { // invocações, vinhas, engenhocas e minions
      const d = donoDe(i), out = [], t = alvoAgora();
      if (!d) return out;
      const S = (id, k) => { const v = mel(d, id, k, t); v && out.push(["Passiva " + NOMES, v]); };
      oT(d, "magoinvocador") && S("magoinvocador", "dano");
      ehVinha(i) && oT(d, "magodruida") && S("magodruida", "dano");
      i.eng41 && S("engenheiro", "dano");
      i.mg === "due" && S("magnata", "minion");
      return out;
    }
    const bc0 = bonusCt;
    bonusCt = function (a, kind, alvo) {
      if (!souMestre || !a || a.lado !== "a") return bc0.apply(this, arguments);
      const F = a.inv ? [] : FOTO(a), x0 = { me: num(a._meProx), carga: num(a.despCarga), andHP: num(a.andHP) };
      const r = bc0.apply(this, arguments);
      try { (a.inv ? extrasInv(a) : extras(a, kind, alvo, F, x0)).concat(alvo ? extrasAlvo(a, kind, alvo) : []).forEach(([n, v]) => { r.b += v; r.t.push(n + " " + (v > 0 ? "+" : "") + v); }); } catch (e) { console.warn("origem41 bônus", e); }
      return r;
    };
    const xd0 = xDano;
    xDano = function () {
      const m = xd0.apply(this, arguments), f = ATQ && ATQ.fim;
      if (!f) return m;
      delete ATQ.fim;
      arguments[5] && arguments[5].push("Passiva " + f[1] + " +" + f[0] + " (crítico)");
      return m + f[0];
    };
    const ch0 = custoHab;
    custoHab = function (a, h) {
      let r = ch0.apply(this, arguments);
      try {
        if (r > 0 && a && h && a.lado === "a" && !a.inv) {
          const tp = String(h.tipo || ""), s = astroDe(a);
          if (/^Debuff/.test(tp) && oP(a, "magoilusionista")) r -= mel(a, "magoilusionista", "barato", null, 1);
          if (/^DOT/i.test(tp) && oP(a, "motoqueira") && pilotando(a)) r -= mel(a, "motoqueira", "barato", null, 1);
          if (s && trilhaOf(s) === "dj") r -= mel(s, "astro", "trilha", null, 1);
          r = Math.max(0, r);
        }
      } catch (e) {}
      return r;
    };
    const def0 = danoEf;
    danoEf = function (a) {
      const r = def0.apply(this, arguments);
      try { if (a && a.lado === "a" && !a.inv) { const s = astroDe(a); if (s && trilhaOf(s) === "classico") { const v = mel(s, "astro", "trilha", null, 1); v && ((r.b += v), r.t.push("Passiva " + NOMES + " +" + v)); } } } catch (e) {}
      return r;
    };
    const bd0 = bonusDot;
    bonusDot = function () {
      const L = bd0.apply(this, arguments);
      try { L.forEach((x) => { x.v += mel(x.c, "motoqueira", "dot", null, 1); }); } catch (e) {}
      return L;
    };
    // regra 2 da Mordida Radioativa: durante o combo, acerto e vantagem vindos da passiva criada não contam
    const semMira = (a) => comboVivo(a) && oP(a, "mordidaradioativa");
    const so0 = pasSoma;
    pasSoma = function (a, k) { return k === "acerto" && semMira(a) ? 0 : so0.apply(this, arguments); };
    const fl0 = pasFlag;
    pasFlag = function (a, k) { return k === "vant" && semMira(a) ? false : fl0.apply(this, arguments); };

    /* ==================== ataque, habilidade, cura e talento ==================== */
    const minha = (a) => { const t = atual(); return !!t && t.id === a.id; };
    const reagindo = (p) => !!(p && p.reac) || !!(UI._acaoCtx && UI._acaoCtx.cls && UI._acaoCtx.cls.cat === "reacao");
    // começo de uma ação ofensiva do Assassino: segundo ataque da rodada ou turno da Execução
    function abreAssassino(a, t) {
      if (!oT(a, "assassino")) return;
      const m = m41(a);
      if (m.atqR !== rod()) { m.atqR = rod(); m.atqN = 0; }
      if (m.exec) { EXEC = 1; delete m.exec; return; }
      m.atqN = num(m.atqN) + 1;
      if (m.atqN === 2 && oP(a, "assassino")) { SEG = 1; OUVE.momento && OUVE.momento(a, "assassino", "segundo", t || null, null); pecas(a).has("og_assassino_segundo") && pasEv(a, "og_assassino_segundo", t || null); }
    }
    // Mordida Radioativa: o golpe entra em sequência do anterior?
    const emenda = (a, prox) => { try { const c = oT(a, "mordidaradioativa") && ecoLer(a).combo; return !!c && c.k === chaveVez() && c.prox === prox; } catch (e) { return false; } };
    function combo(a, ok, em, t) {
      const id = "mordidaradioativa", m = m41(a), k = chaveVez();
      if (ok) {
        const n = em ? (m.cb && m.cb.k === k ? m.cb.n : 1) + 1 : 1;
        m.cb = { k, n };
        if (!em) return;
        const v = mel(a, id, "en", t); if (v) { const nm = rot(a); depois(() => daEn(novo(a), v, nm)); }
        const s = mel(a, id, "escudo", t); if (s) { const nm = rot(a); depois(() => daEsc(a, novo(a), s, nm)); }
        E(a, id, "emenda", t, n); n === 3 && E(a, id, "tres", t);
        if (a.en && a.en.v <= 0) { E(a, id, "fim", t); delete m.cb; }
        return;
      }
      if (em) { const v = mel(a, id, "raspa", t); if (v && t) { const nm = rot(a); depois(() => fere(a, novo(t), v, null, nm)); } E(a, id, "fim", t); }
      delete m.cb;
    }
    const ea0 = executarAtaque0;
    executarAtaque0 = function (p) {
      const a = p && C(p.de), t = p && C(p.alvo);
      if (!souMestre || !a || !t) return ea0.apply(this, arguments);
      return acao(() => {
        const bas = !p.acao || p.acao === "basico", inim = a.lado !== t.lado, meu = a.lado === "a" && !a.inv, reac = reagindo(p), rep = !!(p._rr || p._alc || p._ent);
        const ant = [ATQ, SEG, EXEC, EMENDA], solo = meu && inim && !HAB && !rep && bas && !reac;
        let crit = !!p.crit;
        try { crit = crit || (p.nat >= 1 && p.nat <= 20 && p.nat >= (bas ? margemArma(a) : margemCrit(a))); } catch (e) {}
        crit = crit && !!p.ok;
        ATQ = { a: a.id, t: t.id, inv: a.inv ? 1 : 0, crit, bas, reac, bote: bas && oP(a, "cacador") && a.presa === t.id && (reac || !minha(a)) };
        if (!meu && inim && t.lado === "a") ATQ.lam = todos().filter((c) => c.id !== t.id && c.lado === "a" && !fora(c) && priO(c, "magodatormenta")).map((c) => c.id);
        vigia(a);
        const em = solo && emenda(a, "bas");
        if (solo) { SEG = EXEC = 0; abreAssassino(a, t); }
        if (em) EMENDA = 1;
        const f = { hp: t.hp.v, vivo: !fora(t), dots: (t.ef || []).filter((e) => ehDot(e)).length, esq: (t.ef || []).some((e) => e.nome === "Esquiva"), morte: (t.ef || []).some((e) => e.favMorte === a.id) };
        const bc = p.bc;
        if (p.ok && bc && inim && a.lado === "a") {
          let X = [];
          try { X = extrasAlvo(a, "hab", t); } catch (e) { console.warn("origem41 alvo", e); }
          if (X.length) p.bc = { b: bc.b + X.reduce((s, x) => s + x[1], 0), t: bc.t.concat(X.map(([n, v]) => n + " +" + v)) };
        }
        let r;
        try { r = ea0.apply(this, arguments); } finally { p.bc = bc; }
        try {
          const A = novo(a), T = novo(t), ok = !!p.ok && !(f.esq && !(T.ef || []).some((e) => e.nome === "Esquiva") && T.hp.v >= f.hp);
          if (inim && !rep) posAtaque(A, T, p, f, ok, bas, crit);
          if (solo && oT(A, "mordidaradioativa")) combo(A, ok, em, T);
        } catch (e) { console.warn("origem41 ataque", e); }
        [ATQ, SEG, EXEC, EMENDA] = ant;
        return r;
      });
    };
    function posAtaque(a, t, p, f, ok, bas, crit) {
      if (a.lado !== "a" || !ok) return;
      if (a.inv) { const d = donoDe(a); if (d) { ehVinha(a) && E(d, "magodruida", "ataca", t); E(d, "magoinvocador", "acerta", t); } return; }
      const m = m41(a), dano = !!p.dano, feriu = dano && t.hp.v < f.hp;
      if (bas) {
        OUVE.fonte && OUVE.fonte(a, "arma", t);
        if (oT(a, "mercenario") || oT(a, "cavaleirosdeesmeralda")) m.golpe = num(m.golpe) + 1;
        if (oT(a, "mercenario")) {
          const id = "mercenario", v = mel(a, id, "sangue", t);
          m.feridos = m.feridos || []; m.feridos.includes(t.id) || m.feridos.push(t.id);
          v && cura(a, a, v, rot(a));
          E(a, id, "arma", t); crit && E(a, id, "crit", t); m.golpe % 3 === 0 && E(a, id, "tres", t);
          f.vivo && fora(t) && E(a, id, "abate", t);
        }
        if (oT(a, "cavaleirosdeesmeralda")) { const v = mel(a, "cavaleirosdeesmeralda", "sangue", t); v && cura(a, a, v, rot(a)); E(a, "cavaleirosdeesmeralda", "arma", t); }
        E(a, "semideus", "arma", t);
        if (oP(a, "magodruida") && vivo(t) && mel(a, "magodruida", "veneno", t)) { log(rot(a) + ": mais um acúmulo de veneno em " + t.nome + "."); como(a, () => addEfeito(t, "Envenenamento I", "d", 2, 1)); }
        if (oP(a, "motoqueira") && pilotando(a) && f.dots > 0) { const v = mel(a, "motoqueira", "forca", t); v && fere(a, t, v, null, rot(a)); E(a, "motoqueira", "forca", t); }
        if (oP(a, "ocultista") && mel(a, "ocultista", "basico", t)) { const c = recCt(a, "ocultista", "runa"), nm = rot(a); if (c) { mudaCt(a, c, 1, true); log(nm + ": +1 Runa do Oculto (" + valCt(a, c) + ")."); } }
      }
      if (crit && oP(a, "astro")) { const v = mel(a, "astro", "critico", t), nm = v && rot(a), c = v && recCt(a, "astro", "fa"); if (c) { mudaCt(a, c, v, true); log(nm + ": o crítico rende " + v + " Fãs (" + valCt(a, c) + ")."); } }
      if (oT(a, "parasita") && simbAtiva(a) && feriu) { const v = mel(a, "parasita", "dreno", t); v && cura(a, a, v, rot(a)); E(a, "parasita", "dreno", t, f.hp - t.hp.v); }
      if (oT(a, "cacador") && a.presa === t.id) E(a, "cacador", "acerta", t);
      if (dano && temX(a, "Perito Criminal")) grupo(a).forEach((c) => c.id !== a.id && E(c, "detetive", "aliado", t));
      if (dano) { const s = astroDe(a); s && trilhaOf(s) === "classico" && tocou(s, t, 1); }
      if (oT(a, "devoto")) {
        const mt = fav(a, "Morte") && !f.morte && (t.ef || []).find((e) => e.favMorte === a.id);
        if (mt) { const v = mel(a, "devoto", "favor", t); if (v) { mt.dano = String(mt.dano) + "+" + v; log(rot(a) + ": o sangramento causa +" + v + "."); } favor(a, t); }
        if (fav(a, "Ordem") && feriu) { const v = mel(a, "devoto", "favor", t); v && daEn(a, v, rot(a)); favor(a, t); }
        if (fav(a, "Destino") && (t.ef || []).some((e) => e.marcaDe === a.id)) favor(a, t);
      }
      if (oT(a, "assassino") && t.lado === "i" && f.vivo && t.hp.v <= 0) { m.exec = 1; E(a, "assassino", "execucao", t); }
    }

    const eh0 = executarHab0;
    executarHab0 = function (e) {
      const a = e && C(e.de), h = a && (a.habs || [])[e.i];
      if (!souMestre || !a || !h || a.lado !== "a" || a.inv) return eh0.apply(this, arguments);
      return acao(() => {
        const rep = !!(e._cont || e._eco || e._caos), tipo = tipoHabCanonico(h), alvos = (e.alvos || []).filter(Boolean);
        const acertos = alvos.filter((x) => x.ok).map((x) => C(x.id)).filter(Boolean);
        const alvo = acertos.find((c) => c.lado !== a.lado) || alvos.map((x) => C(x.id)).find((c) => c && c.lado !== a.lado) || acertos[0] || null;
        let custo = 0;
        try { custo = rep ? 0 : custoHab(a, h); } catch (x) {}
        const hemo = oT(a, "magohemomante") && custo > 0, m = m41(a), spell0 = num(a.orbSpellN);
        const f = { custo: hemo ? 0 : custo, en: a.en ? a.en.v : 0, sp: a.sp ? a.sp.v : 0, adz: !!a._adZero, dex: !!m.dex || (M.livre && m.dexR !== rod()) };
        f.pago = e.impExtra && oT(a, "magoimperial") ? (oP(a, "magoimperial") ? custoImp(a) : 15) : 0;
        if (f.pago && a.en.v < f.pago) f.pago = 0;
        const ant = [HAB, SEG, EXEC, EMENDA];
        const H = (HAB = { a: a.id, alvo: alvo && alvo.id, hemo, pacto: !!a.pactoX, sub: !!temX(a, "Subjugamento Imperial") || (f.pago > 0 && oF(a, "magoimperial")) });
        m.gasto = f.custo;
        vigia(a);
        const ofe = /^(Dano|DOT|Debuff|Ataque extra)$/.test(tipo), em = !rep && emenda(a, "hab");
        if (!rep && ofe) { SEG = EXEC = 0; abreAssassino(a, alvo); }
        if (em) EMENDA = 1;
        if (custo > 0) { /^Debuff/.test(h.tipo || "") && mel(a, "magoilusionista", "barato", alvo); /^DOT/i.test(h.tipo || "") && mel(a, "motoqueira", "barato", alvo); } // uso único é gasto agora
        let r;
        try { r = eh0.apply(this, arguments); }
        finally { [HAB, SEG, EXEC, EMENDA] = ant; FIM.push(() => { const x = novo(a); x.ori41 && delete x.ori41.gasto; }); }
        try { const x = novo(a); if (!rep && num(x.orbSpellN) > spell0) posHab(x, h, f, H, { tipo, ofe, em, n: alvos.length, acertos: acertos.map(novo), alvo: novo(alvo) }); } catch (x) { console.warn("origem41 habilidade", x); }
        return r;
      });
    };
    function posHab(a, h, f, H, x) {
      const m = m41(a), t = x.alvo, ini = x.acertos.filter((c) => c.lado !== a.lado);
      if (oT(a, "magoselvagem")) {
        const id = "magoselvagem", v = mel(a, id, "casca", t); v && daEsc(a, a, v, rot(a));
        f.custo >= 30 && E(a, id, "cara", t, f.custo);
        f.custo > 0 && f.en > 0 && f.en - f.custo <= 0 && E(a, id, "limite", t);
      }
      if (f.adz && !a._adZero) E(a, "mutante", "gasta", t);
      if (oT(a, "herancacosmica")) {
        const id = "herancacosmica", c = clsO(a);
        if (/duel/.test(c) && /^(Dano|Ataque extra)$/.test(h.tipo || "")) { const v = mel(a, id, "forte", t); if (v) { const nm = rot(a); cura(a, a, v, nm); oP(a, id) && daEn(a, v, nm); } sinal(a, t); }
        if (/vanguard/.test(c) && x.tipo === "Ataque extra") sinal(a, t);
      }
      if (H.hemo) { m.hemoR = rod(); E(a, "magohemomante", "paga", t); }
      if (oT(a, "magoimperial")) {
        const id = "magoimperial";
        if (H.sub && ini.length) { const v = mel(a, id, "area", t), o = v && perto(a, ini); o && fere(a, o, v, null, rot(a)); }
        if (f.pago > 0) { m.pago = num(m.pago) + 1; m.pagoR = rod(); const v = Math.min(f.pago, mel(a, id, "volta", t)); if (v) { a.en.v += v; log(rot(a) + ": " + v + " de energia volta para " + a.nome + "."); } E(a, id, "paga", t); }
      }
      if (H.pacto && !a.pactoX) {
        const id = "bruxa";
        m.pacto = num(m.pacto) + Math.max(0, f.sp - (a.sp ? a.sp.v : 0));
        let v = mel(a, id, "cura", t); v && cura(a, a, v, rot(a));
        v = mel(a, id, "escudo", t); v && daEsc(a, a, v, rot(a));
        E(a, id, "sela", t);
      }
      if (/^(Dano|Ataque extra)$/.test(x.tipo) && x.n === 1 && ini.length === 1) E(a, "assassino", "unico", t);
      if (oP(a, "desperto")) {
        const id = "desperto";
        if (num(h.custo) > 0) { const v = mel(a, id, "regen", t); v && daEn(a, v, rot(a)); E(a, id, "regen", t); }
        if (f.dex) { delete m.dex; m.dexR = rod(); const v = mel(a, id, "combo", t); if (v) { m.um2 = num(m.um2) + v; log(rot(a) + ": +" + v + " no próximo ataque básico."); } E(a, id, "extra", t); }
      }
      if (fav(a, "Caos")) favor(a, t);
      if (num(h.custo) > 0) { const s = astroDe(a); if (s && trilhaOf(s) === "dj") tocou(s, t, 1); }
      m.habN = num(m.habN) + 1;
      if (oT(a, "mordidaradioativa")) combo(a, !x.ofe || ini.length > 0, x.em, t);
    }

    const debuffs = (c) => (c.ef || []).filter((e) => e.g === "d" && !e.inf).length;
    const ec0 = executarCura0;
    executarCura0 = function (e) {
      const a = e && C(e.de);
      if (!souMestre || !a || a.lado !== "a" || a.inv) return ec0.apply(this, arguments);
      return acao(() => {
        const L = (e.alvos || []).map(C).filter(Boolean), id = "herancacosmica", ant = HCF, tipo = e.tipo;
        const F = L.map((c) => ({ id: c.id, hp: c.hp.v, deb: debuffs(c), vivo: c.hp.v > 0 }));
        const hc = tipo === "hp" && oT(a, id) && /curand/.test(clsO(a)) && (oP(a, id) ? !!a._hcDobro : !!a._hcF && L.some((c) => c.id !== a.id));
        HCF = hc ? 1 : 0;
        let r;
        try { r = ec0.apply(this, arguments); } finally { HCF = ant; }
        try { posCura(novo(a), tipo, F, hc); } catch (x) { console.warn("origem41 apoio", x); }
        return r;
      });
    };
    function posCura(a, tipo, F, hc) {
      const L = F.map((f) => ({ f, c: C(f.id) })).filter((x) => x.c), outros = L.filter((x) => x.c.id !== a.id);
      if (hc) sinal(a, null);
      if (tipo === "esc" && oT(a, "magoconstrutor") && outros.length) {
        const id = "magoconstrutor", v = oP(a, id) ? mel(a, id, "escudo") : 0, nm = v && rot(a);
        v && outros.forEach((x) => daEsc(a, x.c, v, nm));
        const q = mel(a, id, "mais") * outros.length, nq = q && rot(a), c = q && recCt(a, id, "rocha");
        if (c) { mudaCt(a, c, q, true); log(nq + ": +" + q + " Rochas Arcanas (" + valCt(a, c) + ")."); }
      }
      L.forEach(({ f, c }) => {
        if (tipo === "hp" && oT(c, "armabiologica") && f.vivo) { // a cura da ficha entra direto na vida, sem passar por aplicarCura
          if (c.hp.v > f.hp) { const v = momento(() => mel(c, "armabiologica", "cura")); if (v) { c.hp.v += v; log(rot(c) + ": +" + v + " na cura recebida."); } }
          viuExtra(c, f.hp);
        }
        if (/^(hp|sp)$/.test(tipo) && oT(c, "condenado")) {
          if (c.id === a.id) { const v = mel(c, "condenado", "auto"); if (v) { log(rot(c) + ":"); aplicarCura(c, v, tipo); } E(c, "condenado", "autocura", null); }
          else { const v = momento(() => mel(c, "condenado", "recusa")); v && daEn(c, v, rot(c)); E(c, "condenado", "recusa", a); }
        }
      });
      if (tipo === "hp" && oP(a, "cavaleirosdeesmeralda")) {
        const id = "cavaleirosdeesmeralda", v = outros.length ? mel(a, id, "en") : 0, limpos = L.filter(({ f, c }) => debuffs(c) < f.deb);
        v && daEn(a, v * outros.length, rot(a));
        if (limpos.length) {
          if (mel(a, id, "limpa")) limpos.forEach(({ c }) => { const i = c.ef.findIndex((x) => x.g === "d" && !x.inf); if (i >= 0) { log(rot(a) + ": " + c.nome + " também perde " + c.ef[i].nome + "."); c.ef.splice(i, 1); } });
          limpos.forEach(({ c }) => E(a, id, "limpa", c));
        }
      }
    }

    const ut0 = usarTalento;
    usarTalento = function (a, t, alvo) {
      if (!souMestre || !a || !t || a.lado !== "a" || a.inv) return ut0.apply(this, arguments);
      return acao(() => {
        const passivo = t.tipo === "passivo", c = t.custo ? ctDe(a, t.ct) : null, antes = c ? valCt(a, c) : 0, em = !passivo && emenda(a, "bas"), semVez = oP(a, "visitante") && !minha(a);
        const eng = !!t.eng && !passivo && oT(a, "engenheiro"), ant = [ENG, HIT], red = valor(a, "cavaleirosdeesmeralda", "red");
        if (eng) { ENG = a.id; const v = mel(a, "engenheiro", "dano", alvo, 1); if (v) HIT = { lado: a.lado, mais: v, n: 1, v: new Set(), direto: 1 }; }
        let r;
        try { r = ut0.apply(this, arguments); } finally { [ENG, HIT] = ant; }
        try {
          const x = novo(a), t2 = novo(alvo) || null;
          if (passivo || (c && valCt(x, c) >= antes)) return r;
          if (eng) {
            const id = "engenheiro", ct = recCt(x, id, "sucata"), v = mel(x, id, "devolve", t2), nm = v && rot(x);
            if (v && ct) { mudaCt(x, ct, v, true); log(nm + ": " + v + " de Sucata volta (" + valCt(x, ct) + ")."); }
            const s = mel(x, id, "escudo", t2); s && daEsc(x, x, s, rot(x));
            E(x, id, "monta", t2);
          }
          if (c && oT(x, "magnata") && /^fundos/.test(nt(c.n))) {
            const id = "magnata", v = mel(x, id, "troco", t2), nm = v && rot(x);
            if (v) { mudaCt(x, c, v, true); log(nm + ": " + v + " de volta para o caixa (" + valCt(x, c) + ")."); }
            E(x, id, "servico", t2);
          }
          if (oT(x, "magnata") && /^contratacao/.test(nt(t.base || t.nome))) E(x, "magnata", "contrata", t2);
          // Humanidade: a quarta redução da rodada só sai com a melhoria
          if (oP(x, "cavaleirosdeesmeralda") && red >= 3 && !jaFoi(x, "red4")) {
            const id = "cavaleirosdeesmeralda", q = (x.cdw || []).filter((d) => d.r > 0 && nt(d.nome) !== nt(t.nome)).sort((k, d) => d.r - k.r)[0];
            if (q && mel(x, id, "reduz")) { umaVez(x, "red4"); q.r--; log(rot(x) + ": a recarga de " + q.nome + " cai mais 1."); E(x, id, "reduz", null); }
          }
          semVez && E(x, "visitante", "fora", t2);
          oT(x, "mordidaradioativa") && combo(x, true, em, t2);
        } catch (e) { console.warn("origem41 talento", e); }
        return r;
      });
    };

    /* ==================== desvio e ilusão ==================== */
    const pe0 = posErro;
    posErro = function (at, df, res) {
      const ant = LAMP;
      if (souMestre && at && df && res && res.esquivou && oT(df, "magodatormenta")) LAMP = { at: at.id, df: df.id };
      let r;
      try { r = pe0.apply(this, arguments); } finally { LAMP = ant; }
      try { if (souMestre && df && res && res.esquivou && fav(df, "Liberdade")) favor(df, at); } catch (e) {}
      return r;
    };
    const ud0 = usarReacaoDef;
    usarReacaoDef = function (n, id) {
      const at = UI.atk && C(UI.atk.de), r = ud0.apply(this, arguments);
      try {
        const d = C(id);
        if (souMestre && n === "Ilusão" && d && at) { const v = momento(() => mel(d, "magoilusionista", "espelho", at)); v && fereSp(d, at, v, rot(d)); E(d, "magoilusionista", "ilusao", at); }
      } catch (e) { console.warn("origem41 ilusão", e); }
      return r;
    };

    /* ==================== ações próprias de cada origem ==================== */
    const me0 = melodia;
    melodia = function (a, e) {
      if (!souMestre || !a) return me0.apply(this, arguments);
      const id = "magobardo", k = melodiaAtual(a)[0], K = { guerra: "guerra", vital: "vital", serenidade: "seren", inspiracao: "insp", solene: "solene" }[k];
      const t = ((e && e.alvos) || []).map((x) => C(x.id)).find((c) => c && c.lado !== a.lado && vivo(c)) || inis(a)[0] || null;
      const mal = (r) => grupo(a).filter((c) => c[r] && c[r].m).sort((x, y) => x[r].v / x[r].m - y[r].v / y[r].m)[0];
      const cliente = K === "vital" ? mal("hp") : K === "seren" ? mal("sp") : null;
      if ((K === "guerra" && !t) || (/^(vital|seren)$/.test(K) && !cliente)) return me0.apply(this, arguments); // não há para quem tocar
      return momento(() => {
        const v = mel(a, id, K, t), nm = v ? rot(a) : "", ant = HIT, m = m41(a), ult = m.ult;
        if (K === "guerra" && v) { HIT = { lado: a.lado, t: t.id, mais: v, n: 1, v: new Set() }; log(nm + ": +" + v + " de dano na Melodia de Guerra."); }
        let r;
        try { r = me0.apply(this, arguments); } finally { HIT = ant; }
        if (v) {
          if (K === "vital") cura(a, novo(cliente), v, nm);
          if (K === "seren") daSp(novo(cliente), v, nm);
          if (K === "insp") { grupo(a).forEach((c) => { const x = temX(c, "Ritmo de Inspiração"); if (x) x.ac = num(x.ac) + v; }); log(nm + ": +" + v + " nas rolagens do grupo."); }
          if (K === "solene") grupo(a).filter((c) => c.id !== a.id).forEach((c) => daEn(c, v, nm));
        }
        m.mel = m.mel || []; m.mel.includes(k) || m.mel.push(k);
        m.ult = k; m.melR = rod();
        E(a, id, "toca", t); ult && ult !== k && E(a, id, "troca", t); E(a, id, K, t);
        return r;
      });
    };
    const mx0 = mecExec;
    mecExec = function (a, o) {
      if (!souMestre || !a || !o || a.lado !== "a") return mx0.apply(this, arguments);
      return acao(() => {
        const simb = oT(a, "parasita") && simbAtiva(a), poc = valor(a, "magoalquimista", "pocao"), mis = valor(a, "ciborgue", "missil"), ant = HIT;
        const alvo = C(o.alvo) || a, bebe = o.k === "pocao" && o.tipo === "venenosa" && oF(a, "magoalquimista") && alvo.lado === a.lado ? inis(a)[0] : alvo;
        if (o.k === "misseis" && mis) { const c = mel(a, "ciborgue", "cada", bebe) * mis, nc = c && rot(a), s = mel(a, "ciborgue", "salva", bebe); if (c + s) { HIT = { lado: a.lado, mais: c + s, n: 1, v: new Set() }; log((nc || rot(a)) + ": +" + (c + s) + " de dano nos mísseis."); } }
        let r;
        try { r = mx0.apply(this, arguments); } finally { HIT = ant; }
        try {
          const x = novo(a);
          if (o.k === "forma" && oT(x, "parasita") && simbAtiva(x) !== simb) {
            const id = "parasita", v = mel(x, id, "troca"); v && daEsc(x, x, v, rot(x));
            if (simbAtiva(x)) m41(x).simbDe = rod(); else delete m41(x).simbDe;
            E(x, id, simb ? "volta" : "entra", perto(x));
          }
          if (o.k === "misseis" && mis && !valor(x, "ciborgue", "missil")) { guarda(x, recCt(x, "ciborgue", "missil").key, mis); E(x, "ciborgue", "dispara", novo(bebe), mis); }
          if (o.k === "pocao" && valor(x, "magoalquimista", "pocao") < poc) {
            const id = "magoalquimista", t = novo(bebe), meuL = !!t && t.lado === x.lado, ven = o.tipo === "venenosa";
            guarda(x, recCt(x, id, "pocao").key, poc);
            let v = ven ? 0 : mel(x, id, "forte", t);
            if (v && t) { if (o.tipo === "doida") daEn(t, v, rot(x)); else if (o.tipo === "euforica") daSp(t, v, rot(x)); else cura(x, t, v, rot(x)); }
            if (ven && t && !meuL) { v = mel(x, id, "veneno", t); v && fere(x, t, v, null, rot(x)); }
            if (meuL && t.id !== x.id) { v = mel(x, id, "dono", t); v && cura(x, x, v, rot(x)); }
            if (meuL) { v = mel(x, id, "escudo", t); v && daEsc(x, t, v, rot(x)); }
            E(x, id, "usa", t);
          }
        } catch (e) { console.warn("origem41 mec", e); }
        return r;
      });
    };
    const ex0 = execPas2;
    execPas2 = function (a, k, n) {
      a = novo(a);
      if (!souMestre || !a) return ex0.apply(this, arguments);
      if (k === "runaen") return acao(() => trocaRunas(a, n));
      return acao(() => {
        const arm = naArm(a), ant = HIT;
        if (k === "boom" && a.armQuebrada && !a.armBoom) { const v = mel(a, "armaduratecnologica", "boom"); if (v) { HIT = { lado: a.lado, mais: v, n: 99, v: new Set() }; log(rot(a) + ": +" + v + " na Autodestruição."); } }
        let r;
        try { r = ex0.apply(this, arguments); } finally { HIT = ant; }
        try {
          if (k === "perito" && oT(a, "detetive")) {
            const id = "detetive", nomes = new Set(), g = (q) => { const v = mel(a, id, q); v && nomes.add(NOMES); return v; }, d = g("dano"), u = g("dura"), c = g("acerto");
            grupo(a).forEach((x) => { const e = temX(x, "Perito Criminal"); if (!e) return; if (d) e.dmg = String(num(e.dmg) + d); if (u) e.dur += u; if (c) e.ac = num(e.ac) + c; });
            if (nomes.size) log("Passiva " + [...nomes].join(" e ") + " (" + a.nome + "): Perito Criminal com " + [d ? "+" + d + " de dano" : "", c ? "+" + c + " de acerto" : "", u ? "+" + u + " rodada" : ""].filter(Boolean).join(", ") + ".");
            const s = mel(a, id, "escudo"); if (s) { const nm = rot(a); grupo(a).forEach((x) => daEsc(a, x, s, nm)); }
            m41(a).ponto = num(m41(a).ponto) + 1;
            E(a, id, "aponta", perto(a));
          }
          if (k === "armadura" && naArm(a) !== arm) {
            const id = "armaduratecnologica";
            if (!arm && !jaFoi(a, "placas")) { const v = mel(a, id, "placas"); if (v) { umaVez(a, "placas"); daEsc(a, a, v, rot(a)); } }
            E(a, id, arm ? "sai" : "entra", perto(a));
          }
        } catch (e) { console.warn("origem41 ação", e); }
        return r;
      });
    };
    const cv0 = converter;
    converter = function (a, k) {
      const r = cv0.apply(this, arguments);
      try {
        const id = { hemo: "magohemomante", bio: "armabiologica" }[k];
        if (souMestre && r === true && id && oT(a, id)) {
          if (!jaFoi(a, "conv_" + id)) { const v = momento(() => mel(a, id, "conv")); if (v) { umaVez(a, "conv_" + id); cura(a, a, v, rot(a)); } }
          E(a, id, "converte", null);
        }
      } catch (e) { console.warn("origem41 conversão", e); }
      return r;
    };
    const rj0 = rajada;
    rajada = function (a) {
      if (!souMestre || !a) return rj0.apply(this, arguments);
      return acao(() => {
        const id = "magohemomante", t = perto(a), v = valor(a, id, "sangue") >= 5 ? mel(a, id, "rajada", t) : 0, ant = HIT;
        if (v) { HIT = { lado: a.lado, mais: v, n: 99, v: new Set() }; log(rot(a) + ": +" + v + " na Rajada Sanguínea."); }
        let r;
        try { r = rj0.apply(this, arguments); } finally { HIT = ant; }
        if (r === true) {
          const x = novo(a), h = mel(x, id, "dreno", t); h && cura(x, x, h, rot(x));
          const s = mel(x, id, "sobra", t), nm = s && rot(x), c = s && recCt(x, id, "sangue"); if (c) { mudaCt(x, c, s, true); log(nm + ": " + s + " de sangue continua guardado."); }
          E(x, id, "rajada", t);
        }
        return r;
      });
    };
    const gd0 = gastarDobra;
    gastarDobra = function (a, k, idT) {
      if (!souMestre || !a) return gd0.apply(this, arguments);
      return acao(() => {
        const r = gd0.apply(this, arguments);
        if (r === true) {
          const x = novo(a), id = "visitante", t = C(idT) || x, bom = t.lado === x.lado ? t : x;
          let v = mel(x, id, "cura"); v && cura(x, bom, v, rot(x));
          v = mel(x, id, "escudo"); v && daEsc(x, bom, v, rot(x));
          v = mel(x, id, "golpe"); v && fere(x, perto(x), v, null, rot(x));
          E(x, id, "gasta", t);
        }
        return r;
      });
    };
    const sb0 = sobrecarga;
    sobrecarga = function (a, para) {
      if (!souMestre || !a) return sb0.apply(this, arguments);
      return acao(() => {
        const r = sb0.apply(this, arguments);
        if (r === true) {
          const x = novo(a), id = "portadordereliquia", t = C(para), e = t && temX(t, "Sobrecarga"), v = e ? mel(x, id, "carga") : 0;
          if (v) { e.dmg = String(num(e.dmg) + v); e.dmgHab = num(e.dmgHab) + v; log(rot(x) + ": Sobrecarga com +" + v + " de efeito."); }
          const g = mel(x, id, "guarda"), nm = g && rot(x), c = g && recCt(x, id, "pulso"); if (c) { mudaCt(x, c, g, true); log(nm + ": " + valCt(x, c) + " Pulsos ficam na Relíquia."); }
          E(x, id, "sobrecarga", t);
        }
        return r;
      });
    };
    const iv0 = invocar;
    invocar = function (a, nome) {
      const i = iv0.apply(this, arguments);
      try {
        if (!souMestre || !i || !a || a.lado !== "a") return i;
        const mais = (id, k) => { const v = momento(() => mel(a, id, k)); if (v) { i.hp.m += v; i.hp.v += v; } };
        if (oT(a, "magoinvocador")) { mais("magoinvocador", "hp"); const v = momento(() => mel(a, "magoinvocador", "esc")); if (v) i.esc = (i.esc || 0) + v; }
        if (ENG === a.id) { i.eng41 = 1; mais("engenheiro", "hp"); }
        if (oT(a, "magnata") && (i.mg || nome === "Minion contratado")) mais("magnata", "hp");
        if (ehVinha(i) && oT(a, "magodruida")) {
          mais("magodruida", "hp");
          if (!jaFoi(a, "bote") && momento(() => mel(a, "magodruida", "bote"))) { umaVez(a, "bote"); const nm = rot(a); depois(() => { const v = novo(i); if (vivo(v) && inis(a).length) { log(nm + ": a vinha já nasce atacando."); agirInv(v, novo(a), true); } }); }
          E(a, "magodruida", "nasce", null);
        }
      } catch (e) { console.warn("origem41 invocar", e); }
      return i;
    };
    const ai0 = agirInv;
    agirInv = function (i) {
      const d = i && i.inv && donoDe(i);
      if (!souMestre || !d || d.lado !== "a") return ai0.apply(this, arguments);
      const g = { c: i.curaInv, v: i.mgVal };
      let r;
      try {
        let c = i.curaInv && oT(d, "magoinvocador") ? momento(() => mel(d, "magoinvocador", "cura")) : 0;
        if (oT(d, "magnata") && /^(cur|def|van)$/.test(i.mg || "")) {
          const v = momento(() => mel(d, "magnata", "minion")), nm = v && rot(d);
          if (v && i.mg === "cur") c += v;
          if (v && i.mg === "def") i.mgVal = num(i.mgVal) + v;
          if (v && i.mg === "van") depois(() => daEsc(d, novo(d), v, nm));
        }
        if (c && i.curaInv) i.curaInv = i.curaInv + "+" + c;
        r = ai0.apply(this, arguments);
      } finally { i.curaInv = g.c; if (g.v != null) i.mgVal = g.v; }
      if (r) E(d, "magoinvocador", "age", perto(d));
      return r;
    };
    const dp0 = definirPresa;
    definirPresa = function (a, id) {
      const ant = a && (novo(a) || {}).presa, r = dp0.apply(this, arguments);
      try { const x = novo(a); if (souMestre && x && x.presa === id && ant !== id) E(x, "cacador", "marca", C(id)); } catch (e) {}
      return r;
    };
    const rh0 = r17Hunter;
    r17Hunter = function (e) {
      const r = rh0.apply(this, arguments);
      try {
        if (souMestre && e) todos().filter((c) => ehCacador(c) && vivo(c) && c.presa === e.id && c.id !== e.id).forEach((c) => {
          const v = momento(() => mel(c, "cacador", "cresce", e)), nm = v && rot(c);
          if (v && c.pos !== "tras") { const k = recCt(c, "cacador", "bonus"); if (k) { mudaCt(c, k, v, true); log(nm + ": +" + v + " no Bônus da presa (" + valCt(c, k) + ")."); } }
          else if (v) { grupo(c).forEach((x) => { const f = temX(x, "Caçada de " + c.nome); if (f) f.dmg = String(num(f.dmg) + v); }); log(nm + ": +" + v + " na Caçada do grupo."); }
          E(c, "cacador", "age", e);
        });
      } catch (x) { console.warn("origem41 presa", x); }
      return r;
    };

    /* ---------- Sinal Cósmico, trilha do Astro e Favor Divino: contam uma vez por rodada ---------- */
    function umaPeca(a, id, k, t, fn) { // peça "uma vez por rodada": só marca a rodada se alguém tem a peça
      const c = id + "_" + k;
      if (jaFoi(a, c)) return;
      const v = mel(a, id, k, t);
      if (!v) return;
      umaVez(a, c);
      const nm = rot(a);
      depois(() => fn(v, nm));
    }
    function sinal(a, t) {
      a = novo(a);
      const id = "herancacosmica", m = m41(a);
      if (m.sinalR !== rod()) { m.sinalR = rod(); m.sinal = num(m.sinal) + 1; }
      umaPeca(a, id, "aliado", t, (v, nm) => cura(a, ferido(a), v, nm));
      umaPeca(a, id, "escudo", t, (v, nm) => daEsc(a, novo(a), v, nm));
      umaPeca(a, id, "en", t, (v, nm) => daEn(novo(a), v, nm));
      umaPeca(a, id, "golpe", t, (v, nm) => fere(a, perto(a), v, null, nm));
      E(a, id, "sinal", t && t.lado !== a.lado ? t : null);
    }
    function tocou(a, t, gastaM) {
      a = novo(a);
      const m = m41(a);
      gastaM && mel(a, "astro", "trilha", t); // DJ e Clássico: o bônus já entrou no custo ou no dano
      if (m.showR !== rod()) { m.showR = rod(); m.show = num(m.show) + 1; }
      umaPeca(a, "astro", "palco", t, (v, nm) => daEsc(a, novo(a), v, nm));
      E(a, "astro", "trilha", t && t.lado !== a.lado ? t : null);
    }
    const fa0 = fasAtivar;
    fasAtivar = function (a) {
      if (!souMestre || !a) return fa0.apply(this, arguments);
      TRILHA++;
      try {
        let r = fa0.apply(this, arguments);
        if (r > 0) { const g = Math.min(r, mel(a, "astro", "guarda")), c = g && recCt(a, "astro", "fa"); if (c) { a.ac[c.key] = num(a.ac[c.key]) + g; log(rot(a) + ": " + g + " Fãs continuam na plateia."); } }
        const v = mel(a, "astro", "trilha"); if (v) { r = num(r) + v; log(rot(a) + ": trilha com +" + v + "."); }
        return r;
      } finally { TRILHA--; }
    };
    function favor(a, t) {
      a = novo(a);
      const m = m41(a);
      if (m.favR !== rod()) { m.favR = rod(); m.fav = num(m.fav) + 1; }
      umaPeca(a, "devoto", "manto", t, (v, nm) => daEsc(a, novo(a), v, nm));
      E(a, "devoto", "favor", t && t.lado !== a.lado ? t : null);
    }
    const dv0 = devGanha;
    devGanha = function (a, n, motivo, tal) {
      a = novo(a);
      if (!souMestre || !a || !oP(a, "devoto") || !(n > 0) || emJulg(a)) return dv0.apply(this, arguments);
      const id = "devoto", v = motivo === "talento" ? mel(a, id, "talento") : 0;
      if (v) { log(rot(a) + ": +" + v + " de Devoção no talento."); n += v; }
      const antes = valor(a, id, "dev"), r = dv0.call(this, a, n, motivo, tal);
      try {
        const x = novo(a);
        E(x, id, "ganha", null, n);
        if (antes < 15 && antes + n >= 15) { guarda(x, recCt(x, id, "dev").key, 15); const g = mel(x, id, "graca"); if (g) { const nm = rot(x); grupo(x).forEach((c) => cura(x, c, g, nm)); } E(x, id, "julg", perto(x)); }
      } catch (e) { console.warn("origem41 devoção", e); }
      return r;
    };
    const tf0 = tempoFavor;
    tempoFavor = function (a) {
      const x = novo(a), age = !!x && x.tempoR !== rod() && (x.cdw || []).some((c) => c.r > 0), r = tf0.apply(this, arguments);
      try { if (souMestre && age) { const v = mel(x, "devoto", "favor"); v && daEn(x, v, rot(x)); favor(x, null); } } catch (e) {}
      return r;
    };
    const cr0 = carregaRec;
    carregaRec = function (a) {
      const c = souMestre && a && recCt(a, "receptaculo", "energ"), antes = c ? valCt(a, c) : 1, r = cr0.apply(this, arguments);
      if (c && !antes && valCt(a, c)) E(a, "receptaculo", "energiza", null);
      return r;
    };
    const gc0 = ganhaCorrupcao;
    ganhaCorrupcao = function (a) {
      const id = "andarilho", c = souMestre && a && recCt(a, id, "cor"), antes = c ? valCt(a, c) : 0, r = gc0.apply(this, arguments);
      try { if (c && valCt(a, c) > antes) { const v = momento(() => mel(a, id, "fundo")), nm = v && rot(a); if (v) { mudaCt(a, c, v, true); log(nm + ": +" + v + " de Corrupção (" + valCt(a, c) + ")."); } } } catch (e) {}
      return r;
    };
    // DoTs que a moto reforça
    function roncou(alvo) { try { bd0(alvo).forEach((x) => { mel(x.c, "motoqueira", "dot", alvo); E(x.c, "motoqueira", "ronco", alvo); }); } catch (e) {} }
    const tk0 = aplicarTick;
    aplicarTick = function (k) {
      let x = null;
      try { x = souMestre ? lembretes(atual()).find((e) => e.k === k) : null; } catch (e) {}
      const r = tk0.apply(this, arguments);
      try { if (x && x.t && x.t.bonus && !x.t.dom) roncou(x.c); if (x && x.e && x.e.favMorte) { const d = C(x.e.favMorte); d && favor(d, x.c); } } catch (e) {}
      return r;
    };
    const fd0 = forcarDots;
    forcarDots = function (t) {
      const tem = souMestre && t && (t.ef || []).some((e) => ehDot(e)), r = fd0.apply(this, arguments);
      if (tem) roncou(t);
      return r;
    };

    /* ==================== turnos e rodadas ==================== */
    const rg0 = registrar;
    registrar = function (e, o) {
      const r = rg0.apply(this, arguments);
      try {
        if (!souMestre || !e || !o || !o.cat) return r;
        const a = novo(e);
        if (o.k === "desperto") m41(a).dex = 1;
        if (o.cat === "livre" || a.lado !== "a") return r;
        momento(() => {
          const s = astroDe(a);
          if (s) {
            const tr = trilhaOf(s), fr = astroFrag(s);
            if (/^(pop|idol)$/.test(tr) && (fr ? !a.inv : a.id === s.id)) {
              if (fr) { const v = mel(s, "astro", "trilha"); if (v) tr === "pop" ? cura(s, a, v, rot(s)) : daEn(a, v, rot(s)); }
              tocou(s, null);
            }
            if (tr === "rock" && !a.inv && inis(s).length) tocou(s, perto(s));
          }
          if (a.inv) return;
          if (oP(a, "herancacosmica") && /vanguard/.test(clsO(a))) { const v = mel(a, "herancacosmica", "forte"); v && cura(a, a, v, rot(a)); sinal(a, null); }
          if (fav(a, "Vida")) { const v = mel(a, "devoto", "favor"); if (v) { const nm = rot(a); grupo(a).forEach((c) => cura(a, c, v, nm)); } favor(a, null); }
          if (fav(a, "Criação")) { const v = mel(a, "devoto", "favor"); v && daEn(a, v, rot(a)); favor(a, null); }
          if (oF(a, "desperto") && num(a.espirito) > 0) { const v = mel(a, "desperto", "agir"); v && daEn(a, v, rot(a)); E(a, "desperto", "regen", null); }
        });
      } catch (x) { console.warn("origem41 registrar", x); }
      return r;
    };
    const au0 = autoContadores;
    autoContadores = function (e) {
      const r = au0.apply(this, arguments);
      try { if (souMestre && e && e.lado === "a" && !e.inv) grupo(e).forEach((c) => { if (oP(c, "parasita") && !simbAtiva(c)) { const v = momento(() => mel(c, "parasita", "base")); v && daEn(c, v, rot(c)); } }); } catch (x) {}
      return r;
    };
    const cn0 = contadoresRodada;
    contadoresRodada = function () {
      FUNDO++;
      let r;
      try { r = cn0.apply(this, arguments); } finally { FUNDO--; }
      try { if (souMestre) grupoTodo().forEach((a) => { if (!oT(a, "magnata")) return; const v = momento(() => mel(a, "magnata", "rende")), nm = v && rot(a), c = v && recCt(a, "magnata", "fundo"); if (c) { mudaCt(a, c, v, true); log(nm + ": os Fundos rendem mais " + v + " (" + valCt(a, c) + ")."); } }); } catch (e) {}
      return r;
    };
    function formaEscudo(a) { const id = "supersoldado"; if (valor(a, id, "carga") > 0) { const v = mel(a, id, "escudo"); v && daEsc(a, a, v, rot(a)); E(a, id, "forma", perto(a)); } }
    const vz0 = inicioDaVez;
    inicioDaVez = function (a) {
      const r = vz0.apply(this, arguments);
      try {
        if (!souMestre || !a) return r;
        a = novo(a);
        // o combo de quem jogou antes termina quando a vez passa
        todos().forEach((c) => { const b = c.ori41 && c.ori41.cb; if (b && b.k !== chaveVez()) { b.n >= 2 && E(c, "mordidaradioativa", "fim", null); delete c.ori41.cb; } });
        if (a.lado !== "a" || a.inv || fora(a)) return r;
        momento(() => {
          let v;
          if (oP(a, "visitante")) { v = mel(a, "visitante", "en"); v && daEn(a, v, rot(a)); }
          if (oP(a, "supersoldado")) formaEscudo(a);
          if (oP(a, "magoinvocador")) { const n = minhasInv(a).length; v = n ? mel(a, "magoinvocador", "en") : 0; v && daEn(a, v * n, rot(a)); }
          if (oP(a, "mutanteespacial") && valor(a, "mutanteespacial", "rad") >= 5) { v = mel(a, "mutanteespacial", "en"); v && daEn(a, v, rot(a)); }
          grupo(a).forEach((c) => { if (c.id !== a.id && oP(c, "magobardo")) { const q = mel(c, "magobardo", "en"); q && daEn(c, q, rot(c)); } });
        });
      } catch (e) { console.warn("origem41 vez", e); }
      return r;
    };
    const pt0 = proximoTurno;
    proximoTurno = function () {
      const r = pt0.apply(this, arguments);
      try {
        const a = souMestre && atual();
        if (a && a.lado === "a" && !a.inv && !fora(a)) momento(() => {
          if (oF(a, "supersoldado")) formaEscudo(a);
          if (oP(a, "armaduratecnologica") && !naArm(a) && !a.armQuebrada && a.arma && a.arma.regen && a.en.v < a.en.m) { const v = mel(a, "armaduratecnologica", "recarga"); if (v) { a.en.v = Math.min(a.en.m, a.en.v + v); log(rot(a) + ": a recarga devolve mais " + v + " de energia."); } }
        });
      } catch (e) { console.warn("origem41 turno", e); }
      return r;
    };
    function onda(a) { // a Relíquia pulsa: energia, escudo e sanidade para o grupo
      const id = "portadordereliquia", e = mel(a, id, "onda"), ne = e && rot(a), s = mel(a, id, "escudo"), ns = s && rot(a), c = mel(a, id, "calma"), nc = c && rot(a);
      grupo(a).forEach((x) => { e && daEn(x, e, ne); s && daEsc(a, x, s, ns); c && daSp(x, c, nc); });
      E(a, id, "onda", null);
    }
    const ir0 = inicioDaRodada;
    inicioDaRodada = function () {
      const mom = {};
      souMestre && todos().forEach((a) => { if (a.mom) mom[a.id] = num(a.mom.v); });
      const r = ir0.apply(this, arguments);
      try {
        if (souMestre) grupoTodo().forEach((a) => momento(() => {
          let v;
          if (oP(a, "ocultista")) { v = mel(a, "ocultista", "rodada"); v && daEn(a, v, rot(a)); }
          if (oP(a, "semideus") && a.mom && num(a.mom.v) > mom[a.id]) { v = mel(a, "semideus", "sangue"); v && cura(a, a, v, rot(a)); E(a, "semideus", "volta", null); }
          if (oP(a, "portadordereliquia") && valor(a, "portadordereliquia", "pulso") > 0) onda(a);
        }));
      } catch (e) { console.warn("origem41 rodada", e); }
      return r;
    };
    const bx0 = fimDaRodadaPas;
    fimDaRodadaPas = function () {
      const r = bx0.apply(this, arguments);
      try { if (souMestre) grupoTodo().forEach((a) => { if (oP(a, "bruxa")) momento(() => { const v = mel(a, "bruxa", "calma"); v && daSp(a, v, rot(a)); }); }); } catch (e) {}
      return r;
    };
    const cf0 = passivasFimRodada;
    passivasFimRodada = function () {
      const r = cf0.apply(this, arguments);
      try { if (souMestre) todos().filter((a) => oP(a, "condenado") && a.hp.v > -a.hp.m).forEach((a) => momento(() => { const v = mel(a, "condenado", "rodada"); if (v) { const nm = rot(a); cura(a, a, v, nm); daEn(a, v, nm); } E(a, "condenado", "rodada", null); })); } catch (e) {}
      return r;
    };
    const fr0 = fimRodada;
    fimRodada = function () {
      try { if (souMestre) grupoTodo().forEach((a) => { if (oT(a, "magoconstrutor") && COND.magoconstrutor_esc(a)) momento(() => { const v = mel(a, "magoconstrutor", "en"); v && daEn(a, v, rot(a)); }); }); } catch (e) {}
      const r = fr0.apply(this, arguments);
      try {
        if (souMestre) grupoTodo().forEach((a) => momento(() => {
          let v;
          if (oP(a, "magoilusionista")) { v = mel(a, "magoilusionista", "veu"); if (v) { const nm = rot(a); grupo(a).forEach((c) => daSp(c, v, nm)); } }
          if (oT(a, "semideus")) { v = mel(a, "semideus", "aura"); v && cura(a, a, v, rot(a)); }
          if (oF(a, "portadordereliquia") && valor(a, "portadordereliquia", "pulso") > 0) onda(a);
        }));
      } catch (e) { console.warn("origem41 fim da rodada", e); }
      return r;
    };

    /* ---------- estados que mudam sozinhos: moto, momento e mísseis guardados ---------- */
    let VIG = 0;
    function vigia(a) {
      if (!souMestre || VIG || !a || a.inv || a.lado !== "a" || !(a.orig || []).some((o) => o && /^(motoqueira|semideus)$/.test(o.id))) return;
      VIG++;
      try {
        const m = m41(a);
        if (oT(a, "motoqueira")) {
          const p = pilotando(a);
          if (m.moto == null) m.moto = p;
          else if (m.moto !== p) {
            m.moto = p;
            if (p) E(a, "motoqueira", "volta", null);
            else if (!fora(a)) { depois(() => momento(() => { const v = mel(a, "motoqueira", "queda"); v && daEsc(a, novo(a), v, rot(a)); })); E(a, "motoqueira", "cai", quem() !== a ? quem() : null); }
          }
        }
        if (oT(a, "semideus") && a.mom) {
          const v = num(a.mom.v);
          if (m.mom != null && v < m.mom) { const g = momento(() => mel(a, "semideus", "gasto")); if (g) { m.momG = num(m.momG) + g; log(rot(a) + ": +" + g + " de dano no próximo ataque."); } }
          m.mom = v;
        }
      } finally { VIG--; }
    }
    const cm0 = commit;
    commit = function () {
      try {
        if (souMestre) {
          if (!dentro()) CONTA.clear();
          todos().forEach((a) => {
            if (a.inv || a.lado !== "a") return;
            vigia(a);
            if (a.missR != null && rod() > a.missR + 1 && oT(a, "ciborgue")) {
              const n = valor(a, "ciborgue", "missil"), g = n ? Math.min(n, momento(() => mel(a, "ciborgue", "guarda"))) : 0;
              if (g) { a.ac[recCt(a, "ciborgue", "missil").key] = g; a.missR = rod(); log(rot(a) + ": " + g + " de " + n + " Mísseis da Morte ficam para a próxima rodada."); }
            }
          });
        }
      } catch (e) { console.warn("origem41 commit", e); }
      return cm0.apply(this, arguments);
    };

    /* ==================== Ocultista: trocar Runas por energia (livro: 1 Runa = 5 de energia, a qualquer momento) ==================== */
    function trocaRunas(a, n) {
      const id = "ocultista", c = recCt(a, id, "runa"), tem = c ? valCt(a, c) : 0, q = Math.max(0, Math.min(tem, Math.floor(num(n)) || 1));
      if (!oT(a, id) || !q) return void log(a.nome + " não tem Runas do Oculto para trocar.");
      const v = mel(a, id, "troca"), nm = v && rot(a);
      mudaCt(a, c, -q, true);
      const o = a.en.v; a.en.v = ganhaEn(a, 5 * q);
      log(a.nome + " troca " + q + (q > 1 ? " Runas" : " Runa") + " do Oculto por " + (a.en.v - o) + " de energia (" + (valCt(a, c) === 1 ? "resta 1" : "restam " + valCt(a, c)) + ").");
      v && daEn(a, v * q, nm);
      E(a, id, "quebra", null, q);
    }
    const it0 = itensFolha;
    itensFolha = function (a) {
      const L = it0.apply(this, arguments);
      try { if (a && !a.inv && oT(a, "ocultista")) { const n = valor(a, "ocultista", "runa"); L.push({ g: "Livre", ico: "ᚱ", nome: "Trocar Runas por energia", sub: n + (n === 1 ? " Runa" : " Runas") + " · 5 de energia cada", d: { op: "pas2", k: "runaen" }, extra: n ? "" : "sem Runas", at: `data-o41runa="${a.id}"` }); } } catch (e) {}
      return L;
    };
    D.addEventListener("click", (ev) => {
      const b = ev.target.closest && ev.target.closest("[data-o41runa],[data-o41runaok]");
      if (!b) return;
      ev.preventDefault(); ev.stopImmediatePropagation();
      const a = C(b.dataset.o41runa || b.dataset.o41runaok);
      if (!a) return;
      if (b.dataset.o41runa) {
        const n = valor(a, "ocultista", "runa");
        try { fecharFolha(); } catch (e) {}
        if (!n) return;
        abrir(() => `<h3>Trocar Runas por energia</h3><p class="muted small">${esc(a.nome)} tem ${n} ${n > 1 ? "Runas" : "Runa"} do Oculto e ${a.en.v} de energia. Cada Runa devolve 5.</p><label class="fld"><span>Quantas Runas</span><input id="o41runaN" type="number" min="1" max="${n}" value="1"></label><div class="row"><button class="b pri" data-o41runaok="${a.id}">Trocar</button></div>`);
        UI.alvo = a.id;
        return;
      }
      const n = Math.max(1, Math.floor(num((D.getElementById("o41runaN") || {}).value)) || 1);
      UI.modal = null;
      if (souMestre) { execPas2(a, "runaen", n); commit(); render(); } else { pedir({ alvo: a.id, op: "pas2", k: "runaen", n }); UI.aviso = "Pedido enviado para a mesa."; render(); }
    }, true);

    /* ---------- painel da passiva: melhoria pronta e recurso para pagar ---------- */
    const pn0 = pasPainel;
    pasPainel = function (a) {
      let h = pn0.apply(this, arguments);
      try {
        if (!h || !a || a.inv) return h;
        let add = "";
        pasTodas(a).forEach((p) => {
          const L = fxDe(p).filter((f) => f.arm), o = p.v23 && p.v23.oriC;
          if (L.length) add += `<div class="pas-it2"><b>${esc(limpo(p.nome))}</b> <small>pronta para a próxima vez: ${esc(L.map((f) => (OP[f.k] || {}).tit || "").filter(Boolean).join(", "))}</small></div>`;
          if (o && !(resDe(o.id, o.rk) || {}).alvo) { const s = saldo(a, o.id, o.rk, null); if (s < o.n) add += `<div class="pas-it2"><b>${esc(limpo(p.nome))}</b> <small>${esc(falta(o, s))}</small></div>`; }
        });
        if (add) h = h.replace(/<\/div>\s*$/, add + "</div>");
      } catch (e) {}
      return h;
    };
    W.__origem41mesa = { mel, ativas, pecas, saldo, qtd, gera, prepara, m41, E, escala, vigia, OUVE,
      ferr: { depois, momento, acao, como, cura, fere, fereSp, daEsc, daEn, daSp, grupo, perto, ferido, vivo, novo, rot, limpo, gastou, jaFoi, umaVez, laminaDepois, paradaDe, ehPerm, fxDe, agora: () => ({ mom: MOM, atq: ATQ, hab: HAB, prof: PROF }) } };
    return true;
  }
  if (!instalar()) { const t = setInterval(() => { if (instalar()) clearInterval(t); }, 150); }
})();
