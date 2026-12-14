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
  s=s[:s.index('<script>window.__cp=')]+'<script>window.orbMesa=true;document.head.appendChild(document.createElement("style")).textContent=document.getElementById("css-mesa").textContent;document.getElementById("root").innerHTML=\'<div id="app"></div>\';let j=document.createElement("script");j.textContent=document.getElementById("js-mesa").textContent;document.body.appendChild(j)</script>'+s[s.index('<script src="/mods/tools.js">'):]
  return r.fulfill(body=s,content_type='text/html')
 if os.path.isfile(path):return r.fulfill(path=path)
 return r.fulfill(status=404,body='{}')
p.route('**/*',route)
p.set_default_timeout(6000)
def go(x):
 p.goto(base+x,wait_until='domcontentloaded');p.wait_for_timeout(360);print(x)
def ev(s):return p.evaluate('()=>{'+s+'}')
go('/')
assert ev('return typeof orbFields==="function"&&typeof orbKey==="function"')
go('/solo')
ev("""M.c=[];M.rodada=1;M.vez=0;M.livre=false;window.a1=novoAliado({orig:[{id:'magoigneo'}],nome:'Ana',ficha:true,supNome:'Catedral',sup:{v:10,m:10},ini:18,habs:[{nome:'Fogo',tipo:'Dano',d:10,custo:7,desc:''},{nome:'Volta',tipo:'Ressurreição',c:2,custo:8}]});window.a2=novoAliado({lado:'i',nome:'Alvo',ini:10,hp:{v:200,m:200}});window.a3=novoAliado({nome:'Aliado',hp:{v:15,m:100}});M.c=[a1,a2,a3];render();mSuprema(a1)""")
result=ev("""for(const [k,v] of Object.entries({D:10,C:4,S:6,Buff:'Aumento de dano I',Debuff:'Envenenamento I'}))document.getElementById('orb'+k).value=v;for(const [i,t] of [a2,a3].entries())document.querySelector('[name=orb'+i+'][value="'+t.id+'"]').checked=true;document.querySelector('[data-act=supAtiva]').click();return [a2.hp.v,a3.hp.v,a3.esc,a2.ef.length,a3.ef.length]""")
print('Domínio',result);assert result==[190,19,6,1,1]
result=ev("""mHab(a1,0);document.querySelector('#hAlvos input').checked=true;const p=rolarHab();executarHab(p);return [a1.en.v,a1.mom.v,custoHab(a1,a1.habs[0]),p.alvos[0].ok,a2.hp.v]""")
print('Custo e acerto',result);assert result==[0,0,0,True,180]
result=ev("""let result=[];for(let i=0;i<3;i++){fimRodada();orb.round();result.push([M.rodada,!!a1.exMag,a2.hp.v,a3.hp.v,a3.esc,emDominio(a1)])}return result""")
print('Rodadas',result);assert result==[[2,False,170,23,9,True],[3,False,160,27,10,True],[4,True,160,27,5,False]]
assert ev("""a3.hp.v=0;mHab(a1,1);return [UI.modal().includes('Aliado'),UI.modal().includes('Ana'),UI.hab.qa]""")==[True,False,2]
result=ev("""UI.modal=null;const npc=novoAliado({lado:'i',nome:'NPC'});M.c.push(npc);pcNovo(npc);orb.source(npc,()=>aplicarDano(a1,25,null,'hp',false));orb.source(a1,()=>aplicarDano(npc,25,null,'hp',false));const hp=a1.hp.v;orb.source(a2,()=>aplicarDano(a1,12,null,'hp',false));render();return [a1.pcMix.v,npc.hp.v,hp,a1.hp.v,!!M.pc,npc.pcAtivo]""")
print('PC e HP',result);assert result==[12,12,50,38,False,True]
p.locator('#orbTools [data-orb-open]').click()
p.locator('[data-do=new]').click();p.fill('input[name=nome]','Vulto');p.fill('textarea[name=notes]','privado');p.click('[data-do=skill]');p.fill('input[name=name]','Corte');p.select_option('select[name=kind]','Dano');p.fill('input[name=value]','8');p.click('dialog button[type=submit]')
p.fill('#orbList input','2');p.click('dialog [data-do=add]')
assert ev("return M.c.slice(-2).map(t=>[t.nome,t.hp.v,t.notes])")==[['Vulto 01',60,None],['Vulto 02',60,None]]
ev('mVer(M.c.at(-1))')
p.locator('[data-orb-actions]').last.click();p.locator('dialog input[type=checkbox]').first.check();p.click('dialog [data-go]');assert ev("return a1.hp.v")==30
print('Criaturas OK')
ev("""M.vez=0;M.rodada=1;M.livre=false;M.c=[];window.mageQa=novoAliado({nome:'Bruma',id:'p_x',dono:'x',ini:2,orig:[{id:'magoigneo',nivel:10}],supNome:'Bruma',supDesc:'Consome toda a energia restante e dura 3 rodadas. No início de cada rodada, o efeito garantido causa 3d6 de dano e cura 15 de hp e cria um escudo 5 de hp.',habs:[{nome:'Volta',tipo:'Ressurreição',c:1,custo:3}]});P.x=mageQa;window.foeQa=novoAliado({nome:'Oponente',lado:'i',ini:1,hp:{v:200,m:200}});M.c=[foeQa];render()""")
assert ev("const c=orb.config(mageQa);return [c.d,c.c,c.s]")==['3d6','15','5']
assert ev("""UI.pedidos=[{pid:'test',op:'dominio',alvo:mageQa.id,de:mageQa.id,data:{d:'12',c:'1',s:'5',rounds:3,freq:2,ids:[[foeQa.id],[mageQa.id]]}}];aplicarAuto();return [foeQa.hp.v,mageQa.esc,mageQa.en.v,mageQa.extra,mageQa.extraN,UI.pedidos.length]""")==[176,10,0,True,1,0]
assert ev("""const d=classificar(mageQa,{op:'hab',hab:{i:0}});registrar(mageQa,d);let r=[];for(let i=0;i<3;i++){let x=classificar(mageQa,{op:'ataque'});r.push(x.cat||'blocked');if(x.cat)registrar(mageQa,x)}return r""")==['extra','extra','blocked']
assert ev("""return [orb.effects({desc:'Não aplica Queimadura I.'}).length,orb.effects({desc:'Queimadura I por 3 rodadas.'})[0].dur,orb.effects({desc:'Imune a Queimadura I.'}).length]""")==[0,3,0]
assert ev("""const x=novoAliado({nome:'Extra',pos:'tras',habs:[{nome:'ar',tipo:'Ataque Extra',u:2}]});M.c.push(x);const test={op:'hab',hab:{i:0}};const y=classificar(x,test);registrar(x,y,test);const z=classificar(x,test);registrar(x,z,test);return [y.cat,z.cat,!!classificar(x,test).motivo]""")==['ataque-extra','ataque-extra',True]
assert ev("""return fichaDeV({Texto16:"Antagonista",ORIGEM:"Mago Ígneo",HP:150,PC:32,PM:8,ENERRGIA:30,SP:20,HABILIDADE1:"Atacar",DANO1:13,Tipo1:"Dano",_dom:{tipo:'dominio',nome:'Campo',sel:{'Cura 1':1}}},null).then(h=>[h.ficha,h.orbPC,h.orbPM,h.habs[0].d,h.orbSheet.nome])""")==[True,32,8,13,'Campo']
print('Fila local, retaguarda, ficha e efeitos OK')
result=ev("""const f=novoAliado({nome:'Invocador',pos:'tras',habs:[{tipo:'Invocacao',nome:'Vinha',custo:3,u:1,s:10,qa:2,desc:'Aumento de dano I por 2 rodadas. Envenenamento I por 2 rodadas.'}]});M.c.push(f);const fx=orb.effects(f.habs[0]);executarHab0({de:f.id,i:0,alvos:[{id:f.id,ok:true},{id:foeQa.id,ok:true}],efs:fx});return [f.invs.length,f.ef.map(x=>x.nome),foeQa.ef.map(x=>x.nome),agirInv(f.invs[0],f,false)]""")
print('Invocação',result)
assert result[0]==1 and 'Aumento de dano I' in result[1] and 'Envenenamento' in result[2] and not result[3]
assert ev("""const m=novoAliado({supDesc:'habilidades continuam custando energia',orig:[{id:'magoigneo'}]});M.c.push(m);m.orbDraft={...orb.config(m),ids:[[],[]],fx:[]};orb.start(m,'Troca');return custoHab(m,{tipo:'Dano',custo:8})""")==8
p.locator('#orbTools button').last.evaluate('(b)=>b.click()')
p.wait_for_timeout(200)
assert ev("return document.body.classList.contains('orbWide')")
go('/hq/index.html?2')
p.click('#next');p.click('#mode');p.wait_for_timeout(330);assert ev("return [document.querySelector('#pg').value,localStorage.getItem('hq-esmeralda-2'),document.querySelectorAll('img').length]")==['2','2',62]
go('/hq/index.html?2');assert p.input_value('#pg')=='2'
go('/hq/index.html?1');assert p.input_value('#pg')=='1'
assert not errors,errors
print('HQs OK')
b.close()
