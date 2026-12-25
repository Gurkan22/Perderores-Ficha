"""Execute na raiz com Playwright e CHROME apontando para Chromium (pdf-lib local em PDFLIB_LOCAL).
V38: aprimorar a passiva com pontos de habilidade."""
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
ev("try{tourFechar&&tourFechar()}catch(e){};setV('ORIGEM','Mercenário');setV('XPORIGEM','500');setV('Pontos_Extras_Habilidade','4');recalcular();const s=S.slots[0];Object.assign(s,{nome:'Sangue Quente',tipo:'Passiva',H:0,narr:'O sangue ferve a cada golpe recebido e vira força.',mudou:true,descMudou:true});const r=pasDe(s);r.gat=GATILHOS[1][0];r.restr='cd';r.cdR=3;r.fx=[{id:0,q:1}];window.PS=s")
check('passiva só com descrição não ganha trecho vazio',"const s={i:6,nome:'X',tipo:'Passiva',narr:'Algo acontece.',H:0};return [textoPassiva(s),textoDesc(s)]",['','Algo acontece.'])
check('nível 0 não muda nada',"return textoPassiva(PS).includes('Recarga de 3 rodadas')&&!/nível/.test(textoPassiva(PS))",True)
check('nível 2 baixa a recarga',"PS.H=2;return [textoPassiva(PS).includes('Recarga de 1 rodada'),textoPassiva(PS).startsWith('PASSIVA (nível 2).')]",[True,True])
check('nível 2 dá folga no balanço',"PS.H=0;const a=avaliarPassiva(PS).limite;PS.H=2;return avaliarPassiva(PS).limite-a",2)
check('custo de HP dividido',"const r=pasDe(PS);r.restr='hp';r.custoV=10;PS.H=5;const t=textoPassiva(PS);r.restr='cd';return t.includes('Custa 5 de HP')",True)
check('acúmulos exigidos caem a cada 2 níveis',"const r=pasDe(PS);r.restr='acum';r.acMax=5;PS.H=4;const t=textoPassiva(PS);r.restr='cd';return t.includes('máx. 3')",True)
ev("PS.H=0;S.passo=PASSOS.findIndex(a=>a[0]==='hab');pasDe(PS).wz=PW.length-1;S.edit=PS;render()")
check('seção de aprimorar no editor',"return [!!document.querySelector('#editor #fH'),document.querySelector('#editor').textContent.includes('Aprimorar passiva')]",[True,True])
check('stepper usa pontos de habilidade',"return +document.querySelector('#fH').max",lambda g:isinstance(g,(int,float)) and g>=1)
ev("document.querySelector('[data-inc=\"fH\"]').click()");p.wait_for_timeout(300)
check('subir o nível pelo editor',"return [S.edit.H, document.querySelector('#pasBar').textContent.includes('do nível')]",[1,True])
check('nível vai para o campo H da ficha',"return camposSlot(S.edit)['H'+S.edit.i+'N']",'1')
check('pontos de habilidade gastos',"lerEditor();Object.assign(S.slots[0],S.edit);recalcular();return num(calc('Pontos_Habilidade_Disponiveis'))",lambda g:isinstance(g,(int,float)) and g>=0)
ev("pasDe(S.edit).wzOff=true;render()")
check('também na tela única',"return [!!document.querySelector('#editor #fH'),document.querySelector('#editor').textContent.includes('Aprimorar passiva')]",[True,True])
check('vantagem diz em quê',"const r=pasDe(PS);r.vant=true;r.vantEm='esquiva';PS.H=0;return textoPassiva(PS).includes('Recebe vantagem em esquiva')",True)
check('sem escolha, vantagem é no acerto',"const r=pasDe(PS);delete r.vantEm;return textoPassiva(PS).includes('Recebe vantagem em acerto dos ataques')",True)
ev("pasDe(S.edit).wzOff=true;pasDe(S.edit).vant=true;render()")
check('editor mostra onde vale a vantagem',"return [...document.querySelectorAll('#pVantEm option')].length",11)
ev("const s=document.querySelector('#pVantEm');s.value='destreza';s.dispatchEvent(new Event('change',{bubbles:true}))");p.wait_for_timeout(200)
check('escolha fica guardada',"return pasDe(S.edit).vantEm",'destreza')
print('erros JS:',errors[:3])
print('Passiva 38:','OK' if not failed and not errors else failed)
if failed or errors: raise SystemExit(1)
