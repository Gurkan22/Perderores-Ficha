"""Execute na raiz com Playwright e CHROME apontando para Chromium.
V43: o jogador online escolhe ir para a retaguarda pelo celular; o pedido chega ao mestre e gasta a ação."""
from pathlib import Path
exec(Path("tests/smoke.py").read_text().split("go('/')")[0])
p.add_init_script("window.__MESA__={mesa:'abc',mestre:'gm'}")
go('/solo')
p.set_viewport_size({'width':390,'height':820})
falhas=[]
def check(n,s,esp):
    try: g=ev(s)
    except Exception as e: g='ERRO '+str(e).split('\n')[0]
    ok=esp(g) if callable(esp) else g==esp
    print(('ok  ' if ok else 'FALHOU ')+n+('' if ok else f' -> {g!r} (esperado {esp!r})'));ok or falhas.append(n)
ev("""MODO='db';M.c=[];M.rodada=1;M.vez=0;M.livre=false;P={};meuId='uid';souMestre=false;
DB={doc:()=>({set:async o=>window.sent=clone(o)})};window.vib=[];navigator.vibrate=a=>{vib.push(a);return true};
window.x=novoAliado({id:'p_uid',dono:'uid',nome:'Índigo',ini:50,hp:{m:90,v:90},arma:{tipo:'Corpo a corpo',d:10},en:{v:30,m:30},habs:[{nome:'Raio',tipo:'Dano',d:12,custo:5,qa:1,desc:'Um raio que corta o céu e acerta um inimigo.'}]});
P.uid=x;salvarMeuPJ(x);window.y=novoAliado({nome:'Alvo',lado:'i',ini:60,ca:10,hp:{m:500,v:500}});M.c=[y];window.d20=()=>({n:15,d:[15]});M.vez=ordemAtual().findIndex(c=>c.id===y.id);render()""")
p.wait_for_function("!!window.__retaguarda43")
Q="const q=(window.sent&&sent.mesas&&sent.mesas.abc&&sent.mesas.abc.ped)||[];return q.map(a=>[a.d.op,a.d.alvo])"
check('fora da vez: barrado',"return bloqueioJog({op:'linha',alvo:x.id})!==''",True)
check('na vez: botão liberado',"M.vez=ordemAtual().findIndex(c=>c.id===x.id);UI.painelFechado=false;render();const b=document.querySelector('.painel [data-linha]');return [b.disabled,b.innerText.replace(/\\s+/g,' ')]",lambda g:g[0] is False and 'gasta a sua ação' in g[1])
ev("document.querySelector('.painel [data-linha]').click()");p.wait_for_timeout(400)
check('pedido enviado',Q,[['linha','p_uid']])
check('a tela do jogador não muda sozinha',"return x.pos||'frente'",'frente')
check('retaguarda: assassino age, segue com o 2º ataque e depois para',"UI.pend={};window.sent=null;x.orig=[{id:'assassino',nome:'Assassino',nivel:5}];x.pos='tras';M.vez=ordemAtual().findIndex(c=>c.id===y.id);const o=[];const d=()=>!document.querySelector('[data-u22tras=\"p_uid\"]');x.eco=null;render();o.push(d());x.eco={r:M.rodada,n:1,pk:'',pr:M.rodada,assR:0,ae:{}};render();o.push(d());x.eco.assR=M.rodada;x.eco.n=2;render();o.push(d());return o",[False,False,True])
print('erros JS:',errors[:3]);b.close()
if falhas or errors: raise SystemExit(1)
