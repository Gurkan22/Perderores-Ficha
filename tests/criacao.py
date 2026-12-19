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
const n=document.querySelectorAll('[data-pmodelo]').length;document.querySelector('[data-pmodelo="sangue"]').click();
const m=document.getElementById('pasMesa');return [n,S.edit.nome,pasDe(S.edit).gat,pasDe(S.edit).rec,m?m.innerText:'']""")
ok=r[0]==8 and r[1]=='Sangue Frio' and r[2]=='dano' and r[3]=='HP' and 'Ao ser atingido' in r[4] and 'recupera' in r[4]
ok or falhas.append(('modelo de passiva',r))
errors and falhas.append(('modelo de passiva JS',errors[:2]))
r=ev("""pasDe(S.edit).wz=4;S.pwAb='ext';render();const b=document.querySelector('[data-psug="+2 de esquiva"]');b&&b.click();return [!!b,pasDe(S.edit).livre,(document.getElementById('pasMesa')||{}).innerText||'']""")
(r[0] and r[1]=='+2 de esquiva' and 'esquiva' in r[2]) or falhas.append(('sugestão de efeito próprio',r))
ev("S.slots[0].nome='';S.slots[0].tipo='N/A';delete S.slots[0].pas;S.edit=null")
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
for f,e in falhas:
  print('FALHOU',f); [print('   ',x) for x in (e if isinstance(e,list) else [e])[:6]]
print('\nfalhas:',len(falhas))
b.close();pw.stop()
if falhas: raise SystemExit(1)
