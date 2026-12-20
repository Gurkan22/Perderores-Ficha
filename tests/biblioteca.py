"""Biblioteca (contos e HQs) com um Supabase simulado no navegador.
Rode na raiz do projeto com CHROME apontando para um Chromium local.
Precisa de: tests/fixtures (gerados na hora em /tmp/libt) e pdfjs-dist em PDFJS_LOCAL (pasta legacy/build)."""
from playwright.sync_api import sync_playwright
import os, sys, json, subprocess
base = 'http://localhost'
PDFJS = os.getenv('PDFJS_LOCAL', '/home/claude/npmx/node_modules/pdfjs-dist/legacy/build')
FIX = '/tmp/libt'
SHOTS = os.getenv('SHOTS', '')
falhas = []

MOCK = r"""
(function(){
const db={lib_historias:[],lib_capitulos:[],profiles:[{id:'u1',apelido:'Igor'}]};
const files=new Map();let seq=0;const now=()=>new Date(Date.now()+(seq++)*1000).toISOString();
const cfg=window.__LIBCFG__||{};const user=cfg.user===null?null:{id:cfg.uid||'u1',email:'igor@x.com',user_metadata:{nickname:'Igor'}};
window.__LIBDB__=db;window.__LIBFILES__=files;
function Q(t){this.t=t;this.f=[];this.o=null;this.op='select';this.v=null;this.one=0;this.cols='*'}
Q.prototype.select=function(c){this.cols=c||'*';if(this.op==='select')this.op='select';this.ret=1;return this};
Q.prototype.order=function(c,o){this.o=[c,(o||{}).ascending!==false];return this};
Q.prototype.eq=function(c,v){this.f.push([c,v]);return this};
Q.prototype.insert=function(v){this.op='insert';this.v=v;return this};
Q.prototype.update=function(v){this.op='update';this.v=v;return this};
Q.prototype.delete=function(){this.op='delete';return this};
Q.prototype.single=function(){this.one=2;return this};
Q.prototype.maybeSingle=function(){this.one=1;return this};
Q.prototype.then=function(ok,no){return Promise.resolve().then(()=>this.run()).then(ok,no)};
Q.prototype.run=function(){
 if(cfg.semTabela&&/^lib_/.test(this.t))return{data:null,error:{message:'relation "public.'+this.t+'" does not exist',code:'42P01'}};
 const T=db[this.t];const m=r=>this.f.every(([c,v])=>r[c]===v);let rows;
 const uid=user&&user.id;
 if(this.op==='insert'){if(!uid)return{error:{message:'new row violates row-level security policy'}};const r=Object.assign({id:'id'+(seq++),criado_em:now(),atualizado_em:now(),banner:null,imagem:null,pdf:null,sinopse:'',texto:''},this.v);
   if(this.t==='lib_capitulos'){const h=db.lib_historias.find(x=>x.id===r.historia);if(!h||h.autor!==uid)return{error:{message:'new row violates row-level security policy'}};h.atualizado_em=now()}
   T.push(r);rows=[r]}
 else if(this.op==='update'){rows=T.filter(m);if(rows.some(r=>r.autor!==uid))return{error:{message:'new row violates row-level security policy'}};rows.forEach(r=>{Object.assign(r,this.v);r.atualizado_em=now()})}
 else if(this.op==='delete'){rows=T.filter(m);if(rows.some(r=>r.autor!==uid))return{error:{message:'permission denied'}};rows.forEach(r=>{T.splice(T.indexOf(r),1);if(this.t==='lib_historias')db.lib_capitulos=db.lib_capitulos.filter(c=>c.historia!==r.id)});return{data:null,error:null}}
 else{rows=T.filter(m);if(this.o){const[c,a]=this.o;rows=rows.slice().sort((x,y)=>(x[c]>y[c]?1:x[c]<y[c]?-1:0)*(a?1:-1))}}
 let out=rows.map(r=>{if(this.cols==='*')return JSON.parse(JSON.stringify(r));const o={};this.cols.split(',').forEach(k=>{k=k.trim();o[k]=r[k]===undefined?null:r[k]});return JSON.parse(JSON.stringify(o))});
 if(this.one===2)return out.length===1?{data:out[0],error:null}:{data:null,error:{message:'expected one row'}};
 if(this.one===1)return{data:out[0]||null,error:null};
 return{data:out,error:null}};
const storage={from:b=>({
 upload:async(p,blob,o)=>{if(cfg.semBucket)return{error:{message:'Bucket not found'}};if(!uid())return{error:{message:'not authorized'}};if(p.split('/')[0]!==uid())return{error:{message:'new row violates row-level security policy'}};files.set(p,{blob,url:URL.createObjectURL(blob),tipo:o&&o.contentType});return{data:{path:p},error:null}},
 getPublicUrl:p=>({data:{publicUrl:files.has(p)?files.get(p).url:'/x/'+p}}),
 remove:async ps=>{ps.forEach(p=>files.delete(p));return{data:ps,error:null}},
 list:async pasta=>({data:[...files.keys()].filter(k=>k.startsWith(pasta+'/')).map(k=>({name:k.slice(pasta.length+1)})),error:null})})};
function uid(){return user&&user.id}
const client={from:t=>new Q(t),storage,auth:{getSession:async()=>({data:{session:user?{user}:null}})}};
window.PerdedoresSupabase={ready:Promise.resolve(),client,user,token:async()=>null};
document.addEventListener('DOMContentLoaded',()=>{const w=document.getElementById('ps-account-widget');w&&(w.innerHTML=user?'<span class="ps-account-name">Igor</span><button>Sair</button>':'<button id="ps-account-login">Entrar</button>')});
})();
"""

