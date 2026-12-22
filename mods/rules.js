window.orb = (() => {
  const el = (id) => document.getElementById("orb" + id),
    n = (x, max = 99) => Math.max(0, Math.min(max, Math.trunc(Number(x) || 0))),
    clean = (x) =>
      String(x ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase(),
    html = (x) =>
      String(x ?? "").replace(
        /[&<>"']/g,
        (k) =>
          ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
          })[k],
      ),
    input = (id, label, v, type = "text") =>
      `<label>${label}<input id="orb${id}" type="${type}" value="${html(v)}" maxlength="220" ${type === "number" ? 'min="0"' : ""}></label>`,
    readGuide = (r) => {
      if (el("Buff"))
        r.orb = {
          manual: el("Buff").dataset.manual === "1",
          buff: el("Buff").value,
          debuff: el("Debuff").value,
          dur: n(el("Dur").value) || 1,
        };
    },
    notes = (r) =>
      r.orb
        ? " Buffs: " +
          r.orb.buff +
          "; Debuffs: " +
          r.orb.debuff +
          "; Condições: " +
          r.orb.dur +
          "."
        : "",
    effects = (h) =>
      Array.isArray(h.orbEffects)
        ? h.orbEffects
        : efeitosDaDesc(
            String(h.desc || h.descricao || "")
              .split(/[.;!\n]/)
              .filter(
                (t) =>
                  !/(?:\bn[aã]o\s+(?:aplica|causa|gera)|imune|imunidade|remove[r]?\b|purifica\b)/i.test(
                    t,
                  ),
              )
              .join(". "),
          ),
    fallen = (a) => fora(a) && !morto(a),
    resPanel = (o) =>
      `<label>Campo Cura<select id="orbRev"><option value="qty">Reanimar até ${n(o.c) || 1} com 1 ponto</option><option value="hp">Recuperar ${n(o.c) || 1} pontos por alvo (QA ${n(o.qa) || 1})</option></select></label>`,
    revive = (a, h, k) => {
      if (!fallen(a)) return;
      if (a.pcMix?.v <= 0) a.pcMix.v = 1;
      for (const v of [a.hp, a.sp])
        if (v.m && v.v <= 0)
          v.v = Math.min(v.m, k === "hp" ? n(h.c, 99999) || 1 : 1);
    },
    active = (a) => a && emDominio(a),
    free = (a) => active(a) && !a.orbDom?.paid,
    blocked = (a) => temEf(a, /^Domínio Imperial: sem acerto/),
    hit = (a) => active(a) && !blocked(a) && !a.orbDom?.roll,
    attrs = (a) => active(a) && !a.orbDom?.noAttr,
    ready = (a) =>
      !!a &&
      !a.sup?.m &&
      tipoSupC(a) === "dominio" &&
      !!(a.supNome || a.orbSheet?.nome || a.orig?.[0]?.nivel >= 10),
    invKey = (a) =>
      a.porRodada || donoDe(a)?.pos === "tras"
        ? String(M.rodada)
        : M.rodada + "." + M.vez;
  function valid(a, h, p) {
    const kind = tipoHabCanonico(h);
    if (a.exMag || !Array.isArray(p.alvos)) return false;
    if (kind === "Ressurreição") {
      p.alvos = p.alvos
        .filter((x) => {
          const t = C(x.id);
          return t && t.lado === a.lado && fallen(t);
        })
        .slice(0, Math.max(1, p.revive === "hp" ? h.qa || 1 : h.c || 1));
      if (!p.alvos.length) {
        log("Nenhum alvo elegível para Ressurreição.");
        return false;
      }
    }
    if (kind === "Ataque extra") {
      if (a.pos !== "tras" && !M.livre) return false;
      p.efs = [];
    }
    if (hit(a) || kind === "Ataque extra")
      p.alvos.forEach((t) => (t.ok = true));
    return true;
  }
  function enrich(a, v) {
    if (!v) return;
    a.orbIntDis =
      String(v["MOD-INT"] || "")
        .trim()
        .toUpperCase() === "DSV";
    a.orbMods = Object.fromEntries(
      ["FOR", "DEST", "CONST", "PDR", "INT", "ESP"].map((k) => [
        k,
        num(v["MOD-" + k]),
      ]),
    );
    a.orbPC = n(v.PC, 99999);
    a.orbPM = n(v.PM, 99999);
    if (v._dom?.tipo === "dominio") {
      a.orbSheet = v._dom;
      a.supNome ||= v._dom.nome;
    }
    for (const h of a.habs || []) {
      const slot = v._slots?.find?.((s) => s && s.nome === h.nome && (!h.slot21 || !s.i || +s.i === h.slot21));
      if (slot && typeof V21 !== "undefined") h.H = V21.level(slot.H ?? h.H);
      if (slot?.tipo === "Passiva" && slot.pas) {
        h.tipo = "Passiva";
        h.pas = clone(slot.pas);
      }
      if (Array.isArray(slot?.fx) && slot.fx.length)
        h.alinhaDot = slot.fx.some(f => Number(f.id) === 105);
      if (slot?.orbEffects?.length) h.orbEffects = slot.orbEffects;
      if (tipoHabCanonico(h)) h.tipo = tipoHabCanonico(h);
    }
  }
  function config(a) {
    const s = a.orbSheet || {},
      txt = clean(a.supDesc),
      sel = s.sel || {},
      tr = s.troca || {};
    const match = (re, def = "") => txt.match(re)?.[1] || def,
      has = (re) => re.test(txt),
      count = (k) => n(sel[k]),
      trade = (k) => n(tr[k]);
    const val = (name, values) => {
      let v = values.filter((_, i) => count(name + " " + (i + 1)));
      return v.join("+");
    };
    const extra = Object.keys(sel).find((k) => sel[k] && /adicional/i.test(k)),
      fast =
        has(/0[.,]1 segundos/) ||
        Object.keys(sel).some((k) => n(sel[k]) && /0[.,]1 segundos/i.test(k));
    const cfg = {
      d: val("Dano", ["1d6", "3d6", "5d6", "20", "30"]),
      c: val("Cura", [10, 15, 20, 30]),
      s: val("Escudo", [5, 10, 15, 20, 25]),
      dur: n(match(/condicoes: (\d+)/)) || 1,
      buff: match(/(?:^|\s)buffs: ([^;]*)/),
      debuff: match(/debuffs: ([^;]*)/),
      ...s.orb,
      fast,
      rounds: fast
        ? 1
        : n(match(/dura (\d+) rodada/)) ||
          Math.max(1, 3 + count("Aumento de Duração") - trade("Duração")),
      freq: count("Frequência Acelerada")
        ? count("Frequência Acelerada") + 1
        : n(match(/(\d+) vezes por rodada/)) || 1,
      bonus: extra
        ? [0, 2, 8, 14, 20, 26][+extra.slice(-1)]
        : n(match(/\+(\d+) de efeito adicional/)),
      actions: has(/sem acoes extras/)
        ? 0
        : n(match(/concede (\d+) aco/)) || Math.max(0, 2 - trade("Ação Extra")),
      advance: count("Avanço de Rodada") || (has(/avanco de rodada/) ? 1 : 0),
      adv: !!count("Vantagem") || has(/vantagem:/),
      paid:
        !!trade("Redução de Custo") || has(/habilidades continuam custando/),
      roll: !!trade("Acerto Garantido") || has(/habilidades rolam acerto/),
      noAttr:
        !!trade("Atributos Extras") || has(/sem o bonus de modificadores/),
      cortex: has(/regeneracao de cortex/) || !!count("Regeneração de Cortex"),
      open: has(/dominio aberto/) || !!count("Domínio Aberto"),
    };
    const parsed = orb.infer(cfg, s.efeito || a.supDesc, s.orb);
    if (s.efeito && a.supDesc) {
      const fallback = orb.infer({}, a.supDesc, { manual: true });
      for (const key of ["d", "c", "s"]) parsed[key] ||= fallback[key];
    }
    return parsed;
  }
  function validate(a, data) {
    const x = config(a);
    for (const k of ["d", "c", "s"]) {
      x[k] = String(data[k] || "")
        .replace(/\s+/g, "")
        .toLowerCase();
      if (x[k] === "0") x[k] = "";
      if (
        x[k] &&
        !/^(?:\d{1,5}|[1-9]\d?d[1-9]\d{0,2})(?:\+(?:\d{1,5}|[1-9]\d?d[1-9]\d{0,2})){0,5}$/.test(
          x[k],
        )
      )
        throw Error("Valor inválido. Exemplo válido 3d6+5.");
    }
    for (const k of ["rounds", "freq", "dur", "bonus"])
      x[k] = Math.max(
        k === "bonus" ? 0 : 1,
        n(data[k], k === "freq" ? 20 : 99),
      );
    if (x.fast) x.rounds = 1;
    for (const k of ["buff", "debuff", "elem", "note"])
      x[k] = String(data[k] || "").slice(0, 220);
    x.fx = [];
    for (const [field, g] of [
      ["buff", "b"],
      ["debuff", "d"],
    ])
      for (const name of x[field]
        .split(/[,;\n]/)
        .map((t) => t.trim())
        .filter(Boolean)) {
        const ef = EF.find((e) => clean(e[1]) === clean(name) && e[0] === g);
        if (!ef)
          throw Error(
            "Condição inválida — " +
              name +
              ". Consulte a lista ou use o campo narrativo.",
          );
        x.fx.push({ nome: ef[1], g });
      }
    x.ids = [0, 1].map((i) =>
      todos()
        .filter(
          (t) =>
            !fora(t) &&
            (data.ids?.[i]?.includes(t.id) ||
              (!i && x.open && a.lado !== t.lado)),
        )
        .map((t) => t.id),
    );
    if ((x.d || x.debuff) && !x.ids[0].length)
      throw Error("Escolha pelo menos um alvo hostil.");
    if ((x.c || x.s || x.buff) && !x.ids[1].length)
      throw Error("Escolha pelo menos um alvo de apoio.");
    if (!x.d && !x.c && !x.s && !x.fx.length && !x.note)
      throw Error("Informe pelo menos um efeito garantido.");
    return x;
  }
  function activate(a) {
    try {
      const data = {
        ids: [0, 1].map((i) =>
          Array.from(
            document.querySelectorAll('[name="orb' + i + '"]:checked'),
            (e) => e.value,
          ),
        ),
      };
      for (const k of [
        "d",
        "c",
        "s",
        "elem",
        "dur",
        "buff",
        "debuff",
        "rounds",
        "freq",
        "bonus",
        "note",
      ])
        data[k] = el(k[0].toUpperCase() + k.slice(1)).value;
      if (!orb.allowed(a))
        throw Error(
          "Domínio indisponível. Confira a carga e a condição do personagem.",
        );
      validate(a, data);
      const req = { op: "dominio", alvo: a.id, de: a.id, data };
      if (!souMestre && CTX && !UI.teste) {
        if (!meuId || meu()?.id !== a.id)
          throw Error("Selecione sua própria ficha.");
        const block = classificar(a, req).motivo;
        if (block) throw Error(block);
        pedir(req);
        return true;
      }
      if (receive(a, req)) {
        UI.modal = null;
        commit();
        return true;
      }
      throw Error(
        "Domínio indisponível. Verifique a carga, o uso e a condição do personagem.",
      );
    } catch (err) {
      el("Warn").textContent = err.message;
    }
  }
  function receive(a, req) {
    if (!orb.allowed(a) || a.id !== req.alvo || (req.de && req.de !== a.id)) {
      log("Domínio indisponível. Confira carga e uso por combate.");
      return false;
    }
    try {
      a.orbDraft = validate(a, req.data);
    } catch (e) {
      log(e.message);
      return false;
    }
    ativarSuprema(a);
    return true;
  }
  function start(a, name) {
    const x = (a.orbDom = a.orbDraft || {
      ...config(a),
      fx: [],
      ids: [[], []],
    });
    delete a.orbDraft;
    a.en.v = 0;
    (a.usos ??= {}).__dominio = true;
    addEfeito(a, "Domínio: " + name, "b", x.rounds, 0);
    const fx = a.ef.find((e) => /^Domínio: /.test(e.nome));
    if (fx) {
      fx.conta = "r";
      fx.dur = x.rounds;
    }
    a.extraDom = 0;
    log(
      a.nome +
        " expande " +
        name +
        " por " +
        x.rounds +
        " rodada(s). Energia restante consumida.",
    );
    if (!orb.clash(a)) return false;
    if (!orb.deferPulse) pulse(a);
    return true;
  }
  // Pedidos de expansão recebidos na mesma fila disputam antes do primeiro efeito.
  function simultaneous(requests) {
    const actors = [];
    orb.deferPulse = true;
    try {
      for (const req of requests) {
        if (M.pedFeitos?.includes(req.pid)) {
          UI.pedidos = UI.pedidos.filter((x) => x !== req);
          continue;
        }
        _fechaPed(req);
        const actor = C(req.de);
        if (actor && receive(actor, req)) actors.push(actor);
      }
    } finally {
      orb.deferPulse = false;
    }
    for (const a of actors) if (a.orbDom) pulse(a);
  }
  function pulse(a) {
    const x = a.orbDom;
    if (!x || !active(a) || x.last === M.rodada || x.pulses >= x.rounds) return;
    const initial = x.last == null;
    x.last = M.rodada;
    x.pulses = (x.pulses || 0) + 1;
    // As ações extras do domínio (e o Avanço de Rodada) valem em cada rodada de duração.
    const actions = (x.actions || 0) + (x.advance || 0);
    if (actions) {
      a.extraN =
        (a.xrR === M.rodada ? a.extraN || 0 : 0) +
        actions -
        1 +
        (a.extra ? 1 : 0);
      a.xrR = M.rodada;
      a.extra = true;
      a.extraImed = true;
      log(
        a.nome +
          " tem " +
          actions +
          (actions > 1 ? " ações extras" : " ação extra") +
          " nesta rodada (domínio " +
          x.pulses +
          "/" +
          x.rounds +
          ").",
      );
    }
    if (blocked(a)) {
      log("Domínio Simples Imperial anulou o efeito de " + a.nome + ".");
      return;
    }
    if (x.adv)
      for (const t of todos().filter((t) => t.lado === a.lado && !fora(t)))
        addEfeito(t, "Vantagem", "b", 1, 0);
    for (const id of new Set(x.ids.flat())) {
      const target = C(id);
      if (!target || fora(target))
        log(
          (target?.nome || "Alvo ausente") +
            " fora de combate. Efeito ignorado para esse alvo.",
        );
    }
    for (let j = 0; j < x.freq; j++) {
      log(
        a.nome +
          " · efeito garantido " +
          x.pulses +
          "/" +
          x.rounds +
          (x.freq > 1 ? " · repetição " + (j + 1) + "/" + x.freq : "") +
          " · rodada " +
          M.rodada,
      );
      if (x.note) log("Efeito narrativo — " + x.note);
      const vals = ["d", "c", "s"].map((k) =>
        x[k] ? Math.max(0, rolar(x[k]).t + x.bonus) : 0,
      );
      x.ids.forEach((ids, i) =>
        ids
          .map(C)
          .filter((t) => t && !fora(t))
          .forEach((t) => {
            if (!i && vals[0])
              source(a, () =>
                aplicarDano(t, vals[0], elemTipo(x.elem) || null, "hp", false),
              );
            if (i && vals[1]) source(a, () => aplicarCura(t, vals[1], "hp"));
            if (i && vals[2]) {
              const v = fratura(t, vals[2]);
              t.esc = (t.esc || 0) + v;
              log(t.nome + " recebe " + v + " de escudo.");
            }
            for (const f of x.fx)
              if (f.g === (i ? "b" : "d")) {
                addEfeito(t, f.nome, f.g, x.dur, 0);
                const ef = t.ef.find(
                  (e) => e.nome === f.nome || e.nome === base(f.nome),
                );
                if (ef) ef.orbFrom = a.id;
              }
          }),
      );
    }
  }
  // A perda de recurso ocorre uma vez por turno de aliado, inclusive para quem está na retaguarda.
  function decay(actor) {
    if (
      !souMestre ||
      !actor ||
      actor.lado !== "a" ||
      actor.inv ||
      atual()?.id !== actor.id ||
      impedido(actor)
    )
      return;
    const slot = orbBoss.ordinal(actor);
    if (actor.decayClock?.round !== M.rodada)
      actor.decayClock = { round: M.rodada, slots: [] };
    if (actor.decayClock.slots.includes(slot)) return;
    actor.decayClock.slots.push(slot);
    for (const target of todos()) {
      if (
        target.lado !== "a" ||
        target.inv ||
        target.ilusao ||
        target.imortal ||
        morto(target)
      )
        continue;
      for (const key of ["hp", "sp"]) {
        const r = target[key];
        if (!r?.m || r.v > 0 || r.v <= -r.m || morto(target)) continue;
        const pc = target.pcAtivo && key === "hp",
          loss = pc ? 1 : rolar("1d6").t;
        const label =
          key === "hp"
            ? pc
              ? "PC"
              : "HP"
            : target.pcAtivo
              ? "PM"
              : "sanidade";
        const before = r.v;
        r.v = Math.max(-r.m, before - loss);
        log(
          target.nome +
            " · " +
            (key === "hp" ? "Agravado" : "Delírio") +
            " · " +
            (pc ? "1 PC" : "1d6 = " + loss) +
            " · " +
            label +
            " de " +
            before +
            " para " +
            r.v +
            " no turno de " +
            actor.nome +
            ".",
        );
        if (morto(target)) log(target.nome + " morreu.");
      }
    }
  }
  function round() {
    if (souMestre || UI.teste)
      for (const a of todos()) {
        orbBoss.round(a);
        pulse(a);
        if (a.orbRegen && !fora(a)) aplicarCura(a, a.orbRegen, "hp");
      }
  }
  function expire(a) {
    const x = a.orbDom;
    a.exMag = true;
    a.en.v = 0;
    a.orbDom = null;
    a.orbShowEx = true;
    a.extraN = 0;
    a.extra = false;
    a.extraImed = false;
    if (x?.cortex) {
      a.orbCortex = true;
      log("Regeneração de Cortex disponível para decisão do mestre.");
    }
  }
  function exhaust(a) {
    if (a.orbShowEx) {
      a.orbShowEx = false;
      if (!a.ef.some((x) => x.nome === "Exaustão mágica"))
        a.ef.push({
          id: novoId(),
          nome: "Exaustão mágica",
          g: "d",
          dur: 0,
          st: 0,
          conta: "r",
          inf: true,
        });
    }
  }
  let attacker;
  function source(a, fn) {
    const old = attacker;
    try {
      attacker = a;
      return fn();
    } finally {
      attacker = old;
    }
  }
  function options(a) {
    return (
      `<div class="row">${souMestre && a.orbCortex ? '<button class="b" data-orb-cortex="' + html(a.id) + '">Autorizar Regeneração de Cortex</button>' : ""}${souMestre && (a.orbNpc || a.orbCreature) ? '<button class="b" data-orb-actions="' + html(a.id) + '">Usar habilidades</button>' : ""}</div>` +
      (a.orbMods
        ? `<fieldset class="domBox"><legend>Testes de atributo ${attrs(a) ? "· Domínio +5" : ""}</legend>${Object.entries(
            a.orbMods,
          )
            .map(
              ([k, v]) =>
                `<button class="b" data-orb-test="${html(a.id)}" data-mod="${html(k)}">${html(k)} ${sg(num(v) + (attrs(a) ? 5 : 0))}${{ d: " · Desvantagem", v: " · Vantagem" }[orbBoss.mode(a, k)] || ""}</button>`,
            )
            .join("")}</fieldset>`
        : "")
    );
  }
  return {
    n,
    html,
    input,

    notes,
    readGuide,
    valid,
    effects,
    fallen,
    revive,
    resPanel,
    decay,
    hit,
    free,
    attrs,
    ready,
    invKey,
    enrich,
    config,

    activate,
    receive,
    simultaneous,
    start,
    round,
    expire,
    exhaust,
    source,
    get attacker() {
      return attacker;
    },
    options,
  };
})();
Object.assign(orb, {
  melee(a, e) {
    return (
      a.pos === "tras" &&
      e.op === "ataque" &&
      e.atk?.acao === "basico" &&
      /corpo|melee/i.test(a.arma?.tipo || "") &&
      !temA(a, "Ataque de Precisão")
    );
  },
  evade(t) {
    const owner = t.inv && donoDe(t);
    return owner
      ? modAtaque(owner) + acertoEf(owner).b
      : num(t.esquiva) + (orb.attrs(t) ? 5 : 0) + (typeof transformado === "function" && transformado(t) ? 2 : 0);
  },
  dodge(a, t, dis) {
    const owner = t.inv && donoDe(t);
    if (!owner) return d20(dis ? "d" : "");
    const k = chaveVez() + "|" + a.id + "|" + (UI.atk.acao || "");
    if (owner.orbDodge?.k !== k) owner.orbDodge = { k, d: d20(dis ? "d" : "") };
    return owner.orbDodge.d;
  },
  convert(v) {
    return orb.pcContext ?? convPC(v);
  },
  deal(a, t, m, p, bonus) {
    const prev = orb.pcContext;
    try {
      const factor = p.crit || p.defNat === 1 ? 2 : 1;
      if (m > 0 && (bonus > 0 || factor === 2) && a !== t && (t.pcAtivo || t.ficha || t.dono || t.orbNpc)) {
        const baseDmg = Math.max(
          0,
          m / factor - Math.max(0, bonus) * (p.meio ? 0.5 : 1),
        );
        const origin = Math.min(
          bonus,
          (p.bc?.t || [])
            .filter((x) => /origem|passiva/i.test(x))
            .reduce((s, x) => s + num(String(x).match(/\+(\d+)/)?.[1]), 0),
        );
        orb.pcContext =
          factor * (convPC(baseDmg) +
          Math.floor(origin / 30) +
          Math.min(2, Math.floor(Math.max(0, bonus - origin) / 30)));
      }
      return aplicarDano(
        t,
        m,
        p.tipo || null,
        p.san ? "sp" : "hp",
        !!p.bloq || (orbBoss.active(t) && t.lado === "i" && t.bloq > 0),
      );
    } finally {
      orb.pcContext = prev;
    }
  },
  attach() {
    for (const key of [
      "executarAtaque0",
      "executarHab0",
      "executarPedido0",
      "executarCura0",
    ]) {
      const old = window[key];
      window[key] = function (p, ...rest) {
        return orb.source(C(p?.de), () => old.call(this, p, ...rest));
      };
    }
    const tickOld = aplicarTick;
    aplicarTick = function (k) {
      const f = lembretes(atual()).find((x) => x.k === k);
      return orb.source(C(f?.e?.orbFrom), () => tickOld(k));
    };
    const old = aplicarDano;
    aplicarDano = function (t, v, kind, resource = "hp", block, ...rest) {
      const src = orb.attacker,
        isSheet = (p) =>
          p && !p.inv && !p.orbCreature && (p.ficha || p.dono || p.orbNpc);
      if (
        !t ||
        !isSheet(t) ||
        !isSheet(src) ||
        src === t ||
        M.pc ||
        t.pcAtivo ||
        resource !== "hp" ||
        v <= 0
      )
        return old.apply(this, arguments);
      const max = pcMax(t),
        mix = (t.pcMix ??= { v: max, m: max });
      const loss = EM_TICK ? 1 : orb.convert(v),
        final = Math.max(0, loss - (block ? Math.floor(num(t.bloq) / 5) : 0));
      const previousPC = mix.v;
      mix.v = Math.max(0, mix.v - final);
      if (previousPC > mix.v && souMestre && typeof pasEv === "function") {
        const actual = previousPC - mix.v;
        t.sofreu21 = true;
        t.danoR = M.rodada;
        pasEv(t, "dano21", src, actual);
        if (src.lado !== t.lado) pasEv(src, "causa21", t, actual);
      }
      log(
        t.nome +
          " perde " +
          final +
          " PC contra " +
          src.nome +
          " (" +
          mix.v +
          "/" +
          mix.m +
          ").",
      );
      if (!mix.v) log(t.nome + " está incapacitado em PC.");
      return { abs: 0, final, p: [v + " de dano", final + " PC"] };
    };
    const prior = aplicarCura;
    aplicarCura = function (t, v, k) {
      if (
        t?.pcMix &&
        !t.pcAtivo &&
        k === "hp" &&
        v > 0 &&
        orb.attacker?.ficha &&
        !temEf(t, /^Corta cura/)
      )
        t.pcMix.v = Math.min(t.pcMix.m, t.pcMix.v + convPC(v));
      return prior.apply(this, arguments);
    };
    const before = classificar;
    classificar = function (a, e, ...rest) {
      const r = before.call(this, a, e, ...rest);
      if (
        a?.pcAtivo &&
        r.cat?.startsWith("extra") &&
        !emDominio(a) &&
        !transformado(a) &&
        ecoLer(a).xu >= 1
      )
        return { motivo: "Limite de turnos em PvP." };
      return r;
    };
  },
});

orb.crown = function (a) {
  const mark = temX(a, "Subjugamento Imperial");
  if (!mark || a.coroaDe === mark.id || !tT(a, /^coroa do julgamento/)) return;
  a.coroaDe = mark.id;
  const hp = a.hp.v,
    en = a.en.v;
  aplicarCura(a, rolar("1d5").t, "hp");
  a.en.v = ganhaEn(a, rolar("1d5").t);
  log(
    a.nome +
      " · Coroa do Julgamento · recupera " +
      (a.hp.v - hp) +
      " HP e " +
      (a.en.v - en) +
      " de energia.",
  );
};
