const path='/prontas/'
async function get(file){
  const res=await fetch(path+file)
  if(!res.ok)throw Error('Falha ao carregar '+file)
  return res
}
let common
async function bytes(file){return new Uint8Array(await (await get(file)).arrayBuffer())}
export async function pdf(id){
  common??=bytes('dados.bin').catch(e=>{common=null;throw e})
  const [base,part]=await Promise.all([common,bytes(id+'.bin')])
  const view=new DataView(part.buffer),n=view.getUint32(0,true),start=4+8*n
  if(!n||start>part.length)throw Error('Índice inválido')
  let size=0
  for(let i=0;i<n;i++)size+=view.getUint32(8+i*8,true)
  if(size>16000000)throw Error('Arquivo inválido')
  const result=new Uint8Array(size)
  let cursor=0
  for(let i=0;i<n;i++){
    const offset=view.getUint32(4+i*8,true),len=view.getUint32(8+i*8,true)
    const head=Math.min(len,Math.max(base.length-offset,0))
    if(head)result.set(base.subarray(offset,offset+head),cursor)
    const j=start+offset+head-base.length
    if(head<len){
      if(j+len-head>part.length)throw Error('PDF incompleto')
      result.set(part.subarray(j,j+len-head),cursor+head)
    }
    cursor+=len
  }
  if(new TextDecoder().decode(result.slice(0,5))!=='%PDF-')throw Error('PDF inválido')
  return result
}
export async function abrir(importar){
  if(document.getElementById('fpDialog'))return
  const data=await (await get('lista.json')).json()
  if(!document.getElementById('prontasBtn'))return
  if(!document.getElementById('fpStyle')){
    const link=document.createElement('link')
    link.id='fpStyle';link.rel='stylesheet';link.href=path+'galeria.css'
    document.head.append(link)
  }
  const dlg=document.createElement('dialog')
  dlg.id='fpDialog';dlg.setAttribute('aria-labelledby','fpTitle')
  dlg.innerHTML=`<header><div><h2 id="fpTitle">Fichas prontas</h2><p>Escolha um card para ver as habilidades e o estilo de jogo.</p></div><button type="button" id="fpClose" aria-label="Fechar">✕</button></header>
  <div class="fpTabs" role="tablist"><button type="button" role="tab" data-fptab="prontas" aria-selected="true" class="on">Fichas prontas</button><button type="button" role="tab" data-fptab="com" aria-selected="false">Da comunidade</button></div>
  <div class="fpBusca"><input type="search" placeholder="Personagem, origem ou habilidade" aria-label="Pesquisar" autofocus>
  <select aria-label="Classe"><option value="">Todas as classes</option></select>
  <select aria-label="Dificuldade estimada"><option value="">Dificuldade</option></select>
  <select aria-label="Revisão"><option value="">Todas as fichas</option><option value="ok">Sem alerta</option><option value="rev">Revisar</option></select></div>
  <div class="fpAviso" role="status"></div><div class="fpGrid"></div>`
  const q=s=>dlg.querySelector(s),[cl,diff,rev]=dlg.querySelectorAll('select'),grid=q('.fpGrid'),status=q('.fpAviso')
  for(const c of [...new Set(data.map(a=>a.cl))].sort())cl.add(new Option(c,c))
  for(const t of ['Fácil','Intermediária','Avançada','Indefinida'])diff.add(new Option(t,t))
  const norm=x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
  let busy=false,modo='prontas',com=null,comErro=''
  const sb=()=>window.PerdedoresSupabase&&window.PerdedoresSupabase.client
  async function carregarCom(){
    try{
      const c=sb();if(!c)throw Error('Sem conexão com o servidor')
      const {data:rows,error}=await c.from('public_characters').select('id,owner_name,name,summary,updated_at').order('updated_at',{ascending:false}).limit(300)
      if(error)throw error
      com=(rows||[]).map(r=>{const m=r.summary||{};return {pub:r.id,name:r.name||m.nome||'Personagem',cl:m.classe||'—',orig:[m.origem&&(m.origem+' · Nv. '+(m.nivel||0)),m.origem2&&(m.origem2+' · Nv. '+(m.nivel2||0))].filter(Boolean).join(' + ')||'Origem a definir',raca:m.raca||'',owner:r.owner_name||'Jogador',thumb:m.thumb||'',skills:Array.isArray(m.habs)?m.habs:[],data:r.updated_at}})
    }catch(e){console.warn(e);com=[];comErro='Não deu para carregar os personagens da comunidade agora.'}
    render()
  }
  function renderCom(){
    const search=norm(q('input').value.trim())
    grid.replaceChildren()
    if(!com){status.textContent='Carregando personagens da comunidade…';return}
    for(const d of com){
      if(cl.value&&cl.value.toLowerCase()!==String(d.cl).toLowerCase())continue
      if(!norm([d.name,d.orig,d.raca,d.owner,...d.skills].join(' ')).includes(search))continue
      const card=document.createElement('article')
      card.innerHTML=`<button type="button" class="fpCard" aria-expanded="false"><span class="fpArt"><strong></strong><span class="fpResumo"><span></span><b></b></span></span><span class="fpMeta"></span><span class="fpNome"></span><span class="fpOrig"></span><span class="fpNivel"></span></button><div class="fpBtns"><button type="button">Usar ficha</button></div>`
      const one=s=>card.querySelector(s)
      if(d.thumb){const im=document.createElement('img');im.alt='';im.loading='lazy';im.src=d.thumb;one('.fpArt').prepend(im)}
      else one('strong').textContent=d.name.split(/\s+/).slice(0,2).map(x=>x[0]).join('')
      one('.fpResumo span').textContent='Publicado por '+d.owner
      one('.fpResumo b').textContent=d.skills.join(' · ')||'Habilidades a definir'
      one('.fpMeta').textContent=d.cl+(d.raca?'  /  '+d.raca:'')
      one('.fpNome').textContent=d.name
      one('.fpOrig').textContent=d.orig
      one('.fpNivel').textContent='Por '+d.owner+(d.data?' · '+new Date(d.data).toLocaleDateString('pt-BR'):'')
      one('.fpCard').onclick=e=>{const b=e.currentTarget;b.setAttribute('aria-expanded',String(b.getAttribute('aria-expanded')!=='true'))}
      one('.fpBtns button').onclick=async()=>{
        if(busy)return
        if(typeof window.__abrirPublico!=='function'){status.textContent='Abra pela página inicial para usar esta ficha.';return}
        busy=true;status.textContent='Preparando '+d.name+'…'
        try{dlg.close();await window.__abrirPublico(d.pub)}catch(err){console.error(err);status.textContent='Falha ao abrir a ficha.'}finally{busy=false}
      }
      grid.append(card)
    }
    grid.scrollTop=0
    status.textContent=comErro||(grid.childElementCount?grid.childElementCount+' de '+com.length+' personagens publicados pelos jogadores. Usar faz uma cópia sua.':(com.length?'Nenhum personagem encontrado. Experimente outros filtros.':'Ninguém publicou personagens ainda. Publique o seu em “Seus personagens”.'))
  }
  function render(){
    if(modo==='com')return renderCom()
    const search=norm(q('input').value.trim())
    grid.replaceChildren()
    for(const d of data){
      if(cl.value&&cl.value!==d.cl||diff.value&&diff.value!==d.difficulty||rev.value&&rev.value!==(d.warning?'rev':'ok'))continue
      if(!norm([d.name,d.orig,d.weapon,d.ultimate,...d.skills].join(' ')).includes(search))continue
      const card=document.createElement('article')
      card.innerHTML=`<button type="button" class="fpCard" aria-expanded="false"><span class="fpArt"><strong></strong><span class="fpResumo"><span></span><b></b></span></span><span class="fpMeta"></span><span class="fpNome"></span><span class="fpOrig"></span><span class="fpNivel"></span></button><div class="fpNota"></div><div class="fpBtns"><button type="button">Usar ficha</button><button type="button">Baixar PDF</button></div>`
      const one=s=>card.querySelector(s)
      if(d.img){
        const im=document.createElement('img');im.alt='';im.loading='lazy';im.src=path+'img/'+d.id+'.webp';one('.fpArt').prepend(im)
      }else one('strong').textContent=d.name.split(/\s+/).slice(0,2).map(x=>x[0]).join('')
      one('.fpResumo span').textContent=d.tip
      one('.fpResumo b').textContent=d.skills.join(' · ')||d.weapon||'Habilidades a definir'
      one('.fpMeta').textContent=d.cl+'  /  '+d.id
      one('.fpNome').textContent=d.name
      one('.fpOrig').textContent=d.orig
      one('.fpNivel').textContent='Dificuldade · '+d.difficulty
      one('.fpNota').textContent=d.warning?'Revisar com o mestre · '+d.warning:''
      one('.fpCard').onclick=e=>{
        const btn=e.currentTarget
        btn.setAttribute('aria-expanded',String(btn.getAttribute('aria-expanded')!=='true'))
      }
      const [use,down]=card.querySelectorAll('.fpBtns button')
      async function choose(download){
        if(busy)return
        busy=true;grid.setAttribute('aria-busy','true')
        status.textContent='Preparando '+d.name+'…'
        try{
          const b=await pdf(d.id)
          if(!dlg.open)return
          const name=d.name.replace(/[^a-z0-9À-ÿ-]+/gi,'-')+'-'+d.id+'.pdf'
          if(download){
            const url=URL.createObjectURL(new Blob([b],{type:'application/pdf'}))
            const a=document.createElement('a');a.href=url;a.download=name;dlg.append(a);a.click();a.remove()
            setTimeout(()=>URL.revokeObjectURL(url),60000)
            status.textContent='Download solicitado · '+d.name
          }else{
            dlg.close()
            await importar(b,name)
          }
        }catch(err){console.error(err);status.textContent='Falha ao abrir a ficha. Verifique a conexão e tente novamente.'}
        finally{busy=false;grid.removeAttribute('aria-busy')}
      }
      use.onclick=()=>choose(false);down.onclick=()=>choose(true)
      grid.append(card)
    }
    grid.scrollTop=0
    status.textContent=grid.childElementCount?grid.childElementCount+' de '+data.length+' fichas · Dificuldade estimada. Cada código identifica uma versão.':'Nenhuma ficha encontrada. Experimente outros filtros.'
  }
  q('.fpBusca').oninput=render
  dlg.querySelectorAll('[data-fptab]').forEach(b=>b.onclick=()=>{
    modo=b.dataset.fptab
    dlg.querySelectorAll('[data-fptab]').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-selected',String(x===b))})
    diff.hidden=rev.hidden=modo==='com'
    q('#fpTitle').textContent=modo==='com'?'Da comunidade':'Fichas prontas'
    if(modo==='com'&&!com)carregarCom()
    render()
  })
  q('#fpClose').onclick=()=>dlg.close()
  dlg.onclose=()=>dlg.remove()
  document.body.append(dlg);render();dlg.showModal()
}
