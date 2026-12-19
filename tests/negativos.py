from pathlib import Path
exec(Path("tests/combate_r11.py").read_text().split("check('normal'")[0])
ev("""window.prep=(rank="F",aprim=["Afinidade Negativa"])=>{
setup(); x.arma={rank,aprim,d:10};y.ef=[{nome:"Ácido",g:"d",dano:"9",dur:2},{nome:"Gelo",g:"d",dano:"6",dur:3},{nome:"Dreno de energia I",g:"d",dur:2}];}""")
for rank,result in [('F',12),('E',12),('D',20),('C',20),('B',25),('S',25)]:
 check(rank,f'prep("{rank}");hit();return [loss(),y.ef.map(f=>f.dur)]',[result,[2,3,2]])
check('bonus','prep("F",["Potente","Afinidade Negativa"]);hit({crit:true});return loss()',47)
# Livro: Afinidade Negativa ativa "ao usar a arma" — errar ou ser esquivado ainda dispara os DoTs (metade no rank F).
check('erro','prep();hit({ok:false});return loss()',7)
check('esquiva','prep();y.ef.push({nome:"Esquiva",g:"b"});hit();return loss()',7)
check('habilidade','prep();spell({desc:"[Alinhamento Negativo]"});return loss()',25)
check('sem aprimoramento','prep();spell();return loss()',10)
check('sem dot','prep();y.ef=[];hit();return loss()',5)
check('importar','prep();x.habs=[{nome:"F",tipo:"Dano"}];orb.enrich(x,{_slots:[{nome:"F",fx:[{id:105}]}]});return [x.habs[0].alinhaDot,orb.r11Efeito(105).c]',[True,2])
check("alvos", """prep();z.lado="i";z.ef=[{nome:"Ácido",g:"d",dano:"3",dur:1}];spell({desc:"[Alinhamento Negativo]"},[{id:y.id,ok:true},{id:z.id,ok:true}]);return [loss(),z.hp.v,y.ef[0].dur,z.ef[0].dur]""",[25,7,2,1])
check("efeitos nativos", """prep();y.ef=["Sangramento","Queimadura","Envenenamento","Infecção"].map(nome=>({nome,g:"d",dur:2,st:2}));spell({desc:"[Alinhamento Negativo]"});return [loss()>=24,y.ef.every(f=>f.st===2&&f.dur===2)]""",[True,True])
print('erros',errors,failed)
go('/#guia/sistema')
assert ev("""return [EF[105].n,apr11("Afinidade Negativa").l.length,utl({tipo:"Dano",fx:[{id:105,q:1}]})]""")==['Alinhamento Negativo',3,2]
ev("abrirManual('sistema')")
p.wait_for_selector('.manual')
p.locator('button[data-mcap]').filter(has_text='Buffs, debuffs e aprimoramentos').first.click()
assert p.locator('.m-body').get_by_text('Alinhamento Negativo').count()==1
p.wait_for_function("document.querySelector('img[src*=efeitos-r14]')?.naturalWidth>0")
p.screenshot(path='/tmp/efeitos.jpg')
assert not failed and not errors
b.close()
pw.stop()
