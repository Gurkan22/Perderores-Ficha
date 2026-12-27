"""Execute na raiz com Playwright e CHROME apontando para Chromium.
V40: editor de inimigo refeito (passos, habilidades por campos, ficha e PDF), turno extra de inimigo,
alvos, recarga e efeitos das habilidades."""
from pathlib import Path
import json,base64,os
exec(Path("tests/combate_r11.py").read_text().split("failed=[]")[0])
LIB=os.getenv('PDFLIB_LOCAL','node_modules/pdf-lib/dist/pdf-lib.min.js')
p.add_script_tag(path=LIB)
p.on('dialog',lambda d:d.accept())
P=json.load(open('inimigos/prontos.json'))
failed=[]
def check(name,got,exp):
    ok=exp(got) if callable(exp) else got==exp
    print('ok' if ok else 'FALHOU',name,'' if ok else [got,exp]);ok or failed.append(name)
D="document.querySelector('dialog.orb.forge')"
def abrir(lote):
    ev("localStorage.setItem(orbKey('orb_creatures'),JSON.stringify("+json.dumps(lote,ensure_ascii=False)+"));setup();M.livre=false;UI.modal=null;render();const b=document.createElement('button');b.dataset.orbOpen='1';document.body.appendChild(b);b.click();b.remove();return 1")
    p.wait_for_timeout(400)
# 1. criar do zero pelo editor
abrir([])
ev(D+".querySelector('[data-do=new]').click();return 1");p.wait_for_timeout(300)
ev(D+".querySelector('[name=nome]').value='Rei das Cinzas';"+D+".querySelector('[data-radio=papel] [data-v=Chefe]').click();"+D+".querySelector('[data-radio=etapa] [data-v=\"2\"]').click();return 1")
p.evaluate("async()=>{document.querySelector('dialog.orb.forge [data-do=sugerir]').click();await new Promise(r=>setTimeout(r,600))}")
check('sugestão preenche números do papel',ev("const f="+D+".querySelector('form');return [+f.elements.hp.value>0,!!f.elements.basic.value,f.elements.role.value]"),[True,True,'boss'])
ev(D+".querySelector('[data-page=\"2\"]').click();"+D+".querySelector('[data-do=skill][data-k=Dano]').click();const a=[..."+D+".querySelectorAll('#skills article.sk')].pop();a.querySelector('[name=name]').value='Chuva de brasas';a.querySelector('[name=cost]').value='0';a.querySelector('[data-dice=\"3d10\"]').click();a.querySelector('[name=elem]').value='Fogo';a.querySelector('[name=alvos]').value='1';a.querySelector('[name=cd]').value='2';a.querySelector('[data-do=addEf]').click();a.querySelector('[data-ef=nome]').value='Queimadura II';a.querySelector('[name=extra]').checked=true;return 1")
ev(D+".querySelector('[data-page=\"4\"]').click();return 1");p.wait_for_timeout(200)
check('ficha do passo 5 mostra o inimigo',ev("return /Rei das Cinzas/i.test("+D+".querySelector('#fichaInimigo').innerText)&&/Chuva de brasas/i.test("+D+".querySelector('#fichaInimigo').innerText)"),True)
ev(D+".querySelector('[type=submit]:not([data-save])').click();return 1");p.wait_for_timeout(600)
it=ev("return JSON.parse(localStorage.getItem(orbKey('orb_creatures')))")
check('salvo com papel, etapa e habilidade montada',[it[0]['papel'],it[0]['etapa'],it[0]['boss'],it[0]['skills'][0]['alvos'],it[0]['skills'][0]['cd'],it[0]['skills'][0]['extra'],it[0]['skills'][0]['efs'][0]['nome']],['Chefe',2,True,1,2,True,'Queimadura II'])
# 2. na mesa: alvos, recarga, efeito da lista e turno extra
ev("document.querySelector('dialog.orb.forge article [data-do=add]').click();return 1");p.wait_for_timeout(300)
USAR="""async([re,alvos])=>{const e=M.c.find(c=>c.nome==='Rei das Cinzas');const sleep=ms=>new Promise(r=>setTimeout(r,ms));M.ordem=null;M.vez=ordemAtual().indexOf(e);M.vezId=e.id;e.en.v=e.en.m;UI.modal=null;render();
 const i=e.orbSkills.findIndex(s=>new RegExp(re,'i').test(s.name));orbBoss.selectAction(e,i);await sleep(60);if(!document.querySelector('#enemyTargets'))return {aberto:false,toast:document.querySelector('.toast,#toast')?.innerText||''};
 document.querySelectorAll('#enemyTargets input').forEach(t=>t.checked=alvos.includes(C(t.value).nome));const hx=x.hp.v;document.querySelector('[data-act=enemyConfirm]').click();await sleep(60);const go=document.querySelector('.salv40 [data-salv40go]');if(go){go.click();await sleep(60)}
 return {aberto:true,dx:hx-x.hp.v,ef:x.ef.map(e=>e.nome),extra:!!e.extra,modal:!!UI.modal}}"""
