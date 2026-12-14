(() => {
  const db = window.PerdedoresSupabase,
    $ = (s) => box.querySelector(s),
    escX = orb.html;
  const box = document.createElement("dialog");
  box.className = "orb";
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
    def: ["Acerto", 0],
    esquiva: ["Esquiva", 0],
    bloq: ["Bloqueio", 0],
    percep: ["Percepção", 0],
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
          k === "hp"
            ? 1
            : ["iniMod", "def", "esquiva", "percep"].includes(k)
              ? -999
              : 0,
          Math.round(+t[k] || 0),
        ),
      );
    if (!x.nome.trim()) throw Error("Informe o nome da criatura.");
    for (const h of t.skills || [])
      if (h.name?.trim())
        x.skills.push({
          name: String(h.name),
          kind: kinds.includes(h.kind) ? h.kind : kinds[0],
          value: String(h.value || ""),
          desc: String(h.desc || ""),
          elem: String(h.elem || ""),
        });
    return x;
  }
  function show(title, content) {
    box.innerHTML = `<button style="float:right" data-do="close" aria-label="Fechar">✕</button><h2>${escX(title)}</h2><div role="status" id="orbMsg"></div>${content}`;
    if (!box.open) box.showModal();
    box.scrollTop = 0;
  }
  function warn(e) {
    $("#orbMsg").textContent = e.message || String(e);
  }
  function cache() {
    localStorage.setItem(key(), JSON.stringify(items));
  }
  async function open() {
    show("Criaturas", "Carregando…");
    await db.ready.catch(() => {});
    owner = db.user?.id;
    items = JSON.parse(localStorage.getItem(key()) || "[]");
    notice = owner ? "Salvas na conta" : "Modo local · salvas neste navegador";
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
          "Sem acesso à nuvem. Confira a migração de criaturas. Exibindo cópias locais.";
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
          "Operação não salva. Verifique a conexão e a migração de criaturas. " +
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
      "Minhas criaturas",
      `<p>${escX(notice)}</p><div class="lineX"><button data-do="new" class="gold">+ Criar criatura</button><button data-do="import">Importar JSON</button><input type="file" accept=".json" hidden id="orbFile"></div><input id="orbSearch" placeholder="Buscar por nome ou categoria" aria-label="Pesquisar criaturas"><div id="orbList"></div>`,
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
            `<article data-id="${escX(t.id)}">${t.photo ? `<img src="${escX(t.photo)}" width="68" alt="" style="float:right;border-radius:8px">` : ""}<h3>${escX(t.nome)}</h3>${escX(t.cat)} · ${escX(t.level)} · ${t.hp} HP · CA ${t.ca} · ${t.skills.length} habilidades<div class="lineX">${master() ? '<label>Quantidade <input type="number" value="1" min="1" max="30"></label><select aria-label="Equipe"><option value="i">Inimigo</option><option value="a">Aliado</option></select><button class="gold" data-do="add">Adicionar</button>' : ""}<button data-do="edit">Editar</button><button data-do="copy">Duplicar</button><button data-do="export">Exportar</button><button data-do="delete">Excluir</button></div></article>`,
        )
        .join("") || "<p>Nenhuma criatura encontrada.</p>";
    box.querySelectorAll("article select").forEach((s) => (s.value = side));
  }
  function skill(h = {}) {
    $("#skills").insertAdjacentHTML(
      "beforeend",
      `<article><div class="gridX"><label>Nome<input name="name" value="${escX(h.name)}"></label><label>Tipo<select name="kind">${kinds.map((k) => `<option ${h.kind === k ? "selected" : ""}>${k}</option>`).join("")}</select></label><label>Valor ou dados<input name="value" placeholder="2d6+3" value="${escX(h.value)}"></label><label>Elemento<input name="elem" value="${escX(h.elem)}"></label></div><label>O que acontece?<textarea name="desc">${escX(h.desc)}</textarea></label><button type="button" data-do="delSkill">Remover</button></article>`,
    );
  }
  function edit(t = {}) {
    let photo = t.photo || "";
    show(
      t.nome || "Nova criatura",
      `<form><div class="gridX">${Object.entries(textFields)
        .map(
          ([k, label]) =>
            `<label>${label}${["notes", "passive", "sub"].includes(k) ? `<textarea name="${k}">${escX(t[k])}</textarea>` : `<input name="${k}" ${k === "nome" ? "required" : ""} value="${escX(t[k])}" placeholder="${k === "basic" ? "2d6+3" : ""}">`}</label>`,
        )
        .join(
          "",
        )}</div><p>Separe tipos de dano com vírgulas. Use os nomes da mesa, como Fogo, Gelo ou Vento.</p><label><input type="checkbox" name="boss" ${t.boss ? "checked" : ""}> Chefe</label><label>Retrato<input type="file" id="orbPhoto" accept="image/png,image/webp,image/jpeg"></label><img id="orbPreview" width="72" ${photo ? 'src="' + escX(photo) + '"' : ""}>
 <h3>Combate</h3><div class="gridX">${Object.entries(fields)
   .map(
     ([k, [label, v]]) =>
       `<label>${label}<input type="number" name="${k}" value="${t[k] ?? v}"></label>`,
   )
   .join(
     "",
   )}</div><h3>Habilidades livres</h3><p>Narrativa registra o texto. Dano, cura e escudo aplicam o valor aos alvos escolhidos, sem custo ou teste automático.</p><div id="skills"></div><div class="lineX"><button type="button" data-do="skill">+ Habilidade</button><button class="gold" type="submit">Salvar</button><button type="button" data-do="list">Voltar</button></div></form>`,
    );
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
      const b = e.submitter;
      if (b) b.disabled = true;
      try {
        const data = Object.fromEntries(new FormData(e.target));
        data.photo = photo;
        data.skills = Array.from(box.querySelectorAll("#skills article"), (a) =>
          Object.fromEntries(
            Array.from(a.querySelectorAll("[name]"), (v) => [v.name, v.value]),
          ),
        );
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
      for (const k of [
        "ca",
        "cd",
        "esc",
        "def",
        "esquiva",
        "bloq",
        "iniMod",
        "percep",
      ])
        a[k] = t[k];
      if (t.basic)
        a.orbSkills.unshift({
          name: "Ataque básico",
          value: t.basic,
          kind: "Dano",
          desc: "",
        });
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
      `<p>${escX(a.orbPassive || "")}</p><div class="gridX">${
        a.orbCreature
          ? todos()
              .filter((x) => !morto(x))
              .map(
                (x) =>
                  `<label><input type="checkbox" value="${escX(x.id)}"> ${escX(x.nome)}</label>`,
              )
              .join("")
          : ""
      }</div>${hs.map((h, i) => `<article><button class="gold" data-go="${i}">${escX(h.name || h.nome)}</button> ${escX(h.kind || h.tipo)} ${escX(h.value)}<p>${escX(h.desc)}</p></article>`).join("") || "Sem habilidades cadastradas."}`,
    );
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
          const targets = Array.from(
            box.querySelectorAll("input:checked"),
            (el) => C(el.value),
          ).filter(Boolean);
          if (
            h.kind !== "Narrativa" &&
            (!targets.length ||
              !/^([1-9]\d?d[1-9]\d{0,2}|\d{1,6})([+-]\d{1,5})?$/i.test(h.value))
          )
            return warn("Selecione alvos e confira o valor, como 2d6+3.");
          const value =
            h.kind === "Narrativa" ? 0 : Math.max(0, rolar(h.value).t);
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
          link.download = "criatura.json";
          link.click();
          setTimeout(() => URL.revokeObjectURL(link.href), 3000);
        }
      }
    } catch (err) {
      warn(err);
    }
  });
})();
