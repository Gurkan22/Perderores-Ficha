/* Perdedores V22 · camada de interface.
   Organiza a tela inicial, a barra da mesa, o painel de ações e os editores de passiva
   sem remover nenhuma função: só reagrupa e dá hierarquia ao que as telas já desenham. */
(function(){
  "use strict";
  const D=document,B=D.body;
  const $=(s,r=D)=>r.querySelector(s),$$=(s,r=D)=>Array.from(r.querySelectorAll(s));
  const mesa=!!window.orbMesa;
  B.classList.add("u22",mesa?"u22-mesa":"u22-guia");
  const ST={mais:false};
  const el=(tag,cls,html)=>{const e=D.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};
  const souMestreSafe=()=>{try{return !!souMestre}catch(e){return false}};

  /* =================== TELA INICIAL =================== */
  function home(){
    const app=$("#app");if(!app)return;
    const grid=$(".home-grid",app);
    B.classList.toggle("u22-home",!!grid);
    if(!grid||grid.dataset.u22)return;
    grid.dataset.u22=1;
    const hero=$(".h-hero",app),learn=$(".home-learn",app);
    /* primeiro o que se faz (personagem e mesa), depois o que se lê */
    if(learn){
      grid.after(learn);
      const h=$("h3",learn);if(h)h.textContent="Aprenda e explore";
      const p=$("p.muted",learn);if(p)p.remove();
      const bar=$(".hx-bar",learn);
      if(bar){bar.classList.add("u22-tools");learn.appendChild(bar)}
    }
    /* conquistas: selo compacto dentro do cartão da conta; toque para ver os emblemas */
    const cq=hero&&$(".cq",hero),conta=hero&&$(".h-conta",hero);
    if(cq){
      cq.classList.add("u22-cq");
      const n=$(".cq-n",cq);
      if(n&&!n.dataset.u22){
        n.dataset.u22=1;n.setAttribute("role","button");n.tabIndex=0;n.title="Ver conquistas";
        const t=()=>cq.classList.toggle("aberto");
        n.addEventListener("click",t);n.addEventListener("keydown",e=>{(e.key==="Enter"||e.key===" ")&&(e.preventDefault(),t())});
      }
      if(conta)conta.appendChild(cq);
    }
    $$(".home-col",grid).forEach((c,i)=>{c.classList.add(i?"u22-col-mesa":"u22-col-pers");c.id=i?"u22-mesa":"u22-pers"});
    if(learn)learn.id="u22-aprender";
    /* no celular: atalhos para as três partes da página */
    if(hero&&!$(".u22-atalhos",app)){
      const nav=el("nav","u22-atalhos",'<a href="#u22-pers">Personagem</a><a href="#u22-mesa">Mesa</a><a href="#u22-aprender">Aprender</a>');
      nav.setAttribute("aria-label","Ir para");
      nav.addEventListener("click",e=>{const a=e.target.closest("a");if(!a)return;e.preventDefault();const t=D.getElementById(a.getAttribute("href").slice(1));t&&t.scrollIntoView({behavior:"smooth",block:"start"})});
      hero.after(nav);
    }
    const alt=$(".u22-col-pers .home-alt",grid);
    if(alt&&!$(".u22-col-pers .u22-sub",grid))alt.before(el("p","u22-sub","Outras formas de começar"));
    /* quem volta quer achar os próprios personagens logo abaixo de "Novo personagem" */
    const pr=$(".u22-col-pers .home-roster",grid),pm=$(".u22-col-pers .pick-main",grid);
    if(pr&&pm)pm.after(pr);
    const ml=$(".u22-col-mesa .enemy-list",grid);
    if(ml&&!$(".u22-col-mesa .u22-sub",grid))ml.before(el("p","u22-sub","Ferramentas do mestre"));
  }

  /* =================== MESA · BARRA DO TOPO =================== */
  /* Ordem fixa: o que o mestre usa no combate, o que é da mesa, e o resto num menu. */
  const GRUPOS=[
    {k:"combate",t:"Combate",sel:["[data-orb-open]","[data-act=add]","[data-act=ini]"]},
    {k:"mesa",t:"Mesa",sel:["[data-act=edit]","[data-act=pessoas]","[data-act=log]","[data-act=tela]"]}
  ];
  const ORDEM_MAIS=[b=>/laborat/i.test(b.textContent),b=>b.matches("[data-hpc]"),b=>b.matches("[data-orb-wide]"),b=>b.matches("[data-act=config]")];
  function rotulos(ctl){
    const pes=$("[data-act=pessoas]",ctl);
    if(pes){const n=(pes.textContent.match(/\d+/)||[""])[0];const h=`<span class="u22-ic">👥</span><span class="u22-tx">${souMestreSafe()?"Jogadores":"Grupo"}</span>${n?` <em class="u22-n">${n}</em>`:""}`;pes.innerHTML!==h&&(pes.innerHTML=h);pes.title=souMestreSafe()?"Jogadores conectados":"Grupo"}
    const cfg=$("[data-act=config]",ctl);
    if(cfg&&!/Configura/.test(cfg.textContent))cfg.innerHTML='<span class="u22-ic">⚙</span>Configurações';
    const wide=$("[data-orb-wide]",ctl);
    if(wide&&!wide.querySelector(".u22-ic"))wide.innerHTML=wide.textContent.replace(/^\s*([⛶↙])\s*/,'<span class="u22-ic">$1</span>');
    const log=$("[data-act=log]",ctl);
    if(log&&!log.querySelector(".u22-ic"))(log.title="Registro do combate",log.innerHTML='<span class="u22-ic">📜</span><span class="u22-tx">'+log.textContent+'</span>');
    const tela=$("[data-act=tela]",ctl);
    if(tela){const tx=tela.textContent.replace(/^\s*[📺🎲]\s*/,"").trim(),ic=/mestre/i.test(tx)?"🎲":"📺";const h='<span class="u22-ic">'+ic+'</span><span class="u22-tx">'+tx+'</span>';tela.innerHTML!==h&&(tela.innerHTML=h);tela.title=tx}
    const edit=$("[data-act=edit]",ctl);
    if(edit&&!edit.querySelector(".u22-ic"))edit.innerHTML='<span class="u22-ic">✎</span>'+edit.textContent;
  }
  function topo(){
    const ctl=$("#app .topo .ctl");if(!ctl)return;
    const btns=$$("button,a",ctl).filter(b=>!b.dataset.u22mais);
    if(!btns.length)return;
    rotulos(ctl);
    const usados=new Set(),frag=D.createDocumentFragment();
    for(const g of GRUPOS){
      const itens=g.sel.map(s=>btns.find(b=>b.matches(s)&&!usados.has(b))).filter(Boolean);
      if(!itens.length)continue;
      const box=el("div","u22-g u22-g-"+g.k);box.setAttribute("role","group");box.setAttribute("aria-label",g.t);
      itens.forEach(b=>{usados.add(b);box.appendChild(b)});
      frag.appendChild(box);
    }
    let resto=btns.filter(b=>!usados.has(b));
    resto.sort((a,b)=>{const i=x=>{const k=ORDEM_MAIS.findIndex(f=>f(x));return k<0?99:k};return i(a)-i(b)});
    if(resto.length){
      const m=el("div","u22-mais"+(ST.mais?" aberto":""));
      const t=el("button","b u22-mais-bt",'<span class="u22-ic">☰</span><span class="u22-tx">Ferramentas</span>');
      t.type="button";t.setAttribute("aria-haspopup","menu");t.setAttribute("aria-expanded",ST.mais?"true":"false");t.dataset.u22mais=1;
      const lista=el("div","u22-mais-l");lista.setAttribute("role","menu");
      resto.forEach(b=>{b.setAttribute("role","menuitem");lista.appendChild(b)});
      m.appendChild(t);m.appendChild(lista);frag.appendChild(m);
    }
    ctl.textContent="";ctl.appendChild(frag);ctl.classList.add("u22-ctl");
  }
  const fecharMais=()=>{ST.mais=false;$$(".u22-mais.aberto").forEach(m=>{m.classList.remove("aberto");const t=$("[data-u22mais]",m);t&&t.setAttribute("aria-expanded","false")})};
  D.addEventListener("click",e=>{
    const t=e.target.closest&&e.target.closest("[data-u22mais]");
    if(t){e.preventDefault();e.stopPropagation();const abrir=!ST.mais;fecharMais();if(abrir){ST.mais=true;t.parentElement.classList.add("aberto");t.setAttribute("aria-expanded","true")}return}
    if(ST.mais){const dentro=e.target.closest&&e.target.closest(".u22-mais-l");if(!dentro||e.target.closest("button"))setTimeout(fecharMais,0)}
  },true);
  D.addEventListener("keydown",e=>{if(e.key==="Escape"&&ST.mais)fecharMais()});

  /* =================== MESA · PAINEL DE AÇÕES =================== */
  function passivasPainel(){
    $$("#app .pas-man").forEach(box=>{
      const bt=$$("button",box).find(b=>/ajustar passivas|^\s*⚙/i.test(b.textContent));
      const vazio=!$(".pas-it2",box);
      box.classList.add("u22-pas");box.classList.toggle("vazio",vazio);
      const lbl=$(".lbl",box);
      if(bt){bt.classList.add("u22-pas-bt");const h='<span class="u22-ic">⚙</span>'+(vazio?"Passivas":"Ajustar passivas");bt.innerHTML!==h&&(bt.innerHTML=h);if(lbl&&bt.parentElement!==lbl)lbl.appendChild(bt)}
      $$(":scope>p,:scope>small,:scope>div",box).forEach(x=>{if(/nenhuma passiva/i.test(x.textContent)&&!x.querySelector("button"))x.classList.add("u22-pas-vazio")});
    });
  }

  /* =================== MESA · EDITOR DE PASSIVAS =================== */
  /* Cada passiva mostra o resumo ("A mesa entende") e um cartão por vez, em abas.
     As abas ficam no fim do bloco (a mesa redesenha por diferença e não perde o foco). */
  const PE_ABAS=[["quando","Quando","pe-quando"],["faz","O que faz","pe-faz"],["bonus","Bônus","pe-bonus"],["ac","Acúmulos","pe-ac"],["lim","Limites","pe-lim"],["tudo","Tudo",""]];
  const peAba={};
  const temValor=card=>!!card&&$$("input,select",card).some(x=>x.type==="checkbox"?x.checked:x.tagName==="SELECT"?x.selectedIndex>0&&!/^(sem |nenhum|automático|em si|de si|à mão|sem custo|fórmula no dano)/i.test((x.options[x.selectedIndex]||{}).text||""):String(x.value||"").trim()!=="");
  function pasMesa(){
    $$("#app .pas-ed fieldset.pe").forEach((fs,i)=>{
      const grid=$(".pe-grid",fs);if(!grid)return;
      fs.classList.add("u22-pe");
      const ab=peAba[i]||"quando";fs.setAttribute("data-u22aba",ab);
      let bar=$(":scope>.u22-pe-abas",fs);
      if(!bar){bar=el("div","u22-pe-abas");bar.setAttribute("role","tablist");fs.appendChild(bar)}
      bar.innerHTML=PE_ABAS.map(([k,t,c])=>{const cheio=c&&temValor($("."+c,grid));return `<button type="button" role="tab" class="u22-pe-ab${k===ab?" on":""}${cheio?" cheio":""}" data-u22pe="${i}" data-k="${k}" aria-selected="${k===ab}">${t}</button>`}).join("");
    });
  }
  D.addEventListener("click",e=>{
    const b=e.target.closest&&e.target.closest("[data-u22pe]");if(!b)return;
    e.preventDefault();e.stopPropagation();
    peAba[b.dataset.u22pe]=b.dataset.k;pasMesa();
  },true);

  /* =================== CRIAÇÃO · EDITOR DE PASSIVA =================== */
  const PW_T=["A ideia","Quando liga","Preço","Em quem","O que faz","Conferir"];
  function pasCriacao(){
    const ed=$("#app .ed");if(!ed)return;
    /* passo a passo: etapas com nome */
    if(ed.classList.contains("pw")){
      ed.classList.add("u22-pw");
      $$(".pw-prog>button",ed).forEach((b,i)=>{if(!b.dataset.t){b.dataset.t=PW_T[i]||"";b.title=PW_T[i]||""}});
      return;
    }
    /* tela única da passiva: formulário à esquerda, balanço e leitura da mesa fixos à direita */
    const tipoOn=$(".tipos .tp.on",ed);
    if(!tipoOn||!/passiva/i.test(tipoOn.textContent)||!$("#pasBar",ed)||$(".u22-pe-grid",ed))return;
    ed.classList.add("u22-ped");
    const kids=Array.from(ed.children),edh=$(":scope>.edh",ed);
    const passos=kids.filter(k=>k.matches(".passo"));
    const pBal=passos.find(p=>/balan/i.test(p.textContent));
    const lado=el("aside","u22-pe-side"),main=el("div","u22-pe-main"),grid=el("div","u22-pe-grid");
    const ir=[];
    if(pBal){ir.push(pBal);let n=pBal.nextElementSibling;while(n&&!n.matches(".passo")){ir.push(n);n=n.nextElementSibling}}
    const prev=$(":scope>.prev",ed),mesa=$(":scope>#pasMesa",ed),row=kids.filter(k=>k.matches(".row")&&k.querySelector("#salvar")).pop();
    [prev,mesa,row].forEach(x=>x&&ir.push(x));
    kids.forEach(k=>{if(k===edh)return;(ir.includes(k)?null:main.appendChild(k))});
    const sideHead=el("p","u22-pe-sidet","Resumo da passiva");
    lado.appendChild(sideHead);
    ir.forEach(x=>lado.appendChild(x));
    /* atalhos (modelo pronto e regra personalizada) lado a lado, recolhidos */
    const atalhos=$$(":scope>details.pas-modelos",main);
    if(atalhos.length){const box=el("div","u22-pe-atalhos");atalhos[0].before(box);atalhos.forEach(d=>box.appendChild(d))}
    grid.appendChild(main);grid.appendChild(lado);ed.appendChild(grid);
  }

  /* =================== GANCHOS =================== */
  function depois(){
    try{
      if(mesa){topo();passivasPainel();pasMesa()}
      else{home();pasCriacao()}
      B.classList.toggle("u22-cri",!mesa&&!$("#app .home-grid")&&!!$("#app #sair"));
    }catch(e){console.warn("ui22",e)}
  }
  function instalar(){
    if(typeof window.render!=="function")return false;
    const r0=window.render;
    window.render=function(){const r=r0.apply(this,arguments);depois();return r};
    depois();
    const app=D.getElementById("app");
    if(app)new MutationObserver(()=>{
      if(mesa){const c=$("#app .topo .ctl");if(c&&c.querySelector(":scope>button,:scope>a"))topo();const p=$("#app .pas-man:not(.u22-pas)");p&&passivasPainel();const f=$("#app .pas-ed fieldset.pe:not(.u22-pe)");f&&pasMesa()}
      else{const g=$("#app .home-grid");if(g&&!g.dataset.u22)home()}
    }).observe(app,{childList:true,subtree:true});
    return true;
  }
  if(!instalar()){let n=0;const t=setInterval(()=>{if(instalar()||++n>80)clearInterval(t)},100)}
  window.UI22={home,topo,passivasPainel,depois,ST};
})();
