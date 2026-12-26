"""Execute na raiz com Playwright e CHROME apontando para Chromium.
V40: bônus de raça e de origem nos atributos quando a ficha chega à mesa só com os valores base."""
from pathlib import Path
exec(Path("tests/combate_r11.py").read_text().split("failed=[]")[0])
p.wait_for_function("!!window.__atributos40api",timeout=10000)
failed=[]
def check(name,got,exp):
    ok=got==exp;print('ok' if ok else 'FALHOU',name,'' if ok else [got,exp]);ok or failed.append(name)
def ficha(extra):
    return p.evaluate("""async(x)=>{const v=Object.assign({Texto16:'Teste',ORIGEM:'Desperto',NIVELORIGEMTEXTO:'5','RAÇAS':'Humano',Classe:'Duelista',_base_FORC:'3',_base_DEST:'2',_base_CONST:'1',_base_INT:'0',_base_CARIS:'1',_base_ESP:'1'},x);const f=await fichaDeV(v,null);return [f.forc,f.dest,f.bloq,f.int,f.espirito,f.poder]}""",extra)
check('Desperto soma +2 de Força',ficha({}),[5,2,1,0,1,1])
check('Kitsune soma Destreza e Espírito',ficha({'RAÇAS':'Kitsune','ORIGEM':'Detetive'}),[3,3,1,0,2,1])
check('Mago Bardo soma Espírito e Inteligência',ficha({'ORIGEM':'Mago Bardo'}),[3,2,1,1,2,1])
check('Bruxa soma +2 de Poder',ficha({'ORIGEM':'Bruxa'}),[3,2,1,0,1,3])
check('Humano: pontos de raça entram',ficha({'_hum_FORC':'2','ORIGEM':'Detetive'}),[5,2,1,0,1,1])
check('Homúnculo: Espírito zera e +4 Inteligência',ficha({'RAÇAS':'Homúnculo','ORIGEM':'Detetive'}),[3,2,1,4,0,1])
check('ficha já calculada não soma de novo',ficha({'FORC':'5','B_FORC':'2'}),[5,2,1,0,1,1])
check('origem secundária Mago Selvagem soma Inteligência',ficha({'ORIGEM':'Detetive','ORIGEM1':'Mago Selvagem'}),[3,2,1,2,1,1])
print('Atributos 40:','OK' if not failed else failed)