def check(nome, obtido, esperado):
    ok = obtido == esperado
    print(('ok  ' if ok else 'FALHOU ') + nome + ('' if ok else f'  obtido={obtido!r} esperado={esperado!r}'))
    if not ok: falhas.append(nome)

pw = sync_playwright().start()
b = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--disable-gpu'])

def pagina(cfg, vw=420, vh=900):
    p = b.new_page(viewport={'width': vw, 'height': vh})
    errs = []
    p.on('pageerror', lambda e: errs.append(e.stack[:300]))
    def route(r):
        url = r.request.url
        if url.startswith('blob:'): return r.continue_()
        if 'supabase-js' in url: return r.fulfill(body='', content_type='application/javascript')
        if url.startswith(base + '/pdfjs/'):
            return r.fulfill(path=os.path.join(PDFJS, url.split('?')[0].split('/pdfjs/')[1]), content_type='application/javascript')
        if not url.startswith(base + '/'): return r.abort()
        path = url.split('?')[0][len(base) + 1:]
        if path == 'supabase-client.js':
            return r.fulfill(body='window.__LIBCFG__=' + json.dumps(cfg) + ';window.__PDFJS_BASE__="/pdfjs/";' + MOCK, content_type='application/javascript')
        if not path or path.endswith('/'): path += 'index.html'
        if os.path.isfile(path): return r.fulfill(path=path)
        return r.fulfill(status=404, body='')
    p.route('**/*', route)
    p.set_default_timeout(8000)
    p.goto(base + '/biblioteca/', wait_until='domcontentloaded')
    p.wait_for_selector('.hero', timeout=8000)
    return p, errs

ev = lambda p, s: p.evaluate('()=>{' + s + '}')

# 1. sem conta
p, errs = pagina({'user': None})
check('sem conta: convite para entrar', ev(p, "return [!!document.querySelector('[data-entrar]'),!document.querySelector('a[href=\"#/nova\"]')]"), [True, True])
check('HQs oficiais aparecem', ev(p, "return [...document.querySelectorAll('h2.camp')].map(h=>h.textContent.trim())"), ['HQs oficiais'])
p.goto(base + '/biblioteca/#/nova'); p.wait_for_timeout(200)
check('sem conta não abre o formulário', ev(p, "return !!document.querySelector('#fH')"), False)
p.close()

# 2. publicar um conto com capítulos
p, errs = pagina({'uid': 'u1'})
p.click('a[href="#/nova"]')
p.fill('#hCamp', 'Era de Bronze'); p.fill('#hTit', 'Perséfone'); p.fill('#hSin', 'A filha da colheita desce ao submundo.')
p.click('#salvar'); p.wait_for_timeout(200)
check('conto sem banner é recusado', ev(p, "return document.querySelector('#stF').textContent"), 'Contos precisam de uma imagem de banner.')
p.set_input_files('#hBan', FIX + '/banner.png')
p.click('#salvar'); p.wait_for_function("location.hash.endsWith('/novo')")
h = ev(p, "return __LIBDB__.lib_historias[0]")
check('história gravada com autor e banner', [h['campanha'], h['titulo'], h['tipo'], h['autor'], h['autor_nome'], h['banner'].startswith('u1/' + h['id'] + '/banner-')], ['Era de Bronze', 'Perséfone', 'conto', 'u1', 'Igor', True])
check('banner comprimido em JPEG', ev(p, "const f=[...__LIBFILES__.values()][0];return [f.tipo,f.blob.size<1.7e6]"), ['image/jpeg', True])
textos = ['Era uma vez **Perséfone**.\n\nEla colhia *flores* no campo.\n\n---\n\n## O chamado\n\nO chão se abriu.', 'Hades esperava.', 'A volta.']
for i, t in enumerate(textos):
    if i: p.goto(base + '/biblioteca/#/h/' + h['id'] + '/novo'); p.wait_for_selector('#fC')
    p.fill('#cTit', ['O campo', 'O submundo', 'A primavera'][i])
    p.fill('#cTxt', t)
    if i == 0: p.set_input_files('#cImg', FIX + '/cap.png')
    p.click('#salvar'); p.wait_for_selector('.leitor #texto p', timeout=8000)
