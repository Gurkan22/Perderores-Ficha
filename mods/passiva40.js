/* V40 — Assistente de passiva mais limpo e convidativo.
   Não apaga nada: muda os nomes das etapas (Ideia, Ativação, Custo, Alvos, Efeito, Revisão),
   reescreve as explicações num tom de mesa e reorganiza o que já existe na tela:
   ativação e condições em abas, custo com ajustes avançados recolhidos e o efeito em cartões visuais. */
(function () {
  const W = window, D = document;
  const $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)];
  const NOMES = ["Ideia", "Ativação", "Custo", "Alvos", "Efeito", "Revisão"];
  const TEXTOS = [
    "Dê um nome e conte, numa frase, o que muda no seu personagem quando essa passiva entra em jogo. Ela funciona sozinha: <b>não gasta energia nem turno</b>. Os números ficam para depois.",
    "Quando a passiva acontece? Se fica <b>sempre ligada</b>, aceita só efeitos pequenos (até 1 UTL). Quanto mais rara a situação, mais forte ela pode ser.",
    "Quer mais força? <b>Pague por ela</b>: juntando acúmulos até um teto, gastando vida ou sanidade, ou esperando algumas rodadas entre um uso e outro. Sem custo também vale, ela só fica mais modesta.",
    "Quem recebe o efeito: <b>você, um aliado ou o grupo</b>. Efeito no grupo todo precisa de uma condição ou de uma duração.",
    "Escolha o que a passiva faz. Dá para <b>misturar peças</b>, e a barra de poder mostra quanto ainda cabe.",
    "Leia como ela vai aparecer na ficha: precisa dizer com clareza <b>quando liga</b> e <b>o que faz</b>. Se a barra estiver vermelha, volte e ajuste o efeito ou deixe a ativação mais rara.",
  ];
  const TILES = {
    ori: ["🧬", "Passiva de origem", "aprimorar a que você já tem"],
    fx: ["✨", "Efeito pronto", "buffs, debuffs e aprimoramentos da lista"],
    atr: ["📈", "Escalar", "cresce com um atributo"],
    rec: ["♻️", "Regenerar", "vida, energia ou sanidade"],
    dmg: ["💥", "Causar dano", "golpe extra, espinhos, explosão"],
    cur: ["💚", "Curar e proteger", "cura, escudo, limpar debuffs"],
    v23fx: ["🌀", "Especiais", "conversões, reações, marcas"],
    ext: ["⭐", "Extras", "crítico, vantagem, efeito próprio"],
  };
  const st = (W.__p40 = W.__p40 || { gat: null, cnd: null, cndOpen: null, adv: null });
  try {
    if (typeof PW !== "undefined") PW.forEach((p, i) => { if (NOMES[i]) { p[0] = NOMES[i]; p[1] = TEXTOS[i]; } });
  } catch (e) {}

  function cheio(bl) {
    if (bl.dataset.pwab === "ori") return !!$(".o41-c.on, .o41-e, .p40-tab.tem", bl);
    if ($(".sr, .chip.on, .pw-card.on", bl)) return true;
    if ($$('input[type="checkbox"]', bl).some((i) => i.checked)) return true;
    if ($$('input[type="number"]', bl).some((i) => +i.value > 0)) return true;
    if ($$('input:not([type]), input[type="text"]', bl).some((i) => i.id !== "buscaP" && i.value.trim())) return true;
    if ($$("select", bl).some((s) => s.id === "pRec" && s.value)) return true;
    return false;
  }
  function abas(lista, ativo, onPick, cls) {
    const bar = D.createElement("div");
    bar.className = "p40-tabs " + (cls || "");
    bar.setAttribute("role", "tablist");
    lista.forEach(([k, t, mark]) => {
      const b = D.createElement("button");
      b.type = "button";
      b.className = "p40-tab" + (k === ativo ? " on" : "") + (mark ? " tem" : "");
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", k === ativo);
      b.dataset.k = k;
      b.textContent = t;
      b.onclick = (e) => { e.preventDefault(); e.stopPropagation(); onPick(k); $$(".p40-tab", bar).forEach((x) => { x.classList.toggle("on", x.dataset.k === k); x.setAttribute("aria-selected", x.dataset.k === k); }); };
      bar.appendChild(b);
    });
    return bar;
  }

  function etapaAtivacao(ed) {
    const gg = $(".pw-gg", ed);
    if (gg) {
      const grupos = $$(":scope > .pw-g", gg).map((g, i) => ({ g, k: "g" + i, t: (($(".pw-gt", g) || {}).textContent || "Outros").trim(), on: !!$(".pw-card.on", g) }));
      if (grupos.length > 1) {
        let at = st.gat && grupos.some((x) => x.k === st.gat) ? st.gat : (grupos.find((x) => x.on) || grupos[0]).k;
        const mostrar = (k) => { st.gat = k; grupos.forEach((x) => x.g.classList.toggle("p40-off", x.k !== k)); };
        gg.before(abas(grupos.map((x) => [x.k, x.t, x.on]), at, mostrar, "p40-gat"));
        mostrar(at);
        gg.classList.add("p40-gg");
      }
    }
    const cnd = $(".pw-cnd", ed);
    if (cnd) {
      const tit = $(":scope > .pw-gt", cnd);
      const escolhidas = $$(".chip.on", cnd).filter((c) => c.dataset.pcnd).map((c) => c.textContent.trim());
      const det = D.createElement("details");
      det.className = "pw-blk p40-cnd";
      det.open = st.cndOpen === null ? escolhidas.length > 0 : st.cndOpen;
      det.innerHTML = `<summary><b>Condição extra</b> <small>${escolhidas.length ? escolhidas.map((x) => x).join(" · ") : "opcional · deixa a passiva mais forte"}</small></summary>`;
      det.addEventListener("toggle", () => { st.cndOpen = det.open; });
      det.addEventListener("pointerdown", (e) => { if (e.target.closest && e.target.closest("[data-pcnd]")) st.cndOpen = true; }, true);
      cnd.before(det);
      if (tit) tit.remove();
      const filhos = [...cnd.children];
      const base = filhos[0] && filhos[0].matches(".chips") ? filhos.shift() : null;
      const grupos = [];
      for (let i = 0; i < filhos.length; i++) if (filhos[i].matches(".pw-cg")) grupos.push({ t: filhos[i].textContent.trim(), titulo: filhos[i], chips: filhos[i + 1], k: "c" + grupos.length });
      const corpo = D.createElement("div");
      corpo.className = "p40-cnd-corpo";
      corpo.insertAdjacentHTML("beforeend", '<p class="p40-dica">Toque em até 3 para somar. Cada uma dá mais espaço para o efeito.</p>');
      if (base) corpo.appendChild(base);
      if (grupos.length) {
        let at = st.cnd && grupos.some((x) => x.k === st.cnd) ? st.cnd : (grupos.find((x) => x.chips && $(".chip.on", x.chips)) || grupos[0]).k;
        const mostrar = (k) => { st.cnd = k; grupos.forEach((x) => x.chips && x.chips.classList.toggle("p40-off", x.k !== k)); };
        corpo.appendChild(abas(grupos.map((x) => [x.k, x.t, !!(x.chips && $(".chip.on", x.chips))]), at, mostrar, "p40-sub"));
        grupos.forEach((x) => { x.titulo.remove(); x.chips && corpo.appendChild(x.chips); });
        mostrar(at);
      }
      det.appendChild(corpo);
      cnd.remove();
    }
  }

  function etapaCusto(ed) {
    const extras = $$(".pw-blk.v23-lim, .pw-blk.v23-ac", ed);
    if (!extras.length) return;
    const tem = extras.some(cheio);
    const det = D.createElement("details");
    det.className = "pw-blk p40-adv";
    det.open = st.adv === null ? tem : st.adv;
    det.innerHTML = `<summary><b>Ajustes finos</b> <small>${tem ? "em uso" : "limitadores e bônus por acúmulo · opcional"}</small></summary>`;
    det.addEventListener("toggle", () => { st.adv = det.open; });
    det.addEventListener("pointerdown", (e) => { if (e.target.closest && e.target.closest("summary") == null) st.adv = true; }, true);
    extras[0].before(det);
    extras.forEach((x) => det.appendChild(x));
  }

  function etapaEfeito(ed) {
    let blocos = $$("details.pw-blk[data-pwab]", ed);
    if (!blocos.length) return;
    // "Onde os bônus valem" não é um efeito: vira uma pergunta curta logo abaixo dos bônus
    const onde = blocos.find((b) => b.dataset.pwab === "onde");
    if (onde) blocos = blocos.filter((b) => b !== onde);
    const ks = blocos.map((b) => b.dataset.pwab);
    let ab0 = null; try { ab0 = typeof S !== "undefined" ? S.pwAb : null; } catch (e) {}
    const usaOri = (() => { try { return !!(W.__origemguia41api && W.__origemguia41api.usaOri(pasDe(S.edit))); } catch (e) { return false; } })();
    let at = ks.includes(ab0) ? ab0 : ks.includes("ori") && !usaOri ? ks.find((k) => k !== "ori") : ks[0];
    const grid = D.createElement("div");
    grid.className = "p40-tiles";
    grid.setAttribute("role", "tablist");
    const regra = D.createElement("p");
    regra.className = "p40-regra";
    regra.textContent = "Regras do livro: sem condição, só um atributo · regeneração começa em 10% do recurso · nada de porcentagem.";
    const mostrar = (k) => {
      at = k;
      try { S.pwAb = k; } catch (e) {}
      blocos.forEach((b) => { const on = b.dataset.pwab === k; b.classList.toggle("p40-off", !on); b.open = on; }); // só o visível fica aberto: o outro, aberto e escondido, roubava a vez no próximo desenho da tela
      $$(".p40-tile", grid).forEach((t) => { t.classList.toggle("on", t.dataset.k === k); t.setAttribute("aria-selected", t.dataset.k === k); });
    };
    blocos.forEach((b) => {
      const k = b.dataset.pwab, sm = $(":scope > summary", b);
      const [ic, t, s] = TILES[k] || ["•", (sm && sm.firstChild && sm.firstChild.textContent || k).trim(), ((sm && $("small", sm)) || {}).textContent || ""];
      const n = cheio(b);
      const bt = D.createElement("button");
      bt.type = "button";
      bt.className = "p40-tile" + (n ? " tem" : "");
      bt.dataset.k = k;
      bt.setAttribute("role", "tab");
      bt.innerHTML = `<i aria-hidden="true">${ic}</i><b>${t}</b><small>${s}</small>${n ? '<em aria-label="em uso">✓</em>' : ""}`;
      bt.onclick = (e) => { e.preventDefault(); e.stopPropagation(); mostrar(k); b.scrollIntoView({ block: "nearest", behavior: "smooth" }); };
      grid.appendChild(bt);
      b.classList.add("p40-blk");
    });
    blocos[0].before(grid);
    grid.after(regra);
    mostrar(at);
    if (onde) {
      const chips = $$("[data-ponde]", onde);
      const algum = chips.some((c) => c.classList.contains("on"));
      const bonus = blocos.some((b) => ["fx", "atr", "ext"].includes(b.dataset.pwab) && cheio(b));
      const box = D.createElement("div");
      box.className = "p40-onde";
      box.innerHTML = '<p><b>Esses bônus valem em quê?</b> <small>dano, cura e acerto que a passiva dá</small></p><div class="chips"></div>';
      const lin = $(".chips", box);
      const tudo = D.createElement("button");
      tudo.type = "button";
      tudo.className = "chip" + (algum ? "" : " on");
      tudo.textContent = "Em tudo";
      tudo.onclick = (e) => { e.preventDefault(); chips.filter((c) => c.classList.contains("on")).forEach((c) => c.click()); };
      lin.appendChild(tudo);
      const NOME = { arma: "Só ataques com arma", hab: "Só habilidades", suprema: "Só suprema", talento: "Só talentos" };
      chips.forEach((c) => { if (NOME[c.dataset.ponde]) c.textContent = NOME[c.dataset.ponde]; lin.appendChild(c); });
      box.hidden = !bonus && !algum;
      onde.replaceWith(box);
      const ref = ed.querySelector(":scope > .pasbar, :scope > #pasBar, .pasbar") ;
      if (ref && ref.parentElement === box.parentElement) ref.before(box);
    }
  }

  function arrumar() {
    const ed = $(".ed.pw:not([data-p40])");
    if (!ed) return;
    ed.dataset.p40 = "1";
    const bts = $$(".pw-prog > button", ed);
    const i = Math.max(0, bts.findIndex((b) => b.classList.contains("on")));
    ed.classList.add("p40", "p40-s" + i);
    bts.forEach((b, j) => { b.dataset.t = NOMES[j] || ""; b.title = NOMES[j] || ""; b.setAttribute("aria-label", "Etapa " + (j + 1) + ": " + (NOMES[j] || "")); });
    const h = $(".pw-t", ed);
    if (h) h.innerHTML = `<small>Etapa ${i + 1} de ${bts.length || 6}</small>${NOMES[i] || h.textContent.replace(/^\d+\.\s*/, "")}`;
    const ex = $(".pw-exr", ed);
    if (ex) { const sp = $("span", ex); if (sp) sp.textContent = "💡 Por exemplo"; }
    // leitura da mesa: aberta só na revisão; nas outras etapas fica recolhida (a barra de poder já guia)
    const pm = $(":scope > .pas-mesa", ed);
    if (pm && i > 0 && i < (bts.length || 6) - 1) {
      const d = D.createElement("details");
      d.className = "p40-mesa";
      d.open = !!st.mesa;
      d.innerHTML = "<summary>Como a mesa vai ler esta passiva</summary>";
      d.addEventListener("toggle", () => { st.mesa = d.open; });
      pm.before(d);
      d.appendChild(pm);
    }
    try {
      if (i === 1) etapaAtivacao(ed);
      if (i === 2) etapaCusto(ed);
      if (i === 4) etapaEfeito(ed);
    } catch (e) { console.warn("passiva40", e); }
  }
  new MutationObserver(arrumar).observe(D.documentElement, { childList: true, subtree: true });
  W.__passiva40 = arrumar;
})();
