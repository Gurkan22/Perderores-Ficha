"""Execute na raiz com Playwright e CHROME apontando para Chromium.
Agravado e Delírio: perde 1d6 por ação de aliado (livro)."""
from pathlib import Path
exec(Path("tests/combate_r11.py").read_text().split("\nfailed=[]")[0])
p.wait_for_function("!!window.__agravado29",timeout=10000)
failed=[]
def check(name,s,exp):
    try: got=ev(s)
    except Exception as e: got='ERRO '+str(e).split('\n')[0]
    ok=got==exp;print('ok' if ok else 'FALHOU',name,'' if ok else [got,exp]);ok or failed.append(name)
ev("""window.AG=()=>{setup();M.livre=false;z.hp.v=0;M.vez=0;M.ordAj=[];render();window.R=Math.random;Math.random=()=>0.5};
window.FIM=v=>{Math.random=window.R;return v}""")
check('ação de aliado tira 1d6',"AG();executarAtaque({de:x.id,alvo:y.id,acao:'basico',ok:true,dano:'5',nat:12});return FIM(z.hp.v)",-4)
check('registra no log',"AG();executarAtaque({de:x.id,alvo:y.id,acao:'basico',ok:true,dano:'5',nat:12});return FIM(M.log.some(l=>/Aliada · Agravado · 1d6 = 4 · HP de 0 para -4 pela ação de Índigo/.test(l.t||l)))",True)
check('começo do turno não tira mais',"AG();proximoTurno();proximoTurno();proximoTurno();return FIM(z.hp.v)",0)
check('ação de inimigo não tira',"AG();M.vez=2;M.vezId=y.id;const c=classificar(y,{op:'ataque'});registrar(y,c.cat?c:{cat:'principal'},{op:'ataque'});return FIM(z.hp.v)",0)
check('invocação não conta',"AG();const i=invocar(x,'Lobo',5);registrar(i,{cat:'principal'},{op:'invAge'});return FIM(z.hp.v)",0)
check('delírio tira sanidade',"AG();z.hp.v=20;z.sp.v=0;registrar(x,{cat:'principal'},{op:'ataque'});return FIM([z.hp.v,z.sp.v])",[20,-4])
check('ação livre não conta',"AG();registrar(x,{cat:'livre'},{op:'tal'});return FIM(z.hp.v)",0)
check('cada ação conta (extra, retaguarda, fora do turno)',"AG();registrar(x,{cat:'principal'},{op:'ataque'});registrar(x,{cat:'extra'},{op:'ataque'});registrar(x,{cat:'reacao'},{op:'ataque'});return FIM(z.hp.v)",-12)
check('para no −máximo',"AG();z.hp.v=-98;registrar(x,{cat:'principal'},{op:'ataque'});registrar(x,{cat:'principal'},{op:'ataque'});return FIM([z.hp.v,M.log.some(l=>/chegou ao limite/.test(l.t||l))])",[-100,True])
check('PC perde 1',"AG();z.pcAtivo=true;registrar(x,{cat:'principal'},{op:'ataque'});return FIM(z.hp.v)",-1)
check('cena livre não conta',"AG();M.livre=true;registrar(x,{cat:'principal'},{op:'ataque'});return FIM(z.hp.v)",0)
print('Agravado 29:','OK' if not failed else failed)
