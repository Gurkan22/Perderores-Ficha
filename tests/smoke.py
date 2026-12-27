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
go('/')
assert ev('return typeof orbFields==="function"&&typeof orbKey==="function"')
assert ev("return !document.getElementById('orbTools')&&!!document.querySelector('.card.conta #ps-account-login')")
p.click('#ps-account-login')
assert p.locator('.ps-auth-overlay').is_visible()
go('/')
ev("""HUB.db={};HUB.uid='abc';HUB.perfil={apelido:'Tiffany',icone:'kitsune'};HUB.T.conectando=false;HUB.podeEscrever=true;
Object.defineProperty(PerdedoresSupabase,'user',{value:{id:'abc'}});
localStorage.setItem('perdedores_personagens_v1','[{"id":"test"}]');
render();render();""")
assert ev("""return [document.querySelectorAll('.conta-eu [data-perfil]').length,!!document.querySelector('.conta-eu #ps-account-status'),!!document.querySelector('.home-alt [data-local-import]'),!!document.querySelector('.home-learn .pick[data-hqs]'),!!document.querySelector('.enemy-list [data-bestiario]')]""")==[1,True,True,True,True]
p.set_viewport_size({'width':390,'height':825})
assert ev('return document.body.scrollWidth<=390')
p.click('.enemy-list [data-bestiario]')
p.wait_for_url('**/?fichas=inimigos');p.wait_for_timeout(1200)
assert ev("return document.getElementById('root').shadowRoot.querySelectorAll('article').length>=70")
go('/')
p.click('[data-hqs]')
p.wait_for_url('**/biblioteca/')
p.set_viewport_size({'width':1320,'height':850})
print('Navegação integrada OK')
go('/solo')
assert ev("""return fichaDeV({Texto16:'Caio',ORIGEM:'Mago Ígneo',Classe:'Duelista',_base_ESP:10,'NOME ARMA':'Soqueira de Bronze',DANO:17,DANOextra:3,ELEMENTO:'Gelo',_slots:[{i:1,nome:'Geada',tipo:'Dano',elem:'Gelo',D:20,QA:1,U:0,fx:[],mudou:true},{i:4,nome:'Bênção',tipo:'Buff',fx:[{id:0,q:2}],QA:1,mudou:true}]},null).then(a=>[a.arma.d,a.arma.elem,a.habs[0].d,a.habs[0].custo,a.habs[1].u,a.habs[1].desc])""")==[20,'Gelo',20,19,2,'Aplica [Aumento de dano I] por 2 rodadas.']
ev("""M.c=[];M.rodada=1;M.vez=0;M.livre=false;window.a1=novoAliado({orig:[{id:'magoigneo'}],nome:'Ana',ficha:true,supNome:'Catedral',sup:{v:10,m:10},ini:18,habs:[{nome:'Fogo',tipo:'Dano',d:10,custo:7,desc:''},{nome:'Volta',tipo:'Ressurreição',c:2,custo:8}]});window.a2=novoAliado({lado:'i',nome:'Alvo',ini:10,hp:{v:200,m:200}});window.a3=novoAliado({nome:'Aliado',hp:{v:15,m:100}});M.c=[a1,a2,a3];render();mSuprema(a1)""")
result=ev("""for(const [k,v] of Object.entries({D:10,C:4,S:6,Buff:'Aumento de dano I',Debuff:'Envenenamento I'}))document.getElementById('orb'+k).value=v;for(const [i,t] of [a2,a3].entries())document.querySelector('[name=orb'+i+'][value="'+t.id+'"]').checked=true;document.querySelector('[data-act=supAtiva]').click();return [a2.hp.v,a3.hp.v,a3.esc,a2.ef.length,a3.ef.length]""")
print('Domínio',result);assert result==[190,19,6,1,1]
result=ev("""mHab(a1,0);document.querySelector('#hAlvos input').checked=true;const p=rolarHab();executarHab(p);return [a1.en.v,a1.mom.v,custoHab(a1,a1.habs[0]),p.alvos[0].ok,a2.hp.v]""")
print('Custo e acerto',result);assert result==[0,0,0,True,180]
result=ev("""let result=[];for(let i=0;i<3;i++){fimRodada();orb.round();result.push([M.rodada,!!a1.exMag,a2.hp.v,a3.hp.v,a3.esc,emDominio(a1)])}return result""")
print('Rodadas',result);assert result==[[2,False,170,23,9,True],[3,False,160,27,10,True],[4,False,160,27,5,True]]
# V40: duração conta por ciclo a partir da vez de quem ativou; sem passar a vez, o domínio cai uma rodada depois
result=ev("""fimRodada();orb.round();return [M.rodada,!!a1.exMag,emDominio(a1)]""")
print('Fim do domínio',result);assert result==[5,True,False]
assert ev("""a3.hp.v=0;mHab(a1,1);return [UI.modal().includes('Aliado'),UI.modal().includes('Ana'),UI.hab.qa]""")==[True,False,2]
result=ev("""UI.modal=null;const npc=novoAliado({lado:'i',nome:'NPC'});M.c.push(npc);pcNovo(npc);orb.source(npc,()=>aplicarDano(a1,25,null,'hp',false));orb.source(a1,()=>aplicarDano(npc,25,null,'hp',false));const hp=a1.hp.v;orb.source(a2,()=>aplicarDano(a1,12,null,'hp',false));render();return [a1.pcMix.v,npc.hp.v,hp,a1.hp.v,!!M.pc,npc.pcAtivo]""")
print('PC e HP',result);assert result==[12,12,50,38,False,True]
p.locator('.topo .ctl [data-orb-open]').click()
p.locator('[data-do=new]').click();p.fill('input[name=nome]','Vulto');p.click('[data-page="1"]');p.click('[data-page="2"]');p.fill('textarea[name=notes]','privado');p.click('[data-do=skill]');p.fill('input[name=name]','Corte');p.fill('input[name=cost]','0');p.click('#skills details summary');p.select_option('select[name=kind]','Dano');p.fill('input[name=value]','8');p.click('dialog button[type=submit]')
p.fill('#orbList input','2');p.click('dialog [data-do=add]')
assert ev("return M.c.slice(-2).map(t=>[t.nome,t.hp.v,t.notes])")==[['Vulto 01',60,None],['Vulto 02',60,None]]
ev('M.vez=ordemAtual().indexOf(M.c.at(-1));render();mVer(M.c.at(-1))')
p.click('.modal .acoes.inl [data-skill="0"]');p.check('#enemyTargets input[value="'+ev("return a1.id")+'"]');p.click('[data-act=enemyConfirm]');assert ev("return a1.hp.v")==30
print('Inimigos OK')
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
p.locator('.topo [data-orb-wide]').filter(has_text='Tela cheia').first.evaluate('(b)=>b.click()')
p.wait_for_timeout(200)
assert ev("return document.body.classList.contains('orbWide')")
go('/hq/index.html?2')
p.click('#next');p.click('#mode');p.wait_for_timeout(330);assert ev("return [document.querySelector('#pg').value,localStorage.getItem('hq-esmeralda-2'),document.querySelectorAll('img').length]")==['2','2',62]
go('/hq/index.html?2');assert p.input_value('#pg')=='2'
go('/hq/index.html?1');assert p.input_value('#pg')=='1'

