// Gestão das fases e da economia de ações dos inimigos do mestre.
window.orbBoss = (() => {
  const h = orb.html,
    int = (v, min = 0, max = 999999) =>
      Math.max(min, Math.min(max, Math.trunc(Number(v) || 0)));
  // Zero é uma escolha explícita. Campos ausentes não são habilidades gratuitas.
  const validCost = value =>
    (typeof value === "number" || typeof value === "string") &&
    /^\d+$/.test(String(value).trim()) && Number(value) <= 999999;
  const attributes = [
    ["forc", "Força", "FOR"],
    ["dest", "Destreza", "DES"],
    ["constituicao", "Constituição", "CON"],
    ["int", "Inteligência", "INT"],
    ["espirito", "Espírito", "ESP"],
    ["poder", "Poder", "PDR"],
  ];
  // Livro, Modificadores em combate: 1 ponto rola com desvantagem, 2 pontos rolam d20 puro.
  const modifier = (v) => (v >= 15 ? 15 : v <= 2 ? 0 : v - 1);
  const statKeys = [
    ...attributes.map(([k]) => k),
    "powerCost",
    "hp",
    "en",
    "sp",
    "esc",
    "ca",
    "cd",
    "iniMod",
    "bloq",
    "regen",
    "turns",
    "actions",
  ];
  const strings = [
    "phaseName",
    "regenOn",
    "fraq",
    "res",
    "imm",
    "basic",
    "basicElem",
    "basicRec",
    "passive",
    "power",
    "powerName",
    "powerText",
    "strike",
    "heal",
    "shield",
  ];
  const extra = ["duration", "armor", "difficulty", "guard", "basicTargets"];
  const powers = {
    burst: "Suprema aprimorada",
    domain: "Expansão de Domínio",
    form: "Transformação",
  };
  function clean(x = {}) {
    const p = {};
    for (const k of strings)
      p[k] = String(x[k] ?? "")
        .trim()
        .slice(0, 2000);
    for (const k of [...statKeys, ...extra])
      p[k] = int(
        x[k] ?? { hp: 60, ca: 12, cd: 12, duration: 3 }[k] ?? 0,
        k === "iniMod"
          ? -999
          : ["hp", "turns", "actions", "duration", "basicTargets"].includes(k)
            ? 1
            : 0,
        { turns: 12, actions: 20, duration: 99, basicTargets: 10 }[k],
      );
    if (x.power && !validCost(x.powerCost)) p.powerCost = null;
    p.power = Object.hasOwn(powers, p.power) ? p.power : "";
    p.regenOn = p.regenOn === "attack" ? "attack" : "turn";
    return p;
  }
  const phases = (t) =>
    (t.phases?.length ? t.phases : [t]).slice(0, 12).map(clean);
  function bind(form, t, review, warn) {
    const $ = (k) => form.elements.namedItem(k);
    const arr = phases(t);
    for (const p of arr) if (!p.power) p.powerCost = "";
    let current = 0,
      count = arr.length;
    const tabs = form.querySelector("[data-phases]");
    const countInput = form.querySelector("#stageCount");
    const keys = [...statKeys, ...strings, ...extra];
    function capture() {
      arr[current] = Object.fromEntries(keys.map((k) => [k, $(k).value]));
    }
    form.querySelector(".enemyAttrs").addEventListener("click", (event) => {
      const btn = event.target.closest("[data-attr-step]");
      if (!btn) return;
      const input = $(btn.dataset.attrStep);
      input.value = int(+input.value + Number(btn.dataset.delta));
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    function preview() {
      let total = 0;
      for (const [k] of attributes) {
        const v = int($(k).value);
        total += v;
        form.querySelector('[data-total="' + k + '"]').textContent =
          "Total " +
          v +
          " · " +
          (v <= 1
            ? "Desvantagem"
            : (v >= 15 ? "Vantagem · " : "") + "+" + modifier(v));
      }
      form.querySelector("[data-attr-sum]").textContent = total;
      const n = int($("turns").value, 1, 12),
        a = int($("actions").value, 1, 20);
      form.querySelector(".turnPreview").textContent =
        n +
        " × " +
        a +
        " = " +
        n * a +
        " " +
        (n * a === 1 ? "ação" : "ações") +
        " por rodada";
      form.querySelector("[data-current-phase]").textContent =
        count > 1 ? "Fase " + (current + 1) + " de " + count : "Fase única";
      const type = $("power").value;
      form.querySelector(".powerSetup").hidden = !type;
      form.querySelector(".formExtras").hidden = type !== "form";
      form.querySelector(".timePower").hidden = type === "burst";
      form.querySelector("[data-power-hint]").textContent =
        {
          burst:
            "Custa 1 ação, uma vez por fase. Combine dano nos alvos com cura e escudo no chefe.",
          domain:
            "Custa 1 ação, uma vez por fase. Dispara ao ativar e em cada turno seguinte do chefe nos mesmos alvos. A duração inclui a ativação.",
          form: "Custa 1 ação, uma vez por fase. Aplica os efeitos na ativação e em cada turno seguinte do chefe, e reforça os atributos até o fim da duração. Os bônus terminam ao mudar de fase.",
        }[type] ||
        "Opcional. Cada fase pode ter um poder próprio, usado uma vez e consumindo uma ação.";
      form.querySelector(".powerMaster").hidden = $("role").value !== "boss";
      form.querySelector(".phaseSummary").textContent =
        "Fase " +
        (current + 1) +
        " · " +
        ($("phaseName").value || "Sem título") +
        " · " +
        $("hp").value +
        " HP";
      review();
    }
    function load(i) {
      current = i;
      const p = arr[i];
      for (const k of keys) $(k).value = p[k] ?? "";
      for (const btn of form.querySelectorAll("[data-el]"))
        btn.setAttribute(
          "aria-pressed",
          String(
            $(btn.dataset.el)
              .value.split(",")
              .map((s) => s.trim())
              .includes(btn.textContent),
          ),
        );
      countInput.value = count;
      tabs.innerHTML = Array.from(
        { length: count },
        (_, j) =>
          `<button type="button" data-phase="${j}" aria-pressed="${j === i}">Fase ${j + 1}</button>`,
      ).join("");
      form.querySelector("[data-copy-phase]").hidden = !i;
      preview();
    }
    countInput.onchange = () => {
      capture();
      count = int(countInput.value, 1, 12);
      const old = arr.length;
      while (arr.length < count)
        arr.push({
          ...arr[current],
          phaseName: "",
          power: "",
          powerName: "",
          powerText: "",
          powerCost: "",
          strike: "",
          heal: "",
          shield: "",
        });
      load(count > old ? old : Math.min(current, count - 1));
    };
    tabs.onclick = (e) => {
      if (e.target.dataset.phase != null) {
        capture();
        load(+e.target.dataset.phase);
      }
    };
    form.querySelector("[data-copy-phase]").onclick = () => {
      if (
        current &&
        confirm("Substituir esta fase pelos valores da fase anterior?")
      ) {
        arr[current] = { ...arr[current - 1], phaseName: $("phaseName").value };
        load(current);
      }
    };
    form.addEventListener("input", preview);
    form.addEventListener("change", preview);
    load(0);
    const ler = () => {
      capture();
      const out = arr.slice(0, count).map(clean);
      for (const [j, p] of out.entries()) {
        const fail = (msg) => {
          load(j);
          form.querySelector('[data-page="1"]').click();
          throw Error("Fase " + (j + 1) + " · " + msg);
        };
        for (const [k] of attributes)
          if (
            !Number.isInteger(+arr[j][k]) ||
            +arr[j][k] < 0 ||
            +arr[j][k] > 999999
          )
            fail(
              "Use números inteiros de 0 a 999999 nos atributos.",
            );
        if (
          !Number.isInteger(+arr[j].turns) ||
          +arr[j].turns < 1 ||
          +arr[j].turns > 12
        )
          fail("Use de 1 a 12 turnos por rodada.");
        if (
          !Number.isInteger(+arr[j].actions) ||
          +arr[j].actions < 1 ||
          +arr[j].actions > 20
        )
          fail("Use de 1 a 20 ações por turno.");
        if (+arr[j].hp < 1 || !arr[j].hp) fail("Informe o HP máximo.");
        if ($("role").value !== "boss") p.power = "";
        if (p.power) {
          if (!validCost(arr[j].powerCost))
            fail("Informe o custo de energia do poder. Digite 0 se for gratuito.");
          if (!p.powerName) fail("Dê um nome ao poder do chefe.");
          if ([p.strike, p.heal, p.shield].some((v) => v && !valid(v)))
            fail("Use um número ou dados como 2d6+3.");
          if (
            !p.strike &&
            !p.heal &&
            !p.shield &&
            !p.powerText &&
            !(p.power === "form" && (p.armor || p.difficulty || p.guard))
          )
            fail("Defina ao menos um efeito ou descreva o poder.");
        }
      }
      return out;
    };
    // V40: leitura sem validação, para a pré-visualização da ficha do inimigo
    ler.snapshot = () => { capture(); return arr.slice(0, count).map(clean); };
    ler.load = load;
    return ler;
  }
  function panel() {
    const input = (name, label, def = "", attrs = "") =>
      `<label>${label}<input name="${name}" value="${def}" ${attrs}></label>`;
    const num = (name, label, def = 0, min = 0, max = 999999) =>
      input(name, label, def, `type="number" min="${min}" max="${max}"`);
    return {
      head: `<div class="phaseBand"><div class="phaseLine"><label>Quantidade de fases<input id="stageCount" type="number" min="1" max="12" value="1"></label>${input("phaseName", "Nome da fase", "", 'placeholder="Ex. Despertar" maxlength="64"')}</div><div class="phaseTabs" data-phases></div><button type="button" data-copy-phase>Copiar fase anterior</button></div>`,
      attributes: `<h3>Atributos</h3><div class="attrTotal"><span>Pontos distribuídos nesta fase</span><b data-attr-sum></b></div><div class="enemyAttrs">${attributes.map(([k, name, short]) => `<div class="atr"><div class="stp"><span>${name} <em>${short}</em></span><div><button type="button" class="sb" data-attr-step="${k}" data-delta="-1" aria-label="Diminuir ${name}">−</button><input type="number" inputmode="numeric" name="${k}" aria-label="${name}" min="0" max="999999" value="0"><button type="button" class="sb" data-attr-step="${k}" data-delta="1" aria-label="Aumentar ${name}">+</button></div></div><small class="tot-atr" data-total="${k}"></small></div>`).join("")}</div>`,
      rhythm: `<h3>Ritmo do combate</h3><div class="stats">${num("turns", "Turnos por rodada", 1, 1, 12)}${num("actions", "Ações por turno", 1, 1, 20)}${num("regen", "Regeneração de HP")}<label>Quando recuperar<select name="regenOn"><option value="turn">Início do turno</option><option value="attack">Após cada ataque</option></select></label></div><div class="turnPreview"></div>`,
      power: `<section class="powerMaster"><h3>Poder do chefe</h3><label>Especial da fase<select name="power"><option value="">Sem poder especial</option>${Object.entries(
        powers,
      )
        .map(([k, v]) => `<option value="${k}">${v}</option>`)
        .join("")}</select></label><p data-power-hint></p>
 <div class="powerSetup"><div class="trio">${input("powerCost", "Custo de energia (EN)", "", 'type="number" min="0" step="1" max="999999" required placeholder="0 se gratuito"')}${input("powerName", "Nome", "", 'placeholder="Ex. Eclipse eterno"')}<div class="timePower">${num("duration", "Duração em rodadas", 3, 1, 99)}</div></div>
 <div class="trio">${input("strike", "Dano nos alvos", "", 'placeholder="3d10+5"')}${input("heal", "Cura do chefe", "", 'placeholder="30"')}${input("shield", "Escudo do chefe", "", 'placeholder="15"')}</div>
 <div class="trio formExtras">${num("armor", "Bônus de CA")}${num("difficulty", "Bônus de CD")}${num("guard", "Bônus de bloqueio")}</div>
 <label>Descrição e efeitos narrativos<textarea name="powerText" placeholder="O que acontece quando o chefe libera esse poder?"></textarea></label></div></section>`,
    };
  }
  // V40: aceita espaços ("2d6 + 2") e mais de um termo ("2d6+1d4+3")
  const valid = (v) =>
    /^(?:[1-9]\d?d[1-9]\d{0,2}|\d{1,6})(?:[+-](?:[1-9]\d?d[1-9]\d{0,2}|\d{1,5}))*$/i.test(
      String(v).replace(/\s+/g, ""),
    );
  const roll = (v) => (valid(v) ? Math.max(0, rolar(String(v).replace(/\s+/g, "")).t) : 0);
  const phase = (a) => a?.bossStages?.[a.fase - 1];
  const active = (a) => Boolean(phase(a));
  const numberTurns = (a) =>
    a.orbPlan?.round === M.rodada ? a.orbPlan.turns : phase(a)?.turns || 1;
  const initiative = (a) =>
    a.orbPlan?.round === M.rodada ? a.orbPlan.iniMod : a.iniMod;
  function order(list) {
    if (!list.some((a) => active(a) && numberTurns(a) > 1)) return list;
    const slots = [];
    list.forEach((a, i) => {
      const n = numberTurns(a);
      for (let j = 0; j < n; j++)
        slots.push({ a, at: i + (j * (list.length - i)) / n, j });
    });
    return slots.sort((x, y) => x.at - y.at || y.j - x.j).map((s) => s.a);
  }
  function ordinal(a, i = M.vez, list = ordemAtual()) {
    return list.slice(0, i + 1).filter((x) => x.id === a.id).length || 1;
  }
  function tag(a, i, list) {
    return active(a) && numberTurns(a) > 1 ? " · T" + ordinal(a, i, list) : "";
  }
  function slot(a) {
    if (!a.bossClock || a.bossClock.round !== M.rodada)
      a.bossClock = { round: M.rodada, slots: {} };
    const key = ordinal(a);
    return (a.bossClock.slots[key] ??= { used: 0 });
  }
  // V40: turno extra do inimigo vale um turno inteiro de ações a mais (gasto quando as ações normais acabam)
  const left = (a) => {
    const base = Math.max(
      0,
      phase(a).actions -
        ((a.bossClock?.round === M.rodada &&
          a.bossClock.slots[ordinal(a)]?.used) ||
          0),
    );
    return base || (a.extra ? phase(a).actions : 0);
  };
  function reason(a) {
    if (!active(a)) return "";
    if (impedido(a)) return "Este inimigo não pode agir.";
    if (M.livre) return "";
    if (atual()?.id !== a.id) return "Aguarde o turno deste inimigo.";
    return left(a) ? "" : "Todas as ações deste turno foram usadas.";
  }
  function regen(a, when) {
    const p = phase(a);
    if (p?.regen && p.regenOn === when && !fora(a) && a.hp.v < a.hp.m)
      aplicarCura(a, p.regen, "hp");
  }
  function start(a) {
    if (!souMestre || !active(a) || atual()?.id !== a.id || impedido(a)) return;
    const s = slot(a);
    if (s.began) return;
    s.began = true;
    regen(a, "turn");
    // V40: domínio e transformação do inimigo valem em cada turno dele enquanto duram
    const x = a.bossPower;
    if (x && (x.mode === "domain" || x.mode === "form") && M.rodada < x.until && !fora(a)) pulse(a, x);
  }
  function energyError(a, cost) {
    if (!validCost(cost)) return "Custo de energia indefinido. Edite o inimigo e informe o valor, inclusive se for 0.";
    return int(cost) > 0 && int(cost) > a.en.v
      ? "Energia insuficiente. Custo de " +
          int(cost) +
          " EN, saldo de " +
          a.en.v +
          " EN."
      : "";
  }
  function spend(a, attack = false, cost = 0) {
    if (!active(a) && !a?.orbCreature) return true;
    const why = reason(a) || energyError(a, cost);
    if (why) {
      toast(why);
      return false;
    }
    if (active(a) && !M.livre) {
      start(a);
      const sl = slot(a);
      if (sl.used >= phase(a).actions && a.extra) {
        sl.used = 0;
        if (a.extraMais > 0) a.extraMais--; else a.extra = false;
        log(a.nome + " usa o turno extra.");
      }
      sl.used++;
    }
    if (int(cost)) {
      const before = a.en.v;
      a.en.v -= int(cost);
      checarEnergia(a, before);
      log(
        a.nome + " gasta " + int(cost) + " EN (" + a.en.v + "/" + a.en.m + ").",
      );
    }
    if (attack && active(a)) regen(a, "attack");
    return true;
  }
  function end(a) {
    const x = a.bossPower;
    if (!x) return;
    if (x.mode === "form") {
      a.ca -= x.armor;
      a.cd -= x.difficulty;
      a.bloq -= x.guard;
    }
    log(a.nome + " · " + x.name + " terminou.");
    delete a.bossPower;
  }
  function apply(a, index, first = false) {
    const p = a.bossStages[index];
    if (!p) return;
    if (!first) {
      a.orbPlan = {
        turns: numberTurns(a),
        iniMod: initiative(a),
        round: M.rodada,
      };
      end(a);
    }
    a.fase = index + 1;
    a.fases = a.bossStages.length;
    for (const k of ["hp", "sp", "en"]) a[k] = { m: p[k], v: p[k] };
    for (const k of ["ca", "cd", "bloq", "esc", "iniMod"]) a[k] = p[k];
    a.orbMods = {};
    for (const [k, , short] of attributes) {
      a[k] = int(p[k]);
      a.orbMods[short] = modifier(a[k]);
    }
    const types = (k) =>
      p[k]
        .split(",")
        .map((t) => elemTipo(t.trim()))
        .filter(Boolean);
    a.fraq = types("fraq");
    a.res = types("res");
    a.orbImmune = types("imm");
    a.orbPassive = p.passive;
    a.arma = { nome: "Ataque básico", d: p.basic, aprim: [] };
    a.orbSkills = clone(a.baseSkills || []);
    if (p.basic)
      a.orbSkills.unshift({
        name: "Ataque básico",
        value: valid(p.basic) ? p.basic : "",
        desc: valid(p.basic) ? "" : p.basic,
        kind: valid(p.basic) ? "Dano" : "Narrativa",
        basic: true,
        alvos: Math.max(1, int(p.basicTargets) || 1),
        elem: p.basicElem || "",
        rec: p.basicRec || "",
        cost: 0,
      });
    a.orbRegen = 0;
    if (!first)
      log(
        a.nome +
          " · Fase " +
          a.fase +
          " — " +
          (p.phaseName || "Nova fase") +
          " · " +
          p.hp +
          " HP",
      );
  }
  function next(a) {
    if (!active(a) || a.fase >= a.fases) return false;
    apply(a, a.fase);
    return true;
  }
  function init(a, t) {
    a.bossStages = phases(t);
    a.baseSkills = clone(t.skills || []);
    reset(a);
  }
  function reset(a) {
    if (!a.bossStages) return;
    delete a.bossClock;
    delete a.bossPower;
    delete a.orbPlan;
    a.bossUsed = {};
    apply(a, 0, true);
  }
  function pulse(a, x) {
    const key = M.rodada + "." + ordinal(a);
    if (x.lastK === key) return;
    x.lastK = key;
    x.last = M.rodada;
    if (x.mode === "domain" && temEf(a, /^Domínio Imperial: sem acerto/)) {
      log("Domínio Simples Imperial anulou o efeito de " + a.nome + ".");
      return;
    }
    const p = phase(a),
      d = roll(p.strike),
      c = roll(p.heal),
      s = roll(p.shield);
    log(a.nome + " · " + x.name + (p.powerText ? " — " + p.powerText : ""));
    orb.source(a, () => {
      if (c) aplicarCura(a, c, "hp");
      if (s) {
        const gain = fratura(a, s);
        a.esc += gain;
        log(a.nome + " recebe " + gain + " de escudo.");
      }
      if (d)
        for (const id of x.ids) {
          const t = C(id);
          if (t && t !== a && !fora(t)) {
            log("⚔ " + a.nome + " → " + t.nome + ": " + x.name + " " + p.strike + " = " + d + " de dano.");
            aplicarDano(t, d, null, "hp", false);
          }
        }
    });
  }
  function cast(a, targets) {
    const p = phase(a);
    if (!a.boss || !p?.power || a.bossUsed?.[a.fase])
      return "Poder indisponível nesta fase.";
    const ids = [
      ...new Set(targets.filter((t) => t !== a && !fora(t)).map((t) => t.id)),
    ];
    if (p.strike && !ids.length) return "Marque quem receberá o dano.";
    if (reason(a)) return reason(a);
    if (energyError(a, p.powerCost)) return energyError(a, p.powerCost);
    if (!spend(a, !!p.strike, p.powerCost)) return "Não foi possível ativar.";
    (a.bossUsed ??= {})[a.fase] = true;
    const x = {
      mode: p.power,
      name: p.powerName,
      ids,
      until: M.rodada + p.duration,
      armor: p.armor,
      difficulty: p.difficulty,
      guard: p.guard,
    };
    if (x.mode === "form") {
      a.ca += x.armor;
      a.cd += x.difficulty;
      a.bloq += x.guard;
    }
    if (x.mode !== "burst") a.bossPower = x;
    if (x.mode === "domain" && !orb.clash(a)) return "";
    pulse(a, x);
    return "";
  }
  function round(a) {
    const x = a.bossPower;
    if (!x) return;
    if (M.rodada >= x.until || fora(a)) end(a);
  }
  function summary(a) {
    const p = phase(a);
    if (!p) return "";
    const current = atual()?.id === a.id;
    return `<div class="bossSummary"><strong>Fase ${a.fase}/${a.fases} ${h(p.phaseName)}</strong> · CA ${a.ca} · CD ${a.cd} · Bloqueio ${a.bloq} · EN ${a.en.v}/${a.en.m}<br>${current ? "Turno " + ordinal(a) + "/" + numberTurns(a) + " · " + (M.livre ? "Ações livres" : left(a) + "/" + p.actions + " ações disponíveis") : numberTurns(a) + " turno(s) · " + p.actions + " ação(ões) por turno"}${a.bossPower ? "<br>✦ " + h(a.bossPower.name) + " · " + (a.bossPower.until - M.rodada) + " rodada(s) restantes" : ""}</div>`;
  }
  // A mesma faixa de ações e o mesmo seletor de alvos da ficha.
  function cards(a, inline) {
    const p = phase(a),
      skills = a.orbSkills || [],
      locked = reason(a);
    const btn = (id, cls, icon, name, info, why = "") =>
      `<button class="acao ${cls}" data-act="enemyAction" data-c="${h(a.id)}" data-skill="${id}" ${locked || why ? 'disabled title="' + h(locked || why) + '"' : ""}><i class="ai ai-${icon}"></i><b>${h(name)}</b><small>${h(info)}</small></button>`;
    const basic = skills.find((s) => s.basic);
    const out = [
      btn(
        "basic",
        "bas3",
        "ataque",
        "Ataque básico",
        basic?.value
          ? "dano " + basic.value
          : basic?.desc
            ? "Narrativo"
            : "Definir dano",
      ),
    ];
    skills.forEach((s, i) => {
      if (s.basic) return;
      const icon =
        { Cura: "cura", Escudo: "escudo", Narrativa: "efeito" }[s.kind] ||
        "hab";
      const error = energyError(a, s.cost);
      out.push(
        btn(
          i,
          "hab2",
          icon,
          s.name,
          (s.kind || "Habilidade") +
            " · " +
            (validCost(s.cost) ? int(s.cost) + " de energia" + (error ? " · insuficiente" : "") : "defina o custo"),
          error,
        ),
      );
    });
    if (a.boss && p?.power) {
      const used = a.bossUsed?.[a.fase],
        error = energyError(a, p.powerCost);
      out.push(
        btn(
          "power",
          "sup3",
          "sup",
          p.powerName,
          used
            ? "Usado nesta fase"
            : powers[p.power] +
                " · " +
                int(p.powerCost) +
                " de energia" +
                (error ? " · insuficiente" : ""),
          used ? "Usado nesta fase" : error,
        ),
      );
    }
    return `<div class="acoes${inline ? " inl" : ""}">${out.join("")}</div>`;
  }
  /* efeitos escritos na descrição da habilidade ([Queimadura II], [Lentidão I] por 2 rodadas...) são aplicados de verdade */
  const REC_TXT = { sp: "dano na sanidade", ambos: "dano no HP e na sanidade" };
  function skillEffects(s) {
    let l = [];
    try { l = typeof efeitosDaDesc === "function" ? efeitosDaDesc(s?.desc || "") : []; } catch { l = []; }
    // V40: efeitos escolhidos na lista do editor (nome, rodadas, acúmulos)
    for (const e of Array.isArray(s?.efs) ? s.efs : []) {
      const inf = typeof infoEf === "function" ? infoEf(e.nome) : null;
      if (!inf || l.some((x) => x.nome === e.nome)) continue;
      const ate = inf[2] === "a";
      l.push({ nome: e.nome, g: inf[0], dur: ate ? 0 : Math.max(1, int(e.dur) || 1), st: Math.max(0, int(e.st) || 0), ate });
    }
    return l;
  }
  function applySkillEffects(a, s, t, missed) {
    for (const ef of skillEffects(s)) {
      const enemy = t.lado !== a.lado;
      if (ef.g === "d" ? !enemy || missed : enemy) continue;
      addEfeito(t, ef.nome, ef.g, ef.ate ? 0 : ef.dur, ef.st || 0, !!ef.ate);
      log(a.nome + " aplica " + ef.nome + " em " + t.nome + ".");
    }
  }
  function selectAction(a, id) {
    if (!souMestre || !a?.orbCreature || UI.tela === "tv") return;
    const why = reason(a);
    if (why) return toast(why);
    const p = phase(a),
      power = id === "power",
      basic = id === "basic";
    const skill = basic ? a.orbSkills?.find((s) => s.basic) : a.orbSkills?.[id];
    // V40: ataque básico com mais de um alvo usa a janela de alvos (como as habilidades)
    if (basic && (!skill || skill.kind === "Dano") && !((skill?.alvos || 1) > 1))
      return mAtaque(a, null, "basico");
    if (power ? !a.boss || !p?.power || a.bossUsed?.[a.fase] : !skill) return;
    const cost = power ? p.powerCost : basic ? 0 : skill.cost;
    if (energyError(a, cost)) return toast(energyError(a, cost));
    if (!power && skill && int(skill.cd) > 0 && (a.skCd?.[skill.name] || 0) > M.rodada)
      return toast(skill.name + " está em recarga até a rodada " + a.skCd[skill.name] + ".");
    const desc = power ? p.powerText : skill.desc;
    const details = power
      ? [
          p.strike && "Dano " + p.strike,
          p.heal && "Cura própria " + p.heal,
          p.shield && "Escudo próprio " + p.shield,
          p.power === "form" &&
            "CA +" +
              p.armor +
              " · CD +" +
              p.difficulty +
              " · Bloqueio +" +
              p.guard,
          p.power !== "burst" && p.duration + " rodada(s)",
        ]
          .filter(Boolean)
          .join(" · ")
      : [skill.value, skill.elem, REC_TXT[skill.rec], (skill.basic ? skill.alvos > 1 : int(skill.alvos) > 0) && "até " + skill.alvos + " alvo(s)", int(skill.cd) > 0 && "recarga " + skill.cd + " rodada(s)", skill.extra && "ganha turno extra", ...skillEffects(skill).map((e) => e.nome + (e.dur ? " " + e.dur + "r" : ""))].filter(Boolean).join(" · ");
    const targets = power ? !!p.strike : skill.kind !== "Narrativa" || skillEffects(skill).length > 0;
    const eligible = (t) => (power ? t !== a && !fora(t) : !morto(t));
    UI.enemyPick = {
      actor: a.id,
      phase: a.fase,
      id,
      round: M.rodada,
      turn: M.vez,
    };
    UI.alvo = a.id;
    abrir(
      () => `<h3>${h(power ? p.powerName : skill.name)}</h3><p class="muted small">${h(power ? powers[p.power] : skill.kind)} · ${int(cost)} de energia · ${a.en.v}/${a.en.m} EN</p>${desc ? "<p>" + h(desc) + "</p>" : ""}${details ? '<p class="lbl">' + h(details) + "</p>" : ""}
    ${
      targets
        ? `<p class="lbl">${power ? "Alvos do dano" : "Alvos"}</p><div class="tals" id="enemyTargets">${
            todos()
              .filter(eligible)
              .sort(
                (x, y) => Number(x.lado === a.lado) - Number(y.lado === a.lado),
              )
              .map(
                (t) =>
                  `<label class="tal"><input type="checkbox" value="${h(t.id)}"${(UI.enemyPick?.sel || []).includes(t.id) ? " checked" : ""}> ${h(t.nome)} · ${t.lado === a.lado ? "ALIADO" : "INIMIGO"}</label>`,
              )
              .join("") || "Sem alvos disponíveis."
          }</div>`
        : ""
    }
    <div class="row"><button class="b pri" data-act="enemyConfirm" data-c="${h(a.id)}">${power ? "Ativar poder" : "Usar"}</button><button class="b" data-act="fechar">Cancelar</button></div>`,
    );
  }
  // V40: qualquer commit redesenha o modal; os alvos marcados ficam guardados em UI.enemyPick.sel.
  document.addEventListener(
    "change",
    (event) => {
      const el = event.target;
      if (!el?.matches?.("#enemyTargets input") || !UI.enemyPick) return;
      UI.enemyPick.sel = Array.from(document.querySelectorAll("#enemyTargets input:checked"), (i) => i.value);
    },
    true,
  );
  function confirmAction(a) {
    const q = UI.enemyPick;
    if (
      !souMestre ||
      UI.tela === "tv" ||
      !a?.orbCreature ||
      !q ||
      a.id !== q.actor ||
      q.phase !== a.fase ||
      q.round !== M.rodada ||
      q.turn !== M.vez
    )
      return toast("A vez mudou. Selecione a ação novamente.");
    if (reason(a)) return toast(reason(a));
    const targets = Array.from(
      document.querySelectorAll("#enemyTargets input:checked"),
      (el) => C(el.value),
    ).filter((t) => t && !morto(t));
    if (q.id === "power") {
      const error = cast(a, targets);
      if (error) return toast(error);
    } else {
      const s =
        q.id === "basic"
          ? a.orbSkills?.find((x) => x.basic)
          : a.orbSkills?.[q.id];
      if (!s) return;
      const numeric = s.kind !== "Narrativa";
      if ((numeric || skillEffects(s).length) && !targets.length)
        return toast("Selecione pelo menos um alvo.");
      if (numeric && !valid(s.value))
        return toast("Confira o valor da habilidade.");
      if (!s.basic && int(s.alvos) > 0 && targets.length > int(s.alvos))
        return toast(s.name + " atinge até " + int(s.alvos) + " alvo(s).");
      if (int(s.cd) > 0 && (a.skCd?.[s.name] || 0) > M.rodada)
        return toast(s.name + " está em recarga até a rodada " + a.skCd[s.name] + ".");
      const cost = s.basic ? 0 : s.cost;
      if (energyError(a, cost)) return toast(energyError(a, cost));
      if (!spend(a, s.kind === "Dano" || s.basic, cost)) return;
      r17Action(a, {cat:"principal"}, {op:"boss"});
      if (int(s.cd) > 0) (a.skCd ??= {})[s.name] = M.rodada + int(s.cd);
      if (s.basic && (s.alvos || 1) > 1 && targets.length > s.alvos)
        return toast("O ataque básico atinge até " + s.alvos + " alvos.");
      const missed = s.kind === "Dano" && visMiss(a);
      const value = numeric && !missed ? roll(s.value) : 0;
      const tipo = elemTipo(s.elem);
      log(a.nome + " usa " + s.name + (s.basic ? "" : " (" + int(cost) + " EN)") + (s.desc ? " — " + s.desc : ""));
      if (missed) log(a.nome + " erra " + s.name + ".");
      orb.source(a, () =>
        targets.forEach((t) => {
          if (s.kind === "Dano" && !missed) {
            const before = visBefore(t);
            // V40: ataque básico em área rola o dano de cada alvo; o registro mostra o dado e o tipo
            const v = s.basic && targets.length > 1 ? roll(s.value) : value;
            const rs = s.rec || (/hp e (na )?sanidade/i.test(s.desc || "") ? "ambos" : /dano (na|à|de) sanidade|na sanidade/i.test(s.desc || "") ? "sp" : "");
            const rec = rs === "sp" ? ["sp"] : rs === "ambos" ? ["hp", "sp"] : ["hp"];
            log("⚔ " + a.nome + " → " + t.nome + ": " + s.name + " " + s.value + " = " + v + " de dano" + (tipo ? " (" + tipo + ")" : "") + (rs === "sp" ? " na sanidade" : rs === "ambos" ? " no HP e na sanidade" : "") + ".");
            rec.forEach((r) => { if (r === "sp" && !(t.sp && t.sp.m)) return; aplicarDano(t, v, tipo, r, false); });
            visAfter(t, before);
          }
          if (s.kind === "Cura") aplicarCura(t, value, "hp");
          if (s.kind === "Escudo") {
            t.esc += fratura(t, value);
            log(t.nome + " recebe escudo.");
          }
          applySkillEffects(a, s, t, missed);
        }),
      );
      if (s.extra) { ganhaExtra(a); log(a.nome + " ganha um turno extra (" + s.name + ")."); }
    }
    UI.enemyPick = null;
    UI.modal = null;
    commit();
  }
  return {
    phases,
    bind,
    panel,
    order,
    initiative,
    tag,
    active,
    phase,
    left,
    start,
    spend,
    energyError,
    validCost,
    mode(a, key) {
      const k = attributes.find((x) => x[2] === key)?.[0];
      if (!phase(a) || !k || phase(a)[k] == null) return "";
      return (a[k] || 0) <= 1 ? "d" : a[k] >= 15 ? "v" : "";
    },
    ordinal,
    reason,
    next,
    init,
    reset,
    round,
    summary,
    cards,
    selectAction,
    confirmAction,
    cast,
    valid,
  };
})();
