/* Perdedores · V40 · correções gerais da mesa (varredura de 26/12).
   1. Fragilidade e Resistência vindas de habilidade, passiva, talento ou inimigo entravam sem o tipo de dano
      ("Fragilidade" em vez de "Fragilidade: Fogo") e não faziam nada. Agora:
      - se a habilidade tem tipo de dano, o efeito fica nesse tipo;
      - se não tem, o efeito fica no primeiro tipo de dano que o alvo sofrer (o log avisa).
      Aplicar na mão pela janela de efeitos continua igual (o mestre escolhe o tipo).
   2. Habilidade de Purificação tirava tudo, até Amarras do destino ("não pode ser purificado"), a Exaustão mágica
      do domínio quebrado e a Exaustão de energia (−20, até o fim do combate). Esses ficam.
   3. Supressão ("não pode usar talentos nem habilidades") só barrava o pedido do jogador; a janela do mestre
      (e a mesa local) deixava usar. Agora barra também ali, com aviso. */
(function () {
  "use strict";
  const W = window;
  const PEND = /^(Fragilidade|Resistência)$/;
  const NAO_PURIFICA = /^(Amarras do destino|Exaustão mágica|Exaustão \(energia\))/i;
  let elemAtual = "";
  const tipoReal = (t) => !!t && t !== "Verdadeiro" && typeof TIPOS !== "undefined" && TIPOS.includes(t);

  function fixarTipo(alvo, tipo) {
    if (!alvo || !alvo.ef || !tipoReal(tipo)) return;
    alvo.ef.forEach((e) => {
      if (!PEND.test(e.nome)) return;
      const novo = e.nome + ": " + tipo;
      if (alvo.ef.some((o) => o !== e && o.nome === novo)) { e._rem40 = 1; return; }
      e.nome = novo;
      try { log(alvo.nome + ": " + novo.replace(": ", " fica no tipo ") + "."); } catch (x) {}
    });
    alvo.ef = alvo.ef.filter((e) => !e._rem40);
  }

  function instalar() {
    if (typeof addEfeito !== "function" || typeof aplicarDano !== "function" || typeof executarHab0 !== "function") return false;
    if (addEfeito.__m40) return true;
    const af0 = addEfeito;
    addEfeito = function (a, nome) {
      const r = af0.apply(this, arguments);
      try {
        if (a && PEND.test(String(nome || "")) && elemAtual) fixarTipo(a, elemAtual);
      } catch (x) {}
      return r;
    };
    addEfeito.__m40 = 1;
    const eh0 = executarHab0;
    executarHab0 = function (p) {
      const ant = elemAtual;
      let guarda = [];
      try {
        const de = p && C(p.de), h = de && de.habs && de.habs[p.i];
        elemAtual = h && typeof elemTipo === "function" ? elemTipo(h.elem) : "";
        if (h && typeof tipoHabCanonico === "function" && tipoHabCanonico(h) === "Purificação")
          guarda = (p.alvos || []).map((x) => C(x.id)).filter(Boolean).map((t) => [t, (t.ef || []).filter((e) => NAO_PURIFICA.test(e.nome))]).filter(([, l]) => l.length);
      } catch (x) { elemAtual = ""; }
      try { return eh0.apply(this, arguments); }
      finally {
        elemAtual = ant;
        guarda.forEach(([t, l]) => {
          const volta = l.filter((e) => !(t.ef || []).includes(e));
          if (volta.length) { t.ef = (t.ef || []).concat(volta); try { log(volta.map((e) => e.nome).join(", ") + " não sai com purificação (" + t.nome + ")."); } catch (x) {} }
        });
      }
    };
    // Supressão: o mestre também não usa habilidade nem talento de quem está suprimido
    const supr = (a) => a && typeof temEf === "function" && temEf(a, /^Supressão/);
    const avisa = (a) => { const t = a.nome + " está sob Supressão: não pode usar talentos nem habilidades."; try { log(t); UI.aviso = t; if (typeof toast === "function") toast(t); commit(); render(); } catch (x) {} };
    if (typeof mHab === "function") {
      const mh0 = mHab;
      mHab = function (a, i) {
        try { const h = a && a.habs && a.habs[i]; if (supr(a) && h && tipoHabCanonico(h) !== "Passiva") { avisa(a); return; } } catch (x) {}
        return mh0.apply(this, arguments);
      };
    }
    if (typeof usarTalento === "function") {
      const ut0 = usarTalento;
      usarTalento = function (a, t) {
        try { if (supr(a) && t && t.tipo !== "passivo") { avisa(a); return false; } } catch (x) {}
        return ut0.apply(this, arguments);
      };
    }
    const ad0 = aplicarDano;
    aplicarDano = function (a, v, tipo) {
      try { if (a && a.ef && a.ef.some((e) => PEND.test(e.nome))) fixarTipo(a, tipo); } catch (x) {}
      return ad0.apply(this, arguments);
    };
    W.__mesa40api = { fixarTipo };
    return true;
  }
  if (!instalar()) { const t = setInterval(() => { if (instalar()) clearInterval(t); }, 300); }
})();
