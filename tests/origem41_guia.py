"""V41 · criação: a passiva criada conversa com a passiva de origem.
Rode na raiz com CHROME (Chromium) e PDFLIB_LOCAL (pdf-lib local). Argumento opcional: ids de origem para testar só elas.
Para as 40 origens, como principal e como secundária (fragmentada): listas, ideias, melhorias, ganhos, escalas, custos,
acúmulos, avisos, etapas e tela única. No fim, a mesa relê todos os textos que a criação escreveu."""
from pathlib import Path
import os,sys,json
SO=set(sys.argv[1:])
src=Path("tests/smoke.py").read_text().split("go('/')")[0]
LIB=os.getenv('PDFLIB_LOCAL','node_modules/pdf-lib/dist/pdf-lib.min.js')
src=src.replace(" if not url.startswith(base+'/'):return r.abort()"," if 'pdf-lib' in url: return r.fulfill(path=LIB,content_type='application/javascript')\n if not url.startswith(base+'/'):return r.abort()")
exec(src)
go('/');p.wait_for_timeout(600);p.click('#usarV10');p.wait_for_function("typeof S!=='undefined'&&!!S.F&&!!window.__origemguia41",timeout=30000)
falhas=[];total=0
def ok(nome,cond,extra=''):
    global total
    total+=1
    if not cond: falhas.append(nome);print('FALHOU',nome,str(extra)[:900])
ev(r"""try{tourFechar&&tourFechar()}catch(e){};
window.G41={};const A=G41;
A.abre=(a,b)=>{setV('ORIGEM',a||'');setV('XPORIGEM','500');setV('ORIGEM1',b||'');recalcular();const s=S.slots[0];Object.assign(s,{nome:'',tipo:'Passiva',H:0,narr:'',mudou:true,pas:null});S.passo=PASSOS.findIndex(q=>q[0]==='hab');__o41.de=null;__o41.sub='mel';__o41.todas=true;S.edit=s;pasDe(s).wz=0;render();return __origemguia41api.oris()};
A.zera=()=>{const s=S.slots[0];s.nome='Teste';s.narr='Uma passiva de teste escrita só para conferir as peças.';S.edit=s;const p=pasDe(s),off=p.wzOff;delete p.regra21;delete p.txt;Object.assign(p,novaPas(),{wzOff:off,v:2});return p};
A.passo=i=>{pasDe(S.edit).wz=i;render()};
// V42: cada melhoria mora no momento da passiva em que ela age. Abre o momento antes de tocar
A.momento=q=>{const m=q.match(/^melv?\|om_([a-z]+)_([a-z0-9]+)/);if(!m||!window.APR42)return;const X=APR42.X[m[1]].pt,f=(__origemguia41api.oris().find(o=>o.id===m[1])||{}).frag||0,pt=Object.keys(X).find(k=>APR42.vale(m[1],k,f)&&((f&&X[k].melF)||X[k].mel||[]).includes(m[2]));if(pt&&__a42.pt[m[1]]!==pt){__a42.pt[m[1]]=pt;render()}};
A.toca=q=>{A.momento(q);const b=document.querySelector('#editor [data-o41="'+q+'"]')||document.querySelector('[data-o41="'+q+'"]');if(!b||b.disabled)return false;b.click();return true};
A.aval=()=>{const r=avaliarPassiva(S.edit);return {n:r.nivel,p:r.poder,l:r.limite,E:r.E,A:r.A}};
A.txt=()=>textoPassiva(S.edit);
A.desc=()=>descFinal(S.edit);
A.lixo=()=>{const e=document.getElementById('editor');const t=e?e.innerText:'';const m=t.match(/undefined|NaN|\[object|null|\{v\}|\{t\}/);return m?m[0]+' … '+t.slice(Math.max(0,m.index-60),m.index+60):''};
""")
cat=ev("return Object.entries(ORI41.C).map(([id,c])=>({id,n:c.n,p:c.p,res:c.res,g:c.g,c:c.c,m:c.m,i:c.i,r:c.r,f:c.f}))")
textos=[]   # [rótulo, texto, descrição final, nº de efeitos de origem, fragmentada]
vale=lambda o,f:not o or not o.get('so') or (o['so']=='f')==bool(f)
def guarda(rot,id,f):
    t=ev("return [G41.txt(),G41.desc()]");textos.append([rot,id,f,t[0],t[1]]);return t[0]
