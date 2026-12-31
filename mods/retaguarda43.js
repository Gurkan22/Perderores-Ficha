/* Perdedores · V43 · Retaguarda (pedido do Igor, 31/12/2026).
   Livro: a retaguarda age uma vez por rodada, fora da iniciativa, quando quiser. Isso troca QUANDO se age, não QUANTAS vezes.
   1. Os turnos extras por rodada (Transformação, Motoqueira, Forma Simbiótica, talentos...) nasciam no "começo da vez",
      e quem está atrás não tem vez na iniciativa. Agora o começo do turno de quem está atrás acontece na virada da rodada.
      (A segunda ação de ataque do Assassino é liberada em classificar, no index.html.)
   2. Trocar de linha é escolha do jogador e gasta uma ação (principal ou turno extra).
      Continua livre com Mobilidade e com Posicionamento Estratégico III.
   3. Quem troca de linha não ganha outra ação principal na mesma rodada. */
(function () {
  "use strict";
  const W = window, D = document;
  const rod = () => (M && M.rodada) || 1;
  const atras = (a) => !!a && a.pos === "tras";
  const heroi = (a) => !!a && a.lado === "a" && !a.inv && !a.famOwner;
  const destino = (a) => (atras(a) ? "Vanguarda" : "Retaguarda");

  function instalar() {
    if (W.__retaguarda43) return true;
    if (!["classificar", "registrar", "ecoLer", "ecoDe", "inicioDaVez", "darExtrasRodada", "itensFolha", "htmlAcoes", "aplicarAuto", "trocarLinha"].every((n) => typeof W[n] === "function") || !W.__retaguardaOk()) return false;
    W.__retaguarda43 = 1;

    /* ---- a mesma ação principal vale nas duas linhas ---- */
    const acerta = (a, e) => {
      if (!a || !e || e !== a.eco || e.r !== rod()) return e;
      if (atras(a)) { if (e.pk && e.pr !== rod()) e.pr = rod(); }
      else if (e.pr === rod() && !e.prK) {
        const v = atual();
        if (v && v.id === a.id) { e.prK = chaveVez(); e.pk = e.prK; }
      }
      return e;
    };
    const l0 = ecoLer; ecoLer = function (a) { return acerta(a, l0.apply(this, arguments)); };
    const d0 = ecoDe; ecoDe = function (a) { return acerta(a, d0.apply(this, arguments)); };

    /* ---- começo do turno de quem está atrás ---- */
    const i0 = inicioDaVez;
    inicioDaVez = function (a) {
      // já começou o turno lá atrás nesta rodada e depois veio para a frente
      if (a && a.vezTras43 === rod() && !atras(a)) { a.vez43 = rod(); return; }
      if (a) a.vez43 = rod();
      return i0.apply(this, arguments);
    };
    function comecaTras() {
      if (!souMestre || M.livre) return;
      todos().filter((a) => heroi(a) && atras(a) && !fora(a) && a.vez43 !== rod()).forEach((a) => {
        if (impedido(a)) return;
        a.vezTras43 = rod();
        try {
          autoContadores(a); inicioDaVez(a); darExtrasRodada(a);
          const e = ecoDe(a);
          if (simbAtiva(a) && !a.extra && e.simbR !== rod()) { a.extra = true; e.simbR = rod(); log(a.nome + " (Forma Simbiótica) ganha um turno extra nesta rodada."); }
        } catch (x) { console.warn("retaguarda43", x); }
      });
    }
    const p0 = proximoTurno; proximoTurno = function () { const r = p0.apply(this, arguments); if (souMestre) { comecaTras(); commit(); } return r; };
    const r0 = rolarIniciativa; rolarIniciativa = function () { const r = (todos().forEach((a) => { delete a.vez43; delete a.vezTras43; }), r0.apply(this, arguments)); if (souMestre) { comecaTras(); commit(); } return r; };

    /* Transformação recém-ativada guarda os extras em extraDom, que só rodava no fim da vez */
    const g0 = registrar;
    registrar = function (a, e) {
      const r = g0.apply(this, arguments);
      try { if (a && atras(a) && e && /^extra/.test(e.cat || "") && !a.extra && a.extraDom > 1) { a.extraDom--; a.extra = true; } } catch (x) {}
      return r;
    };

    /* ---- trocar de linha gastando uma ação ---- */
    const c0 = classificar;
    classificar = function (a, o) {
      if (!a || !o || o.op !== "linha") return c0.apply(this, arguments);
      if (temEf(a, /^Imobilizar/)) return { motivo: "Imobilizado: não pode trocar de linha." };
      if (W.__retaguardaLivre(a)) return { cat: "livre" };
      return c0.call(this, a, { op: "acao" });
    };
    function mudar(a) {
      if (!heroi(a) || fora(a)) return false;
      const r = classificar(a, { op: "linha" });
      if (r.motivo) { log(a.nome + " não troca de linha: " + r.motivo); return false; }
      const paga = r.cat !== "livre";
      if (paga) {
        r.hadExtra = !!a.extra;
        registrar(a, r, { op: "linha" });
        trocarLinha(a);
        log(a.nome + " gastou " + (r.cat === "principal" ? "a ação da rodada" : "um turno extra") + " para se mover.");
      } else if (!M.livre && !temEf(a, /^Mobilidade/)) { trocarLinha(a, "Posicionamento Estratégico"); a.linhaR = rod(); }
      else trocarLinha(a, M.livre ? "fora da ordem" : "Mobilidade");
      if (!M.livre) ecoDe(a);
      // veio para a frente fora da vez: o turno extra que sobrou pode ser usado na hora
      if (!atras(a) && a.extra) a.extraImed = true;
      return true;
    }
    const au0 = aplicarAuto;
    aplicarAuto = function () {
      if (souMestre && UI.pedidos) {
        let m = 0;
        UI.pedidos.slice().forEach((q) => { if (q.op !== "linha") return; _fechaPed(q); m = 1; const a = C(q.de); a && mudar(a); });
        if (m) { commit(); render(); }
      }
      return au0.apply(this, arguments);
    };
    W.addEventListener("click", (ev) => {
      const b = ev.target.closest && ev.target.closest("[data-linha]"); if (!b) return;
      ev.preventDefault(); ev.stopImmediatePropagation();
      const a = C(b.dataset.linha); if (!a || b.disabled) return;
      try { fecharFolha(); } catch (x) {}
      if (souMestre || MODO !== "db") { mudar(a); commit(); render(); }
      else { pedir({ op: "linha", alvo: a.id }); render(); }
    }, true);

    const texto = (a) => {
      const r = classificar(a, { op: "linha" });
      return { off: r.motivo || "", sub: r.motivo || (r.cat === "livre" ? "ação livre" : r.cat === "principal" ? "gasta a sua ação" : "gasta um turno extra") };
    };
    const f0 = itensFolha;
    itensFolha = function (a) {
      const L = f0.apply(this, arguments);
      try { if (heroi(a) && !L.some((x) => x.d && x.d.op === "linha")) { const t = texto(a); L.push({ g: "Ação", ico: "↕", nome: "Ir para a " + destino(a), sub: t.sub, extra: t.off, d: { op: "linha" }, at: `data-linha="${a.id}"` }); } } catch (x) {}
      return L;
    };
    const h0 = htmlAcoes;
    htmlAcoes = function (a) {
      const h = h0.apply(this, arguments);
      try {
        if (!heroi(a) || a.orbCreature) return h;
        const t = texto(a), m = h.search(/<\/div>\s*<div class="pas-man"/), i = m >= 0 ? m : h.indexOf("</div>");
        if (i < 0) return h;
        return h.slice(0, i) + `<button class="acao linha43" data-linha="${a.id}" ${t.off ? "disabled" : ""}><i class="ai" style="background:#6b4a2a">↕</i><b>Ir para a ${destino(a)}</b><small>${esc(t.sub)}</small></button>` + h.slice(i);
      } catch (x) { return h; }
    };
    W.__retaguarda43api = { mudar, comecaTras };
    return true;
  }
  // nomes declarados com const na mesa não ficam em window
  W.__retaguardaOk = () => { try { return typeof podeLinhaLivre === "function" && typeof simbAtiva === "function" && typeof _fechaPed === "function"; } catch (x) { return false; } };
  W.__retaguardaLivre = (a) => M.livre || !!podeLinhaLivre(a);
  if (!instalar()) { const t = setInterval(() => { if (instalar()) clearInterval(t); }, 200); }
})();