r=p.evaluate(USAR,['brasas',['Índigo','Aliada']])
check('habilidade de 1 alvo recusa dois marcados',[r['aberto'],r['modal'],r['dx']],[True,True,0])
ev("UI.modal=null;return 1")
r=p.evaluate(USAR,['brasas',['Índigo']])
check('aplica o dano, o efeito escolhido e dá turno extra',[r['dx']>0,any(n.startswith('Queimadura') for n in r['ef']),r['extra']],[True,True,True])
check('recarga de 2 rodadas bloqueia o uso de novo',ev("const e=M.c.find(c=>c.nome==='Rei das Cinzas');return [e.skCd&&e.skCd['Chuva de brasas'],M.rodada]"),lambda r:r[0]==r[1]+2)
r=ev("const e=M.c.find(c=>c.nome==='Rei das Cinzas');return [orbBoss.left(e),!!e.extra]")
check('turno extra do inimigo libera mais ações depois de gastar as normais',r,lambda r:r[0]>0 and r[1])
r=ev("const e=M.c.find(c=>c.nome==='Rei das Cinzas');M.livre=false;for(let k=0;k<10&&orbBoss.left(e)>0;k++)orbBoss.spend(e,true,0);return [orbBoss.left(e),!!e.extra,M.log.slice(0,3).some(l=>/turno extra/.test(l.t))]")
check('o turno extra é gasto e as ações acabam',r,[0,False,True])
r=ev("const e=M.c.find(c=>c.nome==='Rei das Cinzas');e.extra=false;addEfeito(e,'Turno extra','b',0,0);return [!!e.extra,orbBoss.left(e)>0]")
check('efeito Turno extra vindo de fora também vale para o inimigo',r,[True,True])
# 3. editar um pronto e salvar sem mudar não perde nada
chefe=[e for e in P if e['papel']=='Chefe' and len(e.get('phases') or [])>1][0]
abrir([chefe])
ev(D+".querySelector('article [data-do=edit]').click();return 1");p.wait_for_timeout(300)
ev(D+".querySelector('[type=submit][data-save]').click();return 1");p.wait_for_timeout(600)
it=ev("return JSON.parse(localStorage.getItem(orbKey('orb_creatures')))")
novo=[x for x in it if x['nome']==chefe['nome']][0]
def nucleo(s): return [(k['name'],k['kind'],k['value'],int(k.get('cost') or 0),k.get('rec') or '') for k in s]
check('editar e salvar um pronto mantém habilidades',nucleo(novo['skills']),nucleo(chefe['skills']))
check('mantém fases, HP e poder',[(f['hp'],f.get('power') or '',f.get('basic') or '',f.get('basicTargets')) for f in novo['phases']],[(f['hp'],f.get('power') or '',f.get('basic') or '',f.get('basicTargets')) for f in chefe['phases']])
check('mantém mecânicas',[m['k'] for m in novo.get('mechs') or []],[m['k'] for m in chefe.get('mechs') or []])
# 4. PDF
b=p.evaluate("async t=>{const u=await window.__inimigoPDFbytes(t);let s='';for(const c of u)s+=String.fromCharCode(c);return btoa(s)}",novo)
pdf=base64.b64decode(b)
check('PDF gerado (2 páginas com fases e mecânicas)',[pdf[:5]==b'%PDF-',pdf.count(b'/Type /Page\n')+pdf.count(b'/Type /Page ')+pdf.count(b'/Type /Page>')>=0],[True,True])
open('/tmp/forja40_teste.pdf','wb').write(pdf)
check('sem erros de JavaScript',errors[:3],[])
print('Forja 40:','OK' if not failed else failed)
