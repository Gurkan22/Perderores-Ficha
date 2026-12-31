"""V42 · mesa: tudo o que a passiva criada soma na passiva de origem acontece, e o efeito do livro continua igual.
Cada cena roda duas vezes com dados fixos, sem e com a passiva: a diferença tem que ser só o que a frase promete.
Rode na raiz com CHROME. Argumento opcional: ids de origem para testar só elas (todas juntas passam de 10 minutos)."""
from pathlib import Path
import sys,json,re
exec(Path("tests/origem41_mesa.py").read_text().split("def variantes(op)")[0])
p.wait_for_function("!!window.__aprimoramesa42",timeout=20000)
# cenas dos momentos que só a V42 usa (na hora em que o bônus da origem entra)
S2={'magoselvagem':{'golpe':"A.mag()"},'magoilusionista':{'hab':"A.mag()",'veu':"fimRodada()"},'mutante':{'corpo':"A.mag()"},'armabiologica':{'golpe':"hit()",'extra':"x.hp.v=x.hp.m;A.cura([x],10)"},'ciborgue':{'golpe':"hit()"},'mutanteespacial':{'rad':"A.poe('mutanteespacial','rad',2);hit()"},'visitante':{'en':"inicioDaVez(x)"},'supersoldado':{'golpe':"A.mag()"},'parasita':{'base':"autoContadores(z)"},'armaduratecnologica':{'hab':"A.mag()"},'engenheiro':{'golpe':"hit()"},'desperto':{'corpo':"hit()"},'cavaleirosdeesmeralda':{'cura':"A.cura([z])"},'andarilho':{'golpe':"hit()"},'ocultista':{'runa':"A.poe('ocultista','runa',2);A.mag()"},'condenado':{'golpe':"hit()"},'bruxa':{'golpe':"A.mag()",'calma':"fimDaRodadaPas()"},'semideus':{'hab':"A.mag()"}}
cena=lambda id,pt:(S2.get(id) or {}).get(pt) or S[id][pt]
ev(r"""
rolar=e=>{const s=String(e??'0').replace(/\s/g,'').replace(/(\d*)d(\d+)/gi,(_,n,m)=>(+(n||1))*Math.ceil(m/2));let t=0;(s.match(/[+-]?[\d.]+/g)||[]).forEach(k=>t+=+k);return {t:Math.round(t),d:[]}};
T41.med2=()=>{const o={};for(const [k,q0] of [['x',x],['y',y],['z',z],['w',w]]){const q=C(q0.id)||q0;o[k+'.hp']=q.hp.v;o[k+'.en']=q.en.v;o[k+'.sp']=q.sp.v;o[k+'.esc']=q.esc||0;o[k+'.gol']=num(q.carga23);
  (q.ef||[]).forEach(e=>{o[k+'.ef.'+e.nome]=(o[k+'.ef.'+e.nome]||0)+(e.st||1)});o[k+'.deb']=(q.ef||[]).filter(e=>e.g==='d'&&!e.inf).length}
 const X=C(x.id)||x;Object.entries(X.ac||{}).forEach(([k,v])=>o['ct.'+k]=num(v));Object.entries(X.marcas||{}).forEach(([k,v])=>o['mc.'+k.replace(y.id,'y').replace(w.id,'w')]=num(v));
 o.inv=(X.invs||[]).filter(i=>!fora(i)).length;return o};
T41.cena=(id,F,op,js,txt,pre)=>{const A=T41;A.novo(id,F,op);z.hp.v=50;x.hp.v=70;eval(pre||'');const n=txt?A.pas(txt):'';M.log=[];eval(js);return [n,A.med2(),A.log().slice().reverse()]};
T41.dif=(id,F,op,js,txt,pre)=>{const a=T41.cena(id,F,op,js,'',pre),b=T41.cena(id,F,op,js,txt,pre),d={};new Set([...Object.keys(a[1]),...Object.keys(b[1])]).forEach(k=>{const v=(b[1][k]||0)-(a[1][k]||0);if(v)d[k]=v});return [b[0],d,b[2].slice(-22)]};
""")
A42=ev("return Object.entries(APR42.X).map(([id,o])=>({id,pt:Object.keys(o.pt).map(k=>({k,s:o.pt[k].s||'',bon:o.pt[k].bon||[],fo:[].concat(o.pt[k].fo||[]),dob:o.pt[k].dob||null,semEv:o.pt[k].semEv||[],vale:[0,1].filter(f=>APR42.vale(id,k,f)),faz:[0,1].map(f=>APR42.faz(id,k,f).map(g=>[g,APR42.alvos(id,k,g,f)])),r1:APR42.rodada1(id,k)}))}))")
def dif(id,f,js,txt,pre='',op=None):
    return ev("return T41.dif('%s',%d,%s,%s,%s,%s)"%(id,f,json.dumps(op if op is not None else OPC.get(id,{}),ensure_ascii=False),json.dumps(js),json.dumps('Sempre ativa: '+txt+'.' if not txt.startswith('!') else txt[1:]),json.dumps(pre)))
