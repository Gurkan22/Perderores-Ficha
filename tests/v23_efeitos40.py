"""Execute na raiz com Playwright e CHROME apontando para Chromium.
V40: todos os efeitos especiais do criador de passivas funcionando na mesa."""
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
    if not ok:
        print('FALHOU',name,got,'esperado',expected,ev('return LOG()'));failed.append(name)
    else: print('ok',name)
A="PASSIVA. Ao acertar um ataque: "
check('excedente de cura vira dano','H("PASSIVA. Ao curar ou dar escudo: a cura acima da vida máxima vira dano no inimigo mais próximo, até 6.");z.hp.v=95;const a=y.hp.v+w.hp.v;executarCura0({de:x.id,alvos:[z.id],tipo:"hp",val:"20"});return a-(y.hp.v+w.hp.v)',6)
check('excedente vira dano de sanidade','H("PASSIVA. Ao curar ou dar escudo: a cura acima da vida máxima vira dano de sanidade no inimigo mais próximo, até 6.");y.sp={v:50,m:50};w.sp={v:50,m:50};z.hp.v=95;executarCura0({de:x.id,alvos:[z.id],tipo:"hp",val:"20"});return 100-y.sp.v-w.sp.v',6)
check('excedente de cura vira escudo','H("PASSIVA. Ao ser curado acima da vida máxima: a cura acima da vida máxima vira escudo, até 10.");x.hp.v=95;aplicarCura(x,20,"hp");return x.esc||0',10)
check('dano bloqueado vira cura','H("PASSIVA. Sempre ativa: o dano bloqueado vira cura, até 5 por golpe.");addEfeito(x,"Aumento de defesa I","b",2,0);x.hp.v=50;YH();return x.hp.v',48)
check('escudo perdido vira dano','H("PASSIVA. Sempre ativa: o escudo perdido vira dano no atacante, até 5 por golpe.");x.esc=8;YH();return loss()',5)
check('roubo de vida','H("'+A+'rouba 3 de vida.");x.hp.v=50;hit();return x.hp.v',53)
check('sanidade perdida vira energia','H("PASSIVA. Sempre ativa: o dano de sanidade sofrido vira energia, até 4 por golpe.");x.sp={v:20,m:20};x.en.v=10;aplicarDano(x,6,null,"sp",false);return x.en.v',14)
check('contra-ataque','H("PASSIVA. Ao receber dano: contra-ataca com um ataque básico de até 10 de dano.");YH();return loss()',lambda g:isinstance(g,(int,float)) and g>0)
check('divide o dano do aliado','H("PASSIVA. Sempre ativa (enquanto o aliado escolhido estiver de pé): divide com você o dano que o aliado escolhido recebe, até 8 por golpe.");const p=pasTodas(x).find(p=>p.v23);x.pasEsc={[p.src]:z.id};z.hp.v=100;executarAtaque0({de:y.id,alvo:z.id,acao:"basico",ok:true,dano:"10"});return [100-z.hp.v,100-x.hp.v]',[5,5])
check('barreira de um uso','H("PASSIVA. Ao receber dano: o próximo golpe recebido perde 8 de dano.");YH();const h=x.hp.v;YH();return h-x.hp.v',2)
check('carga no próximo ataque','H("'+A+'o próximo ataque causa +6.");hit();const a=loss();hit();return loss()-a',16)
check('ricochete','H("'+A+'causa 5 de dano em outro inimigo.");hit();return 100-w.hp.v',5)
check('golpe duplo','H("'+A+'o próximo ataque básico atinge também um segundo inimigo.");hit();const a=w.hp.v;hit();return a-w.hp.v',10)
check('dano de sanidade','H("'+A+'causa 4 de dano de sanidade no alvo.");y.sp={v:50,m:50};hit();return 50-y.sp.v',4)
check('−1 de CA por acerto','H("'+A+'reduz a CA do alvo em 1 (até -5).");const c=caEfetiva(y);hit();hit();return c-caEfetiva(y)',2)
check('marca o alvo','H("'+A+'marca o alvo: os aliados causam +4 de dano nele por 1 rodada.");hit();const a=loss();executarAtaque0({de:z.id,alvo:y.id,acao:"basico",ok:true,dano:"10"});return loss()-a',14)
check('rouba um buff','H("'+A+'rouba um buff do alvo.");addEfeito(y,"Aumento de dano I","b",2,0);hit();return [temEf(y,/^Aumento de dano/),temEf(x,/^Aumento de dano/)]',[False,True])
check('prolonga debuffs','H("'+A+'prolonga os debuffs do alvo em 1 rodada.");addEfeito(y,"Lentidão I","d",2,0);const e=y.ef.find(e=>/^Lentidão/.test(e.nome));const d=e.dur;hit();return e.dur-d',1)
check('detona os DoTs','H("'+A+'detona os DoTs do alvo.");addEfeito(y,"Queimadura I","d",3,1);hit();return loss()>10',True)
check('escudo no aliado mais ferido','H("'+A+'concede 6 de escudo ao aliado mais ferido.");z.hp.v=30;z.esc=0;hit();return z.esc',6)
check('buffs duram +1 rodada','H("PASSIVA. Sempre ativa: os buffs que você aplica duram +1 rodada.");_PASATOR=x.id;addEfeito(z,"Aumento de dano I","b",2,0);_PASATOR=null;return z.ef.find(e=>/^Aumento de dano/.test(e.nome)).dur',3)
check('puxa um debuff','H("'+A+'puxa para si 1 debuff de um aliado.");addEfeito(z,"Lentidão I","d",2,0);hit();return [temEf(z,/^Lentidão/),temEf(x,/^Lentidão/)]',[False,True])
check('cura o aliado mais ferido','H("'+A+'cura 5 de HP do aliado com menos HP.");z.hp.v=30;hit();return z.hp.v',35)
check('próximo aliado +dano','H("'+A+'o próximo aliado a agir ganha +5 de dano.");hit();const a=loss();executarAtaque0({de:z.id,alvo:y.id,acao:"basico",ok:true,dano:"10"});return loss()-a',15)
check('reembolso de energia','H("PASSIVA. Ao usar uma habilidade: recupera até 4 da energia da habilidade usada.");x.en.v=30;spell({custo:6});return x.en.v',28)
check('próxima habilidade mais barata','H("'+A+'a próxima habilidade custa 4 a menos.");hit();x.en.v=30;spell({custo:6});return x.en.v',28)
check('−1 na recarga de um talento','H("'+A+'reduz em 1 rodada a recarga de um talento.");x.cdw=[{id:"k1",nome:"Talento",max:3,r:2}];hit();return x.cdw[0].r',1)
check('ganha momento','H("'+A+'ganha 1 ponto de momento.");x.mom={v:0,m:2};hit();return x.mom.v',1)
check('tira 1 acúmulo de DoT','H("'+A+'remove 1 acúmulo de DoT de si.");addEfeito(x,"Sangramento I","d",3,0);const n=x.ef.filter(e=>/^Sangramento/.test(e.nome)).reduce((s,e)=>s+Math.max(1,e.st||1),0);hit();return n-x.ef.filter(e=>/^Sangramento/.test(e.nome)).reduce((s,e)=>s+Math.max(1,e.st||1),0)',1)
check('troca sanidade por energia','H("'+A+'converte até 5 de sanidade em energia.");x.sp={v:20,m:20};x.en.v=10;hit();return [x.sp.v,x.en.v]',[15,15])
check('dividido passa pelo bloqueio de quem protege','H("PASSIVA. Sempre ativa (enquanto o aliado escolhido estiver de pé): divide com você o dano que o aliado escolhido recebe, até 8 por golpe.");const p=pasTodas(x).find(p=>p.v23);x.pasEsc={[p.src]:z.id};x.bloq=2;x.esc=1;z.hp.v=100;executarAtaque0({de:y.id,alvo:z.id,acao:"basico",ok:true,dano:"10"});return [100-z.hp.v,100-x.hp.v,x.esc]',[5,2,0])
r=ev("""const fx=[["conv1",6],["conv2",6],["conv3",10],["bloq",5],["escAtk",5],["roubo",3],["spEn",4],["contra",10],["barreira",8],["carga",6],["ricochete",5],["duplo",0],["spDano",4],["caAlvo",5],["marca",4],["rouba",0],["prolonga",0],["detona",0],["escFerido",6],["buffMais",0],["puxa",0],["curaFerido",5],["proxAliado",5],["reembolso",4],["descHab",4],["cdTal",0],["momento",0],["tiraDot",0],["troca",5]];
const T={conv1:"a cura acima da vida máxima vira dano no inimigo mais próximo, até 6",conv2:"a cura acima da vida máxima vira dano de sanidade no inimigo mais próximo, até 6",conv3:"a cura acima da vida máxima vira escudo, até 10",bloq:"o dano bloqueado vira cura, até 5 por golpe",escAtk:"o escudo perdido vira dano no atacante, até 5 por golpe",roubo:"rouba 3 de vida",spEn:"o dano de sanidade sofrido vira energia, até 4 por golpe",contra:"contra-ataca com um ataque básico de até 10 de dano",barreira:"o próximo golpe recebido perde 8 de dano",carga:"o próximo ataque causa +6",ricochete:"causa 5 de dano em outro inimigo",duplo:"o próximo ataque básico atinge também um segundo inimigo",spDano:"causa 4 de dano de sanidade no alvo",caAlvo:"reduz a CA do alvo em 1 (até −5)",marca:"marca o alvo: os aliados causam +4 de dano nele por 1 rodada",rouba:"rouba um buff do alvo",prolonga:"prolonga os debuffs do alvo em 1 rodada",detona:"detona os DoTs do alvo",escFerido:"concede 6 de escudo ao aliado mais ferido",buffMais:"os buffs que você aplica duram +1 rodada",puxa:"puxa para si 1 debuff de um aliado",curaFerido:"cura 5 de HP do aliado com menos HP",proxAliado:"o próximo aliado a agir ganha +5 de dano",reembolso:"recupera até 4 da energia da habilidade usada",descHab:"a próxima habilidade custa 4 a menos",cdTal:"reduz em 1 rodada a recarga de um talento",momento:"ganha 1 ponto de momento",tiraDot:"remove 1 acúmulo de DoT de si",troca:"converte até 5 de sanidade em energia"};
return fx.filter(([k])=>{const r=pasLerTexto("PASSIVA. Ao acertar um ataque: "+T[k]+".","T");return (r.nao||[]).length||!r.l.length}).map(([k])=>k)""")
check('as 29 frases da lista são lidas pela mesa sem sobra',"return "+__import__('json').dumps(r),[])
print('erros JS:',errors if 'errors' in globals() else [])
print('V23 efeitos:', 'OK' if not failed else failed)
