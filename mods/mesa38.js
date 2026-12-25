/* Perdedores · V38: jogador removido pode voltar; mestre pode banir o jogador (não o personagem).
   A remoção deixa de comparar relógios de aparelhos diferentes: cada entrada do jogador leva a marca
   da última remoção que ele viu (fv). Entrada com a marca atual vale; entrada antiga fica de fora. */
(function () {
  "use strict";
  if (window.__mesa38) return;
  const W = window, D = document;
  const esc8 = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function banido(uid) { return !!(M && M.ban && uid && M.ban[uid]); }
  function instalar() {
    if (typeof montarP !== "function" || typeof salvarMeuPJ !== "function" || typeof painelJogador !== "function" || typeof tirarPJ !== "function" || typeof M === "undefined") return false;
    W.__mesa38 = 1;
    montarP = function () {
      const a = {}, fora = M.fora || {}, ban = M.ban || {};
      for (const [o, r] of Object.entries(JOGS || {})) {
        if (ban[o]) continue;
        const i = r && r.c ? { c: r.c, t: r.t || 0, fv: r.fv } : null, d = M.pj && M.pj[o];
        const c = d && d.c && (!i || (d.t || 0) > i.t) ? d : i;
        if (!c || !c.c) continue;
        if (fora[o] && c !== d) {
          const vale = c.fv != null ? c.fv === fora[o] : (c.t || 0) > fora[o];
          if (!vale) continue;
        }
        a[o] = clone(c.c);
      }
      P = a;
      Object.keys(P).forEach((k) => { lastP[k] = JSON.stringify(P[k]); });
      try { orb.recover(); } catch (e) {}
    };
    const salvar0 = salvarMeuPJ;
    salvarMeuPJ = function (a) {
      if (a && banido(meuId)) return;
      try {
        if (typeof CTX !== "undefined" && CTX && meuId && a) {
          MEUJOG = MEUJOG || { mesas: {} }; MEUJOG.mesas = MEUJOG.mesas || {};
          const m = (MEUJOG.mesas[CTX.mesa] = MEUJOG.mesas[CTX.mesa] || {});
          m.fv = (M.fora || {})[meuId] || 0;
        }
      } catch (e) {}
      return salvar0.apply(this, arguments);
    };
    const painel0 = painelJogador;
    painelJogador = function () {
      if (MODO === "db" && !souMestre && UI.tela !== "tv" && banido(meuId))
        return '<div class="entrar ban38"><div><b>O mestre tirou você desta mesa.</b><p>Você ainda pode assistir, mas não pode entrar com personagem nem fazer pedidos. Fale com o mestre se achar que foi engano.</p></div></div>';
      return painel0.apply(this, arguments);
    };
    if (typeof lerPedidos === "function") {
      const ler0 = lerPedidos;
      lerPedidos = function () {
        const guarda = JOGS;
        if (M.ban) { const j = {}; for (const [k, v] of Object.entries(JOGS || {})) if (!M.ban[k]) j[k] = v; JOGS = j; }
        try { return ler0.apply(this, arguments); } finally { JOGS = guarda; }
      };
    }
    if (typeof pedir === "function") {
      const pedir0 = pedir;
      pedir = function () { if (banido(meuId)) { UI.aviso = "O mestre tirou você desta mesa."; render(); return; } return pedir0.apply(this, arguments); };
    }
    // jogador banido não entra por nenhum dos botões de entrada
    D.addEventListener("click", (ev) => {
      const b = ev.target.closest && ev.target.closest("[data-hubficha],[data-act=euManual],[data-hubaddf]");
      if (b && !souMestre && banido(meuId)) { ev.preventDefault(); ev.stopImmediatePropagation(); UI.aviso = "O mestre tirou você desta mesa."; render(); }
    }, true);
    D.addEventListener("change", (ev) => {
      if (ev.target && ev.target.matches && ev.target.matches('input[data-arq="eu"]') && !souMestre && banido(meuId)) { ev.stopImmediatePropagation(); ev.target.value = ""; }
    }, true);
    // mestre: banir e desbanir na lista de pessoas
    function banir(uid) {
      if (!souMestre || !uid) return;
      const nome = (UI.nomes && UI.nomes[uid]) || (UI.perfis && UI.perfis[uid] && UI.perfis[uid].name) || (P[uid] && P[uid].nome) || "jogador";
      M.ban = Object.assign({}, M.ban || {}, { [uid]: { t: Date.now(), nome } });
      if (P[uid]) { const pj = P[uid]; delete P[uid]; delete lastP[uid]; try { (pj.invs || []).forEach((v) => removerInv && removerInv(v)); } catch (e) {} }
      tirarPJ(uid);
      log(nome + " foi tirado da mesa pelo mestre.");
      commit();
    }
    function desbanir(uid) {
      if (!souMestre || !M.ban || !M.ban[uid]) return;
      const nome = M.ban[uid].nome || "jogador";
      const b = Object.assign({}, M.ban); delete b[uid]; M.ban = b;
      log(nome + " pode voltar para a mesa.");
      commit();
    }
    W.__mesa38api = { banir, desbanir, banido };
    if (typeof mPessoas === "function") {
      const pess0 = mPessoas;
      mPessoas = function () {
        pess0.apply(this, arguments);
        if (!souMestre) return;
        const f0 = UI.modal;
        if (typeof f0 !== "function") return;
        UI.modal = function () {
          let h = f0.apply(this, arguments);
          const uids = new Set(Object.keys(P || {}));
          (UI.peers || []).forEach((p) => { if (p.by && !p.isMe && p.kind !== "agent") uids.add(p.by); });
          const ban = M.ban || {};
          const nomeDe = (u) => (UI.perfis && UI.perfis[u] && UI.perfis[u].name) || (UI.nomes && UI.nomes[u]) || (ban[u] && ban[u].nome) || "jogador";
          const lista = [...uids].filter((u) => u !== meuId && !ban[u]);
          const sec = (lista.length ? `<p class="lbl">Tirar jogador da mesa</p><p class="muted small">Remover o personagem não impede o jogador de voltar com ele ou com outro. Banir tira o jogador: ele não entra com nenhum personagem até você liberar.</p><ul class="pess">${lista.map((u) => `<li><span><b>${esc8(nomeDe(u))}</b>${P[u] ? `<br><small>joga com ${esc8(P[u].nome)}</small>` : ""}</span><button class="b sm" data-ban38="${esc8(u)}">Banir</button></li>`).join("")}</ul>` : "")
            + (Object.keys(ban).length ? `<p class="lbl">Banidos desta mesa</p><ul class="pess">${Object.keys(ban).map((u) => `<li><span><b>${esc8(nomeDe(u))}</b></span><button class="b sm" data-desban38="${esc8(u)}">Liberar</button></li>`).join("")}</ul>` : "");
          return h.replace('<p class="muted small">Os participantes autorizados', sec + '<p class="muted small">Os participantes autorizados');
        };
        render();
      };
    }
    D.addEventListener("click", (ev) => {
      const b = ev.target.closest && ev.target.closest("[data-ban38],[data-desban38]");
      if (!b || !souMestre) return;
      ev.preventDefault(); ev.stopPropagation();
      if (b.dataset.ban38) {
        if (b.dataset.conf !== "1") { b.dataset.conf = "1"; b.textContent = "Toque de novo para banir"; return; }
        banir(b.dataset.ban38);
      } else desbanir(b.dataset.desban38);
      if (typeof mPessoas === "function") mPessoas();
    }, true);
    return true;
  }
  if (!instalar()) { let k = 0; const t = setInterval(() => { if (instalar() || ++k > 300) clearInterval(t); }, 100); }
})();
