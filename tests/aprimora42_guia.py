"""V42 · criação: aprimorar a passiva de origem só pelos botões, nas 40 origens (completa e fragmentada). O que a tela monta é o que a ficha escreve e a mesa lê.
Também: ideias prontas, limite em acúmulos do "Crescer com ela", passiva do Rubens, segunda parte, salvar e reabrir, telas de 390 e 1280.
Rode na raiz com CHROME (Chromium) e PDFLIB_LOCAL (pdf-lib local). Argumento opcional: ids de origem."""
from pathlib import Path
import os,sys,json
src=Path("tests/origem41_guia.py").read_text().split('cat=ev(')[0]
exec(src)
p.wait_for_function("!!window.APR42g&&!!window.__origemguia41api")
ev(r"""window.B=q=>{const b=document.querySelector('#editor [data-a42="'+q+'"]');if(!b||b.disabled)return false;b.click();return true};
window.apr=()=>{const r=pasDe(S.edit);r.wz=4;S.pwAb='ori';__o41.sub='mel';render()};
window.zera42=()=>{S.edit.nome='Teste';S.edit.narr='Uma passiva de teste escrita só para conferir as peças.';S.edit.pas=null;apr()};
window.le=()=>{const t=textoPassiva(S.edit),r=guiaPas.ler(descFinal(S.edit),'T');return {t,nao:r.nao,fx:r.l.flatMap(p=>(p.v23&&p.v23.fx)||[]).map(f=>{const o={k:f.k};['g','q','e','ev','n','x','prox'].forEach(c=>{if(f[c]!=null&&f[c]!=='')o[c]=f[c]});return o}),lixo:G41.lixo()}};
window.ats=re=>[...document.querySelectorAll('#editor [data-a42]')].map(b=>b.dataset.a42).filter(q=>new RegExp(re).test(q));
window.av=()=>{const r=avaliarPassiva(S.edit);return {n:r.nivel,p:r.poder,l:r.limite,E:r.E,A:r.A}};""")
cat=ev("return Object.keys(APR42.X).map(id=>({id,n:ORI41.C[id].n}))")
abre=lambda a,b='':ev("return G41.abre(%s,%s)"%(json.dumps(a),json.dumps(b)))
limpa=lambda f:{k:v for k,v in f.items() if k in('k','g','q','e','ev','n','x')}
mesma=lambda a,b:limpa(a)==limpa(b)
ok('40 origens com dados',len(cat)==40,len(cat))
for o in cat:
    id=o['id']
    if SO and id not in SO: continue
    for f in (0,1):
        rot=o['n']+(' (frag)' if f else '')
        abre('Humano' if f else o['n'],o['n'] if f else '')
        # ideias: três na completa e três na fragmentada, todas equilibradas, lidas inteiras e prontas na revisão
        q=ev("pasDe(S.edit).wz=0;render();return ats('^ideia\\\\|%s\\\\|')"%id)
        ok(rot+' ideias',len(q)==3,q)
        for i in q:
            ev("S.edit.nome='';S.edit.narr='';pasDe(S.edit).wz=0;render();B(%s)"%json.dumps(i))
            r=ev("return [av(),le(),pasDe(S.edit).wz,!!document.querySelector('.o41-rev'),S.edit.nome,S.edit.narr]")
            ok('%s %s'%(rot,i),r[0]['n']=='equilibrada' and not r[0]['E'] and not r[0]['A'] and not r[1]['nao'] and r[1]['fx'] and not r[1]['lixo'] and r[2]==5 and r[3] and r[4] and r[5],r)
        # a frase do livro aparece inteira e cada momento abre um painel com alguma coisa para somar
        ev("zera42()")
        r=ev("return [document.querySelector('.a42-fr').innerText.replace(/\\s+/g,' ').trim(),APR42.pedacos('%s',%d).map(x=>x[0]).join('').replace(/\\s+/g,' ').trim(),ats('^pt'),Object.keys(APR42.X['%s'].pt).filter(k=>APR42.vale('%s',k,%d)).length]"%(id,f,id,id,f))
        ok(rot+' frase do livro inteira',r[0]==r[1] and len(set(r[2]))==r[3],r)
        # as melhorias da V41 continuam todas na tela, cada uma no momento dela
        tem=set()
        for k in r[2]: tem|=set(ev("B(%s);return [...document.querySelectorAll('.a42 [data-o41^=\"mel|\"]')].map(b=>b.dataset.o41)"%json.dumps(k)))
        todas=set(ev("return ORI41.C['%s'].m.filter(m=>ORI41.vale(m[5],%d)).map(m=>'mel|om_%s_'+m[0])"%(id,f,id)))
        ok(rot+' nenhuma melhoria sumiu',tem==todas,[todas-tem,tem-todas])
        vistos=set() # tamanho, alvo e nome do efeito: uma vez por tipo de peça em cada origem (todas as combinações passam pelo leitor em aprimora42_leitura.js)
        for k in r[2]:
            pt=k.split('|')[2]
            ev("zera42();B(%s)"%json.dumps(k))
            aberto=ev("return document.querySelector('.a42-op h5').innerText.length>2&&document.querySelectorAll('.a42-op .chip,.a42-op .o41-c').length>0&&!G41.lixo()")
            ok('%s %s abre'%(rot,pt),aberto)
            for q in ev("return ats('^(g|f|d)\\\\|')"):
                ev("zera42();B(%s);B(%s)"%(json.dumps(k),json.dumps(q)))
                r=ev("return [pasDe(S.edit).ori.apr,le(),av()]")
                bom=len(r[0])==1 and len(r[1]['fx'])==1 and mesma(r[0][0],r[1]['fx'][0]) and not r[1]['nao'] and not r[1]['lixo'] and r[2]['p']>=1 and not r[2]['E']
                ok('%s %s'%(rot,q),bom,r)
                tipo=q.split('|')[0]+(q.split('|')[2] if q[0]=='g' else '')
                if q.startswith('d|') or not bom or tipo in vistos: continue
                vistos.add(tipo)
                # tamanho, em quem e qual efeito
                for z in ev("return ats('^(q|e|n)\\\\|')"):
                    ev("B(%s)"%json.dumps(z))
                    r=ev("return [pasDe(S.edit).ori.apr,le()]")
                    ok('%s %s %s'%(rot,q,z),len(r[1]['fx'])==1 and mesma(r[0][0],r[1]['fx'][0]) and not r[1]['nao'] and not r[1]['lixo'],r)
                ev("B(%s)"%json.dumps(q)); ok('%s %s sai'%(rot,q),ev("return pasDe(S.edit).ori.apr.length")==0)
