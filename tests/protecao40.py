"""Execute na raiz com Playwright e CHROME apontando para Chromium.
V40: Proteção I/II/III — puxar parte do dano de um aliado, reduzido pelas defesas de quem protege."""
from pathlib import Path
exec(Path("tests/combate_r11.py").read_text().split("failed=[]")[0])
p.wait_for_function("!!window.__protecao40api",timeout=10000)
failed=[]
def check(name,got,exp):
    ok=exp(got) if callable(exp) else got==exp
    print('ok' if ok else 'FALHOU',name,'' if ok else [got,exp]);ok or failed.append(name)
PREP="setup();M.livre=false;UI.modal=null;x.habs=[{nome:'Guarda',tipo:'Passiva',custo:0,desc:'PASSIVA. Sempre ativa: aplica Proteção II [Até 16 do dano] em um aliado.'}];x.hp={v:100,m:100};x.esc=0;x.bloq=0;x.prot40=null;z.hp={v:100,m:100};z.esc=0;"
check('quem tem a passiva é reconhecido',ev(PREP+"return [__protecao40api.nivelDe(x),__protecao40api.pctDe(x)]"),[2,16])
check('leitor da passiva não reclama da Proteção',ev("return pasLerTexto('PASSIVA. Sempre ativa: aplica Proteção II [Até 16 do dano] em um aliado.','Guarda').nao"),[])
check('dano no aliado: até 16 vai para quem protege',ev(PREP+"x.prot40=z.id;aplicarDano(z,20,'Cortante','hp');return [z.hp.v,x.hp.v]"),[96,84])
check('DoT fora de ataque não usa bloqueio',ev(PREP+"x.prot40=z.id;x.bloq=4;aplicarDano(z,20,null,'hp');return x.hp.v"),84)
check('escudo de quem protege absorve a parte puxada',ev(PREP+"x.prot40=z.id;x.esc=6;aplicarDano(z,20,'Cortante','hp');return [z.hp.v,x.hp.v,x.esc]"),[96,90,0])
check('Aumento de defesa de quem protege reduz',ev(PREP+"x.prot40=z.id;addEfeito(x,'Aumento de defesa I','b',2,0);aplicarDano(z,20,'Cortante','hp');return [z.hp.v,x.hp.v]"),[96,88])
check('resistência de quem protege reduz',ev(PREP+"x.prot40=z.id;x.res=['Cortante'];aplicarDano(z,20,'Cortante','hp');return [z.hp.v,x.hp.v]"),[96,92])
check('dano Verdadeiro não é puxado',ev(PREP+"x.prot40=z.id;aplicarDano(z,20,'Verdadeiro','hp');return [z.hp.v,x.hp.v]"),[80,100])
check('sanidade não é puxada',ev(PREP+"x.prot40=z.id;z.sp={v:20,m:20};aplicarDano(z,6,null,'sp');return [z.sp.v,x.hp.v]"),[14,100])
check('Proteção III puxa até 32',ev(PREP+"x.habs[0].desc='PASSIVA. Sempre ativa: aplica Proteção III.';x.prot40=z.id;aplicarDano(z,20,'Cortante','hp');return [z.hp.v,x.hp.v]"),[100,80])
check('Proteção I puxa até 8',ev(PREP+"x.habs[0].desc='PASSIVA. Sempre ativa: aplica Proteção I.';x.prot40=z.id;aplicarDano(z,20,'Cortante','hp');return [z.hp.v,x.hp.v]"),[88,92])
check('sem escolha: protege o mais ferido',ev(PREP+"z.hp.v=30;aplicarDano(z,20,'Cortante','hp');return [z.hp.v,x.hp.v]"),[26,84])
check('quem protege caído não puxa',ev(PREP+"x.prot40=z.id;x.hp.v=0;aplicarDano(z,20,'Cortante','hp');return z.hp.v"),80)
check('não protege a si mesmo',ev(PREP+"x.prot40=z.id;aplicarDano(x,20,'Cortante','hp');return [x.hp.v,z.hp.v]"),[80,100])
check('inimigo não é protegido',ev(PREP+"y.hp={v:100,m:100};x.prot40=null;aplicarDano(y,20,'Cortante','hp');return [y.hp.v,x.hp.v]"),[80,100])
r=ev(PREP+"x.prot40=z.id;x.bloq=4;M.vez=ordemAtual().indexOf(y);M.vezId=y.id;mAtaque(y,z.id);render();document.querySelector('[data-act=aBloq]')?document.querySelector('[data-act=aRecebe],[data-act=aBloq]').click():0;return 1")
r=ev("const d=document.getElementById('aDano');if(d)d.value='20';const c=document.querySelector('[data-act=aConf]');c&&c.click();return [z.hp.v,x.hp.v,JSON.stringify(M.log.slice(-5))]")
check('num ataque, o bloqueio de quem protege entra',[r[0],r[1],'bloqueio −4' in r[2],r[2].count('bloqueio −4')],[96,88,True,1])
check('item na folha para escolher o protegido',ev(PREP+"return itensFolha(x).some(i=>i.nome==='Proteger aliado')"),True)
ev(PREP+"render();const b=document.createElement('button');b.dataset.prot40abre=x.id;document.body.appendChild(b);b.click();b.remove();return 1")
p.wait_for_timeout(150)
ev("document.getElementById('prot40sel').value=z.id;document.querySelector('[data-prot40ok]').click();return 1")
check('escolha salva',ev("return C(x.id).prot40===z.id"),True)
p.screenshot(path='/tmp/v3/w/prot_log.png')
print('Proteção 40:','OK' if not failed else failed)
