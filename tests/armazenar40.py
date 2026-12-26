"""Execute na raiz com Playwright e CHROME apontando para Chromium.
V40: efeito "Guarda dano para soltar" (fração do dano recebido por N rodadas, soltar no próximo ataque)."""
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
    ok=expected(got) if callable(expected) else got==expected
    if not ok: print('FALHOU',name,got,'esperado',expected,ev('return LOG()'));failed.append(name)
    else: print('ok',name)
SEMPRE='PASSIVA. Sempre ativa: guarda metade do dano recebido, até 10 por golpe e 30 no total, por 2 rodadas, para soltar no próximo ataque.'
check('frase lida pela mesa',f'const r=pasLerTexto("{SEMPRE}","T");return [r.nao.length,r.l.length>0,JSON.stringify(r.l[0].v23.fx[0])]',[0,True,'{"k":"armazena","v":10,"fr":0.5,"tot":30,"n":2}'])
check('guarda metade do golpe',f'H("{SEMPRE}");YH();return x.arm40&&x.arm40.tot',5)
check('teto por golpe',f'H("{SEMPRE}");executarAtaque0({{de:y.id,alvo:x.id,acao:"basico",ok:true,dano:"40"}});return x.arm40.tot',10)
check('teto total',f'H("{SEMPRE}");x.hp={{v:500,m:500}};for(let i=0;i<5;i++)executarAtaque0({{de:y.id,alvo:x.id,acao:"basico",ok:true,dano:"40"}});return x.arm40.tot',30)
check('escudo gasto também conta',f'H("{SEMPRE}");x.esc=10;YH();return x.arm40.tot',5)
check('um quarto',f'H("PASSIVA. Sempre ativa: guarda um quarto do dano recebido, até 10 por golpe e 30 no total, por 2 rodadas, para soltar no próximo ataque.");executarAtaque0({{de:y.id,alvo:x.id,acao:"basico",ok:true,dano:"20"}});return x.arm40.tot',5)
check('soltar soma no próximo ataque',f'H("{SEMPRE}");executarAtaque0({{de:y.id,alvo:x.id,acao:"basico",ok:true,dano:"20"}});__armazenar40api.soltar(x);const a=loss();hit();return [loss()-a,!!x.arm40]',[20,False])
check('item na folha',f'H("{SEMPRE}");YH();return itensFolha(x).some(i=>i.nome==="Soltar dano guardado")',True)
check('perde no fim do prazo',f'H("{SEMPRE}");M.rodada=1;YH();fimRodada();const a=!!x.arm40;fimRodada();return [a,!!x.arm40]',[True,False])
check('com gatilho: só guarda depois de disparar',f'H("PASSIVA. Ao acertar um ataque: guarda metade do dano recebido, até 10 por golpe e 30 no total, por 2 rodadas, para soltar no próximo ataque.");YH();const a=x.arm40?x.arm40.tot:0;hit();YH();return [a,x.arm40&&x.arm40.tot]',[0,5])
check('botão do jogador pede ao mestre',f'H("{SEMPRE}");YH();souMestre;return typeof pedir',"function")
print('Armazenar 40:', 'OK' if not failed else failed)