for c in cat:
    id=c['id']
    if SO and id not in SO: continue
    for f in (0,1):
        rot=c['n']+(' (frag)' if f else '')
        o=ev("return G41.abre(%s,%s)"%((json.dumps('Humano'),json.dumps(c['n'])) if f else (json.dumps(c['n']),"''")))
        esperado=[{'id':id,'frag':f}]
        o2=[x for x in o if x['id']==id]
        ok(rot+' reconhecida',o2==esperado,o)
        if o2!=esperado: continue
        # Ideia: cartões da origem
        idi=ev("return [...document.querySelectorAll('[data-o41^=\"ideia|%s|\"]')].map(b=>+b.dataset.o41.split('|')[2])"%id)
        ok(rot+' tem ideias prontas',len(idi)>=(3 if not f else 1),idi)
        for i in idi:
            ev("S.edit.nome='';S.edit.narr='';G41.passo(0);G41.toca('ideia|%s|%d')"%(id,i))
            r=ev("return [S.edit.nome,S.edit.narr,G41.aval(),G41.txt(),G41.lixo(),pasDe(S.edit).wz,!!document.querySelector('.o41-rev')]")
            ok('ideia %s · %s'%(rot,c['i'][i][0]),r[0]==c['i'][i][0] and r[1]==c['i'][i][2] and r[2]['n'] in ('fraca','equilibrada','forte') and not r[2]['E'] and not r[2]['A'] and not r[4] and r[5]==5 and r[6],r)
            guarda('ideia %s · %s'%(rot,c['i'][i][0]),id,f)
        # Ativação: gatilhos e condições só desta origem, na aba própria
        ev("G41.zera();G41.passo(1)")
        g=ev("""const L=[...document.querySelectorAll('[data-pw^="gat|og_"]')].map(b=>b.dataset.pw.slice(4));const C=[...document.querySelectorAll('[data-pcnd]')].map(b=>b.dataset.pcnd).filter(k=>/^o[cn]_/.test(k));const t=[...document.querySelectorAll('.p40-gat .p40-tab')].map(b=>b.textContent);return [L,C,t,!!document.querySelector('.o41-res'),G41.lixo()]""")
        eg=['og_%s_%s'%(id,x[0]) for x in c['g'] if vale(x[4] if len(x)>4 else None,f)]
        ec=['oc_%s_%s'%(id,x[0]) for x in c['c'] if vale(x[3] if len(x)>3 else None,f)]
        ok(rot+' gatilhos',sorted(g[0])==sorted(eg),[g[0],eg])
        ok(rot+' condições',set(ec)<=set(g[1]) and all(k.split('_')[1].split(':')[0]==id for k in g[1]),[g[1],ec])
        ok(rot+' aba "Da sua origem" vem primeiro',g[2] and g[2][0].startswith('Da sua origem') and g[3] and not g[4],g)
        for k in eg:
            ev("G41.passo(1);document.querySelector('[data-pw=\"gat|%s\"]').click()"%k)
            ok('gatilho '+k,ev("return pasDe(S.edit).gat")==k,'')
            ev("const r=pasDe(S.edit);r.rec='HP';r.recV=recurso10('HP')");guarda('gatilho %s%s'%(k,' frag' if f else ''),id,f)
        ev("G41.zera()")
        for k in g[1]:
            ev("G41.passo(1);const d=document.querySelector('details.p40-cnd');d&&(d.open=true);document.querySelector('[data-pcnd=\"%s\"]').click()"%k)
            tem=ev("const r=pasDe(S.edit);return [r.cnd,...(r.cnd23||[])].filter(Boolean)")
            ok('condição '+k,k in tem,tem)
            ev("const r=pasDe(S.edit);r.gat='acertar' in {}?'acertar':(GATILHOS.find(g=>/acertar/i.test(g[1]))||GATILHOS[2])[0];r.rec='HP';r.recV=recurso10('HP')");guarda('condição %s%s'%(k,' frag' if f else ''),id,f)
            ev("G41.passo(1);const b=document.querySelector('[data-pcnd=\"%s\"]');b&&b.click()"%k)
        # Efeito: melhorar, gerar e crescer
        em=[x for x in c['m'] if vale(x[5] if len(x)>5 else None,f)]
        ev("G41.zera();S.pwAb='ori';__o41.sub='mel';G41.passo(4)")
        ok(rot+' cartão "Passiva de origem"',ev("return [...document.querySelectorAll('.p40-tile b')][0].textContent")=='Passiva de origem')
        for x in em:
            k='om_%s_%s'%(id,x[0])
            ev("G41.zera();S.pwAb='ori';__o41.sub='mel';G41.passo(4)")
            tocou=ev("return G41.toca('mel|%s')"%k)
            r=ev("return [pasDe(S.edit).ori.mel,G41.txt(),G41.aval(),G41.lixo()]")
            frase=x[1].split('{v}')[0].strip()
            ok('melhoria %s%s'%(k,' frag' if f else ''),tocou and k in r[0] and frase in r[1] and r[2]['n'] in ('fraca','equilibrada','forte') and not r[2]['E'] and not r[3],r)
            guarda('melhoria %s%s'%(k,' frag' if f else ''),id,f)
            mx=(x[5].get('mx') if len(x)>5 and x[5] else None)
            if '{v}' in x[1] and mx!=1:
                a=ev("const k='%s',v0=pasDe(S.edit).ori.mel[k];const t=G41.toca('melv|'+k+'|+');const v1=pasDe(S.edit).ori.mel[k];G41.toca('melv|'+k+'|-');return [t,v0,v1,pasDe(S.edit).ori.mel[k]]"%k)
                ok('ajustar valor '+k,(a[0] and a[2]>a[1] and a[3]<a[2]) or a[1]==mx,a)
            # em um gatilho comum a melhoria fica pronta para a próxima vez
            if x[0] not in ('comeca','teto'):
                ev("const r=pasDe(S.edit);r.gat='hab';render()");ok('próxima vez '+k,'na próxima vez '+frase in ev("return G41.txt()"),ev("return G41.txt()"))
                guarda('armada %s%s'%(k,' frag' if f else ''),id,f)
            ok('desmarcar '+k,ev("G41.toca('mel|%s');return !('%s' in pasDe(S.edit).ori.mel)"%(k,k)))
        for rk,x in c['res'].items():
            if not vale(x,f): continue
            if x.get('ga'):
                k='or_%s_%s'%(id,rk)
                ev("G41.zera();pasDe(S.edit).gat='hab';S.pwAb='ori';__o41.sub='gan';G41.passo(4)")
                t=ev("return G41.toca('gan|%s')"%k);r=ev("return [pasDe(S.edit).ori.gan,G41.txt(),G41.aval(),G41.lixo()]")
                c1=x['ga'].get('c1')
                ok('ganho %s%s'%(k,' frag' if f else ''),t and k in r[0] and not r[3] and (bool(r[2]['E'])==bool(c1)),r)
                if c1:
                    ev("pasDe(S.edit).lim23=['c1']");ok('ganho %s com limitador'%k,not ev("return G41.aval()")['E'],ev("return G41.aval()"))
                guarda('ganho %s%s'%(k,' frag' if f else ''),id,f)
            if x.get('es'):
                k='oe_%s_%s'%(id,rk)
                ev("G41.zera();S.pwAb='ori';__o41.sub='esc';G41.passo(4)")
                t=ev("return G41.toca('esca|%s')"%k)
                ok('crescer %s%s'%(k,' frag' if f else ''),t and ev("return pasDe(S.edit).ori.esc.length")==1)
                for tp in ('dano','acerto','esquiva','cura','red','en','hp','sp','esc','alvo'):
                    ev("const s=document.querySelector('[data-o41s=\"esct|0\"]');s.value='%s';s.dispatchEvent(new Event('change',{bubbles:true}));%s"%(tp,"" if tp in ('dano','acerto','esquiva','cura','red') else "pasDe(S.edit).gat='hab'"))
                    r=ev("return [pasDe(S.edit).ori.esc[0],G41.txt(),G41.aval(),G41.lixo()]")
                    proib=id=='parasita' and tp=='en'
                    ok('crescer %s %s%s'%(k,tp,' frag' if f else ''),r[0]['t']==tp and not r[3] and bool([e for e in r[2]['E'] if e[0]=='2'])==proib,r)
                    if not proib: guarda('escala %s %s%s'%(k,tp,' frag' if f else ''),id,f)
                a=ev("const q=()=>JSON.stringify(pasDe(S.edit).ori.esc[0]),a=q();['escv','escc','escn'].forEach(x=>G41.toca(x+'|0|+'));const b=q();G41.toca('escx|0');return [a,b,pasDe(S.edit).ori.esc.length]")
                ok('ajustar e tirar '+k,a[0]!=a[1] and a[2]==0,a)
            if x.get('cu'):
                ev("const r=G41.zera();r.gat='hab';r.rec='HP';r.recV=recurso10('HP');G41.passo(2)")
                q=ev("const l0=G41.aval().l,t=G41.toca('cus|%s|%s');return [t,l0,G41.aval().l,G41.txt(),G41.lixo()]"%(id,rk))
                ok('custo %s.%s%s'%(id,rk,' frag' if f else ''),q[0] and q[2]>q[1] and not q[4] and ('Gasta' in q[3] or 'Sacrifica' in q[3]),q)
                guarda('custo %s.%s%s'%(id,rk,' frag' if f else ''),id,f)
                q=ev("G41.passo(2);const t=G41.toca('cusm|btn');return [t,G41.txt(),G41.lixo()]")
                ok('custo no botão %s.%s'%(id,rk),q[0] and 'para ativar' in q[1] and not q[2],q)
                guarda('custo botão %s.%s%s'%(id,rk,' frag' if f else ''),id,f)
                q=ev("const r=pasDe(S.edit);r.restr='acum';r.acMax=3;G41.passo(2);const n=!!document.querySelector('[data-o41=\"cusm|btn\"]');return [n,G41.txt()]")
                ok('junta e dispara paga sozinha %s.%s'%(id,rk),not q[0] and 'para ativar' not in q[1] and 'exige 3 acúmulos' in q[1],q)
                guarda('junta e paga %s.%s%s'%(id,rk,' frag' if f else ''),id,f)
        # Custo: juntar acúmulos com a origem
        for k in eg[:1]:
            ev("G41.zera();G41.passo(2)")
            a=ev("const t=G41.toca('acu|%s');const r=pasDe(S.edit);return [t,r.ac23&&r.ac23.on,r.ac23&&r.ac23.ganho,G41.txt(),G41.lixo()]"%k)
            ok('acumular com '+k,a[0] and a[1] and a[2]==k and not a[4],a)
            guarda('acumular %s%s'%(k,' frag' if f else ''),id,f)
        # todas as etapas e a tela única, com a passiva cheia de peças
        ev("const x=ORI41.C['%s'];const i=__origemguia41api.ideias().filter(q=>q.o.id==='%s')[0];G41.passo(0);G41.toca('ideia|%s|'+i.i)"%(id,id,id))
        for w in range(6): ok('etapa %d %s'%(w+1,rot),ev("G41.passo(%d);return G41.lixo()"%w)=='',ev("return G41.lixo()"))
        t0=ev("return G41.txt()")
        r=ev("pasDe(S.edit).wzOff=true;render();const r=[G41.lixo(),!!document.querySelector('.o41-cus')||%s,!!document.querySelector('.o41-id'),!!document.querySelector('[data-pwab=ori]'),G41.txt(),[...document.querySelectorAll('#editor option')].filter(o=>/^og_|^o[cn]_/.test(o.value)).map(o=>o.value)];pasDe(S.edit).wzOff=false;render();return r"%('true' if not [1 for x in c['res'].values() if x.get('cu') and vale(x,f)] and not eg else 'false'))
        ok('tela única '+rot,r[0]=='' and r[1] and r[2] and r[3] and r[4]==t0 and all(v.split('_')[1]==id for v in r[5]),r)
