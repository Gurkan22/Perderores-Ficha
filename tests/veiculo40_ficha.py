"""Execute na raiz com Playwright e CHROME apontando para Chromium.
V40: foto da moto/armadura na etapa de imagens da ficha, guardada com o personagem e fora do PDF."""
from pathlib import Path
exec(Path("tests/smoke.py").read_text().split("go('/')")[0])
go('/')
p.wait_for_function("!!window.__veiculo40ficha",timeout=10000)
failed=[]
def check(name,s,exp):
    try: got=ev(s)
    except Exception as e: got='ERRO '+str(e).split('\n')[0]
    ok=got==exp;print('ok' if ok else 'FALHOU',name,'' if ok else [got,exp]);ok or failed.append(name)
check('Motoqueira ganha o quadro Foto da moto',"S.img={};S.v=S.v||{};S.v.ORIGEM='Motoqueira';return /Foto da moto/.test(blocoImagens())",True)
check('Armadura ganha o quadro Foto da armadura',"S.img={};S.v.ORIGEM='Armadura Tecnológica';return /Foto da armadura/.test(blocoImagens())",True)
check('outra origem não tem o quadro',"S.img={};S.v.ORIGEM='Mercenário';return /v40box/.test(blocoImagens())",False)
check('a foto do veículo não vai para o PDF',"S.v.ORIGEM='Motoqueira';S.img={veiculo:{url:'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==',tipo:'jpg',fit:'cover'},heroi:{url:'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==',b64:'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q=='.split(',')[1],tipo:'jpg',fit:'cover'}};return Object.keys(imagensPDF())",['Imagem1_af_image'])
check('ficha salva no navegador mantém a foto do veículo',"const big='x'.repeat(200000);localStorage.setItem('perdedores_p_t40',JSON.stringify({img:{heroi:{url:'data:image/jpeg;base64,'+big},veiculo:{url:'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==',mini:1}},v:{}}));const d=JSON.parse(localStorage.getItem('perdedores_p_t40'));localStorage.removeItem('perdedores_p_t40');return !!(d.img.veiculo&&d.img.veiculo.url==='data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==')",True)
check('cartão desenha a bolinha da moto',"const f=window.cartaoVeic40;let n=0;window.cartaoVeic40=async(m,r)=>{n+=r&&r.img&&r.img.veiculo?1:0;return f(m,r)};return cartaoDados({nome:'R',origem:'Motoqueira',nivel:1},{v:{},img:{veiculo:{url:'data:image/gif;base64,R0lGODlhAQABAAAAACw='}}}).then(()=>{window.cartaoVeic40=f;return n})",1)
check('cartão sem foto do veículo continua igual',"return cartaoDados({nome:'R',origem:'Mercenário',nivel:1},{v:{},img:{}}).then(r=>!!r.url)",True)
import os
if os.path.exists('/tmp/v3/w/moto.jpg'):
    ev("S.img={};S.v.ORIGEM='Motoqueira';S.origemArq='';const d=document.createElement('div');d.id='t40';d.innerHTML=blocoImagens();document.body.appendChild(d);return 1")
    p.set_input_files('#t40 input[data-img=veiculo]','/tmp/v3/w/moto.jpg')
    p.wait_for_function("!!(S.img&&S.img.veiculo)",timeout=5000)
    check('escolher a foto guarda pequena',"const i=new Image();return new Promise(r=>{i.onload=()=>r(Math.max(i.width,i.height));i.src=S.img.veiculo.url})",400)
print('Veículo 40 ficha:','OK' if not failed else failed)
b.close();pw.stop()
