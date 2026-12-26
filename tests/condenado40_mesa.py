"""Execute na raiz com Playwright e CHROME apontando para Chromium.
V40: na mesa, ficha de Condenado salva com o cálculo antigo ganha defesa e esquiva com o Espírito; o bloqueio reduz pelo Espírito."""
from pathlib import Path
import json
exec(Path("tests/combate_r11.py").read_text().split("failed=[]")[0])
p.wait_for_function("!!(window.__atributos40api&&__atributos40api.bloqCond)",timeout=10000)
failed=[]
def check(name,got,exp):
    ok=got==exp;print('ok' if ok else 'FALHOU',name,'' if ok else [got,exp]);ok or failed.append(name)
def imp(v):
    return p.evaluate("async v=>{const f=await fichaDeV(v,null);return [f.def,f.esquiva,f.bloq]}",v)
base={"Texto16":"Réu","ORIGEM":"Condenado","NIVELORIGEMTEXTO":"1","RAÇAS":"Humano","Classe":"Duelista","HP":"60","ENERRGIA":"30","SP":"20","FORC":"2","INT":"2","ESP":"2","DEST":"2","CONST":"3","CARIS":"6","Pontos_Extras_ESQ":"0","Pontos_Extras_DEF":"0"}
check('ficha antiga do Condenado: defesa e esquiva passam a usar o Espírito',imp(dict(base,DEF="+5",ESQUIVA="+0")),['+8','+5',3])
check('ficha nova do Condenado: fica como veio',imp(dict(base,DEF="+8",ESQUIVA="+5")),['+8','+5',3])
check('valor editado à mão: fica como veio',imp(dict(base,DEF="+12",ESQUIVA="+9")),['+12','+9',3])
check('pontos extras entram na conta',imp(dict(base,DEF="+7",ESQUIVA="+1",Pontos_Extras_DEF="2",Pontos_Extras_ESQ="1")),['+10','+6',3])
check('Kitsune guarda o V',imp(dict(base,**{"RAÇAS":"Kitsune"},DEF="+5",ESQUIVA="+0 V")),['+8','+5 V',3])
check('Destreza 1 (desvantagem) vira Espírito',imp(dict(base,DEST="1",DEF="+5",ESQUIVA="DSV")),['+8','+5',3])
check('Pele Estelar soma na defesa',imp(dict(base,TALENTO1="Pele Estelar",DEF="+10",ESQUIVA="+0")),['+13','+5',3])
check('Mercenário não muda',imp(dict(base,ORIGEM="Mercenário",DEF="+5",ESQUIVA="+0")),['+5','+0',3])
check('Condenado como origem secundária não muda',imp(dict(base,ORIGEM="Mercenário",ORIGEM1="Condenado",DEF="+5",ESQUIVA="+0")),['+5','+0',3])
# bloqueio
r=ev("setup();M.livre=false;x.orig=[{id:'condenado',nome:'Condenado',nivel:1}];x.bloq=3;x.espirito=6;x.esc=0;x.ef=[];const a=calcDano(x,20,'','hp',true).final;const b=calcDano(x,20,'','hp',false).final;z.orig=[{id:'mercenario',nome:'Mercenário',nivel:1}];z.bloq=3;z.espirito=6;z.esc=0;z.ef=[];const c=calcDano(z,20,'','hp',true).final;return [a,b,c,x.bloq]")
check('bloqueio do Condenado reduz pelo Espírito (Constituição continua 3)',r,[14,20,17,3])
r=ev("setup();x.orig=[{id:'mercenario',nome:'Mercenário',nivel:1},{id:'condenado',nome:'Condenado',nivel:1}];x.bloq=3;x.espirito=6;x.esc=0;x.ef=[];return calcDano(x,20,'','hp',true).final")
check('Condenado secundário bloqueia pela Constituição',r,17)
r=ev("setup();x.orig=[{id:'condenado',nome:'Condenado',nivel:1}];x.bloq=3;x.espirito=6;render();const c=document.getElementById('c_'+x.id);return c?c.innerHTML.includes('<em>BLOQ</em>6</span>'):'sem cartão'")
check('cartão mostra o bloqueio pelo Espírito',r,True)
r=ev("setup();x.orig=[{id:'condenado',nome:'Condenado',nivel:1}];x.bloq=3;x.espirito=6;mAcao(x);return /Bloqueou \\(−6 do Espírito/.test(document.querySelector('.modal,#modal').innerHTML)")
check('dano manual mostra o bloqueio pelo Espírito',r,True)
print('Condenado mesa:','OK' if not failed else failed)
