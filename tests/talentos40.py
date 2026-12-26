"""Execute na raiz com Playwright e CHROME apontando para Chromium.
V40: Foco Absoluto."""
from pathlib import Path
exec(Path("tests/combate_r11.py").read_text().split("failed=[]")[0])
p.wait_for_function("!!window.__talentos40",timeout=10000)
failed=[]
def check(name,s,exp):
    try: got=ev(s)
    except Exception as e: got='ERRO '+str(e).split('\n')[0]
    ok=got==exp;print('ok' if ok else 'FALHOU',name,'' if ok else [got,exp]);ok or failed.append(name)
pre="setup();M.livre=false;M.vez=ordemAtual().indexOf(x);M.vezId=x.id;x.habs=[{nome:'Raio',tipo:'Dano',d:15,custo:5,qa:1}];x.en.v=80;"
check('Foco Absoluto acumula por habilidade',pre+"x.orig=[{id:'magoselvagem',nivel:20}];x.talentos=['FOCO ABSOLUTO'];contadores(x);for(let i=0;i<3;i++)executarHab0({de:x.id,i:0,alvos:[{id:y.id,ok:true}],efs:[]});return valCt(x,ctK(x,/^foco absoluto/))",3)
check('Foco Absoluto para em 8',pre+"x.orig=[{id:'magoselvagem',nivel:20}];x.talentos=['FOCO ABSOLUTO'];x.en.v=999;contadores(x);for(let i=0;i<10;i++)executarHab0({de:x.id,i:0,alvos:[{id:y.id,ok:true}],efs:[]});return valCt(x,ctK(x,/^foco absoluto/))",8)
check('Foco Absoluto também na cena livre',pre+"M.livre=true;x.orig=[{id:'magoselvagem',nivel:20}];x.talentos=['FOCO ABSOLUTO'];contadores(x);executarHab0({de:x.id,i:0,alvos:[{id:y.id,ok:true}],efs:[]});return valCt(x,ctK(x,/^foco absoluto/))",1)
check('sem o talento não acumula',pre+"x.orig=[{id:'magoselvagem',nivel:20}];x.talentos=[];contadores(x);executarHab0({de:x.id,i:0,alvos:[{id:y.id,ok:true}],efs:[]});const k=ctK(x,/^foco absoluto/);return k?valCt(x,k):0",0)
check('Invocações em campo acompanha as invocações',pre+"x.orig=[{id:'magoinvocador',nivel:20}];contadores(x);invocar(x,'A',10);invocar(x,'B',10);render();return valCt(x,ctK(x,/^invocacoes em campo/))",2)
check('mesa lê "Quando um aliado age"',"const r=pasLerTexto('PASSIVA. Quando um aliado age: aplica Aumento de dano I [Aumenta em 5 o dano do aliado].','S',0);return r.l.map(p=>p.ev).join()",'aliadoAge')
check('mesa lê "Quando um inimigo age"',"const r=pasLerTexto('PASSIVA. Quando um inimigo age: aplica Aumento de dano I [Aumenta em 5 o dano do aliado].','S',0);return r.l.map(p=>p.ev).join()",'inimigoAge')
check('passiva de aliado age dispara na mesa',"setup();M.livre=false;x.habs=[{nome:'Apoio',tipo:'Passiva',desc:'PASSIVA. Quando um aliado age: aplica Aumento de dano I [Aumenta em 5 o dano do aliado].'}];x.pasAutoK=null;pasAutoSync(x);M.vez=ordemAtual().indexOf(z);M.vezId=z.id;executarAtaque({de:z.id,alvo:y.id,acao:'basico',ok:true,dano:'5',nat:13});return x.ef.some(e=>e.nome==='Aumento de dano I')",True)
print('Talentos 40:','OK' if not failed else failed)
