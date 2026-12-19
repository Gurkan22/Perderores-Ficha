"""Execute na raiz com Playwright e CHROME apontando para Chromium.
Revisão R15e: passivas criadas pelo jogador lidas do texto e aplicadas sozinhas."""
from pathlib import Path
exec(Path("tests/combate_r11.py").read_text().split("failed=[]")[0])
ev("""window.S=()=>{setup();M.livre=false;M.log=[];const w=novoAliado({nome:'Quarto',lado:'i',hp:{m:100,v:100}});w.ini=3;M.c.push(w);window.w=w;render()};
window.HB=(desc,nome='Minha',extra)=>{S();x.habs=[{nome:'Golpe',tipo:'Dano',d:10,custo:0,qa:1},{nome,tipo:'Passiva',desc}];if(extra)extra();return pasDe(x)};
window.RES=()=>pasDe(x).map(p=>pasResumo(p));
window.YH=()=>executarAtaque0({de:y.id,alvo:x.id,acao:'basico',ok:true,dano:'10'});""")
failed=[]
def check(name,s,expected):
    try: got=ev(s)
    except Exception as e: got='ERRO '+str(e).split('\n')[0]
    ok=(expected(got) if callable(expected) else got==expected)
    print(('ok  ' if ok else 'FALHOU ')+name+(f' -> {got!r} (esperado {expected!r})' if not ok else ''))
    ok or failed.append(name)

# leitura do texto
check('lê redução fixa',"HB('Reduz o dano recebido em 5.');return RES()",['Sempre: −5 no dano recebido'])
check('lê passiva gerada pela criação de ficha',"HB('Sangue quente. PASSIVA. Ao atacar ou acertar: aplica Sangramento I [Causa dano] por 2 rodadas. Recebe dano/cura/escudo adicional com base em [ Força ]. Ganha 1 acúmulo a cada ativação (máx. 3); o efeito exige 3 acúmulos e os consome.');const p=pasDe(x)[0];return [p.ev,p.gEf,p.gDur,p.fxF,p.stMax,p.stModo,p.ganho]",['acertar',['Sangramento I'],2,'forca',3,'cheio','acertar'])
check('separa gatilhos diferentes na mesma passiva',"HB('Recebe +2 de esquiva. Ao ser atingido, causa [ 1d4 + Constituição ] de dano de retorno no atacante.');return pasDe(x).map(p=>[p.ev,p.desvio||0,p.dmg||0])",[['sempre',2,0],['atingido',0,'1d4 + constituicao']])
check('mostra o que não entendeu',"HB('Recebe metade do dano na sanidade. Reduz o dano recebido em 2.');pasDe(x);return x.pasNao",[['Minha',['recebe metade do dano na sanidade']]])
check('ignora passiva estruturada (motor R11)',"S();x.habs=[{nome:'Sentinela',tipo:'Passiva',desc:'Reduz o dano recebido em 5.',pas:{gat:'sempre'}}];return pasDe(x).length",0)
check('passiva estruturada: só o efeito próprio é lido',"S();x.habs=[{nome:'Sentinela',tipo:'Passiva',desc:'Reduz o dano recebido em 5.',pas:{gat:'dano',livre:'causa 4 de dano no atacante'}}];return pasDe(x).map(p=>[p.ev,p.dmg||0,p.red||0])",[['atingido',4,0]])
check('tipo escrito de outro jeito também conta',"S();x.habs=[{nome:'P',tipo:'passivo',desc:'+3 de acerto.'}];return acertoEf(x).b",3)

# bônus fixos e condições
check('redução fixa no golpe',"HB('Reduz o dano recebido em 5.');YH();return 100-x.hp.v",5)
check('esquiva e retorno de dano',"HB('Recebe +2 de esquiva. Ao ser atingido, causa [ 1d4 + Constituição ] de dano de retorno no atacante.',undefined,()=>{x.bloq=3});const d=desvioEf(x).b;YH();return [d,loss()>=4&&loss()<=7]",[2,True])
check('crítico 19 e vantagem',"HB('Sempre ativa: Acerto crítico com 19 ou 20 no dado. Recebe uma vantagem.');return [margemCrit(x),modoRol(x)]",[19,'v'])
check('condição: metade do HP',"HB('Enquanto estiver abaixo da metade do HP, recebe +10 de dano.');hit({dano:'10',tipo:''});const a=loss();x.hp.v=40;hit({dano:'10',tipo:''});return [a,loss()-a]",[10,20])
check('fórmula de atributo no dano',"HB('Recebe dano adicional com base em [ 2x Força ].',undefined,()=>{x.forc=4});hit({dano:'10',tipo:''});return loss()",18)
check('fórmula só em ataque com arma',"HB('Ataques com arma recebem dano adicional com base em [ Força ].',undefined,()=>{x.forc=5;x.arma={rank:'F',aprim:[],d:10,regen:0,tipo:'Corpo a corpo'}});hit({dano:'10',tipo:''});const a=loss();spell({d:10});return [a,loss()-a]",[15,10])
check('bônus só em habilidades',"HB('Ao usar uma habilidade, ganha +5 de dano.');hit({dano:'10',tipo:''});const a=loss();spell({d:10});return [a,loss()-a]",[10,15])
check('curas recebem bônus, energia não',"HB('Suas curas recebem +6.');z.hp.m=200;z.hp.v=20;executarCura0({de:x.id,acao:'basico',tipo:'hp',val:'10',alvos:[z.id]});const a=z.hp.v-20;z.en={v:0,m:100};executarCura0({de:x.id,acao:'basico',tipo:'en',val:'10',alvos:[z.id]});return [a,z.en.v]",[16,10])
check('fórmula que não vale em autocura',"HB('Recebe dano/cura/escudo (não se aplica a autocura/autoescudo) adicional com base em [ Poder ].',undefined,()=>{x.poder=7;x.hp.v=50;z.hp.m=200;z.hp.v=20});executarCura0({de:x.id,acao:'basico',tipo:'hp',val:'10',alvos:[x.id]});executarCura0({de:x.id,acao:'basico',tipo:'hp',val:'10',alvos:[z.id]});return [x.hp.v-50,z.hp.v-20]",[10,17])

