"""Execute na raiz com Playwright e CHROME apontando para Chromium.
V40: o texto que cada botão do criador gera funciona na mesa (gatilho "Ao atacar ou acertar")."""
from pathlib import Path
exec(Path("tests/combate_r11.py").read_text().split("failed"+"=[]")[0])
_r=Path("tests/r15c.py").read_text();exec(_r[_r.index("ev(\"\"\"window.S="):_r.index("\nfailed"+"=[]")])
ev("""window.H=(desc)=>{HB(desc,'Teste');pasIniCombate&&pasIniCombate();M.log=[];return pasTodas(x).filter(p=>p.v23)};
window.HOLD=()=>pasTodas(x).find(p=>p.v23&&p.v23.holder);
window.LOG=()=>M.log.slice(0,6).map(l=>l.t||l).join(' | ');""")
failed=[]
import json
C=json.load(open('tests/v23_chips40.json'))
T=lambda k:json.dumps(C[k],ensure_ascii=False)
casos={
"Excedente de cura vira dano":'hit();z.hp.v=95;const a=y.hp.v+w.hp.v;executarCura0({de:x.id,alvos:[z.id],tipo:"hp",val:"20"});return a-(y.hp.v+w.hp.v)>0?"ok":"nada"',
"Excedente vira dano de sanidade":'y.sp={v:50,m:50};w.sp={v:50,m:50};hit();z.hp.v=95;executarCura0({de:x.id,alvos:[z.id],tipo:"hp",val:"20"});return y.sp.v+w.sp.v<100?"ok":"nada"',
"Excedente de cura vira escudo":'hit();x.hp.v=95;aplicarCura(x,20,"hp");return (x.esc||0)>0?"ok":"nada"',
"Dano bloqueado vira cura":'addEfeito(x,"Aumento de defesa I","b",2,0);hit();x.hp.v=50;YH();return x.hp.v>46?"ok":"nada"',
"Escudo perdido vira dano":'hit();const a=loss();x.esc=8;YH();return loss()-a>0?"ok":"nada"',
"Roubo de vida":'x.hp.v=50;hit();return x.hp.v>50?"ok":"nada"',
"Sanidade perdida vira energia":'hit();x.sp={v:20,m:20};x.en.v=10;aplicarDano(x,6,null,"sp",false);return x.en.v>10?"ok":"nada"',
"Contra-ataque":'hit();return loss()>10?"ok":"nada"',
"Divide o dano do aliado":'const p=pasTodas(x).find(p=>p.v23);x.pasEsc={[p.src]:z.id};z.hp.v=100;executarAtaque0({de:y.id,alvo:z.id,acao:"basico",ok:true,dano:"10"});return x.hp.v<100?"ok":"nada"',
"Barreira de um uso":'hit();YH();return x.hp.v>90?"ok":"nada"',
"Carga no próximo ataque":'hit();const a=loss();hit();return loss()-a>10?"ok":"nada"',
"Ricochete":'hit();return w.hp.v<100?"ok":"nada"',
"Golpe duplo":'hit();hit();return w.hp.v<100?"ok":"nada"',
"Dano de sanidade":'y.sp={v:50,m:50};hit();return y.sp.v<50?"ok":"nada"',
"−1 de CA por acerto":'const c=caEfetiva(y);hit();return caEfetiva(y)<c?"ok":"nada"',
"Marca o alvo":'hit();const a=loss();executarAtaque0({de:z.id,alvo:y.id,acao:"basico",ok:true,dano:"10"});return loss()-a>10?"ok":"nada"',
"Rouba um buff":'addEfeito(y,"Aumento de dano I","b",2,0);hit();return temEf(x,/^Aumento de dano/)?"ok":"nada"',
"Prolonga debuffs":'addEfeito(y,"Lentidão I","d",2,0);const e=y.ef.find(e=>/^Lentidão/.test(e.nome));hit();return e.dur>2?"ok":"nada"',
"Detona os DoTs":'addEfeito(y,"Queimadura I","d",3,1);hit();return loss()>10?"ok":"nada"',
"Escudo no aliado mais ferido":'z.hp.v=30;hit();return (z.esc||0)>0?"ok":"nada"',
"Buffs duram +1 rodada":'hit();_PASATOR=x.id;addEfeito(z,"Aumento de dano I","b",2,0);_PASATOR=null;return z.ef.find(e=>/^Aumento de dano/.test(e.nome)).dur>2?"ok":"nada"',
"Puxa um debuff":'addEfeito(z,"Lentidão I","d",2,0);hit();return temEf(x,/^Lentidão/)?"ok":"nada"',
"Cura o aliado mais ferido":'z.hp.v=30;hit();return z.hp.v>30?"ok":"nada"',
"Próximo aliado +dano":'hit();const a=loss();executarAtaque0({de:z.id,alvo:y.id,acao:"basico",ok:true,dano:"10"});return loss()-a>10?"ok":"nada"',
"Reembolso de energia":'x.en.v=30;spell({custo:6});return x.en.v>24?"ok":"nada"',
"Próxima habilidade mais barata":'hit();x.en.v=30;spell({custo:6});return x.en.v>24?"ok":"nada"',
"−1 na recarga de um talento":'x.cdw=[{id:"k1",nome:"Talento",max:3,r:2}];hit();return x.cdw[0].r<2?"ok":"nada"',
"Ganha momento (regra 13)":'x.mom={v:0,m:2};hit();return x.mom.v>0?"ok":"nada"',
"Tira 1 acúmulo de DoT":'addEfeito(x,"Sangramento I","d",3,0);hit();return temEf(x,/^Sangramento/)?"nada":"ok"',
"Guarda dano para soltar":'hit();YH();return x.arm40&&x.arm40.tot>0?"ok":"nada"',
"Troca sanidade por energia":'x.sp={v:20,m:20};x.en.v=10;hit();return x.en.v>10?"ok":"nada"',
}
for k,js in casos.items():
    try: r=ev('H('+T(k)+');'+js)
    except Exception as e: r='ERRO '+str(e)[:80]
    print('ok' if r=='ok' else 'FALHOU',k,'' if r=='ok' else r)
