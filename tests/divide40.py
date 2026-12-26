"""Execute na raiz com Playwright e CHROME apontando para Chromium.
V40: "Divide o dano do aliado" com vários aliados (ou todos), escolhidos em combate."""
from pathlib import Path
exec(Path("tests/combate_r11.py").read_text().split("failed"+"=[]")[0])
_r=Path("tests/r15c.py").read_text();exec(_r[_r.index("ev(\"\"\"window.S="):_r.index("\nfailed"+"=[]")])
ev("""window.H=(desc)=>{HB(desc,'Teste');pasIniCombate&&pasIniCombate();M.log=[];return pasTodas(x).filter(p=>p.v23)};
window.HOLD=()=>pasTodas(x).find(p=>p.v23&&p.v23.holder);
window.LOG=()=>M.log.slice(0,6).map(l=>l.t||l).join(' | ');""")
failed=[]
failed=[]
def check(name,s,expected):
    try: got=ev(s)
    except Exception as e: got='ERRO '+str(e).split('\n')[0]
    if got!=expected: print('FALHOU',name,got,'esperado',expected,ev('return LOG()'));failed.append(name)
    else: print('ok',name)
P='H("PASSIVA. Sempre ativa: divide com você o dano que o aliado escolhido recebe, até 8 por golpe.");window.Q=novoAliado({nome:"Quinto",hp:{v:100,m:100}});M.c.push(Q);x.hp.v=100;z.hp.v=100;const p=pasTodas(x).find(p=>p.v23);window.SRC=p.src;'
ATK='const at=(t)=>executarAtaque0({de:y.id,alvo:t.id,acao:"basico",ok:true,dano:"10"});'
check('escolha única antiga continua',P+ATK+'x.pasEsc={[SRC]:z.id};at(z);at(Q);return [100-z.hp.v,100-Q.hp.v,100-x.hp.v]',[5,10,5])
check('dois aliados marcados',P+ATK+'x.pasEscN={[SRC]:[z.id,Q.id]};at(z);at(Q);return [100-z.hp.v,100-Q.hp.v,100-x.hp.v]',[5,5,10])
check('todos os aliados',P+ATK+'x.pasEscN={[SRC]:"todos"};at(z);at(Q);return [100-z.hp.v,100-Q.hp.v,100-x.hp.v]',[5,5,10])
check('ninguém marcado: não divide',P+ATK+'x.pasEscN={[SRC]:[]};at(z);return [100-z.hp.v,100-x.hp.v]',[10,0])
r=ev(P+'x.pasEscN={};M.vez=ordemAtual().indexOf(x);M.vezId=x.id;render();const h=pasPainel(x);const d=document.createElement("div");d.id="t40";d.innerHTML=h;document.body.appendChild(d);return d.querySelectorAll("[data-div40]").length')
check('painel mostra caixas para cada aliado e "todos"','return '+str(r),3)
ev('const c=document.querySelector("#t40 [data-div40$=\\"|"+z.id+"\\"]");c.checked=true;c.dispatchEvent(new Event("change",{bubbles:true}));return 1')
ev('const c=document.querySelector("#t40 [data-div40$=\\"|"+Q.id+"\\"]");c.checked=true;c.dispatchEvent(new Event("change",{bubbles:true}));return 1')
check('marcar pelo painel salva os dois','return JSON.stringify(C(x.id).pasEscN[SRC].slice().sort())==JSON.stringify([z.id,Q.id].sort())',True)
ev('document.getElementById("t40").remove();const h=pasPainel(C(x.id));const d=document.createElement("div");d.id="t40";d.innerHTML=h;document.body.appendChild(d);const c=document.querySelector("#t40 [data-div40$=\\"|*\\"]");c.checked=true;c.dispatchEvent(new Event("change",{bubbles:true}));return 1')
check('marcar "todos" pelo painel','return C(x.id).pasEscN[SRC]','todos')
check('criador sem custo extra (mesmo custo de antes)','return V23.custoFx([{k:"divide",v:8}])',2)
print('Divide 40:', 'OK' if not failed else failed)
