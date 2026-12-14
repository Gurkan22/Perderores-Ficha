(() => {
  const tools = document.createElement("nav");
  tools.id = "orbTools";
  tools.innerHTML =
    '<a href="/hq/index.html">▤ HQs</a><button data-orb-open="1">Inimigos</button>';
  function btn(label, fn) {
    const b = document.createElement("button");
    b.textContent = label;
    b.onclick = fn;
    tools.append(b);
    return b;
  }
  const hub = document.getElementById("hubbar");
  if (hub) hub.after(tools);
  else document.body.prepend(tools);
  function dock() {
    const widget = document.getElementById("ps-account-widget"),
      status = document.getElementById("ps-account-status");
    if (!widget || !status) return;
    const dock = document.createElement("div");
    dock.id = "orbAccount";
    dock.append(widget, status);
    tools.prepend(dock);
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", dock);
  else dock();
  if (!window.orbMesa) {
    window.PerdedoresSupabase.ready
      .then(() => {
        if (!window.PerdedoresSupabase.user) return;
        let list = JSON.parse(
          localStorage.getItem("perdedores_personagens_v1") || "[]",
        );
        if (list.length)
          btn("Importar fichas locais", async () => {
            for (const meta of list) {
              const data = localStorage.getItem("perdedores_p_" + meta.id);
              if (
                !data ||
                !confirm(
                  "Importar uma cópia de “" +
                    meta.nome +
                    "” para a conta atual?",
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
          });
      })
      .catch(() => {});
    return;
  }
  orb.attach();
  const toggle = btn("⛶ Tela cheia", async () => {
    if (document.fullscreenElement) return document.exitFullscreen();
    if (document.body.classList.contains("orbWide")) return wide(false);
    wide(true);
    try {
      await document.documentElement.requestFullscreen();
    } catch {}
  });
  function wide(v) {
    document.body.classList.toggle("orbWide", v);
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
    const d = d20(temVantagem(t) ? "v" : ""),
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
