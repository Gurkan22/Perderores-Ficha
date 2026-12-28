"""Executar na raiz com Playwright e CHROME configurado.
V40: Desperto usa a habilidade como ação extra (1× por rodada) em qualquer ordem."""
from pathlib import Path
exec(Path("tests/combate_r11.py").read_text().split("failed=[]")[0])
failed=[]
def check(name,js,exp):
    try: got=ev(js)
    except Exception as e: got='ERRO '+str(e).split('\n')[0][:150]
    ok=exp(got) if callable(exp) else got==exp
    print('ok' if ok else 'FALHOU',name,'' if ok else [got,exp]);ok or failed.append(name)
ev("""window.prep=(orig)=>{setup(orig);x.habs=[{nome:'Palma',tipo:'Dano',elem:'N/A',d:10,c:0,s:0,custo:5},{nome:'Chute',tipo:'Dano',elem:'N/A',d:8,c:0,s:0,custo:5}];y.ca=0;y.hp={v:300,m:300};M.livre=false;rolarIniciativa();M.ordem=null;M.vez=ordemAtual().indexOf(x);M.vezId=x.id;commit();render()};
window.hab=i=>{document.querySelectorAll('[data-act=usarHab][data-c="'+x.id+'"]')[i].click();document.querySelectorAll('.modal input[type=checkbox]').forEach(c=>{c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}))});document.querySelector('[data-act=hUsar]').click();render()};
window.cls=op=>{const r=classificar(x,op);return r.motivo?'bloqueado':r.cat}""")
check('habilidade primeiro usa a ação extra',"prep('desperto');hab(0);return [x.despR===M.rodada,cls({op:'ataque',atk:{acao:'basico'}})]",[True,'principal'])
check('depois ainda ataca (ação principal)',"executarAtaque({de:x.id,alvo:y.id,acao:'basico',ok:true,nat:10,dano:'5'});commit();return cls({op:'hab',i:1})",'bloqueado')
check('ordem ataque → habilidade continua valendo',"prep('desperto');executarAtaque({de:x.id,alvo:y.id,acao:'basico',ok:true,nat:10,dano:'5'});commit();return cls({op:'hab',i:0})",'extra-passiva')
check('duas habilidades: uma extra e uma principal',"prep('desperto');hab(0);return [cls({op:'hab',i:1}),(hab(1),cls({op:'ataque',atk:{acao:'basico'}}))]",['principal','bloqueado'])
check('sem Despertar a habilidade gasta a ação principal',"prep('mercenario');hab(0);return cls({op:'ataque',atk:{acao:'basico'}})",'bloqueado')
print('erros JS:',errors[:3])
print('Desperto 40:','OK' if not failed and not errors else failed)
if failed or errors: raise SystemExit(1)
