/* Perdedores V42 · criação: a passiva do personagem aprimora a passiva de origem.
   Efeito    aba "Aprimorar" no cartão "Passiva de origem": a passiva do livro aparece inteira e cada momento dela abre o que dá para somar ali
             "+ outra parte": segunda frase na mesma passiva, com ativação própria
   Ideia     três ideias novas por origem, montadas com um toque
   Revisão   o que a passiva soma em cima da origem
   Guarda em pas.ori.apr (peças), pas.ori.cg (carga) e pas.p2. As frases saem de aprimoracat42.js, que é o que a mesa lê. */
(function () {
  "use strict";
  const W = window, D = document;
  if (W.APR42g || !W.APR42 || !W.ORI41) return;
  const K = W.APR42, O = W.ORI41, API = () => W.__origemguia41api;
  const h = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const n0 = (x) => { const n = Number(x); return Number.isFinite(n) ? n : 0; };
  const maius = (s) => String(s || "").charAt(0).toUpperCase() + String(s || "").slice(1), minus = (s) => String(s || "").charAt(0).toLowerCase() + String(s || "").slice(1);
  const st = (W.__a42 = W.__a42 || { pt: {}, dono: null, pai: null });
  const raiz = (r) => (r && r.pai) || r;
  const ori = (r) => API().ori(r), oris = () => API().oris(); // cada parte da passiva tem as próprias peças; a carga é da passiva inteira
  const fragDe = (id) => { const o = oris().find((x) => x.id === id); return o ? o.frag : 0; };

  /* ==================== peças da passiva ==================== */
  const vazia = (f) => /^ot_/.test(f.k) && !f.g;
  const pecas = (r) => ori(r).apr.filter((f) => f && K.partes(f.k) && !vazia(f));
  // vale o tempo todo (fonte, dobro e bônus em outro lugar) com "Sempre ativa" ou com um gatilho da própria origem.
  // Com outra ativação, fonte e bônus valem uma vez; o dobro precisa contar, então continua pedindo que ela fique ligada.
  const direta = (f) => /^o[fd]_/.test(f.k) || !!K.B[f.g];
  const solto = (r, k) => API().permanente(r, k);
  const cabeSo = (so, frag) => !so || (so === "f") === !!frag;
  function serve(f) { // a peça existe para este personagem?
    const p = K.partes(f.k), o = p && oris().find((x) => x.id === p.id);
    if (!o || !cabeSo((O.OP[f.k] || {}).so, o.frag)) return false;
    const g = K.recG(f.g), b = g && oris().find((x) => x.id === g.id);
    return !g || (!!b && cabeSo(K.recSo(g.id, g.rk), b.frag));
  }
  const tx = (f, solta) => V23.fxTxt(f.k, 0, solta ? Object.assign({ solta: 1 }, f) : f);
  const frases = (r) => pecas(r).map((f) => (/^od_/.test(f.k) || API().permanente(r, f.k) ? tx(f) : "na próxima vez " + tx(f, 1)));
  const carga = (r) => { const c = ori(raiz(r)).cg; return c && K.partes(c.k) ? c : null; };
  const cargaTx = (r) => { const c = carga(r); return c ? K.cargaTx(K.partes(c.k).id, c) : ""; };
  const usa = (r, id) => pecas(r).some((f) => !id || O.idDe(f.k) === id) || !!(carga(r) && (!id || O.idDe(carga(r).k) === id));
  const custo = (f) => V23.custoFx([Object.assign({ v: 0 }, f)]);
  // o momento da origem em que as peças agem abre espaço. Efeito que já fica ligado o tempo todo não ganha nada com isso
  function espaco(r, res) {
    const o = ori(r), L = pecas(r), P = L.map(K.peso).filter((x) => x != null);
    if (r.gat !== "sempre" || !P.length) return 0;
    const da = L.reduce((s, f) => s + custo(f), 0) + Object.keys(o.mel).concat(Object.keys(o.gan)).reduce((s, k) => s + V23.custoFx([{ k, v: n0(o.mel[k] || o.gan[k]) }]), 0) + o.esc.reduce((s, e) => s + V23.custoFx([e]), 0);
    return n0(res.poder) - da >= 1 ? 0 : Math.min(...P);
  }
  function erros(r, res) {
    const L = pecas(r), E = [], d = L.find((f) => /^od_/.test(f.k) && !solto(r, f.k));
    // bônus ligado o tempo todo não ganha espaço por causa do gatilho da origem
    const sp = r.gat !== "sempre" ? L.filter((f) => direta(f) && solto(r, f.k)) : [];
    if (res && sp.length) {
      const teto = 2 + n0(res.nivelPas) + Math.min(...L.map(K.peso).filter((x) => x != null), 9);
      if (teto < res.limite) { res.limite = teto; res.A.push(["", "“" + maius(tx(sp[0])) + "” vale o tempo todo, então a ativação não abre espaço."]); }
    }
    if (d) E.push(["14", "“" + maius(tx(d)) + "” vale o tempo todo: deixe a ativação em “Sempre ativa” e sem custo para juntar ou pagar."]);
    const g = L.map((f) => K.recG(f.g)).find((x) => x && !oris().some((o) => o.id === x.id));
    if (g) E.push(["", "Esta passiva mexe com " + g.ga.nm + ", e o personagem não tem a origem " + O.C[g.id].n + "."]);
    return E;
  }

  /* ==================== tela: aba Aprimorar ==================== */
  const chip = (at, on, t, x, off) => `<button type="button" class="chip ${on ? "on" : ""}" data-a42="${h(at)}" aria-pressed="${!!on}" ${off ? "disabled" : ""}>${h(t)}${x ? ` <small>${h(x)}</small>` : ""}</button>`;
  const bloco2 = (t, c, dica) => `<div class="a42-b"><p class="a42-t">${t}${dica ? ` <small>${dica}</small>` : ""}</p>${c}</div>`;
  const pw = (n) => (n ? `<em class="o41-esp">usa ${n} de poder</em>` : "");
  const st2 = (at, v, menos, mais) => `<span class="o41-st"><button type="button" data-a42="${at}|-" ${menos ? "" : "disabled"} aria-label="diminuir">−</button><b>${h(v)}</b><button type="button" data-a42="${at}|+" ${mais ? "" : "disabled"} aria-label="aumentar">+</button></span>`;
  // os valores que o − e o + percorrem
  function degraus(f) {
    const p = K.partes(f.k), r = K.recG(f.g);
    if (p.t === "of") { const g = K.ganhoDe(p.id, p.pt), L = []; for (let v = g.v; v <= (g.mx || g.v); v += g.v) L.push(v); return L; }
    if (r) { const L = []; for (let v = r.ga.v; v <= (r.ga.mx || r.ga.v); v += r.ga.v) L.push(v); return L; }
    if (K.B[f.g]) { const d = O.DEGRAU[K.B[f.g][3]]; return /^(ac|esq)$/.test(f.g) ? d : d.concat([1, 2, 3].map((i) => d[2] + i * d[0])); }
    if (/buff$/.test(f.g)) return Array.from({ length: K.nvMax(f.e) }, (_, i) => i + 1);
    if (f.g === "tira") return [1, 2, 3];
    return Array.from({ length: 8 }, (_, i) => K.quanto(f.g, i + 1));
  }
  const muda = (f, d) => { const L = degraus(f), n = n0(f.n), v = d === "+" ? L.find((x) => x > n) : [...L].reverse().find((x) => x < n); if (v != null) f.n = v; };
  const UND = { cura: " de HP", esc: " de escudo", en: " de energia", sp: " de sanidade", dano: " de dano", mental: " de dano", golpe: " de dano", arma: " de dano", hab: " de dano" };
  const valor = (f) => (/buff$/.test(f.g) ? "nível " + K.NV[f.n] : (f.g === "red" ? "−" : /^(golpe|arma|hab|apoio|ac|esq)$/.test(f.g) ? "+" : "") + f.n + (UND[f.g] || ""));
  const passo = (i, f) => { const L = degraus(f); return L.length < 2 ? "" : st2("n|" + i, valor(f), f.n > L[0], f.n < L[L.length - 1]); };
  const EFD = () => { try { return EF; } catch (e) { return []; } };
  const explica = (f) => { const nm = f.e + " " + K.NV[f.n], e = EFD().find((x) => x[1] === nm); return e ? e[4] : ""; };
  const nomeG = (g) => (K.G[g] ? K.G[g][3] : K.B[g] ? K.B[g][2] : (K.recG(g) || { ga: {} }).ga.nm);

  // uma peça escolhida: tamanho, em quem e qual efeito
  function linha(r, f, i) {
    const p = K.partes(f.k), al = K.G[f.g] ? K.alvos(p.id, p.pt, f.g, fragDe(p.id)) : [], bf = /buff$/.test(f.g);
    const quem = al.length > 1 ? al.map((q) => chip("q|" + i + "|" + q, f.q === q, maius(K.quemTx(f.g, q, 0).replace(/^em cada aliado$/, "no grupo todo").replace(/^em cada inimigo$/, "em todos os inimigos")))).join("") : "";
    const qual = bf ? `<div class="chips a42-ef">${K.nomes(p.id, p.pt, f.g).map((e) => chip("e|" + i + "|" + e, f.e === e, e)).join("")}</div>` : "", ex = bf && explica(f);
    return `<div class="a42-p"><div class="a42-h"><b>${h(maius(nomeG(f.g)))}</b>${pw(custo(f))}<button type="button" class="a42-x" data-a42="x|${i}" aria-label="tirar">×</button></div>${qual}<div class="chips">${passo(i, f)}${quem}</div>${ex ? `<p class="a42-ex">${h(ex)}.</p>` : ""}</div>`;
  }
  function painel(r, o, pt) {
    const id = o.id, p = K.ponto(id, pt), A = ori(r).apr, key = "ot_" + id + "_" + pt, ok = solto(r, key), minhas = A.map((f, i) => [f, i]).filter(([f]) => f.k === key && f.g), out = [];
    const trava = ok ? "" : "com esta ativação, vale uma vez", travaD = ok ? "" : "só com a ativação “Sempre ativa”";
    if (p.s) { // também faz
      const L = minhas.filter(([f]) => !K.B[f.g]), tem = (g) => L.some(([f]) => f.g === g);
      const rec = oris().filter((x) => x.id !== id).flatMap((x) => K.RECS.filter(([i, rk]) => i === x.id && cabeSo(K.recSo(i, rk), x.frag) && !(O.resDe(i, rk) || {}).c1 && !K.ganhoDe(i, rk).c1).map(([i, rk]) => "r:" + i + "_" + rk));
      const cs = K.faz(id, pt, o.frag).map((g) => chip("g|" + key + "|" + g, tem(g), nomeG(g))).join("") + rec.map((g) => chip("g|" + key + "|" + g, tem(g), maius(nomeG(g)), "da outra origem")).join("");
      out.push(bloco2("Também faz", `<div class="chips">${cs}</div>${L.map(([f, i]) => linha(r, f, i)).join("")}`, K.rodada1(id, pt) ? "uma vez por rodada" : ""));
    }
    if (p.cg) out.push(blocoCarga(r, o));
    [].concat(p.fo || []).filter((rk) => cabeSo(K.recSo(id, rk), o.frag)).forEach((rk) => { // também vem de
      const k = "of_" + id + "_" + rk, L = A.map((f, i) => [f, i]).filter(([f]) => f.k === k), nm = K.ganhoDe(id, rk).nm, no = p.semEv || [];
      const cs = Object.keys(K.FEV).filter((ev) => !no.includes(ev)).map((ev) => chip("f|" + k + "|" + ev, L.some(([f]) => f.ev === ev), K.FEV[ev][1])).join("");
      out.push(bloco2("De onde mais vem", `<div class="chips">${cs}</div>${L.map(([f, i]) => `<div class="a42-p um"><div class="a42-h"><span>${h(maius(tx(f)))}</span><button type="button" class="a42-x" data-a42="x|${i}" aria-label="tirar">×</button></div><div class="a42-h">${passo(i, f)}${pw(custo(f))}</div></div>`).join("")}`, h(maius(nm)) + (trava ? " · " + trava : "")));
    });
    const d = K.temDob(id, pt, o.frag), cls = d && d.cls ? temCls(d, o.frag) : true;
    if (d && cls) { // em dobro
      const k = "od_" + id + "_" + pt, at = A.find((f) => f.k === k), un = d.junta;
      out.push(bloco2("Em dobro", `<div class="chips">${K.opsDob(id, pt, o.frag).map(([n]) => chip("d|" + k + "|" + n, !!at && at.n === n, un ? "Com " + n + " ou mais" : "A cada " + n, "", !ok && !(at && at.n === n))).join("")}</div>${at ? `<div class="a42-p um"><p>${h(maius(tx(at)))}</p>${pw(custo(at))}</div>` : ""}`, travaD));
    }
    if (p.bon) { // também vale em
      const L = minhas.filter(([f]) => K.B[f.g]);
      out.push(bloco2("Também vale em", `<div class="chips">${p.bon.map((g) => chip("g|" + key + "|" + g, L.some(([f]) => f.g === g), nomeG(g))).join("")}</div>${L.map(([f, i]) => linha(r, f, i)).join("")}`, trava));
    }
    const mel = (o.frag && p.melF) || p.mel || [], ct = mel.length ? API().cartoesMelhorar(r, o, mel) : "";
    if (ct) out.push(bloco2("Mais forte", `<div class="o41-l">${ct}</div>`));
    return `<div class="a42-op"><h5>${h(p.t)}</h5>${out.join("")}</div>`;
  }
  const temCls = (d, frag) => { let c = ""; try { c = semAc(String(val("Classe") || "")).toLowerCase(); } catch (e) {} const k = Object.keys(d.cls).find((x) => c.includes(x)); return !k || !!d.cls[k][frag ? 1 : 0]; };
  function blocoCarga(r, o) {
    const g = K.X[o.id].cg, c = carga(r), k = "ok_" + o.id + "_" + g.rk, on = !!c && c.k === k;
    const ex = on ? `Com ${c.n} guardadas, a próxima sai x2${c.x > 1 ? ". Com " + c.n * 2 + ", x4" : ""}${c.x > 2 ? ". Com " + c.n * c.x + ", x" + Math.pow(2, c.x) : ""}. Usou a forte, a conta recomeça.` : `Quanto mais ${g.nm} guardadas, mais forte a próxima.`;
    return bloco2("Guardar para dobrar", `<div class="o41-c a42-cg ${on ? "on" : ""}"><button type="button" class="o41-t" data-a42="cg|${k}" aria-pressed="${on}"><strong>Carga que dobra</strong><span>${h(ex)}</span></button><div class="o41-p">${on ? `<div class="o41-eg"><div><small>A cada</small>${st2("cgn", c.n, c.n > 3, c.n < 6)}</div><div><small>Dobra até</small>${st2("cgx", c.x + (c.x > 1 ? " vezes" : " vez"), c.x > 1, c.x < 4)}</div></div>` : "<i></i>"}${pw(custo(on ? c : { k, n: g.n, x: g.x }))}</div>${on && c.x > 2 ? '<p class="a42-selo">Da terceira dobra em diante, o mestre libera na mesa.</p>' : ""}</div>`);
  }
  const semLugar = (o) => { // melhorias que não são de um momento só
    const usadas = new Set(Object.values(K.X[o.id].pt).flatMap((p) => (p.mel || []).concat(p.melF || [])));
    return O.C[o.id].m.map((m) => m[0]).filter((k) => !usadas.has(k));
  };
  const temAlgo = (r, o, pt) => { const p = K.ponto(o.id, pt), O1 = ori(r), rx = new RegExp("^o[td]_" + o.id + "_" + pt + "$"); return O1.apr.some((f) => rx.test(f.k) || [].concat(p.fo || []).some((rk) => f.k === "of_" + o.id + "_" + rk)) || ((o.frag && p.melF) || p.mel || []).some((m) => "om_" + o.id + "_" + m in O1.mel) || (p.cg && !!carga(r)); };
  const aberto = (r, o) => { const L = Object.keys(K.X[o.id].pt).filter((k) => K.vale(o.id, k, o.frag)); return L.includes(st.pt[o.id]) ? st.pt[o.id] : L.find((k) => temAlgo(r, o, k)) || L[0]; };
  function bloco(r, o, uso) {
    const id = o.id, pt = aberto(r, o), FR = K.pedacos(id, o.frag), naFrase = new Set(FR.map((x) => x[1]).filter(Boolean));
    const bt = (k, t, cls) => `<span role="button" tabindex="0" class="${cls} ${k === pt ? "on" : ""} ${temAlgo(r, o, k) ? "tem" : ""}" data-a42="pt|${id}|${k}" aria-expanded="${k === pt}">${h(t)}</span>`;
    const fr = FR.map(([t, k]) => (k && K.vale(id, k, o.frag) ? bt(k, t, "a42-m") : h(t))).join("");
    const outros = Object.keys(K.X[id].pt).filter((k) => !naFrase.has(k) && K.vale(id, k, o.frag)), sl = semLugar(o), ct = sl.length ? API().cartoesMelhorar(r, o, sl) : "";
    const fala = W.APR42f && oris()[0].id === id ? W.APR42f.tela() : "";
    return `<div class="a42"><p class="p40-dica">Tudo isso continua acontecendo. Toque no momento em que a sua passiva entra.</p><p class="a42-fr">${fr}</p>${outros.length ? `<div class="chips a42-ou">${outros.map((k) => bt(k, K.ponto(id, k).t, "chip")).join("")}</div>` : ""}${painel(r, o, pt)}${ct ? bloco2("Outras melhorias", `<div class="o41-l">${ct}</div>`) : ""}${uso || ""}${pecas(r).some((f) => !direta(f) && !API().permanente(r, f.k)) && !uso ? `<p class="o41-n">Com a ativação “${h((GATILHOS.find((g) => g[0] === r.gat) || [0, ""])[1])}”, a soma fica pronta e vale para a próxima vez que a origem agir.</p>` : ""}${soma(r)}${fala}</div>`;
  }
  // tudo o que a passiva já soma, com um botão para tirar cada coisa
  function soma(r) {
    const o = ori(r), it = o.apr.map((f, i) => [f, i]).filter(([f]) => !vazia(f) && K.partes(f.k)).map(([f, i]) => ["x|" + i, tx(f), f.k]).concat(Object.keys(o.mel).map((k) => ["xm|" + k, V23.fxTxt(k, o.mel[k]), k])), c = carga(r);
    if (c) it.push(["cg|" + c.k, cargaTx(r).replace(/^Carga: |\.$/g, ""), c.k]);
    return it.length ? `<div class="a42-s"><p class="a42-t">O que a sua passiva soma</p><ul>${it.map(([at, t, k]) => `<li><span role="button" tabindex="0" data-a42="ver|${h(k)}">${h(maius(t))}</span><button type="button" class="a42-x" data-a42="${h(at)}" aria-label="tirar">×</button></li>`).join("")}</ul>${it.length > 1 ? '<button type="button" class="lnk" data-a42="zera">Tirar tudo</button>' : ""}</div>` : "";
  }

  /* ==================== ideias ==================== */
  const novas = () => oris().flatMap((o) => (K.X[o.id] ? K.X[o.id].id : []).map((x, i) => ({ o, x, i, p: K.pecasIdeia(o.id, (o.frag && x[4]) || x[3], o.frag) })).filter((y) => y.p && semProblema(y)));
  const semProblema = ({ o, p }) => p.apr.every((f) => { const d = /^od_/.test(f.k) && K.temDob(o.id, K.partes(f.k).pt, o.frag); return !d || !d.cls || temCls(d, o.frag); });
  const ideias = () => { const L = novas(), n = oris().length; return L.map(({ o, x, i }) => `<button type="button" class="pm-card" data-a42="ideia|${o.id}|${i}"><b>${h(x[0])}</b><small>${h((o.frag && x[5]) || x[1])}</small>${n > 1 ? `<i class="o41-tag">${h(O.C[o.id].n)}</i>` : ""}</button>`).join(""); };

  /* ==================== instalação ==================== */
  function instalar() {
    if (W.orbMesa || !W.__origemguia41 || !API() || typeof textoPassiva !== "function") return !!W.orbMesa;
    const nv0 = novaPas;
    novaPas = function () { return Object.assign(nv0.apply(this, arguments), { p2: null }); };
    const com = (a, r, fn) => { const b = a.pas; a.pas = r; try { return fn(); } finally { a.pas = b; } };
    const CAB = /^PASSIVA(?: \(nível \d\))?\.\s*/, oco = (t) => !t || /^[^:]*:\s*\.(\s|$)/.test(t); // "Ao usar uma habilidade: ." = nada escolhido ainda
    const partes2 = (a) => { const r = pasDe(a), p1 = raiz(r); return [p1, r.pai ? r : p1.p2 || null]; };

    const tx0 = textoPassiva;
    let AVAL = 0;
    textoPassiva = function (a) {
      const [p1, p2] = partes2(a), cg = carga(p1), arg = arguments;
      if (!cg && !p2) return tx0.apply(this, arg);
      let t = String(com(a, p1, () => tx0.apply(this, arg)) || "");
      const cab = (t.match(CAB) || ["PASSIVA. "])[0].trim();
      t = t.replace(CAB, "").trim();
      if (oco(t) && !p1.regra21) t = "";
      if (cg) t += (t ? " " : "") + cargaTx(p1);
      if (p2) { const u = String(com(a, p2, () => tx0.apply(this, arg)) || "").replace(CAB, "").trim(); if (!oco(u)) t += (t ? " E também: " : "") + u; }
      if (t && cg && !AVAL) { p1.txt = cab + " " + t; let n = ""; AVAL++; try { n = avaliarPassiva(a).nivel; } catch (e) {} finally { AVAL--; } if (cg.x > 2 || /^(forte|acima)$/.test(n)) t = /E também: /.test(t) ? t.replace(" E também: ", " Aprovação do mestre. E também: ") : t + " Aprovação do mestre."; }
      const out = t ? cab + " " + t : "";
      [p1, p2].forEach((r) => { if (r) { r.v = 2; r.txt = out; } });
      return out;
    };

    const nivelDe = (b, E, e) => (e ? "proibida" : b < 1 ? "vazia" : b <= E - 1 ? "fraca" : b <= E ? "equilibrada" : b <= E + 1 ? "forte" : "acima");
    const PIOR = ["vazia", "fraca", "equilibrada", "forte", "acima", "proibida"];
    const av0 = avaliarPassiva;
    avaliarPassiva = function (a) {
      let p1, p2;
      const arg = arguments;
      try { [p1, p2] = partes2(a); } catch (e) { return av0.apply(this, arg); }
      const cg = carga(p1);
      if (!cg && !p2) return av0.apply(this, arg);
      const res = com(a, p1, () => av0.apply(this, arg));
      try {
        if (cg) { res.poder += custo(cg); res.limite += 1; res.cond += 1; } // guardar é o preço da carga
        if (res.poder > 0) res.A = res.A.filter(([, t]) => !/ainda não faz nada/.test(t));
        res.nivel = nivelDe(res.poder, res.limite, res.E.length);
        if (p2) {
          const r2 = com(a, p2, () => av0.apply(this, arg)), cheia = r2.poder > 0, d = r2.nivel;
          res.poder += r2.poder; res.limite = Math.max(res.limite, cheia ? r2.limite : 0); res.cond = Math.max(res.cond, cheia ? r2.cond : 0);
          r2.E.forEach((e) => res.E.some((x) => x[1] === e[1]) || res.E.push(e));
          cheia && r2.A.forEach((e) => res.A.some((x) => x[1] === e[1]) || res.A.push(e));
          if (res.poder > 0) res.A = res.A.filter(([, t]) => !/ainda não faz nada/.test(t));
          const tot = nivelDe(res.poder, res.limite, res.E.length), ruim = (x) => (/^(forte|acima|proibida)$/.test(x) ? PIOR.indexOf(x) : 0);
          res.nivel = PIOR[Math.max(PIOR.indexOf(tot), ruim(d), ruim(res.nivel))];
          cheia || res.A.push(["", "A segunda parte ainda está vazia."]);
        }
      } catch (e) { console.warn("aprimora42 balanço", e); }
      return res;
    };
    if (typeof barraPassiva === "function") {
      const bp0 = barraPassiva;
      barraPassiva = function (a) { const t = bp0.apply(this, arguments); try { const p1 = partes2(a)[0], cg = carga(p1); if ((usa(p1) && /n-(forte|acima)/.test(t)) || (cg && cg.x > 2)) return t.replace(/<\/div>\s*$/, '<p class="a42-selo">Peça ao mestre. Dá para salvar e jogar assim mesmo.</p></div>'); } catch (e) {} return t; };
    }

    const tl0 = telaPassiva;
    telaPassiva = function (a) {
      try { // quem trocou a passiva inteira enquanto a parte 2 estava aberta não perde a parte 1
        if (st.dono === a && st.pai && a.pas && !a.pas.pai && a.pas !== st.pai) a.pas.pai = st.pai;
        if (a.pas && a.pas.pai) { st.dono = a; st.pai = a.pas.pai; } else st.dono = st.pai = null;
      } catch (e) {}
      let t = tl0.apply(this, arguments);
      try {
        const r = pasDe(a), dois = !!r.pai, p1 = raiz(r), wz = Math.max(0, Math.min(PW.length - 1, r.wz || 0)), todo = !!r.wzOff;
        if (dois) t = t.replace(/<details class="pas-modelos lab21"[\s\S]*?<\/details>(?=\s*(?:<|$))/, "").replace(/<details class="v23-lab">[\s\S]*?<\/details>/, "");
        if (dois || p1.p2) {
          const tab = (k, n, on) => `<button type="button" class="p40-tab ${on ? "on" : ""}" role="tab" aria-selected="${on}" data-a42="parte|${k}">${n}</button>`;
          const bar = `<div class="p40-tabs a42-partes" role="tablist">${tab(1, "Primeira parte", !dois)}${tab(2, "Segunda parte", dois)}${dois ? '<button type="button" class="lnk" data-a42="tira2">Tirar esta parte</button>' : ""}</div>`;
          t = /<h4 class="pw-t">/.test(t) ? t.replace('<h4 class="pw-t">', () => bar + '<h4 class="pw-t">') : t.replace('<div class="passo"><span class="pn">2</span>', (m) => bar + m);
        } else if (!r.regra21 && (wz >= 4 || todo) && (a.nome || "").trim()) t = t.replace('<div id="pasBar"', (m) => '<button type="button" class="btn ghost a42-mais" data-a42="mais2">+ outra parte <small>com ativação própria</small></button>' + m);
      } catch (e) { console.warn("aprimora42 tela", e); }
      return t;
    };

    const toca = () => { try { lerEditor(); lerPassiva(); } catch (e) {} };
    const pronto = () => { const r = pasDe(S.edit); r.v = raiz(r).v = 2; S.edit.mudou = S.edit.descMudou = true; S.edit.autoDesc = true; textoPassiva(S.edit); render(); };
    // volta para a primeira parte antes de salvar ou fechar
    function fechaDois(a) { const r = a && a.pas; if (!r || !r.pai) return; const p = r.pai; delete r.pai; p.p2 = r; a.pas = p; st.dono = st.pai = null; }
    function abreDois(a, r2) { const p = pasDe(a); p.p2 = null; r2.pai = p; a.pas = r2; st.dono = a; st.pai = p; }
    function monta(q, nome, narr) { // peças prontas (ideia ou assistente) numa passiva nova
      fechaDois(S.edit);
      const p = pasDe(S.edit), off = p.wzOff, wz = p.wz;
      delete p.regra21; delete p.txt;
      Object.assign(p, novaPas(), { wzOff: off, wz });
      const o = ori(p);
      o.apr = q.apr.map((f) => Object.assign({}, f)); Object.assign(o.mel, q.mel || {}); o.cg = q.carga ? Object.assign({}, q.carga) : null;
      (S.edit.nome || "").trim() || (S.edit.nome = nome || "");
      (S.edit.narr || "").trim() || (S.edit.narr = narr || "");
      const f = o.apr.find((x) => /^o[td]_/.test(x.k)); if (f) { const k = K.partes(f.k); st.pt[k.id] = k.pt; }
      return p;
    }
    function ideia(id, i) {
      const y = novas().find((z) => z.o.id === id && z.i === i);
      if (!y) return;
      const p = monta({ apr: y.p.apr, mel: y.p.mel, carga: y.p.carga }, y.x[0], y.x[2]);
      if (!p.wzOff) p.wz = PW.length - 1;
      pronto();
      const e = D.getElementById("editor"); e && !p.wzOff && e.scrollIntoView({ block: "start" });
    }
    W.APR42g.aplica = (q) => { toca(); monta(q, q.nome, ""); S.pwAb = "ori"; pronto(); return pecas(pasDe(S.edit)).length + (carga(pasDe(S.edit)) ? 1 : 0); };

    D.addEventListener("click", (ev) => {
      const al = ev.target.closest && ev.target.closest("#salvar,#fechar,#limpar,[data-slot],[data-tipo]");
      if (al && typeof S !== "undefined" && S.edit && S.edit.pas && S.edit.pas.pai) { toca(); fechaDois(S.edit); if (al.id === "salvar") { textoPassiva(S.edit); D.querySelectorAll("#editor input,#editor select,#editor textarea").forEach((e) => { if (/^(p[A-Z]|a23|l23)/.test(e.id)) e.removeAttribute("id"); }); } return; }
      const b = ev.target.closest && ev.target.closest("[data-a42]");
      if (!b || typeof S === "undefined" || !S.edit || S.edit.tipo !== "Passiva") return;
      ev.preventDefault(); ev.stopPropagation();
      if (b.disabled) return;
      toca();
      const r = pasDe(S.edit), o = ori(r), oc = ori(raiz(r)), A = o.apr, [cmd, a1, a2] = b.dataset.a42.split("|"), f = A[+a1];
      if (!/^(ideia|mais2|parte|tira2)$/.test(cmd)) S.pwAb = "ori";
      switch (cmd) {
        case "pt": st.pt[a1] = a2; return render();
        case "ver": { // da lista para o momento da peça
          const k = K.partes(a1), id = k ? k.id : O.idDe(a1), mk = k ? null : a1.split("_").slice(2).join("_");
          const pt = k && /^o[td]$/.test(k.t) ? k.pt : Object.keys(K.X[id].pt).find((x) => { const p = K.ponto(id, x); return k ? (k.t === "ok" ? p.cg : [].concat(p.fo || []).includes(k.pt)) : (p.mel || []).concat(p.melF || []).includes(mk); });
          if (pt) st.pt[id] = pt;
          if (W.__o41) { W.__o41.de = id; W.__o41.sub = "mel"; }
          return render();
        }
        case "g": {
          const k = K.partes(a1), i = A.findIndex((x) => x.k === a1 && x.g === a2);
          if (i >= 0) { o.apr = A.filter((x) => !(x.k === a1 && x.g === a2)); return pronto(); }
          const n = { k: a1, g: a2, n: K.quanto(a2, 1, k.id, fragDe(k.id)) };
          if (K.G[a2]) n.q = K.alvos(k.id, k.pt, a2, fragDe(k.id))[0];
          if (/buff$/.test(a2)) { n.e = K.nomes(k.id, k.pt, a2)[0]; n.n = 1; }
          A.push(n);
          return pronto();
        }
        case "q": if (f) f.q = a2; return pronto();
        case "e": if (f) { f.e = a2; f.n = Math.min(f.n, K.nvMax(a2)); } return pronto();
        case "n": if (f) muda(f, a2); return pronto();
        case "x": A.splice(+a1, 1); return pronto();
        case "xm": delete o.mel[a1]; return pronto();
        case "f": { const k = K.partes(a1), i = A.findIndex((x) => x.k === a1 && x.ev === a2); if (i >= 0) A.splice(i, 1); else A.push({ k: a1, ev: a2, n: K.ganhoDe(k.id, k.pt).v }); return pronto(); }
        case "d": { const i = A.findIndex((x) => x.k === a1), n = +a2; if (i < 0) A.push({ k: a1, n }); else if (A[i].n === n) A.splice(i, 1); else A[i].n = n; return pronto(); }
        case "cg": { const g = K.X[K.partes(a1).id].cg; oc.cg = oc.cg && oc.cg.k === a1 ? null : { k: a1, n: g.n, x: g.x }; return pronto(); }
        case "cgn": case "cgx": if (oc.cg) { const c = cmd[2], d = a1 === "+" ? 1 : -1; oc.cg[c] = Math.max(c === "n" ? 3 : 1, Math.min(c === "n" ? 6 : 4, oc.cg[c] + d)); } return pronto();
        case "zera": o.apr = []; o.mel = {}; oc.cg = null; return pronto();
        case "ideia": return ideia(a1, +a2);
        case "mais2": { const n = novaPas(); n.v = 2; n.wz = 1; n.wzOff = r.wzOff; n.gat = r.gat === "acertar" ? "hab" : "acertar"; abreDois(S.edit, n); return pronto(); }
        case "parte": if (a1 === "2" && !r.pai && r.p2) { const n = r.p2; n.wz = n.wzOff ? n.wz : r.wz; abreDois(S.edit, n); } else if (a1 === "1" && r.pai) { r.pai.wz = r.wz; fechaDois(S.edit); } return pronto();
        case "tira2": { const w = r.wz; fechaDois(S.edit); const p = pasDe(S.edit); p.p2 = null; p.wz = w; return pronto(); }
      }
    }, true);
    D.addEventListener("keydown", (ev) => { const b = (ev.key === "Enter" || ev.key === " ") && ev.target.closest && ev.target.closest(".a42 [role=button]"); if (b) { ev.preventDefault(); b.click(); } });
    return true;
  }
  W.APR42g = { frases, carga, cargaTx, usa, espaco, erros, bloco, ideias, novas, pecas, raiz, ori, serve, custo, degraus, aberto };
  if (!instalar()) { const t = setInterval(() => { if (instalar()) clearInterval(t); }, 200); }
})();
