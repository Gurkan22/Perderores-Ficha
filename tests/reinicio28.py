"""Execute na raiz com Playwright e CHROME apontando para Chromium.
Recomeçar o combate volta tudo do zero e mantém o que é da ficha."""
from pathlib import Path
exec(Path("tests/combate_r11.py").read_text().split("failed=[]")[0])
p.wait_for_function("!!window.__reinicio27",timeout=10000)
failed=[]
def check(name,s,exp):
    try: got=ev(s)
    except Exception as e: got='ERRO '+str(e).split('\n')[0]
    ok=got==exp;print('ok' if ok else 'FALHOU',name,'' if ok else [got,exp]);ok or failed.append(name)
ev("""window.REC=()=>{const b=document.createElement('button');b.dataset.act='reiniciar';document.body.appendChild(b);b.click();b.remove();return new Promise(r=>setTimeout(r,30))};
window.SUJA=()=>{setup();render();x.pasAuto=[{nome:'Sentinela',auto:1,on:true,ev:'acertar',usoN:2,usoC:3,cdAte:4,armado:1}];
 x.supDesc='minha suprema';x.nota='nota do mestre';
 invocar(x,'Lobo',10);x.atacados=[y.id];x._hpAntes=40;x.golpe={r:2};x.habR=3;x.sofreu21=true;x.novoR=2;
 x.hp.v=10;x.en.v=0;x.esc=8;x.ef=[{id:'e1',nome:'Atordoamento',g:'d',dur:2}];x.cdw=[{id:'c',nome:'Golpe',max:3,r:2}];
 M.placar={[x.id]:{dano:99}};M.ultAtq={[x.id]:{ok:false}};M.rodada=5;M.vez=2;M.c.forEach(a=>a.agiu=true)}""")
check('vida, energia, escudo e efeitos',"SUJA();await REC();return [x.hp.v,x.en.v,x.esc,x.ef.length,x.cdw[0].r]".replace("await REC();return","return REC().then(()=>").replace("x.cdw[0].r]","x.cdw[0].r])"),[100,30,0,0,0])
check('usos das passivas zeram',"SUJA();return REC().then(()=>{const q=x.pasAuto[0];return [q.usoN,q.usoC,q.cdAte,q.armado,q.on]})",[None,None,None,None,True])
check('invocações somem',"SUJA();return REC().then(()=>[(x.invs||[]).length,todos().some(a=>a.nome==='Lobo')])",[0,False])
check('memórias de turno somem',"SUJA();return REC().then(()=>[x.atacados,x._hpAntes,x.golpe,x.habR,x.sofreu21,x.novoR])",[None,None,None,None,None,None])
check('placar e rodada',"SUJA();return REC().then(()=>[JSON.stringify(M.placar),M.ultAtq,M.rodada,M.vez,M.c.some(a=>a.agiu)])",['{}',None,1,0,False])
check('mantém o que é da ficha',"SUJA();return REC().then(()=>[x.supDesc,x.nota,x.nome,x.hp.m,M.c.length])",['minha suprema','nota do mestre','Índigo',100,3])
check('bônus de início não acumula',"setup();render();x._gr=1;x.en.m=40;x.en.v=5;return REC().then(()=>[x._gr,x.en.m,x.en.v])",[1,40,40])
check('vida máxima cortada volta',"setup();render();x.hp.m=50;x.hp.v=20;return REC().then(()=>[x.hp.m,x.hp.v])",[100,100])
print('Reinício 28:','OK' if not failed else failed)
