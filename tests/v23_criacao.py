"""Execute na raiz com Playwright e CHROME apontando para Chromium.
V23: criação de passivas com gatilhos, condições, limitadores, acúmulos, efeitos, modelos e regra personalizada."""
from pathlib import Path
import os
src=Path("tests/smoke.py").read_text().split("go('/')")[0]
LIB=os.getenv('PDFLIB_LOCAL','node_modules/pdf-lib/dist/pdf-lib.min.js')
src=src.replace(" if not url.startswith(base+'/'):return r.abort()"," if 'pdf-lib' in url: return r.fulfill(path=LIB,content_type='application/javascript')\n if not url.startswith(base+'/'):return r.abort()")
exec(src)
go('/');p.wait_for_timeout(600);p.click('#usarV10');p.wait_for_function("typeof S!=='undefined'&&!!S.F",timeout=15000)
p.wait_for_function("!!window.__v23guia",timeout=10000)
failed=[]
def check(name,s,exp):
    try: got=ev(s)
    except Exception as e: got='ERRO '+str(e).split('\n')[0]
    ok=exp(got) if callable(exp) else got==exp
    print('ok' if ok else 'FALHOU',name,'' if ok else got);ok or failed.append(name)
ev("""S.v={};setV('ORIGEM','Mercenário');recalcular();const s=S.slots[0];Object.assign(s,{nome:'Teste',tipo:'Passiva',narr:'Uma descrição longa o bastante para a regra catorze.',fx:[],D:0,C:0,S:0,U:0,QA:1});delete s.pas;S.edit=s;S.passo=8;render();""")
check('gatilhos novos no passo 1','pasDe(S.edit).wz=1;render();return [!!document.querySelector(\'[data-pw="gat|hpMeio23"]\'),[...document.querySelectorAll(".pw-gt")].some(x=>/Acúmulos/.test(x.textContent)),!!document.querySelector(\'[data-pcnd="vinganca"]\')]',[True,True,True])
check('três condições somadas','document.querySelector(\'[data-pw="gat|acertar"]\')||0;pasDe(S.edit).gat="atacar";render();["vinganca","rodadas12","alvoDot","esc10"].forEach(k=>document.querySelector(\'[data-pcnd="\'+k+\'"]\').click());const r=pasDe(S.edit);return [r.cnd,r.cnd23.join(","),document.querySelectorAll(".pw-cnd .chip.on").length]',['vinganca','rodadas12,esc10',3])
check('texto com condições','const t=textoPassiva(S.edit);return /\\(contra o último inimigo que te atacou, nas duas primeiras rodadas, com 10 ou mais de escudo\\)/.test(t)',True)
check('peso das condições no máximo 3','const o=avaliarPassiva(S.edit);return o.limite',6)
check('limitadores e acúmulos no passo 3','const r=pasDe(S.edit);r.cnd="";r.cnd23=[];r.wz=2;render();document.querySelector(\'[data-v23lim="r1"]\').click();document.querySelector("[data-v23acon]").click();return [!!document.getElementById("a23teto"),pasDe(S.edit).lim23.join(",")]',[True,'r1'])
check('acúmulo vira texto','const s=document.getElementById("a23perda");s.value="ap3";s.dispatchEvent(new Event("change",{bubbles:true}));const t=textoPassiva(S.edit);return t',lambda t:'Acúmulos (até 5): ganha 1 ao atacar ou acertar; perde todos ao errar um ataque.' in t and 'Por acúmulo: +2 de dano.' in t and '1x por rodada.' in t)
check('leitura da mesa sem pendências','const r=guiaPas.ler(textoPassiva(S.edit),"T",0);return [r.nao.length,r.l.some(p=>p.v23&&p.v23.holder&&p.stDano===2)]',[0,True])
check('balanço do dossiê','const r=pasDe(S.edit);r.lim23=[];render();const o=avaliarPassiva(S.edit);return [o.limite,o.poder,o.nivel]',[5,2,'fraca'])
check('efeitos especiais no passo 5','pasDe(S.edit).wz=4;S.pwAb="v23fx";render();const b=[...document.querySelectorAll("[data-psug]")].find(x=>/Ricochete/.test(x.textContent));b.click();return [pasDe(S.edit).livre,avaliarPassiva(S.edit).poder]',['causa 5 de dano em outro inimigo',3])
check('limite máximo 6','const r=pasDe(S.edit);r.gat="hpQuarto23";r.lim23=["c1","canal"];r.cnd="enNeg";const o=avaliarPassiva(S.edit);return o.limite',6)
check('aba de modelos V23','const r=pasDe(S.edit);delete S.edit.pas;pasDe(S.edit).wz=0;render();document.querySelector("#galeriaPas").open=true;document.querySelector(\'[data-pmtab="V23"]\').click();return document.querySelectorAll(\'[data-pmodelo^="v23_"]\').length',14)
check('modelo aplica e equilibra','document.querySelector(\'[data-pmodelo="v23_0"]\').click();const o=avaliarPassiva(S.edit),t=textoPassiva(S.edit);return [/Acúmulos \\(até 5\\)/.test(t),o.limite,o.poder,o.E.length]',[True,5,2,0])
check('todos os modelos sem erro','const out=[];for(const m of V23.modelos){delete S.edit.pas;pasDe(S.edit).wz=0;render();document.querySelector("#galeriaPas").open=true;document.querySelector(\'[data-pmtab="V23"]\').click();document.querySelector(\'[data-pmodelo="\'+m.k+\'"]\').click();const o=avaliarPassiva(S.edit),r=guiaPas.ler(textoPassiva(S.edit),"T",0);(o.E.length||r.nao.length||o.nivel==="acima"||o.nivel==="vazia")&&out.push(m.nome+":"+o.nivel+":"+r.nao.join(";"))}return out.join(" | ")','')
check('proibida: dobrar dano','delete S.edit.pas;const r=pasDe(S.edit);r.gat="atacar";r.livre="dobra o dano do ataque";const o=avaliarPassiva(S.edit);return o.nivel','proibida')
check('regra personalizada V23','delete S.edit.pas;pasDe(S.edit).wz=0;render();const d=document.querySelector(".v23-lab");if(!d)return "sem bloco";d.open=true;d.closest("details.lab21")&&(d.closest("details.lab21").open=true);const set=(id,v)=>{const e=document.getElementById(id);e.value=v};set("rp23gat","Ao atacar ou acertar");set("rp23teto","4");set("rp23bon","dano");set("rp23bonV","2");set("rp23perda","ap2");document.querySelector("[data-v23lab]").click();return document.getElementById("v21txt").value',lambda t:t.startswith('Acúmulos (até 4): ganha 1 ao atacar ou acertar; perde 1')and 'Por acúmulo: +2 de dano.' in t)
check('regra personalizada lida','const r=guiaPas.ler(document.getElementById("v21txt").value,"T",0);return [r.nao.length,r.l.length]',[0,1])
check('montador não fecha ao escolher','delete S.edit.pas;pasDe(S.edit).wz=0;render();const l=document.querySelector("details.lab21");l.open=true;const d=document.querySelector(".v23-lab");d.open=true;const e=document.getElementById("rp23gat");e.value=e.options[2].value;e.dispatchEvent(new Event("change",{bubbles:true}));return new Promise(r=>setTimeout(()=>r([!!document.querySelector(".v23-lab")&&document.querySelector(".v23-lab").open,document.getElementById("rp23gat").value===e.value]),600))',[True,True])
print('V23 criação:', 'OK' if not failed else failed)
print('erros JS:',errs if 'errs' in dir() else '')
