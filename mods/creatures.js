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
      photo: /^data:image\/(jpeg|png|webp);base64,[a-z0-9+/=]{1,180000}$/i.test(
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
          cost: Number(h.cost || 0),
          kind: kinds.includes(h.kind) ? h.kind : kinds[0],
          value: String(h.value || ""),
          desc: String(h.desc || ""),
          elem: String(h.elem || ""),
        });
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
    list();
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
            `<article data-id="${escX(t.id)}">${t.photo ? `<img src="${escX(t.photo)}" width="68" alt="" style="float:right;border-radius:8px">` : ""}<h3>${escX(t.nome)}</h3>${escX(t.cat)} · ${escX(t.level)} · ${t.hp} HP · CA ${t.ca} · ${t.phases?.length || 1} fase(s) · ${t.turns || 1} × ${t.actions || 1} ações · ${t.skills.length} habilidades<div class="lineX">${master() ? '<label>Quantidade <input type="number" value="1" min="1" max="30"></label><select aria-label="Equipe"><option value="i">Inimigo</option><option value="a">Aliado</option></select><button class="gold" data-do="add">Adicionar</button>' : ""}<button data-do="edit">Editar</button><button data-do="copy">Duplicar</button><button data-do="export">Exportar</button><button data-do="delete">Excluir</button></div></article>`,
        )
        .join("") || "<p>Nenhum inimigo encontrado.</p>";
    box.querySelectorAll("article select").forEach((s) => (s.value = side));
  }
  function skill(h = {}) {
    $("#skills").insertAdjacentHTML(
      "beforeend",
      `<article><div class="skillCost"><label>Nome da habilidade<input name="name" value="${escX(h.name)}" placeholder="Ex. Canto da ruína"></label><label>Custo de energia<input type="number" name="cost" inputmode="numeric" min="0" max="999999" value="${escX(h.cost ?? 0)}"></label></div><label>O que acontece?<textarea name="desc" placeholder="Descreva livremente o efeito.">${escX(h.desc)}</textarea></label>
      <details ${h.kind && h.kind !== "Narrativa" ? "open" : ""}><summary>Aplicar valores na mesa · opcional</summary><div class="trio"><label>Efeito<select name="kind">${kinds.map((k) => `<option ${h.kind === k ? "selected" : ""}>${k}</option>`).join("")}</select></label><label>Valor ou dados<input name="value" placeholder="2d6+3" value="${escX(h.value)}"></label><label>Elemento opcional<input name="elem" value="${escX(h.elem)}"></label></div></details><button type="button" data-do="delSkill">Remover</button></article>`,
    );
  }
  function edit(t = {}) {
    const panel = orbBoss.panel();
    let photo = t.photo || "";
    const labels = ["Identidade", "Combate", "Habilidades"];
    const text = (k, placeholder = "") =>
      `<label>${textFields[k]}${["notes", "passive", "sub"].includes(k) ? `<textarea name="${k}" placeholder="${placeholder}">${escX(t[k])}</textarea>` : `<input name="${k}" ${k === "nome" ? "required" : ""} placeholder="${placeholder}" value="${escX(t[k])}">`}</label>`;
    const stats = (...keys) =>
      keys
        .map(
          (k) =>
            `<label>${fields[k][0]}<input name="${k}" type="number" ${k === "hp" ? 'required min="1"' : ""} value="${escX(t[k] ?? fields[k][1])}"></label>`,
        )
        .join("");
    const elements =
      "Cortante Perfurante Concussivo Fogo Gelo Vento Terra Elétrico Sombra Luz Plasmático Cósmico Químico Mental Espiritual Sagrado Amaldiçoado".split(
        " ",
      );
    const affinities = (k) =>
      `<details><summary>${textFields[k]} <span data-count="${k}"></span></summary><div class="chips">${elements
        .map(
          (el) =>
            `<button type="button" data-el="${k}" aria-pressed="${(t[k] || "")
              .split(",")
              .map((x) => x.trim())
              .includes(el)}">${el}</button>`,
        )
        .join(
          "",
        )}</div><input type="hidden" name="${k}" value="${escX(t[k])}"></details>`;
    show(
      t.nome || "Novo inimigo",
      `<form novalidate>
    <nav class="steps">${labels.map((v, i) => `<button type="button" data-page="${i}"><b>0${i + 1}</b> ${v}</button>`).join("")}</nav>
    <section data-step="0">
    <div class="profile"><label class="portrait"><img id="orbPreview" alt="" src="${photo ? escX(photo) : "/arte/homunculos.webp"}"><span>Escolher retrato</span><input type="file" id="orbPhoto" accept="image/png,image/webp,image/jpeg"></label>
    <div><h3>Quem é o inimigo?</h3>${text("nome", "Ex. Sentinela de Haima")}<div class="duo">${text("cat", "Ex. Autômato")}${text("level", "Ex. Alta")}</div>
    <div class="duo roles"><label><input type="radio" name="role" value="normal" ${!t.boss ? "checked" : ""}> Comum<small>Um ou vários na mesa</small></label><label><input type="radio" name="role" value="boss" ${t.boss ? "checked" : ""}> Chefe<small>Inimigo principal</small></label></div></div></div>
    ${text("sub", "O que os jogadores percebem ao encontrá-lo?")}</section>
    <section data-step="1">${panel.head}
    <h3>Recursos <small data-current-phase></small></h3><div class="stats">${stats("hp", "en", "sp", "esc")}</div>
    <h3>Atributos de combate</h3><div class="stats">${stats("ca", "cd", "iniMod", "bloq")}</div>
    <small>O bloqueio reduz o dano de ataques recebidos antes do escudo. Dano verdadeiro ignora o bloqueio.</small>
    ${panel.attributes}${panel.rhythm}
    <details class="styleBoss"><summary>Ataque básico e passivas</summary><div class="duo">${text("basic", "Ex. 2d6+3 ou uma descrição")}${text("passive", "Traços e regras especiais")}</div></details>
    <h3>Tipos de dano</h3>${["fraq", "res", "imm"].map(affinities).join("")}${panel.power}
    <p class="hintBoss">Ao zerar o HP, o inimigo entra na próxima fase com os recursos dela. A nova quantidade de turnos vale na próxima rodada.</p></section>
    <section data-step="2"><button type="button" data-page="1" class="phaseSummary"></button>
    <h3>Habilidades livres</h3><p>Disponíveis em todas as fases. Basta um nome e uma descrição. Use custo 0 para uma habilidade gratuita. Se faltar energia, a ação fica disponível para outra escolha.</p><div id="skills"></div><button type="button" data-do="skill">＋ Habilidade</button>
    ${text("notes", "Só para o mestre. Estratégia, segredos e mudanças de fase.")}</section>
    <footer><button type="button" data-back>Voltar</button><span id="enemyReview"></span><button type="submit" class="gold">Continuar →</button></footer></form>`,
    );
    let page = 0;
    const form = $("form");
    function review() {
      $("#enemyReview").textContent =
        (form.elements.nome.value || "Sem nome") +
        " · " +
        form.elements.hp.value +
        " HP · CA " +
        form.elements.ca.value;
      for (const k of ["fraq", "res", "imm"])
        box.querySelector('[data-count="' + k + '"]').textContent =
          form.elements[k].value;
    }
    const step = (i) => {
      if (i < 0) return list();
      if (i > 0 && !form.elements.nome.value.trim()) {
        step(0);
        form.elements.nome.focus();
        return warn("Informe o nome do inimigo.");
      }
      if (i > 1 && !form.elements.hp.checkValidity()) {
        step(1);
        return form.elements.hp.reportValidity();
      }
      warn("");
      page = i;
      for (const s of box.querySelectorAll("[data-step]"))
        s.hidden = +s.dataset.step !== page;
      for (const b of box.querySelectorAll("[data-page]"))
        b.setAttribute(
          "aria-current",
          +b.dataset.page === page ? "step" : "false",
        );
      $("[type=submit]").textContent =
        page === 2 ? "Salvar inimigo" : "Continuar →";
      $("[data-back]").textContent = page ? "← Voltar" : "Meus inimigos";
      review();
      box.scrollTop = 0;
    };
    form.oninput = review;
    form.onclick = (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.hasAttribute("data-page")) step(+b.dataset.page);
      if (b.hasAttribute("data-back")) step(page - 1);
      if (b.dataset.el) {
        const k = b.dataset.el;
        b.setAttribute(
          "aria-pressed",
          String(b.getAttribute("aria-pressed") !== "true"),
        );
        form.elements[k].value = Array.from(
          b.parentNode.querySelectorAll("[aria-pressed=true]"),
          (v) => v.textContent,
        ).join(", ");
        review();
      }
    };
    const readPhases = orbBoss.bind(form, t, review, warn);
    step(0);
    for (const h of t.skills || []) skill(h);
    $("#orbPhoto").onchange = async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      try {
        const im = await createImageBitmap(f),
          canvas = document.createElement("canvas"),
          w = Math.min(300 / im.width, 300 / im.height, 1);
        canvas.width = im.width * w;
        canvas.height = im.height * w;
        canvas
          .getContext("2d")
          .drawImage(im, 0, 0, canvas.width, canvas.height);
        photo = canvas.toDataURL("image/jpeg", 0.8);
        $("#orbPreview").src = photo;
        im.close();
      } catch {
        warn("Imagem inválida");
      }
    };
    $("form").onsubmit = async (e) => {
      e.preventDefault();
      if (page < 2) return step(page + 1);
      const b = e.submitter;
      if (b) b.disabled = true;
      try {
        const data = Object.fromEntries(new FormData(e.target));
        data.phases = readPhases();
        Object.assign(data, data.phases[0]);
        data.photo = photo;
        data.boss = data.role === "boss";
        data.skills = Array.from(box.querySelectorAll("#skills article"), (a) =>
          Object.fromEntries(
            Array.from(a.querySelectorAll("[name]"), (v) => [v.name, v.value]),
          ),
        );
        if (
          data.skills.some(
            (x) =>
              !Number.isInteger(+x.cost) || +x.cost < 0 || +x.cost > 999999,
          )
        )
          throw Error("O custo deve ser inteiro entre 0 e 999999.");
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
  function add(t, row) {
    if (!master()) return;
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
        foto: t.photo,
        orbCreature: true,
        orbSkills: clone(t.skills),
        orbPassive: t.passive,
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
  function actions(a) {
    if (!master() || !a) return;
    const hs = a.orbSkills || a.habs || [];
    show(
      a.nome,
      `${orbBoss.summary(a)}${a.orbPassive ? `<p>${escX(a.orbPassive)}</p>` : ""}${a.orbCreature ? "<h3>Alvos</h3>" : ""}<div class="gridX bossTargets">${
        a.orbCreature
          ? todos()
              .filter((x) => !morto(x))
              .map(
                (x) =>
                  `<label><input type="checkbox" value="${escX(x.id)}"> ${escX(x.nome)}</label>`,
              )
              .join("")
          : ""
      }</div>${orbBoss.special(a)}<h3>Ações</h3>${hs.map((h, i) => `<article><button class="gold" data-go="${i}">${escX(h.name || h.nome)}</button> ${a.orbCreature && !h.basic ? `<b class="enTag">${escX(h.cost || 0)} EN</b>` : ""} ${escX(h.kind || h.tipo)} ${escX(h.value)}<p>${escX(h.desc)}</p></article>`).join("") || "Sem habilidades cadastradas."}${orbBoss.phaseButton(a)}`,
    );
    const picked = () =>
      Array.from(box.querySelectorAll("input:checked"), (el) =>
        C(el.value),
      ).filter(Boolean);
    const finish = () => {
      UI.modal = null;
      box.close();
      commit();
    };
    const next = $("[data-phase-next]"),
      power = $("[data-boss-power]");
    if (next)
      next.onclick = () => {
        if (
          master() &&
          C(a.id) === a &&
          confirm("Avançar a fase e substituir os recursos atuais?") &&
          orbBoss.next(a)
        )
          finish();
      };
    if (power)
      power.onclick = () => {
        if (!master() || C(a.id) !== a)
          return warn("Reabra a ficha atualizada.");
        const error = orbBoss.cast(a, picked());
        if (error) return warn(error);
        finish();
      };
    if (orbBoss.reason(a)) warn(orbBoss.reason(a));
    box.querySelectorAll("[data-go]").forEach(
      (b) =>
        (b.onclick = () => {
          if (!master() || C(a.id) !== a) return;
          const i = +b.dataset.go,
            h = hs[i];
          if (!a.orbCreature) {
            box.close();
            mHab(a, i);
            return;
          }
          const targets = picked();
          if (orbBoss.reason(a)) return warn(orbBoss.reason(a));
          if (h.basic && h.kind === "Dano" && a.lado === "i") {
            if (targets.length !== 1 || targets[0].lado === a.lado)
              return warn(
                "Escolha um alvo da equipe adversária para o ataque básico.",
              );
            box.close();
            mAtaque(a, targets[0].id);
            return;
          }
          if (
            h.kind !== "Narrativa" &&
            (!targets.length ||
              !/^([1-9]\d?d[1-9]\d{0,2}|\d{1,6})([+-]\d{1,5})?$/i.test(h.value))
          )
            return warn("Selecione alvos e confira o valor, como 2d6+3.");
          if (orbBoss.energyError(a, h.cost))
            return warn(orbBoss.energyError(a, h.cost));
          const value =
            h.kind === "Narrativa" ? 0 : Math.max(0, rolar(h.value).t);
          if (!orbBoss.spend(a, h.kind === "Dano" || h.basic, h.cost)) return;
          log(a.nome + " usa " + h.name + " — " + h.desc);
          orb.source(a, () =>
            targets.forEach((t) => {
              if (h.kind === "Dano")
                aplicarDano(t, value, elemTipo(h.elem), "hp", false);
              if (h.kind === "Cura") aplicarCura(t, value, "hp");
              if (h.kind === "Escudo") {
                t.esc += fratura(t, value);
                log(t.nome + " recebe escudo.");
              }
            }),
          );
          UI.modal = null;
          box.close();
          commit();
        }),
    );
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-orb-open],[data-orb-actions]");
    if (!b) return;
    if (b.dataset.orbActions) return actions(C(b.dataset.orbActions));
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
          skill();
          $("#skills article:last-child input").focus();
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