# as ideias ficam gravadas para o teste da mesa (origem41_mesa.py) rodar cada uma em combate
FIX=Path('tests/origem41_ideias.json')
novas=[[t[1],t[2],t[0].split(' · ',1)[1],t[3]] for t in textos if t[0].startswith('ideia ')]
if not SO:
    if os.getenv('GRAVA') or not FIX.exists(): FIX.write_text(json.dumps(novas,ensure_ascii=False,indent=0))
    ok('origem41_ideias.json em dia (rode com GRAVA=1 para atualizar)',json.loads(FIX.read_text())==novas,'')
print('criação',total,'falhas',len(falhas),'textos',len(textos));n0=total
# ---------- casos que misturam origens e regras ----------
ev("G41.abre('Mago Ígneo','Ciborgue')")
ok('duas origens',ev("return __origemguia41api.oris()")==[{'id':'magoigneo','frag':0},{'id':'ciborgue','frag':1}])
r=ev("G41.zera();S.pwAb='ori';G41.passo(4);const t=[...document.querySelectorAll('.o41-ori button')].map(b=>b.textContent);G41.toca('de|ciborgue');return [t,[...document.querySelectorAll('[data-o41^=\"mel|\"]')].every(b=>/om_ciborgue_/.test(b.dataset.o41))]")
ok('trocar entre as duas origens',len(r[0])==2 and r[1],r)
r=ev("G41.toca('mel|om_ciborgue_cada');__o41.de=null;G41.toca('de|magoigneo');G41.toca('mel|om_magoigneo_dano');return [G41.txt(),G41.aval().n]")
ok('uma passiva com as duas',' Combustão causa' in r[0] and 'Míssil da Morte causa' in r[0],r)
guarda('duas origens','magoigneo+ciborgue',0)
r=ev("setV('ORIGEM','Ocultista');setV('ORIGEM1','');recalcular();S.edit=S.slots[0];render();return G41.aval()")
ok('trocar de origem avisa das peças antigas',any('não tem essa origem' in e[1] for e in r['E']),r)
r=ev("G41.abre('','');G41.passo(4);return [G41.lixo(),!!document.querySelector('[data-pwab=ori]'),(document.querySelector('[data-pwab=ori]')||{}).innerText]")
ok('sem origem explica o que fazer',not r[0] and r[1],r)
ev("G41.abre('Mago Selvagem','')")
r=ev("const p=G41.zera();p.gat='sempre';p.livre='a primeira habilidade da rodada custa 10 a menos';return G41.aval()")
ok('regra 2: Selvagem não fica mais barato',any(e[0]=='2' for e in r['E']),r)
ev("G41.abre('Mago Ígneo','')")
r=ev("const p=G41.zera();p.gat='og_magoigneo_estoura';p.rec='HP';p.recV=recurso10('HP');p.ori.cus={id:'magoigneo',rk:'marca',n:1,m:'auto'};const a=G41.aval();p.ori.mel.om_magoigneo_sobra=1;return [a.A,G41.aval().A]")
ok('avisa quando o recurso já foi embora',any('não dá para pagar' in e[1] for e in r[0]) and not any('não dá para pagar' in e[1] for e in r[1]),r)
ev("G41.abre('Portador de Relíquia','')")
r=ev("const p=G41.zera();p.gat='hab';p.rec='HP';p.recV=recurso10('HP');const l0=G41.aval().l;p.ori.cus={id:'portadordereliquia',rk:'pulso',n:1,m:'auto'};const l1=G41.aval().l;p.ori.gan.or_portadordereliquia_pulso=1;const q=G41.aval();return [l0,l1,q.l,q.A]")
ok('gastar e devolver o mesmo recurso não abre espaço',r[1]>r[0] and r[2]==r[0] and any('devolve o mesmo' in e[1] for e in r[3]),r)
ok('condição que a fragmentada não alcança some da lista',ev("return [__origemguia41api.cabe('on_portadordereliquia_pulso:6'),(G41.abre('Humano','Portador de Relíquia'),__origemguia41api.cabe('on_portadordereliquia_pulso:6')),__origemguia41api.cabe('on_portadordereliquia_pulso:3')]")==[True,False,True])
ev("G41.abre('Mago Ígneo','')")
r=ev("G41.zera();S.pwAb='ori';__o41.sub='esc';G41.passo(4);G41.toca('esca|oe_magoigneo_marca');const e=JSON.stringify(pasDe(S.edit).ori.esc[0]);return [e,document.querySelector('.o41-e p').innerText,G41.txt()]")
ok('escala conta até o máximo do recurso, sem limite escrito','"v":2' in r[0] and '"n":0' in r[0] and 'No máximo, +4 de dano. O máximo são 2 marcas de Combustão.' in r[1] and r[2].endswith('+2 de dano por marca de Combustão.'),r)
r=ev("const p=G41.zera();p.gat='hab';p.ori.mel.om_magoigneo_dano=10;const t=G41.txt();p.regra21=undefined;delete p.regra21;return [t,p.v]")
ok('melhoria com outro gatilho vale uma vez','na próxima vez a Combustão causa +10 de dano' in r[0],r)
print('casos',total-n0,'falhas',len(falhas));n0=total
print('erros JS na criação:',errors[:5]);errc=len(errors)
b.close();pw.stop()