# cada passiva junta tudo num momento só: a leitura não mistura as peças
abre('Mago Ígneo','Mago Alquimista')
ev("zera42();['g|ot_magoigneo_estoura|cura','g|ot_magoigneo_estoura|esc','g|ot_magoigneo_estoura|buff','g|ot_magoigneo_estoura|r:magoalquimista_pocao','d|od_magoigneo_estoura|3'].forEach(B);G41.toca('mel|om_magoigneo_dano')")
r=ev("return [pasDe(S.edit).ori.apr,le(),av(),document.querySelectorAll('.a42-s li').length]")
ok('cinco peças e uma melhoria juntas',[limpa(x) for x in r[0]]==[limpa(x) for x in r[1]['fx'] if x['k'][:2]!='om'] and any(x['k']=='om_magoigneo_dano' for x in r[1]['fx']) and r[3]==6,r)
ev("B('zera')"); ok('tirar tudo',ev("return textoPassiva(S.edit)").count('Combust')==0,ev("return textoPassiva(S.edit)"))
# gatilho: a soma fica pronta para a próxima vez; fonte e dobro pedem "Sempre ativa"
ev("zera42();pasDe(S.edit).gat='critico';render();B('g|ot_magoigneo_estoura|cura')"); r=ev("return [le(),ats('^d\\\\|').map(q=>document.querySelector('[data-a42=\"'+q+'\"]').disabled),av()]")
ok('com gatilho fica pronta',r[0]['fx'][0].get('prox')==1 and 'na próxima vez a Combustão também cura' in r[0]['t'] and all(r[1]) and not r[2]['E'],r)
ev("zera42();B('d|od_magoigneo_estoura|3');pasDe(S.edit).gat='critico';render()"); r=ev("return av()"); ok('dobro com gatilho avisa',r['n']=='proibida' and 'Sempre ativa' in r['E'][0][1],r)
# V43: bônus que também vale em outro lugar. Pela própria origem vale sempre; por outro gatilho, uma vez
abre('Assassino');ev("zera42();pasDe(S.edit).gat='og_assassino_unico';render();if(!ats('^g\\\\|ot_assassino_unico').length)B('pt|assassino|unico');['g|ot_assassino_unico|apoio','g|ot_assassino_unico|arma'].forEach(B)"); r=ev("return [le(),av()]")
ok('bônus com gatilho da própria origem vale sempre',len(r[0]['fx'])==2 and not any(x.get('prox') for x in r[0]['fx']) and not r[1]['E'] and r[1]['l']==2 and r[1]['n']=='equilibrada',r)
ev("zera42();pasDe(S.edit).gat='atingido';render();if(!ats('^g\\\\|ot_assassino_unico').length)B('pt|assassino|unico');B('g|ot_assassino_unico|arma')"); r=ev("return [le(),av()]")
ok('bônus com outro gatilho vale na próxima vez',r[0]['fx'][0].get('prox')==1 and 'na próxima vez a Execução Perfeita também dá +' in r[0]['t'] and not r[1]['E'],r)
abre('Mago Ígneo','Mago Alquimista')
# recurso de uma origem que ele não tem mais
ev("zera42();B('g|ot_magoigneo_estoura|r:magoalquimista_pocao');setV('ORIGEM1','');recalcular();render()"); r=ev("return av()"); ok('sem a outra origem avisa',r['n']=='proibida' and any('Alquimista' in e[1] for e in r['E']),r)
# espaço: o momento abre espaço, mas bônus que já fica ligado não ganha com isso
ev("zera42();B('g|ot_magoigneo_estoura|cura')"); a=ev("return av()"); ev("pasDe(S.edit).livre='+5 de dano';render()"); b2=ev("return av()"); ok('espaço do momento',a['l']==4 and b2['l']==2,[a,b2])
# crescer com ela: o limite é de acúmulos
abre('Mago Construtor');ev("zera42();__o41.sub='esc';render();G41.toca('esca|oe_magoconstrutor_rocha')")
r=ev("return [pasDe(S.edit).ori.esc[0],le()['t'],av()]"); ok('crescer conta acúmulos',r[0]['n']==25 and '+1 de dano a cada 5 Rochas Arcanas, contando até 25' in r[1],r)
ev("G41.toca('escn|0|+');G41.toca('escv|0|+')"); r=ev("return [pasDe(S.edit).ori.esc[0],le()['t'],document.querySelector('.o41-e').innerText]"); ok('crescer muda o limite',r[0]['n']==30 and r[0]['v']==2 and 'contando até 30' in r[1] and 'No máximo, +12 de dano' in r[2] and 'CONTA ATÉ' in r[2].upper(),r)
ev("const s=document.querySelector('[data-o41s]');s.value='acerto';s.dispatchEvent(new Event('change',{bubbles:true}))"); r=ev("return [pasDe(S.edit).ori.esc[0],document.querySelector('.o41-e').innerText,document.querySelector('[data-o41=\"escn|0|+\"]').disabled]"); ok('acerto para em +4',r[0]['n']==10 and 'param em +4' in r[1] and r[2],r)
abre('Mutante');ev("zera42();__o41.sub='esc';render();G41.toca('esca|oe_mutante_adapt')"); r=ev("return [pasDe(S.edit).ori.esc[0],le(),av()]"); ok('recurso com máximo não precisa de limite',not r[0].get('n') and '+1 de dano por ponto de Adaptação.' in r[1]['t'] and not r[1]['nao'],r)
ev("G41.toca('escn|0|-')"); r=ev("return le()['t']"); ok('dá para contar menos',"contando até 5" in r,r)
ev("const r=pasDe(S.edit);r.ori.esc=[{k:'oe_mutante_adapt',t:'dano',v:1,c:1,m:5}];render()"); r=ev("return [pasDe(S.edit).ori.esc[0],le()['t']]"); ok('passiva antiga vira limite em acúmulos',r[0]['n']==5 and 'm' not in r[0] and 'contando até 5' in r[1],r)
r=ev("const x=guiaPas.ler('PASSIVA. Sempre ativa: +1 de dano por ponto de Adaptação, até +5.','T');return [x.nao,x.l[0].v23.fx[0]]"); ok('texto antigo continua lido',not r[0] and r[1]['m']==5 and r[1]['v']==1,r)
# Rubens: cada habilidade faz uma Poção e guardar dobra a próxima, só com botões
abre('Mago Alquimista')
ev("zera42();B('pt|magoalquimista|pronta');B('f|of_magoalquimista_pocao|hab');B('cg|ok_magoalquimista_pocao')")
r=ev("return [av(),le()]"); ok('Rubens é equilibrada',r[0]['n']=='equilibrada' and r[1]['t'].endswith('Sempre ativa: usar uma habilidade também prepara 1 Poção. Carga: a cada 3 Poções guardadas, a próxima dobra os dados, até 2 vezes; usar a Poção forte zera a conta.') and [x['k'] for x in r[1]['fx']]==['of_magoalquimista_pocao','ok_magoalquimista_pocao'],r)
ev("B('cgx|+');B('cgx|+')")
r=ev("return [av(),le(),!!document.querySelector('.a42-selo')]"); ok('x16 pede o mestre',r[0]['n']=='forte' and r[2] and r[1]['t'].endswith('Aprovação do mestre.') and any(x['k']=='ok_magoalquimista_pocao' and x['x']==4 and x['n']==3 for x in r[1]['fx']) and not r[1]['nao'],r)
# segunda parte: abrir, preencher, trocar de aba, salvar, reabrir, tirar
ev("B('mais2')")
r=ev("return [pasDe(S.edit).wz,!!S.edit.pas.pai,document.querySelectorAll('.a42-partes .p40-tab').length,!!document.querySelector('.lab21')]"); ok('segunda parte abre na ativação',r==[1,True,2,False],r)
ev("document.querySelector('[data-pw=\"gat|critico\"]').click();apr();B('pt|magoalquimista|usa');B('g|ot_magoalquimista_usa|esc')")
r=ev("return [av(),le()]"); ok('duas partes no texto','E também: Ao acertar um crítico: na próxima vez usar uma Poção também dá' in r[1]['t'] and not r[1]['nao'] and len(r[1]['fx'])==3,r)
ev("B('parte|1')"); ok('volta para a primeira',ev("const r=pasDe(S.edit);return [r.gat,!!r.p2,!r.pai,r.ori.apr.length,r.p2.ori.apr.length]")==['sempre',True,True,1,1])
ev("B('parte|2');pasDe(S.edit).wz=5;render();document.getElementById('salvar').click()")
r=ev("const q=S.slots[0].pas;return [q.gat,q.p2.gat,!q.pai,q.txt===textoPassiva(S.slots[0]),S.edit]"); ok('salva com as duas',r==['sempre','critico',True,True,None],r)
ev("document.querySelector('[data-slot=\"1\"]').click()");a=ev("return textoPassiva(S.edit)")
ev("pasDe(S.edit).wz=4;render();B('parte|2');B('tira2')"); b2=ev("return textoPassiva(S.edit)"); ok('tirar a segunda parte','E também' in a and 'E também' not in b2 and 'Carga:' in b2,[a,b2])
ev("B('mais2');pasDe(S.edit).wz=0;render();const b=document.querySelector('[data-pmodelo]');b&&b.click()"); ok('modelo na segunda parte não apaga a primeira',ev("return /Carga:/.test(textoPassiva(S.edit))"),ev("return textoPassiva(S.edit)"))
# tela única e larguras
abre('Mago Ígneo','Mago Bardo');ev("zera42();const r=pasDe(S.edit);r.wzOff=true;render()"); ok('tela única',ev("return !!document.querySelector('.a42-fr')&&!G41.lixo()"))
for w in (390,1280):
    p.set_viewport_size({'width':w,'height':900})
    for n in ('Mago Alquimista','Portador de Relíquia','Mago Bardo','Assassino'):
        abre(n,'Ciborgue');ev("zera42();ats('^pt').slice(0,1).forEach(B);ats('^g').slice(0,4).forEach(B);const x=ats('^g').find(q=>/debuff$/.test(q));x&&B(x)"); r=ev("const e=document.getElementById('editor').getBoundingClientRect();return [...document.querySelectorAll('.a42 *')].filter(x=>{const r=x.getBoundingClientRect();return r.width&&(r.right>e.right+1||r.left<e.left-1)}).length"); ok('%s cabe em %d'%(n,w),r==0,r)
print(total,'verificações, falhas:',len(falhas));print('erros JS:',errors[:5]);b.close();pw.stop()
if falhas or errors: sys.exit(1)
