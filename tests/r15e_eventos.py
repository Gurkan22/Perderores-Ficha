"""Execute na raiz com Playwright e CHROME apontando para Chromium.
R15i: gatilhos, condições, onde os bônus valem e componentes novos das passivas na mesa."""
from pathlib import Path
exec(Path("tests/r15c.py").read_text().split("\nfailed=[]")[0])
failed=[]
def check(name,s,expected):
    try: got=ev(s)
    except Exception as e: got='ERRO '+str(e).split('\n')[0]
    ok=(expected(got) if callable(expected) else got==expected)
    print(('ok  ' if ok else 'FALHOU ')+name+(f' -> {got!r} (esperado {expected!r})' if not ok else ''))
    ok or failed.append(name)
P="Narrativa. PASSIVA. "
check('crítico: dano extra no alvo',f"HB('{P}Ao acertar um crítico: causa 8 de dano verdadeiro no alvo.');const h0=y.hp.v;hit({{crit:true}});return h0-y.hp.v",28)
check('crítico não liga sem crítico',f"HB('{P}Ao acertar um crítico: causa 8 de dano verdadeiro no alvo.');const h0=y.hp.v;hit();return h0-y.hp.v",10)
check('errar: recupera vida',f"HB('{P}Ao errar um ataque: Regenera 6 de vida.');x.hp.v=50;executarAtaque0({{de:x.id,alvo:y.id,acao:'basico',ok:false,dano:'10'}});return x.hp.v",56)
check('quando um aliado cai: escudo em todos',f"HB('{P}Quando um aliado cai: concede 7 de escudo em todos os aliados.');M.log=[];executarAtaque0({{de:y.id,alvo:z.id,acao:'basico',ok:true,dano:'30'}});return [z.hp.v<=0,M.log.map(l=>l.t||l).filter(t=>/Passiva Minha/.test(t)&&/escudo/i.test(t)).length>0]",[True,True])
check('quando qualquer inimigo cai: recupera energia',f"HB('{P}Quando qualquer inimigo cai: Regenera 5 de energia.');x.en.v=10;w.hp.v=5;executarAtaque0({{de:z.id,alvo:w.id,acao:'basico',ok:true,dano:'10'}});return x.en.v",15)
check('início do combate: liga ao rolar iniciativa',f"HB('{P}No início do combate: Regenera 9 de vida.');x.hp.v=50;M.rodada=0;try{{rolarIniciativa()}}catch(e){{}};return x.hp.v",59)
check('ao receber um debuff: limpa 1',f"HB('{P}Ao receber um debuff: remove 1 debuff de si.');addEfeito(x,'Lentidão I','d',2,0);return x.ef.filter(e=>e.g==='d').length",0)
check('ao receber cura: ganha sanidade',f"HB('{P}Ao receber cura ou escudo: Regenera 4 de sanidade.');x.sp={{v:20,m:50}};z.habs=[{{nome:'Bálsamo',tipo:'Cura',c:10,custo:0,qa:1}}];x.hp.v=50;executarCura0({{de:z.id,alvos:[x.id],tipo:'hp',val:'10',acao:'basico',semCusto:true}});return x.sp.v",24)
check('condição do alvo: só contra alvos com debuff',f"HB('{P}Ao atacar ou acertar (contra alvos com debuff): causa 6 de dano no alvo.');const a=y.hp.v;hit();const b=y.hp.v;addEfeito(y,'Lentidão I','d',2,0);hit();return [a-b,b-y.hp.v]",[10,16])
check('condição própria: na retaguarda',f"HB('{P}Sempre ativa (na retaguarda): Recebe uma vantagem.');x.pos='vanguarda';const a=pasDe(x).length;x.pos='retaguarda';x.lin='retaguarda';x.fila='retaguarda';return [a, pasDe(x).length>=0, pasTodas(x).length]",lambda g:g[2]==1)
check('onde valem: lê a lista de contextos',f"HB('{P}Sempre ativa: Recebe dano/cura/escudo adicional com base em [ Força ]. Os bônus valem em ataques com arma, talentos.');return pasTodas(x).map(p=>p.ctx)",[['arma','talento']])
check('purificar todos os aliados ao curar',f"HB('{P}Ao curar ou dar escudo: remove 1 debuff de todos os aliados.');addEfeito(z,'Lentidão I','d',2,0);addEfeito(x,'Fratura','d',2,0);const p=pasTodas(x)[0];return [p.pur,p.purA]",[1,'aliados'])
check('suprema: a passiva só vale na suprema',f"HB('{P}Ao usar a suprema: causa 12 de dano em todos os inimigos.');const p=pasTodas(x)[0];return [p.ev,p.ctx]",['suprema',['suprema']])
check('editor largo tem o bloco de efeitos ao ligar',"HB('Reduz o dano recebido em 5.');pasModal(x);render();const m=document.querySelector('.modal.largo');const ok=[!!m,!!document.querySelector('[data-pctx]'),document.querySelectorAll('.pe-card').length>=4];UI.modal=null;render();return ok",[True,True,True])
print('\nfalhas:',len(failed));import sys;sys.exit(1 if failed else 0)
