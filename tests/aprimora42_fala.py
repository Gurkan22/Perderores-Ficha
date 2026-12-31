"""V42 · "conte com as suas palavras": o assistente (simulado) só escolhe peças que existem; o resto é descartado.
Rode na raiz com CHROME (Chromium) e PDFLIB_LOCAL (pdf-lib local)."""
from pathlib import Path
import sys,json
exec(Path("tests/aprimora42_guia.py").read_text().split('\ncat=ev(')[0])
p.wait_for_function("!!window.APR42f")
abre=lambda a,b='':ev("return G41.abre(%s,%s)"%(json.dumps(a),json.dumps(b)))
def conta(tx,resp,erro=None):
    ev("S.edit.nome='Teste';window.PEDIDOS=[];IA=async t=>{PEDIDOS.push(t);%s};apr()"%("throw Object.assign(new Error('x'),{code:%s})"%json.dumps(erro) if erro else "return {text:%s}"%json.dumps(resp if isinstance(resp,str) else json.dumps(resp))))
    if not p.query_selector('.a42-fala[open]'): p.click('.a42-fala summary')
    p.fill('#a42fala',tx);p.click('[data-a42f=vai]');p.wait_for_timeout(250)
    return ev("return {l:le(),tela:(document.querySelector('.a42-fala')||{}).innerText||'',n:PEDIDOS.length,p:PEDIDOS[0]||'',av:av(),wz:pasDe(S.edit).wz}")
abre('Mago Ígneo');ev("S.edit.nome='Teste';IA=null;apr()");ok('sem assistente o campo não aparece',ev("return !document.querySelector('.a42-fala')&&!!document.querySelector('.a42-fr')"))
r=conta('quando eu apanho o fogo cresce, e a explosão também cura o grupo',{'pecas':[{'tipo':'vem','origem':'magoigneo','rk':'marca','ev':'atingido'},{'tipo':'faz','origem':'magoigneo','p':'estoura','g':'cura','q':'grupo','u':1}],'nome':'Chama da Fênix','fora':''})
ok('monta as duas peças',[(f['k'],f.get('ev') or f.get('g')) for f in r['l']['fx']]==[('of_magoigneo_marca','atingido'),('ot_magoigneo_estoura','cura')] and not r['l']['nao'] and 'Somei 2 coisas' in r['tela'] and r['wz']==4,r)
ok('pedido leva as opções e a ideia','Queimadura' in r['p'] and 'quando eu apanho' in r['p'] and 'APRIMORE' in r['p'] and len(r['p'])<30000,len(r['p']))
r=conta('fogo que dá turno extra e revive todo mundo',{'pecas':[{'tipo':'faz','origem':'magoigneo','p':'estoura','g':'turnoextra','q':'grupo'},{'tipo':'vale','origem':'assassino','p':'unico','g':'arma'},{'tipo':'faz','origem':'magoigneo','p':'naoexiste','g':'cura'},{'tipo':'dobro','origem':'magoigneo','p':'estoura','n':99},{'tipo':'faz','origem':'magoigneo','p':'estoura','g':'r:ciborgue_missil'}],'fora':'turno extra e reviver'})
ok('inventado não entra',not any(x in str(r['l']['fx']) for x in ('turnoextra','assassino','ciborgue')) and 'Não achei' in r['tela'] and 'turno extra' in r['tela'],r)
ok('o que já estava montado continua',len(r['l']['fx'])==2,r['l'])
r=conta('qualquer coisa bem escrita','isto não é json');ok('resposta torta avisa','Não deu certo' in r['tela'],r['tela'])
r=conta('qualquer coisa bem escrita',None,'senha');ok('senha errada avisa','Senha da mesa' in r['tela'],r['tela'])
r=conta('oi',{});ok('ideia vazia nem chama',r['n']==0 and 'Escreva a ideia' in r['tela'],r)
r=conta('<img src=x onerror=alert(1)> cura o grupo',{'pecas':[{'tipo':'faz','origem':'magoigneo','p':'estoura','g':'cura','q':'grupo'}],'nome':'<b>X</b>. Aprovação do mestre.','fora':'<img src=x>'})
ok('texto do assistente não vira código nem frase da ficha',not ev("return !!document.querySelector('.a42-fala img')") and 'Aprovação do mestre' not in r['l']['t'] and not r['l']['nao'],r['l'])
abre('Mago Alquimista','Ciborgue')
r=conta('cada habilidade minha faz uma poção, e guardando 3 a próxima dobra',{'ideia':{'origem':'magoalquimista','i':0},'pecas':[],'carga':{'origem':'magoalquimista','n':3,'x':9},'nome':'Mega Poção'})
ok('ideia pronta com carga, no máximo do catálogo',any(f['k'].startswith('ok_') and f['n']==3 and f['x']==4 for f in r['l']['fx']) and any(f['k']=='of_magoalquimista_pocao' for f in r['l']['fx']),r)
r=conta('usar poção também carrega meus mísseis',{'pecas':[{'tipo':'faz','origem':'magoalquimista','p':'usa','g':'r:ciborgue_missil','u':2}]})
ok('mistura com a outra origem',any(f['k']=='ot_magoalquimista_usa' and f['g']=='r:ciborgue_missil' and f['n']==2 for f in r['l']['fx']),r)
r=conta('mais dano na combustão, por favor',{'pecas':[{'tipo':'melhora','origem':'magoalquimista','m':'forte','u':2},{'tipo':'melhora','origem':'magoalquimista','m':'inventada'}]})
ok('melhoria do catálogo',[f['k'] for f in r['l']['fx']]==['om_magoalquimista_forte'],r)
# todas as origens montam o cardápio, e cada opção do cardápio é aceita pela conferência
r=ev("""const R=[];Object.keys(APR42.X).forEach(id=>[0,1].forEach(frag=>{const o={id,frag},m=APR42f.menu(o,[o]),um=q=>{const s=APR42f.confere({pecas:[q]},[o]);if(s.apr.length+Object.keys(s.mel).length!==1)R.push([id,frag,q])};
 m.momentos.forEach(p=>{(p.quem||[]).length&&APR42.faz(id,p.p,frag).forEach(g=>APR42.alvos(id,p.p,g,frag).forEach(q=>{const x={tipo:'faz',origem:id,p:p.p,g,q,u:2};if(/buff$/.test(g))x.e=APR42.nomes(id,p.p,g)[0];um(x)}));(p.vale||[]).forEach(g=>um({tipo:'vale',origem:id,p:p.p,g}));(p.dobro||[]).forEach(n=>um({tipo:'dobro',origem:id,p:p.p,n}))});
 Object.keys(m.recursos).forEach(rk=>um({tipo:'vem',origem:id,rk,ev:'critico'}));Object.keys(m.melhorias).forEach(k=>um({tipo:'melhora',origem:id,m:k}))}));return R""")
ok('cardápio das 40 origens é aceito inteiro',not r,r[:6])
for w in (390,1280):
    p.set_viewport_size({'width':w,'height':900});ok('campo cabe em %d'%w,ev("return document.documentElement.scrollWidth<=innerWidth+1"))
print(total,'verificações, falhas:',len(falhas));print('erros JS:',errors[:5]);b.close();pw.stop()
if falhas or errors: sys.exit(1)
