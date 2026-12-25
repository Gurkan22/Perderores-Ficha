"""Execute na raiz com Playwright e CHROME apontando para Chromium.
V38: jogador removido volta com o mesmo personagem ou outro; mestre pode banir o jogador."""
from pathlib import Path
import json
exec(Path("tests/smoke.py").read_text().split("go('/')")[0])
p.add_init_script("window.__MESA__={mesa:'abc',mestre:'gm'}")
go('/solo')
failed=[]
def check(n,s,esp):
    try: g=ev(s)
    except Exception as e: g='ERRO '+str(e).split('\n')[0]
    ok=esp(g) if callable(esp) else g==esp
    print(('ok ' if ok else 'FALHOU ')+n+('' if ok else f' -> {g!r} (esperado {esp!r})'));ok or failed.append(n)
ev("""MODO='db';M.c=[];M.rodada=1;M.vez=0;P={};window.sent=[];
DB={doc:p=>({set:async o=>sent.push([p,clone(o)]),update:async o=>sent.push([p,clone(o)])}),collection:()=>({onSnapshot(){}})};
window.pj=(n)=>novoAliado({id:'p_uid',dono:'uid',nome:n,hp:{m:30,v:30}});""")
check('módulo carregado',"return !!window.__mesa38api",True)
# relógio do jogador atrasado: o personagem novo tem t menor que a marca de remoção do mestre
check('mestre remove e o personagem sai',"souMestre=true;meuId='gm';JOGS={uid:{mestre:'gm',c:pj('Velho'),t:5000,fv:0}};M.fora={};montarP();const a=!!P.uid;tirarPJ('uid');delete P.uid;montarP();return [a,!!P.uid]",[True,False])
check('jogador vê o painel para entrar de novo',"souMestre=false;meuId='uid';MEUJOG={mesas:{abc:JOGS.uid}};montarP();render();return [!meu(),!!document.querySelector('.entrar')]",[True,True])
check('volta com o mesmo personagem mesmo com relógio atrasado',"P.uid=pj('Velho');salvarMeuPJ(P.uid);const r=MEUJOG.mesas.abc;r.t=1;JOGS={uid:r};montarP();return [!!meu(),r.fv===M.fora.uid]",[True,True])
check('mestre também enxerga a volta',"souMestre=true;meuId='gm';montarP();return !!P.uid",True)
check('pode trocar de personagem',"souMestre=false;meuId='uid';P.uid=pj('Outro');salvarMeuPJ(P.uid);JOGS={uid:MEUJOG.mesas.abc};montarP();return meu()&&meu().nome",'Outro')
check('relógio adiantado não desfaz a remoção',"souMestre=true;meuId='gm';const r=JOGS.uid;r.t=9e15;tirarPJ('uid');montarP();return !!P.uid",False)
# banir
check('banir tira o jogador',"souMestre=false;meuId='uid';P.uid=pj('Outro');salvarMeuPJ(P.uid);JOGS={uid:MEUJOG.mesas.abc};souMestre=true;meuId='gm';montarP();const a=!!P.uid;__mesa38api.banir('uid');montarP();return [a,!!P.uid,!!M.ban.uid]",[True,False,True])
check('banido não volta nem com personagem novo',"souMestre=false;meuId='uid';P.uid=pj('Terceiro');salvarMeuPJ(P.uid);JOGS={uid:Object.assign({},MEUJOG.mesas.abc,{fv:M.fora.uid,t:Date.now()})};montarP();render();return [!!meu(),document.body.textContent.includes('O mestre tirou você desta mesa')]",[False,True])
check('banido não faz pedidos',"let feito=0;const s=gravar;window.gravar=()=>{feito++};try{pedir({op:'ataque',alvo:'x'})}finally{window.gravar=s}return feito",0)
check('lista de pessoas mostra banidos e liberar',"souMestre=true;meuId='gm';UI.peers=[];mPessoas();return [!!document.querySelector('[data-desban38=\"uid\"]'),document.body.textContent.includes('Banidos desta mesa')]",[True,True])
check('liberar devolve a entrada',"document.querySelector('[data-desban38=\"uid\"]').click();JOGS={uid:Object.assign({},JOGS.uid,{fv:M.fora.uid})};montarP();return [!M.ban.uid,!!P.uid]",[True,True])
check('botão de banir aparece para quem está jogando',"UI.modal=null;mPessoas();return !!document.querySelector('[data-ban38=\"uid\"]')",True)
check('banir pede confirmação',"const b=document.querySelector('[data-ban38=\"uid\"]');b.click();const a=!(M.ban&&M.ban.uid);document.querySelector('[data-ban38=\"uid\"]').click();return [a,!!M.ban.uid]",[True,True])
print('erros JS:',errors[:3])
print('Mesa 38:','OK' if not failed and not errors else failed)
b.close()
if failed or errors: raise SystemExit(1)
