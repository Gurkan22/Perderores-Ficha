"""Execute na raiz com Playwright e CHROME apontando para Chromium (pdf-lib local em PDFLIB_LOCAL).
V40: custos do Defensor na ficha (escudo pela metade; Interceptar e Provocar sem UTL)."""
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
p.wait_for_function("!!(window.utl&&utl.__d40)",timeout=10000)
failed=[]
def check(name,got,exp):
    ok=got==exp;print('ok' if ok else 'FALHOU',name,'' if ok else [got,exp]);ok or failed.append(name)
ev("try{tourFechar&&tourFechar()}catch(e){};setV('ORIGEM','Mercenário');setV('XPORIGEM','500');recalcular()")
def custo(cl,tipo,S=0,D=0,fx=()):
    f=','.join("{id:EF.find(e=>e.n==='%s').id,q:1}"%n for n in fx)
    return ev(f"setV('Classe','{cl}');recalcular();const s=S.slots[0];Object.assign(s,{{nome:'T',tipo:'{tipo}',D:{D},C:0,S:{S},U:0,QA:1,H:0,utlFicha:false,fx:[{f}],mudou:true}});return Number(custoVivo(s))")
check('Defensor: escudo 20 pela metade',custo('Defensor','Escudo',S=20),33.75)
check('outras classes: escudo 20 igual',custo('Duelista','Escudo',S=20),67.5)
check('Defensor: Interceptar sem UTL',custo('Defensor','Escudo',S=20,fx=['Interceptar']),33.75)
check('Defensor: Provocar sem UTL em escudo',custo('Defensor','Escudo',S=20,fx=['Provocar']),33.75)
check('Defensor: Provocar num Buff continua pagando',custo('Defensor','Buff',fx=['Provocar']),7)
check('Defensor: salvaguarda num Dano pela metade',custo('Defensor','Dano',D=20,S=20),55.5)
check('texto da classe',ev("return CLASSE_NARR.defensor.chave"),'Escudo pela metade do preço')
print('erros JS:',errors)
print('Defensor guia:','OK' if not failed else failed)
try:
    import pikepdf
    d=pikepdf.open('ficha-v11.pdf');achou=0
    for f in d.Root.AcroForm.Fields:
        if str(f.get('/T','')).startswith('CUSTO') and '/AA' in f:
            js=f.AA.C.JS;raw=js.read_bytes() if isinstance(js,pikepdf.Stream) else bytes(js)
            t=raw[2:].decode('utf-16-be') if raw[:2]==b'\xfe\xff' else raw.decode('latin-1')
            achou+=('mSVL = 0.5' in t)
    print('ok' if achou==6 else 'FALHOU','ficha-v11.pdf com o Defensor a 50% nos 6 custos',achou)
except ImportError: print('pikepdf ausente: conferência do PDF pulada')
