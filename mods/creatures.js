(() => {
  const db = window.PerdedoresSupabase,
    $ = (s) => box.querySelector(s),
    escX = orb.html;
  const box = document.createElement("dialog");
  box.className = "orb forge";
  document.body.appendChild(box);
  const master = () => window.orbMesa && souMestre && UI.tela !== "tv";
  const key = () => window.orbKey("orb_creatures"),
    uid = () => crypto.randomUUID();
  let items = [],
    side = "i",
    owner = null,
    notice = "";
  const fields = {
    hp: ["HP", 60],
    en: ["Energia", 0],
    sp: ["Sanidade", 0],
    esc: ["Escudo", 0],
    ca: ["CA", 12],
    cd: ["CD", 12],
    iniMod: ["Iniciativa", 0],
    bloq: ["Bloqueio", 0],
    regen: ["Regeneração de HP", 0],
  };
  const textFields = {
    nome: "Nome",
    cat: "Categoria",
    level: "Ameaça",
    sub: "Descrição pública",
    basic: "Ataque básico",
    fraq: "Fraquezas",
    res: "Resistências",
    imm: "Imunidades",
    passive: "Passivas narrativas",
    notes: "Anotações privadas",
  };
  const kinds = ["Narrativa", "Dano", "Cura", "Escudo"];
  function model(t) {
    const x = {
      id: uid(),
      boss: !!t.boss,
      photo: /^data:image\/(jpeg|png|webp);base64,[a-z0-9+/=]{1,1400000}$/i.test(
        t.photo,
      )
        ? t.photo
        : "",
      skills: [],
    };
    for (const k in textFields) x[k] = String(t[k] || "").slice(0, 4000);
    for (const k in fields)
      x[k] = Math.min(
        999999,
        Math.max(
          k === "hp" ? 1 : k === "iniMod" ? -999 : 0,
          Math.round(+t[k] || 0),
        ),
      );
    if (!x.nome.trim()) throw Error("Informe o nome do inimigo.");
    for (const h of t.skills || [])
      if (h.name?.trim())
        x.skills.push({
          name: String(h.name),
          cost: orbBoss.validCost(h.cost) ? Number(h.cost) : null,
          kind: kinds.includes(h.kind) ? h.kind : kinds[0],
          value: String(h.value || ""),
          desc: String(h.desc || ""),
          elem: String(h.elem || ""),
          rec: ["sp", "ambos"].includes(h.rec) ? h.rec : "",
          alvos: Math.min(10, Math.max(0, Math.round(+h.alvos || 0))),
          cd: Math.min(20, Math.max(0, Math.round(+h.cd || 0))),
          extra: h.extra === true || h.extra === "on",
          efs: (Array.isArray(h.efs) ? h.efs : []).filter((e) => e && e.nome && typeof e.nome === "string").slice(0, 6).map((e) => ({ nome: String(e.nome).slice(0, 60), dur: Math.min(9, Math.max(1, Math.round(+e.dur || 1))), st: Math.min(99, Math.max(0, Math.round(+e.st || 0))) })),
        });
    x.papel = ["Lacaio", "Soldado", "Elite", "Chefe"].includes(t.papel) ? t.papel : t.boss ? "Chefe" : "";
    x.etapa = [1, 2, 3].includes(+t.etapa) ? +t.etapa : "";
    if (x.papel === "Chefe") x.boss = true;
    // região e arte do bestiário (mantidas ao editar)
    x.img = /^\/arte\/[\w\/.-]{3,80}\.webp$/.test(t.img || "") ? t.img : "";
    x.reg = /^[a-z]{2,20}$/.test(t.reg || "") ? t.reg : "";
    x.regiao = String(t.regiao || "").slice(0, 40);
    x.mechs = (Array.isArray(t.mechs) ? t.mechs : []).filter((m) => m && /^[A-H]\d{1,2}$/.test(m.k)).slice(0, 12).map((m) => ({ k: m.k, p: m.p && typeof m.p === "object" ? m.p : {}, fases: Array.isArray(m.fases) ? m.fases.map(Number).filter(Boolean) : null, oculto: !!m.oculto }));
    x.phases = orbBoss.phases(t);
    Object.assign(x, x.phases[0]);
    return x;
  }
  function show(title, content) {
    box.innerHTML = `<header><button data-do="close" aria-label="Fechar">✕</button><small>Arquivo do mestre</small><h2>${escX(title)}</h2></header><div role="status" id="orbMsg"></div>${content}`;
    if (!box.open) box.showModal();
    box.scrollTop = 0;
  }
  function warn(e) {
    $("#orbMsg").textContent = e.message || String(e);
    if (e) box.scrollTop = 0;
  }
  function cache() {
    localStorage.setItem(key(), JSON.stringify(items));
  }
  async function open() {
    show("Inimigos", "Carregando…");
    await db.ready.catch(() => {});
    owner = db.user?.id;
    items = JSON.parse(localStorage.getItem(key()) || "[]");
    notice = owner ? "Salvos na conta" : "Modo local · salvos neste navegador";
    if (owner)
      try {
        const { data, error } = await db.client
          .from("creatures")
          .select("id,data")
          .eq("owner_id", owner);
        if (error) throw error;
        items = data.map((t) => ({ ...t.data, id: t.id }));
        try {
          cache();
        } catch {}
      } catch {
        notice =
          "Sem acesso à nuvem. Confira a migração de inimigos. Exibindo cópias locais.";
      }
    list();
  }
  async function save(t, remove = false) {
    if (owner !== db.user?.id)
      throw Error("A conta mudou. Reabra a biblioteca.");
    if (owner) {
      const q = db.client.from("creatures");
      const { error } = await (remove
        ? q.delete().eq("owner_id", owner).eq("id", t.id)
        : q.upsert({
            id: t.id,
            owner_id: owner,
            data: t,
            updated_at: new Date().toISOString(),
          }));
      if (error)
        throw Error(
          "Operação não salva. Verifique a conexão e a migração de inimigos. " +
            error.message,
        );
    }
    const old = items;
    items = items.filter((x) => x.id !== t.id);
    if (!remove) items.unshift(t);
    try {
      cache();
    } catch {
      if (!owner) {
        items = old;
        throw Error(
          "Sem espaço local. Exporte os modelos antes de liberar espaço.",
        );
      }
    }
    if (!remove) emCampo(t);
    list();
  }
  // V40: editar um inimigo salvo atualiza as cópias que já estão em campo (habilidades, passiva, ataque básico)
  function emCampo(t) {
    try {
      if (typeof souMestre === "undefined" || !souMestre || typeof M === "undefined" || !Array.isArray(M.c)) return;
      const base = (n) => String(n || "").replace(/ \d{2}$/, "");
      const alvo = M.c.filter((a) => a && a.orbCreature && (a.orbId ? a.orbId === t.id : base(a.nome) === t.nome));
      if (!alvo.length) return;
      alvo.forEach((a) => {
        a.orbId = t.id;
        a.orbSkills = clone(t.skills);
        a.orbPassive = t.passive;
        if (t.basic) a.arma = Object.assign({}, a.arma, { d: t.basic });
      });
      log("Ficha de " + t.nome + " atualizada em " + alvo.length + " combatente(s) em campo.");
      commit();
    } catch (x) { console.warn("emCampo", x); }
  }
  function list() {
    show(
      "Meus inimigos",
      `<p>${escX(notice)}</p><div class="lineX"><button data-do="new" class="gold">+ Criar inimigo</button><button data-do="import">Importar JSON</button><input type="file" accept=".json" hidden id="orbFile"></div><input id="orbSearch" placeholder="Buscar por nome ou categoria" aria-label="Pesquisar inimigos"><div id="orbList"></div>`,
    );
    $("#orbSearch").oninput = draw;
    draw();
    $("#orbFile").onchange = async (e) => {
      try {
        const f = e.target.files[0];
        if (f.size > 1500000) throw Error("Arquivo muito grande");
        edit(model(JSON.parse(await f.text())));
      } catch (err) {
        warn(err);
      }
    };
  }
  function draw() {
    const q = $("#orbSearch").value.toLowerCase();
    $("#orbList").innerHTML =
      items
        .filter((t) => (t.nome + " " + t.cat).toLowerCase().includes(q))
        .map(
          (t) =>
            `<article data-id="${escX(t.id)}">${t.photo || t.img ? `<img src="${escX(t.photo || t.img)}" width="68" alt="" style="float:right;border-radius:8px">` : ""}<h3>${escX(t.nome)}</h3>${escX(t.cat)} · ${escX(t.level)} · ${t.hp} HP · CA ${t.ca} · ${t.phases?.length || 1} fase(s) · ${t.turns || 1} × ${t.actions || 1} ações · ${t.skills.length} habilidades<div class="lineX">${master() ? '<label>Quantidade <input type="number" value="1" min="1" max="30"></label><select aria-label="Equipe"><option value="i">Inimigo</option><option value="a">Aliado</option></select><button class="gold" data-do="add">Adicionar</button>' : ""}<button data-do="edit">Editar</button><button data-do="pdf">PDF</button><button data-do="copy">Duplicar</button><button data-do="export">Exportar</button><button data-do="delete">Excluir</button></div></article>`,
        )
        .join("") || "<p>Nenhum inimigo encontrado.</p>";
    box.querySelectorAll("article select").forEach((s) => (s.value = side));
  }
  // ===== V40 · Forja de inimigo (editor refeito: 5 passos, habilidades montadas por campos, ficha e PDF) =====
  const ELEMENTOS =
    "Cortante Perfurante Concussivo Fogo Gelo Vento Terra Elétrico Sombra Luz Plasmático Cósmico Químico Mental Espiritual Sagrado Amaldiçoado".split(" ");
  const PAPEIS = ["Lacaio", "Soldado", "Elite", "Chefe"];
  const ETAPAS = { 1: "Começo", 2: "Meio", 3: "Fim" };
  // fora da mesa (página de inimigos) o catálogo EF não existe: usa a cópia da V40
  const EF_V40 = [["Aumento de dano I", "b"], ["Aumento de dano II", "b"], ["Aumento de dano III", "b"], ["Aumento de precisão I", "b"], ["Aumento de precisão II", "b"], ["Aumento de precisão III", "b"], ["Vantagem", "b"], ["Regeneração de energia I", "b"], ["Regeneração de energia II", "b"], ["Regeneração de energia III", "b"], ["Vampirismo I", "b"], ["Vampirismo II", "b"], ["Vampirismo III", "b"], ["Consumidor mental I", "b"], ["Consumidor mental II", "b"], ["Consumidor mental III", "b"], ["Aumento de defesa I", "b"], ["Aumento de defesa II", "b"], ["Aumento de defesa III", "b"], ["Regeneração de vida I", "b"], ["Regeneração de vida II", "b"], ["Regeneração de vida III", "b"], ["Amplificação I", "b"], ["Amplificação II", "b"], ["Amplificação III", "b"], ["Resistência mental I", "b"], ["Resistência mental II", "b"], ["Resistência mental III", "b"], ["Leveza I", "b"], ["Leveza II", "b"], ["Leveza III", "b"], ["Aumento de velocidade I", "b"], ["Aumento de velocidade II", "b"], ["Aumento de velocidade III", "b"], ["Multiplexação espacial", "b"], ["Dobro de efeito", "b"], ["Avanço de turno", "b"], ["Turno extra", "b"], ["Enfraquecimento I", "d"], ["Enfraquecimento II", "d"], ["Enfraquecimento III", "d"], ["Lentidão I", "d"], ["Lentidão II", "d"], ["Lentidão III", "d"], ["Vulnerabilidade I", "d"], ["Vulnerabilidade II", "d"], ["Vulnerabilidade III", "d"], ["Sangramento I", "d"], ["Sangramento II", "d"], ["Sangramento III", "d"], ["Dreno de energia I", "d"], ["Dreno de energia II", "d"], ["Dreno de energia III", "d"], ["Ruína mental I", "d"], ["Ruína mental II", "d"], ["Ruína mental III", "d"], ["Exaustão I", "d"], ["Exaustão II", "d"], ["Corta cura", "d"], ["Queimadura I", "d"], ["Queimadura II", "d"], ["Queimadura III", "d"], ["Envenenamento I", "d"], ["Envenenamento II", "d"], ["Envenenamento III", "d"], ["Friagem I", "d"], ["Friagem II", "d"], ["Friagem III", "d"], ["Atordoamento", "d"], ["Confusão", "d"], ["Jurado de morte", "d"], ["Eletrificado I", "d"], ["Eletrificado II", "d"], ["Eletrificado III", "d"], ["Infecção", "d"], ["Dissociação", "d"], ["Desvantagem", "d"], ["Provocar", "d"], ["Amarras do destino", "d"], ["Salvamento", "b"], ["Resistência", "b"], ["Mobilidade", "b"], ["Congelamento", "d"], ["Fragilidade", "d"], ["Dissipar", "d"], ["Atraso de turno", "d"], ["Imobilizar", "d"], ["Fratura", "d"], ["Deslocar", "d"], ["Exposto", "d"], ["Medo", "d"], ["Atordoamento verdadeiro", "d"], ["Supressão", "d"], ["Ruptura", "d"], ["Toque da morte", "d"], ["Decreto da ordem", "d"], ["Silenciamento", "d"]];
  const efLista = () => {
    try { const l = (typeof EF !== "undefined" ? EF : []).map((e) => [e[1], e[0]]).filter(([n]) => !/:/.test(n)); return l.length ? l : EF_V40; } catch { return EF_V40; }
  };
  const opt = (v, txt, sel) => `<option value="${escX(v)}" ${sel ? "selected" : ""}>${escX(txt)}</option>`;
  const elemSelect = (name, val) =>
    `<select name="${name}">${opt("", "Sem tipo", !val)}${ELEMENTOS.map((e) => opt(e, e, val === e)).join("")}</select>`;
  const recSelect = (name, val) =>
    `<select name="${name}">${opt("", "HP", !val)}${opt("sp", "Sanidade", val === "sp")}${opt("ambos", "HP e sanidade", val === "ambos")}</select>`;
  const KIND_TXT = { Dano: "Dano", Cura: "Cura", Escudo: "Escudo", Narrativa: "Só efeito" };
  function efRow(e = {}) {
    const lista = efLista();
    return `<div class="efRow"><select data-ef="nome" aria-label="Efeito">${opt("", "Escolha o efeito", !e.nome)}<optgroup label="Debuffs (no alvo inimigo)">${lista.filter(([, g]) => g === "d").map(([n]) => opt(n, n, n === e.nome)).join("")}</optgroup><optgroup label="Buffs (no aliado ou em si)">${lista.filter(([, g]) => g === "b").map(([n]) => opt(n, n, n === e.nome)).join("")}</optgroup></select><label>Rodadas<input data-ef="dur" type="number" min="1" max="9" value="${escX(e.dur || 2)}"></label><label>Acúmulos<input data-ef="st" type="number" min="0" max="99" value="${escX(e.st || 0)}"></label><button type="button" data-do="delEf" aria-label="Tirar efeito">✕</button></div>`;
  }
  function skill(h = {}) {
    const kind = kinds.includes(h.kind) ? h.kind : "Dano";
    $("#skills").insertAdjacentHTML(
      "beforeend",
      `<article class="sk" data-kind="${kind}"><div class="skTop"><input name="name" required placeholder="Nome da habilidade" value="${escX(h.name)}"><label class="skCost">EN<input required step="1" type="number" name="cost" inputmode="numeric" min="0" max="999999" placeholder="0" value="${escX(h.cost ?? "")}"></label><button type="button" data-do="delSkill" aria-label="Remover habilidade">✕</button></div>
      <div class="seg">${["Dano", "Cura", "Escudo", "Narrativa"].map((k) => `<button type="button" data-kind="${k}" aria-pressed="${k === kind}">${KIND_TXT[k]}</button>`).join("")}</div><input type="hidden" name="kind" value="${kind}">
      <div class="skGrid"><label class="skVal">Valor ou dados<input name="value" placeholder="2d6+3" value="${escX(h.value)}"><span class="dice">${["1d6", "2d6", "2d8+4", "3d10", "4d10+5"].map((d) => `<button type="button" data-dice="${d}">${d}</button>`).join("")}</span></label>
      <label class="onlyDano">Tipo de dano${elemSelect("elem", h.elem)}</label><label class="onlyDano">Atinge${recSelect("rec", h.rec)}</label>
      <label>Alvos<select name="alvos">${opt("0", "Quantos o mestre marcar", !+h.alvos)}${[1, 2, 3, 4, 5, 6].map((n) => opt(n, "Até " + n, +h.alvos === n)).join("")}</select></label>
      <label>Recarga<select name="cd">${opt("0", "Sem recarga", !+h.cd)}${[1, 2, 3, 4, 5].map((n) => opt(n, n + " rodada(s)", +h.cd === n)).join("")}</select></label></div>
      <div class="efs"><p class="lbl">Efeitos aplicados</p><div class="efList">${(h.efs || []).map(efRow).join("")}</div><button type="button" data-do="addEf" class="mini">＋ Efeito</button></div>
      <label class="chk"><input type="checkbox" name="extra" ${h.extra ? "checked" : ""}> Ganha um turno extra ao usar</label>
      <details ${h.desc ? "open" : ""}><summary>Descrição para a mesa</summary><textarea name="desc" placeholder="O que os jogadores veem acontecer.">${escX(h.desc)}</textarea></details></article>`,
    );
  }
  function lerSkills() {
    return Array.from(box.querySelectorAll("#skills article.sk"), (a) => {
      const g = (n) => a.querySelector('[name="' + n + '"]');
      return {
        name: g("name").value, cost: g("cost").value, kind: g("kind").value, value: g("value").value,
        elem: g("elem").value, rec: g("rec").value, alvos: g("alvos").value, cd: g("cd").value,
        extra: g("extra").checked, desc: g("desc").value,
        efs: Array.from(a.querySelectorAll(".efRow"), (r) => ({ nome: r.querySelector('[data-ef="nome"]').value, dur: r.querySelector('[data-ef="dur"]').value, st: r.querySelector('[data-ef="st"]').value })).filter((e) => e.nome),
      };
    });
  }
  let PRONTOS = null;
  async function sugestao(papel, etapa) {
    if (!PRONTOS) PRONTOS = await fetch("/inimigos/prontos.json?v=40b").then((r) => (r.ok ? r.json() : [])).catch(() => []);
    const g = PRONTOS.filter((e) => e.papel === papel && +e.etapa === +etapa);
    const base = g.length ? g : PRONTOS.filter((e) => e.papel === papel);
    if (!base.length) return null;
    const med = (k) => { const v = base.map((e) => +((e.phases && e.phases[0]) || e)[k] || 0).sort((a, b) => a - b); return v[Math.floor(v.length / 2)]; };
    const moda = (k) => { const c = {}; base.forEach((e) => { const v = ((e.phases && e.phases[0]) || e)[k]; if (v) c[v] = (c[v] || 0) + 1; }); return Object.entries(c).sort((a, b) => b[1] - a[1])[0]?.[0] || ""; };
    const out = {};
    for (const k of ["hp", "en", "sp", "ca", "cd", "bloq", "iniMod", "regen", "turns", "actions", "basicTargets"]) out[k] = med(k);
    out.basic = moda("basic");
    return out;
  }
  function edit(t = {}) {
    const panel = orbBoss.panel();
    let photo = t.photo || "";
    const labels = ["Quem é", "Números", "Ataques", "Regras", "Ficha"];
    const papel0 = PAPEIS.includes(t.papel) ? t.papel : t.boss ? "Chefe" : "Soldado";
    const etapa0 = [1, 2, 3].includes(+t.etapa) ? +t.etapa : 1;
    const text = (k, placeholder = "") =>
      `<label>${textFields[k]}${["notes", "passive", "sub"].includes(k) ? `<textarea name="${k}" placeholder="${placeholder}">${escX(t[k])}</textarea>` : `<input name="${k}" ${k === "nome" ? "required" : ""} placeholder="${placeholder}" value="${escX(t[k])}">`}</label>`;
    const stats = (...keys) =>
      keys.map((k) => `<label>${fields[k][0]}<input name="${k}" type="number" ${k === "hp" ? 'required min="1"' : ""} value="${escX(t[k] ?? fields[k][1])}"></label>`).join("");
    const affinities = (k) =>
      `<div class="afin"><p class="lbl">${textFields[k]} <span data-count="${k}"></span></p><div class="chips">${ELEMENTOS.map((el) => `<button type="button" data-el="${k}" aria-pressed="${(t[k] || "").split(",").map((x) => x.trim()).includes(el)}">${el}</button>`).join("")}</div><input type="hidden" name="${k}" value="${escX(t[k])}"></div>`;
    const chips = (name, list, val) =>
      `<div class="seg big" data-radio="${name}">${list.map(([v, txt]) => `<button type="button" data-v="${v}" aria-pressed="${String(v) === String(val)}">${txt}</button>`).join("")}</div><input type="hidden" name="${name}" value="${escX(val)}">`;
    show(
      t.nome || "Novo inimigo",
      `<form novalidate class="forja40">
    <nav class="steps">${labels.map((v, i) => `<button type="button" data-page="${i}"><b>${i + 1}</b> ${v}</button>`).join("")}</nav>
    <section data-step="0">
    <div class="profile"><label class="portrait"><img id="orbPreview" alt="" src="${photo ? escX(photo) : t.img ? escX(t.img) : "/arte/homunculos.webp"}"><span>Trocar retrato</span><input type="file" id="orbPhoto" accept="image/png,image/webp,image/jpeg"></label>
    <div>${text("nome", "Ex. Sentinela de Haima")}${text("cat", "Ex. Autômato, Humano, Fera")}</div></div>
    <p class="lbl">Papel na luta</p>${chips("papel", PAPEIS.map((p) => [p, p]), papel0)}
    <p class="lbl">Momento da campanha</p>${chips("etapa", Object.entries(ETAPAS), etapa0)}
    <input type="hidden" name="role" value="${papel0 === "Chefe" ? "boss" : "normal"}">
    <button type="button" class="sugere" data-do="sugerir">✨ Preencher números sugeridos para esse papel</button>
    <p class="muted small" data-sug></p>
    ${text("level", "Ex. Chefe do meio da campanha")}
    ${text("sub", "O que os jogadores percebem ao encontrá-lo?")}</section>
    <section data-step="1"><div class="bossOnly">${panel.head}</div>
    <h3>Vida e recursos <small data-current-phase></small></h3><div class="stats">${stats("hp", "en", "sp", "esc")}</div>
    <h3>Defesa</h3><div class="stats">${stats("ca", "cd", "bloq", "iniMod")}</div>
    <p class="muted small">CA é o alvo dos ataques dos jogadores; CD é o teste contra os efeitos dele; bloqueio tira dano antes do escudo (dano verdadeiro ignora).</p>
    ${panel.rhythm}
    <details class="atrBox"><summary>Atributos (opcional)</summary>${panel.attributes}</details>
    <h3>Tipos de dano</h3>${["fraq", "res", "imm"].map(affinities).join("")}</section>
    <section data-step="2"><button type="button" data-page="1" class="phaseSummary"></button>
    <h3>Ataque básico</h3><div class="sk basicCard"><div class="skGrid"><label class="skVal">Dado do ataque<input name="basic" placeholder="2d6+3" value="${escX(t.basic)}"></label><label>Tipo de dano${elemSelect("basicElem", t.basicElem)}</label><label>Atinge${recSelect("basicRec", t.basicRec)}</label><label>Alvos por ataque<input name="basicTargets" type="number" min="1" max="10" value="${escX(t.basicTargets || 1)}"></label></div><p class="muted small">Com mais de um alvo, o mestre marca os aliados atingidos e cada um recebe o seu dado.</p></div>
    <h3>Habilidades</h3><p class="muted small">Valem em todas as fases. Escolha o que a habilidade faz, o dado, os alvos e os efeitos; a mesa aplica sozinha.</p><div id="skills"></div>
    <div class="lineX addSk">${["Dano", "Cura", "Escudo", "Narrativa"].map((k) => `<button type="button" data-do="skill" data-k="${k}">＋ ${KIND_TXT[k]}</button>`).join("")}</div>
    <h3>Passivas</h3>${text("passive", "Traços e regras que valem o tempo todo (texto para a mesa).")}</section>
    <section data-step="3"><div class="bossOnly">${panel.power}</div>
    <h3>Mecânicas de combate</h3><p class="muted small">Opcional. Regras prontas que a mesa aplica sozinha (imunidade por vínculo, escudo de tipo, postura, ondas, relógio…) ou que você aciona na hora.</p><div id="mec37"></div><input type="hidden" name="mechs" value="${escX(JSON.stringify(t.mechs || []))}">
    ${text("notes", "Só para o mestre. Estratégia, segredos e mudanças de fase.")}
    <p class="hintBoss bossOnly">Ao zerar o HP, o chefe entra na próxima fase com os recursos dela. A nova quantidade de turnos vale na próxima rodada.</p></section>
    <section data-step="4"><div id="fichaInimigo"></div><div class="lineX"><button type="button" data-do="pdfForja" class="gold">⬇ Baixar ficha em PDF</button></div></section>
    <footer><button type="button" data-back>Voltar</button><span id="enemyReview"></span><button type="submit" data-save class="ghost">Salvar</button><button type="submit" class="gold">Continuar →</button></footer></form>`,
    );
    let page = 0;
    const form = $("form");
    const papelAtual = () => form.elements.papel.value;
    function syncPapel() {
      const boss = papelAtual() === "Chefe";
      form.elements.role.value = boss ? "boss" : "normal";
      for (const el of box.querySelectorAll(".bossOnly")) el.hidden = !boss;
      if (!boss) { const c = form.querySelector("#stageCount"); if (c && +c.value !== 1) { c.value = 1; c.dispatchEvent(new Event("change")); } }
    }
    function review() {
      $("#enemyReview").textContent = (form.elements.nome.value || "Sem nome") + " · " + form.elements.hp.value + " HP · CA " + form.elements.ca.value;
      for (const k of ["fraq", "res", "imm"]) box.querySelector('[data-count="' + k + '"]').textContent = form.elements[k].value;
    }
    const step = (i) => {
      if (i < 0) return list();
      if (i > 0 && !form.elements.nome.value.trim()) { step(0); form.elements.nome.focus(); return warn("Informe o nome do inimigo."); }
      if (i > 1 && !form.elements.hp.checkValidity()) { step(1); return form.elements.hp.reportValidity(); }
      warn("");
      page = i;
      for (const s of box.querySelectorAll("[data-step]")) s.hidden = +s.dataset.step !== page;
      for (const b of box.querySelectorAll("[data-page]")) b.setAttribute("aria-current", +b.dataset.page === page ? "step" : "false");
      $("[type=submit]:not([data-save])").textContent = page === 4 ? "Salvar inimigo" : "Continuar →";
      $("[data-back]").textContent = page ? "← Voltar" : "Meus inimigos";
      if (page === 4) $("#fichaInimigo").innerHTML = fichaHTML(rascunho());
      review();
      box.scrollTop = 0;
    };
    form.oninput = review;
    form.onclick = async (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.hasAttribute("data-page")) step(+b.dataset.page);
      if (b.hasAttribute("data-back")) step(page - 1);
      if (b.dataset.el) {
        const k = b.dataset.el;
        b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true"));
        form.elements[k].value = Array.from(b.parentNode.querySelectorAll("[aria-pressed=true]"), (v) => v.textContent).join(", ");
        review();
      }
      const rg = b.closest("[data-radio]");
      if (rg && b.dataset.v != null) {
        for (const x of rg.querySelectorAll("button")) x.setAttribute("aria-pressed", String(x === b));
        form.elements[rg.dataset.radio].value = b.dataset.v;
        syncPapel();
        form.dispatchEvent(new Event("change"));
      }
      const card = b.closest("article.sk");
      if (card && b.dataset.kind) {
        for (const x of card.querySelectorAll(".seg button")) x.setAttribute("aria-pressed", String(x === b));
        card.dataset.kind = b.dataset.kind;
        card.querySelector('[name="kind"]').value = b.dataset.kind;
      }
      if (card && b.dataset.dice) card.querySelector('[name="value"]').value = b.dataset.dice;
      if (b.dataset.do === "sugerir") {
        const s = await sugestao(papelAtual(), form.elements.etapa.value);
        if (!s) return warn("Sem referência para esse papel.");
        for (const [k, v] of Object.entries(s)) { const el = form.elements.namedItem(k); if (el && v !== "" && v != null) el.value = v; }
        if (!form.elements.level.value) form.elements.level.value = ETAPAS[form.elements.etapa.value] + " de campanha · " + papelAtual();
        form.dispatchEvent(new Event("input"));
        box.querySelector("[data-sug]").textContent = "Números preenchidos pela média dos inimigos prontos (" + papelAtual() + ", " + ETAPAS[form.elements.etapa.value].toLowerCase() + "). Ajuste à vontade na aba Números.";
      }
    };
    const readPhases = orbBoss.bind(form, { ...t, phases: t.phases }, review, warn);
    syncPapel();
    step(0);
    for (const h of t.skills || []) skill(h);
    function rascunho() {
      const data = Object.fromEntries(new FormData(form));
      data.phases = readPhases.snapshot ? readPhases.snapshot() : [];
      Object.assign(data, data.phases[0] || {});
      data.photo = photo; data.img = t.img;
      try { data.mechs = JSON.parse(data.mechs || "[]"); } catch { data.mechs = []; }
      data.boss = data.papel === "Chefe";
      data.skills = lerSkills();
      return data;
    }
    edit.rascunho = rascunho;
    $("#orbPhoto").onchange = async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      try {
        const im = await createImageBitmap(f), canvas = document.createElement("canvas"), w = Math.min(900 / im.width, 900 / im.height, 1);
        canvas.width = im.width * w; canvas.height = im.height * w;
        canvas.getContext("2d").drawImage(im, 0, 0, canvas.width, canvas.height);
        photo = canvas.toDataURL("image/jpeg", 0.88);
        $("#orbPreview").src = photo;
        im.close();
      } catch { warn("Imagem inválida"); }
    };
    $("form").onsubmit = async (e) => {
      e.preventDefault();
      const salvarJa = e.submitter && e.submitter.hasAttribute("data-save");
      if (page < 4 && e.submitter && !salvarJa) return step(page + 1); // requestSubmit()/Enter sem botão salva direto
      if (!form.elements.nome.value.trim()) { step(0); return warn("Informe o nome do inimigo."); }
      const b = e.submitter;
      if (b) b.disabled = true;
      try {
        const data = Object.fromEntries(new FormData(e.target));
        data.phases = readPhases();
        Object.assign(data, data.phases[0]);
        data.photo = photo;
        data.img = t.img; data.reg = t.reg; data.regiao = t.regiao;
        try { data.mechs = JSON.parse(data.mechs || "[]"); } catch { data.mechs = []; }
        data.boss = data.papel === "Chefe";
        data.skills = lerSkills();
        for (const [index, sk] of data.skills.entries()) {
          const field = !sk.name.trim() ? "name" : !orbBoss.validCost(sk.cost) ? "cost" : sk.kind !== "Narrativa" && !orbBoss.valid(sk.value) ? "value" : null;
          if (field) {
            if (page !== 2) step(2);
            const row = box.querySelectorAll("#skills article.sk")[index];
            const input = row.querySelector('[name="' + field + '"]');
            const message = field === "name" ? "Informe o nome da habilidade." : field === "cost" ? "Informe o custo de energia de " + sk.name + " (0 se for gratuita)." : "Confira o dado de " + sk.name + " (ex.: 2d6+3).";
            warn(message);
            input.focus();
            return;
          }
        }
        const item = model(data);
        if (t.id) item.id = t.id;
        await save(item);
      } catch (err) {
        warn(err);
        box.scrollTop = 0;
      } finally {
        if (b) b.disabled = false;
      }
    };
  }
  // ficha em HTML (passo 5 e base do PDF)
  function fichaHTML(d) {
    const fases = d.phases && d.phases.length ? d.phases : [d];
    const p0 = fases[0] || {};
    const linha = (k, v) => (v || v === 0) && v !== "" ? `<div><b>${escX(k)}</b><span>${escX(v)}</span></div>` : "";
    const skTxt = (s) => {
      const efs = (s.efs || []).map((e) => e.nome + (e.dur ? " (" + e.dur + "r)" : "")).join(", ");
      return `<li><b>${escX(s.name || "Sem nome")}</b> <em>${escX(+s.cost ? s.cost + " EN" : "grátis")}</em><br>${escX([KIND_TXT[s.kind] || s.kind, s.value, s.kind === "Dano" && s.elem, s.kind === "Dano" && { sp: "na sanidade", ambos: "HP e sanidade" }[s.rec], +s.alvos ? "até " + s.alvos + " alvo(s)" : "", +s.cd ? "recarga " + s.cd + "r" : "", s.extra && "turno extra", efs].filter(Boolean).join(" · "))}${s.desc ? "<br><small>" + escX(s.desc) + "</small>" : ""}</li>`;
    };
    return `<div class="fichaIni"><div class="fiTop${d.photo || d.img ? "" : " noimg"}">${d.photo || d.img ? `<img src="${escX(d.photo || d.img)}" alt="">` : ""}<div><h3>${escX(d.nome || "Sem nome")}</h3><p>${escX([d.cat, d.papel, ETAPAS[d.etapa] && ETAPAS[d.etapa] + " de campanha"].filter(Boolean).join(" · "))}</p>${d.sub ? `<p class="muted small">${escX(d.sub)}</p>` : ""}</div></div>
    <div class="fiGrid">${linha("HP", p0.hp)}${linha("Energia", p0.en)}${linha("Sanidade", p0.sp)}${linha("Escudo", p0.esc)}${linha("CA", p0.ca)}${linha("CD", p0.cd)}${linha("Bloqueio", p0.bloq)}${linha("Iniciativa", (+p0.iniMod >= 0 ? "+" : "") + (p0.iniMod || 0))}${linha("Turnos × ações", (p0.turns || 1) + " × " + (p0.actions || 1))}${linha("Regeneração", +p0.regen ? p0.regen : "")}</div>
    <p class="lbl">Ataque básico</p><p>${escX([p0.basic || "—", p0.basicElem, { sp: "na sanidade", ambos: "HP e sanidade" }[p0.basicRec], +p0.basicTargets > 1 ? "até " + p0.basicTargets + " alvos" : ""].filter(Boolean).join(" · "))}</p>
    ${(d.skills || []).length ? `<p class="lbl">Habilidades</p><ul>${d.skills.map(skTxt).join("")}</ul>` : ""}
    ${[["Fraquezas", p0.fraq], ["Resistências", p0.res], ["Imunidades", p0.imm]].filter(([, v]) => v).map(([k, v]) => `<p><b>${k}:</b> ${escX(v)}</p>`).join("")}
    ${p0.passive ? `<p class="lbl">Passivas</p><p>${escX(p0.passive)}</p>` : ""}
    ${fases.length > 1 || p0.power ? `<p class="lbl">Fases</p><ul>${fases.map((f, i) => `<li><b>Fase ${i + 1}${f.phaseName ? " · " + escX(f.phaseName) : ""}</b> · ${escX(f.hp)} HP${f.power ? " · Poder: " + escX(f.powerName || f.power) + (f.strike ? " (" + escX(f.strike) + ")" : "") : ""}</li>`).join("")}</ul>` : ""}
    ${(d.mechs || []).length ? `<p class="lbl">Mecânicas</p><p>${escX(d.mechs.map((m) => (window.__mec37nome ? window.__mec37nome(m.k) : m.k)).join(", "))}</p>` : ""}</div>`;
  }
  function add(t, row) {
    if (!master()) return;
    if ((t.skills || []).some(s => !orbBoss.validCost(s.cost)) ||
        (t.phases?.length ? t.phases : [t]).some(p => p.power && !orbBoss.validCost(p.powerCost))) {
      edit(t);
      box.querySelector('[data-page="2"]').click();
      warn("Revise os custos de energia das habilidades e poderes. Digite 0 para usos gratuitos, salve e adicione o inimigo novamente.");
      return;
    }
    const count = Math.max(1, orb.n(row.querySelector("input").value, 30)),
      type = (k) =>
        t[k]
          .split(",")
          .map((x) => elemTipo(x.trim()))
          .filter(Boolean),
      stat = (v) => ({ m: v, v });
    for (let i = 0; i < count; i++) {
      const a = novoAliado({
        nome: t.nome + (count > 1 ? " " + String(i + 1).padStart(2, "0") : ""),
        lado: row.querySelector("select").value,
        sub: t.sub,
        tipo: t.cat,
        boss: t.boss,
        foto: t.photo || t.img || "",
        orbCreature: true,
        orbId: t.id,
        orbSkills: clone(t.skills),
        orbPassive: t.passive,
        orbMechs: clone(t.mechs || []),
        orbRegen: t.regen,
        orbImmune: type("imm"),
        res: type("res"),
        fraq: type("fraq"),
        hp: stat(t.hp),
        en: stat(t.en),
        sp: stat(t.sp),
        arma: { nome: "Ataque básico", d: t.basic, aprim: [] },
      });
      for (const k of ["ca", "cd", "esc", "bloq", "iniMod"]) a[k] = t[k];
      orbBoss.init(a, t);
      a.ini = rolar("1d20").t + t.iniMod;
      M.c.push(a);
    }
    log(count + " × " + t.nome + " em campo.");
    UI.modal = null;
    box.close();
    commit();
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-orb-open],[data-orb-actions]");
    if (!b) return;
    if (b.dataset.orbActions) {
      const a = C(b.dataset.orbActions);
      if (master() && a) mAgir(a);
      return;
    }
    side =
      master() &&
      document.querySelector("[data-act=lado].pri")?.dataset.v === "a"
        ? "a"
        : "i";
    open().catch(warn);
  });
  box.addEventListener("click", async (e) => {
    const op = e.target.dataset.do;
    if (!op) return;
    e.preventDefault();
    const row = e.target.closest("article"),
      t = items.find((x) => x.id === row?.dataset.id);
    try {
      switch (op) {
        case "close":
          box.close();
          break;
        case "new":
          edit();
          break;
        case "list":
          list();
          break;
        case "import":
          $("#orbFile").click();
          break;
        case "skill":
          skill({ kind: e.target.dataset.k || "Dano" });
          $("#skills article:last-child input").focus();
          break;
        case "addEf":
          row.querySelector(".efList").insertAdjacentHTML("beforeend", efRow());
          break;
        case "delEf":
          e.target.closest(".efRow").remove();
          break;
        case "pdfForja":
          await window.inimigoPDF(edit.rascunho());
          break;
        case "pdf":
          await window.inimigoPDF(t);
          break;
        case "delSkill":
          row.remove();
          break;
        case "edit":
          edit(t);
          break;
        case "add":
          add(t, row);
          break;
        case "copy":
          edit({ ...t, id: uid(), nome: t.nome + " (cópia)" });
          break;
        case "delete":
          if (
            confirm("Excluir " + t.nome + "? As cópias em combate não mudam.")
          )
            await save(t, true);
          break;
        case "export": {
          const link = document.createElement("a");
          link.href = URL.createObjectURL(
            new Blob([JSON.stringify(t, null, 2)], {
              type: "application/json",
            }),
          );
          link.download = "inimigo.json";
          link.click();
          setTimeout(() => URL.revokeObjectURL(link.href), 3000);
        }
      }
    } catch (err) {
      warn(err);
    }
  });
})();
