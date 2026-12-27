/* V40 — Contratação do Magnata segue a classe, como no livro.
   Duelista: dano [5+Influência] (já funcionava). Curandeiro: cura [5+Influência] (já funcionava).
   Defensor: [Influência] de escudo em UM aliado escolhido (antes ia para o grupo todo).
   Estrategista: [5+Influência] de dano adicional para um aliado escolhido, enquanto o minion estiver de pé;
     cada minion estrategista soma o seu bônus (acumula por invocação).
   Vanguarda: gera 1 Fundo para o Magnata sempre que o minion age.
   Golpe de Estado dobra também o escudo, a cura e o bônus do minion.
   O alvo aliado é escolhido na própria janela do talento e pode ser trocado tocando no minion. */
(function () {
  const W = window, D = document;
  if (W.__magnata40) return;
  const nt0 = (s) => { try { return nt(s); } catch (e) { return String(s || "").toLowerCase(); } };
  const n = (v) => { try { return num(v); } catch (e) { return +v || 0; } };
  const vivo = (c) => { try { return c && !fora(c) && !morto(c); } catch (e) { return !!c; } };
  const classeDe = (a) => { const e = nt0(a && a.classe || ""); return /cur/.test(e) ? "cur" : /defens/.test(e) ? "def" : /estrateg/.test(e) ? "estr" : /vanguard/.test(e) ? "van" : "due"; };
  const ROT = { estr: "Quem recebe o bônus de dano", def: "Quem recebe o escudo" };
  let PEND = null, CTX = null;
  const aliadosDe = (a) => todos().filter((c) => c && c.lado === a.lado && !c.inv && vivo(c));
  const ehMinion = (m) => m && m.inv && (m.mg || m.nome === "Minion contratado");
  function etiquetar(m) {
    if (!m || m.mg || m.nome !== "Minion contratado") return m;
    const a = donoDe(m);
    if (!a) return m;
    m.mg = classeDe(a);
    if (m.mg === "estr") m.mgVal = 5 + n(a.infl);
    if (m.mg === "def") { m.mgVal = n(a.infl) || 1; delete m.escInv; }
    m.nota = { due: "Causa " + (5 + n(a.infl)) + " de dano por turno.", cur: "Cura " + (5 + n(a.infl)) + " por turno.", def: "Dá " + (n(a.infl) || 1) + " de escudo ao aliado escolhido por turno.", estr: "Enquanto estiver de pé, o aliado escolhido causa +" + (5 + n(a.infl)) + " de dano (soma com outros minions).", van: "Gera 1 Fundo para " + a.nome + " sempre que age." }[m.mg];
    return m;
  }
  const mult = (m) => (m.golpeEstado ? 2 : 1);
  function alvoDe(m) {
    const a = donoDe(m), t = m.alvoAliado && C(m.alvoAliado);
    if (t && vivo(t) && !t.inv && a && t.lado === a.lado) return t;
    return null;
  }
  function bonusPara(c) {
    if (!c || c.inv) return 0;
    let s = 0;
    todos().forEach((d) => (d.invs || []).forEach((m) => { etiquetar(m); if (m.mg === "estr" && vivo(m) && m.alvoAliado === c.id) s += (m.mgVal || 0) * mult(m); }));
    return s;
  }
  W.__magnata40api = { bonusPara, etiquetar, classeDe };

  function instalar() {
    if (typeof contratacao !== "function" || typeof invocar !== "function" || typeof agirInv !== "function" || typeof executarAtaque !== "function" || typeof usarTalento !== "function") return false;
    W.__magnata40 = 1;
    const u0 = usarTalento;
    usarTalento = function (a, e, o) {
      if (e && /^contratacao/.test(nt0(e.nome))) PEND = { de: a && a.id, alvo: o && o.lado === (a && a.lado) && !o.inv ? o.id : null };
      return u0.apply(this, arguments);
    };
    const i0 = invocar;
    invocar = function (a, nome, hp, extra) {
      const m = i0.apply(this, arguments);
      if (CTX && a === CTX && nome === "Minion contratado") {
        etiquetar(m);
        if (m.mg === "estr" || m.mg === "def") {
          const pick = PEND && PEND.de === a.id && PEND.alvo ? C(PEND.alvo) : null;
          const ali = aliadosDe(a);
          const t = pick && ali.includes(pick) ? pick : (m.mg === "estr" ? ali.find((c) => c !== a) : null) || a;
          m.alvoAliado = t.id;
          if (m.mg === "estr") log(m.nome + " garante +" + m.mgVal + " de dano a " + t.nome + " enquanto estiver de pé" + (bonusPara(t) > m.mgVal ? " (total +" + (bonusPara(t)) + ")" : "") + ".");
          else log(m.nome + " vai proteger " + t.nome + ".");
        }
      }
      return m;
    };
    const c0 = contratacao;
    contratacao = function (a) {
      CTX = a;
      try { return c0.apply(this, arguments); } finally { CTX = null; PEND = null; }
    };
    const g0 = agirInv;
    // Defensor e Vanguarda não têm dano/cura/escudo de grupo, então o agirInv original não os deixa agir: a vez deles é tratada aqui
    function agirProprio(m, dono, force) {
      try { if (fora(m) || (typeof impedido === "function" && impedido(m))) return false; } catch (e) {}
      const key = orb.invKey(m);
      if (!force && (m.agiuEm === key || (!M.livre && dono && dono.pos !== "tras" && !m.porRodada && (atual() || {}).id !== dono.id))) return false;
      m.agiuEm = key;
      try { posInvAgiu(m, dono); } catch (e) {}
      try { aplicarEfeitosInv(m); } catch (e) {}
      return true;
    }
    agirInv = function (m, dono, force) {
      if (ehMinion(m)) {
        etiquetar(m);
        if (m.golpeEstado && !m.mgGE) { m.mgGE = 1; if (m.curaInv) m.curaInv = String(2 * n(m.curaInv)); }
      }
      const r = ehMinion(m) && (m.mg === "def" || m.mg === "van") ? agirProprio(m, dono, force) : g0.apply(this, arguments);
      try {
        if (r && ehMinion(m)) {
          const a = donoDe(m);
          if (m.mg === "def" && a) {
            let t = alvoDe(m);
            if (!t) { t = aliadosDe(a).sort((x, y) => x.hp.v / x.hp.m - y.hp.v / y.hp.m)[0]; if (t) m.alvoAliado = t.id; }
            if (t) { const v0 = (m.mgVal || 1) * mult(m), v = typeof fratura === "function" ? fratura(t, v0) : v0; t.esc = (t.esc || 0) + v; log(m.nome + " dá " + v + " de escudo a " + t.nome + "."); }
          }
          if (m.mg === "van" && a) {
            const ct = contadores(a).find((c) => c.n === "Fundos");
            if (ct) { mudaCt(a, ct, 1, true); log(m.nome + " investe na bolsa: " + a.nome + " ganha 1 Fundo."); }
          }
          if (m.mg === "estr" && a && !alvoDe(m)) { m.alvoAliado = a.id; log(m.nome + ": o aliado escolhido caiu, o bônus passa para " + a.nome + "."); }
        }
      } catch (e) { console.warn("magnata40", e); }
      return r;
    };
    // retaguarda: o original só chama donos com invocação de dano/cura/escudo; Defensor/Vanguarda entram aqui
    if (typeof invsRetaguarda === "function") {
      const rt0 = invsRetaguarda;
      invsRetaguarda = function () {
        const r = rt0.apply(this, arguments);
        try {
          todos().filter((a) => !a.inv && a.pos === "tras" && (a.invs || []).some((m) => ehMinion(etiquetar(m)) && (m.mg === "def" || m.mg === "van")) && !(a.invs || []).some((m) => !!(m.danoInv || m.curaInv || m.escInv || m.area || (Array.isArray(m.efsInv) && m.efsInv.length))))
            .forEach((a) => (a.invs || []).forEach((m) => agirInv(m, a)));
        } catch (e) { console.warn("magnata40 tras", e); }
        return r;
      };
    }
    const x0 = executarAtaque;
    executarAtaque = function (p) {
      try {
        const de = p && C(p.de);
        const b = de && p.ok !== false ? bonusPara(de) : 0;
        if (b > 0) {
          let base = p.dano;
          if (!base) {
            const hm = /^hab(\d+)/.exec(p.acao || "");
            base = p.acao === "basico" ? de.arma && de.arma.d : hm ? de.habs && de.habs[+hm[1]] && de.habs[+hm[1]].d : "";
          }
          if (base && String(base) !== "0") {
            p = Object.assign({}, p, { dano: String(base) + "+" + b });
            log("Minion estrategista: +" + b + " de dano para " + de.nome + ".");
            arguments[0] = p;
          }
        }
      } catch (e) { console.warn("magnata40 bonus", e); }
      return x0.apply(this, arguments);
    };
    // trocar o aliado tocando no minion
    if (typeof mVer === "function") {
      const v0 = mVer;
      mVer = function (a) {
        const r = v0.apply(this, arguments);
        try {
          const m = a && C(a.id);
          if (ehMinion(m)) {
            etiquetar(m);
            if (m.mg === "estr" || m.mg === "def") {
              const f = UI.modal;
              UI.modal = () => {
                const mm = C(m.id), dono = mm && donoDe(mm);
                if (!mm || !dono) return f();
                const at = alvoDe(mm);
                return f() + `<div class="mg40"><p><b>${ROT[mm.mg]}</b> <small>agora: ${esc(at ? at.nome : "ninguém")}${mm.mg === "estr" ? " · +" + (mm.mgVal * mult(mm)) + " de dano" : " · " + (mm.mgVal * mult(mm)) + " de escudo por turno"}</small></p><div class="row">${aliadosDe(dono).map((c) => `<button class="b ${at && at.id === c.id ? "pri" : ""}" data-mg40="${mm.id}|${c.id}">${esc(c.nome)}</button>`).join("")}</div></div>`;
              };
              render();
            }
          }
        } catch (e) { console.warn("magnata40 ver", e); }
        return r;
      };
    }
    D.addEventListener("click", (e) => {
      const b = e.target.closest && e.target.closest("[data-mg40]");
      if (!b) return;
      e.preventDefault(); e.stopPropagation();
      const [mid, cid] = b.dataset.mg40.split("|"), m = C(mid), c = C(cid);
      if (!m || !c) return;
      try { if (typeof podeEditar === "function" && !podeEditar(donoDe(m) || m)) return; } catch (x) {}
      m.alvoAliado = c.id;
      log(m.nome + (m.mg === "estr" ? " agora dá o bônus de dano a " : " agora protege ") + c.nome + ".");
      commit();
    }, true);
    // janela do talento: o seletor mostra os aliados (Estrategista/Defensor) ou some (outras classes)
    const janela = () => {
      const bt = D.querySelector('[data-act="talUsar"][data-t]');
      if (!bt || !/^contratacao/.test(nt0(bt.dataset.t))) return;
      const sel = D.getElementById("tAlvo");
      if (!sel || sel.dataset.mg40) return;
      sel.dataset.mg40 = "1";
      const a = C(bt.dataset.c);
      if (!a) return;
      const k = classeDe(a), lab = sel.closest("label");
      if (k !== "estr" && k !== "def") { if (lab) lab.hidden = true; return; }
      const ali = aliadosDe(a), pad = k === "estr" ? ali.find((c) => c !== a) || a : a;
      sel.innerHTML = ali.map((c) => `<option value="${c.id}" ${c === pad ? "selected" : ""}>${esc(c.nome)}${c === a ? " (você)" : ""}</option>`).join("");
      const sp = lab && lab.querySelector("span");
      if (sp) sp.textContent = ROT[k] + (k === "estr" ? " (+" + (5 + n(a.infl)) + ", soma com outros minions)" : " (" + (n(a.infl) || 1) + " por turno)");
    };
    if (typeof mTalento === "function") { const t0 = mTalento; mTalento = function () { const r = t0.apply(this, arguments); try { janela(); } catch (e) {} return r; }; }
    new MutationObserver(janela).observe(D.documentElement, { childList: true, subtree: true });
    return true;
  }
  if (!instalar()) { const t = setInterval(() => { if (instalar()) clearInterval(t); }, 300); }
})();
