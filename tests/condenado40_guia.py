"""Execute na raiz com Playwright e CHROME apontando para Chromium (pdf-lib local em PDFLIB_LOCAL).
V40: Condenado faz defesa e esquiva com o Espírito (bônus permanente); Devoto da Liberdade desvia com o Espírito."""
from pathlib import Path
import os
src=Path("tests/smoke.py").read_text().split("go('/')")[0]
LIB=os.getenv('PDFLIB_LOCAL','node_modules/pdf-lib/dist/pdf-lib.min.js')
src=src.replace(" if not url.startswith(base+'/'):return r.abort()"," if 'pdf-lib' in url: return r.fulfill(path=LIB,content_type='application/javascript')\n if not url.startswith(base+'/'):return r.abort()")
exec(src)
go('/');p.wait_for_timeout(600);p.click('#usarV10');p.wait_for_function("typeof S!=='undefined'&&!!S.F",timeout=20000)
failed=[]
def check(name,got,exp):
    ok=got==exp;print('ok' if ok else 'FALHOU',name,'' if ok else [got,exp]);ok or failed.append(name)
ev("try{tourFechar&&tourFechar()}catch(e){};return 1")
def ficha(orig,dest,con,esp,raca='Humano',orig2=None):
    js=f"setV('ORIGEM','{orig}');setV('XPORIGEM','500');setV('RAÇAS','{raca}');setV('_base_DEST','{dest}');setV('_base_CONST','{con}');setV('_base_CARIS','{esp}');"
    if orig2: js+=f"setV('ORIGEM1','{orig2}');"
    js+="recalcular();return [String(calc('DEF')),String(calc('ESQUIVA')),[calc('DEST'),calc('CONST'),calc('CARIS')].map(Number)]"
    r=ev(js);print('   atributos finais DEST/CONST/ESP',r[2]);return r[:2]
check('Condenado: Espírito maior vale na defesa e na esquiva',ficha('Condenado',2,3,6),['+8','+5'])
check('Condenado: atributo próprio quando é maior',ficha('Condenado',7,8,4),['+10','+6'])
check('Condenado: Destreza 1 e Espírito 5 deixa de ser desvantagem',ficha('Condenado',1,3,5),['+7','+4'])
check('Condenado Kitsune mantém a vantagem racial (Kitsune +1 DES e +1 ESP)',ficha('Condenado',2,3,6,'Kitsune')[1],'+6 V')
check('Mercenário não usa o Espírito',ficha('Mercenário',2,3,6),['+5','+0'])
check('Devoto da Liberdade: só a esquiva com o Espírito',ficha('Devoto - Liberdade',2,3,6),['+5','+5'])
print('erros JS:',errors)
print('Condenado guia:','OK' if not failed else failed)
try:
    import pikepdf
    d=pikepdf.open('ficha-v11.pdf');ach={}
    for f in d.Root.AcroForm.Fields:
        t=str(f.get('/T',''))
        if t in ('DEF','ESQUIVA') and '/AA' in f:
            js=f.AA.C.JS;raw=js.read_bytes() if isinstance(js,pikepdf.Stream) else bytes(js)
            s=raw[2:].decode('utf-16-be') if raw[:2]==b'\xfe\xff' else raw.decode('latin-1')
            ach[t]='CONDENADO' in s
    print('ok' if ach=={'DEF':True,'ESQUIVA':True} else 'FALHOU','ficha-v11.pdf com o Condenado na DEF e na ESQUIVA',ach)
except ImportError: print('pikepdf ausente: conferência do PDF pulada')
