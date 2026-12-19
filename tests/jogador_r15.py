"""Execute na raiz com Playwright e CHROME apontando para Chromium.
R15h: a mesa vista pelo jogador online (menu no alvo virando pedido, avisos de vez, notas)."""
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
check('fora da vez: tocar no inimigo abre a ficha',"document.querySelector('.tok[data-c=\"'+y.id+'\"]').click();const r=[!!document.getElementById('tgtPop'),!!UI.modal];UI.modal=null;render();return r",[False,True])
check('aviso de que é o próximo',"document.getElementById('toast')&&(document.getElementById('toast').textContent='');render();M.vez=ordemAtual().findIndex(c=>c.id===y.id);M.rodada=2;render();const t=document.getElementById('toast');return t?t.textContent:''",lambda g:'você joga depois de Alvo' in g)
check('na sua vez: vibra',"M.vez=ordemAtual().findIndex(c=>c.id===x.id);render();return vib.length>0",True)
check('descrição no botão da barra',"const b=document.querySelector('.acao[data-act=\"usarHab\"]');return b?b.title:''",lambda g:'raio que corta' in g)
check('menu no alvo pelo jogador',"document.querySelector('.tok[data-c=\"'+y.id+'\"]').click();return [...document.querySelectorAll('#tgtPop .tp-a b')].map(b=>b.textContent)",['Ataque básico','Raio'])
check('descrição da habilidade no menu',"return (document.querySelector('#tgtPop .tp-desc')||{}).textContent||''",lambda g:'raio que corta' in g)
check('ataque pelo menu vira pedido ao mestre',"document.querySelector('#tgtPop [data-tgt=\"0\"]').click();return [UI.atk&&UI.atk.alvo===y.id,UI.atk&&UI.atk.fase]",lambda g:g[0] is True)
p.wait_for_timeout(200)
ok=ev("const b=document.querySelector('[data-act=aConf]');b&&b.click();return !!b")
p.wait_for_timeout(300)
check('pedido enviado com o alvo do menu',"const q=(window.sent&&sent.mesas&&sent.mesas.abc&&sent.mesas.abc.ped)||[];return q.length?[q[0].d.op,q[0].d.alvo===y.id]:null",['ataque',True])
check('notas ficam salvas no aparelho',"document.querySelector('[data-notas]').click();const t=document.getElementById('ntTxt');t.value='Fúria 3/5';t.dispatchEvent(new Event('input',{bubbles:true}));UI.modal=null;render();document.querySelector('[data-notas]').click();return [localStorage.getItem('mesa-notas:abc'),document.getElementById('ntTxt').value]",['Fúria 3/5','Fúria 3/5'])
# R15q: Devoto usa talento fora da vez pelo celular
check('devoto: talento fora da vez vira pedido',"UI.modal=null;x.orig=[{id:'devoto',nome:'Devoto - Vida',nivel:10}];x.talentos=['CHAMADO divino'];x.ac={};x.cdw=[];M.vez=ordemAtual().findIndex(c=>c.id===y.id);render();let ped=null;const op=pedir;window.pedir=a=>{ped=a};try{mTalento(x,'CHAMADO divino');document.querySelector('[data-act=talUsar]').click()}finally{window.pedir=op}return [ped&&ped.op,ped&&ped.nome,bloqueioJog({op:'tal'})]",['tal','CHAMADO divino',''])
check('jogador não mexe nas estatísticas',"UI.modal=null;M.placar={};executarAtaque0({de:x.id,alvo:y.id,acao:'basico',ok:true,dano:'5'});return Object.keys(M.placar||{}).length",0)
print('erros JS:',errors[:3])
b.close()
if falhas or errors: raise SystemExit(1)
