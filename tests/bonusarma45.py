"""Execute na raiz com Playwright, CHROME (Chromium) e PDFLIB_LOCAL.
V45: bônus fixos da arma no campo da direita da ficha, sem somar duas vezes na mesa, e "acertou" só em quem foi atingido."""
from pathlib import Path
import json,os
src=Path("tests/smoke.py").read_text().split("go('/')")[0];LIB=os.getenv('PDFLIB_LOCAL')
src=src.replace(" if not url.startswith(base+'/'):return r.abort()"," if 'pdf-lib' in url: return r.fulfill(path=LIB,content_type='application/javascript')\n if not url.startswith(base+'/'):return r.abort()")
exec(src)
failed=[];n=0
def ok(nome,c,x=''):
    global n;n+=1
    if not c:failed.append(nome);print('FALHOU',nome,json.dumps(x,ensure_ascii=False)[:500])
go('/');p.wait_for_timeout(500);p.click('#usarV10');p.wait_for_function("typeof S!=='undefined'&&!!S.F",timeout=15000)
# 1. contas do livro
ev("""window.X=(o)=>{Object.entries(Object.assign({DEFEITO1:'N/A',DEFEITO2:'N/A','RANK ARMA':'F',DANO:'0',CURA:'0',SVL:'0'},o)).forEach(([k,v])=>setV(k,v));recalcular();const e=extraArma45();return [num(e.DANOextra),num(e.CURAextra),num(e.SVLextra),num(e.UTLextra),num(calc('DANOT')),num(calc('CURAT')),num(calc('SVLT')),num(calc('Texto4'))]};
window.TP=k=>(S.F.opcoes.TIPOARMA||[]).find(t=>ARMA_LIVRO[t]===k);window.OP=n=>(S.F.opcoes.DEFEITO1||[]).find(t=>apr11(t)&&apr11(t).n===n)""")
def X(tipo,ap=(),rank='F',d=0,c=0,s=0):
    return ev("return X({TIPOARMA:TP('%s'),DEFEITO1:%s,DEFEITO2:%s,'RANK ARMA':'%s',DANO:'%d',CURA:'%d',SVL:'%d'})"%(tipo,"OP(%r)"%ap[0] if ap else "'N/A'","OP(%r)"%ap[1] if len(ap)>1 else "'N/A'",rank,d,c,s))
