"""Executar na raiz com Playwright e CHROME configurado.
V40: Caminho do Invocador (Toca/coelhos, Sethos, Thyforen, recarga após destruída, Grau III)."""
from pathlib import Path
exec(Path("tests/combate_r11.py").read_text().split("failed=[]")[0])
failed=[]
def check(name,js,exp):
    try: got=ev(js)
    except Exception as e: got='ERRO '+str(e).split('\n')[0]
    ok=exp(got) if callable(exp) else got==exp
    print('ok' if ok else 'FALHOU',name,'' if ok else [got,exp]);ok or failed.append(name)
ev("""window.cam=(g,cria)=>{setup('cavaleirosdeesmeralda',['CAMINHO DO INVOCADOR'+(g?' '+['','I','II','III'][g]:'')]);M.livre=true;x.espirito=5;y.hp={v:500,m:500};y.ca=0;y.esc=0;y.bloq=0;y.def=0;y.res=[];usar(cria)};
window.usar=cria=>{const t=talentosDe(x)[0];mTalento(x,t.nome);const s=document.querySelector('#tCria');if(s&&cria)s.value=cria;document.querySelector('[data-act=talUsar]').click()};
window.nomes=()=>(x.invs||[]).map(m=>m.nome)""")
check('Grau 0: Toca com 2 coelhos (HP 16+ESP)',"cam(0,'toca');return [nomes(),x.invs[0].hp.m]",[['Toca Espiritual','Coelho Espiritual','Coelho Espiritual'],21])
check('Grau I: escolher Sethos invoca Sethos e dá escudo a todos',"setup('cavaleirosdeesmeralda',['CAMINHO DO INVOCADOR I']);M.livre=true;x.espirito=5;x.esc=0;z.esc=0;usar('sethos');return [nomes(),x.invs[0].hp.m,x.esc>=6,z.esc>=6]",[['Sethos, o Cervo Protetor'],20,True,True])
check('Sethos salva o aliado que cai, some e o talento entra em recarga',"z.hp.v=5;aplicarDano(z,50,null,'hp',false);return [z.hp.v,nomes(),(x.cdw||[]).map(c=>c.r)]",[15,[],[4]])
check('Grau II: Thyforen ataca com dano espiritual e deixa chamas',"cam(2,'thyforen');const t=x.invs[0];return [t.nome,t.hp.m,t.tipoInv,y.hp.v<500,y.ef.some(e=>/Chamas de Thyforen/.test(e.nome))]",['Thyforen, o Urso em Chamas',25,'Espiritual',True,True])
check('uma criatura do Caminho por vez',"usar('toca');return nomes()",['Thyforen, o Urso em Chamas'])
check('destruída: 4 rodadas de recarga',"const t=x.invs[0];aplicarDano(t,999,null,'hp',false);commit();return [(x.cdw||[]).map(c=>c.r),nomes()]",[[4],[]])
check('em recarga não pode usar',"return estadoTal(x,talentosDe(x)[0]).ok",False)
check('coelhos: +2 por coelho na próxima invocação e somem',"cam(0,'toca');invocar(x,'Lobo',10,{danoInv:'10'});const m=x.invs.at(-1);const h=y.hp.v;agirInv(m,x,true);return [h-y.hp.v,nomes().filter(n=>/coelho/i.test(n)).length]",[14,0])
check('sem coelhos o dano volta ao normal',"const m=x.invs.at(-1);m.agiuEm=null;const h=y.hp.v;agirInv(m,x,true);return h-y.hp.v",10)
check('Grau III: Toca ganha ESP e as outras invocações também',"cam(3,'toca');invocar(x,'Lobo',10,{});return [x.invs[0].hp.m,x.invs.at(-1).hp.m]",[26,15])
check('a Toca caiu: coelhos somem',"cam(0,'toca');aplicarDano(x.invs[0],999,null,'hp',false);commit();return nomes()",['Toca Espiritual'])
print('erros JS:',errors[:3])
print('Invocador 40:','OK' if not failed and not errors else failed)
if failed or errors: raise SystemExit(1)
