"""Execute na raiz com Playwright e CHROME apontando para Chromium (pdf-lib local em PDFLIB_LOCAL).
V40: cada botão de efeito do criador de passivas gera a frase que a mesa sabe ler (tests/v23_chips40.json)."""
from pathlib import Path
import os
src=Path("tests/smoke.py").read_text().split("go('/')")[0]
LIB=os.getenv('PDFLIB_LOCAL','node_modules/pdf-lib/dist/pdf-lib.min.js')
src=src.replace(" if not url.startswith(base+'/'):return r.abort()"," if 'pdf-lib' in url: return r.fulfill(path=LIB,content_type='application/javascript')\n if not url.startswith(base+'/'):return r.abort()")
exec(src)
go('/');p.wait_for_timeout(600);p.click('#usarV10');p.wait_for_function("typeof S!=='undefined'&&!!S.F&&!!window.__passiva38",timeout=20000)
failed=[]
def check(name,s,exp):
    try: got=ev(s)
    except Exception as e: got='ERRO '+str(e).split('\n')[0]
    ok=exp(got) if callable(exp) else got==exp
    print('ok' if ok else 'FALHOU',name,'' if ok else [got,exp]);ok or failed.append(name)
import json
ev("try{tourFechar&&tourFechar()}catch(e){};setV('ORIGEM','Mercenário');setV('XPORIGEM','500');recalcular();const s=S.slots[0];Object.assign(s,{nome:'Teste',tipo:'Passiva',H:0,narr:'',mudou:true,descMudou:true});const r=pasDe(s);r.gat='atacar';r.restr='nenhuma';r.alvo='self';r.fx=[];r.livre='';r.wzOff=true;S.passo=PASSOS.findIndex(a=>a[0]==='hab');S.edit=s;S.pwAb='v23fx';render()")
p.wait_for_timeout(400)
labels=ev("return [...document.querySelectorAll('[data-psug]')].map(b=>b.textContent)")
print(len(labels))
out={}
for i,l in enumerate(labels):
    ev("const r=pasDe(S.edit);r.livre='';r.fx=[];S.pwAb='v23fx';render()");p.wait_for_timeout(120)
    ev(f"document.querySelectorAll('[data-psug]')[{i}].click()");p.wait_for_timeout(150)
    t=ev("try{lerEditor()}catch(e){};return textoDesc(S.edit)||textoPassiva(S.edit)")
    out[l]=t
ref=json.load(open('tests/v23_chips40.json'))
dif=[k for k in ref if out.get(k)!=ref[k]]
print('ok' if not dif else 'FALHOU','textos dos botões iguais aos testados na mesa',dif)
print('erros JS:',errors)
