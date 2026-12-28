"""Executar na raiz com Playwright e CHROME configurado (pdf-lib local em PDFLIB_LOCAL). V40: opção Mental no criador de habilidade."""
from pathlib import Path
import os
src=Path("tests/smoke.py").read_text().split("go('/')")[0]
LIB=os.getenv('PDFLIB_LOCAL','node_modules/pdf-lib/dist/pdf-lib.min.js')
src=src.replace(" if not url.startswith(base+'/'):return r.abort()"," if 'pdf-lib' in url: return r.fulfill(path=LIB,content_type='application/javascript')\n if not url.startswith(base+'/'):return r.abort()")
exec(src)
go('/');p.wait_for_timeout(600);p.click('#usarV10');p.wait_for_function("typeof S!=='undefined'&&!!S.F",timeout=20000)
failed=[]
def check(name,js,exp):
    try: got=ev(js)
    except Exception as e: got='ERRO '+str(e).split('\n')[0]
    ok=exp(got) if callable(exp) else got==exp
    print('ok' if ok else 'FALHOU',name,'' if ok else [got,exp]);ok or failed.append(name)
p.set_viewport_size(dict(width=900,height=900))
ev("try{tourFechar&&tourFechar()}catch(e){};setV('ORIGEM','Mercenário');setV('Classe','Curandeiro');recalcular();const s=S.slots[0];Object.assign(s,{nome:'Calma',tipo:'Cura',C:6,mudou:true});S.passo=PASSOS.findIndex(a=>a[0]==='hab');S.edit=JSON.parse(JSON.stringify(s));S.edit.fx=S.edit.fx||[];render()")
p.wait_for_timeout(400)
check('cura mostra a opção Mental',"return !!document.querySelector('#editor .m40-mental input')",True)
ev("const i=document.querySelector('#editor .m40-mental input');i.checked=true;i.dispatchEvent(new Event('change',{bubbles:true}))");p.wait_for_timeout(300)
check('marcar Mental grava na habilidade',"return S.edit.elem","MENTAL")
check('continua marcado depois de redesenhar',"render();return new Promise(r=>setTimeout(()=>r([S.edit.elem,document.querySelector('#editor .m40-mental input').checked]),200))",["MENTAL",True])
check('vai para a ficha como MENTAL',"lerEditor();return camposSlot(S.edit)['ELEMENTO'+S.edit.i]","MENTAL")
check('descrição avisa que é na sanidade',"return /sanidade/.test(textoDesc(S.edit))",True)
ev("S.edit.tipo='Escudo';S.edit.S=5;render()");p.wait_for_timeout(300)
check('escudo também tem a opção',"return [!!document.querySelector('#editor .m40-mental'),document.querySelector('#editor .m40-mental small').textContent]",[True,'o escudo protege a sanidade'])
ev("S.edit.tipo='Dano';render()");p.wait_for_timeout(300)
check('dano usa a lista normal (com MENTAL)',"return [!document.querySelector('#editor .m40-mental'),[...document.querySelector('#fElem').options].some(o=>o.value==='MENTAL')]",[True,True])
for tp,dica in [('Debuff','danos contínuos dos debuffs atingem a sanidade'),('Ressurreição','levanta quem está em delírio, com os pontos na sanidade'),('Buff','regenerações dos buffs vão para a sanidade'),('Cura prolongada','a cura de cada rodada vai para a sanidade')]:
    ev(f"S.edit.tipo='{tp}';render()");p.wait_for_timeout(250)
    check('opção Mental em '+tp,"const l=document.querySelector('#editor .m40-mental');return l?l.querySelector('small').textContent:null",dica)
for tp in ['DOT','Invocação','Ataque extra']:
    ev(f"S.edit.tipo='{tp}';render()");p.wait_for_timeout(250)
    check(tp+' tem Mental na lista de tipos de dano',"const s=document.querySelector('#fElem');return !!s&&[...s.options].some(o=>o.value==='MENTAL')",True)
print('erros JS:',errors[:3])
print("Mental guia:","OK" if not failed and not errors else failed)
if failed or errors: raise SystemExit(1)
