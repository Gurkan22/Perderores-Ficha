"""Execute na raiz com Playwright e CHROME apontando para Chromium.
V39: inimigos escondidos por padrão, vários campos de batalha, atacar aliado com aviso."""
from pathlib import Path
exec(Path("tests/smoke.py").read_text().split("go('/')")[0])
p.add_init_script("window.__MESA__={mesa:'abc',mestre:'gm'}")
go('/solo');p.wait_for_function("!!window.__mesa39",timeout=15000)
failed=[]
def check(n,s,esp):
    try: g=ev(s)
    except Exception as e: g='ERRO '+str(e).split('\n')[0]
    ok=esp(g) if callable(esp) else g==esp
    print(('ok ' if ok else 'FALHOU ')+n+('' if ok else f' -> {g!r} (esperado {esp!r})'));ok or failed.append(n)
ev("""MODO='db';souMestre=true;meuId='gm';P={};M.c=[];M.rodada=1;M.vez=0;M.livre=false;delete M.mostrarInim;
DB={doc:p=>({set:async o=>0,update:async o=>0}),collection:()=>({onSnapshot(){}})};
window.H=novoAliado({id:'p_uid',dono:'uid',nome:'Herói',hp:{m:30,v:30},arma:{d:8}});P.uid=H;
window.I=novoAliado({nome:'Ogro',lado:'i',hp:{m:200,v:150},ca:10});window.A2=novoAliado({nome:'Aliado NPC',lado:'a',hp:{m:40,v:40}});M.c=[I,A2];render()""")
# 1) escondido por padrão
check('mestre vê os números',"return document.querySelector('.tok[data-c=\"'+I.id+'\"]').textContent.includes('150')",True)
check('jogador não vê os números do inimigo por padrão',"souMestre=false;meuId='uid';render();const t=document.querySelector('.tok[data-c=\"'+I.id+'\"]').textContent;return [t.includes('150'),t.includes('??')]",[False,True])
check('estado enviado aos jogadores vem em porcentagem',"return resumoSt().c[I.id][0]",75)
check('modo mesa (TV) também esconde',"souMestre=true;meuId='gm';UI.tela='tv';render();const t=document.querySelector('.tok[data-c=\"'+I.id+'\"]').textContent;UI.tela='mestre';return t.includes('150')",False)
check('mestre revela um inimigo no ⚙',"render();document.querySelector('[data-m37=abrir][data-c=\"'+I.id+'\"]').click();document.querySelector('[data-m37=ver]').click();souMestre=false;meuId='uid';render();return document.querySelector('.tok[data-c=\"'+I.id+'\"]').textContent.includes('150')",True)
check('opção da mesa mostra todos',"souMestre=true;meuId='gm';I.ver=false;M.mostrarInim=true;souMestre=false;meuId='uid';render();const r=document.querySelector('.tok[data-c=\"'+I.id+'\"]').textContent.includes('150');M.mostrarInim=false;souMestre=true;meuId='gm';render();return r",True)
# 3) atacar aliado
check('menu no aliado oferece atacar com aviso',"souMestre=false;meuId='uid';M.vez=ordemAtual().findIndex(c=>c.id===H.id);M.vezId=H.id;render();alvAbrir(A2,document.querySelector('.tok[data-c=\"'+A2.id+'\"]'));const b=[...document.querySelectorAll('#tgtPop .tp-a')].find(x=>/Atacar aliado/.test(x.textContent));return [!!b,b&&b.classList.contains('aliado')]",[True,True])
check('escolher abre o ataque com alerta vermelho',"const i=[...document.querySelectorAll('#tgtPop [data-tgt]')].findIndex(x=>/Atacar aliado/.test(x.textContent));const b=[...document.querySelectorAll('#tgtPop [data-tgt]')].find(x=>/Atacar aliado/.test(x.textContent));b.click();return [UI.atk&&UI.atk.alvo===A2.id,!!document.querySelector('.aviso-aliado'),(document.querySelector('.aviso-aliado')||{}).textContent||'']",lambda g:g[0] and g[1] and 'aliado' in g[2])
check('ataque em aliado não sai sozinho: espera confirmar',"return [!!UI.modal,!!document.querySelector('[data-act=aConf],[data-act=aRolar],#aAlvo')]",[True,True])
check('lista de alvos do ataque traz aliados marcados',"UI.modal=null;souMestre=true;meuId='gm';mAtaque(H,null,'basico');const r=[...document.querySelectorAll('#aAlvo option')];souMestre=false;meuId='uid';return r.map(o=>o.textContent).some(t=>/⚠ aliado/.test(t))",True)
check('ataque em aliado aplica dano',"UI.modal=null;const v=A2.hp.v;executarAtaque0({de:H.id,alvo:A2.id,acao:'basico',ok:true,dano:'6'});return v-A2.hp.v",lambda g:g>0)
check('sem alerta contra inimigo',"UI.modal=null;mAtaque(H,I.id,'basico');return !!document.querySelector('.aviso-aliado')",False)
# 2) campos
ev("UI.modal=null;souMestre=true;meuId='gm';render()")
check('botão de campos para o mestre',"return (document.querySelector('[data-campos39]')||{}).textContent||''",lambda g:'Campo 1' in g)
check('novo campo e trocar guarda o anterior',"const id=__mesa39api.novo('Ponte');__mesa39api.trocar(id);return [M.campoNome,M.c.length,M.rodada,Object.values(M.campos).map(f=>f.nome)]",['Ponte',0,1,['Campo 1']])
check('combatentes do novo campo ficam nele',"const g=novoAliado({nome:'Goblin',lado:'i',hp:{m:10,v:10}});M.c=[g];M.rodada=4;commit();__mesa39api.trocar('c1');return [M.campoNome,M.c.map(c=>c.nome),M.rodada]",['Campo 1',['Ogro','Aliado NPC'],1])
check('voltar recupera o outro campo',"const id=Object.keys(M.campos)[0];__mesa39api.trocar(id);return [M.campoNome,M.c.map(c=>c.nome),M.rodada]",['Ponte',['Goblin'],4])
check('personagem do jogador está nos dois por padrão',"return !!P.uid",True)
check('tirar personagem de um campo',"__mesa39api.alternarPJ(M.campoId,'uid');return [!!P.uid,todos().some(c=>c.id===H.id)]",[False,False])
check('jogador fora do campo vê aviso',"souMestre=false;meuId='uid';render();return document.body.textContent.includes('outro campo de batalha')",True)
check('modal lista campos e personagens',"souMestre=true;meuId='gm';__mesa39api.alternarPJ(M.campoId,'uid');document.querySelector('[data-campos39]').click();return [document.querySelectorAll('.c39').length,document.querySelectorAll('[data-c39pj]').length>=2]",[2,True])
check('apagar campo pede confirmação',"const b=document.querySelector('[data-c39del]');b.click();const a=Object.keys(M.campos).length;document.querySelector('[data-c39del]').click();return [a,Object.keys(M.campos).length]",[1,0])
print('erros JS:',errors[:3])
print('Mesa 39:','OK' if not failed and not errors else failed)
b.close()
if failed or errors: raise SystemExit(1)
