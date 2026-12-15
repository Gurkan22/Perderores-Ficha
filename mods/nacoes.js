(()=>{
  const cidades = {
    amanha:['Cidade do Amanhã',25,1], night:['Night City',19,1],
    belford:['Belford Roxo City',7,1], marrakesh:['Marrakesh',30,1],
    koravia:['Koravia',19,5], ogami:['Ogami no Niwa',20,2],
    sol:['Terra Del Sol',2,1], atlantis:['Atlantis',23,3],
    magos:['O Paraíso dos Magos',107,5], haima:['Haima',55,2]
  };
  const alem = {
    floresta:['Floresta Onírica',1,1], buraco:['Buraco Fantástico',3,1],
    zona:['Zona Nula',3,2], bar:['Bar Mágico',1,1], abismo:['O Abismo',3,1]
  };
  const catalogo = {};
  for(const [key,[nome,total,capa]] of Object.entries({...cidades,...alem})){
    const fotos=[capa];
    for(let i=1;i<=total;i++){
      if(i!==capa && !(key==='marrakesh' && [24,26].includes(i))) fotos.push(i);
    }
    catalogo[key]={nome,fotos};
  }
  const url=(key,i,mini=false)=>'/arte/nacoes/'+key+'/'+catalogo[key].fotos[i]+(mini?'p':'')+'.webp';
  function tile(key,i,label='',cap=null){
    const {nome,fotos}=catalogo[key];
    const action=cap===null?'data-arte="'+key+'" data-foto="'+i+'"':'data-mcap="'+cap+'"';
    const alt=cap===null?nome+' • '+(i+1)+' de '+fotos.length:nome;
    return `<button type="button" class="nc-tile" ${action} aria-label="${alt}"><img loading="lazy" src="${url(key,i,true)}" alt="">${label?`<span>${label}</span>`:''}</button>`;
  }
  function gallery(key,compact=false){
    const {nome,fotos}=catalogo[key], n=fotos.length;
    const count=n===1?'1 imagem':n+' imagens';
    if(compact) return tile(key,0,nome+' · '+count);
    const thumbs=(start,end)=>fotos.slice(start,end).map((_,i)=>tile(key,i+start)).join('');
    return `<div class="nc-gallery"><div class="nc-strip">${tile(key,0,'Ampliar · '+count)}${thumbs(1,5)}</div>
      ${n>5?`<details data-nc="${key}"><summary>Ver galeria completa · ${count}</summary><div class="nc-grid"></div></details>`:''}</div>`;
  }
  function render(id,html,chapters){
    const cap=k=>chapters.findIndex(c=>c.id==='m-'+k);
    if(id==='m-tom')return `<button class="btn primary" data-mcap="${cap('cid')}">Galeria das nações →</button>`+html;
    if(id==='m-cid')return `<div class="nc-index">${Object.keys(cidades).map(k=>tile(k,0,catalogo[k].nome,cap(k))).join('')}</div><button class="btn ghost" data-mcap="${cap('alem')}">Além das nações · 5 lugares →</button>`+html;
    if(id==='m-alem'){
      const keys=Object.keys(alem);
      return html.replace(/<\/section>/g,match=>{
        const key=keys.shift();
        return (key?gallery(key,true):'')+match;
      });
    }
    const key=id.slice(2);
    return id.startsWith('m-') && Object.hasOwn(cidades,key)?gallery(key)+html:html;
  }
  window.nacoes={render};
  document.addEventListener('toggle',({target:d})=>{
    if(!d.open || !d.matches('details[data-nc]'))return;
    const key=d.dataset.nc,grid=d.querySelector('.nc-grid');
    if(!grid.childElementCount)grid.innerHTML=catalogo[key].fotos.map((_,i)=>tile(key,i)).join('');
  },true);
  document.addEventListener('click',e=>{
    const button=e.target.closest('.nc-tile[data-arte]');
    if(!button)return;
    const key=button.dataset.arte,{nome,fotos}=catalogo[key];
    let pos=Number(button.dataset.foto),x,y;
    const dlg=document.createElement('dialog');
    dlg.className='nc-view';
    dlg.setAttribute('aria-label',nome);
    dlg.innerHTML=`<div><strong>${nome}</strong><button aria-label="Fechar" autofocus>×</button></div><img><div><button aria-label="Anterior">←</button><span aria-live="polite"></span><button aria-label="Próxima">→</button></div>`;
    const [close,prev,next]=dlg.querySelectorAll('button'),img=dlg.querySelector('img');
    function show(delta){
      pos=(pos+delta+fotos.length)%fotos.length;
      const num=(pos+1)+' / '+fotos.length;
      img.alt=nome+' · '+num;
      img.src=url(key,pos);
      dlg.querySelector('span').textContent=num;
    }
    prev.disabled=next.disabled=fotos.length===1;
    prev.onclick=()=>show(-1);
    next.onclick=()=>show(1);
    close.onclick=()=>dlg.close();
    dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
    dlg.onkeydown=e=>{
      e.stopPropagation();
      if(e.key==='ArrowLeft')show(-1);
      if(e.key==='ArrowRight')show(1);
    };
    img.ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY};
    img.ontouchend=e=>{
      const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;
      if(Math.abs(dx)>Math.max(45,Math.abs(dy)))show(dx<0?1:-1);
    };
    dlg.onclose=()=>dlg.remove();
    document.body.append(dlg);
    show(0);
    dlg.showModal();
  });
})();