def conta(nome,r,extra,tot): ok(nome,r[:4]==extra and r[4:7]==tot,r)
conta('Arma de Fogo 5+7 (exemplo do livro)',X('fogo',d=5),[7,0,0,0],[12,0,0])
conta('Projétil +3 em cada campo usado',X('projetil',d=4,c=2),[3,3,0,0],[7,5,0])
conta('Dança +2 UTL',X('danca',c=3),[0,0,0,2],[0,3,0])
conta('Potente I',X('branca',('Potente',),d=6),[15,0,0,0],[21,0,0])
conta('Potente II',X('branca',('Potente',),'D',d=6),[20,0,0,0],[26,0,0])
conta('Pesada III + fogo',X('fogo',('Pesada',),'B',d=6),[27,0,0,0],[33,0,0])
conta('Vampírica',X('cajado',('Vampírica',),c=6),[0,10,0,0],[0,16,0])
conta('Foco tira de tudo que tem',X('cajado',('Foco',),d=6,c=3),[-5,-3,0,0],[1,0,0])
conta('Exigente',X('branca',('Exigente',),d=6,s=2),[5,0,5,0],[11,0,7])
conta('Silenciada só no principal',X('branca',('Silenciada',),d=2,c=6),[0,15,0,0],[2,21,0])
conta('Trajetória Curva não fica negativa',X('branca',('Trajetória Curva',),d=2),[-2,0,0,0],[0,0,0])
a=X('branca',d=5);b_=X('fogo',('Potente',),d=5);ok('bônus não gasta o saldo',a[7]==b_[7],[a,b_])
# 2. o que já estava escrito fica
r=ev("X({TIPOARMA:TP('branca'),DANO:'5'});MAN45.delete(S.F);S.F.vals.DANOextra='4';recalcular();const u=[num(calc('DANOT'))];setV('TIPOARMA',TP('fogo'));recalcular();u.push(num(calc('DANOT')));setV('TIPOARMA',TP('branca'));recalcular();u.push(num(calc('DANOT')));return u");ok('bônus digitado antes continua',r==[9,16,9],r)
r=ev("setV('TIPOARMA',TP('fogo'));S.F.vals.TIPOARMA=TP('fogo');S.F.vals.DEFEITO1=S.F.vals.DEFEITO2='N/A';MAN45.delete(S.F);S.F.vals.DANOextra='11';recalcular();const u=[num(calc('DANOT'))];MAN45.delete(S.F);S.F.vals.DANOextra='7';recalcular();u.push(num(calc('DANOT')));MAN45.delete(S.F);S.F.vals.DANOextra='0';recalcular();u.push(num(calc('DANOT')));return u");ok('reabrir não soma de novo',r==[16,12,12],r)
# 3. aparece na tela da arma
ev("X({TIPOARMA:TP('fogo'),DANO:'5'});document.body.insertAdjacentHTML('beforeend','<div id=t45>'+pArma()+'</div>')")
r=ev("const t=document.querySelector('#t45 .ex45').innerText;document.getElementById('t45').remove();return t");ok('passo da arma mostra a conta','Dano 5 + 7 = 12' in r,r)
# 4. todas as fichas possíveis: tipo × aprimoramento × rank
FI=ev("""const o=[];const base=()=>Object.assign({},S.F.vals,alteracoes());
for(const t of Object.keys(ARMA_TIPOS))for(const ap of [null].concat(APR11.map(a=>a.n)))for(const rk of ['F','D','B'])for(const [d,c,s] of [[8,0,0],[0,8,0],[3,6,2]]){
 if(t==='familiar'||!TP(t)||(ap&&!OP(ap)))continue;if(t==='danca'&&d)continue;
 X({TIPOARMA:TP(t),DEFEITO1:ap?OP(ap):'N/A','RANK ARMA':rk,DANO:''+d,CURA:''+c,SVL:''+s});const v={};Object.entries(base()).forEach(([k,x])=>v[k]=String(x??''));['DANOT','CURAT','SVLT','RECUPERAÇÃO'].forEach(k=>v[k]=String(calc(k)));
 o.push({id:[t,ap,rk,d,c,s].join('/'),t,b:[d,c,s],v:{ORIGEM:'Humano',TIPOARMA:v.TIPOARMA,DEFEITO1:v.DEFEITO1,DEFEITO2:v.DEFEITO2,'RANK ARMA':rk,DANO:v.DANO,CURA:v.CURA,SVL:v.SVL,DANOextra:v.DANOextra,CURAextra:v.CURAextra,SVLextra:v.SVLextra,DANOT:v.DANOT,CURAT:v.CURAT,SVLT:v.SVLT,'RECUPERAÇÃO':v['RECUPERAÇÃO']}})}
return o""")
ok('muitas fichas',len(FI)>500,len(FI))
# PDF de verdade: gera, lê de volta e confere os campos
PDF=ev("""X({TIPOARMA:TP('fogo'),DEFEITO1:OP('Potente'),DANO:'4',CURA:'2',SVL:'3'});return (async()=>{const g=await FichaAcro.gerarFicha(S.bytes.slice(0),alteracoes(),{imagens:{}});const u=new Uint8Array(g.bytes);let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)})()""")
go('/solo')
exec(Path("tests/combate_r11.py").read_text().split("go('/solo')")[1].split("failed=[]")[0]);failed=globals()['failed']
p.wait_for_function("!!window.__acerto45api",timeout=20000)
p.evaluate("f=>{window.FI=f}",FI)
r=p.evaluate("""async()=>{const mau=[];for(const f of FI){const w=(await fichaDeV(f.v)).arma,e=f.b.slice();if(f.t==='projetil'){if(e[1])e[1]+=3;if(e[2])e[2]+=3}const g=[w.d,w.c,w.s];if(g.join()!==e.join()||w._x45)mau.push([f.id,g,e,f.v.DANOextra,f.v.CURAextra,f.v.SVLextra])}return mau}""")
ok('a mesa recebe a arma sem o bônus que ela mesma soma',not r,[len(r),r[:8]])
# 5. golpe de verdade: total da ficha = dano no alvo
def golpe(tipo,ap,rank,d):
    f=[f for f in FI if f['id']=='/'.join([tipo,ap or '',rank,str(d),'0','0'])][0]
    return p.evaluate("""async f=>{const w=(await fichaDeV(f.v)).arma;setup('');M.livre=true;x.arma=w;x.forc=20;y.hp={v:500,m:500};y.esc=0;UI.painelFechado=false;render();const t=(document.querySelector('.painel [data-act=agBas]')||{}).innerText||'';executarAtaque({de:x.id,alvo:y.id,acao:'basico',ok:true,dano:String(w.d),nat:12});return [500-C(y.id).hp.v,+f.v.DANOT,t]}""",f)
for t,a,k in(('fogo',None,'F'),('projetil',None,'F'),('fogo','Potente','F'),('branca','Potente','D'),('fogo','Pesada','B'),('branca','Exigente','F'),('branca','Trajetória Curva','F'),('branca','Silenciada','F')):
    r=golpe(t,a,k,8);ok('golpe %s %s %s = total da ficha'%(t,a,k),r[0]==r[1],r)
