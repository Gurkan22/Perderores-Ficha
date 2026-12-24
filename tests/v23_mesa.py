"""Execute na raiz com Playwright e CHROME apontando para Chromium.
V23: acúmulos, gatilhos, condições e efeitos novos das passivas, na mesa."""
from pathlib import Path
exec(Path("tests/combate_r11.py").read_text().split("failed"+"=[]")[0])
_r=Path("tests/r15c.py").read_text();exec(_r[_r.index("ev(\"\"\"window.S="):_r.index("\nfailed"+"=[]")])
ev("""window.H=(desc)=>{HB(desc,'Teste');pasIniCombate&&pasIniCombate();M.log=[];return pasTodas(x).filter(p=>p.v23)};
window.HOLD=()=>pasTodas(x).find(p=>p.v23&&p.v23.holder);
window.LOG=()=>M.log.slice(0,6).map(l=>l.t||l).join(' | ');""")
failed=[]
def check(name,s,expected):
    try: got=ev(s)
    except Exception as e: got='ERRO '+str(e).split('\n')[0]
    if got!=expected:
        print('FALHOU',name,got,'esperado',expected,ev('return LOG()'));failed.append(name)
    else: print('ok',name)
check('ritmo acumula','H("PASSIVA. Acúmulos (até 5): ganha 1 ao acertar um ataque; perde 1 no fim de um turno em que não ganhou. Por acúmulo: +2 de dano.");hit();hit();hit();const a=HOLD().st;const l0=loss();hit();return [a,loss()-l0]',[3,16])
check('ritmo perde','H("PASSIVA. Acúmulos (até 5): ganha 1 ao acertar um ataque; perde 1 no fim de um turno em que não ganhou. Por acúmulo: +2 de dano.");hit();hit();pasEv(x,"fimturno");const a=HOLD().st;pasEv(x,"fimturno");return [a,HOLD().st]',[2,1])
check('ritmo teto','H("PASSIVA. Acúmulos (até 5): ganha 1 ao acertar um ataque. Por acúmulo: +2 de dano.");for(let i=0;i<8;i++)hit();return HOLD().st',5)
check('terceiro golpe','H("PASSIVA. Acúmulos (até 3): ganha 1 ao acertar um ataque; ficam no alvo, um por vez. Ao juntar 3 acúmulos: causa 8 de dano no alvo e zera.");hit();hit();hit();return [loss(),HOLD().v23.stT[y.id]]',[38,0])
check('terceiro golpe troca','H("PASSIVA. Acúmulos (até 3): ganha 1 ao acertar um ataque; ficam no alvo, um por vez. Ao juntar 3 acúmulos: causa 8 de dano no alvo e zera.");hit();hit();executarAtaque0({de:x.id,alvo:w.id,acao:"basico",ok:true,dano:"10"});hit();return [HOLD().v23.stT[y.id]||0,loss()]',[1,30])
check('olho por olho','H("PASSIVA. Sempre ativa (contra o último inimigo que te atacou): +4 de dano.");hit();const a=loss();YH();hit();return [a,loss()-a]',[10,14])
check('ultimo folego','H("PASSIVA. Ao ficar com 1/4 do HP ou menos: ganha 12 de escudo; aplica Aumento de defesa I por 2 rodadas. 1x por combate.");inj(70);const e0=x.esc||0;inj(10);const e1=x.esc||0;return [e0,e1>=12,x.ef.some(e=>/Aumento de defesa/.test(e.nome))]',[0,True,True])
check('transbordar','H("PASSIVA. Ao ser curado acima da vida máxima: a cura acima da vida máxima vira escudo, até 10.");x.hp.v=95;aplicarCura(x,20,"hp");return [x.hp.v,x.esc||0]',[100,10])
check('postura ataque','H("PASSIVA. Postura: escolha no início do combate: Ataque (+4 de dano) ou Guarda (reduz o dano recebido em 3).");hit();return loss()',14)
check('postura guarda','H("PASSIVA. Postura: escolha no início do combate: Ataque (+4 de dano) ou Guarda (reduz o dano recebido em 3).");x.post23={"Teste#v23":1};hit();const a=loss();const h0=x.hp.v;YH();return [a,h0-x.hp.v]',[10,7])
check('fome de poder','H("PASSIVA. Acúmulos (até 6): ganha 1 ao usar uma habilidade. Pode gastar os acúmulos: +2 de dano na próxima habilidade por acúmulo gasto.");spell();spell();const a=HOLD().st,l0=loss();V23.gastar(x,HOLD().src);hit();return [a,HOLD().st,loss()-l0]',[2,0,14])
check('ancora','H("PASSIVA. Sempre ativa (enquanto o aliado escolhido estiver de pé): divide com você o dano que o aliado escolhido recebe, até 8 por golpe.");const p=pasTodas(x).find(p=>p.v23);x.pasEsc={[p.src]:z.id};z.hp.v=100;executarAtaque0({de:y.id,alvo:z.id,acao:"basico",ok:true,dano:"10"});return [100-z.hp.v,100-x.hp.v]',[5,5])
check('primeira impressao','H("PASSIVA. Na sua primeira ação de cada rodada (contra alvo que ainda não agiu nesta rodada): o próximo ataque causa +6.");hit();const a=loss();hit();return [a,loss()-a]',[16,10])
check('pele de pedra','H("PASSIVA. Acúmulos (até 4): ganha 1 ao ser atingido. Por acúmulo: -1 no dano recebido. Com 4 ou mais acúmulos: aplica Aumento de defesa I.");YH();YH();YH();YH();return [HOLD().st,x.ef.some(e=>/Aumento de defesa/.test(e.nome))]',[4,True])
check('dupla perfeita','H("PASSIVA. Ao acertar um ataque (contra alvo atingido por um aliado nesta rodada): causa 5 de dano em outro inimigo.");hit();const a=100-w.hp.v;executarAtaque0({de:z.id,alvo:y.id,acao:"basico",ok:true,dano:"1"});hit();return [a,100-w.hp.v]',[0,5])
check('detonacao','H("PASSIVA. Ao acertar um ataque (contra alvo com 2 ou mais debuffs): detona os DoTs do alvo. 1x por alvo em cada combate.");addEfeito(y,"Sangramento","d",3,2);addEfeito(y,"Lentidão","d",2);hit();const a=loss();hit();return [a>10,loss()-a]',[True,10])
check('colheita de sangue','H("PASSIVA. Ao aplicar um DoT: recupera 3 de HP. 1x por rodada.");x.hp.v=50;_PASATOR=x.id;addEfeito(y,"Sangramento","d",3,1);addEfeito(y,"Queimadura","d",3,1);_PASATOR=null;return x.hp.v',53)
check('patamar dobra','H("PASSIVA. Acúmulos (até 4): ganha 1 ao acertar um ataque. Por acúmulo: +1 de dano. Com 4 ou mais acúmulos: os bônus dobram.");for(let i=0;i<4;i++)hit();const l0=loss();hit();return loss()-l0',18)
check('antiga intacta','const L=HB("PASSIVA. Ao receber dano: ganha 5 de escudo.");return [L.length,!!L[0].v23,L[0].ev]',[1,False,'atingido'])
check('metade cruza 1x','H("PASSIVA. Ao ficar com metade do HP ou menos: ganha 6 de escudo.");inj(40);const a=x.esc||0;inj(15);const b=x.esc||0;x.esc=0;inj(1);return [a,b>=6,x.esc||0]',[0,True,0])
check('barreira','H("PASSIVA. Ao receber dano: o próximo golpe recebido perde 8 de dano.");YH();const h=x.hp.v;YH();return h-x.hp.v',2)
check('ca do alvo','H("PASSIVA. Ao acertar um ataque: reduz a CA do alvo em 1 (até -5).");const c0=caEfetiva(y);for(let i=0;i<7;i++)hit();return c0-caEfetiva(y)',5)
check('marca','H("PASSIVA. Ao acertar um ataque: marca o alvo: os aliados causam +4 de dano nele por 1 rodada.");hit();const a=loss();executarAtaque0({de:z.id,alvo:y.id,acao:"basico",ok:true,dano:"10"});return loss()-a',14)
check('erro contra aliado','H("PASSIVA. Quando um inimigo erra um ataque contra um aliado: ganha 4 de escudo.");executarAtaque0({de:y.id,alvo:z.id,acao:"basico",ok:false,dano:"10"});return x.esc||0',4)
check('aliado atingido 1x','H("PASSIVA. Quando um aliado é atingido: ganha 3 de escudo.");executarAtaque0({de:y.id,alvo:z.id,acao:"basico",ok:true,dano:"1"});executarAtaque0({de:y.id,alvo:z.id,acao:"basico",ok:true,dano:"1"});return x.esc||0',3)
check('troca de linha','H("PASSIVA. Ao trocar de linha: ganha 5 de escudo.");commit();x.pos="tras";commit();return x.esc||0',5)
check('energia negativa','H("PASSIVA. Ao ficar com energia negativa: recupera 5 de HP.");x.hp.v=50;const e=x.en.v;x.en.v=-3;checarEnergia(x,e);return x.hp.v',55)
check('mesmo alvo','H("PASSIVA. Ao acertar o mesmo alvo duas vezes seguidas: causa 4 de dano de sanidade no alvo.");y.sp={v:50,m:50};hit();const a=y.sp.v;hit();return [a,y.sp.v]',[50,46])
check('valor causado','H("PASSIVA. Acúmulos (até 5): ganha 1 a cada 15 de dano causado. Por acúmulo: +1 de dano.");hit();const a=HOLD().st;hit();return [a,HOLD().st]',[0,1])
check('acumulo no alvo -CA','H("PASSIVA. Acúmulos (até 5): ganha 1 ao acertar um ataque; ficam no alvo. Por acúmulo: -1 de CA no alvo.");const c0=caEfetiva(y);hit();hit();return c0-caEfetiva(y)',2)
check('desconto','H("PASSIVA. Ao acertar um ataque: a próxima habilidade custa 4 a menos.");hit();x.en.v=30;spell({custo:6});return x.en.v',28)
check('so com reserva','H("PASSIVA. Ao acertar um ataque: ganha 4 de escudo. Só com 20 ou mais de energia.");x.en.v=10;hit();const a=x.esc||0;x.en.v=25;hit();return [a,x.esc||0]',[0,4])
print('V23 mesa:', 'OK' if not failed else failed)
