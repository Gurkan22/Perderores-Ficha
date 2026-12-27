"""Execute na raiz com Playwright e CHROME apontando para Chromium.
V40: habilidade "Só efeito" aplica efeitos e turno extra; editar inimigo salvo atualiza quem já está em campo;
mecânicas de invocação escolhem da lista (seus inimigos + bestiário); tela Novo combatente reorganizada."""
from pathlib import Path
exec(Path("tests/combate_r11.py").read_text().split("failed=[]")[0])
p.on('dialog',lambda d:d.accept())
failed=[]
def check(name,got,exp):
    ok=exp(got) if callable(exp) else got==exp
    print('ok' if ok else 'FALHOU',name,'' if ok else [got,exp]);ok or failed.append(name)
D="document.querySelector('dialog.orb.forge')"
ev("localStorage.setItem(orbKey('orb_creatures'),JSON.stringify([{id:'meu-capanga',nome:'Capanga de Teste',hp:30,skills:[]}]));setup();M.livre=false;UI.modal=null;render();const b=document.createElement('button');b.dataset.orbOpen='1';document.body.appendChild(b);b.click();b.remove();return 1")
p.wait_for_timeout(400)
ev(D+".querySelector('[data-do=new]').click();return 1");p.wait_for_timeout(300)
ev(D+".querySelector('[name=nome]').value='Tudo';"+D+".querySelector('[data-page=\"2\"]').click();"+D+".querySelector('[data-do=skill][data-k=Narrativa]').click();const a=[..."+D+".querySelectorAll('#skills article.sk')].pop();a.querySelector('[name=name]').value='tudo';a.querySelector('[name=cost]').value='0';a.querySelector('[name=alvos]').value='6';a.querySelector('[data-do=addEf]').click();a.querySelector('[data-ef=nome]').value='Envenenamento III';a.querySelector('[data-ef=dur]').value='2';a.querySelector('[data-ef=st]').value='3';a.querySelector('[name=extra]').checked=true;return 1")
# mecânica de escolta: escolher da lista
ev(D+".querySelector('[data-page=\"3\"]').click();"+D+".querySelector('[data-m37fam=E]').click();"+D+".querySelector('[data-m37add=E2]').click();return 1");p.wait_for_timeout(150)
check('seletor de adds com seus inimigos e bestiário',ev("const s="+D+".querySelector('[data-m37pick]');return s?[...s.querySelectorAll('optgroup')].map(g=>g.label.split(' ·')[0]):null"),lambda r:r and r[0]=='Seus inimigos' and 'Bestiário' in r[1:])
ev("const s="+D+".querySelector('[data-m37pick]');s.value='Capanga de Teste';s.dispatchEvent(new Event('change',{bubbles:true}));return 1");p.wait_for_timeout(150)
p.wait_for_timeout(800)
ev("const s="+D+".querySelector('[data-m37pick]');const o=[...s.querySelectorAll('optgroup[label^=Bestiário] option')][0];s.value=o.value;s.dispatchEvent(new Event('change',{bubbles:true}));return 1");p.wait_for_timeout(150)
check('dois adds escolhidos viram etiquetas',ev("return [..."+D+".querySelectorAll('.m37-chip')].length"),2)
ev(D+".querySelector('.m37-chip [data-m37rm]').click();return 1");p.wait_for_timeout(100)
check('etiqueta removível',ev("return [..."+D+".querySelectorAll('.m37-chip')].length"),1)
ev("const s="+D+".querySelector('[data-m37pick]');s.value='Capanga de Teste';s.dispatchEvent(new Event('change',{bubbles:true}));return 1");p.wait_for_timeout(150)
ev(D+".querySelector('[type=submit][data-save]').click();return 1");p.wait_for_timeout(600)
it=ev("return JSON.parse(localStorage.getItem(orbKey('orb_creatures'))).find(x=>x.nome==='Tudo')")
check('escolta salva com nomes da lista',[m['k'] for m in it['mechs']]+[it['mechs'][0]['p']['adds'].split(', ')[-1]],['E2','Capanga de Teste'])
ev("[..."+D+".querySelectorAll('article')].find(a=>/Tudo/.test(a.textContent)).querySelector('[data-do=add]').click();return 1");p.wait_for_timeout(300)
check('escolta entra com o inimigo da sua lista',ev("return M.c.filter(c=>/^Capanga de Teste/.test(c.nome)).length"),lambda n:n>=1)
r=p.evaluate("""async()=>{const e=M.c.find(c=>c.nome==='Tudo');const sleep=ms=>new Promise(r=>setTimeout(r,ms));M.ordem=null;M.vez=ordemAtual().indexOf(e);M.vezId=e.id;UI.modal=null;render();
 orbBoss.selectAction(e,0);await sleep(80);document.querySelectorAll('#enemyTargets input').forEach(t=>t.checked=C(t.value).lado!==e.lado);document.querySelector('[data-act=enemyConfirm]').click();await sleep(80);const go=document.querySelector('.salv40 [data-salv40go]');if(go){go.click();await sleep(60)}
 return [x.ef.some(f=>/^Envenenamento/.test(f.nome)),!!e.extra]}""")
