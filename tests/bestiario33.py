"""Execute na raiz com Playwright e CHROME apontando para Chromium.
Página de Inimigos: prontos, copiar, seus inimigos, ficha, publicar, comunidade, e o inimigo pronto em combate."""
from pathlib import Path
import json
exec(Path("tests/smoke.py").read_text().split("go('/')")[0])
errs=[]
p.on('pageerror',lambda e:errs.append(str(e)))
p.on('dialog',lambda d:d.accept())
P=json.load(open('inimigos/prontos.json'))
LEV=[e for e in P if e['nome']=='Leviatã Territorial'][0]
failed=[]
def check(name,s,exp):
    try: got=ev(s)
    except Exception as e: got='ERRO '+str(e).split('\n')[0]
    ok=got==exp;print('ok' if ok else 'FALHOU',name,'' if ok else [got,exp]);ok or failed.append(name)
# dados: todos válidos para a mesa
bad=[e['nome'] for e in P if not e['nome'] or e['hp']<1 or not e['phases'] or any(s['kind'] not in ('Narrativa','Dano','Cura','Escudo') for s in e['skills'])]
print('ok' if not bad else 'FALHOU','dados válidos',bad);bad and failed.append('dados')
print('ok' if len(P)>=70 else 'FALHOU','muitos inimigos',len(P))
go('/?fichas=inimigos');p.wait_for_timeout(2000)
ev("""window.R=()=>document.getElementById('root').shadowRoot""")
check('prontos na página',"return R().querySelectorAll('article').length",len(P))
check('todos com retrato ou aviso de sem retrato',"return [...R().querySelectorAll('article .art')].every(a=>a.querySelector('img,.semarte'))",True)
check('filtro por região',"const s=R().querySelector('#fReg');s.value='Haima';s.dispatchEvent(new Event('input',{bubbles:true}));return R().querySelectorAll('article').length",sum(1 for e in P if e['regiao']=='Haima'))
check('filtro por etapa e papel',"const s=R().querySelector('#fReg');s.value='';const k=R().querySelector('#fEtapa');k.value='3';const c=R().querySelector('#fPapel');c.value='Chefe';k.dispatchEvent(new Event('input',{bubbles:true}));return R().querySelectorAll('article').length",sum(1 for e in P if e['etapa']==3 and e['papel']=='Chefe'))
check('busca',"const k=R().querySelector('#fEtapa');k.value='';R().querySelector('#fPapel').value='';const i=R().querySelector('input');i.value='leviatã';i.dispatchEvent(new Event('input',{bubbles:true}));return [...R().querySelectorAll('article .meta b')].map(b=>b.textContent)[0]",'Leviatã Territorial')
check('ficha completa',"R().querySelector('article .actions .btn.sec').click();const d=R().querySelector('dialog');return [d.open,/Fase 3/.test(d.textContent),/Pressão Abissal/.test(d.textContent),/Fraco a Elétrico/.test(d.textContent)]",[True,True,True,True])
check('copiar da ficha',"R().querySelector('dialog [data-cp]').click();return new Promise(r=>setTimeout(()=>{const L=JSON.parse(localStorage.getItem(orbKey('orb_creatures'))||'[]');r([L.length,L[0]&&L[0].nome,L[0]&&L[0].phases.length,L[0]&&L[0].id!=='pronto-leviata-territorial',L[0]&&L[0].regiao])},400))",[1,'Leviatã Territorial',3,True,'Atlantis'])
ev("R().querySelector('dialog').close();R().querySelector('[data-aba=meus]').click()");p.wait_for_timeout(600)
check('aparece em seus inimigos',"return [...R().querySelectorAll('article .meta b')].map(b=>b.textContent)",['Leviatã Territorial'])
check('botão publicar e editar',"return [...R().querySelectorAll('article .actions .btn')].map(b=>b.textContent)",['Ver ficha','Editar','Publicar'])
ev("[...R().querySelectorAll('article .actions .btn')].find(b=>b.textContent==='Editar').click()");p.wait_for_timeout(1200)
check('editar abre o editor da mesa',"const d=document.querySelector('dialog.orb.forge');return !!(d&&d.open&&d.querySelector('form'))",True)
# foto nítida: enviar uma imagem grande e salvar
ev("""const c=document.createElement('canvas');c.width=1600;c.height=1200;const g=c.getContext('2d');for(let i=0;i<60;i++){g.fillStyle='hsl('+i*6+' 70% 50%)';g.fillRect(i*26,0,26,1200)}
return new Promise(ok=>c.toBlob(b=>{const f=new File([b],'x.png',{type:'image/png'}),dt=new DataTransfer();dt.items.add(f);const inp=document.querySelector('#orbPhoto');inp.files=dt.files;inp.dispatchEvent(new Event('change'));setTimeout(ok,600)},'image/png'))""")
check('foto em alta resolução',"return new Promise(ok=>{const i=new Image();i.onload=()=>ok(Math.max(i.naturalWidth,i.naturalHeight));i.src=document.querySelector('#orbPreview').src})",900)
for _ in range(3):
    ev("const f=document.querySelector('dialog.orb.forge form');f&&f.requestSubmit()");p.wait_for_timeout(700)
check('salvou com foto e região',"const L=JSON.parse(localStorage.getItem(orbKey('orb_creatures'))||'[]');return [L.length,L[0].photo.length>20000,L[0].regiao,L[0].img]",[1,True,'Atlantis','/arte/nacoes/atlantis/17.webp'])
ev("const d=document.querySelector('dialog.orb.forge');d&&d.open&&d.close()");p.wait_for_timeout(800)
check('card usa a foto',"const a=R().querySelector('article .art img');return !!a&&a.src.startsWith('data:image/jpeg')",True)
check('sem conta pede login para publicar',"[...R().querySelectorAll('article .actions .btn')].find(b=>b.textContent==='Publicar').click();return R().querySelector('article .notice').textContent",'Entre na sua conta para publicar.')
check('comunidade sem servidor avisa',"R().querySelector('[data-aba=com]').click();return new Promise(r=>setTimeout(()=>r(R().querySelector('#count').textContent),800))",'A comunidade de inimigos ainda não está disponível neste servidor.')
# na mesa: o inimigo copiado entra em combate com as fases
go('/solo');p.wait_for_timeout(800)
ev("const b=document.createElement('button');b.dataset.orbOpen='1';document.body.appendChild(b);b.click();b.remove()");p.wait_for_timeout(800)
check('na lista da mesa',"return [...document.querySelectorAll('dialog.orb.forge article h3')].map(h=>h.textContent)",['Leviatã Territorial'])
ev("document.querySelector('dialog.orb.forge article [data-do=add]').click()");p.wait_for_timeout(600)
check('em combate com fases e foto',"const a=M.c.find(c=>c.nome==='Leviatã Territorial');return a?[a.hp.m,a.ca,!!a.foto]:'não entrou'",[LEV['phases'][0]['hp'],LEV['ca'],True])
print('erros JS',errs[:3]);errs and failed.append('js')
print('Bestiário 33:','OK' if not failed else failed)
