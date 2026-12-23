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
  <div class="fpBusca"><input type="search" placeholder="Personagem, origem ou habilidade" aria-label="Pesquisar" autofocus>
  <select aria-label="Classe"><option value="">Todas as classes</option></select>
  <select aria-label="Dificuldade estimada"><option value="">Dificuldade</option></select>
  <select aria-label="Revisão"><option value="">Todas as fichas</option><option value="ok">Sem alerta</option><option value="rev">Revisar</option></select></div>
  <div class="fpAviso" role="status"></div><div class="fpGrid"></div>`
  const q=s=>dlg.querySelector(s),[cl,diff,rev]=dlg.querySelectorAll('select'),grid=q('.fpGrid'),status=q('.fpAviso')
  for(const c of [...new Set(data.map(a=>a.cl))].sort())cl.add(new Option(c,c))
  for(const t of ['Fácil','Intermediária','Avançada','Indefinida'])diff.add(new Option(t,t))
  const norm=x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
  let busy=false
  function render(){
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
  q('#fpClose').onclick=()=>dlg.close()
  dlg.onclose=()=>dlg.remove()
  document.body.append(dlg);render();dlg.showModal()
}