r=golpe('fogo',None,'F',8);ok('botão mostra 8+7','8+7' in r[2],r)
r=p.evaluate("""async b=>{const u=Uint8Array.from(atob(b),c=>c.charCodeAt(0));const L=await carregarPdfLib(),f=(await L.PDFDocument.load(u.slice(0),{ignoreEncryption:true})).getForm(),g=n=>{const c=f.getFields().find(c=>c.getName().split('.').pop()===n);return c&&c.getText()};
const d=await lerFicha(new File([u],'f.pdf',{type:'application/pdf'}));return [['DANO','DANOextra','DANOT','CURA','CURAextra','CURAT','SVL','SVLextra','SVLT'].map(g),[d.arma.d,d.arma.c,d.arma.s]]}""",PDF)
ok('PDF: 4 + 22 = 26 no campo da direita, e a mesa lê 4',[str(v or 0) for v in r[0]]==['4','22','26','2','0','2','3','0','3'] and r[1]==[4,2,3],r)
# o mestre só marca quem perdeu alguma coisa
r=ev("setup('');M.livre=true;M.mostrarInim=false;const w=novoAliado({nome:'Outro',lado:'i',hp:{m:90,v:90}});M.c.push(w);const g=()=>[y,w].map(c=>resumoSt().c[c.id][5]);const a=g();executarAtaque({de:x.id,alvo:y.id,acao:'basico',ok:true,dano:'5',nat:12});const b=g();executarAtaque({de:x.id,alvo:y.id,acao:'basico',ok:false,dano:'0',nat:2});return [a,b,g()]")
ok('mestre: só o atingido é marcado',r[1][0]>r[0][0] and r[1][1]==r[0][1] and r[2]==r[1],r)
b.close();pw.stop()
# 6. "acertou" na tela do jogador, com inimigos ocultos
s=Path("tests/jogador_r15.py").read_text();exec(s[:s.index("check('fora da vez: tocar")])
p.wait_for_function("!!window.__acerto45api",timeout=20000)
ev("""M.mostrarInim=false;M.ocultar=false;window.zz=[1,2,3].map(i=>novoAliado({nome:'Vilão '+i,lado:'i',ini:20+i,ca:10,hp:{m:370,v:370},en:{m:77,v:77},sp:{m:40,v:40}}));M.c=zz;render();
window.F_=()=>{const r=[...document.querySelectorAll('.dmgf')].map(e=>e.textContent);document.querySelectorAll('.dmgf').forEach(e=>e.remove());return r};
/* o mestre: uma cópia com os números de verdade */
window.MS={};zz.forEach(c=>MS[c.id]={hp:370,en:77,sp:40,esc:0,g:0});window.tt=Date.now()+10;
window.ST=()=>{const g=resumoSt(),c={};Object.entries(MS).forEach(([k,m])=>c[k]=[Math.round(m.hp/370*100),Math.round(m.en/77*100),Math.round(m.sp/40*100),Math.round(m.esc/370*100),0,m.g,1]);x.id in g.c&&(c[x.id]=g.c[x.id]);return Object.assign({},g,{t:++tt,c})};
window.DOC=()=>{zz.forEach(c=>{const o=C(c.id),m=MS[c.id];o.hp.v=m.hp;o.en.v=m.en;o.sp.v=m.sp;o.esc=m.esc;o.gol45=m.g});render()};F_()""")
r=ev("aplicarSt(ST());const a=F_();DOC();aplicarSt(ST());return [a,F_(),zz.map(c=>C(c.id).hp.v)]");ok('agir sem acertar: nada pisca e as barras não pulam',r==[[],[],[370]*3],r)
r=ev("const m=MS[zz[1].id];m.hp-=1;m.g++;aplicarSt(ST());const a=F_();DOC();const b=F_();aplicarSt(ST());return [a,b,F_()]");ok('1 de dano: "acertou" uma vez só, em um',r==[['acertou'],[],[]],r)
r=ev("const m=MS[zz[0].id];m.hp-=100;m.g++;MS[zz[2].id].en-=30;aplicarSt(ST());const a=[...document.querySelectorAll('.tok.hit')].map(e=>e.dataset.c).filter(i=>i!==zz[1].id);const f=F_();DOC();return [f,a.length,a[0]===zz[0].id,F_(),C(zz[0].id).hp.v]");ok('dano grande e energia gasta por outro: só o atingido',r==[['acertou'],1,True,[],270],r)
r=ev("M.ocultar=true;zz.forEach(c=>{const o=C(c.id);o.hp={v:Math.round(MS[c.id].hp/370*100),m:100};o.en={v:100,m:100};o.sp={v:100,m:100};MS[c.id].en=77});render();F_();aplicarSt(ST());const a=F_();MS[zz[2].id].hp-=50;MS[zz[2].id].g++;aplicarSt(ST());return [a,F_(),C(zz[2].id).hp.v]");ok('com "ocultar" ligado também',r[0]==[] and r[1]==['acertou'] and r[2]==86,r)
r=ev("M.ocultar=false;M.mostrarInim=true;zz.forEach(c=>{C(c.id).hp={v:370,m:370}});render();F_();C(zz[0].id).hp.v-=12;render();return F_()");ok('HP visível continua mostrando o número',r==['-12'],r)
print(n,'verificações, falhas:',len(failed));print('erros JS:',errors[:4]);b.close();pw.stop()
raise SystemExit(1 if failed or errors else 0)
