/* V40 — Despertar: a habilidade do Desperto pode ser a ação extra do turno (1×), mesmo usada ANTES do ataque.
   Antes, a primeira habilidade gastava a ação principal e o ataque básico ficava bloqueado;
   só funcionava na ordem ataque → habilidade. Agora a primeira habilidade usa a ação extra do Despertar
   e a ação principal continua livre (ataque, outra habilidade, talento...). Passiva fragmentada não ganha. */
(function () {
  const W = window;
  if (W.__desperto40) return;
  function instalar() {
    if (typeof classificar !== "function" || typeof _despP !== "function") return false;
    W.__desperto40 = 1;
    const c0 = classificar;
    classificar = function (e, o) {
      const r = c0.apply(this, arguments);
      try {
        if (r && r.cat === "principal" && o && o.op === "hab" && _despP(e) && e.despR !== M.rodada && !M.livre) {
          const a = atual();
          if ((a && a.id === e.id) || e.pos === "tras") return { cat: "extra-passiva", k: "desperto" };
        }
      } catch (x) {}
      return r;
    };
    return true;
  }
  if (!instalar()) { const t = setInterval(() => { if (instalar()) clearInterval(t); }, 300); }
})();
