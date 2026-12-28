/* V40 — Tipo Mental atua na sanidade.
   Guia: habilidades sem tipo de dano (Cura, Escudo e afins) ganham a opção "🧠 Mental"; Dano/DOT já têm Mental na lista.
   Mesa: habilidade Mental causa dano na sanidade, cura sanidade e dá escudo mental (absorve dano de sanidade).
   Alvo sem sanidade recebe no HP, como antes. */
(function () {
  const W = window, D = document;
  const n = (v) => { try { return num(v); } catch (e) { return +v || 0; } };
  const ehMental = (h) => !!h && /mental/i.test(String(h.elem || h.el || ""));
  // todos os tipos sem lista de elemento ganham a opção (Dano, DOT, Invocação e Ataque extra já têm Mental na lista)
  const SEM_ELEM = /^(Cura|Cura prolongada|Escudo|Escudo prolongado|Buff|Debuff|Purificação|Ressurreição)$/;
  const DICA = { Escudo: "o escudo protege a sanidade", "Escudo prolongado": "o escudo de cada rodada protege a sanidade", Cura: "cura a sanidade em vez da vida", "Cura prolongada": "a cura de cada rodada vai para a sanidade", Buff: "regenerações dos buffs vão para a sanidade", Debuff: "danos contínuos dos debuffs atingem a sanidade", "Purificação": "a cura que acompanha vai para a sanidade", "Ressurreição": "levanta quem está em delírio, com os pontos na sanidade" };

  /* ---------------- guia (criador de habilidade) ---------------- */
  function guia() {
    if (typeof camposSlot !== "function" || typeof S === "undefined") return false;
    const c0 = camposSlot;
    camposSlot = function (a) {
      const r = c0.apply(this, arguments);
      try { if (a && ehMental(a) && SEM_ELEM.test(a.tipo || "")) r["ELEMENTO" + a.i] = "MENTAL"; } catch (e) {}
      return r;
    };
    if (typeof textoDesc === "function") {
      const t0 = textoDesc;
      textoDesc = function (a) {
        let r = t0.apply(this, arguments);
        try { if (a && ehMental(a) && SEM_ELEM.test(a.tipo || "") && r && !/sanidade/i.test(r)) r = String(r).replace(/\s*$/, "") + " Mental: atua na sanidade."; } catch (e) {}
        return r;
      };
    }
    new MutationObserver(() => {
      const ed = D.querySelector("#editor");
      const a = S.edit;
      if (!ed || !a || D.getElementById("fElem") || !SEM_ELEM.test(a.tipo || "")) return;
      const ja = ed.querySelector(".m40-mental");
      if (ja && ja.dataset.tipo === a.tipo) { const i = ja.querySelector("input"); if (i && i.checked !== ehMental(a)) i.checked = ehMental(a); return; }
      if (ja) ja.remove();
      const alvo = ed.querySelector("#fC, #fS");
      const st = alvo && (alvo.closest(".stp, .stepper, label") || alvo.parentElement);
      const bloco = st && st.parentElement && st.parentElement !== ed ? st.parentElement : st;
      const lab = D.createElement("label");
      lab.className = "m40-mental tog";
      lab.dataset.tipo = a.tipo;
      lab.innerHTML = `<input type="checkbox" ${ehMental(a) ? "checked" : ""}> <b>🧠 Mental</b> <small>${DICA[a.tipo] || "efeitos de valor atuam na sanidade"}</small>`;
      lab.querySelector("input").addEventListener("change", (e) => {
        try { typeof lerEditor === "function" && lerEditor(); } catch (x) {}
        S.edit.elem = e.target.checked ? "MENTAL" : "N/A";
        S.edit.mudou = true;
        try { typeof atualizarVivo === "function" && atualizarVivo(); } catch (x) {}
      });
      if (bloco && bloco.parentElement) bloco.after(lab); else ed.appendChild(lab);
    }).observe(D.documentElement, { childList: true, subtree: true });
    return true;
  }

  /* ---------------- mesa ---------------- */
  let MENTE = 0;
  function mesa() {
    if (typeof executarHab0 !== "function" || typeof invocar !== "function" || typeof agirInv !== "function" || typeof aplicarCura !== "function" || typeof aplicarDano !== "function" || typeof executarAtaque !== "function") return false;
    W.__mental40 = 1;
    const temSan = (t) => !!(t && t.sp && t.sp.m > 0);
    // roda fn em "modo mental": escudo ganho vira escudo mental, efeitos novos (DoT, regeneração, cura/escudo por rodada) ficam marcados
    function emMente(fn, self, args) {
      const antes = new Map(todos().map((c) => [c.id, c.esc || 0]));
      const efs0 = new Set();
      todos().forEach((c) => (c.ef || []).forEach((f) => efs0.add(f)));
      MENTE++;
      let r;
      try { r = fn.apply(self, args); } finally { MENTE--; }
      try {
        todos().forEach((c) => {
          const g = (c.esc || 0) - (antes.get(c.id) || 0);
          if (g > 0 && temSan(c)) { c.esc -= g; c.sp.esc = (c.sp.esc || 0) + g; log(c.nome + ": " + g + " do escudo vira escudo mental (protege a sanidade)."); }
          (c.ef || []).forEach((f) => { if (!efs0.has(f)) f.san = 1; });
        });
      } catch (x) { console.warn("mental40 esc", x); }
      return r;
    }
    const h0 = executarHab0;
    executarHab0 = function (p) {
      const e = p && C(p.de), o = e && (e.habs || [])[p.i];
      if (!ehMental(o)) return h0.apply(this, arguments);
      return emMente(h0, this, arguments);
    };
    // invocação Mental: a criatura nasce mental e cada ação dela atua na sanidade
    const i0 = invocar;
    invocar = function () { const m = i0.apply(this, arguments); try { if (MENTE > 0 && m) m.mental40 = 1; } catch (x) {} return m; };
    const g0 = agirInv;
    agirInv = function (m) { return m && m.mental40 && MENTE === 0 ? emMente(g0, this, arguments) : g0.apply(this, arguments); };
    // efeitos por rodada vindos de habilidade Mental: dano/cura no HP viram sanidade; escudo vira escudo mental
    if (typeof tick === "function") {
      const t0 = tick;
      tick = function (a, e) {
        const r = t0.apply(this, arguments);
        try { if (r && e && e.san && temSan(a) && (r.rec === "hp" || r.rec == null) && !r.dom && !r.d100) return Object.assign({}, r, { rec: "sp" }); } catch (x) {}
        return r;
      };
    }
    if (typeof aplicarTick === "function") {
      const a0 = aplicarTick;
      aplicarTick = function (k) {
        let alvo = null, ef = null;
        try { const l = lembretes(atual()).find((x) => x.k === k); if (l && l.e && l.e.san && l.t && l.t.rec === "esc") { alvo = l.c; ef = l.e; } } catch (x) {}
        const e0 = alvo ? alvo.esc || 0 : 0;
        const r = a0.apply(this, arguments);
        try { if (alvo && temSan(alvo)) { const g = (alvo.esc || 0) - e0; if (g > 0) { alvo.esc -= g; alvo.sp.esc = (alvo.sp.esc || 0) + g; log(alvo.nome + ": escudo de " + ef.nome + " vira escudo mental."); commit(); } } } catch (x) {}
        return r;
      };
    }
    // Ressurreição Mental: os pontos vão para a sanidade (quem estava em delírio volta lúcido); HP zerado volta com 1
    if (typeof orb === "object" && typeof orb.revive === "function") {
      const rv0 = orb.revive;
      orb.revive = function (a, h, k) {
        if (!ehMental(h)) return rv0.apply(this, arguments);
        try {
          if (!(fora(a) && !morto(a))) return;
          if (a.pcMix && a.pcMix.v <= 0) a.pcMix.v = 1;
          const pts = k === "hp" ? n(h.c) || 1 : 1;
          if (a.sp && a.sp.m && a.sp.v <= 0) a.sp.v = Math.min(a.sp.m, Math.max(1, pts));
          else if (a.sp && a.sp.m && k === "hp") a.sp.v = Math.min(a.sp.m, a.sp.v + pts);
          if (a.hp.m && a.hp.v <= 0) a.hp.v = 1;
          log("Ressurreição mental: " + a.nome + " recupera a lucidez.");
        } catch (x) { return rv0.apply(this, arguments); }
      };
    }
    const cu0 = aplicarCura;
    aplicarCura = function (t, v, res) {
      if (MENTE > 0 && (res || "hp") === "hp" && temSan(t)) { arguments[2] = "sp"; log("Cura mental: " + t.nome + " recupera sanidade."); }
      return cu0.apply(this, arguments);
    };
    const x0 = executarAtaque;
    executarAtaque = function (p) {
      try {
        const de = p && C(p.de), al = p && C(p.alvo), m = /^hab(\d+)/.exec(p && p.acao || "");
        if (de && !p.san && temSan(al) && (MENTE > 0 || (m && ehMental((de.habs || [])[+m[1]])) || de.mental40)) arguments[0] = Object.assign({}, p, { san: true });
      } catch (x) {}
      return x0.apply(this, arguments);
    };
    if (typeof executarAtaque0 === "function") {
      const y0 = executarAtaque0;
      executarAtaque0 = function (p) {
        try { const de = p && C(p.de), al = p && C(p.alvo); if (de && !p.san && temSan(al) && (MENTE > 0 || de.mental40)) arguments[0] = Object.assign({}, p, { san: true }); } catch (x) {}
        return y0.apply(this, arguments);
      };
    }
    const d0 = aplicarDano;
    aplicarDano = function (t, v, kind, res) {
      try {
        if (res === "sp" && t && t.sp && t.sp.esc > 0 && v > 0) {
          const a = Math.min(t.sp.esc, v);
          t.sp.esc -= a;
          arguments[1] = v - a;
          log(t.nome + ": o escudo mental absorve " + a + " de dano de sanidade" + (t.sp.esc ? " (restam " + t.sp.esc + ")" : "") + ".");
          if (arguments[1] <= 0) return { final: 0, abs: a };
        }
      } catch (x) {}
      return d0.apply(this, arguments);
    };
    if (typeof card === "function") {
      const k0 = card;
      card = function (a) {
        let h = k0.apply(this, arguments);
        try {
          const e = a && C(a.id) || a;
          if (e && e.sp && e.sp.esc > 0 && typeof h === "string") {
            const m = Math.max(1, e.sp.m), c = Math.max(0, Math.min(100, e.sp.v / m * 100)), w = Math.min(100 - c, e.sp.esc / m * 100);
            h = h.replace(/(<div class="bar sp"[^>]*>[\s\S]*?<div class="fill" style="width:[\d.]+%"><\/div>)/, `$1<div class="esc m40" style="left:${c}%;width:${w}%"></div>`)
                 .replace(/(<div class="bar sp"[\s\S]*?<div class="bar-n">[\s\S]*?)(<\/div>)/, `$1 <i class="m40-n" title="Escudo mental">+${e.sp.esc}🛡</i>$2`);
          }
        } catch (x) {}
        return h;
      };
    }
    return true;
  }
  let g = false, m = false;
  const tenta = () => { if (!g) g = guia(); if (!m) m = mesa(); return g && m; };
  if (!tenta()) { let n = 0; const t = setInterval(() => { if (tenta() || ++n > 60) clearInterval(t); }, 300); }
})();
