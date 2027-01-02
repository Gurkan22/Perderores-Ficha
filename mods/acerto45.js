/* Perdedores · V45 (relatos do Igor, 31/12/2026)
   1. "Acertou" só em quem foi atingido: o mestre conta os golpes que tiraram HP, sanidade ou escudo de cada combatente (gol45),
      e a tela do jogador avisa quando essa conta sobe. Antes ela comparava o HP oculto, que chega em duas escalas.
   2. Os bônus fixos da arma agora vêm escritos na ficha (DANO + bônus = total). A mesa já soma os mesmos bônus no golpe,
      então aqui a arma volta ao valor sem eles, e o botão mostra a conta. */
(function () {
  "use strict";
  const W = window;
  // o que a mesa soma sozinha em todo golpe, cura ou escudo da arma
  function daMesa(arma) {
    const a = { arma }, L = (n, l) => { const k = aprT(a, n); return k ? l[k - 1] : 0; }, t = tipoA(a), o = [0, 0, 0];
    const ex = L("Exigente", [5, 8, 12]) + L("Silenciada", [15, 20, 25]) - L("Foco", [5, 2, 0]);
    o[0] = (t === "fogo" ? 7 : t === "projetil" ? 3 : 0) + ex + L("Potente", [15, 20, 20]) + L("Pesada", [10, 15, 20]) - L("Trajetória Curva", [5, 2, 0]) - L("Coordenação", [2, 1, 0]) - L("Escudo Improvisado", [5, 2, 0]) - L("Guardião", [5, 2, 0]) + L("Obra-prima", [0, 0, 5]);
    o[1] = ex + L("Vampírica", [10, 15, 15]); o[2] = ex;
    return o;
  }
  // a mesma conta que a ficha faz para preencher o campo da direita (bonusArma45, na criação)
  function daFicha(arma, base) {
    const a = { arma }, L = (n, l) => { const k = aprT(a, n); return k ? l[k - 1] : 0; }, t = tipoA(a), o = [0, 0, 0];
    const pr = base[0] >= base[1] && base[0] >= base[2] ? 0 : base[1] >= base[2] ? 1 : 2;
    const todos = (v) => { let u = 0; base.forEach((b, i) => { if (b > 0) { o[i] += v; u = 1; } }); if (!u && v > 0) o[0] += v; };
    if (t === "fogo") o[0] += 7;
    if (t === "projetil") todos(3);
    todos(L("Exigente", [5, 8, 12])); todos(-L("Foco", [5, 2, 0]));
    o[pr] += L("Silenciada", [15, 20, 25]); o[1] += L("Vampírica", [10, 15, 15]);
    o[0] += L("Potente", [15, 20, 20]) + L("Pesada", [10, 15, 20]) - L("Trajetória Curva", [5, 2, 0]) - L("Coordenação", [2, 1, 0]) - L("Escudo Improvisado", [5, 2, 0]) - L("Guardião", [5, 2, 0]) + L("Obra-prima", [0, 0, 5]);
    if (t === "danca") o[0] = 0;
    return o.map((v, i) => Math.max(-base[i], v));
  }
  function acerta(arma) {
    const x = arma && arma._x45;
    if (!x) return arma;
    delete arma._x45;
    const k = ["d", "c", "s"], base = k.map((c, i) => Math.max(0, num(arma[c]) - x[i])), b = daFicha(arma, base), pr = tipoA({ arma }) === "projetil";
    k.forEach((c, i) => {
      // o que passar do bônus foi escrito pela pessoa e continua valendo; ficha antiga, sem o bônus escrito, fica como estava
      const e = x[i], escrito = b[i] > 0 ? e >= b[i] : b[i] < 0 ? e <= b[i] : false;
      arma[c] = Math.max(0, base[i] + (escrito ? e - b[i] : e));
      if (i && pr && base[i] > 0) arma[c] += 3; // Projétil: a mesa só soma sozinha no dano
    });
    return arma;
  }
  function instalar() {
    if (W.__acerto45) return true;
    if (!W.orbMesa || ["aplicarDano", "htmlAcoes", "aprT", "tipoA", "lerFicha", "fichaDeV"].some((n) => typeof W[n] !== "function")) return false;
    W.__acerto45 = 1;
    const ad0 = aplicarDano;
    aplicarDano = function (c) {
      const f = (x) => (x ? num(x.hp && x.hp.v) + num(x.sp && x.sp.v) + num(x.esc) + num(x.pcMix && x.pcMix.v) : 0), a = c && C(c.id) || c, antes = f(a);
      const r = ad0.apply(this, arguments);
      try { const d = c && C(c.id) || c; if (d && f(d) < antes) d.gol45 = num(d.gol45) + 1; } catch (e) {}
      return r;
    };
    ["lerFicha", "fichaDeV"].forEach((n) => { const f = W[n]; W[n] = async function () { const r = await f.apply(this, arguments); try { r && r.arma && acerta(r.arma); } catch (e) { console.warn("arma45", e); } return r; }; });
    const h0 = htmlAcoes;
    htmlAcoes = function (a) {
      const h = h0.apply(this, arguments);
      try {
        const w = a && a.arma;
        if (!w || a.lado !== "a" || a.inv || (W.__armaefeito43api && W.__armaefeito43api.apoio(a))) return h;
        const i = num(w.d) > 0 ? 0 : num(w.c) > 0 ? 1 : num(w.s) > 0 ? 2 : -1;
        if (i < 0) return h;
        const b = daMesa(w)[i], v = num([w.d, w.c, w.s][i]);
        return b ? h.replace(/(<button class="acao bas3"[\s\S]*?<small>(?:dano|cura|escudo) )(\d+)/, (_, x) => x + v + (b > 0 ? "+" : "−") + Math.abs(b)) : h;
      } catch (e) { return h; }
    };
    W.__acerto45api = { daMesa, daFicha, acerta };
    return true;
  }
  if (!instalar()) { let n = 0; const t = setInterval(() => { if (instalar() || ++n > 150) clearInterval(t); }, 200); }
})();
