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
    if(!grid){B.classList.remove("u22-pag");ST.pag=null;return}
    if(!grid.dataset.u22)organizar(app,grid);
    const pag=ST.pag==="pers";
    B.classList.toggle("u22-pag",pag);
    const velha=$(".u22-pg",app);velha&&velha.remove();
    if(pag)paginaPersonagens();
  }
  function organizar(app,grid){
    grid.dataset.u22=1;
    const hero=$(".h-hero",app),learn=$(".home-learn",app);
    /* "Aprenda o jogo" fica no topo, como antes; as ferramentas vão junto */
    if(learn){
      const p=$("p.muted",learn);if(p)p.remove();
      const bar=$(".hx-bar",learn);
      if(bar){bar.classList.add("u22-tools");learn.appendChild(bar)}
      if(learn.nextElementSibling!==grid)grid.before(learn);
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
      const nav=el("nav","u22-atalhos",'<a href="#u22-aprender">Aprender</a><a href="#u22-pers">Personagem</a><a href="#u22-mesa">Mesa</a>');
      nav.setAttribute("aria-label","Ir para");
      nav.addEventListener("click",e=>{const a=e.target.closest("a");if(!a)return;e.preventDefault();const t=D.getElementById(a.getAttribute("href").slice(1));t&&t.scrollIntoView({behavior:"smooth",block:"start"})});
      hero.after(nav);
    }
    const alt=$(".u22-col-pers .home-alt",grid);
    if(alt&&!$(".u22-col-pers .u22-sub",grid))alt.before(el("p","u22-sub","Outras formas de começar"));
    /* seus personagens: um cartão de entrada que abre a galeria */
    const pr=$(".u22-col-pers .home-roster",grid),pm=$(".u22-col-pers .pick-main",grid);
    if(pr&&pm){pr.classList.add("u22-roster-orig");pm.after(entradaPersonagens())}
    const ml=$(".u22-col-mesa .enemy-list",grid);
    if(ml&&!$(".u22-col-mesa .u22-sub",grid))ml.before(el("p","u22-sub","Ferramentas do mestre"));
  }

  /* =================== SEUS PERSONAGENS · GALERIA =================== */
  const lista=()=>{try{return (typeof lerIndice==="function"?lerIndice():[])||[]}catch(e){return []}};
  const escH=t=>String(t==null?"":t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const icOf=m=>{try{return (typeof icone==="function"&&(icone(m.origem)||icone(m.raca)))||""}catch(e){return ""}};
  const imgsOf=id=>{try{const d=lerPersonagem(id);const im=d&&d.img||{};const ok=x=>{x=x&&typeof x==="object"?x.url:x;return typeof x==="string"&&/^data:image\/|^https?:|^\//.test(x)?x:""};const x=(window.__imgDe&&window.__imgDe(id))||{};return {heroi:ok(im.heroi)||ok(x.heroi),civil:ok(im.civil)||ok(x.civil)}}catch(e){return {heroi:"",civil:""}}};
  function entradaPersonagens(){
    const L=lista(),n=L.length;
    const av=L.slice(0,6).map(m=>{const i=imgsOf(m.id).heroi||imgsOf(m.id).civil||icOf(m);return i?`<img src="${escH(i)}" alt="">`:`<span>${escH((m.nome||"?").slice(0,1))}</span>`}).join("");
    const b=el("button","u22-pers-ent",`<span class="u22-pe-tx"><b>Seus personagens</b><small>${n} personage${n===1?"m":"ns"} salvo${n===1?"":"s"} · toque para ver todos</small></span><span class="u22-pe-avs">${av}</span><i class="u22-pe-seta">›</i>`);
    b.type="button";b.dataset.u22pg="pers";
    return b;
  }
  const PG={q:"",ord:"rec"};
  function paginaPersonagens(){
    const app=$("#app");
    let L=lista().slice();
    const q=PG.q.trim().toLowerCase();
    if(q)L=L.filter(m=>[m.nome,m.raca,m.origem,m.origem2,m.classe].join(" ").toLowerCase().includes(q));
    if(PG.ord==="nome")L.sort((a,b)=>String(a.nome||"").localeCompare(String(b.nome||""),"pt"));
    else if(PG.ord==="nivel")L.sort((a,b)=>(b.nivel||0)-(a.nivel||0));
    else L.sort((a,b)=>(b.t||0)-(a.t||0));
    const total=lista().length;
    const apagar=(()=>{try{return S.apagar}catch(e){return null}})();
    const cards=L.map(m=>{
      const im0=imgsOf(m.id),im=im0.heroi?im0:{heroi:im0.civil,civil:""},ic=icOf(m);
      const foto=im.heroi||im.civil,outra=im.heroi&&im.civil?im.civil:"";
      const art=foto?`<img class="u22-c-h" src="${escH(foto)}" alt="">${outra?`<img class="u22-c-c" src="${escH(outra)}" alt="">`:""}`:`<strong>${escH((m.nome||"?").split(/\s+/).slice(0,2).map(x=>x[0]||"").join(""))}</strong><small class="u22-c-semfoto">Sem arte · toque em Continuar e adicione na etapa Identidade</small>`;
      const bola=ic?`<img class="u22-c-orig" src="${escH(ic)}" alt="" title="${escH(m.origem||m.raca||"")}">`:"";
      const linha=[m.raca,m.origem&&(m.origem+" "+(m.nivel||0)),m.origem2&&(m.origem2+" "+(m.nivel2||0)),m.classe].filter(Boolean).join(" · ")||"Ainda no começo";
      const data=m.t?new Date(m.t).toLocaleDateString("pt-BR"):"";
      return `<article class="u22-c"><button type="button" class="u22-c-art${outra?" duas":""}" data-u22abrir="${escH(m.id)}" title="Continuar de onde parou">${art}${outra?'<span class="u22-c-dica">civil ↔ herói</span>':""}<span class="u22-c-nv">Nv ${m.nivel||0}</span></button>
        <div class="u22-c-meta"><b class="u22-c-nome">${bola}<span>${escH(m.nome||"Personagem sem nome")}</span></b><span>${escH(linha)}</span>${data?`<small>Editado em ${data}</small>`:""}</div>
        <div class="u22-c-ac"><button type="button" class="u22-bt pri" data-u22abrir="${escH(m.id)}">Continuar</button><button type="button" class="u22-bt" data-u22prox="cartao" data-id="${escH(m.id)}">Cartão</button></div>
        <div class="u22-c-ac2"><button type="button" data-u22prox="diario" data-id="${escH(m.id)}">Diário</button><button type="button" data-u22prox="dup" data-id="${escH(m.id)}">Duplicar</button><button type="button" class="${apagar===m.id?"perigo":""}" data-u22prox="del" data-id="${escH(m.id)}">${apagar===m.id?"Toque de novo para apagar":"Apagar"}</button></div></article>`}).join("");
    const pg=el("section","u22-pg");
    pg.innerHTML=`<header class="u22-pg-top"><button type="button" class="u22-pg-volta" data-u22pg="">‹ Início</button><span class="u22-pg-marca">Perdedores</span></header>
      <div class="u22-pg-hero"><p class="u22-pg-kick">Sua coleção</p><h1>Seus personagens</h1><p>Ficam salvos neste navegador e na sua conta. Toque na arte para continuar de onde parou.</p>
      <div class="u22-pg-f"><input type="search" placeholder="Buscar por nome, origem, raça ou classe" value="${escH(PG.q)}" data-u22q><select data-u22ord><option value="rec"${PG.ord==="rec"?" selected":""}>Mais recentes</option><option value="nome"${PG.ord==="nome"?" selected":""}>Nome</option><option value="nivel"${PG.ord==="nivel"?" selected":""}>Maior nível</option></select><button type="button" class="u22-bt pri" data-u22novo>＋ Novo personagem</button></div></div>
      <p class="u22-pg-n">${L.length===total?total+" personage"+(total===1?"m":"ns"):L.length+" de "+total}</p>
      ${L.length?`<div class="u22-cards">${cards}</div>`:`<p class="u22-pg-vazio">${total?"Nenhum personagem com essa busca.":"Você ainda não tem personagens salvos."}</p>`}`;
    app.prepend(pg);
    window.scrollTo&&ST.pgTopo&&(window.scrollTo(0,0),ST.pgTopo=false);
  }
  const abrirPg=k=>{ST.pag=k||null;ST.pgTopo=true;render()};
  D.addEventListener("click",e=>{
    const t=e.target.closest&&e.target.closest("[data-u22pg],[data-u22abrir],[data-u22prox],[data-u22novo]");if(!t||mesa)return;
    e.preventDefault();e.stopPropagation();
    if(t.hasAttribute("data-u22pg"))return abrirPg(t.dataset.u22pg);
    if(t.hasAttribute("data-u22novo")){ST.pag=null;const b=D.getElementById("usarV10");b?b.click():render();return}
    const orig=$(".u22-roster-orig");
    if(t.dataset.u22abrir){const b=orig&&orig.querySelector(`[data-abrir="${CSS.escape(t.dataset.u22abrir)}"]`);ST.pag=null;b&&b.click();return}
    const sel={cartao:"data-cartao",diario:"data-diario",dup:"data-dup",del:"data-del"}[t.dataset.u22prox];
    const b=orig&&orig.querySelector(`[${sel}="${CSS.escape(t.dataset.id)}"]`);
    if(b){if(t.dataset.u22prox==="cartao"){t.disabled=true;t.textContent="Gerando…";setTimeout(()=>{t.disabled=false;t.textContent="Cartão"},2500)}b.click()}
  },true);
  D.addEventListener("input",e=>{const q=e.target.closest&&e.target.closest("[data-u22q]");if(!q)return;PG.q=q.value;const pos=q.selectionStart;render();const n=$("[data-u22q]");if(n){n.focus();try{n.setSelectionRange(pos,pos)}catch(x){}}});
  D.addEventListener("change",e=>{const o=e.target.closest&&e.target.closest("[data-u22ord]");if(!o)return;PG.ord=o.value;render()});
  D.addEventListener("keydown",e=>{if(e.key==="Escape"&&ST.pag&&!mesa)abrirPg(null)});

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
  /* Regra personalizada e simulador: texto primeiro, botões juntos, simulação explicada */
  function lab21(ed){
    const lab=$("details.lab21",ed);if(!lab||lab.dataset.u22)return;lab.dataset.u22=1;lab.classList.add("u22-lab");
    const sum=$(":scope>summary",lab);
    const txt=$("#v21txt",lab),labTxt=txt&&txt.closest("label");
    if(txt&&/^\s*passiva\.\s*sempre ativa:\s*\.?\s*$/i.test(txt.value))txt.value="";
    const montar=$$(":scope>details",lab).find(d=>/montar/i.test(($(":scope>summary",d)||{}).textContent||""));
    const sim=$$(":scope>details",lab).find(d=>/simular/i.test(($(":scope>summary",d)||{}).textContent||""));
    const res=$("#v21res",lab),bts=$$(":scope>button",lab),extra=$$(":scope>p",lab);
    const intro=el("p","u22-lab-intro","Escreva a regra com as suas palavras (ou monte pelas opções), toque em <b>Analisar</b> para ver como a mesa entende e em <b>Aplicar regra</b> para usar. A simulação testa com personagens fictícios.");
    const acoes=el("div","u22-lab-ac");bts.forEach(x=>acoes.appendChild(x));
    const ordem=[intro,labTxt,montar,acoes,res,...extra,sim].filter(Boolean);
    ordem.forEach(x=>lab.appendChild(x));
    if(sum)lab.prepend(sum);
    if(sim){
      const nv=$$(":scope>details",sim).find(d=>/n[ií]veis/i.test(d.textContent));
      if(nv){nv.classList.add("u22-lab-nv");sim.appendChild(nv)}
      const st=$("#v21status",sim),stL=st&&st.closest("label");
      if(stL){
        stL.classList.add("u22-lab-st");
        stL.innerHTML="";stL.appendChild(st);
        stL.insertAdjacentHTML("beforeend",'<span>O alvo de teste está com <b>Sangramento I</b><small>Serve só para testar condições como “contra inimigo com sangramento”.</small></span>');
        const ver=()=>{const t=[txt&&txt.value,...$$("select",lab).map(x=>x.value)].join(" ");stL.hidden=!/sangra/i.test(t)};
        ver();lab.addEventListener("input",ver);lab.addEventListener("change",ver);
      }
    }
  }
  function pasCriacao(){
    const ed=$("#app .ed");if(!ed)return;
    lab21(ed);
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

  /* =================== MESA · RETAGUARDA AGE QUANDO QUISER =================== */
  /* Livro: a retaguarda age uma vez por rodada, fora da iniciativa, quando quiser.
     O mestre escolhe quem da retaguarda vai agir; o painel de ações passa a ser dele. */
  const vivo=c=>{try{return c&&!fora(c)&&!c.inv}catch(e){return false}};
  const naTras=c=>vivo(c)&&c.pos==="tras";
  const podeAgirTras=c=>{try{
    // turno extra só de habilidade, forma ou poção também conta como "ainda pode agir"
    const ops=[{op:"ataque"}];(c.habs||[]).forEach((h,i)=>{h&&h.nome&&h.tipo!=="Passiva"&&ops.push({op:"hab",hab:{i}})});
    const k=typeof temExtraPassiva==="function"&&temExtraPassiva(c);k&&ops.push({op:"mec",k});
    return ops.some(o=>{const r=classificar(c,o);return !(r&&r.motivo)});
  }catch(e){return true}};
  function agenteTras(){
    if(!UI.agTras)return null;
    const c=C(UI.agTras);
    if(!naTras(c)||!podeAgirTras(c)){UI.agTras=null;return null}
    return c;
  }
  if(typeof painelBaixo==="function"){
    painelBaixo=(f=>function(e){
      try{
        let ag=null;
        if(souMestreSafe())ag=agenteTras();
        else if(typeof meu==="function"){const m=meu();if(m&&naTras(m)&&UI.agTras===m.id&&podeAgirTras(m))ag=m}
        if(ag){
          const a0=atual;atual=()=>ag;
          try{
            let h=f.call(this,ag);
            h=h.replace(/<em>(VEZ DE|SEU PERSONAGEM)<\/em>/,"<em>RETAGUARDA · AGINDO</em>").split("Vez de "+esc(ag.nome)+" · ações").join(esc(ag.nome)+" · ações de retaguarda").split("Sua vez · escolha uma ação").join("Retaguarda · escolha uma ação");
            return h.replace('<div class="pcorpo">','<div class="pcorpo"><div class="u22-tras-av"><span>Na retaguarda você age quando quiser, fora da iniciativa, com metade do dano. Turnos extras valem aqui também.</span><button type="button" class="b sm" data-u22tras="">✕ Voltar à vez atual</button></div>');
          }finally{atual=a0}
        }
      }catch(x){console.warn("u22 tras",x)}
      return f.apply(this,arguments);
    })(painelBaixo);
  }
  function trasBarra(){
    if(!mesa)return;
    const ban=$("#app .banner")||$("#app .campo");if(!ban)return;
    let box=$("#app .u22-tras");
    let lista=[];
    try{
      if(souMestreSafe()&&UI.tela!=="tv")lista=todos().filter(naTras);
      else if(typeof meu==="function"){const m=meu();m&&naTras(m)&&(lista=[m])}
    }catch(e){}
    if(!lista.length){box&&box.remove();return}
    const html='<span class="u22-tras-t">Retaguarda</span>'+lista.map(c=>{const ok=podeAgirTras(c),on=UI.agTras===c.id;return `<button type="button" class="u22-tras-c ${c.lado==="i"?"ini":"ali"}${on?" on":""}" ${ok?`data-u22tras="${c.id}"`:"disabled"} title="${ok?"Agir agora":"Já agiu nesta rodada"}"><b>${esc(c.nome)}</b><small>${on?"agindo":ok?"agir":"já agiu"}</small></button>`}).join("");
    if(!box){box=el("div","u22-tras");ban.classList.contains("banner")?ban.appendChild(box):ban.before(box)}
    box.innerHTML!==html&&(box.innerHTML=html);
  }
  D.addEventListener("click",e=>{
    const b=e.target.closest&&e.target.closest("[data-u22tras]");if(!b||!mesa)return;
    e.preventDefault();e.stopPropagation();
    const id=b.dataset.u22tras;
    UI.agTras=id&&UI.agTras!==id?id:null;
    if(UI.agTras)UI.painelFechado=false;
    render();
    if(UI.agTras){const p=$("#app .painel");p&&p.scrollIntoView({behavior:"smooth",block:"nearest"})}
  },true);

  /* =================== GANCHOS =================== */
  function depois(){
    try{
      if(mesa){topo();trasBarra();passivasPainel();pasMesa()}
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
