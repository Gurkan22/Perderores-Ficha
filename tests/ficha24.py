"""Execute na raiz com Playwright e CHROME apontando para Chromium (pdf-lib local em PDFLIB_LOCAL).
Ficha reaberta: traços sociais, pontos de humano, aprimorar atributos sem trava; guia das passivas e dos tipos."""
from pathlib import Path
import os
src=Path("tests/smoke.py").read_text().split("go('/')")[0]
LIB=os.getenv('PDFLIB_LOCAL','node_modules/pdf-lib/dist/pdf-lib.min.js')
src=src.replace(" if not url.startswith(base+'/'):return r.abort()"," if 'pdf-lib' in url: return r.fulfill(path=LIB,content_type='application/javascript')\n if not url.startswith(base+'/'):return r.abort()")
exec(src)
go('/');p.wait_for_timeout(600);p.click('#usarV10');p.wait_for_function("typeof S!=='undefined'&&!!S.F&&!!window.__ficha24&&!!window.__guia24",timeout=15000)
failed=[]
def check(name,s,exp):
    try: got=ev(s)
    except Exception as e: got='ERRO '+str(e).split('\n')[0]
    ok=got==exp
    print('ok' if ok else 'FALHOU',name,'' if ok else [got,exp]);ok or failed.append(name)
def reabrir():
    ev("""window.__done=0;(async()=>{lerTudo();const a=alteracoes();const t=await FichaAcro.gerarFicha(S.bytes.slice(0),a,{imagens:{}});await carregarBytes(t.bytes,'x.pdf','arquivo');window.__done=1})()""")
    p.wait_for_function("window.__done===1",timeout=30000)
HUM="S.F.opcoes['RAÇAS'].find(x=>/^HUMANO/i.test(x))"
ev("tourFechar&&tourFechar();S.v={};setV('RAÇAS',"+HUM+");setV('CORAGEM','3');setV('EMPATIA','2');setV('traços positivos1','Destemido');recalcular()")
check('criação soma o traço',"return [calc('CORAGEM'),calc('Pontos_Sociais_Disponiveis')]",['5','10'])
reabrir()
check('reaberta mantém',"return [calc('CORAGEM'),calc('Pontos_Sociais_Disponiveis')]",['5','10'])
check('trocar traço tira o bônus antigo',"setV('traços positivos1','Leal');recalcular();return [calc('CORAGEM'),calc('EMPATIA'),calc('Pontos_Sociais_Disponiveis')]",['3','4','10'])
check('tirar traço tira o bônus',"setV('traços positivos1','');recalcular();return [calc('CORAGEM'),calc('EMPATIA'),calc('Pontos_Sociais_Disponiveis')]",['3','2','10'])
check('traço negativo vai abaixo de zero',"setV('Traços negativos','Ingênuo');recalcular();return calc('ASTUCIA')",'-1')
check('PDF com troca grava certo',"setV('Traços negativos','');setV('traços positivos1','Leal');recalcular();return 1",1)
reabrir()
check('PDF reaberto depois da troca',"return [calc('CORAGEM'),calc('EMPATIA'),calc('Pontos_Sociais_Disponiveis')]",['3','4','10'])
ev("S.v={};setV('RAÇAS',"+HUM+");setV('CORAGEM','0');setV('EMPATIA','0');setV('traços positivos1','');ATR.forEach(([a])=>{S.v['_base_'+a]='0';S.v['_hum_'+a]='0'});S.v._base_FORC='2';S.v._hum_FORC='2';S.v._hum_DEST='1';S.v._base_DEST='1';S.v._hum_INT='1';recalcular()")
check('humano antes',"return [baseAtr('FORC'),humAtr('FORC'),calc('FORC'),humTotal()]",[2,2,'4',4])
reabrir()
check('humano reaberto volta para o quadro',"return [baseAtr('FORC'),humAtr('FORC'),calc('FORC'),humTotal()]",[2,2,'4',4])
check('aprimorar sem derrubar o valor',"abrirEvo();document.querySelector('[data-evab=\"atr\"]').click();const b=document.querySelector('[data-inc=\"a_FORC\"]');b.click();return [!!document.querySelector('.hum-box'),baseAtr('FORC'),humAtr('FORC')]",[True,3,2])
check('guia: parada do tipo',"S.modoEvo=false;tourFechar();const s=S.slots[1];Object.assign(s,{nome:'',tipo:'Invocação',fx:[],D:5,C:0,S:10,U:1,QA:1});S.edit=s;S.passo=PASSOS.findIndex(x=>x[0]==='hab');render();tourIniciarHab();const t=TR.st.find(x=>/Você escolheu/.test(x[1]));tourFechar();return !!t&&/quantas invocações/.test(t[1])",True)
check('guia: passiva por etapa',"const s=S.slots[0];Object.assign(s,{nome:'',tipo:'Passiva',fx:[]});delete s.pas;S.edit=s;render();const out=[];for(let w=0;w<6;w++){pasDe(S.edit).wz=w;render();tourFechar();__iniciarTourPas();out.push(TR?TR.st.length:0);tourFechar()}return out.every(n=>n>0)&&!!document.getElementById('pasGuia')",True)
print('Ficha 24:','OK' if not failed else failed)
