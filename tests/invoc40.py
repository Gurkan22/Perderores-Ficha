"""Executar na raiz com Playwright e CHROME configurado (pdf-lib local em PDFLIB_LOCAL). V40: criador de Invocação visual."""
from pathlib import Path
import os
src=Path("tests/smoke.py").read_text().split("go('/')")[0]
LIB=os.getenv('PDFLIB_LOCAL','node_modules/pdf-lib/dist/pdf-lib.min.js')
src=src.replace(" if not url.startswith(base+'/'):return r.abort()"," if 'pdf-lib' in url: return r.fulfill(path=LIB,content_type='application/javascript')\n if not url.startswith(base+'/'):return r.abort()")
exec(src)
go('/');p.wait_for_timeout(600);p.click('#usarV10');p.wait_for_function("typeof S!=='undefined'&&!!S.F",timeout=20000)
ev("try{tourFechar&&tourFechar()}catch(e){};setV('ORIGEM','Mercenário');setV('Classe','Curandeiro');recalcular();const s=S.slots[0];Object.assign(s,{nome:'Teste',tipo:'Cura',mudou:true});S.passo=PASSOS.findIndex(a=>a[0]==='hab');S.edit=JSON.parse(JSON.stringify(s));render()")
failed=[]
def check(name,js,exp):
    try: got=ev(js)
    except Exception as e: got='ERRO '+str(e).split('\n')[0][:200]
    ok=exp(got) if callable(exp) else got==exp
    print('ok' if ok else 'FALHOU',name,'' if ok else [got,exp]);ok or failed.append(name)
p.set_viewport_size(dict(width=1100,height=900))
ev("try{tourFechar()}catch(e){}")
p.locator('#editor button.tp[data-tipo="Invocação"]').click();p.wait_for_timeout(400)
ev("try{tourFechar()}catch(e){}")
check('painel da invocação aparece',"return [!!document.querySelector('.inv40'),[...document.querySelectorAll('.inv40-role b')].map(b=>b.textContent)]",[True,['Atacar','Curar','Proteger','Fortalecer','Enfraquecer']])
check('Atacar começa ligado e mostra dano + tipo de dano',"const c=document.querySelector('.inv40-card[data-c=atk]');return [!c.hidden,!!c.querySelector('#fD'),!!c.querySelector('#fElem')]",[True,True,True])
ev("window.pv=(id,v)=>{const i=document.getElementById(id);i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))}");ev("pv('fNome','Lobo Astral')");p.wait_for_timeout(200);ev("pv('fS',2)");p.wait_for_timeout(200);ev("pv('fD',1)");p.wait_for_timeout(200);ev("const s=document.querySelector('#fElem');s.value='MENTAL';s.dispatchEvent(new Event('change',{bubbles:true}))");p.wait_for_timeout(300)
check('ficha da criatura mostra vida e ataque',"const t=document.querySelector('.inv40-ficha').innerText;return [/LOBO ASTRAL|Lobo Astral/i.test(t),/2 de vida/.test(t),/1 de dano mental \\(na sanidade\\)/.test(t)]",[True,True,True])
ev("document.querySelector('.inv40-role[data-r=buf]').click()");p.wait_for_timeout(300)
check('Fortalecer abre a lista filtrada em buffs',"return document.querySelector('#editor [data-filt=buff]').classList.contains('on')",True)
p.locator('#editor [data-add]').first.click();p.wait_for_timeout(300)
check('buff escolhido aparece no cartão e na ficha',"return [document.querySelectorAll('.inv40-card[data-c=buf] .inv40-chip').length,/✨/.test(document.querySelector('.inv40-ficha').innerText)]",[1,True])
ev("document.querySelector('.inv40-role[data-r=cur]').click()");p.wait_for_timeout(200)
ev("pv('fC',1)");p.wait_for_timeout(200)
check('Curar liga a cura por ação',"return [!document.querySelector('.inv40-card[data-c=cur]').hidden,/cura 1/.test(document.querySelector('.inv40-ficha').innerText),S.edit.C]",[True,True,1])
ev("document.querySelector('.inv40-role[data-r=pro]').click()");p.wait_for_timeout(300)
check('Proteger troca: Cura vira vida e Salvaguarda vira escudo',"const c=document.querySelector('.inv40-cri');return [S.edit.invModo,!!c.querySelector('#fC'),!!document.querySelector('.inv40-card[data-c=pro] #fS'),document.querySelector('.inv40-role[data-r=cur]').disabled]",['escudo',True,True,True])
check('ficha no modo Proteger',"const t=document.querySelector('.inv40-ficha').innerText;return [/1 de vida/.test(t),/dá 2 de escudo/.test(t)]",[True,True])
check('descrição leva o modo para a ficha',"lerEditor();return /tem 1 de vida e dá 2 de escudo por ação/.test(textoDesc(S.edit))",True)
ev("document.querySelector('.inv40-role[data-r=atk]').click()");p.wait_for_timeout(300)
check('desligar Atacar zera o dano',"return [S.edit.D||0,document.querySelector('.inv40-card[data-c=atk]').hidden]",[0,True])
check('campos antigos continuam salvando',"lerEditor();const c=camposSlot(S.edit);return Object.keys(c).length>0",True)
print('erros JS:',errors[:3])
print('Invoc 40:','OK' if not failed and not errors else failed)
if failed or errors: raise SystemExit(1)
