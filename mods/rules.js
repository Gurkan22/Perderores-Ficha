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
    conditions = (x) =>
      input("Buff", "Buffs para apoio", x.buff || "") +
      input("Debuff", "Debuffs para hostis", x.debuff || "") +
      input("Dur", "Rodadas das condições", x.dur || 1, "number"),
    guide = (r) =>
      `<fieldset class="domBox"><legend>Efeito garantido · condições</legend><p>Combine dano, cura e escudo pelos aprimoramentos. Separe condições com vírgula, como Queimadura I, Ruptura.</p><div class="domGrid">${conditions(r.orb || {})}</div></fieldset>`,
    readGuide = (r) => {
      if (el("Buff"))
        r.orb = {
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
    a.orbMods = Object.fromEntries(
      ["FOR", "DEST", "CONST", "PDR", "INT", "ESP"].map((k) => [
        k,
        num(v["MOD-" + k]),
      ]),
    );
    a.orbPC = n(v.PC, 99999);
    a.orbPM = n(v.PM, 99999);
    if (v._dom?.tipo === "dominio") a.orbSheet = v._dom;
    for (const h of a.habs || []) {
      const slot = v._slots?.find?.((s) => s && s.nome === h.nome);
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
    const val = (name, values, rx) => {
      let v = values.filter((_, i) => count(name + " " + (i + 1)));
      return v.length ? v.join("+") : match(rx);
    };
    const extra = Object.keys(sel).find((k) => sel[k] && /adicional/i.test(k)),
      fast =
        has(/0[.,]1 segundos/) ||
        Object.keys(sel).some((k) => sel[k] && /0[.,]1 segundos/i.test(k));
    return {
      d: val(
        "Dano",
        ["1d6", "3d6", "5d6", "20", "30"],
        /causa\s+([\dd+]+) de dano/,
      ),
      c: val("Cura", [10, 15, 20, 30], /cura\s+(\d+) de hp/),
      s: val("Escudo", [5, 10, 15, 20, 25], /escudo (?:de )?([\d]+)/),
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
  }
  function panel(a) {
    const x = config(a);
    return `<fieldset class="domBox"><legend>Efeito garantido</legend><p>${x.paid ? "Custo normal por Troca Equivalente" : "0 EN por habilidade"} · ${x.roll ? "Rolagem normal" : "Acerto garantido"} · ${x.actions} ações extras</p>
 <div class="domGrid">${input("D", "Dano ou dados", x.d)}${input("C", "Cura", x.c)}${input("S", "Escudo", x.s)}${input("Elem", "Elemento", "")}${conditions(x)}${input("Rounds", "Rodadas", x.rounds, "number")}${input("Freq", "Ativações por rodada", x.freq, "number")}${input("Bonus", "Bônus por efeito", x.bonus, "number")}</div>
 <p>Use números ou dados, como 3d6+5. Separe as condições com vírgula.</p>
 <details><summary>Escolher condições</summary>${["b", "d"]
   .map(
     (g) =>
       `<select data-orb-pick="${g === "b" ? "Buff" : "Debuff"}"><option value="">Adicionar ${g === "b" ? "buff" : "debuff"}</option>${EF.filter(
         (f) => f[0] === g,
       )
         .map((f) => "<option>" + html(f[1]) + "</option>")
         .join("")}</select>`,
   )
   .join("")}</details>
 <b>Hostil recebe dano e debuff. Apoio recebe cura, escudo e buff.</b>
 ${todos()
   .filter((t) => !fora(t))
   .map(
     (t) =>
       `<div class="row"><b>${html(t.nome)}</b> ${["Hostil", "Apoio"].map((k, i) => `<label><input type="checkbox" name="orb${i}" value="${html(t.id)}" ${x.open && !i && a.lado !== t.lado ? "checked disabled" : ""}> ${k}</label>`).join(" ")}</div>`,
   )
   .join("")}
 ${input("Note", "Efeito narrativo / decisão do mestre", "")}<p id="orbWarn" role="alert"></p></fieldset>`;
  }
  function validate(a, data) {
    const x = config(a);
    for (const k of ["d", "c", "s"]) {
      x[k] = String(data[k] || "")
        .trim()
        .toLowerCase();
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
      validate(a, data);
      const req = { op: "dominio", alvo: a.id, de: a.id, data };
      if (!souMestre && CTX && !UI.teste) return pedir(req);
      if (receive(a, req)) {
        UI.modal = null;
        commit();
      }
    } catch (err) {
      el("Warn").textContent = err.message;
    }
  }
  function receive(a, req) {
    if (
      !a ||
      a.id !== req.alvo ||
      tipoSupC(a) !== "dominio" ||
      a.usos?.__dominio ||
      (!UI.teste && !ready(a) && (!a.sup.m || a.sup.v < a.sup.m)) ||
      fora(a)
    ) {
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
    if (x.open || x.fast)
      for (const other of todos().filter(
        (t) => t.lado !== a.lado && active(t),
      )) {
        if (x.fast && other.orbDom?.fast)
          log("Domínios de 0,1 s. O mestre resolve o teste de Inteligência.");
        else if (!other.orbDom?.fast) {
          other.ef = other.ef.filter((e) => !/^Domínio: /.test(e.nome));
          expire(other);
          exhaust(other);
        }
      }
    pulse(a);
  }
  function pulse(a) {
    const x = a.orbDom;
    if (!x || !active(a) || x.last === M.rodada) return;
    const initial = x.last == null;
    x.last = M.rodada;
    const actions = (initial ? x.actions : 0) + x.advance;
    if (actions) {
      a.extraN =
        (a.xrR === M.rodada ? a.extraN || 0 : 0) +
        actions -
        1 +
        (a.extra ? 1 : 0);
      a.xrR = M.rodada;
      a.extra = true;
      a.extraImed = true;
    }
    if (blocked(a)) {
      log("Domínio Simples Imperial anulou o efeito de " + a.nome + ".");
      return;
    }
    if (x.adv)
      for (const t of todos().filter((t) => t.lado === a.lado && !fora(t)))
        addEfeito(t, "Vantagem", "b", 1, 0);
    for (let j = 0; j < x.freq; j++) {
      log(
        a.nome +
          " · efeito garantido " +
          (j + 1) +
          "/" +
          x.freq +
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
              t.esc += v;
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
  function round() {
    if (souMestre || UI.teste)
      for (const a of todos()) {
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
                `<button class="b" data-orb-test="${html(a.id)}" data-mod="${html(k)}">${html(k)} ${sg(num(v) + (attrs(a) ? 5 : 0))}</button>`,
            )
            .join("")}</fieldset>`
        : "")
    );
  }
  return {
    n,
    html,
    input,
    guide,
    notes,
    readGuide,
    valid,
    effects,
    fallen,
    revive,
    resPanel,
    hit,
    free,
    attrs,
    ready,
    invKey,
    enrich,
    config,
    panel,
    activate,
    receive,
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
      : num(t.esquiva) + (orb.attrs(t) ? 5 : 0);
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
      if (m > 0 && bonus > 0 && a !== t && (t.pcAtivo || t.ficha || t.dono)) {
        const baseDmg = Math.max(
          0,
          m - Math.max(0, bonus) * (p.meio ? 0.5 : 1),
        );
        const origin = Math.min(
          bonus,
          (p.bc?.t || [])
            .filter((x) => /origem|passiva/i.test(x))
            .reduce((s, x) => s + num(String(x).match(/\+(\d+)/)?.[1]), 0),
        );
        orb.pcContext =
          convPC(baseDmg) +
          Math.floor(origin / 30) +
          Math.min(2, Math.floor((bonus - origin) / 30));
      }
      return aplicarDano(t, m, p.tipo || null, p.san ? "sp" : "hp", !!p.bloq);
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
      mix.v = Math.max(0, mix.v - final);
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