# ---------- a mesa entende tudo o que a criação escreveu ----------
exec(Path("tests/combate_r11.py").read_text().split("failed=[]")[0])
p.wait_for_function("!!window.__origemmesa41",timeout=20000)
R=ev("""const T=%s;return T.map(([rot,id,f,t,d])=>{const ler=q=>{const h={nome:'Teste',tipo:'Passiva',H:0,desc:q};const r=pasLerTexto?V21.read(q,'Teste',0,(z)=>pasLerTexto(z,'x',0,true)):null;return r?[r.l.length,r.nao,r.l.reduce((s,q)=>s+((q.v23&&q.v23.fx||[]).filter(f=>/^o/.test(f.k)).length),0),r.l.map(q=>q.ev+'|'+(q.v23&&q.v23.oriC?q.v23.oriC.id+q.v23.oriC.rk+q.v23.oriC.n+q.v23.oriC.btn:'')+'|'+(q.stMax||'')+'|'+[q.cond,...((q.v23&&q.v23.conds)||[])].filter(Boolean).join(',')).join(';')]:null};return [rot,ler(t),ler(d.replace(/(\\d+) de dano/g,'$1 de dano ( PVP: 1 PC )'))]})"""%json.dumps(textos,ensure_ascii=False))
for (rot,id,f,t,d),r in zip(textos,R):
    a,b2=r[1],r[2]
    man='botão' in rot
    ok('mesa lê · '+rot,a[0]>=1 and not [n for n in a[1] if 'manual' not in n] and a[2:]==b2[2:],[t,d,a,b2])
print('releitura',total-n0,'falhas',len(falhas))
print('erros JS:',errors[:5])
b.close();pw.stop()
print('Origem 41 criação:','OK' if not falhas and not errc and not errors else falhas[:40])
