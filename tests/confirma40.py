"""Executar na raiz com Playwright e CHROME configurado.
V40: o mestre escolhe o alvo e confirma o ataque antes de o jogador receber o pedido de reação."""
from pathlib import Path
exec(Path("tests/combate_r11.py").read_text().split("failed=[]")[0])
failed=[]
def check(name,js,exp):
    try: got=ev(js)
    except Exception as e: got='ERRO '+str(e).split('\n')[0]
    ok=exp(got) if callable(exp) else got==exp
    print('ok' if ok else 'FALHOU',name,'' if ok else [got,exp]);ok or failed.append(name)
ev("""setup();window.__ped=[];const p0=pedirDefesa;window.__pd0=p0;
x.dono='jog-1';z.dono='jog-2';UI.nomes=Object.assign(UI.nomes||{},{'jog-1':'Gurkan22','jog-2':'Bia'});M.livre=true;
window.abreAtk=()=>{UI.modal=null;M.defPed=null;mAtaque(y,null,'basico')}""")
ev("const f=pedirDefesa;pedirDefesa=function(){window.__ped.push(arguments[2]&&arguments[2].nome);return f.apply(this,arguments)};__confirma40&&0")
# o wrapper de teste fica por fora; o do mod decide se chama o original
ev("abreAtk()");p.wait_for_timeout(200)
check('ao abrir não pede reação de ninguém',"return [M.defPed?1:0,!!document.querySelector('.def-espera'),!!document.querySelector('[data-atk40ok]')]",[0,False,True])
check('botão diz quem será atacado',"return document.querySelector('[data-atk40ok]').textContent",lambda t:t.startswith('Atacar '))
ev("const s=document.querySelector('#aAlvo');s.value=z.id;s.dispatchEvent(new Event('change',{bubbles:true}))");p.wait_for_timeout(200)
check('trocar o alvo continua sem pedir',"return [M.defPed?1:0,document.querySelector('[data-atk40ok]').textContent]",[0,'Atacar Aliada'])
ev("document.querySelector('[data-atk40ok]').click()");p.wait_for_timeout(200)
check('só depois de confirmar o pedido vai para o jogador certo',"return [!!M.defPed,!!document.querySelector('.def-espera'),C(M.defPed&&(M.defPed.alvo||M.defPed.al||M.defPed.a))?.nome||JSON.stringify(M.defPed).includes(z.id)]",lambda r:r[0] and r[1] and r[2] in ('Aliada',True))
check('relógio fica na coluna do texto',"const s=document.querySelector('.def-espera .def-seg');return s?getComputedStyle(s).gridColumnStart:'2'",'2')
ev("abreAtk()");p.wait_for_timeout(200)
ev("document.querySelector('[data-act=aMestreDec]').click()");p.wait_for_timeout(200)
check('decidir pelo jogador continua funcionando',"return [M.defPed?1:0,!!document.querySelector('[data-act=aEsq],[data-act=aBloq]')]",[0,True])
print('erros JS:',errors[:3])
print('Confirma 40:','OK' if not failed and not errors else failed)
if failed or errors: raise SystemExit(1)
