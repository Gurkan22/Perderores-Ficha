"""Execute na raiz com Playwright e CHROME apontando para Chromium.
V40: correções gerais da mesa (varredura de 26/12)."""
from pathlib import Path
exec(Path("tests/combate_r11.py").read_text().split("failed=[]")[0])
p.wait_for_function("!!window.__mesa40api",timeout=10000)
failed=[]
def check(name,s,exp):
    try: got=ev(s)
    except Exception as e: got='ERRO '+str(e)[:200]
    ok=exp(got) if callable(exp) else got==exp
    print('ok' if ok else 'FALHOU',name,'' if ok else [got,exp]);ok or failed.append(name)
check('habilidade de Fogo com [Fragilidade]: alvo frágil a Fogo',"""setup();M.livre=false;x.habs=[{nome:'Brasa',tipo:'Dano',d:10,custo:0,qa:1,elem:'Fogo',desc:'Dano de fogo [Fragilidade]'}];
mHab(x,0);document.querySelector('#hAlvos input').checked=true;roll(20);document.querySelector('#app [data-act=hUsar]').click();
const n=y.ef.map(e=>e.nome);const h0=y.hp.v;hit({tipo:'Fogo',dano:'10'});const a=h0-y.hp.v;const h1=y.hp.v;hit({tipo:'Gelo',dano:'10'});return [n,a,h1-y.hp.v]""",[['Fragilidade: Fogo'],20,10])
check('buff sem tipo com [Resistência]: fica no primeiro tipo sofrido',"""setup();M.livre=false;x.habs=[{nome:'Manto',tipo:'Buff',custo:0,qa:1,desc:'Protege [Resistência]'}];
mHab(x,0);[...document.querySelectorAll('#hAlvos input')].forEach(t=>t.checked=t.value===x.id);document.querySelector('#app [data-act=hUsar]').click();
const h0=x.hp.v;executarAtaque0({de:y.id,alvo:x.id,acao:'basico',ok:true,dano:'10',tipo:'Gelo'});const a=h0-x.hp.v;const h1=x.hp.v;executarAtaque0({de:y.id,alvo:x.id,acao:'basico',ok:true,dano:'10',tipo:'Fogo'});return [x.ef.map(e=>e.nome),a,h1-x.hp.v]""",[['Resistência: Gelo'],5,10])
check('dano verdadeiro não fixa o tipo',"""setup();M.livre=false;addEfeito(y,'Fragilidade','d',2,0);aplicarDano(y,10,'Verdadeiro','hp',false);return y.ef.map(e=>e.nome)""",['Fragilidade'])
check('Fragilidade na mão com tipo continua igual',"""setup();M.livre=false;addEfeito(y,'Fragilidade: Luz','d',2,0);const h0=y.hp.v;hit({tipo:'Luz',dano:'10'});return [y.ef.map(e=>e.nome),h0-y.hp.v]""",[['Fragilidade: Luz'],20])
check('Purificação não tira Amarras do destino nem a exaustão de energia',"""setup();M.livre=false;addEfeito(x,'Amarras do destino','d',2,0);addEfeito(x,'Lentidão I','d',2,0);x.ef.push({id:novoId(),nome:'Exaustão (energia)',g:'d',dur:0,st:0,conta:'r',inf:true});z.habs=[{nome:'Limpar',tipo:'Purificação',custo:0,qa:1}];executarHab0({de:z.id,i:0,alvos:[{id:x.id,ok:true}],efs:[]});return x.ef.map(e=>e.nome).sort()""",['Amarras do destino','Exaustão (energia)'])
check('Supressão barra habilidade na janela do mestre',"""setup();M.livre=false;x.habs=[{nome:'Raio',tipo:'Dano',d:10,custo:0,qa:1}];addEfeito(x,'Supressão','d',2,0);M.ordem=null;M.vez=ordemAtual().indexOf(x);M.vezId=x.id;UI.modal=null;mHab(x,0);return [UI.modal==null,/Supressão/.test(M.log[0].t)]""",[True,True])
check('Supressão barra talento ativo',"""setup();M.livre=false;addEfeito(x,'Supressão','d',2,0);const r=usarTalento(x,{nome:'Golpe',tipo:'combate'});return [r,/Supressão/.test(M.log[0].t)]""",[False,True])
check('sem Supressão a habilidade abre normal',"""setup();M.livre=false;x.habs=[{nome:'Raio',tipo:'Dano',d:10,custo:0,qa:1}];M.ordem=null;M.vez=ordemAtual().indexOf(x);M.vezId=x.id;UI.modal=null;mHab(x,0);return UI.modal!=null""",True)
print('Mesa 40:','OK' if not failed else failed)
