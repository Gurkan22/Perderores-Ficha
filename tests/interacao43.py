"""V43 · interações entre a passiva criada e a passiva de origem, peça por peça e ativação por ativação.
1. "Sempre ativa" e "ligada pela própria origem" dão o mesmo resultado em todas as cenas da origem.
2. Ligada por outra coisa (receber um golpe), a peça vale uma vez, na próxima ação em que ela entra, e nenhuma outra ação a gasta.
3. Bônus que também vale em outro lugar entra nas ações de verdade: arma, habilidade de dano, de cura e de escudo.
Rode na raiz com CHROME. Argumento opcional: ids de origem."""
from pathlib import Path
import sys,json
exec(Path("tests/aprimora42_mesa.py").read_text().split("A42=ev(")[0])
J=lambda x:json.dumps(x,ensure_ascii=False)
NV={'buff':'Aumento de defesa','debuff':'Vulnerabilidade'}
A42=ev("return Object.entries(APR42.X).map(([id,o])=>({id,g:ORI41.C[id].g.map(g=>[g[0],g[1],g[4]||null]),pt:Object.keys(o.pt).map(k=>({k,s:o.pt[k].s||'',bon:o.pt[k].bon||[],fo:[].concat(o.pt[k].fo||[]),dob:o.pt[k].dob||null,semEv:o.pt[k].semEv||[],vale:[0,1].filter(f=>APR42.vale(id,k,f)),faz:[0,1].map(f=>APR42.faz(id,k,f).map(g=>[g,APR42.alvos(id,k,g,f)]))}))}))")
ev(r"""
render=()=>{}; // a tela não importa aqui, e desenhar 10 mil vezes demora
T41.roda=(id,F,op,js,txt,pre)=>{const A=T41;A.novo(id,F,op);x.arma={d:5,c:0,s:0,nome:'Espada',tipo:'Espada',regen:0,aprim:[]};z.hp.v=50;x.hp.v=70;x.hp.m=900;z.hp.m=900;const n=A.pas(txt);eval(pre||'');M.log=[];try{eval(js)}catch(e){return ['ERRO '+e.message,{},[]]}return [n,A.med2(),A.log().slice().reverse()]};
T41.menos=(a,b)=>{const d={};new Set([...Object.keys(a),...Object.keys(b)]).forEach(k=>{const v=(b[k]||0)-(a[k]||0);if(v&&!/^(ct|mc)\./.test(k))d[k]=v});return d};
// mesma cena com a passiva sempre ativa e com cada gatilho da própria origem: tem que dar igual
T41.igual=(id,F,op,cenas,peca,gats)=>{const R=[];for(const [nm,js] of cenas){const a=T41.roda(id,F,op,js,'Sempre ativa: '+peca+'.');for(const g of gats){const b=T41.roda(id,F,op,js,g+': '+peca+'.'),d=T41.menos(a[1],b[1]);if(/^ERRO/.test(a[0])&&a[0]===b[0])continue; // cena que não existe nesta versão da origem
   if(a[0]||b[0]||Object.keys(d).length)R.push([nm,g,a[0],b[0],d,b[2].slice(-6)])}}return R};
""")
fr=lambda f:ev("return V23.fxTxt(%s,0,%s)"%(json.dumps(f['k']),json.dumps(f)))
LAT=("hit()","A.mag()","A.cura([z])","A.bate(30)")
relat={}
def reg(tipo,bom,rot,d):
    relat.setdefault(tipo,[0,0]);relat[tipo][0]+=1;relat[tipo][1]+=0 if bom else 1;ok(tipo+' · '+rot,bom,d)
