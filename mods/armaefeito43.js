/* Perdedores · V43 · efeitos da arma na mesa (relato da Aino, 29/12/2026).
   A Utilidade da arma compra buffs e debuffs, a ficha escreve "Efeitos: [Aumento de dano I] por 2 rodadas" e a mesa nunca lia isso.
   - Ataque básico que acerta: os debuffs vão no alvo e os buffs em você.
   - Cura ou escudo da arma: os buffs vão em quem recebeu.
   - Arma que não fere nem cura (Dança, livro: "+2 de UTL, mas não causa dano"): o ataque básico vira apoio.
     Você escolhe em quem vão os buffs; com debuffs, dança contra um inimigo (rola o acerto, sem dano).
   Também mostra, fora da vez, o que a origem deixa fazer a qualquer momento (trocar Runas por energia, por exemplo). */
(function () {
  "use strict";
  const W = window, D = document;
  const CACHE = new Map();
  // só o trecho de efeitos: a história e os aprimoramentos da arma não viram efeito
  function lidos(desc) {
    const t = String(desc || "");
    if (!CACHE.has(t)) {
      const m = t.match(/efeitos?\s*:\s*([\s\S]*)$/i), alvo = m ? m[1] : (t.match(/\[[^\]]+\][^.;\n\[]*/g) || []).join(". ");
      let L = [];
      try { L = alvo ? efeitosDaDesc(alvo.replace(/[\[\]]/g, " ").replace(/\s+/g, " ")) || [] : []; } catch (e) { console.warn("armaefeito43", e); }
      CACHE.set(t, L);
    }
    return CACHE.get(t);
  }
  const efs = (a) => (a && a.arma && a.lado === "a" && !a.inv ? lidos(a.arma.desc) : []);
  const danca = (a) => tipoA(a) === "danca";
  const apoio = (a) => !!a && !!a.arma && a.lado === "a" && !a.inv && tipoA(a) !== "familiar" && !(num(a.arma.c) > 0 || num(a.arma.s) > 0) && (danca(a) || (!(num(a.arma.d) > 0) && efs(a).length > 0));
  const nomes = (L) => L.map((e) => e.nome + (e.st > 1 ? " ×" + e.st : "")).join(", ");

  function instalar() {
    if (W.__armaefeito43) return true;
    if (!W.orbMesa || !["executarAtaque0", "executarCura0", "agirBasico", "htmlAcoes", "itensFolha", "painelBaixo", "tipoA", "addEfeito"].every((n) => typeof W[n] === "function")) return false;
    W.__armaefeito43 = 1;
    let AGORA = 0, SEMBONUS = 0;

    function aplica(a, alvos, g) {
      const L = efs(a).filter((e) => (g === "b") === (e.g === "b"));
      if (!L.length) return;
      const ant = AGORA;
      AGORA = 1;
      try {
        alvos.filter((t) => t && !fora(t)).forEach((t) => {
          log((a.arma.nome || "Arma") + " (" + a.nome + "): " + nomes(L) + " em " + t.nome + ".");
          L.forEach((e) => addEfeito(t, e.nome, e.g, e.ate ? 0 : e.dur, e.st, e.ate));
        });
        solene(a);
      } finally { AGORA = ant; }
    }
    // Ajuda Solene: "uma vez por combate, ao aplicar um buff ou debuff com a arma, ganha um turno extra"
    function solene(a) {
      const n = typeof aprT === "function" ? aprT(a, "Ajuda Solene") : 0;
      if (!n || a.ajudaUsada) return;
      a.ajudaUsada = true;
      ganhaExtra(a, 1);
      if (n < 3 && typeof efX === "function") efX(a, "Ajuda Solene", { dur: 1, conta: "t", semRegen: n === 1 ? 1 : 0 });
      log(a.nome + " ganha um turno extra (Ajuda Solene).");
    }

    const ea0 = executarAtaque0;
    executarAtaque0 = function (p) {
      const a = p && C(p.de), t = p && C(p.alvo), bas = !!a && !!t && (!p.acao || p.acao === "basico") && a.lado !== t.lado && !p._rr && !p._ent && !p._alc;
      if (!bas || !a.arma) return ea0.apply(this, arguments);
      const A = [...arguments];
      if (danca(a) && a.lado === "a" && !a.inv) A[0] = p = Object.assign({}, p, { dano: "" });
      const r = ea0.apply(this, A);
      try {
        const segundo = a.dupla && a.dupla.k === chaveVez() && a.dupla.n > 1 && typeof aprT === "function" && aprT(a, "Empunhadura Dupla") < 3;
        if (souMestre && p.ok && !segundo && efs(a).length) { aplica(C(a.id) || a, [C(t.id) || t], "d"); aplica(C(a.id) || a, [C(a.id) || a], "b"); }
      } catch (e) { console.warn("armaefeito43 ataque", e); }
      return r;
    };
    const cb0 = curaBonus;
    curaBonus = function () { return SEMBONUS ? 0 : cb0.apply(this, arguments); };
    const ec0 = executarCura0;
    executarCura0 = function (p) {
      const a = p && C(p.de), usa = !!a && !!a.arma && p.acao === "basico" && p.arma, so = usa && p.efeito43;
      if (!usa) return ec0.apply(this, arguments);
      const alvos = (p.alvos || []).map((x) => (x && x.id) || x);
      let r;
      if (so) { // apoio puro: gasta a ação e recupera a energia da arma, sem curar ninguém
        const antes = alvos.map((id) => { const c = C(id); return c && [id, c.esc || 0, c.hp.v]; }).filter(Boolean);
        SEMBONUS++;
        try { r = ec0.call(this, Object.assign({}, p, { tipo: "esc", val: "0" })); } finally { SEMBONUS--; }
        antes.forEach(([id, esc]) => { const c = C(id); if (c) c.esc = esc; });
      } else r = ec0.apply(this, arguments);
      try { if (souMestre && efs(a).length) aplica(C(a.id) || a, alvos.map((id) => C(id)), "b"); } catch (e) { console.warn("armaefeito43 cura", e); }
      return r;
    };

    /* ---------- tela ---------- */
    function modal(a) {
      const L = efs(a), B = L.filter((e) => e.g === "b"), Db = L.filter((e) => e.g !== "b"), ali = todos().filter((c) => c.lado === a.lado && !c.inv && !fora(c)), todosA = temA(a, "Irradiação");
      UI.alvo = a.id;
      abrir(() => `<h3>${esc(a.nome)}: ${esc(a.arma.nome || "arma")}</h3>
        ${L.length ? "" : `<p class="muted">Esta arma não tem efeitos escritos na ficha. Escolha os buffs dela na etapa Arma da criação e carregue a ficha de novo.</p>`}
        ${B.length ? `<p class="lbl">Buffs</p><p>${esc(nomes(B))}${todosA ? " em todos os aliados (Irradiação)" : ""}</p>${todosA ? "" : `<label class="fld"><span>Em quem</span><select id="ae43">${ali.map((c) => `<option value="${c.id}">${esc(c.nome)}${c.id === a.id ? " (você)" : ""}</option>`).join("")}</select></label>`}<div class="row"><button class="b pri" data-ae43="b|${a.id}">Usar em aliado</button></div>` : ""}
        ${Db.length ? `<p class="lbl">Debuffs</p><p>${esc(nomes(Db))}</p><div class="row"><button class="b dano" data-ae43="d|${a.id}">Usar contra um inimigo</button></div>` : ""}`);
    }
    const ab0 = agirBasico;
    agirBasico = function (a) { return apoio(a) ? modal(a) : ab0.apply(this, arguments); };
    W.addEventListener("click", (ev) => {
      const b = ev.target.closest && ev.target.closest("[data-ae43]");
      if (!b) return;
      ev.preventDefault(); ev.stopImmediatePropagation();
      const [k, id] = b.dataset.ae43.split("|"), a = C(id);
      if (!a) return;
      if (k === "d") return void mAtaque(a, null, "basico");
      const alvos = temA(a, "Irradiação") ? todos().filter((c) => c.lado === a.lado && !c.inv && !fora(c)).map((c) => c.id) : [(D.getElementById("ae43") || {}).value || a.id];
      const o = { de: a.id, tipo: "esc", acao: "basico", val: "0", alvos, arma: true, efeito43: 1 };
      UI.modal = null;
      if (souMestre || MODO !== "db") { executarCura(o); render(); } else pedir({ alvo: alvos[0], op: "cura", cura: o });
    }, true);
    const rotulo = (a) => { const L = efs(a); return apoio(a) ? (L.length ? "aplica " + nomes(L) : "não causa dano") : L.length ? nomes(L) : ""; };
    const ha0 = htmlAcoes;
    htmlAcoes = function (a) {
      const h = ha0.apply(this, arguments);
      try {
        const t = a && a.arma ? rotulo(a) : "";
        return t ? h.replace(/(<button class="acao bas3"[\s\S]*?<small>)([^<]*)/, (_, x, y) => (apoio(a) ? x.replace("ai-ataque", "ai-efeito") + esc(t) + (a.arma.regen ? " · recupera " + a.arma.regen + " de energia" : "") : x + y + " · " + esc(t))) : h;
      } catch (e) { return h; }
    };
    // o que vale a qualquer momento aparece também fora da vez
    const FORA = new Set(["Ação", "Talentos", "Invocações"]);
    const pb0 = painelBaixo;
    painelBaixo = function () {
      const h = pb0.apply(this, arguments);
      try {
        const a = !souMestre && typeof meu === "function" ? meu() : null, v = atual();
        if (!a || UI.painelFechado || (v && v.id === a.id) || fora(a) || !/<div class="pcorpo">/.test(h) || /acoes-vez/.test(h)) return h;
        const it = itensFolha(a).filter((i) => !FORA.has(i.g) && i.at && !i.extra && !(i.d && classificar(a, i.d).motivo));
        if (!it.length) return h;
        return h.replace('<div class="pcorpo">', `<div class="pcorpo"><div class="ae43-fora"><small>Fora da sua vez, você pode</small><div class="row">${it.map((i) => `<button class="b sm" ${i.at}>${esc((i.ico ? i.ico + " " : "") + i.nome)}</button>`).join("")}</div></div>`);
      } catch (e) { return h; }
    };
    const st = D.createElement("style");
    st.textContent = ".ae43-fora{padding:8px 10px;margin:0 0 8px;background:#fff3dc;color:#3b1d14;border-radius:6px}.ae43-fora small{display:block;font-weight:700;margin-bottom:5px}.ae43-fora .row{flex-wrap:wrap;gap:6px}.acoes-orig .lbl{color:#8a2b12!important}";
    D.head.appendChild(st);
    W.__armaefeito43api = { efs, apoio, modal, lidos };
    return true;
  }
  if (!instalar()) { let n = 0; const t = setInterval(() => { if (instalar() || ++n > 150) clearInterval(t); }, 200); }
})();
