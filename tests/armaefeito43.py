"""Execute na raiz com Playwright e CHROME apontando para Chromium.
V43: efeitos da arma na mesa (Dança e as outras), e o que a origem deixa fazer fora da vez."""
from pathlib import Path
import json,os
src=Path("tests/smoke.py").read_text().split("go('/')")[0];LIB=os.getenv('PDFLIB_LOCAL')
src=src.replace(" if not url.startswith(base+'/'):return r.abort()"," if 'pdf-lib' in url: return r.fulfill(path=LIB,content_type='application/javascript')\n if not url.startswith(base+'/'):return r.abort()")
exec(src)
# 1. o que a criação escreve para cada efeito de arma
go('/');p.wait_for_timeout(500);p.click('#usarV10');p.wait_for_function("typeof S!=='undefined'&&!!S.F",timeout=15000)
TX=ev("const g=S.armaFx;const o=EF.map((r,i)=>{S.armaFx=[{e:i,q:2}];return [r.n,r[5]&&r[5].fora||r.fora?'fora':r.g,'Um leque antigo. Aprimoramentos: Ajuda Solene (nível I). Efeitos: '+efArmaTxt().join(', ')+'.']});S.armaFx=g;return o")
go('/solo')
exec(Path("tests/combate_r11.py").read_text().split("go('/solo')")[1].split("failed=[]")[0])
p.wait_for_function("!!window.__armaefeito43",timeout=20000)
failed=[];n=0
def ok(nome,c,x=''):
    global n;n+=1
    if not c:failed.append(nome);print('FALHOU',nome,json.dumps(x,ensure_ascii=False)[:600])
for nome,g,t in TX:
    if g not in('buff','debuff'): continue
    r=ev("return __armaefeito43api.lidos(%s)"%json.dumps(t));ok('lê '+nome,len(r)==1 and r[0]['g']==('b' if g=='buff' else 'd') and ('por 2 rodadas' not in t or r[0]['dur']==2),[t,r])
