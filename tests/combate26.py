"""Execute na raiz com Playwright e CHROME apontando para Chromium.
Energia só muda se o ataque acertar; rolagem de habilidade mostra acertou/errou."""
from pathlib import Path
exec(Path("tests/combate_r11.py").read_text().split("failed=[]")[0])
p.wait_for_function("!!window.__combate26",timeout=10000)
failed=[]
def check(name,s,exp):
    try: got=ev(s)
    except Exception as e: got='ERRO '+str(e).split('\n')[0]
    ok=got==exp;print('ok' if ok else 'FALHOU',name,'' if ok else [got,exp]);ok or failed.append(name)
ev("window.ARMA=()=>{setup();x.arma={d:10,regen:5,tipo:'ARMA BRANCA'};x.en.v=10;render()}")
check('arma: errar não recupera energia',"ARMA();const e0=x.en.v;executarAtaque0({de:x.id,alvo:y.id,acao:'basico',ok:false,nat:5,dano:'10'});return x.en.v-e0",0)
check('arma: acertar recupera',"ARMA();const e0=x.en.v;hit();return x.en.v>e0",True)
check('habilidade: errar todos não gasta',"setup();x.en.v=30;spell({custo:8},[{id:y.id,ok:false,nat:4,txt:'4 +2 = 6 vs CA 10'}]);return x.en.v",30)
check('habilidade: acertar gasta',"setup();x.en.v=30;spell({custo:8},[{id:y.id,ok:true,nat:15,txt:'15 +2 = 17 vs CA 10'}]);return x.en.v<30",True)
check('habilidade em dois alvos, um acerto, gasta',"setup();x.en.v=30;const w=novoAliado({nome:'B',lado:'i',hp:{m:50,v:50}});M.c.push(w);spell({custo:8},[{id:y.id,ok:false,nat:3},{id:w.id,ok:true,nat:18}]);return x.en.v<30",True)
check('debuff: acerto aparece no registro',"setup();x.en.v=30;M.log=[];spell({tipo:'Debuff',custo:5,d:0},[{id:y.id,ok:true,nat:16,txt:'16 +1 = 17 vs CA 10'}]);return M.log.some(l=>/Acertou Alvo/.test(l.t||l))",True)
check('rolagem de habilidade mostra o resultado',"setup();y.ca=18;x.habs[0]={nome:'Raio',tipo:'Dano',d:10,custo:0,qa:1};UI.hab={de:x.id,i:0,efs:[]};document.body.insertAdjacentHTML('beforeend','<div id=\"hAlvos\"><input type=\"checkbox\" checked value=\"'+y.id+'\"></div>');const R=Math.random;Math.random=()=>0.05;const r=rolarHab();Math.random=R;document.getElementById('hAlvos').remove();return new Promise(ok=>setTimeout(()=>{const f=document.getElementById('rolFx');ok(!!r&&!!f&&/ERROU/.test(f.innerHTML))},50))",True)
print('Combate 26:','OK' if not failed else failed)
failed=[]
ev("""window.INV=()=>{setup();window.w=novoAliado({nome:'Beto',hp:{m:100,v:100}});M.c.push(w);x.habs[0]={nome:'Espíritos',tipo:'Invocação',u:3,qa:1,c:5,custo:0};render()};
window.NOMES=()=>x.invs.map(v=>(C(v.alvosInv[0])||{}).nome).join(',')""")
check('invocações: todas num aliado só',"INV();UI.hab=null;executarHab0({de:x.id,i:0,alvos:[{id:z.id,ok:true}],efs:[]});return NOMES()",'Aliada,Aliada,Aliada')
check('invocações: uma em cada',"INV();UI.hab=null;executarHab0({de:x.id,i:0,alvos:[{id:z.id,ok:true},{id:w.id,ok:true},{id:x.id,ok:true}],efs:[]});return NOMES()",'Aliada,Beto,Índigo')
check('invocações: pedido do jogador mantém a ordem marcada',"INV();UI.hab={ordem:[z.id]};executarHab0({de:x.id,i:0,alvos:[{id:w.id,ok:true},{id:z.id,ok:true},{id:x.id,ok:true}],efs:[],ordemInv:1});return NOMES()",'Beto,Aliada,Índigo')
check('invocações: a ordem marcada vai no pedido',"INV();UI.hab={de:x.id,i:0,efs:[],ordem:[w.id,x.id,z.id]};document.body.insertAdjacentHTML('beforeend','<div id=\"hAlvos\">'+[z,w,x].map(c=>'<input type=\"checkbox\" checked value=\"'+c.id+'\">').join('')+'</div>');const r=rolarHab();document.getElementById('hAlvos').remove();return [r.alvos.map(a=>C(a.id).nome).join(','),r.ordemInv]",['Beto,Índigo,Aliada',1])
print('Invocações:','OK' if not failed else failed)
