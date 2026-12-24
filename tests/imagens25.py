"""Execute na raiz com Playwright e CHROME apontando para Chromium (pdf-lib local em PDFLIB_LOCAL).
Ficha importada entra em Seus personagens, com imagens; imagem grande não estoura o armazenamento."""
from pathlib import Path
import os
src=Path("tests/smoke.py").read_text().split("go('/')")[0]
LIB=os.getenv('PDFLIB_LOCAL','node_modules/pdf-lib/dist/pdf-lib.min.js')
src=src.replace(" if not url.startswith(base+'/'):return r.abort()"," if 'pdf-lib' in url: return r.fulfill(path=LIB,content_type='application/javascript')\n if not url.startswith(base+'/'):return r.abort()")
exec(src)
go('/');p.wait_for_timeout(600);p.click('#usarV10');p.wait_for_function("typeof S!=='undefined'&&!!S.F&&!!window.__imagens25",timeout=15000)
failed=[]
def check(name,s,exp):
    try: got=ev(s)
    except Exception as e: got='ERRO '+str(e).split('\n')[0]
    ok=got==exp if not callable(exp) else exp(got)
    print('ok' if ok else 'FALHOU',name,'' if ok else got);ok or failed.append(name)
ID='2-21'
snap="JSON.stringify([val('Texto16'),calc('HP'),calc('ENERRGIA'),calc('Pontos_Disponiveis'),calc('Pontos_Sociais_Disponiveis'),SOC.map(([k])=>calc(k)),ATR.map(([k])=>calc(k)),S.slots.filter(s=>s.nome).map(s=>s.nome+'|'+s.tipo),calc('Texto4'),['DANO','CURA','SVL','UTL','Pontos','Pontos_Extra','DEFEITO1','DEFEITO2','RANK ARMA','PONTOS_BASE'].map(k=>k+'='+calc(k)).join(';'),val('ORIGEM'),val('Classe')])"
antes=p.evaluate("async ([id,snap])=>{localStorage.clear();const {pdf}=await import('/prontas/galeria.js');await carregarBytes(await pdf(id),id+'.pdf','arquivo');await new Promise(r=>setTimeout(r,1500));return eval(snap)}",[ID,snap])
check('ficha importada entra na lista',"return lerIndice().length",1)
check('imagens do PDF vêm junto',"return ['heroi','civil'].filter(k=>S.img[k]&&S.img[k].url).length>0",True)
check('lista guarda miniatura leve',"const id=lerIndice()[0].id,d=lerPersonagem(id);return !!(d.img.heroi||d.img.civil)&&JSON.stringify(d).length<400000",True)
depois=p.evaluate("async snap=>{const id=lerIndice()[0].id,d=lerPersonagem(id);S.pid=id;await baixarV10(d);await new Promise(r=>setTimeout(r,1200));return [eval(snap),['heroi','civil'].map(k=>S.img[k]&&!S.img[k].mini?'cheia':S.img[k]?'mini':'').join(',')]}",snap)
ok=antes==depois[0];print('ok' if ok else 'FALHOU','reabrir da lista dá a mesma ficha','' if ok else [antes,depois[0]]);ok or failed.append('reabrir')
check('imagem inteira volta do aparelho',"return ['heroi','civil'].some(k=>S.img[k]&&S.img[k].url&&!S.img[k].mini)",True)
check('PDF gerado com imagem',"return Object.keys(imagensPDF()).length>0&&Object.values(imagensPDF()).every(x=>x.bytes&&x.bytes.length>1000)",True)
# imagem grande nova não estoura
check('imagem grande salva sem estourar',"""const c=document.createElement('canvas');c.width=1400;c.height=1400;const g=c.getContext('2d');for(let i=0;i<3000;i++){g.fillStyle='hsl('+(i*37%360)+',70%,50%)';g.fillRect(Math.random()*1400,Math.random()*1400,40,40)}const u=c.toDataURL('image/jpeg',.95);S.img.heroi={url:u,b64:u.split(',')[1],tipo:'jpg',fit:'cover'};salvarRascunho();return new Promise(r=>setTimeout(()=>{const d=lerPersonagem(S.pid);r(!!(d.img&&d.img.heroi&&d.img.heroi.mini)&&JSON.stringify(d).length<400000)},1500))""",True)
for ID2 in ['0-07','1-02','3-06','4-08','1-27']:
    a2=p.evaluate("async ([id,snap])=>{localStorage.clear();const {pdf}=await import('/prontas/galeria.js');await carregarBytes(await pdf(id),id+'.pdf','arquivo');await new Promise(r=>setTimeout(r,1500));return [eval(snap),!!(S.img.heroi||S.img.civil)]}",[ID2,snap])
    d2=p.evaluate("async snap=>{const id=lerIndice()[0].id,d=lerPersonagem(id);S.pid=id;await baixarV10(d);await new Promise(r=>setTimeout(r,800));return eval(snap)}",snap)
    ok=a2[0]==d2;print('ok' if ok else 'FALHOU','reabrir',ID2,'' if ok else [a2,d2]);ok or failed.append(ID2)
print('Imagens 25:','OK' if not failed else failed)
