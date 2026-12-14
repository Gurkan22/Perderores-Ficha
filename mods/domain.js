(() => {
  const { html: h, input } = orb;
  const norm = (t) =>
    String(t || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  let guideFx;
  const catalog = () =>
    (guideFx || EF)
      .map((f) =>
        Array.isArray(f)
          ? [f[0], f[1], f[3]]
          : [f.g === "buff" ? "b" : "d", f.n, f.d],
      )
      .filter((f) => f[1]);
  const byId = (k) => document.getElementById("orb" + k);
  const names = (v) =>
    String(v || "")
      .split(/[,;\n]/)
      .map((t) => t.trim())
      .filter(Boolean);
  function extract(text) {
    const txt = norm(text)
      .split(/[.;!\n,]/)
      .filter(
        (t) =>
          !/(\bnao\b|imune|imunidade|\bremove[r]?\b|purifica|sem aplicar)/.test(
            t,
          ),
      )
      .join(". ")
      .replace(/(\d)\s*\+\s*(?=\d)/g, "$1+");
    const x = { buff: [], debuff: [] };
    let rest = txt;
    for (const [g, name] of catalog().sort(
      (a, b) => b[1].length - a[1].length,
    )) {
      const key = norm(name)
        .replace(/[.*+?^$()|[\]{}\\]/g, "\\$&")
        .replace(
          / (iii|ii|i)$/,
          (_, r) =>
            "(?: (?:nivel )?(?:" +
            r +
            "|" +
            r.length +
            "))" +
            (r === "i" ? "?(?! (?:nivel )?(?:ii|iii|[23])\\b)" : ""),
        );
      const re = new RegExp("\\b" + key + "\\b", "g");
      if (re.test(rest)) {
        x[g === "b" ? "buff" : "debuff"].push(name);
        rest = rest.replace(re, " ");
      }
    }
    const value = "(\\d+(?:d\\d+)?(?:\\+\\d+(?:d\\d+)?)*)";
    const find = (...p) =>
      p.map((s) => txt.match(new RegExp(s))?.[1]).find(Boolean) || "";
    x.d = find(
      value + " (?:pontos? (?:de )?)?(?:de )?dano\\b",
      "\\bdano(?: de)?[: ]+" + value,
      "\\bdano: ?" + value,
    );
    x.c = find(
      "(?:cura|recupera|restaura|regenera)(?: de)?[: ]+" + value,
      value + " (?:de )?cura\\b",
    );
    x.s = find(
      "escudo(?: de)?[: ]+" + value,
      value + " (?:pontos? )?(?:de )?escudo\\b",
    );
    x.dur = find("(?:por|durante) (\\d+) (?:rodada|turno)");
    return { ...x, buff: x.buff.join(", "), debuff: x.debuff.join(", ") };
  }
  orb.infer = (x, text, saved) => {
    const parsed = extract(text);
    const element = norm(text).match(
      /dano (?:de |do tipo )?(fogo|gelo|vento|terra|eletrico|sombra|luz|plasmatico|cosmico|quimico|mental|espiritual|sagrado|amaldicoado|cortante|perfurante|concussivo)\b/,
    );
    if (element && typeof elemTipo === "function")
      x.elem = elemTipo(element[1]);
    for (const k of ["d", "c", "s"]) x[k] ||= parsed[k];
    if (!saved?.manual) {
      for (const k of ["buff", "debuff"])
        x[k] = [
          ...new Map(
            [...names(x[k]), ...names(parsed[k])].map((v) => [norm(v), v]),
          ).values(),
        ].join(", ");
      if (parsed.dur && !saved?.dur) x.dur = +parsed.dur;
    }
    return x;
  };
  const summary = (x) =>
    [
      ["d", "Dano"],
      ["c", "Cura"],
      ["s", "Escudo"],
    ]
      .filter(([k]) => x[k])
      .map(([k, l]) => l + " " + x[k])
      .concat(names(x.buff), names(x.debuff))
      .join("  ·  ") || "Descreva o efeito ou escolha as condições.";
  function selector(x, manual = false) {
    return `<div class="fxPick"><input type="hidden" id="orbBuff" data-manual="${+manual}" value="${h(x.buff)}"><input type="hidden" id="orbDebuff" value="${h(x.debuff)}"><div class="fxChosen">${chosen(x)}</div>
 <div class="fxTabs"><button type="button" data-group="b">＋ Buffs</button><button type="button" data-group="d">＋ Debuffs</button>${input("Dur", "Rodadas da condição", x.dur || 1, "number")}</div>
 <div class="fxMenu" hidden><input type="search" placeholder="Buscar condição" aria-label="Buscar condição"><div class="fxResults"></div></div></div>`;
  }
  function chosen(x) {
    return ["buff", "debuff"]
      .map((k) =>
        names(x[k])
          .map(
            (n) =>
              `<button type="button" data-fx="${h(n)}" data-kind="${k[0]}" aria-label="Remover ${h(n)}">${h(n)} ×</button>`,
          )
          .join(""),
      )
      .join("");
  }
  orb.guide = (s, list) => {
    guideFx = list;
    const x = orb.infer({ ...s.orb }, s.efeito, s.orb);
    return `<div class="fxGuide"><strong>Acerto garantido</strong><p id="orbRead">${h(summary(x))}</p>${selector(x, s.orb?.manual)}<button type="button" data-infer>Reler descrição</button></div>`;
  };
  function update() {
    const fx = document.querySelector(".fxPick");
    if (!fx) return;
    const x = { buff: byId("Buff").value, debuff: byId("Debuff").value };
    fx.querySelector(".fxChosen").innerHTML = chosen(x);
    const guide = document.getElementById("supEfeito");
    if (guide && byId("Read"))
      byId("Read").textContent = summary({ ...extract(guide.value), ...x });
    if (byId("Program")) {
      for (const k of ["D", "C", "S"]) x[k.toLowerCase()] = byId(k).value;
      const rounds = Math.max(1, +byId("Rounds").value || 1);
      byId("Program").textContent =
        summary(x) +
        (x.d && byId("Elem").value ? " · " + byId("Elem").value : "");
      byId("When").textContent =
        "Na ativação" +
        (rounds === 2
          ? " e no início da próxima rodada"
          : rounds > 2
            ? " e no início das próximas " + (rounds - 1) + " rodadas"
            : "") +
        (+byId("Freq").value > 1
          ? " · " + byId("Freq").value + "× por rodada"
          : "");
    }
    const menu = fx.querySelector(".fxMenu");
    if (menu.hidden) return;
    const q = norm(menu.querySelector("input").value);
    menu.querySelector(".fxResults").innerHTML =
      catalog()
        .filter(([g, n]) => g === menu.dataset.kind && norm(n).includes(q))
        .map(
          ([g, n, d]) =>
            `<button type="button" data-kind="${g}" data-fx="${h(n)}" title="${h(d)}" aria-pressed="${names(g === "b" ? x.buff : x.debuff).includes(n)}">${h(n)}</button>`,
        )
        .join("") || "Nenhuma condição encontrada.";
  }
  function parseGuide() {
    const x = extract(document.getElementById("supEfeito").value);
    byId("Buff").value = x.buff;
    byId("Debuff").value = x.debuff;
    byId("Dur").value = x.dur || 1;
    update();
  }
  document.addEventListener(
    "input",
    (e) => {
      if (!byId("Buff")) return;
      if (e.target.id === "supEfeito" && byId("Buff").dataset.manual !== "1")
        parseGuide();
      if (e.target.id === "orbDur") byId("Buff").dataset.manual = "1";
      if (e.target.closest(".fxPick,#orbDomain") || e.target.id === "supEfeito")
        update();
    },
    true,
  );
  document.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b || !b.closest(".fxPick,.fxGuide")) return;
    const { group, fx, kind } = b.dataset;
    if (group) {
      const m = b.closest(".fxPick").querySelector(".fxMenu");
      m.hidden = !m.hidden && m.dataset.kind === group;
      m.dataset.kind = group;
      m.querySelector("input").value = "";
      m.querySelector("input").placeholder =
        group === "b"
          ? "Buscar buff, como Vantagem"
          : "Buscar debuff, como Queimadura";
      b.parentNode
        .querySelectorAll("button")
        .forEach((v) =>
          v.setAttribute("aria-expanded", String(!m.hidden && v === b)),
        );
      if (!m.hidden) m.querySelector("input").focus();
    } else if (fx) {
      const field = byId(kind === "b" ? "Buff" : "Debuff"),
        set = new Set(names(field.value));
      if (set.has(fx)) set.delete(fx);
      else {
        for (const t of set)
          if (t.replace(/ I{1,3}$/, "") === fx.replace(/ I{1,3}$/, ""))
            set.delete(t);
        set.add(fx);
      }
      field.value = [...set].join(", ");
      byId("Buff").dataset.manual = "1";
    } else if (b.hasAttribute("data-infer")) {
      byId("Buff").dataset.manual = "0";
      parseGuide();
    } else return;
    update();
    byId("Buff").dispatchEvent(new Event("input", { bubbles: true }));
  });
  orb.domainState = (a) =>
    a.usos?.__dominio
      ? a.orbDom
        ? "Ativo · " + orb.n(a.orbDom.pulses) + "/" + orb.n(a.orbDom.rounds)
        : "Já usado"
      : "";
  orb.openDomain = (a) => {
    if (a.usos?.__dominio) {
      const x = a.orbDom;
      abrir(
        () =>
          "<h3>" +
          h(a.supNome || "Domínio") +
          "</h3><p>" +
          orb.domainState(a) +
          "</p>" +
          (x
            ? "<p>" +
              h(summary(x)) +
              "</p>" +
              x.ids
                .map(
                  (ids, i) =>
                    "<p>" +
                    (i ? "Apoio" : "Dano e debuffs") +
                    " · " +
                    (ids
                      .map((id) => h(C(id)?.nome))
                      .filter(Boolean)
                      .join(", ") || "—") +
                    "</p>",
                )
                .join("")
            : "<p>Este Domínio já foi usado no combate.</p>"),
      );
      return;
    }
    if (byId("Domain")) return;

    const x = orb.config(a),
      box = document.createElement("dialog");
    box.className = "orb forge";
    box.id = "orbDomain";
    const targets = (i) =>
      todos()
        .filter((t) => !fora(t))
        .sort(
          (u, v) =>
            Number((u.lado === a.lado) !== !!i) -
            Number((v.lado === a.lado) !== !!i),
        )
        .map(
          (t) =>
            `<label><input type="checkbox" name="orb${i}" value="${h(t.id)}" ${!i && x.open && t.lado !== a.lado ? "checked disabled" : ""}><span>${h(t.nome)} <small>${a.id === t.id ? "Você" : a.lado === t.lado ? "Aliado" : "Inimigo"} · ${t.hp.v} ${t.pcAtivo ? "PC" : "HP"}</small></span></label>`,
        )
        .join("");
    const desc = a.orbSheet?.efeito || a.supDesc || "";
    box.innerHTML = `<header><button type="button" aria-label="Fechar" data-close>×</button><small>Expansão de Domínio</small><h2>${h(a.supNome || a.orbSheet?.nome || "Domínio")}</h2><div id="orbWhen"></div></header>
 <div class="forgeBody"><div class="goldPanel"><strong>Acerto garantido</strong><div id="orbProgram"></div></div>
 ${desc ? "<details><summary>Descrição da ficha</summary>" + h(desc) + "</details>" : ""}
 <div class="trio">${input("D", "Dano", x.d)}${input("C", "Cura", x.c)}${input("S", "Escudo", x.s)}</div>
 ${selector(x)}
 <h3>Escolha os alvos</h3>
 <div class="duo">${["Dano e debuffs", "Cura, escudo e buffs"].map((label, i) => `<div class="targets"><strong>${label}</strong>${targets(i)}</div>`).join("")}</div>
 <details><summary>Ajustes do Domínio</summary><div class="duo">${input("Elem", "Elemento", x.elem || "")}${input("Bonus", "Bônus adicional", x.bonus, "number")}${input("Rounds", "Rodadas", x.rounds, "number")}${input("Freq", "Vezes por rodada", x.freq, "number")}</div>${input("Note", "Nota narrativa para o mestre", "")}</details>
 <p>Consome toda a energia restante. ${x.paid ? "Custo normal" : "0 EN por habilidade"} · ${x.roll ? "Rolagem normal" : "Acerto automático"} · ${x.actions} ações extras.</p></div>
 <footer><div id="orbWarn" role="alert"></div><button class="gold" data-act="supAtiva" data-c="${h(a.id)}">Expandir Domínio</button></footer>`;
    document.body.append(box);
    box.onclose = () => box.remove();
    box.querySelector("[data-close]").onclick = () => box.close();
    box.querySelector("[data-act]").onclick = (e) => {
      e.stopPropagation();
      const current = C(a.id);
      if (!current) {
        byId("Warn").textContent = "Personagem fora da mesa.";
        return;
      }
      if (orb.activate(current)) {
        box.close();
        box.remove();
      }
    };
    box.showModal();
    update();
  };
})();