# gatilhos
check('regeneração no início do turno',"HB('No início do seu turno, regenera 12 de HP e 5 de energia.',undefined,()=>{x.hp.v=50;x.en={v:10,m:100}});inicioDaVez(x);return [x.hp.v,x.en.v]",[62,15])
check('sempre ativa: regenera por turno',"HB('PASSIVA. Sempre ativa: Regenera 10 de vida.',undefined,()=>{x.hp.v=50});inicioDaVez(x);return x.hp.v",60)
check('acúmulos que somam dano',"HB('Ao acertar um ataque, ganha 1 acúmulo de fúria (até 5 acúmulos). Cada acúmulo concede +2 de dano.');hit({dano:'10',tipo:''});const a=loss();hit({dano:'10',tipo:''});return [a,loss()-a,pasDe(x)[0].st]",[10,12,2])
check('ao derrotar: recupera energia e HP',"HB('Ao derrotar um inimigo, recupera 20 de energia e 15 de HP.',undefined,()=>{x.hp.v=50;x.en={v:10,m:100};y.hp.v=5});hit({dano:'10',tipo:''});return [x.en.v,x.hp.v]",[30,65])
check('debuff ao acertar',"HB('Seus ataques aplicam Lentidão I no alvo por 2 rodadas.');hit({dano:'10',tipo:''});const f=y.ef.find(e=>e.nome==='Lentidão I');return f?f.dur:null",2)
check('acúmulos completos disparam e zeram',"HB('Sangue. PASSIVA. Ao atacar ou acertar: aplica Sangramento I [x] por 2 rodadas. Ganha 1 acúmulo a cada ativação (máx. 3); o efeito exige 3 acúmulos e os consome.');hit({dano:'10',tipo:''});hit({dano:'10',tipo:''});const a=y.ef.some(e=>/^Sangramento/.test(e.nome));hit({dano:'10',tipo:''});return [a,y.ef.some(e=>/^Sangramento/.test(e.nome)),pasDe(x)[0].st]",[False,True,0])
check('bônus armado vale na próxima ação e some',"HB('A cada turno aliado, ganha 1 acúmulo de foco (máximo 2). Com 2 acúmulos, consome todos e o próximo ataque causa +20 de dano.');inicioDaVez(z);inicioDaVez(z);const p=pasDe(x)[0];const pr=!!p.armado;hit({dano:'10',tipo:''});const a=loss();hit({dano:'10',tipo:''});return [pr,a,loss()-a,!!pasDe(x)[0].armado]",[True,30,10,False])
check('ao esquivar: +5 no próximo ataque',"HB('Ao esquivar, recebe +5 de dano no próximo ataque.');executarAtaque0({de:y.id,alvo:x.id,acao:'basico',ok:false,esquivou:true,dano:''});hit({dano:'10',tipo:''});const a=loss();hit({dano:'10',tipo:''});return [a,loss()-a]",[15,10])
check('ao curar: energia com recarga',"HB('PASSIVA. Ao curar ou dar escudo: Regenera 8 de energia. Recarga de 2 rodadas.',undefined,()=>{x.en={v:0,m:100};z.hp.m=200});executarCura0({de:x.id,acao:'basico',tipo:'hp',val:'5',alvos:[z.id]});executarCura0({de:x.id,acao:'basico',tipo:'hp',val:'5',alvos:[z.id]});const a=x.en.v;M.rodada+=2;executarCura0({de:x.id,acao:'basico',tipo:'hp',val:'5',alvos:[z.id]});return [a,x.en.v]",[8,16])
check('quando um aliado agir: buff no aliado que agiu',"HB('PASSIVA. Quando um aliado agir: aplica Aumento de precisão I [x] em um aliado.');registrar(z,{cat:'principal'},{op:'ataque'});return z.ef.map(e=>e.nome)",['Aumento de precisão I'])
check('fim do turno: dano em todos os inimigos',"HB('No fim do turno, causa 5 de dano a todos os inimigos.');fimDoTurno(x);return [loss(),100-w.hp.v]",[5,5])
check('buff fixo em si no início do combate',"HB('Sempre ativa: aplica Aumento de defesa I [x].');rolarIniciativa();const f=x.ef.find(e=>e.nome==='Aumento de defesa I');return f?!!f.inf:null",True)
check('uma vez por rodada',"HB('Ao acertar, recupera 5 de HP. Uma vez por rodada.',undefined,()=>{x.hp.v=50});hit({dano:'10',tipo:''});hit({dano:'10',tipo:''});const a=x.hp.v;M.rodada++;hit({dano:'10',tipo:''});return [a,x.hp.v]",[55,60])
check('caído não dispara passiva',"HB('Ao ser atingido, causa 6 de dano no atacante.',undefined,()=>{x.hp.v=5});YH();return loss()",0)

