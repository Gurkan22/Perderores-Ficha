"""Execute na raiz com Playwright e CHROME apontando para Chromium (pdf-lib local em PDFLIB_LOCAL).
V40: Proteção na lista do criador de passivas."""
from pathlib import Path
import os
src=Path("tests/smoke.py").read_text().split("go('/')")[0]
LIB=os.getenv('PDFLIB_LOCAL','node_modules/pdf-lib/dist/pdf-lib.min.js')
src=src.replace(" if not url.startswith(base+'/'):return r.abort()"," if 'pdf-lib' in url: return r.fulfill(path=LIB,content_type='application/javascript')\n if not url.startswith(base+'/'):return r.abort()")
exec(src)
go('/');p.wait_for_timeout(600);p.click('#usarV10');p.wait_for_function("typeof S!=='undefined'&&!!S.F&&!!window.__passiva38&&EF.some(e=>e.n===\"Proteção II\")",timeout=20000)
failed=[]
def check(name,s,exp):
    try: got=ev(s)
    except Exception as e: got='ERRO '+str(e).split('\n')[0]
    ok=exp(got) if callable(exp) else got==exp
    print('ok' if ok else 'FALHOU',name,'' if ok else [got,exp]);ok or failed.append(name)
ev("try{tourFechar&&tourFechar()}catch(e){};setV('ORIGEM','Mercenário');setV('XPORIGEM','500');recalcular();const s=S.slots[0];Object.assign(s,{nome:'Guarda',tipo:'Passiva',H:0,narr:'Entra na frente dos amigos.',mudou:true,descMudou:true});const r=pasDe(s);r.gat='sempre';r.restr='nenhuma';r.alvo='self';r.fx=[];window.PS=s")
check('Proteção I, II e III na lista',"return EF.filter(e=>/^Proteção I/.test(e.n)).map(e=>[e.n,e.c,e.g])",[['Proteção I',1,'buff'],['Proteção II',2,'buff'],['Proteção III',3,'buff']])
check('texto da passiva leva a Proteção',"const r=pasDe(PS);r.fx=[{id:EF.find(e=>e.n==='Proteção II').id,q:1}];return textoPassiva(PS)",lambda t:'Proteção II' in t and 'Até 16' in t and '%' not in t)
check('balanço conta 2 UTL',"const a=avaliarPassiva(PS);return a.poder",lambda g:g>=2)
check('Proteção I sem condição fica dentro do limite',"const r=pasDe(PS);r.fx=[{id:EF.find(e=>e.n==='Proteção I').id,q:1}];const a=avaliarPassiva(PS);return [a.nivel,a.E.map(e=>e[0])]",lambda g:g[0] in ('fraca','equilibrada') and not g[1])
ev("S.passo=PASSOS.findIndex(a=>a[0]==='hab');pasDe(PS).wzOff=true;S.edit=PS;render()");p.wait_for_timeout(300)
check('aparece no editor',"const b=document.getElementById('buscaP');if(b){b.value='Prote';b.dispatchEvent(new Event('input',{bubbles:true}))};return [...document.querySelectorAll('[data-padd]')].map(b=>b.textContent).filter(t=>/Proteção/.test(t)).length",lambda g:g>=1)
p.screenshot(path='/tmp/v3/w/prot_guia.png',full_page=False)
print('erros JS:',errors)
print('Proteção guia:','OK' if not failed else failed)
