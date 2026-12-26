"""Execute na raiz com Playwright e CHROME apontando para Chromium.
V40: pacote do Defensor na mesa (escudo firme e teto de escudo)."""
from pathlib import Path
exec(Path("tests/combate_r11.py").read_text().split("failed"+"=[]")[0])
_r=Path("tests/r15c.py").read_text();exec(_r[_r.index("ev(\"\"\"window.S="):_r.index("\nfailed"+"=[]")])
ev("""window.H=(desc)=>{HB(desc,'Teste');pasIniCombate&&pasIniCombate();M.log=[];return pasTodas(x).filter(p=>p.v23)};
window.HOLD=()=>pasTodas(x).find(p=>p.v23&&p.v23.holder);
window.LOG=()=>M.log.slice(0,6).map(l=>l.t||l).join(' | ');""")
failed=[]
failed=[]
def check(name,s,expected):
    try: got=ev(s)
    except Exception as e: got='ERRO '+str(e).split('\n')[0]
    if got!=expected: print('FALHOU',name,got,'esperado',expected,ev('return LOG()'));failed.append(name)
    else: print('ok',name)
P='setup();M.livre=false;M.log=[];z.hp={v:100,m:100};z.esc=0;z.escDef40=0;'
ESC='executarCura0({de:x.id,alvos:[z.id],tipo:"esc",val:"20"});'
check('escudo do Defensor cai 1/4',P+'x.classe="Defensor";'+ESC+'const a=z.esc;fimRodada();return [a,z.esc]',[20,15])
check('escudo de outra classe cai pela metade',P+'x.classe="Duelista";'+ESC+'fimRodada();return z.esc',10)
check('misturado: só a parte do Defensor fica firme',P+'z.esc=10;x.classe="Defensor";'+ESC+'fimRodada();return z.esc',20)
check('duas rodadas seguidas',P+'x.classe="Defensor";'+ESC+'fimRodada();fimRodada();return z.esc',11)
check('teto: escudo não passa do HP máximo',P+'z.esc=150;commit();return z.esc',100)
check('teto vale para escudo do Defensor',P+'x.classe="Defensor";z.esc=95;'+ESC+'commit();return z.esc',100)
print('Defensor 40:', 'OK' if not failed else failed)
