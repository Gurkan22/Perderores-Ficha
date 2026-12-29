/* V40 — Criador de habilidade do tipo Invocação, mais visual.
   Sem apagar nada: os mesmos campos (Dano, Cura, HP/Salvaguarda, Quantidade, Alvos, Elemento e a lista de efeitos)
   são reorganizados numa "ficha da criatura" com papéis: Atacar, Curar, Proteger, Fortalecer (buffs), Enfraquecer (debuffs).
   Proteger usa o modo da mesa "Salvaguarda vira escudo por ação e Cura vira a vida da criatura"; a descrição leva isso
   para a ficha e a mesa já abre a janela com esse modo marcado. */
(function () {
  const W = window, D = document;
  const $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)];
  const n = (v) => { const x = parseInt(v, 10); return isNaN(x) ? 0 : x; };
  const efDe = (f) => { try { return EF[f.id] || null; } catch (e) { return null; } };
  const modoEsc = (a) => !!a && a.invModo === "escudo";
  const ROLES = [
    ["atk", "⚔", "Atacar", "causa dano a cada turno"],
    ["cur", "✚", "Curar", "cura um aliado a cada turno"],
    ["pro", "🛡", "Proteger", "dá escudo a cada turno"],
    ["buf", "✨", "Fortalecer", "aplica buffs nos aliados"],
    ["deb", "☠", "Enfraquecer", "aplica debuffs nos inimigos"],
  ];
  function papeis(a) {
    const r = Object.assign({}, a.invR || {});
    const fx = (a.fx || []).map(efDe).filter(Boolean);
    if (r.atk == null) r.atk = n(a.D) > 0 || (!n(a.C) && !modoEsc(a) && !fx.length);
    if (r.cur == null) r.cur = !modoEsc(a) && n(a.C) > 0;
    r.pro = modoEsc(a);
    if (r.pro) r.cur = false;
    r.buf = r.buf || fx.some((e) => e.g === "buff");
    r.deb = r.deb || fx.some((e) => e.g === "debuff");
    return r;
  }
  const rotulo = (stp, t, sub) => { if (!stp) return; const sp = stp.querySelector(":scope > span"); if (sp) sp.innerHTML = t + (sub ? "<small>" + sub + "</small>" : ""); };
  const setVal = (id, v) => { const i = D.getElementById(id); if (!i || n(i.value) === v) return; i.value = v; i.dispatchEvent(new Event("input", { bubbles: true })); i.dispatchEvent(new Event("change", { bubbles: true })); };

  function montar() {
    const ed = $("#editor");
    if (typeof S === "undefined" || !S.edit || S.edit.tipo !== "Invocação" || !ed) return;
    if ($(".inv40", ed)) return;
    const stp = (id) => { const i = D.getElementById(id); return i && i.closest(".stp"); };
    const fD = stp("fD"), fC = stp("fC"), fS = stp("fS"), fQ = stp("fQ"), fQA = stp("fQA"), fH = stp("fH");
    const elemLab = D.getElementById("fElem") && D.getElementById("fElem").closest("label");
    if (!fD || !fC || !fS || !fQ) return;
    const grade = fD.parentElement;
    const a = S.edit;
    const box = D.createElement("div");
    box.className = "inv40";
    box.innerHTML = `
      <div class="inv40-top">
        <section class="inv40-card inv40-cri"><h5>🐾 A criatura</h5><div class="inv40-slots" data-s="cri"></div></section>
        <aside class="inv40-ficha" aria-live="polite"></aside>
      </div>
      <p class="inv40-q"><b>O que ela faz a cada turno?</b> <small>Toque para ligar. Dá para combinar.</small></p>
      <div class="inv40-roles" role="group" aria-label="Papéis da invocação">${ROLES.map(([k, ic, t, s]) => `<button type="button" class="inv40-role" data-r="${k}" aria-pressed="false"><i aria-hidden="true">${ic}</i><b>${t}</b><small>${s}</small></button>`).join("")}</div>
      <div class="inv40-det">
        <section class="inv40-card" data-c="atk"><h5>⚔ Ataque</h5><div class="inv40-slots" data-s="atk"></div><p class="inv40-nota">Qualquer tipo de dano vale, inclusive Mental (atinge a sanidade).</p></section>
        <section class="inv40-card" data-c="cur"><h5>✚ Cura</h5><div class="inv40-slots" data-s="cur"></div></section>
        <section class="inv40-card" data-c="pro"><h5>🛡 Proteção</h5><div class="inv40-slots" data-s="pro"></div><p class="inv40-nota">Neste modo a vida da criatura vem do campo Cura, e a Salvaguarda vira o escudo que ela dá por ação.</p></section>
        <section class="inv40-card" data-c="buf"><h5>✨ Buffs</h5><div class="inv40-fx" data-g="buff"></div><button type="button" class="b inv40-ir" data-ir="buff">Escolher buffs</button></section>
        <section class="inv40-card" data-c="deb"><h5>☠ Debuffs</h5><div class="inv40-fx" data-g="debuff"></div><button type="button" class="b inv40-ir" data-ir="debuff">Escolher debuffs</button></section>
      </div>`;
    const guia = elemLab && elemLab.nextElementSibling && /O que é cada campo/i.test(elemLab.nextElementSibling.textContent) ? elemLab.nextElementSibling : null;
    grade.before(box);
    if (guia) guia.classList.add("inv40-esc");
    grade.classList.add("inv40-esc");
    const slot = (k) => $(`[data-s="${k}"]`, box);
    function arrumar() {
      const r = papeis(a);
      $$(".inv40-role", box).forEach((b) => { const on = !!r[b.dataset.r]; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); b.disabled = b.dataset.r === "cur" && r.pro; b.title = b.disabled ? "Com Proteger ligado, o campo Cura vira a vida da criatura" : ""; });
      $$(".inv40-card[data-c]", box).forEach((c) => c.hidden = !r[c.dataset.c]);
      slot("cri").append(fQ);
      if (r.pro) { slot("cri").append(fC); slot("pro").append(fS); rotulo(fC, "Vida de cada criatura", "HP (campo Cura)"); rotulo(fS, "Escudo por ação", "Salvaguarda"); }
      else { slot("cri").append(fS); slot("cur").append(fC); rotulo(fS, "Vida de cada criatura", "HP"); rotulo(fC, "Cura por ação", ""); }
      if (fQA) slot("cri").append(fQA);
      if (fH) slot("cri").append(fH);
      slot("atk").prepend(fD);
      if (elemLab) slot("atk").append(elemLab);
      rotulo(fQ, "Quantas criaturas", "1 UTL cada");
      if (fQA) rotulo(fQA, "Alvos por ação", "");
      rotulo(fD, "Dano por ação", "");
      if (elemLab && elemLab.firstChild && elemLab.firstChild.nodeType === 3) elemLab.firstChild.textContent = "Tipo de dano";
      ["buff", "debuff"].forEach((g) => {
        const l = (a.fx || []).map((f) => ({ f, e: efDe(f) })).filter((x) => x.e && x.e.g === g);
        $(`.inv40-fx[data-g="${g}"]`, box).innerHTML = l.length ? l.map((x) => `<span class="inv40-chip">${x.e.n}</span>`).join("") : '<small class="muted">Nenhum ainda.</small>';
      });
      ficha();
    }
    function ficha() {
      const r = papeis(a), v = (id) => n((D.getElementById(id) || {}).value);
      const q = Math.max(1, v("fQ")), hp = r.pro ? v("fC") : v("fS"), alvos = Math.max(1, v("fQA") || 1);
      const el = (D.getElementById("fElem") || {}).value || "";
      const fx = (a.fx || []).map(efDe).filter(Boolean);
      const linhas = [];
      if (r.atk) linhas.push(`⚔ causa <b>${v("fD")}</b> de dano${el && el !== "N/A" ? " " + el.toLowerCase() : ""}${/MENTAL/.test(el) ? " (na sanidade)" : ""}`);
      if (r.cur) linhas.push(`✚ cura <b>${v("fC")}</b>`);
      if (r.pro) linhas.push(`🛡 dá <b>${v("fS")}</b> de escudo`);
      fx.filter((e) => e.g === "buff").forEach((e) => linhas.push("✨ " + e.n));
      fx.filter((e) => e.g === "debuff").forEach((e) => linhas.push("☠ " + e.n));
      $(".inv40-ficha", box).innerHTML = `<p class="inv40-fn">${(a.nome || "Invocação").replace(/[<>&]/g, "")}${q > 1 ? " <small>×" + q + "</small>" : ""}</p>
        <p class="inv40-hp">❤ ${hp || 0} de vida${q > 1 ? " cada" : ""}</p>
        <p class="inv40-sub">A cada turno${alvos > 1 ? ", em até " + alvos + " alvos" : ""}:</p>
        <ul>${linhas.length ? linhas.map((l) => "<li>" + l + "</li>").join("") : '<li class="muted">ainda não faz nada — ligue um papel</li>'}</ul>
        ${!hp ? '<p class="inv40-alerta">Defina a vida da criatura.</p>' : ""}`;
    }
    box.addEventListener("click", (e) => {
      const b = e.target.closest(".inv40-role");
      if (b && !b.disabled) {
        e.preventDefault();
        const k = b.dataset.r, r = papeis(a);
        a.invR = Object.assign({}, a.invR || {});
        if (k === "pro") {
          a.invModo = r.pro ? "" : "escudo";
          if (!r.pro) { a.invR.cur = false; }
          a.mudou = true;
        } else if (k === "atk" || k === "cur") {
          const on = !r[k];
          a.invR[k] = on;
          if (!on) setVal(k === "atk" ? "fD" : "fC", 0);
        } else {
          const on = !r[k];
          a.invR[k] = on;
          if (on) { irEfeitos(k === "buf" ? "buff" : "debuff"); }
          else (a.fx || []).filter((f) => { const x = efDe(f); return x && x.g === (k === "buf" ? "buff" : "debuff"); }).length && (a.invR[k] = true);
        }
        try { typeof atualizarVivo === "function" && atualizarVivo(); } catch (x) {}
        arrumar();
        return;
      }
      const ir = e.target.closest("[data-ir]");
      if (ir) { e.preventDefault(); irEfeitos(ir.dataset.ir); }
    });
    box.addEventListener("input", () => setTimeout(ficha, 0));
    box.addEventListener("change", () => setTimeout(ficha, 0));
    box.addEventListener("click", (e) => { if (e.target.closest(".sb")) setTimeout(ficha, 0); });
    const nome = D.getElementById("fNome");
    nome && nome.addEventListener("input", () => setTimeout(ficha, 0));
    arrumar();
  }
  function irEfeitos(g) {
    const f = D.querySelector(`#editor [data-filt="${g}"]`);
    if (f) f.click();
    setTimeout(() => { const p = [...D.querySelectorAll("#editor .passo")][2]; p && p.scrollIntoView({ behavior: "smooth", block: "start" }); }, 30);
  }
  // descrição: no modo Proteger, deixa escrito para a ficha e para a mesa
  function instalarTexto() {
    if (typeof textoDesc !== "function") return false;
    const t0 = textoDesc;
    textoDesc = function (a) {
      let r = t0.apply(this, arguments);
      try { if (a && a.tipo === "Invocação" && modoEsc(a) && !/escudo por a[cç][aã]o/i.test(r || "")) r = String(r || "").replace(/\s*$/, "") + " Cada criatura tem " + n(a.C) + " de vida e dá " + n(a.S) + " de escudo por ação."; } catch (e) {}
      return r;
    };
    return true;
  }
  // mesa: habilidade de invocação marcada como Proteger já abre com o modo escudo ligado e com o texto claro
  new MutationObserver(() => {
    const cb = D.getElementById("orbInvShield");
    if (!cb || cb.dataset.inv40) return;
    cb.dataset.inv40 = "1";
    const lab = cb.closest("label");
    if (lab) { [...lab.childNodes].forEach((x) => { if (x.nodeType === 3) x.remove(); }); lab.append(" 🛡 Modo Proteger: a Salvaguarda vira escudo por ação e a Cura vira a vida da criatura"); }
    try {
      const h = UI.hab && C(UI.hab.de) && C(UI.hab.de).habs[UI.hab.i];
      if (h && (h.invModo === "escudo" || /escudo por a[cç][aã]o/i.test(h.desc || ""))) cb.checked = true;
    } catch (e) {}
  }).observe(D.documentElement, { childList: true, subtree: true });
  new MutationObserver(montar).observe(D.documentElement, { childList: true, subtree: true });
  if (!instalarTexto()) { let k = 0; const t = setInterval(() => { if (instalarTexto() || ++k > 60) clearInterval(t); }, 300); }
  W.__invoc40 = montar;
})();