fr=lambda f:ev("return V23.fxTxt(%s,0,%s)"%(json.dumps(f['k']),json.dumps(f)))
soma=lambda d,ks:sum(d.get(k,0) for k in ks)
resto=lambda d,ks:{k:v for k,v in d.items() if k not in ks}
NV={'buff':'Aumento de defesa','debuff':'Vulnerabilidade'}
# quem cai na cena: só sobra o outro inimigo
MORRE={('assassino','execucao'),('mercenario','abate'),('cacador','cai'),('magoilusionista','delirio')}
def confere(id,pt,g,q,n,d,veta):
    dead=(id,pt) in MORRE
    ex={'cura':'hp','esc':'esc','en':'en','sp':'sp','golpe':'gol'}.get(g)
    if ex:
        ks=['x.'+ex,'z.'+ex]
        if g=='golpe':
            return (d.get('x.gol') if q=='voce' else d.get('z.gol') if q=='grupo' else soma(d,ks))==n and not resto(d,ks)
        if q=='voce': return d.get('x.'+ex)==n and not resto(d,['x.'+ex])
        if q=='grupo': return d.get('x.'+ex)==(None if veta else n) and d.get('z.'+ex)==n and not resto(d,ks) # o preço da origem não volta para quem paga
        return soma(d,ks)==n and not resto(d,ks)
    if g in('dano','mental'):
        c='hp' if g=='dano' else 'sp';ks=['y.'+c,'w.'+c]
        if q=='inim': return (d.get('w.'+c)==-n and (dead or d.get('y.'+c)==-n)) and not resto(d,ks)
        return soma(d,ks)==-n and not resto(d,ks)
    if g=='tira': return soma(d,['x.deb','z.deb'])<0
    return None
t0=0
for o in A42:
    id=o['id']
    if SO and id not in SO: continue
    for P in o['pt']:
        pt=P['k']
        for f in P['vale']:
            rot='%s.%s%s'%(id,pt,' (frag)' if f else '')
            if P['s']:
                js=cena(id,pt)
                no=ev("return APR42.ponto('%s','%s').no||[]"%(id,pt))
                for g,al in P['faz'][f]:
                    for q in al:
                        n={'dano':8,'mental':4,'cura':6,'esc':7,'en':5,'sp':4,'golpe':6,'tira':1}.get(g,2)
                        pc={'k':'ot_%s_%s'%(id,pt),'g':g,'q':q,'n':n}
                        if g in NV: pc['e']=NV[g]
                        pre="[x,z].forEach(q=>['Medo','Susto'].forEach(e=>addEfeito(q,e,'d',5,0)))" if g=='tira' else ''
                        r=dif(id,f,js,fr(pc),pre)
                        if g in NV:
                            nome=NV[g]+' II';who=[k for k in r[1] if k.endswith('.ef.'+nome)]
                            esp={'voce':['x'],'grupo':['x','z'],'inim':['w'] if (id,pt) in MORRE else ['y','w']}.get(q)
                            bom=(sorted(k[0] for k in who)==sorted(esp)) if esp else len(who)==1
                            bom=bom and not {k:v for k,v in r[1].items() if '.ef.' not in k and not k.endswith('.deb')}
                        else: bom=confere(id,pt,g,q,n,r[1],g+'.voce' in no or (not f and g+'.voce:p' in no))
                        ok('também %s %s/%s'%(rot,g,q),r[0]=='' and bom,[fr(pc),r])
            if P['bon']:
                T={'arma':("hit()","A.mag()",'y.hp',-5),'hab':("A.mag()","hit()",'y.hp',-5),'apoio':("A.cura([z])","hit()",'z.hp',4),'red':("A.bate(30)","hit()",'x.hp',4)}
                for g in P['bon']:
                    n={'arma':5,'hab':5,'apoio':4,'red':4,'ac':2,'esq':2}[g];tx=fr({'k':'ot_%s_%s'%(id,pt),'g':g,'n':n})
                    if g in('ac','esq'):
                        r=ev("const A=T41;A.novo('%s',%d,{});const n=A.pas(%s);return [n,pasSoma(x,'%s')]"%(id,f,json.dumps('Sempre ativa: '+tx+'.'),'acerto' if g=='ac' else 'desvio'))
                        ok('vale em %s %s'%(rot,g),r==['',2],[tx,r]);continue
                    js,nao,c,v=T[g];arma="x.arma={d:5,nome:'Espada'}" if g=='arma' else ''
                    a=dif(id,f,js,tx,arma);b_=dif(id,f,nao,tx,arma)
                    ok('vale em %s %s'%(rot,g),a[0]=='' and a[1].get(c)==v and not resto(a[1],[c]) and not b_[1],[tx,a,b_])
