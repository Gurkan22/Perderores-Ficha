"""Execute na raiz com Playwright e CHROME apontando para Chromium (pdf-lib local em PDFLIB_LOCAL).
Varredura R15e da criação de ficha: cada origem, classe e raça passa por todos os passos;
depois uma passiva criada no passo a passo vai para o PDF, entra na mesa e precisa funcionar sozinha."""
from pathlib import Path
import os,base64,json
src=Path("tests/smoke.py").read_text().split("go('/')")[0]
LIB=os.getenv('PDFLIB_LOCAL','node_modules/pdf-lib/dist/pdf-lib.min.js')
src=src.replace(" if not url.startswith(base+'/'):return r.abort()"," if 'pdf-lib' in url: return r.fulfill(path=LIB,content_type='application/javascript')\n if not url.startswith(base+'/'):return r.abort()")
exec(src)
falhas=[]
go('/');p.wait_for_timeout(600);p.click('#usarV10');p.wait_for_function("typeof S!=='undefined'&&!!S.F",timeout=15000)
OPT=ev("return S.F.tipos?null:null") 
import pypdf
F=pypdf.PdfReader('ficha-v11.pdf').get_fields()
origens=[o for o in F['ORIGEM']['/Opt'] if o!='N/A']; classes=[c for c in F['Classe']['/Opt'] if c!='N/A']; racas=[r for r in F['RAÇAS']['/Opt'] if r!='N/A']
def passos(campo,valor):
  errors.clear()
  r=ev(f"""const out=[];try{{setV({campo!r},{valor!r});recalcular()}}catch(e){{out.push('setV: '+e.message)}}
  for(let i=0;i<PASSOS.length;i++){{try{{S.passo=i;S.edit=null;render();const t=document.getElementById('app').innerText;/NaN|undefined|\\[object/.test(t)&&out.push(PASSOS[i][0]+': '+(t.match(/.{{0,40}}(NaN|undefined|\\[object).{{0,30}}/)||[''])[0])}}catch(e){{out.push(PASSOS[i][0]+': '+e.message)}}}}
  return out""")
  r+= ['JS: '+e.split('\n')[0] for e in errors[:2]]
  if r: falhas.append((campo+'='+valor,r))
for o in origens: passos('ORIGEM',o)
passos('ORIGEM','Mercenário')
for c in classes: passos('Classe',c)
for r in racas: passos('RAÇAS',r)
for o in ['Parasita','Devoto - Vida','Astro - DJ','Mago Ígneo']: passos('ORIGEM1',o)
print('passos: origens',len(origens),'classes',len(classes),'raças',len(racas))
# personagem aleatório
for k in range(4):
  errors.clear()
  r=ev("""try{const b=[...document.querySelectorAll('#app button')].find(b=>/gerar personagem/i.test(b.textContent));b&&b.click();return 'ok'}catch(e){return e.message}""")
  p.wait_for_timeout(400)
  errors and falhas.append(('gerar personagem',errors[:2]))
