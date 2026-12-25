"""R15: origens e correções do livro. Rode na raiz com Playwright."""
from pathlib import Path
exec(Path("tests/combate_r11.py").read_text().split("failed=[]")[0])
ev("""window.T=(id,frag)=>{setup();x.orig=frag?[{id:'zzz',nivel:5},{id,nivel:5}]:[{id,nivel:5}];x.int=4;x.poder=3;x.espirito=3;x.forc=3;x.dest=3;x.constituicao=3;x.en={v:50,m:200};M.livre=false;M.log=[];};""")
failed=[]
def check(name,s,expected):
    try:
        r=ev(s)
        if r!=expected: print(name,r,'esperado',expected); failed.append(name)
    except Exception as ex: print(name,str(ex)[:200]); failed.append(name)
check('energia reversa 1:1',"T('magoigneo',false);x.talentos=['Energia Reversa'];return convDe(x).map(c=>[c.k,c.num,c.den])",[['er11',1,1]])
check('energia reversa selvagem 2:1',"T('magoselvagem');x.talentos=['Energia Reversa (Incompleta)'];return convDe(x).map(c=>[c.k,c.num,c.den])",[['er21',1,2]])
check('ilusionista atordoamento dobra',"T('magoilusionista');x.habs[0]={nome:'Nó',tipo:'Debuff',d:0,custo:0,qa:1};executarHab0({de:x.id,i:0,alvos:[{id:y.id,ok:true}],efs:[{nome:'Atordoamento',g:'d',dur:1}]});return y.ef.filter(f=>/^Atordoamento/.test(f.nome)).map(f=>f.dur)",[2])
check('armadura registra energia',"T('armaduratecnologica');inj(3);return M.log.slice(0,2).map(l=>l.t)",['A armadura de Índigo absorve o golpe (3 de energia).','Índigo sofre 3 de energia.'])
check('condenado sem morreu',"T('condenado');x.sp={v:20,m:20};aplicarDano(x,250,null,'hp',false);return [x.hp.v,M.log.some(l=>/morreu\\.$/.test(l.t)),/retorna/.test(M.log[0].t)]",[1,False,True])
check('detetive acerto garantido',"T('detetive');UI.atk={de:x.id,alvo:y.id,acao:'basico',fase:1};window.d20=()=>({n:1,d:[1]});try{rolarAtaque()}catch(e){};return !!(UI.atk.res&&UI.atk.res.ok)",True)
check('estado oculto em porcentagem',"setup();M.mostrarInim=false;y.hp={v:125,m:500};y.esc=50;const s=resumoSt();y.en={v:30,m:60};y.sp={v:0,m:0};return resumoSt().c[y.id].slice(0,4)",[25,50,0,10])
check('estado visível normal',"setup();M.mostrarInim=true;y.hp={v:125,m:500};return resumoSt().c[y.id][0]",125)
print('Falhas',failed,errors)
b.close();pw.stop()
assert not failed and not errors
