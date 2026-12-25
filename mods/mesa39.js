/* Perdedores · V39: vários campos de batalha na mesma mesa.
   O campo ativo continua no estado normal da mesa (M); os outros ficam guardados em M.campos.
   Cada campo guarda combatentes, rodada, vez, registro e estatísticas; jogadores, banidos e chat são da mesa toda.
   O mestre escolhe quais personagens dos jogadores estão em cada campo. */
(function () {
  "use strict";
  if (window.__mesa39) return;
  const W = window, D = document;
  const GLOBAL = new Set(["nome", "pj", "fora", "ban", "pedFeitos", "enq", "chat", "sessao", "t", "mostrarInim", "ocultar", "campos", "campoId", "campoNome", "defPed"]);
  const e9 = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function garantir() {
    if (!M.campoId) { M.campoId = "c1"; M.campoNome = M.campoNome || "Campo 1"; }
    M.campos = M.campos || {};
  }
  function lista() {
    garantir();
    const l = [{ id: M.campoId, nome: M.campoNome, ativo: true, n: (M.c || []).length, rodada: M.rodada || 1 }];
    for (const [id, f] of Object.entries(M.campos)) l.push({ id, nome: f.nome, ativo: false, n: ((f.estado || {}).c || []).length, rodada: (f.estado || {}).rodada || 1 });
    return l;
  }
  function guardarAtivo() {
    const est = {};
    for (const k of Object.keys(M)) if (!GLOBAL.has(k)) { est[k] = M[k]; delete M[k]; }
    M.campos[M.campoId] = { nome: M.campoNome, estado: clone(est) };
  }
  function trocar(id) {
    garantir();
    if (!souMestre || id === M.campoId || !M.campos[id]) return;
    const alvo = M.campos[id];
    guardarAtivo();
    delete M.campos[id];
    const base = { rodada: 1, vez: 0, livre: false, log: [], c: [], hist: [], ordAj: [], ultHab: {} };
    Object.assign(M, base, clone(alvo.estado || {}));
    M.campoId = id; M.campoNome = alvo.nome || "Campo";
    UI.atk = null; UI.modal = null; UI.pedidos = [];
    log("Campo de batalha: " + M.campoNome + ".");
    commit();
  }
  function novo(nome) {
    garantir();
    if (!souMestre) return;
    let k = Object.keys(M.campos).length + 2, id;
    do { id = "c" + k++; } while (id === M.campoId || M.campos[id]);
    M.campos[id] = { nome: nome || "Campo " + (lista().length + 1), estado: { rodada: 1, vez: 0, livre: false, log: [], c: [], hist: [], ordAj: [], ultHab: {}, semPJ: [] } };
    commit();
    return id;
  }
  function renomear(id, nome) {
    garantir();
    nome = String(nome || "").trim().slice(0, 40);
    if (!souMestre || !nome) return;
    if (id === M.campoId) M.campoNome = nome; else if (M.campos[id]) M.campos[id].nome = nome;
    commit();
  }
  function apagar(id) {
    garantir();
    if (!souMestre || id === M.campoId || !M.campos[id]) return;
    const n = M.campos[id].nome;
    delete M.campos[id];
    log("Campo apagado: " + n + ".");
    commit();
  }
  function semPJ(id) { return id === M.campoId ? (M.semPJ || []) : ((M.campos[id] && M.campos[id].estado && M.campos[id].estado.semPJ) || []); }
  function alternarPJ(id, uid) {
    garantir();
    if (!souMestre) return;
    const l = semPJ(id).slice(), i = l.indexOf(uid);
    i >= 0 ? l.splice(i, 1) : l.push(uid);
    if (id === M.campoId) { M.semPJ = l; montarP(); } else if (M.campos[id]) { M.campos[id].estado = M.campos[id].estado || {}; M.campos[id].estado.semPJ = l; }
    commit();
  }
  W.__mesa39api = { lista, trocar, novo, renomear, apagar, alternarPJ, semPJ };

  function instalar() {
    if (typeof montarP !== "function" || typeof render !== "function" || typeof abrir !== "function" || typeof M === "undefined" || !W.__mesa38) return false;
    W.__mesa39 = 1;
    const monta0 = montarP;
    montarP = function () {
      const r = monta0.apply(this, arguments);
      (M.semPJ || []).forEach((u) => { delete P[u]; });
      return r;
    };
    const painel0 = painelJogador;
    painelJogador = function () {
      if (MODO === "db" && !souMestre && UI.tela !== "tv" && meuId && (M.semPJ || []).includes(meuId))
        return `<div class="entrar"><div><b>Seu personagem está em outro campo de batalha.</b><p>O mestre está conduzindo ${e9(M.campoNome || "outro campo")} agora. Quando o seu campo voltar, você aparece de novo.</p></div></div>`;
      return painel0.apply(this, arguments);
    };
    const rnd0 = render;
    render = function () {
      const r = rnd0.apply(this, arguments);
      try { botao(); } catch (e) {}
      return r;
    };
    function botao() {
      if (typeof MODO !== "undefined" && MODO === "carregando") return;
      const l = lista(), ref = D.querySelector('[data-act="config"]');
      let b = D.querySelector("[data-campos39]");
      if (souMestre && UI.tela !== "tv" && ref) {
        if (!b) { b = D.createElement("button"); b.className = "b"; b.dataset.campos39 = "1"; ref.parentNode.insertBefore(b, ref); }
        b.textContent = "🗺 " + (M.campoNome || "Campo 1") + (l.length > 1 ? " · " + l.length : "");
        b.title = "Campos de batalha";
      } else if (b) b.remove();
      let t = D.querySelector(".campo39-tag");
      if (l.length > 1 && UI.tela !== "tv") {
        const h = D.querySelector("header h1, .topo h1, h1");
        if (h && !t) { t = D.createElement(souMestre ? "button" : "span"); t.className = "campo39-tag"; if (souMestre) { t.type = "button"; t.dataset.campos39 = "1"; t.title = "Trocar de campo"; } h.after(t); }
        if (t) t.textContent = "🗺 " + (M.campoNome || "") + (souMestre ? " ▾" : "");
      } else if (t) t.remove();
    }
    function modal() {
      abrir(() => {
        const l = lista(), pjs = Object.entries(Object.assign({}, M.pj || {})).map(([u, v]) => [u, (v && v.c && v.c.nome) || (UI.nomes && UI.nomes[u]) || "jogador"]);
        Object.keys(P || {}).forEach((u) => { if (!pjs.some((x) => x[0] === u)) pjs.push([u, P[u].nome]); });
        return `<h3>Campos de batalha</h3><p class="muted small">Cada campo guarda os próprios combatentes, rodada, vez e registro. Os jogadores veem só o campo ativo. Marque quem está em cada campo.</p>
        <div class="campos39">${l.map((f) => `<section class="c39 ${f.ativo ? "on" : ""}"><div class="c39h"><input data-c39nome="${f.id}" value="${e9(f.nome)}" maxlength="40" aria-label="Nome do campo"><span class="muted small">${f.n} combatente${f.n === 1 ? "" : "s"} · rodada ${f.rodada}</span>${f.ativo ? '<b class="c39at">ativo</b>' : `<button class="b sm pri" data-c39ir="${f.id}">Ir para este campo</button><button class="b sm" data-c39del="${f.id}">Apagar</button>`}</div>
        ${pjs.length ? `<div class="c39pj">${pjs.map(([u, n]) => `<label class="chk"><input type="checkbox" data-c39pj="${f.id}|${e9(u)}" ${semPJ(f.id).includes(u) ? "" : "checked"}> ${e9(n)}</label>`).join("")}</div>` : ""}</section>`).join("")}</div>
        <div class="row"><button class="b pri" data-c39novo="1">+ Novo campo</button><button class="b" data-act="fechar">Fechar</button></div>`;
      });
    }
    D.addEventListener("click", (ev) => {
      const t = ev.target.closest && ev.target.closest("[data-campos39],[data-c39ir],[data-c39del],[data-c39novo]");
      if (!t || !souMestre) return;
      ev.preventDefault(); ev.stopPropagation();
      if (t.dataset.campos39) return modal();
      if (t.dataset.c39novo) { novo(); return modal(); }
      if (t.dataset.c39ir) { trocar(t.dataset.c39ir); return; }
      if (t.dataset.c39del) {
        if (t.dataset.conf !== "1") { t.dataset.conf = "1"; t.textContent = "Toque de novo para apagar"; return; }
        apagar(t.dataset.c39del); return modal();
      }
    }, true);
    D.addEventListener("change", (ev) => {
      const t = ev.target;
      if (!souMestre || !t || !t.dataset) return;
      if (t.dataset.c39nome) renomear(t.dataset.c39nome, t.value);
      if (t.dataset.c39pj) { const [id, u] = t.dataset.c39pj.split("|"); alternarPJ(id, u); }
    }, true);
    return true;
  }
  if (!instalar()) { let k = 0; const t = setInterval(() => { if (instalar() || ++k > 300) clearInterval(t); }, 100); }
})();