check('capítulos numerados em ordem', ev(p, "return __LIBDB__.lib_capitulos.map(c=>[c.titulo,c.ordem])"), [['O campo', 1], ['O submundo', 2], ['A primavera', 3]])
c1 = ev(p, "return __LIBDB__.lib_capitulos[0].id")
p.goto(base + '/biblioteca/#/h/' + h['id'] + '/c/' + c1); p.wait_for_selector('#texto strong')
check('texto formatado (negrito, itálico, pausa, subtítulo)', ev(p, "const t=document.querySelector('#texto');return [t.querySelector('strong').textContent,t.querySelector('em').textContent,!!t.querySelector('hr'),t.querySelector('h3').textContent,t.querySelectorAll('p').length]"), ['Perséfone', 'flores', True, 'O chamado', 3])
check('imagem do capítulo no topo', ev(p, "return !!document.querySelector('.ilustra img[src^=\"blob:\"]')"), True)
check('navegação entre capítulos', ev(p, "return [...document.querySelectorAll('.navcap a')].map(a=>a.textContent.trim())"), ['← Capítulos', 'O submundo →'])
if SHOTS: p.screenshot(path=SHOTS + '/lib-leitor.png', full_page=False)
p.click('.navcap a.btn:not(.sec)'); p.wait_for_function("document.querySelector('.leitor h1')&&document.querySelector('.leitor h1').textContent==='O submundo'")
ev(p, "localStorage.removeItem('lib-lido-'+__LIBDB__.lib_capitulos[2].id);return 1")
p.goto(base + '/biblioteca/#/h/' + h['id']); p.wait_for_selector('.caps')
check('marca lidos e oferece continuar', ev(p, "return [document.querySelectorAll('.cap .lido').length,document.querySelector('.acoes .btn').textContent]"), [2, 'Continuar: A primavera'])
p.click('[data-sobe]:not([disabled]) >> nth=1'); p.wait_for_timeout(300)
check('reordenar: o 3 sobe para 2', ev(p, "return [...document.querySelectorAll('.cap .t b')].map(b=>b.textContent)"), ['O campo', 'A primavera', 'O submundo'])
if SHOTS: p.screenshot(path=SHOTS + '/lib-historia.png', full_page=True)

# editar e apagar capítulo
c3 = ev(p, "return __LIBDB__.lib_capitulos.find(c=>c.titulo==='O submundo').id")
p.goto(base + '/biblioteca/#/h/' + h['id'] + '/c/' + c3 + '/editar'); p.wait_for_function("document.querySelector('#cTxt')&&!document.querySelector('#cTxt').disabled")
check('edição carrega o texto salvo', ev(p, "return document.querySelector('#cTxt').value"), 'Hades esperava.')
p.fill('#cTxt', 'Hades esperava no trono.'); p.click('#salvar'); p.wait_for_selector('.leitor #texto p')
check('edição salva', ev(p, "return document.querySelector('#texto').textContent"), 'Hades esperava no trono.')
p.goto(base + '/biblioteca/#/h/' + h['id'] + '/c/' + c3 + '/editar'); p.wait_for_selector('#apagarC')
p.once('dialog', lambda d: d.accept()); p.click('#apagarC'); p.wait_for_selector('.caps')
check('apagar capítulo renumera o resto', ev(p, "return __LIBDB__.lib_capitulos.map(c=>[c.titulo,c.ordem]).sort((a,b)=>a[1]-b[1])"), [['O campo', 1], ['A primavera', 2]])