# Exercita o editor, a entrada por ficha salva e a fila serializada do jogador.
go('/')
assert ev('return getComputedStyle(document.getElementById("ps-account-status")).position')=='static'
assert ev("""S.F={vals:{}};livroOrigem=()=>({id:'magoigneo',arvore:[]});document.body.insertAdjacentHTML("beforeend",'<div id="newqa">'+pSupNovo()+'</div>');ligarSup();return document.querySelectorAll('#orbBuff').length""")==1
p.fill('#supEfeito','Causa 10 de dano e cura 4 HP. Dá 6 de escudo, Aumento de dano I e Envenenamento I por 2 rodadas.')
assert ev("return [S.sup.orb.buff,S.sup.orb.debuff,S.sup.orb.dur]")==['Aumento de dano I','Envenenamento I',2]
p.click('[data-group=d]')
p.fill('.fxMenu input','queimadura')
p.click('.fxResults [data-fx="Queimadura II"]')
assert ev("return S.sup.orb.debuff.includes('Queimadura II')")
p.click('.fxChosen [data-fx="Queimadura II"]')
assert not ev("return S.sup.orb.debuff.includes('Queimadura II')")
p.click('[data-infer]')
p.add_init_script("window.__MESA__={mesa:'abc',mestre:'gm'}");go('/solo')
ev("""M.c=[];M.rodada=1;M.vez=0;M.livre=false;P={};MODO='db';meuId='uid';souMestre=false;DB={doc:()=>({set:async o=>window.sent=clone(o)})};FICHAS=[{id:'f',vf:{Texto16:'Lua',ORIGEM:'Mago Ígneo',NIVELORIGEMTEXTO:10,Classe:'Defensor',_base_CONST:'12',HP:0,_dom:{tipo:'dominio',nome:'Luar',efeito:'Causa 10 de dano e cura 4 HP. Dá 6 de escudo, Aumento de dano I e Envenenamento I por 2 rodadas.'}}}];document.body.insertAdjacentHTML('beforeend','<button data-hubficha="f">Ficha</button>');document.querySelector('[data-hubficha]').click()""")
p.wait_for_function('()=>!!window.sent')
assert ev('return [meu().hp.v,meu().hp.m,!!morto(meu()),!!fora(meu())]')==[64,64,False,False]
assert ev('const t=clone(meu());t.hp.v=0;orb.restore(t,FICHAS);return t.hp.v')==0
assert ev('const t=clone(meu());t.hp={m:0,v:0};orb.restore(t,FICHAS);return t.hp.v')==64
assert ev("""window.foe=novoAliado({nome:'Alvo',lado:'i',hp:{v:100,m:100}});M.c=[foe];foe.ini=99;meu().ini=3;render();return atual()===foe && !!document.querySelector('.domainStrip [data-act=sup][data-c=p_uid]')""")
p.set_viewport_size({'width':390,'height':810})
p.click('.domainStrip [data-act=sup]')
assert ev('const d=document.querySelector("#orbDomain");return d.scrollWidth<=d.clientWidth+1')
p.check('[name=orb0][value="'+ev("return foe.id")+'"]')
ev("render()")
assert p.is_checked('[name=orb0][value="'+ev("return foe.id")+'"]')
p.check('[name=orb1][value=p_uid]')
p.click('#orbDomain [data-act]')
p.wait_for_timeout(200)
assert ev("return sent.mesas.abc.ped[0].d.op")=='dominio'
assert ev("""souMestre=true;meuId='gm';JOGS={uid:sent.mesas.abc};montarP();lerPedidos();aplicarAuto();return [foe.hp,P.uid.esc,P.uid.orbDom?.pulses,UI.pedidos]""")==[{'m':100,'v':90},6,1,[]]
assert ev("""let a=[];for(let i=0;i<3;i++){montarP();fimRodada();commit();a.push([foe.hp.v,P.uid.esc,P.uid.orbDom?.pulses,P.uid.exMag])}return a""")==[[80,9,2,None],[70,10,3,None],[70,5,3,None]]  # V40: duração por ciclo, o domínio cai uma rodada depois sem passar a vez
assert ev("""montarP();fimRodada();commit();return [P.uid.orbDom?.pulses,P.uid.exMag]""")==[None,True]
assert ev('const x=orb.config({supDesc:"Não causa 20 de dano. Aplica Queimadura II por 2 rodadas."});return [x.d,x.debuff,x.dur]')==['','Queimadura II',2]
assert ev('const x=orb.config({supDesc:"Causa 2d6 + 4 de dano de fogo e recupera 3 de HP."});return [x.d,x.c,x.elem]')==['2d6+4','3','Fogo']
print("Ficha antiga, alvos, pedido e reconexão simulada OK")
assert not errors,errors
p.add_init_script("window.__MESA__={mesa:'abc',mestre:'gm'}")
go('/solo')
ev("""MODO='db';souMestre=true;meuId='gm';DB={doc:()=>({set:async()=>{}})};M.chat=[];M.livre=true;window.bus=[];ROOM={emit:async(qaSol,e)=>bus.push(e),on:()=>{}};window.qaLua=novoAliado({nome:'Lua',cd:10});window.qaSol=novoAliado({nome:'Sol',lado:'i',ca:11});M.vez=0;M.c=[qaLua,qaSol];render();UI.atk={de:qaLua.id,alvo:qaSol.id,acao:'basico'};rolarAtaque()""")
p.wait_for_timeout(150)
ev("UI.atk={de:qaLua.id,alvo:qaSol.id,acao:'basico'};rolarEsquiva()")
p.wait_for_timeout(140)
p.click('[data-reacab]');p.click('[data-emoji="🔥"]')
p.wait_for_timeout(100)
msgs=ev('return M.chat')
assert len(msgs)==3
assert ev("return bus.filter(v=>v.rol||v.reac).length")==3
go('/solo')
ev("meuId='p1';souMestre=false;MODO='db';M.chat=[];render()")
p.evaluate("""a=>{M.chat=a.map(x=>({...x,t:Date.now()}));render();render()}""",msgs)
assert ev("return [orb.pendingRolls.length,document.querySelectorAll('.reac-voo').length]")==[1,1]
p.evaluate("a=>a.forEach(m=>mostrarFx(m.fx))",msgs)
assert ev("return [orb.pendingRolls.length,document.querySelectorAll('.reac-voo').length]")==[1,1]
p.wait_for_timeout(1560)
assert 'esquiva' in p.locator('#rolFx').inner_text().lower()
assert not errors,errors
print("Ataque, esquiva e emoji OK")
b.close()