# modelos prontos e leitura da mesa no editor de passiva
errors.clear()
r=ev("""S.v={};setV('ORIGEM','Mercenário');recalcular();const s=S.slots[0];Object.assign(s,{nome:'',tipo:'Passiva',narr:'',fx:[],D:0,C:0,S:0,U:0,QA:1});delete s.pas;S.edit=s;S.passo=8;render();
const n=document.querySelectorAll('[data-pmodelo]').length,tab=(document.querySelector('.pm-tab.on')||{}).textContent||'';document.querySelector('[data-pmodelo="socorro"]').click();
const m=document.getElementById('pasMesa');return [n,S.edit.nome,pasDe(S.edit).gat,pasDe(S.edit).pur,m?m.innerText:'',tab]""")
ok=r[0]==7 and r[1]=='Primeiros Socorros' and r[2]=='curar' and r[3]==1 and 'remove 1 debuff' in r[4] and 'Sem poderes' in r[5]
ok or falhas.append(('modelo de passiva',r))
errors and falhas.append(('modelo de passiva JS',errors[:2]))
r=ev("""pasDe(S.edit).wz=4;S.pwAb='ext';render();const b=document.querySelector('[data-psug="+2 de esquiva"]');b&&b.click();return [!!b,pasDe(S.edit).livre,(document.getElementById('pasMesa')||{}).innerText||'']""")
(r[0] and r[1]=='+2 de esquiva' and 'esquiva' in r[2]) or falhas.append(('sugestão de efeito próprio',r))
# R15i: abas de modelos por tipo de origem, componentes novos e regras de aceitação
r=ev("""pasDe(S.edit).wz=0;render();const t=[...document.querySelectorAll('[data-pmtab]')].map(b=>b.dataset.pmtab);document.querySelector('[data-pmtab="Super-Humanos"]').click();const k=[...document.querySelectorAll('[data-pmodelo]')].map(b=>b.dataset.pmodelo);return [t,k]""")
([t for t in r[0] if t not in ('ideia','V20','V23')]==['Super-Humanos','Magos','Sem Poderes','Divinos'] and {'forca','veloc','regen','resist','telec','voo'}<=set(r[1])) or falhas.append(('abas de modelos',r))
r=ev("""const out={};for(const m of PAS_MODELOS_T()){S.edit.nome='';S.edit.narr='';delete S.edit.pas;pasDe(S.edit).wz=0;render();const tb=document.querySelector('[data-pmtab="'+m.g+'"]');tb&&tb.click();document.querySelector('[data-pmodelo="'+m.k+'"]').click();const v=avaliarPassiva(S.edit);out[m.k]=[v.nivel,v.E.map(e=>e[1]).join('|'),(document.getElementById('pasMesa')||{}).innerText||'']}return out""".replace('PAS_MODELOS_T()','window.__PM'))
ruins={k:v for k,v in r.items() if v[0] in ('proibida','acima','vazia') or 'não entendi' in v[2].lower() or not v[2].strip()}
ruins and falhas.append(('modelos fora da regra ou sem leitura na mesa',ruins))
print('modelos:',{k:v[0] for k,v in r.items()})
r=ev("""const s=S.edit;s.narr='Uma descrição longa o bastante para a regra catorze.';s.pas=Object.assign(novaPas(),{gat:'critico',fx:[{id:EF.findIndex(e=>e&&e.n==='Turno extra'),q:1}]});const a=avaliarPassiva(s);
s.pas=Object.assign(novaPas(),{gat:'sempre',fx:[{id:EF.findIndex(e=>e&&e.n==='Turno extra'),q:1}]});const b=avaliarPassiva(s);
setV('ORIGEM','Mercenário');s.pas=Object.assign(novaPas(),{gat:'abate',rec:'ENERRGIA',recV:recurso10('ENERRGIA')});const c=avaliarPassiva(s);
s.pas=Object.assign(novaPas(),{gat:'sempre',dmgV:6,dmgA:'inimigos'});const d=avaliarPassiva(s);
s.pas=Object.assign(novaPas(),{gat:'turno',cnd:'alvoDebuff',dmgV:6,dmgA:'inimigos',onde:['hab','suprema']});const e=avaliarPassiva(s),tx=textoPassiva(s);
return [a.E.length,b.E.length,c.E.length,c.A.map(x=>x[1]).join('|'),d.E.map(x=>x[0]).join(','),e.E.length,e.cond,tx]""")
print('regras:',r)
(r[0]==0 and r[1]>0 and r[2]==0 and 'Mercenário' in r[3] and '7' in r[4] and r[5]==0 and r[6]>=1 and 'em todos os inimigos' in r[7] and 'Os bônus valem em habilidades, suprema' in r[7] and 'contra alvos com debuff' in r[7]) or falhas.append(('regras de aceitação novas',r))
r=ev("""const s=S.edit;s.pas=Object.assign(novaPas(),{gat:'aliadoCai',restr:'cd',cdR:3,escV:12,escA:'aliados',curV:10,curA:'aliado',pur:1,purA:'aliados'});s.pas.wz=1;render();const g=document.querySelectorAll('.pw-g').length,c=document.querySelectorAll('[data-pcnd]').length;document.querySelector('[data-pcnd="sozinho"]').click();
const cnd=pasDe(S.edit).cnd;pasDe(S.edit).wz=4;S.pwAb='dmg';render();const blocos=['pDmgV','pCurV','pEscV','pPur'].map(i=>!!document.getElementById(i));document.querySelector('[data-ponde="talento"]').click();
return [g,c,cnd,blocos,pasDe(S.edit).onde,textoPassiva(S.edit),(document.getElementById('pasMesa')||{}).innerText||'',!!document.querySelector('.pw-frase')]""")
print('assistente:',r[:5])
(r[0]>=5 and r[1]>=20 and r[2]=='sozinho' and all(r[3]) and r[4]==['talento'] and 'concede 12 de escudo em todos os aliados' in r[5] and 'cura 10 de HP em um aliado' in r[5] and 'remove 1 debuff de todos os aliados' in r[5] and 'escudo' in r[6] and r[7]) or falhas.append(('assistente com condições e componentes',r))
errors and falhas.append(('R15i JS',errors[:3]))
# R15k: imagem menor, sem cópia duplicada, e a nuvem recebe a imagem mesmo sem espaço local
r=ev("""return (async()=>{const c=document.createElement('canvas');c.width=3000;c.height=4000;const g=c.getContext('2d');for(let i=0;i<400;i++){g.fillStyle='hsl('+(i*37%360)+',70%,50%)';g.fillRect(Math.random()*3000,Math.random()*4000,300,300)}const blob=await new Promise(r=>c.toBlob(r,'image/png'));const im=await prepararImagem(new File([blob],'x.png',{type:'image/png'}));
const js=JSON.stringify({img:{heroi:im}});let enviado=null;const sb0=window.PerdedoresSupabase;window.PerdedoresSupabase={saveCharacter:(id,a)=>{enviado=a;return Promise.resolve()}};const ls=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(/"img":\{"heroi"/.test(v))throw new DOMException('cheio','QuotaExceededError');return ls.apply(this,arguments)};
try{S.img={heroi:im};S.pid=S.pid||'teste';salvarRascunho()}finally{Storage.prototype.setItem=ls;window.PerdedoresSupabase=sb0}
return [Math.max(im.w,im.h)<=900?900:0,im.url.length<360000,!Object.keys(JSON.parse(js).img.heroi).includes("b64"),!!im.b64,!!enviado&&/"heroi"/.test(enviado)]})()""")
print('imagem:',r)
r==[900,True,True,True,True] or falhas.append(('imagem da ficha',r))
ev("S.slots[0].nome='';S.slots[0].tipo='N/A';delete S.slots[0].pas;S.edit=null")
# R15i: tela "Atualizar ficha" com atalhos de XP, passivas liberadas e comemoração
r=ev("""S.v={};setV('Texto16','Nivelado');setV('ORIGEM','Mutante');setV('XPORIGEM','0');setV('XP','0');recalcular();S.slots.forEach(x=>{x.nome='';x.tipo='N/A';delete x.pas});
const O=livroOrigem(),np=O.arvore.find(a=>a[0]>=2&&/passiva/i.test(String(a[1])));const alvo=np?np[0]:3;setV('XPORIGEM',String(XP_TAB[alvo-1]||0));setV('XP',String(XP_TAB[alvo-1]||0));recalcular();
S.evUlt=null;S.evXP={g:0,o:1};abrirEvo();S.evAb='xp';S.evMan=true;render();const l0=nivel(),q=[...document.querySelectorAll('[data-evq]')].map(b=>b.textContent);
[...document.querySelectorAll('[data-evq]')].find(b=>/Até o nível/.test(b.textContent)).click();const g=S.evXP.g,txt=(document.querySelector('[data-evk="xp"]')||document.body).textContent,pasChip=/Passivas \+/.test(txt),prox=!!document.querySelector('.lv-prox');
document.getElementById('evXPok').click();const fest=document.querySelector('.lv-fest'),festT=fest?fest.textContent:'';S.evAb='hab';S.evMan=true;render();const card=(evCards().find(c=>c.k==='hab')||{}).st||'',btn=!!document.querySelector('[data-evpas]');
let tipo='';if(btn){document.querySelector('[data-evpas]').click();tipo=S.edit&&S.edit.tipo;S.edit=null;S.modoEvo=false;render()}
return {np:!!np,alvo,l0,q,g,pasChip,prox,festT,card,btn,tipo,l1:nivel()}""")
print('nível:',r)
(len(r['q'])>=5 and r['g']>0 and r['prox'] and r['l1']==r['l0']+1 and ('NÍVEL '+str(r['l1'])) in r['festT'] and (not r['np'] or (r['pasChip'] and 'passiva' in r['festT'] and 'passiva' in r['card'] and r['btn'] and r['tipo']=='Passiva'))) or falhas.append(('subir de nível',r))
errors and falhas.append(('nível JS',errors[:3]))