ev("""window.S_=(arma,id='')=>{setup(id);M.livre=true;x.arma=Object.assign({tipo:'Dança',nome:'Ritmo',d:0,c:0,s:0,regen:12,aprim:[],defeitos:[]},arma);x.en={v:0,m:100};x.hp.v=50;UI.painelFechado=false;render()};
window.E_=c=>C(c.id).ef.map(e=>e.nome+'/'+e.dur);window.B="Efeitos: [Aumento de dano I] por 2 rodadas.";window.DBF="Efeitos: [Aumento de dano I] por 2 rodadas, [Lentidão I] por 2 rodadas."; """)
r=ev("S_({desc:B});const b=document.querySelector('.painel [data-act=agBas]');const t=b.innerText;b.click();const m=UI.modal();document.getElementById('ae43').value=z.id;document.querySelector('[data-ae43^=\"b|\"]').click();return [t,/Em quem/.test(m),E_(z),E_(x),C(z.id).hp.v,C(z.id).esc,C(x.id).en.v]")
ok('Dança: buff no aliado, sem curar, com energia','plica Aumento de dano I' in r[0].replace('APLICA','aplica').replace('A plica','aplica') or 'AUMENTO DE DANO I' in r[0].upper(),r);ok('Dança: efeito certo',r[1] and any(e.startswith('Aumento de dano I') for e in r[2]) and not r[3] and r[4]==20 and r[5]==0 and r[6]==12,r)
r=ev("S_({desc:DBF});executarAtaque({de:x.id,alvo:y.id,acao:'basico',ok:true,dano:'9',nat:12});return [loss(),E_(y),E_(x)]");ok('Dança contra inimigo: debuff e nenhum dano',r[0]==0 and any('Lentid' in e for e in r[1]) and any('Aumento' in e for e in r[2]),r)
r=ev("S_({desc:DBF},'assassino');executarAtaque({de:x.id,alvo:y.id,acao:'basico',ok:true,dano:'0',nat:12});return loss()");ok('Dança não causa dano nem com bônus',r==0,r)
r=ev("S_({desc:DBF});executarAtaque({de:x.id,alvo:y.id,acao:'basico',ok:false,dano:'0',nat:2});return [E_(y),E_(x)]");ok('errou: nada acontece',r==[[],[]],r)
r=ev("S_({desc:DBF,tipo:'Espada',d:10});executarAtaque({de:x.id,alvo:y.id,acao:'basico',ok:true,dano:'10',nat:12});return [loss(),E_(y),E_(x)]");ok('espada: dano, debuff no alvo e buff em você',r[0]==10 and len(r[1])==1 and len(r[2])==1,r)
r=ev("S_({desc:DBF,tipo:'Cajado',c:10});executarCura({de:x.id,tipo:'hp',acao:'basico',val:'10',alvos:[z.id],arma:true});return [C(z.id).hp.v,E_(z),E_(x)]");ok('arma de cura: buff em quem recebeu',r[0]==30 and len(r[1])==1 and not r[2],r)
r=ev("S_({desc:DBF,tipo:'Espada',d:10});x.habs=[{nome:'F',tipo:'Dano',d:5,custo:0,qa:1}];executarHab({de:x.id,i:0,alvos:[{id:y.id,ok:true}],efs:[]});return E_(y)");ok('habilidade não aplica o efeito da arma',r==[],r)
r=ev("S_({desc:B,aprim:['Ajuda Solene']});M.livre=false;executarCura({de:x.id,tipo:'esc',acao:'basico',val:'0',alvos:[z.id],arma:true,efeito43:1});return [!!C(x.id).extra,C(x.id).ajudaUsada]");ok('Ajuda Solene com a Dança',r==[True,True],r)
r=ev("S_({desc:B,aprim:['Irradiação']});agirBasico(x);document.querySelector('[data-ae43^=\"b|\"]').click();return [E_(x).length,E_(z).length]");ok('Irradiação: todos os aliados',r==[1,1],r)
r=ev("S_({desc:'Um leque que dança sob o Medo.'});agirBasico(x);const m=UI.modal();UI.modal=null;return [/não tem efeitos escritos/.test(m),__armaefeito43api.efs(x).length]");ok('história não vira efeito',r==[True,0],r)
r=ev("return orb.effects({desc:'Um grito que levanta o grupo. Efeitos: [Aumento de dano I] por 3 rodadas, [Sangramento] (2×).'}).map(e=>[e.nome,e.dur,e.st])");ok('habilidade: a duração entre colchetes vale',r[0][1]==3 and (len(r)<2 or r[1][2]==2),r)
b.close();pw.stop()
# 2. jogador: Runas a qualquer momento e o pedido da Dança
s=Path("tests/jogador_r15.py").read_text();exec(s[:s.index("check('fora da vez: tocar")])
p.wait_for_function("!!window.__armaefeito43&&!!window.__origemmesa41",timeout=20000)
for nv,rot in (("[{id:'ocultista',nome:'Ocultista',nivel:5}]",'primária'),("[{id:'humano',nivel:5},{id:'ocultista',nome:'Ocultista',nivel:5}]",'secundária')):
    r=ev("window.sent=null;UI.modal=null;PJ_PEND=null;x.orig=%s;x.ac={};const c=contadores(x).find(c=>/^Runas/.test(c.n));x.ac[c.key]=4;UI.painelFechado=false;M.vez=ordemAtual().findIndex(c=>c.id===y.id);render();const b=document.querySelector('.ae43-fora [data-o41runa]');if(!b)return ['sem botão'];b.click();document.getElementById('o41runaN').value=2;document.querySelector('[data-o41runaok]').click();return [b.innerText,UI.aviso]"%nv)
    p.wait_for_timeout(300);q=ev("return ((window.sent&&sent.mesas&&sent.mesas.abc&&sent.mesas.abc.ped)||[]).map(a=>[a.d.op,a.d.k,a.d.n]).pop()")
    ok('Ocultista '+rot+': troca Runas fora da vez',q==['pas2','runaen',2],[r,q])
r=ev("window.sent=null;x.orig=[];x.arma={tipo:'Dança',nome:'Ritmo',d:0,c:0,s:0,regen:12,aprim:[],desc:'Efeitos: [Aumento de dano I] por 2 rodadas.'};M.vez=ordemAtual().findIndex(c=>c.id===x.id);render();document.querySelector('.painel [data-act=agBas]').click();document.querySelector('[data-ae43^=\"b|\"]').click();return UI.aviso");p.wait_for_timeout(300)
q=ev("return ((window.sent&&sent.mesas&&sent.mesas.abc&&sent.mesas.abc.ped)||[]).map(a=>[a.d.op,a.d.cura&&a.d.cura.efeito43]).pop()");ok('Dança do jogador vira pedido',q==['cura',1],[r,q])
print(n,'verificações, falhas:',len(failed));print('erros JS:',errors[:4]);b.close();pw.stop()
raise SystemExit(1 if failed or errors else 0)
