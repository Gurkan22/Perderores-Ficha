"""Execute na raiz com Playwright e CHROME apontando para Chromium.
V40: moto da Motoqueira e Armadura Tecnológica no card."""
from pathlib import Path
exec(Path("tests/combate_r11.py").read_text().split("failed=[]")[0])
p.wait_for_function("!!window.__veiculo40",timeout=10000)
failed=[]
def check(name,s,exp):
    try: got=ev(s)
    except Exception as e: got='ERRO '+str(e).split('\n')[0]
    ok=got==exp;print('ok' if ok else 'FALHOU',name,'' if ok else [got,exp]);ok or failed.append(name)
mo="setup();x.orig=[{id:'motoqueira',nivel:10}];contadores(x);x.ac=x.ac||{};const k=contadores(x).find(c=>c.n==='Pilotando');k&&(x.ac[k.key]=1);"
check('moto: vida = HP − 10',mo+"x.hp.v=70;return __veiculo40api.estadoMoto(x).txt",'60/90')
check('moto aparece no card',mo+"render();return !!document.querySelector('#c_'+x.id+' .veic40.moto')",True)
check('moto cai em 10',mo+"x.hp.v=10;const s=__veiculo40api.estadoMoto(x);return [s.ok,/volta com cura/.test(s.txt)]",[False,True])
check('moto volta com cura',mo+"x.hp.v=10;aplicarCura(x,5,'hp');return __veiculo40api.estadoMoto(x).ok",True)
check('fragmentada: limite 20',"setup();x.orig=[{id:'humano',nivel:6},{id:'motoqueira',nivel:6}];contadores(x);x.ac=x.ac||{};const k=contadores(x).find(c=>c.n==='Pilotando');k&&(x.ac[k.key]=1);x.hp.v=50;return __veiculo40api.estadoMoto(x).txt",'30/80')
ar="setup();x.orig=[{id:'armaduratecnologica',nivel:10}];contadores(x);x.ac=x.ac||{};const k=contadores(x).find(c=>/^Dentro da armadura/.test(c.n));k&&(x.ac[k.key]=1);x.en={v:40,m:60};"
check('armadura: barra = energia',ar+"return __veiculo40api.estadoArm(x).txt",'40/60 (energia)')
check('armadura no card',ar+"render();return !!document.querySelector('#c_'+x.id+' .veic40.arm')",True)
check('fora da armadura',ar+"x.ac[k.key]=0;return /fora da armadura/.test(__veiculo40api.estadoArm(x).txt)",True)
check('armadura destruída',ar+"x.armQuebrada=true;return __veiculo40api.estadoArm(x).txt",'destruída')
check('outras origens sem bloco',"setup();x.orig=[{id:'mercenario',nivel:10}];render();return !!document.querySelector('#c_'+x.id+' .veic40')",False)
check('foto do personagem salvo aparece no card',mo+"x.veic40img='data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==';render();return !!document.querySelector('#c_'+x.id+' .veic40 img.v40img')",True)
check('card sem botão de foto (a foto vem da ficha)',mo+"render();return !!document.querySelector('#c_'+x.id+' [data-v40foto]')",False)
check('lê a foto do veículo da ficha salva',"return __veiculo40api.fotoVeic({dados:JSON.stringify({img:{veiculo:{url:'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q=='}}})})==='data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q=='",True)
check('personagem salvo entra na mesa com a foto do veículo',"return (async()=>{const r=await fichaDeV({ORIGEM:'Motoqueira',Texto16:'Rita',HP:'100',ENERRGIA:'60',SP:'40',_veic:'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q=='},null);return r.veic40img==='data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q=='})()",True)
check('a busca na nuvem anexa a foto do veículo',"const db0=DB;DB={collection:()=>({get:async()=>({docs:[{id:'f1',data:()=>({dados:JSON.stringify({img:{veiculo:{url:'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q=='}}}),vf:{ORIGEM:'Motoqueira',Texto16:'Rita'},meta:{nome:'Rita'}})}]})})};typeof __cp!=='undefined'||(window.__cp=o=>JSON.parse(JSON.stringify(o)));return (async()=>{try{const l=await fichasDe('u1');return l[0].vf._veic==='data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q=='}finally{DB=db0}})()",True)
print('Veículo 40:','OK' if not failed else failed)