check('Só efeito aplica o efeito da lista e o turno extra',r,[True,True])
# editar o inimigo salvo atualiza a cópia em campo
ev("const b=document.createElement('button');b.dataset.orbOpen='1';document.body.appendChild(b);b.click();b.remove();return 1");p.wait_for_timeout(300)
ev("[..."+D+".querySelectorAll('article')].find(a=>/Tudo/.test(a.textContent)).querySelector('[data-do=edit]').click();return 1");p.wait_for_timeout(300)
ev(D+".querySelector('[data-page=\"2\"]').click();"+D+".querySelector('#skills article.sk [name=name]').value='tudo renovado';return 1")
ev(D+".querySelector('[type=submit][data-save]').click();return 1");p.wait_for_timeout(600)
check('cópia em campo recebe a habilidade editada',ev("const e=M.c.find(c=>c.nome==='Tudo');return [e.orbSkills[0].name,M.log.some(l=>/atualizada em 1 combatente/.test(l.t))]"),['tudo renovado',True])
ev("const d="+D+";d&&d.open&&d.close();return 1")
# tela Novo combatente
ev("UI.modal=null;render();mEditar(null,true);return 1");p.wait_for_timeout(250)
check('Novo combatente: cartões para trazer pronto',ev("return [...document.querySelectorAll('.n40-cards .n40-card b')].map(b=>b.textContent)"),lambda l:l[:2]==['Bestiário e seus inimigos','Ler ficha em PDF'])
check('lado escrito como com/contra os jogadores',ev("return [...document.querySelectorAll('.n40-seg .b')].map(b=>[b.dataset.v,b.getAttribute('aria-pressed')])"),[['a','false'],['i','true']])
check('nome padrão segue o lado',ev("return document.getElementById('fNome').value"),'Inimigo')
ev("document.querySelector('.n40-seg .n40-a').click();return 1");p.wait_for_timeout(200)
check('trocar para aliado continua organizado',ev("return [document.querySelectorAll('.n40').length,document.querySelector('.n40-seg [aria-pressed=true]').dataset.v,document.getElementById('fNome').value]"),[1,'a','Aliado'])
ev("document.getElementById('fNome').value='Guarda';document.querySelector('.n40-seg .n40-i').click();return 1");p.wait_for_timeout(200)
ev("UI.modal=null;render();mEditar(null,true);return 1");p.wait_for_timeout(200)
n=ev("return M.c.length")
ev("document.getElementById('fNome').value='Sentinela';const b=[...document.querySelectorAll('.modal button,.caixa button')].find(b=>/entrar no combate/i.test(b.textContent));b.click();return 1");p.wait_for_timeout(250)
check('entrar no combate cria inimigo',ev("const c=M.c.find(c=>c.nome==='Sentinela');return c?[c.lado,M.c.length]:null"),['i',n+1])
check('sem erros de JavaScript',errors[:3],[])
print('Novo 40:','OK' if not failed else failed)
