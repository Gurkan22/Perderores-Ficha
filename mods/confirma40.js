/* V40 — Ataque do mestre num personagem de jogador: primeiro o mestre escolhe o alvo e confirma;
   só depois o jogador recebe o pedido de Esquivar/Bloquear (e o relógio de 12 s começa).
   Trocar o alvo volta para a confirmação. "Decidir pelo jogador" continua disponível. */
(function () {
  const W = window, D = document;
  if (W.__confirma40) return;
  let RENDER = false;
  function instalar() {
    if (typeof mAtaque !== "function" || typeof pedirDefesa !== "function") return false;
    W.__confirma40 = 1;
    const p0 = pedirDefesa;
    pedirDefesa = function () {
      if (RENDER && UI.atk && !UI.atk.confirmado) return;
      return p0.apply(this, arguments);
    };
    const m0 = mAtaque;
    mAtaque = function () {
      let r;
      RENDER = true;
      try { r = m0.apply(this, arguments); } finally { RENDER = false; }
      try {
        const f = UI.modal;
        if (typeof f !== "function" || f.__c40) return r;
        const g = function () {
          RENDER = true;
          let h;
          try { h = f.apply(this, arguments); } finally { RENDER = false; }
          try {
            const a = UI.atk;
            if (!a || a.confirmado || a.mestreDecide || typeof h !== "string") return h;
            const i = h.indexOf('<div class="def-espera">');
            const fim = '<button class="b" data-act="aMestreDec">Decidir pelo jogador</button></div>';
            const j = h.indexOf(fim, i);
            if (i < 0 || j < 0) return h;
            const alvo = C(a.alvo), de = C(a.de);
            const quem = alvo && alvo.dono && UI.nomes && UI.nomes[alvo.dono] ? UI.nomes[alvo.dono] : "o jogador";
            const bloco = `<div class="atk40"><p>Ataque de valor <b>${esc(de ? de.cd : "")}</b> em <b>${esc(alvo ? alvo.nome : "")}</b>.</p><p class="muted small">Quando você confirmar, ${esc(quem)} recebe o pedido para esquivar ou bloquear.</p></div><div class="row"><button class="b pri" data-atk40ok>Atacar ${esc(alvo ? alvo.nome : "")}</button><button class="b" data-act="aMestreDec">Decidir pelo jogador</button></div>`;
            return h.slice(0, i) + bloco + h.slice(j + fim.length);
          } catch (e) { return h; }
        };
        g.__c40 = 1;
        UI.modal = g;
        render();
      } catch (e) { console.warn("confirma40", e); }
      return r;
    };
    D.addEventListener("click", (e) => {
      const b = e.target.closest && e.target.closest("[data-atk40ok]");
      if (!b || !UI.atk) return;
      e.preventDefault(); e.stopPropagation();
      const s = D.getElementById("aAlvo");
      if (s && s.value) UI.atk.alvo = s.value;
      UI.atk.confirmado = true;
      render();
    }, true);
    D.addEventListener("change", (e) => {
      if (e.target && e.target.id === "aAlvo" && UI.atk && UI.atk.alvo !== e.target.value) UI.atk.confirmado = false;
    }, true);
    return true;
  }
  if (!instalar()) { const t = setInterval(() => { if (instalar()) clearInterval(t); }, 300); }
})();