for o in A42:
    id=o['id']
    if SO and id not in SO: continue
    op=OPC.get(id,{})
    cenas=[[k,v] for k,v in {**S.get(id,{}),**(S2.get(id) or {})}.items()]+[['arma',LAT[0]],['cura',LAT[2]]]
    for f in (0,1):
        gats=ev("return V23.GAT.filter(g=>g[0].startsWith('og_%s_')&&T41.lido('%s',%d,g[1],g[0])).map(g=>g[1])"%(id,id,f)) if ev("""T41.lido=(id,F,t,k)=>{T41.novo(id,F,{});const n=T41.pas(t+': recupera 1 de HP.');return !n&&pasTodas(x).some(p=>p.ev===k)};return 1""") else []
        # melhorias da V41
        for k in ev("return V23.FX.filter(f=>f[0].startsWith('om_%s_')).map(f=>f[0])"%id):
            tx=ev("return V23.fxTxt('%s',(V23.FX.find(f=>f[0]==='%s')[4]||{}).v||2,{v:2})"%(k,k))
            if ev("return T41.lidoFx('%s',%d,%s,'%s')"%(id,f,J(tx),k)) if ev("T41.lidoFx=(id,F,t,k)=>{T41.novo(id,F,{});const n=T41.pas('Sempre ativa: '+t+'.');return !n&&pasTodas(x).some(p=>((p.v23||{}).fx||[]).some(f=>f.k===k))};return 1") else 0:
                r=ev("return T41.igual('%s',%d,%s,%s,%s,%s)"%(id,f,J(op),J(cenas),J(tx),J(gats)));reg('melhoria',not r,'%s %d %s'%(id,f,tx),r[:2])
        for P in o['pt']:
            if f not in P['vale']: continue
            pcs=[]
            if P['s']:
                for g,al in P['faz'][f]:
                    n={'dano':8,'mental':4,'cura':6,'esc':7,'en':5,'sp':4,'golpe':6,'tira':1}.get(g,2);pc={'k':'ot_%s_%s'%(id,P['k']),'g':g,'q':al[0],'n':n}
                    if g in NV: pc['e']=NV[g]
                    pcs.append(('também faz',pc))
            for g in P['bon']: pcs.append(('também vale em',{'k':'ot_%s_%s'%(id,P['k']),'g':g,'n':{'arma':5,'hab':5,'apoio':4,'red':4,'ac':2,'esq':2}[g]}))
            for rk in P['fo']:
                so=ev("return APR42.recSo('%s','%s')||''"%(id,rk))
                if so and (so=='f')!=bool(f): continue
                pcs.append(('também vem de',{'k':'of_%s_%s'%(id,rk),'ev':'arma' if 'arma' not in P['semEv'] else 'hab','n':ev("return APR42.ganhoDe('%s','%s').v"%(id,rk))}))
            if P['dob']: pcs.append(('em dobro',{'k':'od_%s_%s'%(id,P['k']),'n':min(ev("return APR42.opsDob('%s','%s',%d).map(x=>x[0])"%(id,P['k'],f)))}))
            for tipo,pc in pcs:
                tx=fr(pc);cn=cenas+([['x2',"{const F=%d;const q=()=>{%s};q();q()}"%(f,cenas[0][1])]] if tipo=='em dobro' else [])
                r=ev("return T41.igual('%s',%d,%s,%s,%s,%s)"%(id,f,J(op),J(cn),J(tx),J(gats)))
                reg(tipo+' (gatilho da origem)',not r,'%s %d %s'%(id,f,tx),r[:2])
            # um uso, na ação certa
            for g in P['bon']:
                if g in('ac','esq'): continue
                pc={'k':'ot_%s_%s'%(id,P['k']),'g':g,'n':5}
                if g in('apoio','red'): pc['n']=4
                tx=fr(pc);js,c,v,outras={'arma':(LAT[0],'y.hp',-5,[LAT[1],LAT[2]]),'hab':(LAT[1],'y.hp',-5,[LAT[0],LAT[2]]),'apoio':(LAT[2],'z.hp',4,[LAT[0],LAT[1]]),'red':(LAT[3],'x.hp',4,[LAT[0],LAT[1],LAT[2]])}[g]
                gt='Ao acertar um crítico' if g=='red' else 'Ao ser atingido';lig="hit({crit:true});" if g=='red' else "A.bate(3);"
                seq=lig+";".join(outras)+";"
                t="%s: %%s%s."%(gt,tx)
                for nome,pfx in (('sem prefixo',''),('na próxima vez','na próxima vez ')):
                    r=ev("const op=%s,q=(js,t)=>T41.roda('%s',%d,op,js,t);const T=%s,V='Ao cair: recupera 1 de HP.';const u=(js)=>[q(js,T)[0],T41.menos(q(js,V)[1],q(js,T)[1])];return [u(%s),u(%s),u(%s)]"%(J(op),id,f,J(t%pfx),J(seq),J(seq+js),J(seq+js+";"+js)))
                    bom=r[0][0]=='' and not r[0][1] and r[1][1]=={c:v} and r[2][1]=={c:v}
                    reg('também vale em (outra ativação, um uso)',bom,'%s %d %s %s'%(id,f,nome,tx),r)
            for g in P['bon']:
                if g not in('apoio','hab','arma'): continue
                pc={'k':'ot_%s_%s'%(id,P['k']),'g':g,'n':4 if g=='apoio' else 5};tx=fr(pc)
                HB={'apoio':[("cura","spell({nome:'Bênção',tipo:'Cura',d:0,c:12,D:0,C:12},[{id:z.id,ok:true}])",'z.hp'),("escudo","spell({nome:'Muro',tipo:'Escudo',d:0,s:12,S:12},[{id:z.id,ok:true}])",'z.esc'),("arma de cura","A.cura([z],10,'hp',{arma:1})",'z.hp')],'hab':[('dano',"A.mag()",'y.hp')],'arma':[('arma',"hit()",'y.hp')]}[g]
                for nome,js,c in HB:
                    r=ev("const op=%s;const a=T41.roda('%s',%d,op,%s,'Ao cair: recupera 1 de HP.'),b=T41.roda('%s',%d,op,%s,'Sempre ativa: %s.');return [b[0],T41.menos(a[1],b[1]),b[2].slice(-4)]"%(J(op),id,f,J(js),id,f,J(js),tx))
                    reg('entra na ação de verdade',r[0]=='' and abs(r[1].get(c,0))==pc['n'],'%s %d %s em %s'%(id,f,tx,nome),r)
print();[print('%-45s %5d testes, %d falhas'%(k,*v)) for k,v in relat.items()]
print(total,'verificações, falhas:',len(falhas));print('erros JS:',errors[:5]);b.close();pw.stop()
if falhas or errors: sys.exit(1)
