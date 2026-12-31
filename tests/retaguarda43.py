"""Execute na raiz com Playwright e CHROME apontando para Chromium.
V43: turnos extras na retaguarda e troca de linha gastando uma ação."""
from pathlib import Path
exec(Path("tests/combate_r11.py").read_text().split("failed=[]")[0])
p.wait_for_function("!!window.__retaguarda43",timeout=20000)
ev("""window.S=(id,pos='frente',tal=[],extra={})=>{setup(id,tal);M.livre=false;M.vezId=null;M.ordAj=[];Object.assign(x,{pos,dest:6,poder:5,forc:3},extra);M.vez=0;render()};
window.BAS=()=>{const r=classificar(x,{op:'ataque',atk:{acao:'basico'}});if(r.motivo)return 0;r.hadExtra=!!x.extra;registrar(x,r,{op:'ataque'});return r.cat};
window.CONTA=()=>{const l=[];for(let i=0;i<12;i++){const r=BAS();if(!r)break;l.push(r)}return l};
window.VIRA=()=>{const r=M.rodada;for(let i=0;i<9&&M.rodada===r;i++)proximoTurno();for(let i=0;i<9&&x.pos!=='tras'&&atual().id!==x.id;i++)proximoTurno()};
window.IR=()=>__retaguarda43api.mudar(x);""")
failed=[];n=0
def check(nome,s,exp):
    global n;n+=1
    try:got=ev(s)
    except Exception as e:got='ERRO '+str(e)[:300]
    if got!=exp:failed.append(nome);print('FALHOU',nome,'->',got,'esperado',exp,ev('M.log.slice(0,5).map(l=>l.t)'))
P=['principal']
for pos in('frente','tras'):
    c=lambda nome,prep,exp,id='',tal='[]',cfg='{}':check(f'{nome} ({pos})',f"S('{id}','{pos}',{tal},{cfg});{prep};VIRA();return CONTA()",exp)
    c('comum: uma ação','',P)
    c('assassino: duas ações de ataque','',P+['assassino2'],'assassino')
    c('motoqueira DES 5','x.ac=x.ac||{};x.contAdd;const k=contadores(x).find(k=>k.n==="Pilotando");k&&ctSet(x,"Pilotando",1)',P+['extra'],'motoqueira')
    c('ascensão','addEfeito(x,"Ascensão","b",5,0)',P+['extra'])
    c('transformação: 2 extras por rodada','addEfeito(x,"Transformado: Fera","b",5,0)',P+['extra']*2)
    c('forma simbiótica','ctSet(x,"Forma Simbiótica",1)',P+['extra'],'parasita')
    c('2 extras de talento por rodada','x.xtraAte=9',P+['extra'])
    check(f'segunda rodada seguida ({pos})',f"S('assassino','{pos}');VIRA();CONTA();VIRA();return CONTA()",P+['assassino2'])
    check(f'assassino derruba e ganha turno extra ({pos})',f"S('assassino','{pos}');VIRA();const r=classificar(x,{{op:'ataque'}});registrar(x,r,{{op:'ataque'}});y.hp.v=3;executarAtaque({{de:x.id,alvo:y.id,acao:'basico',ok:true,dano:'20'}});return [fora(y),!!x.extra,!!x.extraImed]",[True,True,True])
    check(f'segundo ataque do assassino não vale para mover ({pos})',f"S('assassino','{pos}');VIRA();BAS();return !!classificar(x,{{op:'linha'}}).motivo",True)
    check(f'visitante regenera no começo do turno, uma vez ({pos})',f"S('visitante','{pos}',[],{{en:{{v:0,m:200}}}});x.vez43=1;VIRA();const a=x.en.v;__retaguarda43api.comecaTras();return [a>=6&&a<=9,x.en.v===a]",[True,True])
# trocar de linha
check('recuar gasta a ação',"S('');VIRA();const a=IR();return [a,x.pos,CONTA()]",[True,'tras',[]])
check('assassino recua e ainda ataca',"S('assassino');VIRA();IR();return [x.pos,CONTA()]",['tras',['assassino2']])
check('com turno extra, recua e age de trás',"S('');VIRA();x.extra=true;IR();return [x.pos,CONTA()]",['tras',['extra']])
check('ataca e recua com o turno extra',"S('');VIRA();x.extra=true;BAS();const t=classificar(x,{op:'linha'}).cat;IR();return [t,x.pos,CONTA()]",['extra','tras',[]])
check('sem ação não recua',"S('');VIRA();BAS();return [IR(),x.pos]",[False,'frente'])
check('fora da vez não recua',"S('');VIRA();proximoTurno();return [IR(),x.pos]",[False,'frente'])
check('na rodada seguinte age de trás',"S('');VIRA();IR();VIRA();return CONTA()",P)
check('avança a qualquer hora e não ganha outra ação na vez',"S('','tras',[],{ini:3});VIRA();const v=atual().id!==x.id;IR();let g=0;while(atual().id!==x.id&&g++<5)proximoTurno();return [v,x.pos,atual().id===x.id,CONTA()]",[True,'frente',True,[]])
check('avança e na rodada seguinte age normal',"S('','tras');VIRA();IR();VIRA();return CONTA()",P)
check('imobilizado não troca',"S('');VIRA();addEfeito(x,'Imobilizar','d',2,0);return [IR(),x.pos]",[False,'frente'])
check('mobilidade é livre',"S('');VIRA();addEfeito(x,'Mobilidade','b',2,0);IR();return [x.pos,CONTA()]",['tras',P])
check('mobilidade não duplica a ação',"S('');VIRA();addEfeito(x,'Mobilidade','b',2,0);BAS();IR();return [x.pos,CONTA()]",['tras',[]])
check('quem recua tem a vez encerrada',"S('');VIRA();const v=atual().id;IR();commit();return new Promise(r=>setTimeout(()=>r([v===x.id,atual().id!==x.id,restaAlgo(x)]),900))",[True,True,False])
check('pedido do jogador',"S('');VIRA();UI.pedidos=[{pid:'q1',op:'linha',alvo:x.id,de:x.id}];aplicarAuto();return [x.pos,UI.pedidos.length,CONTA()]",['tras',0,[]])
check('jogador não move outro personagem',"S('');VIRA();UI.pedidos=[{pid:'q2',op:'linha',alvo:x.id,de:z.id}];aplicarAuto();return x.pos",'frente')
check('botão na mesa',"S('');VIRA();UI.painelFechado=false;render();const b=document.querySelector('.painel [data-linha]');const t=b.innerText.replace(/\\s+/g,' ');b.click();return [/Ir para a Retaguarda/i.test(t),/gasta a sua ação/i.test(t),x.pos]",[True,True,'tras'])
check('folha de ações',"S('','tras');VIRA();const i=itensFolha(x).filter(a=>a.d&&a.d.op==='linha');return [i.length,i[0].nome]",[1,'Ir para a Vanguarda'])
check('barra da retaguarda continua ativa no 2º ataque',"S('assassino','tras');VIRA();BAS();render();const a=!!document.querySelector('[data-u22tras=\"'+x.id+'\"]');BAS();render();return [a,!!document.querySelector('[data-u22tras=\"'+x.id+'\"]')]",[True,False])
print(n,'verificações, falhas:',len(failed));print('erros JS:',errors[:5]);b.close();pw.stop()
raise SystemExit(1 if failed or errors else 0)
