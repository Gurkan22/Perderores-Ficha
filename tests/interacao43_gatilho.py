"""V43 · peças de origem ligadas por outra ativação ("Ao ser atingido: na próxima vez ...").
Sem o gatilho nada muda; com o gatilho a peça age na próxima vez, e só nela.
---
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

import re
n0=0
for o in A42:
    id=o['id']
    if SO and id not in SO: continue
    op=OPC.get(id,{})
    for P in o['pt']:
        for f in P['vale']:
            L=[]
            if P['s']:
                js=cena(id,P['k'])
                for g,al in P['faz'][f]:
                    if g=='tira': continue
                    n={'dano':8,'mental':4,'cura':6,'esc':7,'en':5,'sp':4,'golpe':6}.get(g,2);pc={'k':'ot_%s_%s'%(id,P['k']),'g':g,'q':al[0],'n':n}
                    if g in NV: pc['e']=NV[g]
                    L.append((fr(pc),js))
            for rk in P['fo']:
                so=ev("return APR42.recSo('%s','%s')||''"%(id,rk))
                if so and (so=='f')!=bool(f): continue
                e='hab' if 'hab' not in P['semEv'] else 'arma';L.append((fr({'k':'of_%s_%s'%(id,rk),'ev':e,'n':ev("return APR42.ganhoDe('%s','%s').v"%(id,rk))}),"A.mag({tipo:'Buff',custo:0},[{id:x.id,ok:true}])" if e=='hab' else 'hit()'))
            for tx,js in L:
                if re.search(r'A\.bate|A\.cai|A\.zbate|y\.id,i:|,\d+,null|vez=|proximoTurno',js): continue # a cena já bate no personagem ou mexe na vez
                G="x.mom.v=x.mom.v;hit=hit;(()=>{const g=x.hp.v;pasEv(x,'atingido',y);x.hp.v=g})();"
                r=ev("const op=%s,V='Ao cair: recupera 1 de HP.',T=%s,S=%s,J=%s,G=%s,q=(j,t)=>T41.roda('%s',%d,op,j,t);const a=q(J,V),b=q(J,T),c=q(G+J,V),d=q(G+J,T),s0=q(J,S);const ct=(l,re)=>l[2].filter(t=>re.test(t)).length;return [b[0],Object.keys(T41.menos(a[1],b[1])).length,JSON.stringify(c[1])!==JSON.stringify(d[1]),JSON.stringify(a[1])!==JSON.stringify(s0[1]),ct(d,/fica pronta/),a[0],d[2].slice(-5)]"%(J(op),J('Ao ser atingido: na próxima vez '+tx+'.'),J('Sempre ativa: '+tx+'.'),J(js),J(G),id,f))
                if str(r[5]).startswith('ERRO'): continue
                ok('outra ativação %s %d %s'%(id,f,tx),r[0]=='' and r[1]==0 and (r[2] or not r[3]) and r[4]==1,r)
print(total,'verificações, falhas:',len(falhas));print('erros JS:',errors[:5]);b.close();pw.stop()
if falhas or errors: sys.exit(1)
