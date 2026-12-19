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
 <div class="forgeBody">${(() => {
   const other = todos().find((t) => t.id !== a.id && orb.instance(t));
   return other
     ? `<aside class="clashWarn"><strong>Choque de Domínios · ${h(other.nome)}</strong><p>As expansões se enfrentam antes do seu efeito garantido. O teste é de Inteligência, salvo prioridade de 0,1 segundo ou sobreposição de Domínio Aberto. Se perder, você gasta a energia e entra em Exaustão Mágica.</p></aside>`
     : "";
 })()}<div class="goldPanel"><strong>Acerto garantido</strong><div id="orbProgram"></div></div>
 ${desc ? "<details><summary>Descrição da ficha</summary>" + h(desc) + "</details>" : ""}
 <div class="trio">${input("D", "Dano", x.d)}${input("C", "Cura", x.c)}${input("S", "Escudo", x.s)}</div>
 ${selector(x)}
 <h3>Escolha os alvos</h3>
 <div class="duo">${["Dano e debuffs", "Cura, escudo e buffs"].map((label, i) => `<div class="targets"><strong>${label}</strong>${targets(i)}</div>`).join("")}</div>
 <details><summary>Ajustes do Domínio</summary><div class="duo">${input("Elem", "Elemento", x.elem || "")}${input("Bonus", "Bônus adicional", x.bonus, "number")}${input("Rounds", "Rodadas", x.rounds, "number")}${input("Freq", "Vezes por rodada", x.freq, "number")}</div>${input("Note", "Nota narrativa para o mestre", "")}</details>
 <p>Consome toda a energia restante. ${x.paid ? "Custo normal" : "0 EN por habilidade"} · ${x.roll ? "Rolagem normal" : "Acerto automático"} · ${x.actions + (x.advance || 0)} ${x.actions + (x.advance || 0) === 1 ? "ação extra" : "ações extras"} por rodada enquanto durar.</p></div>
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

// A mesa do mestre resolve as disputas e compartilha o resultado no estado da rodada.
(() => {
  const h = orb.html;
  const instance = (a) =>
    a?.bossPower?.mode === "domain"
      ? a.bossPower
      : a?.orbDom && emDominio(a)
        ? a.orbDom
        : null;
  function allowed(a) {
    if (
      !a ||
      a.inv ||
      a.orbCreature ||
      tipoSupC(a) !== "dominio" ||
      a.usos?.__dominio ||
      a.exMag ||
      impedido(a) ||
      fora(a)
    )
      return false;
    return !!(orb.ready(a) || (a.sup?.m > 0 && a.sup.v >= a.sup.m) || UI.teste);
  }
  function check(a) {
    const base = num(a.int),
      mod =
        a.orbMods?.INT != null
          ? num(a.orbMods.INT)
          : base >= 15
            ? 15
            : Math.max(0, base - 1);
    const bonus = orb.attrs(a) ? 5 : 0;
    const disadvantage = !!a.orbIntDis || orbBoss.mode(a, "INT") === "d";
    const advantage = temVantagem(a) || base >= 15;
    const dice = d20(advantage === disadvantage ? "" : advantage ? "v" : "d");
    return {
      name: a.nome,
      faces: dice.d,
      mod,
      bonus,
      sum: dice.n + mod + bonus,
      detail:
        a.nome +
        " [" +
        dice.d.join(" / ") +
        "] " +
        sg(mod) +
        " INT" +
        (bonus ? " +5 Domínio" : "") +
        " = " +
        (dice.n + mod + bonus),
    };
  }
  function breakField(a) {
    if (a.bossPower?.mode === "domain") {
      delete a.bossPower;
      log("O domínio de " + a.nome + " foi quebrado.");
      return;
    }
    a.ef = a.ef.filter((e) => !/^Domínio: /.test(e.nome));
    orb.expire(a);
    orb.exhaust(a);
    log(a.nome + " perde o Domínio e sofre Exaustão Mágica.");
  }
  function clash(a) {
    let incoming = instance(a);
    if (!incoming) return false;
    for (const rival of todos()) {
      const defending = instance(rival);
      if (rival.id === a.id || !defending) continue;
      let win,
        detail,
        checks = null;
      if (!!incoming.fast !== !!defending.fast) {
        win = !!incoming.fast;
        detail = "Prioridade de 0,1 segundo";
      } else if (
        a.lado !== rival.lado &&
        !incoming.fast &&
        !!incoming.open !== !!defending.open
      ) {
        win = !!incoming.open;
        detail = "Sobreposição de Domínio Aberto";
      } else {
        let ties = 0;
        do {
          const l = check(a),
            r = check(rival);
          checks = [l, r];
          detail = l.detail + " × " + r.detail;
          if (l.sum !== r.sum) {
            win = l.sum > r.sum;
            break;
          }
          log("Choque de Domínios · empate · " + detail + " · nova rolagem.");
        } while (++ties < 20);
        if (win === undefined) {
          win = false;
          detail += " · limite de desempates, prevalece o defensor";
        }
      }
      const winner = win ? a : rival,
        loser = win ? rival : a;
      M.domainClash = {
        round: M.rodada,
        detail,
        checks,
        winnerIndex: win ? 0 : 1,
        winner: winner.nome,
        loser: loser.nome,
      };
      log(
        "Choque de Domínios · " +
          detail +
          " · " +
          winner.nome +
          " vence " +
          loser.nome +
          ".",
      );
      breakField(loser);
      if (!win) return false;
    }
    return true;
  }
  function panel() {
    const x = M.domainClash,
      player = !souMestre && UI.tela !== "tv" && meu();
    const button =
      player && allowed(player) && atual()?.id !== player.id
        ? `<button class="b pri" data-act="sup" data-c="${h(player.id)}">Expandir Domínio · fora do turno</button>`
        : "";
    const duel = x?.checks
      ?.map(
        (c, i) =>
          `<div class="duelScore${i === x.winnerIndex ? " won" : ""}"><span><b>${h(c.name)}</b><small>D20 [${h(c.faces.join(" / "))}] ${sg(c.mod)} INT${c.bonus ? " +5 Domínio" : ""}</small></span><strong>${h(c.sum)}</strong></div>`,
      )
      .join('<i aria-hidden="true">VS</i>');
    const result =
      x?.round === M.rodada
        ? `<div class="domainResult" role="status"><div class="duelTitle"><strong>Choque de Domínios</strong><small>Rodada ${h(x.round)}</small></div>${duel ? `<div class="duelRolls">${duel}</div>` : `<span>${h(x.detail)}</span>`}<div class="duelOutcome"><b>${h(x.winner)} venceu</b><small>Domínio de ${h(x.loser)} quebrado</small></div></div>`
        : "";
    return button || result
      ? `<div class="domainStrip">${result}${button}</div>`
      : "";
  }
  Object.assign(orb, { allowed, clash, panel, instance });
})();
