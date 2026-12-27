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
check("return [b7.en.v,b7.forc,b7.orbMods.FOR,b7.orbMods.CON,orbBoss.mode(b7,'ESP'),orbBoss.mode(b7,'PDR')]",[20,6,5,7,'d','v'])
check("return [t7.hp.v,b7.esc,orbBoss.left(b7)]",[90,5,1])
ev("mMais(b7)")
p.click('[data-orb-test][data-mod="PDR"]')
check("return M.log.some(entry=>entry.t.includes('PDR')&&entry.t.includes('+15')&&entry.t.includes('/'))",True)
p.click(bar+'[data-skill="1"]');p.click('[data-act=enemyConfirm]')
check("return b7.en.v",5)
check("return [orbBoss.left(b7),orbBoss.spend(b7),atual().nome]",[0,False,'Deusa da Morte'])
check("b7.hp.v=1800;proximoTurno();proximoTurno();orbBoss.start(b7);return [atual().nome,b7.hp.v,orbBoss.left(b7),M.vez]",['Deusa da Morte',1820,2,2])
assert p.locator(bar+'[data-skill="1"]').is_disabled()
check("return [b7.en.v,orbBoss.left(b7)]",[5,2])
# V40: o domínio do inimigo bate em cada turno dele (este chefe tem 2 turnos por rodada): 90 → 80 (2º turno) → 70 (rodada 2)
check("proximoTurno();proximoTurno();proximoTurno();orbBoss.round(b7);return [M.rodada,t7.hp.v,b7.hp.v,orbBoss.left(b7)]",[2,70,1840,2])
check("return b7.en.v",5)
check("aplicarDano(b7,5000,null,'hp',false);return [b7.fase,b7.hp,b7.ca,b7.bossPower,orbBoss.cast(b7,[]),b7.ca,orbBoss.left(b7)]",[2,{'v':550,'m':550},22,None,'',28,1])
check("return [b7.en.v,b7.forc,b7.orbMods.FOR,b7.espirito]",[80,15,15,9])
ev('b7.hp.v=450;t7.bloq=0;render()')
def atacar():
 p.click(bar+'[data-skill=basic]')
 p.select_option('#aAlvo',ev("return t7.id"))
 p.click('[data-act=aBloq]')
 assert p.input_value('#aDano')=='2d6+4'
 p.fill('#aDano','5')
 p.click('[data-act=aConf]')
atacar()
check("return [b7.hp.v,t7.hp.v,orbBoss.left(b7)]",[470,65,0])
ev("proximoTurno();proximoTurno()")
atacar()
atacar()
check("executarAtaque0({de:b7.id,alvo:t7.id,acao:'basico',ok:true,dano:'5'});return [b7.hp.v,t7.hp.v,orbBoss.left(b7)]",[510,55,0])
check("M.rodada+=3;orbBoss.round(b7);return [b7.ca,!!b7.bossPower]",[22,False])
check("orbBoss.reset(b7);M.vez=0;const q=orbBoss.phase(b7);q.power='burst';q.heal='50';b7.hp.v=1800;orbBoss.cast(b7,[t7]);return [b7.hp.v,t7.hp.v,b7.esc,!!orbBoss.cast(b7,[t7])]",[1870,45,5,True])
check("b7.bossStages[1].turns=3;orbBoss.next(b7);const slots=()=>ordemAtual().filter(a=>a===b7).length;const n=slots();M.rodada++;return [n,slots()]",[2,3])
check("orbBoss.reset(b7);b7.bloq=7;orb.deal(t7,b7,10,{},0);orb.deal(t7,b7,10,{tipo:'Verdadeiro'},0);return b7.hp.v",1987)
check("M.vez=0;orbBoss.phase(b7).power='domain';orbBoss.cast(b7,[t7]);for(let j=0;j<3;j++){M.rodada++;M.vez=ordemAtual().indexOf(b7);M.vezId=b7.id;orbBoss.start(b7);orbBoss.start(b7);orbBoss.round(b7);orbBoss.round(b7)}return [t7.hp.v,!!b7.bossPower]",[15,False])
check("const p=orbBoss.phases({hp:150,cd:14})[0];return [p.hp,p.cd,p.turns,p.actions]",[150,14,1,1])

# Início dos turnos pela interface, alternando aliados e inimigos.
ev("""M.rodada=1;M.vez=0;M.livre=false;
window.d8=(ini,hp,sp,extra={})=>novoAliado({ini,hp:{m:40,v:hp},sp:{m:35,v:sp},...extra});
window.h8=d8(6,0,3,{esc:50});window.s8=d8(5,10,0,{pos:'tras'});
window.both8=d8(4,-3,-4);window.dead8=d8(3,-40,0);
window.end8=d8(2,-39,10);window.foe8=d8(1,0,1,{lado:'i'});
M.c=[d8(20,30,30,{lado:'i'}),d8(15,30,30),d8(12,30,30,{lado:'i'}),d8(10,30,30),h8,s8,both8,dead8,end8,foe8];
window.state8=()=>[h8.hp.v,s8.sp.v,both8.hp.v,both8.sp.v];render()""")
def advance():p.locator('[data-act=prox]').first.click()
advance()
one=ev("return state8()")
# a vez de um aliado na iniciativa é um Turno de aliado: quem está agravado ou em delírio perde 1d6 (livro)
assert all(1<=a-b<=6 for a,b in zip([0,0,-3,-4],one)),one
check("return [h8.esc,h8.sp.v,s8.hp.v,dead8.sp.v,!!morto(dead8),end8.hp.v,!!morto(end8),foe8.hp.v]",[40,3,10,0,True,-40,True,0])  # V40: escudo tem teto no HP máximo (40)
ev("const a=M.c[1];registrar(a,{cat:'principal'},{op:'ataque'});return 1")
two=ev("return state8()")
assert one==two,(one,two)  # a ação dentro da mesma vez não conta de novo
ev("const a=M.c[1];registrar(a,{cat:'extra'},{op:'ataque'});return 1")
three=ev("return state8()")
assert all(1<=a-b<=6 for a,b in zip(two,three)),(two,three)  # turno extra é outro turno
print('Energia, atributos, Agravado e Delírio OK',one,two,three)
assert not errors,errors
print('Fases, poderes, turnos, ações e regeneração OK')
b.close()
