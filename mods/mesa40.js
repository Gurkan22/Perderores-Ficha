/* Perdedores · V40 · correções gerais da mesa (varredura de 26/12).
   1. Fragilidade e Resistência vindas de habilidade, passiva, talento ou inimigo entravam sem o tipo de dano
      ("Fragilidade" em vez de "Fragilidade: Fogo") e não faziam nada. Agora:
      - se a habilidade tem tipo de dano, o efeito fica nesse tipo;
      - se não tem, o efeito fica no primeiro tipo de dano que o alvo sofrer (o log avisa).
      Aplicar na mão pela janela de efeitos continua igual (o mestre escolhe o tipo).
   2. Habilidade de Purificação tirava tudo, até Amarras do destino ("não pode ser purificado"), a Exaustão mágica
      do domínio quebrado e a Exaustão de energia (−20, até o fim do combate). Esses ficam.
   3. Supressão ("não pode usar talentos nem habilidades") só barrava o pedido do jogador; a janela do mestre
      (e a mesa local) deixava usar. Agora barra também ali, com aviso.
   4. Passivas que revivem (26/12):
      - Condenado (Maldição, origem principal): "sempre que receber dano fatal, retorna a custo de 3d6 de sanidade".
        Só disparava se o golpe levasse o HP ao −máximo (morte); o golpe que derruba (HP a 0) deixava agravado.
        Agora o golpe que derruba já faz voltar com 1 de HP, pagando 3d6 de sanidade (igual às outras passivas
        do livro que disparam "ao ser reduzido a 0 HP"). Não dispara em delírio (sanidade zerada).
      - Reflexo Muscular e a entidade do Contrapeso Existencial ficavam de pé no texto, mas a mesa tratava como
        agravado/delírio (perdia a vez e saía da lista de alvos). Ajuste no index (fora/impedido) e no agravado29;
        aqui só os selos do cartão (REFLEXO sem AGRAVADO, ENTIDADE no lugar de DELÍRIO).
      - Quem volta (Maldição, Pacto de Sangue, Sethos, Protocolo de Emergência...) não fica mais com o
        "caiu: estado agravado" no registro.
   5. Duração em rodadas conta por ciclo (26/12): o efeito aplicado no turno de alguém só perde uma rodada quando a
      vez volta a essa mesma pessoa (um ciclo completo). Antes caía uma rodada no fim da rodada em que entrou, mesmo
      aplicado no último turno. Efeitos aplicados fora do combate (sem vez) seguem contando no fim da rodada. */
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
    // 4. Condenado volta no golpe que derruba; limpa o "caiu" de quem voltou
    const ad1 = aplicarDano;
    aplicarDano = function (a, v, tipo, rec) {
      const alvo = a && a.hp ? a : null, hp0 = alvo ? alvo.hp.v : 0, t0 = Date.now();
      const r = ad1.apply(this, arguments);
      try {
        const c = alvo && (C(alvo.id) || alvo);
        if (c && c.hp && hp0 > 0 && c.hp.v <= 0 && !c.reflexo && !morto(c) && typeof oP === "function" && oP(c, "condenado") && c.sp && c.sp.m && c.sp.v > 0) {
          const custo = rolar("3d6").t;
          c.sp.v -= custo; c.hp.v = 1;
          log("☠ " + c.nome + " recebe um golpe fatal e retorna (Maldição): perde " + custo + " de sanidade.");
          if (c.sp.v <= 0) log(c.nome + " entrou em delírio.");
          try { W.__checarMortes && W.__checarMortes(); } catch (x) {}
        }
        if (c && c.hp && hp0 > 0 && (c.hp.v > 0 || c.reflexo)) {
          const re = new RegExp("^" + c.nome.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + " caiu: estado agravado\\.$");
          const limpa = (L) => (L || []).filter((l) => !((l.ts || 0) >= t0 && re.test(l.t || "")));
          M.log = limpa(M.log); if (c.lg) c.lg = limpa(c.lg);
        }
      } catch (x) {}
      return r;
    };
    // selos do cartão
    if (typeof estados === "function") {
      const es0 = estados;
      estados = function (a) {
        let e = es0.apply(this, arguments);
        try {
          if (a && a.reflexo) e = e.filter((x) => x[1] !== "AGRAVADO");
          if (a && a.entidade) { e = e.filter((x) => x[1] !== "DELÍRIO"); e.unshift(["exa", "ENTIDADE"]); }
        } catch (x) {}
        return e;
      };
    }
    // a entidade e o reflexo acabam com o combate
    if (typeof rolarIniciativa === "function") {
      const ri0 = rolarIniciativa;
      rolarIniciativa = function () { try { todos().forEach((c) => { delete c.entidade; delete c.skCd; }); } catch (x) {} return ri0.apply(this, arguments); };
    }
    // 5. duração por ciclo: âncora = quem estava na vez quando o efeito entrou
    const af1 = addEfeito;
    addEfeito = function (a) {
      const antes = a && a.ef ? new Map(a.ef.map((e) => [e, e.dur])) : null;
      const r = af1.apply(this, arguments);
      try {
        const vez = typeof atual === "function" && !M.livre ? atual() : null;
        if (a && a.ef && antes && vez) a.ef.forEach((e) => {
          if (e.conta !== "r" || e.inf || !(e.dur > 0)) return;
          if (!antes.has(e) || e.dur > antes.get(e)) { e.anc40 = vez.id; e.apR40 = M.rodada; e.dec40 = M.rodada; }
        });
      } catch (x) {}
      return r;
    };
    // fim da rodada: quem já contou nesta rodada (ou acabou de entrar) não perde de novo; se a vez da âncora
    // não aconteceu (morreu, saiu, perdeu o turno), conta aqui mesmo
    if (typeof fimRodada === "function") {
      const fr0 = fimRodada;
      fimRodada = function () {
        try {
          todos().forEach((c) => (c.ef || []).forEach((e) => {
            if (!e.anc40 || e.conta !== "r" || e.inf || !(e.dur > 0)) return;
            if (e.dec40 === M.rodada) e.dur++;
            else e.dec40 = M.rodada;
          }));
        } catch (x) {}
        return fr0.apply(this, arguments);
      };
    }
    if (typeof autoContadores === "function") {
      const ac0 = autoContadores;
      autoContadores = function (a) {
        try {
          if (souMestre && a && !M.livre) todos().forEach((c) => {
            let venceu = false;
            (c.ef || []).forEach((e) => {
              if (e.anc40 !== a.id || e.conta !== "r" || e.inf || !(e.dur > 0) || e.dec40 === M.rodada) return;
              e.dec40 = M.rodada; e.dur--;
              if (e.dur <= 0) venceu = true;
            });
            if (venceu) {
              const outros = c.ef.filter((e) => e.conta === "r" && e.dur === 0 && !e.inf && !e.anc40);
              outros.forEach((e) => (e.inf = true));
              try { expirar(c, "r"); } finally { outros.forEach((e) => (e.inf = false)); }
            }
          });
        } catch (x) { console.warn("mesa40 ciclo", x); }
        return ac0.apply(this, arguments);
      };
    }
    // 6. registro do ataque de inimigo: mostra o dado rolado e o total antes do "sofre"
    if (typeof executarAtaque0 === "function") {
      const ea1 = executarAtaque0;
      executarAtaque0 = function (p) {
        let q = p;
        try {
          const de = p && C(p.de), alvo = p && C(p.alvo);
          if (de && alvo && de.lado !== "a" && p.ok && p.dano && !/^\s*\d+\s*$/.test(String(p.dano)) && typeof rolar === "function") {
            const r = rolar(String(p.dano));
            q = Object.assign({}, p, { dano: String(r.t) });
            log("⚔ " + de.nome + " → " + alvo.nome + ": " + ((de.arma && de.arma.nome) || "ataque") + " " + p.dano + (r.d && r.d.length ? " [" + r.d.join(", ") + "]" : "") + " = " + r.t + " de dano" + (p.tipo ? " (" + p.tipo + ")" : "") + (p.crit ? ", crítico" : "") + ".");
          }
        } catch (x) { q = p; }
        const t0 = Date.now(), res = ea1.call(this, q, ...Array.prototype.slice.call(arguments, 1));
        try { (M.log || []).forEach((l) => { if ((l.ts || 0) >= t0 && l.t) l.t = l.t.replace("(Ataque básico (Ataque básico))", "(Ataque básico)"); }); } catch (x) {}
        return res;
      };
    }
    W.__mesa40api = { fixarTipo };
    return true;
  }
  if (!instalar()) { const t = setInterval(() => { if (instalar()) clearInterval(t); }, 300); }
})();