# passiva criada no passo a passo
ev("""S.v={};setV('Texto16','Teste Passiva');setV('ORIGEM','Mercenário');recalcular();
const s=S.slots[0];Object.assign(s,{nome:'Couro de Aço',tipo:'Passiva',narr:'Anos de briga deixaram a pele dura.',mudou:true,descMudou:true,autoDesc:true,fx:[],D:0,C:0,S:0,U:0,QA:1});
s.pas={gat:'dano',cond:'',restr:'nenhuma',acMax:5,custoV:0,cdR:2,fx:[],atr:['CON'],alvo:'self',dur:0,rec:'HP',recV:6,crit:false,vant:false,livre:'reduz o dano recebido em 3',flags:{}};
const s2=S.slots[1];Object.assign(s2,{nome:'Olho Frio',tipo:'Passiva',narr:'Mira com calma.',mudou:true,descMudou:true,autoDesc:true,fx:[],D:0,C:0,S:0,U:0,QA:1});
s2.pas={gat:'sempre',cond:'',restr:'nenhuma',acMax:5,custoV:0,cdR:2,fx:[],atr:[],alvo:'self',dur:0,rec:'',recV:0,crit:true,vant:false,livre:'',flags:{}};
recalcular();S.passo=8;render();""")
desc=ev("return [textoDesc(S.slots[0]),textoDesc(S.slots[1])]")
print('DESC gerada:',desc)
b64=ev("""return (async()=>{lerTudo&&0;const g=await FichaAcro.gerarFicha(S.bytes.slice(0),alteracoes(),{imagens:{}});const u=new Uint8Array(g.bytes);let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)})()""")
errors and falhas.append(('gerar PDF',errors[:2]))
# mesa
p2=b.new_page(viewport={'width':1100,'height':850});p2.route('**/*',route);p2.on('pageerror',lambda e:errors.append(e.stack[:370]))
p2.goto(base+'/solo',wait_until='domcontentloaded');p2.wait_for_timeout(500)
r=p2.evaluate("""async(b64)=>{const bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
 const d=await lerFicha(new File([u],'f.pdf',{type:'application/pdf'}));
 M.c=[];M.log=[];M.rodada=1;M.livre=false;const a=novoAliado(Object.assign(d,{id:'pj'}));a.hp.v=a.hp.m=100;const y=novoAliado({nome:'Alvo',lado:'i',hp:{m:500,v:500},ini:1});M.c=[a,y];
 const l=pasDe(a);const red0=100-a.hp.v;executarAtaque0({de:y.id,alvo:a.id,acao:'basico',ok:true,dano:'20'});
 return {habs:a.habs.map(h=>[h.nome,h.tipo,h.desc]),res:l.map(pasResumo),perdeu:100-a.hp.v,crit:margemCrit(a),log:M.log.slice(0,8).map(x=>x.t)}}""",b64)
