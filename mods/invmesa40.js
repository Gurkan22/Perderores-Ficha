/* V40 — Invocações na mesa: atacar, curar, proteger e aplicar buffs/debuffs, escolhendo os alvos.
   Ao invocar: a janela separa "Buffs em" (aliados) e "Debuffs em" (inimigos), cada um até o nº de alvos,
   e permite escolher quem a criatura ataca, cura e protege (ou deixar automático).
   Depois: tocar na invocação permite trocar esses alvos. O motor antigo continua: automático = como antes. */
(function () {
  const W = window, D = document;
  if (W.__invmesa40) return;
  const $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)];
  const vivo = (c) => { try { return c && !fora(c) && !morto(c); } catch (e) { return !!c; } };
  let PEND = null, ATIVO = 0;
  function instalar() {
    if (typeof agirInv !== "function" || typeof alvoDaInv !== "function" || typeof invocar !== "function" || typeof mHab !== "function") return false;
    W.__invmesa40 = 1;
    const aliados = (a) => todos().filter((c) => c.lado === a.lado && !c.inv && vivo(c));
    const inimigos = (a) => todos().filter((c) => c.lado !== a.lado && !c.inv && vivo(c));
    const okAli = (a, id) => { const t = id && C(id); return t && vivo(t) && t.lado === a.lado ? t : null; };
    const okIni = (a, id) => { const t = id && C(id); return t && vivo(t) && t.lado !== a.lado ? t : null; };
    // alvo do ataque escolhido
    const ad0 = alvoDaInv;
    alvoDaInv = function (a) { const t = a && okIni(a, a.alvoDano); return t || ad0.apply(this, arguments); };
    // cura e escudo em alvo escolhido
    const g0 = agirInv;
    // Elo Protetor (Mago Invocador): o bônus de INT na cura vale também quando o jogador escolhe quem ela cura
    const eloCura = (a, e) => { try { const d = e || donoDe(a); return d && oP(d, "magoinvocador") ? 3 * aN(d, "int") : d && oF(d, "magoinvocador") ? aN(d, "int") : 0; } catch (x) { return 0; } };
    agirInv = function (a, e, o) {
      const cEsc = !!(a && a.curaInv && !okAli(a, a.alvoCura) && (a.alvosInv || []).some((id) => { const t = C(id); return t && t.lado === a.lado && !t.inv && vivo(t); }));
      if (cEsc) { // cura dividida entre os aliados marcados
        const b = eloCura(a, e), c0 = a.curaInv;
        if (b) { a.curaInv = c0 + "+" + b; try { return agir40.call(this, a, e, o); } finally { a.curaInv = c0; } }
      }
      return agir40.apply(this, arguments);
    };
    function agir40(a, e, o) {
      const cura = a && a.curaInv ? okAli(a, a.alvoCura) : null, esc = a && a.escInv ? okAli(a, a.alvoEsc) : null;
      if (!cura && !esc) return g0.apply(this, arguments);
      try { if (fora(a) || (typeof impedido === "function" && impedido(a))) return false; } catch (x) {}
      const key = orb.invKey(a);
      if (!o && (a.agiuEm === key || (!M.livre && e && e.pos !== "tras" && !a.porRodada && (atual() || {}).id !== (e && e.id)))) return false;
      const sc = a.curaInv, se = a.escInv;
      if (cura) a.curaInv = "";
      if (esc) a.escInv = "";
      let r = false;
      try { r = temAcaoInv(a) ? g0.call(this, a, e, true) : false; } finally { a.curaInv = sc; a.escInv = se; }
      a.agiuEm = key;
      if (cura) { const b = eloCura(a, e); log(a.nome + " cura " + cura.nome + "."); aplicarCura(cura, rolar(sc + (b ? "+" + b : "")).t, "hp"); }
      if (esc) { const v0 = rolar(se).t, v = typeof fratura === "function" ? fratura(esc, v0) : v0; esc.esc = (esc.esc || 0) + v; log(a.nome + " protege " + esc.nome + ": " + v + " de escudo."); }
      if (!r) { try { posInvAgiu(a, e); } catch (x) {} try { aplicarEfeitosInv(a); } catch (x) {} }
      return true;
    }
    // invocar: aplica as escolhas da janela
    const i0 = invocar;
    invocar = function () {
      const m = i0.apply(this, arguments);
      try { if (ATIVO && PEND && m) { if (PEND.dano) m.alvoDano = PEND.dano; if (PEND.cura) m.alvoCura = PEND.cura; if (PEND.esc) m.alvoEsc = PEND.esc; } } catch (x) {}
      return m;
    };
    D.addEventListener("click", (e) => {
      if (!(e.target.closest && e.target.closest('[data-act="hUsar"]'))) return;
      const p = $(".im40");
      if (!p) { PEND = null; return; }
      PEND = { dano: ($("#im40Dano") || {}).value || "", cura: ($("#im40Cura") || {}).value || "", esc: ($("#im40Esc") || {}).value || "" };
      ATIVO++;
      setTimeout(() => { ATIVO = Math.max(0, ATIVO - 1); PEND = null; }, 0);
    }, true);
    // janela de usar a habilidade de Invocação
    const h0 = mHab;
    mHab = function (a, i) {
      const r = h0.apply(this, arguments);
      try {
        const o = a && a.habs && a.habs[i];
        if (!o || tipoHabCanonico(o) !== "Invocação" || !UI.hab) return r;
        const efs = UI.hab.efs || [];
        const temB = efs.some((x) => x.g === "b"), temD = efs.some((x) => x.g === "d");
        if (temB && temD) UI.hab.qa = (UI.hab.qa || 1) * 2;
        UI.hab.im40 = { lim: Math.max(1, (temB && temD ? UI.hab.qa / 2 : UI.hab.qa) || 1) };
        const f = UI.modal;
        if (typeof f === "function" && !f.__im40) {
          const g = function () { return f.apply(this, arguments); };
          g.__im40 = 1;
          UI.modal = g;
        }
        render();
      } catch (x) { console.warn("invmesa40", x); }
      return r;
    };
    const opt = (l, pad) => `<option value="">${pad}</option>` + l.map((c) => `<option value="${c.id}">${esc(c.nome)}</option>`).join("");
    function painel() {
      const al = D.getElementById("hAlvos") || $(".modal .hefs") || $('.modal [data-act="hUsar"]');
      if (!UI.hab || $(".im40") || !al) return;
      const a = C(UI.hab.de), o = a && a.habs && a.habs[UI.hab.i];
      if (!o || tipoHabCanonico(o) !== "Invocação") return;
      const escudo = !!($("#orbInvShield") || {}).checked;
      const lin = [];
      if (o.d) lin.push(`<label>⚔ Causa <b>${esc(String(o.d))}</b> de dano${o.elem && elemTipo(o.elem) ? " " + esc(elemTipo(o.elem).toLowerCase()) : ""} em<select id="im40Dano">${opt(inimigos(a), "o inimigo mais fraco (automático)")}</select></label>`);
      if (o.c && !escudo) lin.push(`<label>✚ Cura <b>${esc(String(o.c))}</b> de vida em<select id="im40Cura">${opt(aliados(a), "o aliado mais ferido (automático)")}</select></label>`);
      if (o.s && escudo) lin.push(`<label>🛡 Dá <b>${esc(String(o.s))}</b> de escudo em<select id="im40Esc">${opt(aliados(a), "todo o grupo (automático)")}</select></label>`);
      const box = D.createElement("div");
      box.className = "im40";
      box.innerHTML = `<p class="lbl">A cada turno da invocação</p>${lin.join("") || '<p class="muted small">Sem dano, cura ou escudo: ela só aplica os efeitos.</p>'}`;
      const ancora = (al.id === "hAlvos" ? al.previousElementSibling && al.previousElementSibling.previousElementSibling : null) || al;
      ancora.before(box);
      // separa buffs (aliados) e debuffs (inimigos)
      const lista = D.getElementById("hAlvos");
      const efs = UI.hab.efs || [];
      if (lista && efs.length) {
        const lado = a.lado, lim = (UI.hab.im40 || {}).lim || 1;
        const labs = $$("label.tal", lista);
        const grupos = [["b", "✨ Buffs em (aliados)", (c) => c.lado === lado], ["d", "☠ Debuffs em (inimigos)", (c) => c.lado !== lado]].filter(([g]) => efs.some((x) => x.g === g));
        const ped = lista.previousElementSibling;
        if (ped && /Selecione aliados/.test(ped.textContent)) ped.textContent = "Escolha quem recebe cada efeito (até " + lim + " de cada lado). Os efeitos entram quando a invocação age.";
        grupos.forEach(([g, t, f]) => {
          const sec = D.createElement("div");
          sec.className = "im40-grp";
          sec.dataset.g = g;
          const nomes = efs.filter((x) => x.g === g).map((x) => x.nome).join(", ");
          sec.innerHTML = `<p class="im40-gt">${t} <small>${esc(nomes)}</small></p>`;
          labs.forEach((l) => { const c = C(l.querySelector("input").value); if (c && f(c)) sec.appendChild(l); });
          lista.appendChild(sec);
        });
        labs.filter((l) => !l.closest(".im40-grp")).forEach((l) => l.remove());
        lista.addEventListener("change", (e) => {
          const sec = e.target.closest(".im40-grp");
          if (!sec || !e.target.checked) return;
          const ch = $$("input:checked", sec);
          if (ch.length > lim) { const x = ch.find((c) => c !== e.target); if (x) x.checked = false; }
        }, true);
      }
    }
    new MutationObserver(painel).observe(D.documentElement, { childList: true, subtree: true });
    D.addEventListener("change", (e) => { if (e.target && e.target.id === "orbInvShield") { const p = $(".im40"); if (p) { p.remove(); painel(); } } }, true);
    // tocar na invocação: trocar os alvos
    if (typeof mVer === "function") {
      const v0 = mVer;
      mVer = function (x) {
        const r = v0.apply(this, arguments);
        try {
          const m = x && C(x.id);
          if (m && m.inv && (m.danoInv || m.curaInv || m.escInv)) {
            const f = UI.modal;
            UI.modal = () => {
              const mm = C(m.id), dono = mm && donoDe(mm);
              if (!mm || !dono) return f();
              const sel = (k, l, pad) => `<select data-im40="${mm.id}|${k}">${`<option value="">${pad}</option>` + l.map((c) => `<option value="${c.id}" ${mm[k] === c.id ? "selected" : ""}>${esc(c.nome)}</option>`).join("")}</select>`;
              const lin = [];
              if (mm.danoInv) lin.push(`<label>⚔ Ataca ${sel("alvoDano", inimigos(dono), "o inimigo mais fraco")}</label>`);
              if (mm.curaInv) lin.push(`<label>✚ Cura ${sel("alvoCura", aliados(dono), "o aliado mais ferido")}</label>`);
              if (mm.escInv) lin.push(`<label>🛡 Protege ${sel("alvoEsc", aliados(dono), "todo o grupo")}</label>`);
              return f() + `<div class="im40 im40-ver"><p class="lbl">Alvos da invocação</p>${lin.join("")}</div>`;
            };
            render();
          }
        } catch (e) { console.warn("invmesa40 ver", e); }
        return r;
      };
    }
    D.addEventListener("change", (e) => {
      const s = e.target.closest && e.target.closest("[data-im40]");
      if (!s) return;
      const [id, k] = s.dataset.im40.split("|"), m = C(id);
      if (!m) return;
      try { if (typeof podeEditar === "function" && !podeEditar(donoDe(m) || m)) return; } catch (x) {}
      if (s.value) m[k] = s.value; else delete m[k];
      const t = s.value && C(s.value);
      log(m.nome + ({ alvoDano: " agora ataca ", alvoCura: " agora cura ", alvoEsc: " agora protege " }[k]) + (t ? t.nome : "no automático") + ".");
      commit();
    }, true);
    return true;
  }
  if (!instalar()) { const t = setInterval(() => { if (instalar()) clearInterval(t); }, 300); }
})();
