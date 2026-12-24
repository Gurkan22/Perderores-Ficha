(() => {
  if (!window.orbMesa) {
    const find = (selector) => document.querySelector(selector);
    function action(icon, title, description) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "pick pick-alt";
      b.innerHTML = `<i class="pa-ico">${icon}</i><span class="pa-txt"><b>${title}</b><span>${description}</span></span><i class="pa-seta">›</i>`;
      return b;
    }
    window.orbHome = () => {
      const hero = find(".h-hero");
      if (!hero) return;
      const widget = find("#ps-account-widget"),
        status = find("#ps-account-status");
      if (widget && status) window.orbProfile = { widget, status };
      if (window.orbProfile) {
        const { widget, status } = window.orbProfile;
        const profile = hero.querySelector(".conta-eu");
        if (profile) {
          const info = profile.querySelector(":scope > div");
          info.append(status);
          const edit = profile.querySelector("[data-perfil]");
          let actions = profile.querySelector(".profile-actions");
          if (!actions) {
            actions = document.createElement("div");
            actions.className = "profile-actions";
            profile.append(actions);
            if (edit) actions.append(edit);
          }
          actions.append(widget);
        } else {
          const guest = hero.querySelector(".card.conta");
          if (guest) {
            const details = guest.querySelector("details");
            guest.insertBefore(widget, details);
            guest.insertBefore(status, details);
          } else hero.append(widget, status);
        }
      }
      const learn = find(".home-learn .duo");
      if (learn && !learn.querySelector("[data-hqs]")) {
        const comics = document.createElement("button");
        comics.type = "button";
        comics.className = "pick ap";
        comics.dataset.hqs = "1";
        comics.innerHTML =
          "<b>Biblioteca</b><span>Contos e HQs das campanhas. Leia, continue de onde parou ou publique os seus.</span>";
        comics.onclick = () => location.assign("/biblioteca/");
        learn.classList.add("with-comics");
        learn.append(comics);
      }
      const game = find(".mesa-duo");
      const alt = find(".home-col .home-alt");
      if (!alt) return;
      if (!find(".home-grid [data-orb-open]") && !find(".home-grid [data-bestiario]")) {
        const enemies = action(
          "◆",
          "Inimigos",
          "Bestiário: seus inimigos, dezenas de inimigos prontos e os da comunidade.",
        );
        enemies.dataset.bestiario = "1";
        enemies.onclick = () => location.assign("/?fichas=inimigos");
        if (game) {
          const wrap = document.createElement("div");
          wrap.className = "home-alt enemy-list";
          wrap.append(enemies);
          game.after(wrap);
        } else alt.append(enemies);
      }
      if (
        !window.PerdedoresSupabase.user ||
        alt.querySelector("[data-local-import]")
      )
        return;
      let list;
      try {
        list = JSON.parse(
          localStorage.getItem("perdedores_personagens_v1") || "[]",
        );
      } catch {
        return;
      }
      if (!Array.isArray(list) || !list.length) return;
      const local = action(
        "⇧",
        "Importar fichas locais",
        "Copie para sua conta as fichas salvas neste navegador.",
      );
      local.dataset.localImport = "1";
      alt.append(local);
      local.onclick = async () => {
        local.disabled = true;
        try {
          for (const meta of list) {
            const data = localStorage.getItem("perdedores_p_" + meta.id);
            if (
              !data ||
              !confirm(
                "Importar uma cópia de “" + meta.nome + "” para a conta atual?",
              )
            )
              continue;
            const id = "p" + crypto.randomUUID();
            await window.PerdedoresSupabase.saveCharacter(id, data, {
              ...meta,
              id,
              t: Date.now(),
            });
          }
          location.reload();
        } catch (e) {
          alert("Não foi possível importar as fichas. " + e.message);
        } finally {
          local.disabled = false;
        }
      };
    };
    window.orbHome();
    window.PerdedoresSupabase.ready.then(window.orbHome).catch(() => {});
    return;
  }
  orb.attach();
  document.addEventListener("click", async (e) => {
    if (!e.target.closest("[data-orb-wide]")) return;
    if (document.fullscreenElement) return document.exitFullscreen();
    if (document.body.classList.contains("orbWide")) return wide(false);
    wide(true);
    try {
      await document.documentElement.requestFullscreen();
    } catch {}
  });
  function wide(v) {
    document.body.classList.toggle("orbWide", v);
    const toggle = document.querySelector("[data-orb-wide]");
    if (toggle)
      toggle.textContent = v ? "↙ Sair da tela cheia" : "⛶ Tela cheia";
  }
  document.addEventListener("fullscreenchange", () =>
    wide(!!document.fullscreenElement),
  );
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !document.fullscreenElement) wide(false);
  });
  document.addEventListener("change", (e) => {
    if (e.target.id === "orbRev" && UI.hab) {
      const h = C(UI.hab.de).habs[UI.hab.i];
      UI.hab.qa = Math.max(1, e.target.value === "hp" ? h.qa || 1 : h.c || 1);
      Array.from(document.querySelectorAll("#hAlvos input:checked"))
        .slice(UI.hab.qa)
        .forEach((t) => (t.checked = false));
    }
  });
  document.addEventListener("click", (e) => {
    const id = e.target.dataset.orbCortex;
    if (id && souMestre && C(id)?.orbCortex) {
      const t = C(id);
      t.orbCortex = false;
      t.exMag = false;
      t.ef = t.ef.filter((f) => f.nome !== "Exaustão mágica");
      log(t.nome + " regenera o Cortex. Energia desbloqueada pelo mestre.");
      UI.modal = null;
      commit();
    }
    const { orbTest, mod } = e.target.dataset;
    if (!orbTest) return;
    const t = C(orbTest);
    if (!t || !podeEditar(t) || !Object.hasOwn(t.orbMods || {}, mod)) return;
    const mode = orbBoss.mode(t, mod),
      d = d20(temVantagem(t) ? (mode === "d" ? "" : "v") : mode),
      v = num(t.orbMods[mod]) + (orb.attrs(t) ? 5 : 0);
    log(
      t.nome +
        " · " +
        mod +
        " " +
        d.d.join("/") +
        " " +
        sg(v) +
        " = " +
        (d.n + v),
    );
    UI.modal = null;
    commit();
  });
})();

// Keep each label with its controls when the combat form changes columns.
orb.layoutModal = () => {
  const form = document.querySelector("#app .modal:has(#fNome)");
  if (!form) return;
  form.classList.add("combatForm");
  for (const id of ["fFraq", "fRes", "fApr", "fDef2", "fTal"]) {
    const field = form.querySelector("#" + id);
    const label = field?.previousElementSibling;
    if (!label?.matches(".lbl")) continue;
    const group = document.createElement("div");
    group.className = "combatGroup";
    label.before(group);
    group.append(label, field);
  }
};
