/* V40 — Caminho do Invocador (Cavaleiros de Esmeralda) conforme o livro.
   - A criatura escolhida na janela (Toca, Sethos, Thyforen) é a que aparece (antes sempre saía a Toca).
   - Coelhos Espirituais: a próxima invocação que atacar causa +2 de dano por coelho; os coelhos usados somem.
   - Uma criatura do Caminho por vez; quando ela é destruída, o talento fica 4 rodadas em recarga.
   - Thyforen causa dano Espiritual. Grau III: todas as suas invocações ganham [Espírito] de HP. */
(function () {
  const W = window, D = document;
  if (W.__invocador40) return;
  const nt0 = (s) => { try { return nt(s); } catch (e) { return String(s || "").toLowerCase(); } };
  const n = (v) => { try { return num(v); } catch (e) { return +v || 0; } };
  const CAM = /^(toca espiritual|sethos|thyforen)/i;
  const talCam = (a) => { try { return talentosDe(a).find((t) => /^caminho do invocador/.test(nt0(t.base || t.nome))); } catch (e) { return null; } };
  const grau = (a) => { const t = talCam(a); return t ? +t.grau || 0 : -1; };
  let CRIA = null;
  function instalar() {
    if (typeof TX !== "object" || !TX["caminho do invocador"] || typeof invocar !== "function" || typeof executarAtaque !== "function" || typeof commit !== "function") return false;
    W.__invocador40 = 1;
    D.addEventListener("click", (e) => {
      if (!(e.target.closest && e.target.closest('[data-act="talUsar"]'))) return;
      const s = D.getElementById("tCria");
      CRIA = s ? s.value : null;
    }, true);
    TX["caminho do invocador"] = (a, e, o, r) => {
      let cria = CRIA; CRIA = null;
      try { if (!cria && typeof _cria === "function") cria = _cria(); } catch (x) {}
      cria = cria || "toca";
      const viva = (a.invs || []).find((m) => CAM.test(m.nome) && !fora(m));
      if (viva) { log(a.nome + " já tem " + viva.nome + " em campo: o Caminho do Invocador materializa uma criatura por vez."); return; }
      const esp = n(a.espirito), d = r >= 3 ? esp : 0;
      if (cria === "sethos" && r >= 1) { agirInv(invocar(a, "Sethos, o Cervo Protetor", 15 + esp + d, { escInv: "1d6+" + esp, sethos: 1, cam40: 1, nota: "Escudo de 1d6+ESP a todos os aliados ao surgir e ao agir. Se um aliado cair, Sethos é destruído e o aliado volta com 10+ESP de HP." }), a, true); return; }
      if (cria === "thyforen" && r >= 2) { agirInv(invocar(a, "Thyforen, o Urso em Chamas", 20 + esp + d, { danoInv: "6d2+" + esp, tipoInv: "Espiritual", porRodada: true, thyforen: 1, cam40: 1, nota: "1 ataque por rodada (6d2+ESP, espiritual); o alvo sofre 2 de dano contínuo por 2 rodadas." }), a, true); return; }
      invocar(a, "Toca Espiritual", 16 + esp + d, { cam40: 1, nota: "Dá à luz 1d6 coelhos no início de cada rodada. Cada coelho soma +2 ao próximo ataque de uma invocação sua." });
    };
    // Grau III: todas as invocações ganham [Espírito] de HP (as do Caminho já recebem no próprio talento)
    const i0 = invocar;
    invocar = function (a, nome, hp, extra) {
      const m = i0.apply(this, arguments);
      try {
        if (m && !m.cam40 && !(extra && extra.cam40) && grau(a) >= 3) {
          const b = n(a.espirito);
          if (b > 0) { m.hp.m += b; m.hp.v += b; m.cam40hp = b; }
        }
      } catch (e) {}
      return m;
    };
    // coelhos: +2 por coelho no próximo ataque de uma invocação do dono; os coelhos usados somem
    const x0 = executarAtaque;
    executarAtaque = function (p) {
      try {
        const de = p && C(p.de);
        if (de && de.inv && p.ok !== false && !/^coelho/i.test(de.nome) && !/^toca/i.test(de.nome)) {
          const dono = donoDe(de);
          const coelhos = dono ? (dono.invs || []).filter((m) => /^coelho/i.test(m.nome) && !fora(m)) : [];
          if (coelhos.length && p.dano && String(p.dano) !== "0") {
            const b = 2 * coelhos.length;
            dono.invs = dono.invs.filter((m) => !coelhos.includes(m));
            log(coelhos.length + " coelho" + (coelhos.length > 1 ? "s" : "") + " espiritua" + (coelhos.length > 1 ? "is" : "l") + " reforça" + (coelhos.length > 1 ? "m" : "") + " o ataque de " + de.nome + ": +" + b + " de dano.");
            arguments[0] = Object.assign({}, p, { dano: String(p.dano) + "+" + b });
          }
        }
      } catch (e) { console.warn("invocador40", e); }
      return x0.apply(this, arguments);
    };
    if (typeof executarAtaque0 === "function") {
      const y0 = executarAtaque0;
      executarAtaque0 = function (p) {
        // invocações atacam por executarAtaque0 (agirInv): mesma regra dos coelhos
        try {
          const de = p && C(p.de);
          if (de && de.inv && !p._coe40 && p.ok !== false && !/^coelho|^toca/i.test(de.nome)) {
            const dono = donoDe(de);
            const coelhos = dono ? (dono.invs || []).filter((m) => /^coelho/i.test(m.nome) && !fora(m)) : [];
            if (coelhos.length && p.dano && String(p.dano) !== "0") {
              const b = 2 * coelhos.length;
              dono.invs = dono.invs.filter((m) => !coelhos.includes(m));
              log(coelhos.length + " coelho" + (coelhos.length > 1 ? "s" : "") + " reforça" + (coelhos.length > 1 ? "m" : "") + " o ataque de " + de.nome + ": +" + b + " de dano.");
              arguments[0] = Object.assign({}, p, { dano: String(p.dano) + "+" + b, _coe40: 1 });
            }
          }
        } catch (e) { console.warn("invocador40 inv", e); }
        return y0.apply(this, arguments);
      };
    }
    // recarga de 4 rodadas quando a criatura do Caminho é destruída
    function recarga(a, m) {
      const t = talCam(a);
      m.cam40cd = 1;
      if (!t) return;
      a.cdw = a.cdw || [];
      const c = a.cdw.find((x) => nt0(x.nome) === nt0(t.nome));
      if (c) { c.max = 4; c.r = 4; } else a.cdw.push({ id: novoId(), nome: t.nome, max: 4, r: 4 });
      log(m.nome + " foi destruído: " + t.nome + " fica 4 rodadas em recarga.");
    }
    if (typeof removerInv === "function") {
      const r0 = removerInv;
      removerInv = function (m) {
        try { if (m && m.cam40 && !m.cam40cd && fora(m)) { const a = donoDe(m); if (a) recarga(a, m); } } catch (e) {}
        return r0.apply(this, arguments);
      };
    }
    const c0 = commit;
    commit = function () {
      try {
        todos().filter((a) => !a.inv && (a.invs || []).some((m) => m.cam40 && fora(m) && !m.cam40cd)).forEach((a) => {
          (a.invs || []).filter((m) => m.cam40 && fora(m) && !m.cam40cd).forEach((m) => recarga(a, m));
          a.invs = a.invs.filter((m) => !(m.cam40 && m.cam40cd && fora(m) && !/^toca/i.test(m.nome)));
        });
      } catch (e) { console.warn("invocador40 cd", e); }
      return c0.apply(this, arguments);
    };
    return true;
  }
  if (!instalar()) { const t = setInterval(() => { if (instalar()) clearInterval(t); }, 300); }
})();
