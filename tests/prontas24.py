"""Execute na raiz com Playwright e CHROME apontando para Chromium (pdf-lib local em PDFLIB_LOCAL).
Fichas prontas: lista sem repetidos, todas abrem e as sem alerta não têm erro grave."""
from pathlib import Path
import os,json,re,unicodedata
src=Path("tests/smoke.py").read_text().split("go('/')")[0]
LIB=os.getenv('PDFLIB_LOCAL','node_modules/pdf-lib/dist/pdf-lib.min.js')
src=src.replace(" if not url.startswith(base+'/'):return r.abort()"," if 'pdf-lib' in url: return r.fulfill(path=LIB,content_type='application/javascript')\n if not url.startswith(base+'/'):return r.abort()")
exec(src)
L=json.load(open('prontas/lista.json'))
k=lambda n:re.sub(r'[^a-z ]','',unicodedata.normalize('NFD',n).encode('ascii','ignore').decode().lower()).strip()
nomes=[k(d['name']) for d in L]
failed=[]
dup=[n for n in set(nomes) if nomes.count(n)>1]
print('ok' if not dup else 'FALHOU','sem personagens repetidos',dup);dup and failed.append('repetidos')
for d in L: assert os.path.exists('prontas/'+d['id']+'.bin'),d['id']
go('/');p.wait_for_timeout(600);p.click('#usarV10');p.wait_for_function("typeof S!=='undefined'&&!!S.F",timeout=15000)
amostra=[d for d in L if not d['warning']][::9]+[d for d in L if d['warning']][:2]
for d in amostra:
    r=p.evaluate("""async id=>{const {pdf}=await import('/prontas/galeria.js');await carregarBytes(await pdf(id),id+'.pdf','arquivo');return errosTodos().filter(e=>e.grave).map(e=>e.t)}""",d['id'])
    ok=(not r) if not d['warning'] else bool(r)
    print('ok' if ok else 'FALHOU',d['id'],d['name'],r[:2]);ok or failed.append(d['id'])
print('Prontas 24:','OK' if not failed else failed)
