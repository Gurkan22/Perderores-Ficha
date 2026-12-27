"""Executar na raiz com Playwright e CHROME configurado.
V40: Contratação do Magnata por classe (Estrategista escolhe aliado e o bônus acumula por minion; Defensor protege um aliado;
Vanguarda gera Fundos; Golpe de Estado dobra) e checagem das outras invocações."""
from pathlib import Path
exec(Path("tests/combate_r11.py").read_text().split("failed=[]")[0])
failed=[]
def check(name,js,exp):
    try: got=ev(js)
    except Exception as e: got='ERRO '+str(e).split('\n')[0]
    ok=exp(got) if callable(exp) else got==exp
    print('ok' if ok else 'FALHOU',name,'' if ok else [got,exp]);ok or failed.append(name)
ev("""window.hire=(cls,alvo)=>{mTalento(x,'Contratacao');const s=document.querySelector('#tAlvo');if(alvo&&s)s.value=alvo.id;document.querySelector('[data-act=talUsar]').click()};
window.prep=cls=>{setup('magnata',['Contratacao','Golpe De Estado Corporativo']);M.livre=true;x.classe=cls;x.infl=3;x.ac[ctK(x,/fundos/).key]=100;y.hp={v:500,m:500};y.ca=0;y.esc=0;y.bloq=0;y.def=0}""")
check('Estrategista: janela mostra os aliados',"prep('Estrategista');mTalento(x,'Contratacao');const s=document.querySelector('#tAlvo');return [[...s.options].map(o=>o.text),s.closest('label').querySelector('span').textContent.startsWith('Quem recebe o bônus de dano')]",[['Índigo (você)','Aliada'],True])
check('Estrategista: aliado escolhido ganha +8 por ataque',"prep('Estrategista');hire('Estrategista',z);const h=y.hp.v;executarAtaque({de:z.id,alvo:y.id,acao:'basico',ok:true,dano:'10'});return [x.invs[0].alvoAliado===z.id,h-y.hp.v]",[True,18])
check('bônus acumula por minion',"hire('Estrategista',z);const h=y.hp.v;executarAtaque({de:z.id,alvo:y.id,acao:'basico',ok:true,dano:'10'});return [x.invs.length,__magnata40api.bonusPara(z),h-y.hp.v]",[2,16,26])
check('outro aliado não recebe',"const h=y.hp.v;executarAtaque({de:x.id,alvo:y.id,acao:'basico',ok:true,dano:'10'});return h-y.hp.v",10)
check('minion caído tira o bônus dele',"x.invs[0].hp.v=0;return __magnata40api.bonusPara(z)",8)
check('Golpe de Estado dobra o bônus',"const m=x.invs[1];usarTalento(x,talentosDe(x).find(t=>/golpe/i.test(t.nome)),m);return __magnata40api.bonusPara(z)",16)
check('trocar o aliado tocando no minion',"const m=x.invs[1];mVer(m);const b=[...document.querySelectorAll('[data-mg40]')].find(b=>b.textContent==='Índigo');b.click();return [m.alvoAliado===x.id,__magnata40api.bonusPara(x),__magnata40api.bonusPara(z)]",[True,16,0])
check('Defensor: escudo só no aliado escolhido',"prep('Defensor');z.esc=0;x.esc=0;hire('Defensor',z);return [z.esc,x.esc]",[3,0])
check('Defensor: próximo turno protege de novo',"const m=x.invs[0];m.agiuEm=null;agirInv(m,x,true);return z.esc",6)
check('Vanguarda gera 1 Fundo ao agir',"prep('Vanguarda');hire('Vanguarda');const f=ctN(x,/fundos/);const m=x.invs[0];m.agiuEm=null;agirInv(m,x,true);return ctN(x,/fundos/)-f",1)
check('Vanguarda: seletor some',"mTalento(x,'Contratacao');const s=document.querySelector('#tAlvo');return !s||s.closest('label').hidden",True)
check('Duelista continua causando dano',"prep('Duelista');const h=y.hp.v;hire('Duelista');return h-y.hp.v",8)
check('Curandeiro continua curando e Golpe dobra a cura',"prep('Curandeiro');z.hp.v=5;z.hp.m=100;hire('Curandeiro');const a=z.hp.v;const m=x.invs[0];usarTalento(x,talentosDe(x).find(t=>/golpe/i.test(t.nome)),m);m.agiuEm=null;agirInv(m,x,true);return [a,z.hp.v-a]",[13,16])
# outras invocações
ev("window.start17=(id,name)=>{setup(id,[name]);M.ordAj=[];M.livre=true;x.dest=4;x.forc=3;x.int=2;x.espirito=5;try{contadores(x).forEach(c=>x.ac[c.key]=50)}catch(e){};y.hp={v:500,m:500}}")
check('Escudeiro ataca e dá escudo ao caçador',"start17('cacador','Escudeiro');const h=y.hp.v,e=x.esc;mTalento(x,'Escudeiro');document.querySelector('[data-act=talUsar]').click();return [x.invs[0].nome,h-y.hp.v>0,x.esc>e]",['Escudeiro',True,True])
check('Corvos: 3 corvos que agem por rodada',"start17('andarilho','CORVOS MALDITOS');mTalento(x,'CORVOS MALDITOS');document.querySelector('[data-act=talUsar]').click();return [x.invs.length,x.invs.every(c=>c.porRodada&&c.danoInv)]",[3,True])
check('Advogado protege o aliado escolhido',"start17('magnata','Advogado');mTalento(x,'Advogado');document.querySelector('#tAlvo').value=z.id;document.querySelector('[data-act=talUsar]').click();return x.invs[0].advogado===z.id",True)
check('Golem dá dano e escudo',"start17('magoconstrutor','GOLEM DE ROCHA');const h=y.hp.v;mTalento(x,'GOLEM DE ROCHA');document.querySelector('[data-act=talUsar]').click();return [h-y.hp.v>0,z.esc>0]",[True,True])
check('sem erros de JavaScript',"return 1",1)
print('erros JS:',errors[:3])
print('Magnata 40:','OK' if not failed and not errors else failed)
if failed or errors: raise SystemExit(1)
