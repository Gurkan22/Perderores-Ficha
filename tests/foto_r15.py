"""Execute na raiz com Playwright e CHROME apontando para Chromium.
R15i: a mesa puxa a foto dos personagens salvos (guia com conta)."""
from pathlib import Path
exec(Path("tests/r15c.py").read_text().split("\nfailed=[]")[0])
failed=[]
def check(name,s,expected):
    try: got=ev(s)
    except Exception as e: got='ERRO '+str(e).split('\n')[0]
    ok=(expected(got) if callable(expected) else got==expected)
    print(('ok  ' if ok else 'FALHOU ')+name+(f' -> {got!r} (esperado {expected!r})' if not ok else ''))
    ok or failed.append(name)
PX="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="
check('lê a foto de herói do JSON salvo',f"return fotoSalva({{dados:JSON.stringify({{img:{{heroi:{{url:'{PX}'}}}},v:{{}}}})}})==='{PX}'",True)
check('cai para a foto civil',"return fotoSalva({dados:JSON.stringify({img:{civil:{url:'https://x/y.png'}}})})","https://x/y.png")
check('sem foto não quebra',"return [fotoSalva({dados:'{quebrado'}),fotoSalva({}),fotoSalva(null)]",["","",""])
check('a lista de salvos mostra a miniatura',f"""SALVOS={{L:[{{uid:meuId||'u1',id:'f1',meta:{{nome:'Fulgor',origem:'Mutante',nivel:3}},vf:{{ORIGEM:'Mutante',Texto16:'Fulgor',_foto:'{PX}'}}}}]}};const h=htmlSalvos();return [/class="sv-foto"/.test(h),h.includes('{PX}')]""",[True,True])
check('o personagem entra na mesa com a foto',f"""return (async()=>{{const vf=Object.assign({{}},(await fichaDeV({{ORIGEM:'Mutante',Texto16:'Fulgor',HP:'100',ENERRGIA:'100',SP:'50'}},null))?{{}}:{{}},{{}});const r=await fichaDeV({{ORIGEM:'Mutante',Texto16:'Fulgor',HP:'100',ENERRGIA:'100',SP:'50',_foto:'{PX}'}},null);return r.foto==='{PX}'}})()""",True)
check('foto pedida explicitamente continua valendo',"return (async()=>{const r=await fichaDeV({ORIGEM:'Mutante',Texto16:'F',HP:'100',_foto:'a'},'b');return r.foto})()","b")
check('a busca na nuvem anexa a foto ao personagem',f"""const db0=DB;DB={{collection:()=>({{get:async()=>({{docs:[{{id:'f1',data:()=>({{dados:JSON.stringify({{img:{{heroi:{{url:'{PX}'}}}}}}),vf:{{ORIGEM:'Mutante',Texto16:'Fulgor'}},meta:{{nome:'Fulgor'}}}})}}]}})}})}};const hadCp=typeof __cp!=="undefined";hadCp||(window.__cp=o=>JSON.parse(JSON.stringify(o)));return (async()=>{{try{{const l=await fichasDe('u1');return l[0].vf._foto==='{PX}'}}finally{{DB=db0}}}})()""",True)
errs=ev("return (window.__errs||[]).length") if False else 0
print('\nfalhas:',len(failed));import sys;sys.exit(1 if failed else 0)