print(json.dumps(r,ensure_ascii=False,indent=1))
ok=r and any('Couro de Aço' in h[0] for h in r['habs']) and len(r['res'])>=2 and r['crit']==19 and r['perdeu']==11
ok or falhas.append(('passiva da criação na mesa',r))
# R15p: escolhas especiais em cards e classes da Herança Cósmica
errors.clear()
r=ev("""window.tourPodeAuto=()=>false;try{tourFechar()}catch(e){}const io=PASSOS.findIndex(x=>x[0]==='origem'),ic=PASSOS.findIndex(x=>x[0]==='classe'),it=PASSOS.findIndex(x=>x[0]==='tal');
setV('ORIGEM','Devoto - Vida');recalcular();S.passo=io;render();const cel=document.querySelectorAll('.r16-cel .r16-card').length;document.querySelector('.r16-card[data-v="Devoto - Destino"]').click();const v1=val('ORIGEM');
setV('ORIGEM','Astro - DJ');recalcular();S.passo=io;render();const tri=document.querySelectorAll('.r16-tri .r16-card').length;
setV('ORIGEM','Herança Cósmica');recalcular();S.passo=ic;render();const cos=[!!document.querySelector('.r16-cosban'),document.querySelectorAll('.r16-cosfx').length];
setV('ORIGEM','Cavaleiros De Esmeralda');recalcular();S.edit=null;S.passo=it;render();const cav=document.querySelectorAll('.r16-cav [data-cam] .r16-ic').length;
return [cel,v1,tri,cos,cav>=10]""")
print('cards especiais:',r)
(r==[11,'Devoto - Destino',5,[True,5],True] and not errors) or falhas.append(('cards especiais',[r]+errors[:2]))
for f,e in falhas:
  print('FALHOU',f); [print('   ',x) for x in (e if isinstance(e,list) else [e])[:6]]
print('\nfalhas:',len(falhas))
b.close();pw.stop()
if falhas: raise SystemExit(1)