print('também faz e também vale em:',total,'falhas',len(falhas));t0=total
# ---------- também vem de ----------
EV={'hab':"A.mag({tipo:'Buff',custo:0},[{id:x.id,ok:true}])",'arma':"hit()",'atingido':"A.bate()",'defesa':"A.cai()",'curar':"A.cura([z])",'talento':"usarTalento(x,{nome:'Teste de talento',base:'Teste',orig:'x',d:'',tipo:'ativo'})",'critico':"hit({crit:true})",'abate':"y.hp.v=5;hit()",'aliadoAge':"A.turno();registrar(z,{cat:'principal'},{op:'ataque'})"}
for o in A42:
    id=o['id']
    if SO and id not in SO: continue
    for P in o['pt']:
        for rk in P['fo']:
            so=ev("return APR42.recSo('%s','%s')||''"%(id,rk));v=ev("return APR42.ganhoDe('%s','%s').v"%(id,rk))
            for f in [0,1]:
                if so and (so=='f')!=bool(f): continue
                for e in EV:
                    if e in P['semEv']: continue
                    tx=fr({'k':'of_%s_%s'%(id,rk),'ev':e,'n':v})
                    r=dif(id,f,EV[e],tx)
                    lg=[t for t in r[2] if 'Passiva Teste' in t]
                    sobe=any((k.startswith('ct.') or k.startswith('mc.') or k in('inv','x.hp')) and x>0 for k,x in r[1].items())
                    if id in('magodatormenta','magobardo'): sobe=bool(r[1])
                    ok('fonte %s.%s %s%s'%(id,rk,e,' (frag)' if f else ''),r[0]=='' and sobe and (bool(lg) or id in('magodruida','devoto')),[tx,r])
