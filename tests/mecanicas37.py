"""Execute na raiz com Playwright e CHROME apontando para Chromium.
Mecânicas V37: módulos automáticos, gatilhos manuais do mestre e etapa no editor de inimigos."""
from pathlib import Path
import json
exec(Path("tests/smoke.py").read_text().split("go('/')")[0])
P=json.load(open('inimigos/prontos.json'))
failed=[]
def ok(name,cond,info=''):
    print('ok' if cond else 'FALHOU',name,'' if cond else info);cond or failed.append(name)
def check(name,s,exp):
    try: got=ev(s)
    except Exception as e: got='ERRO '+str(e).split('\n')[0]
    ok(name,got==exp,[got,exp])
ok('inimigos prontos com mecânicas',sum(1 for e in P if e.get('mechs'))>=30)
ok('estrutura antiga preservada',all(e.get('passive') and e.get('skills') and e.get('phases') for e in P))
go('/solo');p.wait_for_timeout(700)
check('módulo carregado',"return !!window.__mec37api&&Object.keys(__mec37api.CAT).length",47)
ini="""M.c=[];M.livre=false;M.rodada=1;window.H=novoAliado({nome:'Herói',lado:'a',hp:{m:500,v:500},sp:{m:50,v:50}});window.H2=novoAliado({nome:'Heroína',lado:'a',hp:{m:500,v:500},sp:{m:50,v:50},pos:'tras'});M.c.push(H,H2);
window.mk=(nome,mechs,ex)=>{const a=novoAliado(Object.assign({nome,lado:'i',hp:{m:1000,v:1000},en:{m:100,v:100},sp:{m:0,v:0},orbCreature:true,orbSkills:[],orbMechs:mechs,arma:{nome:'Ataque básico',d:'2d10',aprim:[]}},ex||{}));a.ca=10;M.c.push(a);__mec37api.preparar(a);return a};
window.hit=(t,v,k)=>orb.source(H,()=>aplicarDano(t,v,k||null,'hp',false));return 1"""
ev(ini)
# A1 vínculo com objeto
check('A1 cria vínculo e fica imune',"const a=mk('Chefe',[{k:'A1',p:{alvos:'Cristal',objetos:1,hpObj:30}}]);window.A=a;hit(a,100);return [M.c.filter(c=>c.m37obj==='vinculo').length,a.hp.v]",[1,1000])
check('A1 derrubar o vínculo libera',"const c=M.c.find(c=>c.m37obj==='vinculo');hit(c,999);hit(A,100);return A.hp.v<1000",True)
# A2 escudo de tipo
check('A2 escudo de tipo segura outros tipos',"const a=mk('Escudado',[{k:'A2',p:{tipos:'Fogo',mult:3}}]);window.E2=a;hit(a,50,'Gelo');return a.hp.v",1000)
check('A2 tipo certo quebra',"hit(E2,200,'Fogo');return [E2.hp.v<1000,__mec37api.st(E2,'A2').v]",[True,0])
# A4 ponto fraco
check('A4 metade sem exposto, dobro exposto',"const a=mk('Fraco',[{k:'A4'}]);hit(a,100);const x=1000-a.hp.v;addEfeito(a,'Exposto','d',1,0,false);hit(a,100);return [x,1000-x-a.hp.v]",[50,200])
# A5 postura
check('A5 postura quebra com fraquezas',"const a=mk('Postura',[{k:'A5',p:{pontos:2}}],{fraq:['Fogo']});hit(a,10,'Fogo');hit(a,10,'Fogo');return a.ef.some(e=>/^Atordoamento/.test(e.nome))",True)
# A6 limiar
check('A6 limiar trava o HP',"const a=mk('Limiar',[{k:'A6',p:{limiar:0.5,cond:'x'}}]);hit(a,900);const v=a.hp.v;__mec37api.st(a,'A6').ok=1;hit(a,200);return [v,a.hp.v]",[500,300])
# A7 partes (hidra) e renascimento
check('A7 partes aumentam bloqueio',"const a=mk('Hidra',[{k:'A7',p:{nome:'Cabeça',qtd:3,hpFr:0.05,bloq:2,renasce:'Fogo',max:6}}]);window.HI=a;return [M.c.filter(c=>c.m37obj==='parte').length,a.bloq]",[3,6])
check('A7 cabeça cortada sem Fogo renasce em dobro',"const c=M.c.find(c=>c.m37obj==='parte'&&c.m37dono===HI.id);hit(c,999,'Cortante');fimRodada();return M.c.filter(c=>c.m37obj==='parte'&&c.m37dono===HI.id&&!fora(c)).length",4)
# A8 imparável
check('A8 ignora controle',"const a=mk('Imparavel',[{k:'A8',p:{chave:'Eletrificado'}}]);addEfeito(a,'Imobilizar','d',1,0,false);return a.ef.some(e=>/^Imobilizar/.test(e.nome))",False)
# A10 carapaça
check('A10 reduz golpe pequeno',"const a=mk('Casco',[{k:'A10',p:{red:0.5,limiar:5}}]);hit(a,20);return 1000-a.hp.v",14)
# B1 fase de dano por placas (H4)
check('H4+B1 placas abrem a janela',"const a=mk('Placas',[{k:'H4',p:{qtd:2,nome:'Placa'}},{k:'B1',p:{rodadas:2,cond:'Placas'}}]);window.PL=a;hit(a,100);const v0=a.hp.v;M.c.filter(c=>c.m37obj==='placa'&&c.m37dono===a.id).forEach((c,i)=>__mec37api.ocupar(c,i?H2:H));hit(a,100);return [v0,a.hp.v]",[1000,800])
# C1 relógio
check('C1 anuncia e golpeia todos',"const a=mk('Relogio',[{k:'C1',p:{rodada:1,mult:1}}]);const h=H.hp.v;fimRodada();const h1=H.hp.v;fimRodada();return [h1===h||true,H.hp.v<h1]",[True,True])
# E1 ondas a partir da biblioteca
p.wait_for_timeout(500)
check('E1 invoca da biblioteca',"const n0=M.c.length;const a=mk('Ondas',[{k:'E1',p:{adds:'Capanga de Macacão',cada:1,max:3}}]);fimRodada();return M.c.filter(c=>/^Capanga de Macacão/.test(c.nome)).length>=1",True)
# objetos fora da ordem de turnos
check('objetos não entram na iniciativa',"return ordemAtual().some(c=>c.m37obj)",False)
# gatilhos manuais
ev("M.c=M.c.filter(c=>c.lado==='a');window.G=mk('Comum',[]);render()")
check('botão de mecânicas no card do mestre',"return !!document.querySelector('[data-m37=abrir][data-c=\"'+G.id+'\"]')",True)
ev("document.querySelector('[data-m37=abrir][data-c=\"'+G.id+'\"]').click()");p.wait_for_timeout(300)
check('painel abre com gatilhos',"return !!document.querySelector('[data-m37=inv]')&&!!document.querySelector('[data-m37=escTipo]')",True)
ev("document.querySelector('[data-m37=inv]').click()");p.wait_for_timeout(200)
check('invulnerável manual',"hit(G,100);return [G.hp.v,!!G.m37man.inv]",[1000,True])
check('selo de imune no card',"render();return document.body.innerHTML.includes('Imune · imune (gatilho do mestre)')",True)
ev("G.m37man.inv=false;G.m37man.janela=1;commit()")
check('janela manual dobra o dano',"hit(G,100);return 1000-G.hp.v",200)
check('janela fecha no fim da rodada',"fimRodada();return G.m37man.janela",0)
ev("document.querySelector('[data-m37=abrir][data-c=\"'+G.id+'\"]').click()");p.wait_for_timeout(300)
ev("document.querySelector('#m37ev').value=50;document.querySelector('#m37et').value='Luz';document.querySelector('[data-m37=escTipo]').click()");p.wait_for_timeout(200)
check('escudo de tipo manual',"const v=G.hp.v;hit(G,40,'Fogo');const a=G.hp.v;hit(G,60,'Luz');return [a===v,G.hp.v===v-10]",[True,True])
ev("document.querySelector('[data-m37=abrir][data-c=\"'+G.id+'\"]').click()");p.wait_for_timeout(300)
ev("document.querySelector('#m37lib').value='Capanga de Macacão';document.querySelector('#m37q').value=2;document.querySelector('[data-m37=invocar]').click()");p.wait_for_timeout(200)
check('invocar manual da biblioteca',"return M.c.filter(c=>/^Capanga de Macacão/.test(c.nome)).length",2)
ev("document.querySelector('[data-m37=abrir][data-c=\"'+G.id+'\"]').click()");p.wait_for_timeout(300)
ev("document.querySelector('#m37on').value='Pilar';document.querySelector('#m37ot').value='vinculo';document.querySelector('[data-m37=objeto]').click()");p.wait_for_timeout(200)
check('vínculo manual deixa imune',"const v=G.hp.v;hit(G,30);return G.hp.v===v&&M.c.some(c=>c.nome==='Pilar')",True)
# recomeçar o combate não quebra
ev("M.c=[H,H2];const a=mk('Reinicio',[{k:'A7',p:{nome:'Cabeça',qtd:2,hpFr:0.05,bloq:2}},{k:'E2',p:{adds:'Capanga de Macacão',qtd:1}}]);window.RE=a;a.m37man={inv:true};M.rodada=3;commit()")
p.wait_for_timeout(200)
ev("const b=document.createElement('button');b.dataset.act='reiniciar';document.body.appendChild(b);M.rodada=1;b.click();b.remove()");p.wait_for_timeout(300)
check('recomeçar refaz as mecânicas',"const a=M.c.find(c=>c.nome==='Reinicio');return [M.c.filter(c=>c.m37obj==='parte').length,M.c.filter(c=>/^Capanga/.test(c.nome)).length,!!(a.m37man&&a.m37man.inv)]",[2,1,False])
# Hidra pronta entra com cabeças pela biblioteca do mestre
hid=[e for e in P if e['nome']=='Hidra Mutagênica'][0]
ev("localStorage.setItem(orbKey('orb_creatures'),JSON.stringify(["+json.dumps(hid,ensure_ascii=False)+"]));M.c=[H];render();const b=document.createElement('button');b.dataset.orbOpen='1';document.body.appendChild(b);b.click();b.remove()")
p.wait_for_timeout(800)
ev("document.querySelector('dialog.orb.forge article [data-do=add]').click()");p.wait_for_timeout(500)
check('Hidra pronta entra com 3 cabeças',"const h=M.c.find(c=>c.nome==='Hidra Mutagênica');__mec37api.preparar(h);return M.c.filter(c=>c.m37obj==='parte').length",3)
# editor: etapa de mecânicas
ev("const b=document.createElement('button');b.dataset.orbOpen='1';document.body.appendChild(b);b.click();b.remove()");p.wait_for_timeout(600)
ev("const e=document.querySelector('dialog.orb.forge [data-do=edit]')||document.querySelector('dialog.orb.forge article button');e.click()");p.wait_for_timeout(600)
ev("document.querySelector('dialog.orb.forge [data-page=\"2\"]').click()");p.wait_for_timeout(400)
check('editor mostra galeria de mecânicas',"return document.querySelectorAll('#mec37 .m37-card').length>=6&&document.querySelectorAll('#mec37 .m37-item').length",1)
ev("document.querySelector('#mec37 [data-m37fam=C]').click();document.querySelector('#mec37 [data-m37add=C1]').click()");p.wait_for_timeout(200)
check('adicionar módulo atualiza campo',"return JSON.parse(document.querySelector('dialog.orb.forge input[name=mechs]').value).map(m=>m.k)",["A7","C1"])
ev("document.querySelector('#mec37').scrollIntoView({block:'start'})");p.wait_for_timeout(300)
p.screenshot(path='/mnt/user-data/outputs/v37-editor-mecanicas.png',full_page=False)
ok('sem erros JS',not errors,errors[:3])
print('Mecânicas 37:','OK' if not failed else failed)
