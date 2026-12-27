"""Execute na raiz com Playwright e CHROME apontando para um Chromium local."""
from playwright.sync_api import sync_playwright
import os,re,sys
base='http://localhost'
pw=sync_playwright().start()
b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--disable-gpu'])
p=b.new_page(viewport={'width':1320,'height':850})
errors=[]
p.on('pageerror',lambda e:errors.append(e.stack[:370]))
def route(r):
 url=r.request.url
 if not url.startswith(base+'/'):return r.abort()
 path=url.split('?')[0][len(base)+1:]
 if not path or path.endswith('/'):path+='index.html'
 if path=='solo':
  s=open('index.html').read()
  s=s[:s.index('<script>window.__cp=')]+'<script>window.orbMesa=true;document.head.appendChild(document.createElement("style")).textContent=document.getElementById("css-mesa").textContent;document.getElementById("root").innerHTML=\'<div id="app"></div>\';let j=document.createElement("script");j.textContent=document.getElementById("js-mesa").textContent;document.body.appendChild(j)</script>'+s[re.search(r'<script src="/mods/tools\.js\?v=\d+">',s).start():]
  return r.fulfill(body=s,content_type='text/html')
 if os.path.isfile(path):return r.fulfill(path=path)
 return r.fulfill(status=404,body='{}')
p.route('**/*',route)
p.set_default_timeout(6000)
def go(x):
 p.goto(base+x,wait_until='domcontentloaded');p.wait_for_timeout(360);print(x)
def ev(s):return p.evaluate('()=>{'+s+'}')
go('/solo')
p.click('.topo [data-orb-open]');p.click('[data-do=new]')
print(errors)

# V40: editor em passos — antes de agir num campo, abre o passo e os detalhes onde ele está
def _revela(sel):
    p.evaluate("""s=>{const d=document.querySelector('dialog.orb.forge[open]');if(!d)return;let e;try{e=d.querySelector(s)}catch(x){return}if(!e)return;const sec=e.closest('section[data-step]');if(sec&&sec.hidden){const b=d.querySelector('.steps [data-page="'+sec.dataset.step+'"]')||d.querySelector('[data-page="'+sec.dataset.step+'"]');b&&b.click()}let x=e.closest('details');while(x){x.open=true;x=x.parentElement&&x.parentElement.closest('details')}}""",sel)
for _n in ['fill','check','select_option','click','press']:
    _o=getattr(p,_n)
    setattr(p,_n,(lambda o:(lambda sel,*a,**k:(_revela(sel),o(sel,*a,**k))[1]))(_o))
def fill(k,v):p.fill('dialog [name="'+k+'"]',str(v))
fill('nome','Deusa da Morte');p.click('[data-radio=papel] [data-v=Chefe]');p.click('[data-page="1"]')
fill('en',50);fill('forc',5);fill('dest',4);fill('constituicao',8);fill('int',11);fill('espirito',0);fill('poder',15)
p.click('[data-attr-step=forc][data-delta="1"]')
assert p.input_value('[name=forc]')=='6'
fill('phaseName','O véu');fill('hp',2000);fill('turns',2);fill('actions',2);fill('regen',20);fill('ca',18);fill('cd',16)
fill('basic','2d6+4')
p.fill('#stageCount','2');p.press('#stageCount','Tab');fill('phaseName','A última noite');fill('hp',550);fill('en',80);fill('forc',15);fill('espirito',9);fill('ca',22)
p.select_option('[name=regenOn]','attack');p.select_option('[name=power]','form');fill('powerName','Ascensão');fill('powerCost',0);fill('armor',6)
p.click('[data-phase="0"]')
p.select_option('[name=power]','domain');fill('powerName','Catedral do Fim');fill('powerCost',30);fill('strike',10);fill('shield',5)
print('ui',errors,ev("return document.querySelector('[name=hp]').value"))
if os.getenv('PREVIEW'):
 p.set_viewport_size(dict(width=1440,height=2450))
 p.locator('dialog[open]').evaluate("d=>d.scrollTop=0")
 p.locator('dialog[open]').screenshot(path='../../Inimigo-Atributos.png')
p.set_viewport_size(dict(width=390,height=844));assert ev("const e=document.querySelector('dialog[open]');return e.clientWidth===e.scrollWidth")
if os.getenv('PREVIEW'):
 p.locator('.enemyAttrs').scroll_into_view_if_needed()
 p.locator('dialog[open]').screenshot(path='../../Inimigo-Celular.png')
p.set_viewport_size(dict(width=1320,height=850))
p.click('[data-page="2"]');p.click('[data-do=skill][data-k=Narrativa]');fill('cost',15);fill('name','Grito');fill('desc','A noite cai.');p.click('dialog [type=submit]')
print('save',errors,p.locator('#orbMsg').text_content())
p.click('[data-do=add]')
print(ev("""window.b7=M.c.at(-1);window.t7=novoAliado({nome:'Luz',ini:14,hp:{m:100,v:100}});M.c=[b7,t7,novoAliado({ini:10}),novoAliado({ini:2})];M.livre=false;M.vez=0;M.rodada=1;b7.ini=18;render();return [b7.fase,b7.fases,b7.hp,b7.orbSkills,b7.bossStages.map(x=>[x.hp,x.power]),ordemAtual().map(x=>x.nome),document.querySelector('.bossSummary')?.textContent]"""))
print(errors)
bar='.painel .topo-acoes .acoes.inl '
print('barra',p.locator(bar.strip()).all_text_contents(),errors)
if os.getenv('R9'):
 for w,h in [(390,844),(1320,850)]:
  p.set_viewport_size(dict(width=w,height=h))
  p.wait_for_timeout(220)
  p.screenshot(path='/tmp/turn'+str(w)+'.png')
p.click(bar+'[data-skill=power]')
p.check('#enemyTargets input[value="'+ev("return t7.id")+'"]')
p.click('[data-act=enemyConfirm]')
def check(js,want):
 got=ev(js)
 assert got==want,(js,got,want)

# R15: o jogador recebe a mesa sem as fases futuras do chefe; a ordem de turnos tem que bater com a do mestre.
r=ev("""
const redact=c=>{const el=JSON.parse(JSON.stringify(c));if(el.lado!=='i')return el;['baseSkills','orbSkills','orbPassive','notas','nota'].forEach(k=>delete el[k]);if(Array.isArray(el.bossStages)){const f=el.fase||1;el.bossStages=el.bossStages.map((s,i)=>i===f-1?JSON.parse(JSON.stringify({turns:s.turns,actions:s.actions,phaseName:s.phaseName})):{})}return el};
const out=[];
for(const vez of [0,1,2,3,4]){M.vez=vez;
 const mestre=ordemAtual().map(a=>a.nome), atMestre=atual()&&atual().nome, sum=orbBoss.summary(b7);
 const orig=M.c; M.c=orig.map(redact);
 const ok=JSON.stringify(mestre)===JSON.stringify(ordemAtual().map(a=>a.nome))&&atMestre===(atual()&&atual().nome)&&sum===orbBoss.summary(M.c[0]);
 M.c=orig; out.push(ok);}
return out""")
b.close();pw.stop()
assert all(r), r
print("Ordem de turnos do jogador igual à do mestre OK")