# custo e ativação manual
check('custo vira botão Ativar',"HB('PASSIVA. Ao receber dano: aplica Aumento de defesa I [x] em si. Custa 10 de HP para ativar.');mAgir(x);render();const b=document.querySelector('[data-pasatv]');b&&b.click();return [!!b,x.hp.v,x.ef.map(e=>e.nome)]",[True,90,['Aumento de defesa I']])
check('jogador pede para ativar',"HB('Quando estiver encurralado: recebe 10 de escudo. Custa 5 de sanidade para ativar.',undefined,()=>{x.sp={v:20,m:20}});const k=pasChave(pasDe(x)[0]);executarPedido0({op:'pasAtv',de:x.id,alvo:x.id,k});return [x.sp.v,x.esc]",[15,10])
check('painel mostra o resumo e os trechos não lidos',"HB('Reduz o dano recebido em 5. Faz chover sapos.');mAgir(x);render();const t=document.querySelector('.pas-man').textContent;return [/−5 no dano recebido/.test(t),/chover sapos/.test(t)]",[True,True])

# editor
check('editor traz a passiva lida e salva só o que mudou',"HB('Reduz o dano recebido em 5. Recebe +2 de esquiva.');pasModal(x);render();const n=document.querySelectorAll('.pas-it').length;document.querySelector('[data-passave]').click();return [n,x.pasMan,pasDe(x).length]",[1,[],1])
check('editar a passiva lida passa a valer no lugar do texto',"HB('Reduz o dano recebido em 5.');pasModal(x);render();document.querySelector('[data-pf=\"0|red\"]').value='8';document.querySelector('[data-passave]').click();YH();return [x.pasMan.length,x.pasMan[0].src,100-x.hp.v]",[1,'Minha#0',2])
check('remover a passiva lida desliga',"HB('Reduz o dano recebido em 5.');pasModal(x);render();document.querySelector('[data-pasdel=\"0\"]').click();document.querySelector('[data-passave]').click();YH();return [x.pasOff,100-x.hp.v]",[['Minha#0'],10])
check('ler os textos de novo desfaz ajustes',"HB('Reduz o dano recebido em 5.');x.pasMan=[{nome:'X',src:'Minha#0',v2:1,ev:'sempre',red:1}];x.pasOff=[];pasModal(x);render();document.querySelector('[data-pasreset]').click();document.querySelector('[data-passave]').click();YH();return [x.pasMan,100-x.hp.v]",[[],5])
check('passiva manual antiga abre convertida',"S();x.pasMan=pasLimpa([{nome:'Velha',red:3,gat:'acertar',gEf:'Envenenamento I',gDur:2}]);pasModal(x);return UI.pasEd.l.map(p=>[p.ev,p.red||0,(p.gEf||[]).join()])",[['sempre',3,''],['acertar',0,'Envenenamento I']])
check('editor com custo, efeitos e acúmulos',"S();x.habs=[{nome:'P',tipo:'Passiva',desc:''}];pasModal(x);render();const q=k=>document.querySelector('[data-pf=\"0|'+k+'\"]');q('ev').value='acertar';q('gEf').value='Sangramento I, Lentidão I';q('stMax').value='3';q('stModo').value='cheio';q('ganho').value='acertar';document.querySelector('[data-passave]').click();const p=x.pasMan[0];return [p.ev,p.gEf,p.stMax,p.stModo,p.ganho]",['acertar',['Sangramento I','Lentidão I'],3,'cheio','acertar'])
check('pedido do jogador leva as desligadas',"S();executarPedido0({op:'pasMan',de:x.id,alvo:x.id,cfg:[],off:['A#0']});return x.pasOff",['A#0'])

print('erros JS:',errors[:3])
b.close();pw.stop()
if failed or errors: raise SystemExit(1)
