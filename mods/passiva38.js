/* Perdedores · V38: aprimorar a passiva com pontos de habilidade.
   O nível da passiva (0 a 5) usa os mesmos pontos de habilidade das ativas (campo H da ficha).
   Como passiva não gasta energia, o nível mexe no lado do custo dela:
   recarga −1 rodada por nível (mínimo 1), custo de HP ou sanidade dividido por 1 + 0,2 × nível,
   acúmulos exigidos −1 a cada 2 níveis (mínimo 1) e +1 de folga no balanço por nível. */
(function () {
  "use strict";
  if (window.__passiva38) return;
  const W = window;
  function nivelP(a) { return Math.max(0, Math.min(5, parseInt(a && a.H) || 0)); }
  function efetivo(r, n) {
    return {
      cdR: Math.max(1, (r.cdR || 1) - n),
      custoV: Math.max(1, Math.ceil((r.custoV || 0) / (1 + 0.2 * n))),
      acMax: Math.max(1, (r.acMax || 1) - Math.floor(n / 2)),
    };
  }
  // regra do livro: vantagem vale para um atributo ou rolagem só; o jogador escolhe em quê
  const VANT = [["acerto", "acerto dos ataques"], ["esquiva", "esquiva"], ["bloqueio", "bloqueio"], ["percepcao", "testes de Percepção"],
    ["forca", "testes de Força"], ["destreza", "testes de Destreza"], ["constituicao", "testes de Constituição"], ["inteligencia", "testes de Inteligência"],
    ["espirito", "testes de Espírito"], ["poder", "testes de Poder"], ["social", "testes sociais"]];
  const vantTxt = (r) => (VANT.find((v) => v[0] === (r.vantEm || "acerto")) || VANT[0])[1];
  W.__passiva38api = { nivelP, efetivo, VANT };
  function instalar() {
    if (typeof textoPassiva !== "function" || typeof avaliarPassiva !== "function" || typeof telaPassiva !== "function" || typeof pasDe !== "function") return false;
    W.__passiva38 = 1;
    const texto0 = textoPassiva;
    textoPassiva = function (a) {
      const n = nivelP(a);
      const comVant = (t) => (t && pasDe(a).vant ? t.replace("Recebe uma vantagem", "Recebe vantagem em " + vantTxt(pasDe(a))) : t);
      // passiva sem nada montado (só a descrição escrita) não ganha o trecho automático vazio "PASSIVA. Sempre ativa: ."
      const vazio = (t) => (/^PASSIVA(?: \(nível \d\))?\.\s*Sempre ativa:\s*\.\s*$/.test(String(t || "").trim()) ? "" : t);
      if (!n) return comVant(vazio(texto0.apply(this, arguments)));
      const r = pasDe(a), guarda = { cdR: r.cdR, custoV: r.custoV, acMax: r.acMax };
      Object.assign(r, efetivo(r, n));
      try {
        let t = vazio(texto0.apply(this, arguments));
        return t ? comVant(t.replace(/^PASSIVA\./, "PASSIVA (nível " + n + ").")) : t;
      } finally { Object.assign(r, guarda); }
    };
    const aval0 = avaliarPassiva;
    avaliarPassiva = function (a) {
      const res = aval0.apply(this, arguments), n = nivelP(a);
      if (!n || !res || res.nivel === "proibida") return Object.assign(res || {}, { nivelPas: n });
      const E = res.limite + n, b = res.poder;
      res.limite = E; res.nivelPas = n;
      res.nivel = b < 1 ? "vazia" : b <= E - 1 ? "fraca" : b <= E ? "equilibrada" : b <= E + 1 ? "forte" : "acima";
      return res;
    };
    if (typeof barraPassiva === "function") {
      const barra0 = barraPassiva;
      barraPassiva = function (a) {
        const h = barra0.apply(this, arguments), n = nivelP(a);
        return n ? h.replace(/de condição\)/, "de condição + " + n + " do nível)") : h;
      };
    }
    const tela0 = telaPassiva;
    telaPassiva = function (a) {
      let h = tela0.apply(this, arguments);
      const r = pasDe(a), n = nivelP(a), max = typeof maxHab === "function" ? maxHab(a) : 5, e = efetivo(r, n);
      const linhas = [];
      if (r.restr === "cd") linhas.push(["Recarga", r.cdR + " → " + e.cdR + " rodada" + (e.cdR > 1 ? "s" : "")]);
      if (r.restr === "hp" || r.restr === "san") linhas.push(["Custo por ativação", r.custoV + " → " + e.custoV + (r.restr === "hp" ? " de HP" : " de sanidade")]);
      if (r.restr === "acum") linhas.push(["Acúmulos exigidos", r.acMax + " → " + e.acMax]);
      linhas.push(["Folga no balanço", "+" + n]);
      const sec = `<div class="passo"><span class="pn">5</span><h4>Aprimorar passiva</h4></div>
 ${typeof guia === "function" ? guia("Cada nível gasta 1 ponto de habilidade, igual nas ativas. A passiva não gasta energia, então o nível deixa ela mais barata de outro jeito: <b>−1 rodada de recarga</b> por nível, <b>custo de HP ou sanidade dividido</b> por 1 + 0,2 × nível, <b>−1 acúmulo exigido</b> a cada 2 níveis e <b>+1 de folga</b> no balanço por nível, para caber mais efeito com a mesma condição.") : ""}
 <div class="g2">${stepper("fH", "Nível da passiva", Math.min(n, max), 0, max, max ? "1 ponto de habilidade por nível · sobra " + Math.max(0, max - n) : "sem pontos de habilidade ainda")}<div class="pas38">${linhas.map(([k, v]) => `<p><small>${k}</small> <b>${v}</b></p>`).join("")}</div></div>`;
      if (r.vant) h = h.replace(/(<input type="checkbox" id="pVant"[^>]*>[^<]*<\/label>)/, '$1<label class="pvem">Vantagem em <select id="pVantEm">' + VANT.map(([k, t]) => `<option value="${k}" ${k === (r.vantEm || "acerto") ? "selected" : ""}>${t}</option>`).join("") + "</select></label>");
      if (n) h = h.replace(/Pode repetir após \d+ rodada\(s\)/g, "Pode repetir após " + e.cdR + " rodada(s)").replace(/A cada \d+ ativações, consome/g, "A cada " + e.acMax + " ativações, consome");
      if (h.includes('class="ed pw"')) {
        // passo a passo: o aprimoramento entra na última etapa, antes de salvar
        const ultima = typeof PW !== "undefined" && Math.max(0, Math.min(PW.length - 1, r.wz || 0)) === PW.length - 1;
        if (ultima) h = h.replace('<div class="pw-nav">', '<div class="pw-blk pas38box">' + sec.replace('<div class="passo"><span class="pn">5</span><h4>Aprimorar passiva</h4></div>', '<h4 class="pw-t">Aprimorar passiva</h4>') + '</div>\n <div class="pw-nav">');
        return h;
      }
      h = h.replace('<div class="passo"><span class="pn">5</span><h4>Descrição</h4></div>', sec + '\n <div class="passo"><span class="pn">6</span><h4>Descrição</h4></div>');
      return h;
    };
    // o nível muda balanço, efeitos e descrição: redesenha o editor da passiva ao mexer nele
    document.addEventListener("change", (ev) => {
      if (ev.target && ev.target.id === "fH" && S.edit && S.edit.tipo === "Passiva") { lerEditor(); lerPassiva && lerPassiva(); render(); }
    });
    document.addEventListener("change", (ev) => {
      if (!S.edit || S.edit.tipo !== "Passiva" || !ev.target) return;
      if (ev.target.id === "pVant") { pasDe(S.edit).vant = ev.target.checked; setTimeout(() => { try { lerEditor(); lerPassiva(); } catch (e) {} render(); }, 0); }
      if (ev.target.id === "pVantEm") { pasDe(S.edit).vantEm = ev.target.value; setTimeout(() => { try { lerEditor(); lerPassiva(); } catch (e) {} S.edit.descMudou = true; render(); }, 0); }
    });
    document.addEventListener("click", (ev) => {
      const b = ev.target.closest && ev.target.closest('[data-dec="fH"],[data-inc="fH"]');
      if (b && S.edit && S.edit.tipo === "Passiva") setTimeout(() => { lerEditor(); lerPassiva && lerPassiva(); render(); }, 0);
    });
    return true;
  }
  if (!instalar()) { let k = 0; const t = setInterval(() => { if (instalar() || ++k > 300) clearInterval(t); }, 100); }
})();
