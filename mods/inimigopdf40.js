/* Perdedores · V40 · ficha do inimigo em PDF, no visual da Ficha V11 (paisagem, vinho com painéis laranja).
   window.inimigoPDF(t) monta e baixa o PDF de um inimigo da biblioteca (ou do rascunho do editor). */
(function () {
  "use strict";
  const W = window;
  const ETAPAS = { 1: "Começo", 2: "Meio", 3: "Fim" };
  const REC = { sp: "na sanidade", ambos: "no HP e na sanidade" };
  const KIND = { Dano: "Dano", Cura: "Cura", Escudo: "Escudo", Narrativa: "Efeito" };
  W.__mec37nome = (k) => { try { const c = (W.__mec37api || W.__mec37cat || {}).CAT || {}; return (c[k] && c[k].n) || k; } catch { return k; } };

  async function lib() {
    if (W.PDFLib) return W.PDFLib;
    if (typeof carregarPdfLib === "function") return carregarPdfLib();
    await new Promise((ok, no) => { const s = document.createElement("script"); s.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js"; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
    return W.PDFLib;
  }
  async function imagemJpeg(src) {
    if (!src) return null;
    if (/^data:image\/(jpeg|png)/.test(src)) return src;
    return new Promise((ok) => {
      const im = new Image();
      im.crossOrigin = "anonymous";
      im.onload = () => { try { const c = document.createElement("canvas"); const s = Math.min(1, 700 / Math.max(im.width, im.height)); c.width = im.width * s; c.height = im.height * s; c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); ok(c.toDataURL("image/jpeg", 0.9)); } catch { ok(null); } };
      im.onerror = () => ok(null);
      im.src = src;
    });
  }
  const nomeArq = (s) => String(s || "inimigo").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase() || "inimigo";

  async function montar(t) {
    const { PDFDocument, StandardFonts, rgb } = await lib();
    const doc = await PDFDocument.create();
    doc.setTitle("Ficha de inimigo · " + (t.nome || ""));
    const F = await doc.embedFont(StandardFonts.HelveticaBold), FI = await doc.embedFont(StandardFonts.HelveticaBoldOblique), FR = await doc.embedFont(StandardFonts.Helvetica);
    const cor = (h) => rgb(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255);
    const VINHO = cor("#2a0705"), VINHO2 = cor("#3d0b07"), LARANJA = cor("#f7941d"), OURO = cor("#ffb02e"), TINTA = cor("#3a0804"), CREME = cor("#ffe2a6");
    const okCh = new Map();
    const limpa = (s, f) => Array.from(String(s ?? "").replace(/[→⚔]/g, "-").replace(/[“”]/g, '"')).filter((ch) => { if (!okCh.has(f.name + ch)) { try { f.widthOfTextAtSize(ch, 10); okCh.set(f.name + ch, true); } catch { okCh.set(f.name + ch, false); } } return okCh.get(f.name + ch); }).join("");
    const W0 = 842, H0 = 595;
    const fases = t.phases && t.phases.length ? t.phases : [t];
    const p0 = { ...t, ...(fases[0] || {}) };
    let pg;
    function fundo() {
      pg = doc.addPage([W0, H0]);
      pg.drawRectangle({ x: 0, y: 0, width: W0, height: H0, color: VINHO });
      const cx = W0 / 2, cy = H0 / 2;
      for (let i = 0; i < 36; i += 2) {
        const a1 = (i / 36) * Math.PI * 2, a2 = ((i + 1) / 36) * Math.PI * 2, R = 900;
        pg.drawSvgPath(`M ${cx} ${H0 - cy} L ${cx + R * Math.cos(a1)} ${H0 - cy - R * Math.sin(a1)} L ${cx + R * Math.cos(a2)} ${H0 - cy - R * Math.sin(a2)} Z`, { x: 0, y: H0, color: VINHO2 });
      }
    }
    // painel chanfrado: (x,y) canto de cima à esquerda em coordenadas de tela
    function painel(x, y, w, h, opts = {}) {
      const c = opts.c ?? 10;
      const path = `M ${x + c} ${y} L ${x + w - c} ${y} L ${x + w} ${y + c} L ${x + w} ${y + h - c} L ${x + w - c} ${y + h} L ${x + c} ${y + h} L ${x} ${y + h - c} L ${x} ${y + c} Z`;
      pg.drawSvgPath(path, { x: 0, y: H0, color: opts.cor || LARANJA, borderColor: opts.borda || TINTA, borderWidth: opts.bw ?? 3 });
      if (opts.titulo) {
        const tw = FI.widthOfTextAtSize(limpa(opts.titulo, FI), opts.ts || 15);
        const tx = opts.centro ? x + (w - tw) / 2 : x + 12;
        pg.drawText(limpa(opts.titulo, FI), { x: tx, y: H0 - y - (opts.ts || 15) - 6, size: opts.ts || 15, font: FI, color: TINTA });
      }
    }
    const texto = (s, x, y, size, f = F, color = TINTA) => pg.drawText(limpa(s, f), { x, y: H0 - y - size, size, font: f, color });
    function quebra(s, f, size, w) {
      const out = [];
      for (const par of String(s ?? "").split(/\n/)) {
        let l = "";
        for (const p of limpa(par, f).split(/\s+/)) {
          const tst = l ? l + " " + p : p;
          if (f.widthOfTextAtSize(tst, size) > w && l) { out.push(l); l = p; } else l = tst;
        }
        out.push(l);
      }
      return out;
    }
    function caixaNum(x, y, w, h, rotulo, valor) {
      painel(x, y, w, h, { cor: TINTA, borda: OURO, bw: 1.5, c: 6 });
      const rl = limpa(rotulo, F), vl = limpa(String(valor ?? "—"), FI);
      texto(rl, x + (w - F.widthOfTextAtSize(rl, 7.5)) / 2, y + 5, 7.5, F, CREME);
      const vs = Math.min(20, h - 18);
      texto(vl, x + (w - FI.widthOfTextAtSize(vl, vs)) / 2, y + 15, vs, FI, OURO);
    }

    fundo();
    // cabeçalho
    const papel = t.papel || (t.boss ? "Chefe" : "Inimigo");
    painel(14, 12, 150, 86, { c: 16 });
    texto(limpa(papel.toUpperCase(), FI), 14 + (150 - FI.widthOfTextAtSize(limpa(papel.toUpperCase(), FI), 22)) / 2, 24, 22, FI);
    const et = ETAPAS[t.etapa] ? ETAPAS[t.etapa] + " de campanha" : t.level || "";
    texto(et, 14 + (150 - F.widthOfTextAtSize(limpa(et, F), 10)) / 2, 58, 10, F);
    const nfases = fases.length;
    texto(nfases > 1 ? nfases + " fases" : "Fase única", 14 + (150 - F.widthOfTextAtSize(nfases > 1 ? nfases + " fases" : "Fase única", 10)) / 2, 74, 10, F);
    painel(172, 12, 400, 50, { c: 12 });
    texto("NOME", 186, 18, 10, FI);
    let ns = 26; const nome = limpa((t.nome || "Sem nome").toUpperCase(), FI);
    while (FI.widthOfTextAtSize(nome, ns) > 370 && ns > 12) ns--;
    texto(nome, 186, 31, ns, FI);
    painel(580, 12, 120, 50, { c: 12 });
    texto("CATEGORIA", 592, 18, 10, FI);
    texto((t.cat || "—").slice(0, 22), 592, 36, 12, F);
    painel(708, 12, 120, 50, { c: 12 });
    texto("AMEAÇA", 720, 18, 10, FI);
    quebra(t.level || "—", F, 9, 100).slice(0, 2).forEach((l, i) => texto(l, 720, 33 + i * 11, 9, F));
    painel(172, 68, 656, 30, { c: 10, cor: OURO });
    quebra(t.sub || "", FR, 9, 630).slice(0, 2).forEach((l, i) => texto(l, 184, 74 + i * 11, 9, FR));

    // coluna esquerda: números
    painel(14, 108, 236, 150, { titulo: "RECURSOS" });
    caixaNum(26, 136, 103, 52, "HP", p0.hp); caixaNum(135, 136, 103, 52, "ENERGIA", p0.en);
    caixaNum(26, 194, 103, 52, "SANIDADE", p0.sp); caixaNum(135, 194, 103, 52, "ESCUDO", p0.esc);
    painel(14, 266, 236, 150, { titulo: "DEFESA E RITMO" });
    caixaNum(26, 294, 50, 44, "CA", p0.ca); caixaNum(81, 294, 50, 44, "CD", p0.cd); caixaNum(136, 294, 50, 44, "BLOQ", p0.bloq); caixaNum(191, 294, 47, 44, "INI", (+p0.iniMod >= 0 ? "+" : "") + (p0.iniMod || 0));
    caixaNum(26, 344, 103, 60, "TURNOS × AÇÕES", (p0.turns || 1) + " × " + (p0.actions || 1));
    caixaNum(135, 344, 103, 60, "REGENERAÇÃO", +p0.regen ? p0.regen + (p0.regenOn === "attack" ? "/ataque" : "/turno") : "—");
    const ATR = [["forc", "FOR"], ["dest", "DES"], ["constituicao", "CON"], ["int", "INT"], ["espirito", "ESP"], ["poder", "POD"]];
    const temAtr = ATR.some(([k]) => +p0[k] > 0);
    painel(14, 424, 236, 159, { titulo: temAtr ? "ATRIBUTOS" : "TIPOS DE DANO" });
    if (temAtr) {
      ATR.forEach(([k, r], i) => caixaNum(26 + (i % 3) * 72, 452 + Math.floor(i / 3) * 60, 66, 52, r, +p0[k] || 0));
    }
    // centro: retrato, ataque básico, afinidades
    painel(260, 108, 300, 250, { c: 18 });
    const img = await imagemJpeg(t.photo || t.img);
    if (img) {
      try {
        const bytes = Uint8Array.from(atob(img.split(",")[1]), (c) => c.charCodeAt(0));
        const e = /png/.test(img.slice(0, 30)) ? await doc.embedPng(bytes) : await doc.embedJpg(bytes);
        const s = Math.min(276 / e.width, 226 / e.height);
        const iw = e.width * s, ih = e.height * s;
        pg.drawImage(e, { x: 260 + (300 - iw) / 2, y: H0 - 108 - (250 + ih) / 2, width: iw, height: ih });
      } catch {}
    } else texto("SEM RETRATO", 360, 225, 14, FI);
    painel(260, 366, 300, 82, { titulo: "ATAQUE BÁSICO" });
    texto(p0.basic || "—", 274, 394, 20, FI);
    quebra([p0.basicElem, REC[p0.basicRec], +p0.basicTargets > 1 ? "até " + p0.basicTargets + " alvos" : "1 alvo"].filter(Boolean).join(" · "), F, 10, 272).slice(0, 2).forEach((l, i) => texto(l, 274, 420 + i * 12, 10, F));
    const afin = [["FRAQUEZAS", p0.fraq], ["RESISTÊNCIAS", p0.res], ["IMUNIDADES", p0.imm]];
    if (temAtr) {
      painel(260, 456, 300, 127, { titulo: "TIPOS DE DANO" });
      afin.forEach(([k, v], i) => { texto(k, 274, 484 + i * 30, 9, FI); texto(quebra(v || "—", F, 10, 270)[0] || "—", 274, 496 + i * 30, 10, F); });
    } else {
      afin.forEach(([k, v], i) => { texto(k, 26, 452 + i * 42, 9, FI); quebra(v || "—", F, 10, 210).slice(0, 2).forEach((l, j) => texto(l, 26, 464 + i * 42 + j * 12, 10, F)); });
      painel(260, 456, 300, 127, { titulo: "PASSIVAS" });
      quebra(p0.passive || "—", FR, 9.5, 274).slice(0, 8).forEach((l, i) => texto(l, 274, 482 + i * 11.5, 9.5, FR));
    }
    // direita: habilidades (continua na página 2 se precisar)
    const linhasSk = [];
    for (const s of t.skills || []) {
      linhasSk.push([FI, 11.5, (s.name || "Sem nome").toUpperCase() + "   " + (+s.cost ? s.cost + " EN" : "grátis")]);
      const det = [KIND[s.kind] || s.kind, s.kind !== "Narrativa" && s.value, s.kind === "Dano" && s.elem, s.kind === "Dano" && REC[s.rec], +s.alvos ? "até " + s.alvos + " alvo(s)" : "", +s.cd ? "recarga " + s.cd + " rodada(s)" : "", s.extra && "ganha turno extra"].filter(Boolean).join(" · ");
      quebra(det, F, 9.5, 230).forEach((l) => linhasSk.push([F, 9.5, l]));
      const efs = (s.efs || []).map((e) => e.nome + " por " + e.dur + " rodada(s)" + (+e.st ? " (" + e.st + "×)" : "")).join(", ");
      if (efs) quebra("Aplica " + efs, F, 9.5, 230).forEach((l) => linhasSk.push([F, 9.5, l]));
      if (s.desc) quebra(s.desc, FR, 9, 230).forEach((l) => linhasSk.push([FR, 9, l]));
      linhasSk.push(null);
    }
    let y = 136, i = 0;
    const ALT = 583;
    painel(570, 108, 258, ALT - 108, { titulo: "HABILIDADES" });
    if (!linhasSk.length) texto("Só o ataque básico.", 584, 140, 10, F);
    for (; i < linhasSk.length; i++) {
      const l = linhasSk[i];
      const h = l ? l[1] + 3 : 6;
      if (y + h > ALT - 10) break;
      if (l) texto(l[2], 584, y, l[1], l[0]);
      y += h;
    }
    // página 2: o que sobrou das habilidades, fases e poderes, mecânicas, passivas, descrição e anotações
    const blocos = [];
    if (i < linhasSk.length) blocos.push(["HABILIDADES (CONTINUAÇÃO)", linhasSk.slice(i)]);
    if (nfases > 1 || fases.some((f) => f.power)) {
      const l = [];
      fases.forEach((f, j) => {
        l.push([FI, 11, "FASE " + (j + 1) + (f.phaseName ? " · " + f.phaseName.toUpperCase() : "") + "   " + f.hp + " HP · CA " + f.ca + " · " + (f.turns || 1) + "×" + (f.actions || 1)]);
        if (f.basic) l.push([F, 9.5, "Ataque básico " + f.basic + (+f.basicTargets > 1 ? " em até " + f.basicTargets + " alvos" : "")]);
        if (f.power) {
          const tipo = { burst: "Golpe único", domain: "Domínio", form: "Transformação" }[f.power] || f.power;
          quebra("Poder: " + (f.powerName || tipo) + " (" + tipo + ", " + (+f.powerCost || 0) + " EN" + (f.power !== "burst" ? ", " + f.duration + (+f.duration === 1 ? " rodada" : " rodadas") : "") + ")" + [f.strike && " · dano " + f.strike, f.heal && " · cura " + f.heal, f.shield && " · escudo " + f.shield, f.power === "form" && " · CA +" + (f.armor || 0) + ", CD +" + (f.difficulty || 0) + ", bloqueio +" + (f.guard || 0)].filter(Boolean).join(""), F, 9.5, 380).forEach((x) => l.push([F, 9.5, x]));
          if (f.powerText) quebra(f.powerText, FR, 9, 380).forEach((x) => l.push([FR, 9, x]));
        }
        l.push(null);
      });
      blocos.push(["FASES E PODERES", l]);
    }
    if ((t.mechs || []).length) blocos.push(["MECÂNICAS", t.mechs.map((m) => [F, 10, "• " + W.__mec37nome(m.k) + (m.oculto ? " (oculta)" : "")])]);
    if (temAtr && p0.passive) blocos.push(["PASSIVAS", quebra(p0.passive, FR, 9.5, 380).map((x) => [FR, 9.5, x])]);
    if (t.notes) blocos.push(["ANOTAÇÕES DO MESTRE", quebra(t.notes, FR, 9.5, 380).map((x) => [FR, 9.5, x])]);
    if (blocos.length) {
      fundo();
      painel(14, 12, 814, 40, { c: 12 });
      texto((t.nome || "").toUpperCase() + " · CONTINUAÇÃO", 28, 22, 18, FI);
      let col = 0, cy = 62;
      const colX = [14, 426], colW = 402;
      for (const [titulo, linhas] of blocos) {
        const hNeed = 34 + linhas.reduce((a, l) => a + (l ? l[1] + 3 : 6), 0);
        let hh = Math.min(hNeed, 583 - cy);
        if (hh < 60 && col === 0) { col = 1; cy = 62; hh = Math.min(hNeed, 583 - cy); }
        painel(colX[col], cy, colW, hh, { titulo });
        let yy = cy + 30;
        for (const l of linhas) { const h = l ? l[1] + 3 : 6; if (yy + h > cy + hh - 6) break; if (l) texto(l[2], colX[col] + 12, yy, l[1], l[0]); yy += h; }
        cy += hh + 8;
        if (cy > 540) { col++; cy = 62; if (col > 1) break; }
      }
    }
    return doc.save();
  }
  W.inimigoPDF = async function (t) {
    if (!t) return;
    const bytes = await montar(t);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
    a.download = "inimigo-" + nomeArq(t.nome) + ".pdf";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    return bytes;
  };
  W.__inimigoPDFbytes = montar;
})();
