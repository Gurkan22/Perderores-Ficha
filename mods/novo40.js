/* V40 — Tela "Novo combatente" mais clara.
   Sem apagar nada: os mesmos botões (lado, Inimigos salvos, Ler ficha PDF, Personagens salvos) são
   reorganizados depois de cada desenho do modal. Primeiro "traga pronto" (cartões grandes); depois
   "ou crie na hora", com a escolha do lado escrita em linguagem de mesa (com/contra os jogadores). */
(function () {
  const D = document;
  const TXT = {
    orb: ["📚", "Bestiário e seus inimigos", "Inimigos prontos ou criados por você"],
    pdf: ["📄", "Ler ficha em PDF", "Importa a Ficha V11 de um personagem"],
    hub: ["🧑‍🤝‍🧑", "Personagens salvos", "Fichas da sua conta"],
  };
  function cartao(el, [ic, t, s]) {
    [...el.childNodes].forEach((n) => { if (n.nodeType === 3) n.remove(); });
    const sp = D.createElement("span");
    sp.className = "n40-txt";
    sp.innerHTML = `<i aria-hidden="true">${ic}</i><b>${t}</b><small>${s}</small>`;
    el.prepend(sp);
    el.classList.add("n40-card");
  }
  function arrumar() {
    const b0 = D.querySelector('.row.seg > [data-act="lado"]');
    const seg = b0 && b0.parentElement;
    if (!seg || seg.dataset.n40) return;
    seg.dataset.n40 = "1";
    const novo = /novo combatente/i.test((seg.parentElement.querySelector("h3") || {}).textContent || "");
    const lado = [...seg.querySelectorAll(':scope > [data-act="lado"]')];
    const fontes = [...seg.children].filter((x) => !lado.includes(x));
    const wrap = D.createElement("div");
    wrap.className = "n40";
    if (fontes.length) {
      const f = D.createElement("section");
      f.className = "n40-fontes";
      f.innerHTML = '<p class="n40-rot">Trazer pronto</p><div class="n40-cards"></div>';
      const cards = f.querySelector(".n40-cards");
      fontes.forEach((x) => {
        const k = x.matches("[data-orb-open]") ? "orb" : x.querySelector('[data-arq]') ? "pdf" : x.matches("[data-hubsalvos]") ? "hub" : null;
        if (k) cartao(x, TXT[k]);
        cards.appendChild(x);
      });
      wrap.appendChild(f);
    }
    const s = D.createElement("section");
    s.className = "n40-lado";
    s.innerHTML = `<p class="n40-rot">${fontes.length ? "Ou crie na hora — " : ""}este combatente luta…</p><div class="n40-seg" role="group" aria-label="Lado do combatente"></div>`;
    const g = s.querySelector(".n40-seg");
    lado.forEach((b) => {
      const a = b.dataset.v === "a", on = b.classList.contains("pri");
      b.classList.add(a ? "n40-a" : "n40-i");
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.innerHTML = a ? "<b>🛡 Com os jogadores</b><small>Aliado</small>" : "<b>⚔ Contra os jogadores</b><small>Inimigo</small>";
      g.appendChild(b);
    });
    wrap.appendChild(s);
    seg.replaceWith(wrap);
    // nome padrão acompanha o lado escolhido (antes ficava "Aliado" mesmo criando inimigo)
    const nm = D.getElementById("fNome"), ini = lado.some((b) => b.dataset.v === "i" && b.classList.contains("pri"));
    if (novo && nm && /^(Aliado|Inimigo)$/.test(nm.value)) nm.value = ini ? "Inimigo" : "Aliado";
    const modal = wrap.closest(".modal, .caixa, dialog") || wrap.parentElement;
    modal && modal.classList.add("n40-modal", novo ? "n40-novo" : "n40-edit");
  }
  new MutationObserver(arrumar).observe(D.documentElement, { childList: true, subtree: true });
  window.__novo40 = arrumar;
})();