# 3. HQ em PDF
p.goto(base + '/biblioteca/#/nova'); p.wait_for_selector('#fH')
p.fill('#hCamp', 'era de bronze'); p.fill('#hTit', 'Crônicas de Bronze'); p.check('input[name=tipo][value=hq]')
p.click('#salvar'); p.wait_for_function("location.hash.endsWith('/novo')")
check('campanha igual junta na mesma pasta', ev(p, "return __LIBDB__.lib_historias.map(h=>h.campanha)"), ['Era de Bronze', 'Era de Bronze'])
p.click('#salvar'); p.wait_for_timeout(150)
check('HQ sem PDF é recusada', ev(p, "return document.querySelector('#stF').textContent"), 'Escolha o PDF da HQ.')
p.set_input_files('#cPdf', FIX + '/hq.pdf'); p.click('#salvar')
p.wait_for_selector('#paginas canvas', timeout=15000); p.wait_for_timeout(800)
check('leitor de HQ desenha as páginas do PDF', ev(p, "return [document.querySelector('#pgInfo').textContent,document.querySelectorAll('#paginas canvas').length>=2]"), ['3 páginas', True])
p.click('[data-z="+"]')
check('zoom da HQ', ev(p, "return document.querySelector('#zv').textContent"), '125%')
if SHOTS: p.screenshot(path=SHOTS + '/lib-hq.png')
p.goto(base + '/biblioteca/#/'); p.wait_for_selector('.cardh')
check('início agrupa por campanha', ev(p, "return [...document.querySelectorAll('h2.camp')].map(h=>h.firstChild.textContent.trim())"), ['Era de Bronze', 'HQs oficiais'])
p.click('[data-f=hq]')
check('filtro HQs', ev(p, "return [...document.querySelectorAll('.cardh b')].map(b=>b.textContent)"), ['Crônicas de Bronze', 'Era de Esmeralda'])
p.click('[data-f=todos]'); p.fill('#busca', 'perséf')
check('busca', ev(p, "return [...document.querySelectorAll('.cardh b')].map(b=>b.textContent)"), ['Perséfone'])
p.fill('#busca', '')
if SHOTS: p.screenshot(path=SHOTS + '/lib-inicio.png', full_page=True)

# apagar história leva os arquivos junto
hq = ev(p, "return __LIBDB__.lib_historias.find(h=>h.tipo==='hq').id")
p.goto(base + '/biblioteca/#/h/' + hq); p.wait_for_selector('#apagarH')
p.once('dialog', lambda d: d.accept()); p.click('#apagarH'); p.wait_for_function("location.hash==='#/'")
check('apagar história remove capítulos e arquivos', ev(p, "return [__LIBDB__.lib_historias.length,__LIBDB__.lib_capitulos.length,[...__LIBFILES__.keys()].filter(k=>k.includes('" + hq + "')).length]"), [1, 2, 0])
check('sem erros de página', errs, [])
p.close()

# 4. outra pessoa não edita
p, errs = pagina({'uid': 'u2'})
ev(p, "__LIBDB__.lib_historias.push({id:'hx',autor:'u1',autor_nome:'Igor',campanha:'Era de Bronze',titulo:'Alheia',tipo:'conto',sinopse:'',banner:null,criado_em:'2026-01-01',atualizado_em:'2026-01-01'});return 1")
p.evaluate("()=>location.reload()"); p.wait_for_selector('.hero')
ev(p, "__LIBDB__.lib_historias.push({id:'hx',autor:'u1',autor_nome:'Igor',campanha:'Era de Bronze',titulo:'Alheia',tipo:'conto',sinopse:'',banner:null,criado_em:'2026-01-01',atualizado_em:'2026-01-01'});__lib.hist=__LIBDB__.lib_historias;return 1")
p.goto(base + '/biblioteca/#/h/hx'); p.wait_for_timeout(200)
check('leitor de outra pessoa não vê botões de edição', ev(p, "return [!!document.querySelector('#apagarH'),!!document.querySelector('a[href$=\"/novo\"]')]"), [False, False])
p.goto(base + '/biblioteca/#/h/hx/editar'); p.wait_for_timeout(200)
check('nem abre a edição pela URL', ev(p, "return !!document.querySelector('#fH')"), False)
p.close()

# 5. Supabase sem a migração
p, errs = pagina({'uid': 'u1', 'semTabela': True})
check('aviso quando falta rodar a migração', ev(p, "return /migration_r16_biblioteca\\.sql/.test(document.querySelector('.aviso').innerHTML)"), True)
p.close()

b.close(); pw.stop()
print('falhas:', len(falhas))
sys.exit(1 if falhas else 0)
