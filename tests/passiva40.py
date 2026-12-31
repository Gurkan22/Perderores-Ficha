"""Execute na raiz com Playwright e CHROME apontando para Chromium (pdf-lib local em PDFLIB_LOCAL).
V40: assistente de passiva com etapas Ideia/Ativação/Custo/Alvos/Efeito/Revisão, abas e cartões de efeito."""
from pathlib import Path
import os
src=Path("tests/smoke.py").read_text().split("go('/')")[0]
LIB=os.getenv('PDFLIB_LOCAL','node_modules/pdf-lib/dist/pdf-lib.min.js')
src=src.replace(" if not url.startswith(base+'/'):return r.abort()"," if 'pdf-lib' in url: return r.fulfill(path=LIB,content_type='application/javascript')\n if not url.startswith(base+'/'):return r.abort()")
exec(src)
go('/');p.wait_for_timeout(600);p.click('#usarV10');p.wait_for_function("typeof S!=='undefined'&&!!S.F&&!!window.__passiva40",timeout=20000)
failed=[]
def check(name,s,exp):
    try: got=ev(s)
    except Exception as e: got='ERRO '+str(e).split('\n')[0]
    ok=exp(got) if callable(exp) else got==exp
    print('ok' if ok else 'FALHOU',name,'' if ok else [got,exp]);ok or failed.append(name)
ev("try{tourFechar&&tourFechar()}catch(e){};setV('ORIGEM','Mercenário');setV('XPORIGEM','500');recalcular();const s=S.slots[0];Object.assign(s,{nome:'Sangue Quente',tipo:'Passiva',H:0,narr:'x',mudou:true});window.PS=s;S.passo=PASSOS.findIndex(a=>a[0]==='hab');pasDe(PS).wz=0;S.edit=PS;render()")
p.wait_for_timeout(200)
check('etapas com nomes simples',"return [...document.querySelectorAll('.ed.pw .pw-prog>button')].map(b=>b.dataset.t)",['Ideia','Ativação','Custo','Alvos','Efeito','Revisão'])
check('título da etapa',"return document.querySelector('.pw-t').textContent",'Etapa 1 de 6Ideia')
check('na ideia não aparece a barra de poder',"const b=document.querySelector('.ed.pw .pasbar,.ed.pw .pas-mesa');return !b||getComputedStyle(b).display==='none'",True)
ev("pasDe(S.edit).wz=1;render()");p.wait_for_timeout(200)
check('ativação em abas, só um grupo visível',"const g=[...document.querySelectorAll('.p40-gg>.pw-g')];return [document.querySelectorAll('.p40-gat .p40-tab').length>3,g.filter(x=>getComputedStyle(x).display!=='none').length]",[True,1])
ev("[...document.querySelectorAll('.p40-gat .p40-tab')].find(b=>/defesa/i.test(b.textContent)).click()");p.wait_for_timeout(100)
check('trocar de aba mostra os gatilhos de defesa',"return [...document.querySelectorAll('.p40-gg>.pw-g')].filter(x=>getComputedStyle(x).display!=='none').map(x=>x.textContent.includes('Ao receber dano'))",[True])
ev("[...document.querySelectorAll('.pw-card')].find(b=>/^Ao receber dano/.test(b.textContent)).click()");p.wait_for_timeout(250)
check('escolher um gatilho funciona e a aba continua',"return [pasDe(S.edit).gat,document.querySelector('.p40-gat .p40-tab.on').textContent]",lambda r:r[0]!='sempre' and 'defesa' in r[1].lower())
check('condição extra recolhida',"const d=document.querySelector('details.p40-cnd');return [!!d,d.open]",[True,False])
ev("const d=document.querySelector('details.p40-cnd');d.open=true;d.querySelector('[data-pcnd=meio]').click()");p.wait_for_timeout(250)
check('condição marcada aparece no resumo',"const d=document.querySelector('details.p40-cnd');return [d.open,/metade do HP/.test(d.querySelector('summary').textContent)]",[True,True])
ev("pasDe(S.edit).wz=2;render()");p.wait_for_timeout(200)
check('custo com ajustes finos recolhidos',"const d=document.querySelector('details.p40-adv');return d?[d.open,!!d.querySelector('.v23-lim')]:null",[False,True])
ev("pasDe(S.edit).wz=4;render()");p.wait_for_timeout(200)
check('efeito em 8 cartões, com a passiva de origem primeiro',"return [...document.querySelectorAll('.p40-tile b')].map(b=>b.textContent)",['Passiva de origem','Efeito pronto','Escalar','Regenerar','Causar dano','Curar e proteger','Especiais','Extras'])
check('só um bloco aberto por vez',"return [...document.querySelectorAll('details.p40-blk')].filter(x=>getComputedStyle(x).display!=='none').map(x=>x.dataset.pwab)",['fx'])
ev("[...document.querySelectorAll('.p40-tile')].find(b=>b.dataset.k==='rec').click()");p.wait_for_timeout(100)
ev("const s=document.querySelector('#pRec');s.value=s.options[1].value;s.dispatchEvent(new Event('change',{bubbles:true}))");p.wait_for_timeout(300)
check('regenerar fica marcado no cartão e continua aberto',"return [document.querySelector('.p40-tile[data-k=rec]').classList.contains('tem'),[...document.querySelectorAll('details.p40-blk')].filter(x=>getComputedStyle(x).display!=='none').map(x=>x.dataset.pwab)]",[True,['rec']])
ev("[...document.querySelectorAll('.p40-tile')].find(b=>b.dataset.k==='fx').click();document.querySelector('[data-padd]').click()");p.wait_for_timeout(300)
check('efeito da lista entra na passiva',"return [pasDe(S.edit).fx.length>0,document.querySelector('.p40-tile[data-k=fx]').classList.contains('tem')]",[True,True])
for k in ('cur','dmg','ori'):
    ev("[...document.querySelectorAll('.p40-tile')].find(b=>b.dataset.k==='%s').click()"%k);p.wait_for_timeout(120)
    for _ in range(3): ev("render()");p.wait_for_timeout(120)
    check('o cartão aberto continua aberto depois de mexer: '+k,"return [...document.querySelectorAll('details.p40-blk')].filter(x=>getComputedStyle(x).display!=='none').map(x=>x.dataset.pwab)",[k])
