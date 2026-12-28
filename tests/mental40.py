"""Executar na raiz com Playwright e CHROME configurado.
V40: habilidade Mental atua na sanidade (dano, cura e escudo mental)."""
from pathlib import Path
exec(Path("tests/combate_r11.py").read_text().split("failed=[]")[0])
failed=[]
def check(name,js,exp):
    try: got=ev(js)
    except Exception as e: got='ERRO '+str(e).split('\n')[0]
    ok=exp(got) if callable(exp) else got==exp
    print('ok' if ok else 'FALHOU',name,'' if ok else [got,exp]);ok or failed.append(name)
ev("""setup();M.livre=true;x.habs=[{nome:'Grito',tipo:'Dano',elem:'MENTAL',d:10,c:0,s:0,custo:0},{nome:'Calma',tipo:'Cura',elem:'MENTAL',d:0,c:8,s:0,custo:0},{nome:'Muralha da mente',tipo:'Escudo',elem:'MENTAL',d:0,c:0,s:6,custo:0},{nome:'Soco',tipo:'Dano',elem:'CORTANTE',d:10,custo:0},{nome:'Cura comum',tipo:'Cura',elem:'N/A',c:8,custo:0}];
y.sp={v:40,m:40};y.hp={v:100,m:100};y.res=[];y.fraq=[];y.esc=0;y.bloq=0;y.def=0;z.sp={v:5,m:30};z.hp={v:10,m:50};z.esc=0;
window.usa=(i,alvo)=>executarHab0({de:x.id,i,alvos:[{id:alvo.id,ok:true}],efs:[]})""")
check('dano Mental vai para a sanidade',"usa(0,y);return [y.hp.v,y.sp.v<40]",[100,True])
check('dano comum continua no HP',"const s=y.sp.v;usa(3,y);return [y.hp.v<100,y.sp.v===s]",[True,True])
check('cura Mental recupera sanidade',"usa(1,z);return [z.hp.v,z.sp.v>5]",[10,True])
check('cura comum continua no HP',"const s=z.sp.v;usa(4,z);return [z.hp.v>10,z.sp.v===s]",[True,True])
check('escudo Mental vira escudo de sanidade',"usa(2,z);return [z.esc,z.sp.esc]",[0,6])
check('escudo mental absorve dano de sanidade',"const v=z.sp.v;aplicarDano(z,4,'Mental','sp',false);return [z.sp.v===v,z.sp.esc]",[True,2])
check('cartão mostra o escudo mental',"render();return !!document.querySelector('#c_'+z.id+' .m40-n')||card(z,false).includes('m40-n')",True)
check('alvo sem sanidade recebe no HP',"y.sp={v:0,m:0};const h=y.hp.v;usa(0,y);return y.hp.v<h",True)
print('erros JS:',errors[:3])
print('Mental 40:','OK' if not failed and not errors else failed)
if failed or errors: raise SystemExit(1)
