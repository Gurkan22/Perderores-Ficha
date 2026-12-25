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

# turno = vez na iniciativa (linha de frente)
check('vez de aliado tira 1d6',"AG();M.vez=0;autoContadores(x);return FIM(z.hp.v)",-4)
check('registra no log',"AG();autoContadores(x);return FIM(M.log.some(l=>/Aliada · Agravado · 1d6 = 4 · HP de 0 para -4 no turno de Índigo/.test(l.t||l)))",True)
check('mesma vez não conta duas vezes',"AG();autoContadores(x);autoContadores(x);return FIM(z.hp.v)",-4)
check('ação principal na frente não conta de novo',"AG();autoContadores(x);registrar(x,{cat:'principal'},{op:'ataque'});return FIM(z.hp.v)",-4)
check('passar a vez para o aliado conta',"AG();M.vez=0;M.vezId=null;const o=ordemAtual().map(a=>a.id);let n=0;for(let k=0;k<o.length&&n<5;k++){proximoTurno();n++;if(atual()&&atual().id===x.id)break}return FIM(z.hp.v<0)",True)
check('vez de inimigo também tira',"AG();M.vez=1;autoContadores(y);return FIM(z.hp.v)",-4)
check('turno extra de inimigo também tira',"AG();registrar(y,{cat:'extra'},{op:'ataque'});return FIM(z.hp.v)",-4)
check('retaguarda: a ação da rodada conta',"AG();x.pos='tras';registrar(x,{cat:'principal'},{op:'ataque'});return FIM(z.hp.v)",-4)
check('turno extra conta',"AG();registrar(x,{cat:'extra'},{op:'ataque'});return FIM(z.hp.v)",-4)
check('reação não é turno',"AG();registrar(x,{cat:'reacao'},{op:'ataque'});return FIM(z.hp.v)",0)
check('ataque extra não é turno',"AG();x.pos='tras';registrar(x,{cat:'ataque-extra',key:'h0'},{op:'hab'});return FIM(z.hp.v)",0)
check('ação livre não conta',"AG();registrar(x,{cat:'livre'},{op:'tal'});return FIM(z.hp.v)",0)
check('invocação não conta',"AG();const i=invocar(x,'Lobo',5);registrar(i,{cat:'inv'},{op:'invAge'});autoContadores(i);return FIM(z.hp.v)",0)
check('delírio tira sanidade',"AG();z.hp.v=20;z.sp.v=0;autoContadores(x);return FIM([z.hp.v,z.sp.v])",[20,-4])
check('PC perde 1',"AG();z.pcAtivo=true;autoContadores(x);return FIM(z.hp.v)",-1)
check('cena livre não conta',"AG();M.livre=true;autoContadores(x);registrar(x,{cat:'extra'},{op:'ataque'});return FIM(z.hp.v)",0)
# morte
check('morre no −máximo pela perda',"AG();z.hp.v=-98;autoContadores(x);return FIM([z.hp.v,morto(z),M.log.some(l=>/Aliada morreu/.test(l.t||l))])",[-100,True,True])
check('morre no −máximo por dano',"AG();z.hp.v=-90;aplicarDano(z,30,null,'hp',false);return FIM([z.hp.v,morto(z)])",[-100,True])
check('dano que zera direto além do total mata',"AG();z.hp.v=10;aplicarDano(z,150,null,'hp',false);return FIM(morto(z))",True)
check('morto não perde mais nem é curado',"AG();z.hp.v=-98;autoContadores(x);M.vez=1;autoContadores(x);aplicarCura(z,50,'hp');return FIM(z.hp.v)",-100)
check('morto não pode ser revivido',"AG();z.hp.v=-100;__checarMortes();return FIM(orb.fallen(z))",False)
check('sanidade no −máximo mata',"AG();z.hp.v=20;z.sp.m=30;z.sp.v=-29;autoContadores(x);return FIM(morto(z))",True)
check('mestre corrige à mão e volta',"AG();z.hp.v=-100;__checarMortes();z.hp.v=-10;__checarMortes();return FIM([morto(z),orb.fallen(z)])",[False,True])
# cura
check('cura só tira do negativo',"AG();z.hp.v=-10;aplicarCura(z,30,'hp');return FIM(z.hp.v)",0)
check('cura direta respeita o teto',"AG();z.hp.v=-3;z.sp.m=30;z.sp.v=-2;z.hp.v=capAg(z,'hp',z.hp.v+10);z.sp.v=capAg(z,'sp',z.sp.v+10);return FIM([z.hp.v,z.sp.v])",[0,0])
check('cura direta normal até o máximo',"AG();z.hp.v=95;return FIM(capAg(z,'hp',z.hp.v+10))",100)
check('reviver tira do agravado',"AG();z.hp.v=-20;orb.revive(z,{c:1},'qty');return FIM(z.hp.v)",1)
print('Agravado 29:','OK' if not failed else failed)