print('também vem de:',total-t0,'falhas',len(falhas));t0=total
# ---------- em dobro ----------
MED={'magoigneo':'y.hp','magogelido':'y.hp','magodatormenta':'y.hp','magoconstrutor':'y.hp','magobardo.guerra':'y.hp','magobardo.vital':'z.hp','magobardo.seren':'z.sp','magobardo.solene':'z.en','magohemomante':'y.hp','magoinvocador':'w.hp','magoimperial':'y.hp','magoselvagem':'y.hp','magodruida':'w.hp','mutante':'y.hp','armabiologica':'y.hp','ciborgue':'y.hp','herancacosmica':'x.hp','mutanteespacial':'y.hp','visitante':'x.en','supersoldado.forma':'x.esc','supersoldado.golpe':'y.hp','parasita.dreno':'y.hp','parasita.base':'x.en','mercenario':'y.hp','assassino':'y.hp','detetive':'x.ef.Perito Criminal','armaduratecnologica':'y.hp','engenheiro':'y.hp','cacador':'ct','desperto':'y.hp','magnata':'ct','devoto':'ct','receptaculo':'y.hp','cavaleirosdeesmeralda.arma':'y.hp','cavaleirosdeesmeralda.cura':'z.hp','andarilho':'y.hp','portadordereliquia.onda':'z.en','ocultista':'y.hp','condenado.rodada':'x.hp','condenado.golpe':'y.hp','bruxa':'y.hp','semideus':'y.hp'}
D2={ # uma vez da cena, quando a de cima não serve para repetir
 'magoconstrutor.gasta':"A.poe('magoconstrutor','rocha',N);A.mag()",'magohemomante.rajada':"A.poe('magohemomante','sangue',N);rajada(x)",'ciborgue.dispara':"A.poe('ciborgue','missil',N);A.mag()",'portadordereliquia.sobrecarga':"A.poe('portadordereliquia','pulso',N);sobrecarga(x,z.id)",
 'devoto.ganha':"usarTalento(x,{nome:'Teste de talento',base:'Teste',orig:'devoto',d:'',tipo:'ativo'})",'magoimperial.completa':"A.mag();A.mag();A.mag({custo:0})",'mutante.ponto':"A.poe('mutante','adapt',2);A.mag()",'magoinvocador.acerta':"agirInv(invocar(x,'Lobo',10,{danoInv:'5'}),x,true)",'supersoldado.forma':"M.rodada++;x.esc=0;A.poe('supersoldado','carga',2);F?(M.vez=ordemAtual().length-1,proximoTurno()):inicioDaVez(x)",'detetive.aponta':"execPas2(x,'perito')",'cacador.age':"x.presa=y.id;r17Hunter(y)",'portadordereliquia.onda':"A.poe('portadordereliquia','pulso',2);F?fimRodada():inicioDaRodada()",'receptaculo.solta':"A.poe('receptaculo','energ',1);hit()",'parasita.dreno':"simbAtiva(x)||mecExec(x,{k:'forma'});hit()",'condenado.rodada':"x.hp.v=20;passivasFimRodada()",'magobardo.vital':"x.melodia='vital';z.hp.v=x.hp.v=20;A.mag()"}
for o in A42:
    id=o['id']
    if SO and id not in SO: continue
    for P in o['pt']:
        d=P['dob']
        if not d: continue
        pt=P['k'];key='%s.%s'%(id,pt)
        for f in P['vale']:
            ops=ev("return APR42.opsDob('%s','%s',%d).map(x=>x[0])"%(id,pt,f))
            js=D2.get(key) or cena(id,pt);rot='dobro %s%s'%(key,' (frag)' if f else '')
            if d.get('junta'):
                for n in ops:
                    tx=fr({'k':'od_%s_%s'%(id,pt),'n':n})
                    a=dif(id,f,js.replace(',N)',',%d)'%n),tx);b_=dif(id,f,js.replace(',N)',',%d)'%(n-1)),tx)
                    dob=lambda r:any('Passiva Teste' in t and re.search('em dobro|valem o dobro',t) for t in r[2])
                    ok(rot+' com %d'%n,a[0]=='' and dob(a) and (bool(a[1]) or id=='portadordereliquia') and not b_[1] and not dob(b_),[tx,a,b_]) # o efeito da Sobrecarga fica no registro
                continue
            n=min(ops);tx=fr({'k':'od_%s_%s'%(id,pt),'n':n})
            um="{const F=%d;%s}"%(f,js)
            folga="x.hp.m=x.en.m=z.hp.m=900" if id in('herancacosmica','parasita','cavaleirosdeesmeralda') else '' # HP e energia cheios cortariam a conta
            a=dif(id,f,";".join([um]*(n-1)),tx,folga);b_=dif(id,f,";".join([um]*n),tx,folga);c_=dif(id,f,";".join([um]*(2*n)),tx,folga)
            m=MED.get(key) or MED.get(id)
            val=lambda r:abs(sum(v for k,v in r[1].items() if k.startswith('ct.')) if m=='ct' else sum(v for k,v in r[1].items() if k[1:]==m[1:]) if key in('magobardo.seren','magobardo.vital') else r[1].get(m,0))
            if m and '.ef.' in m: ok(rot,not [t for t in a[2] if 'em dobro' in t] and [t for t in b_[2] if 'em dobro' in t],[tx,a[2],b_[2]]);continue
            ok(rot,b_[0]=='' and not val(a) and val(b_)>0 and (val(c_)==2*val(b_) or key in('magobardo.vital','supersoldado.forma','condenado.rodada')),[tx,n,a[1],b_[1],c_[1],b_[2]])
print('em dobro:',total-t0,'falhas',len(falhas));t0=total
print(total,'verificações, falhas:',len(falhas));print('erros JS:',errors[:5]);b.close();pw.stop()
if falhas or errors: sys.exit(1)
