/* V40 — Tipo Mental atua na sanidade.
   Guia: habilidades sem tipo de dano (Cura, Escudo e afins) ganham a opção "🧠 Mental"; Dano/DOT já têm Mental na lista.
   Mesa: habilidade Mental causa dano na sanidade, cura sanidade e dá escudo mental (absorve dano de sanidade).
   Alvo sem sanidade recebe no HP, como antes. */
(function () {
  const W = window, D = document;
  const ehMental = (h) => !!h && /mental/i.test(String(h.elem || h.el || ""));
  const SEM_ELEM = /^(Cura|Cura prolongada|Escudo|Escudo prolongado|Buff|Purificação)$/;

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
      if (ed.querySelector(".m40-mental")) { const i = ed.querySelector(".m40-mental input"); if (i && i.checked !== ehMental(a)) i.checked = ehMental(a); return; }
      const alvo = ed.querySelector("#fC, #fS");
      const st = alvo && (alvo.closest(".stp, .stepper, label") || alvo.parentElement);
      const bloco = st && st.parentElement && st.parentElement !== ed ? st.parentElement : st;
      const lab = D.createElement("label");
      lab.className = "m40-mental tog";
      lab.innerHTML = `<input type="checkbox" ${ehMental(a) ? "checked" : ""}> <b>🧠 Mental</b> <small>${/^Escudo/.test(a.tipo) ? "o escudo protege a sanidade" : /^Cura/.test(a.tipo) ? "cura a sanidade em vez da vida" : "efeitos de valor atuam na sanidade"}</small>`;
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
    if (typeof executarHab0 !== "function" || typeof aplicarCura !== "function" || typeof aplicarDano !== "function" || typeof executarAtaque !== "function") return false;
    W.__mental40 = 1;
    const temSan = (t) => !!(t && t.sp && t.sp.m > 0);
    const h0 = executarHab0;
    executarHab0 = function (p) {
      const e = p && C(p.de), o = e && (e.habs || [])[p.i];
      if (!ehMental(o)) return h0.apply(this, arguments);
      const antes = new Map(todos().map((c) => [c.id, c.esc || 0]));
      MENTE++;
      let r;
      try { r = h0.apply(this, arguments); } finally { MENTE--; }
      try {
        todos().forEach((c) => {
          const g = (c.esc || 0) - (antes.get(c.id) || 0);
          if (g > 0 && temSan(c)) { c.esc -= g; c.sp.esc = (c.sp.esc || 0) + g; log(c.nome + ": " + g + " do escudo vira escudo mental (protege a sanidade)."); }
        });
      } catch (x) { console.warn("mental40 esc", x); }
      return r;
    };
    const cu0 = aplicarCura;
    aplicarCura = function (t, v, res) {
      if (MENTE > 0 && (res || "hp") === "hp" && temSan(t)) { arguments[2] = "sp"; log("Cura mental: " + t.nome + " recupera sanidade."); }
      return cu0.apply(this, arguments);
    };
    const x0 = executarAtaque;
    executarAtaque = function (p) {
      try {
        const de = p && C(p.de), al = p && C(p.alvo), m = /^hab(\d+)/.exec(p && p.acao || "");
        if (de && m && !p.san && ehMental((de.habs || [])[+m[1]]) && temSan(al)) arguments[0] = Object.assign({}, p, { san: true });
      } catch (x) {}
      return x0.apply(this, arguments);
    };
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