check('leitura da mesa recolhida durante a montagem',"const d=document.querySelector('details.p40-mesa');return d?[d.open,!!d.querySelector('.pas-mesa')]:null",[False,True])
check('pergunta de onde valem aparece depois de um bônus',"const b=document.querySelector('.p40-onde');return b?[b.hidden,document.querySelector('.p40-onde .chip.on').textContent]:null",[False,'Em tudo'])
ev("[...document.querySelectorAll('.p40-onde .chip')].find(c=>c.dataset.ponde==='arma').click()");p.wait_for_timeout(250)
check('escolher só ataques com arma',"return [(pasDe(S.edit).onde||[]).includes?pasDe(S.edit).onde.includes('arma'):JSON.stringify(pasDe(S.edit)).includes('arma'),document.querySelector('.p40-onde .chip.on').textContent]",[True,'Só ataques com arma'])
ev("[...document.querySelectorAll('.p40-onde .chip')].find(c=>c.textContent==='Em tudo').click()");p.wait_for_timeout(250)
check('voltar para em tudo',"return document.querySelector('.p40-onde .chip.on').textContent",'Em tudo')
ev("pasDe(S.edit).wz=5;render()");p.wait_for_timeout(200)
check('revisão mostra a ficha e a leitura da mesa aberta',"return [!!document.querySelector('#prevDesc'),!document.querySelector('details.p40-mesa'),!!document.querySelector('.ed.pw .pas-mesa')]",[True,True,True])
print('erros JS:',errors[:3])
print('Passiva 40:','OK' if not failed and not errors else failed)
if failed or errors: raise SystemExit(1)
