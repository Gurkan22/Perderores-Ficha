"""Teste do cadastro e consumo de energia de inimigos comuns e chefes."""
from pathlib import Path
exec(Path("tests/smoke.py").read_text().split("go('/')")[0])
go('/solo')
p.click('.topo [data-orb-open]')
p.click('[data-do=new]')
p.fill('[name=nome]', 'Eco')
p.click('[data-page="1"]')
p.fill('[name=en]', '8')
p.click('[data-page="2"]')
p.click('[data-do=skill]')
p.fill('#skills [name=name]', 'Grito')
cost=p.locator('#skills [name=cost]')
assert cost.input_value()==''
for v in ['','-2','1.5','1000000']:
 cost.fill(v)
 p.click('dialog [type=submit]')
 assert 'custo' in p.inner_text('#orbMsg'),p.inner_text('#orbMsg')
cost.fill('0')
p.click('[data-do=skill]')
p.locator('#skills [name=name]').last.fill('Luz')
cost.last.fill('8')
p.locator('#skills summary').last.click()
p.locator('#skills [name=kind]').last.select_option('Dano')
p.locator('#skills [name=value]').last.fill('10')
p.click('dialog [type=submit]')
p.click('[data-do=edit]')
p.click('[data-page="2"]')
assert [cost.nth(i).input_value() for i in range(2)]==['0','8']
p.click('dialog [type=submit]')
p.click('[data-do=add]')
assert ev("""window.e12=M.c.at(-1);window.a12=novoAliado({nome:'A'});window.b12=novoAliado({nome:'B'});M.c=[e12,a12,b12];M.livre=true;M.rodada=1;M.vez=0;render();return e12.orbSkills.map(x=>x.cost)""")==[0,8]
assert ev("""orbBoss.selectAction(e12,'1');orbBoss.confirmAction(e12);return e12.en.v""")==8
assert ev("""document.querySelectorAll('#enemyTargets input').forEach(el=>el.checked=el.value!==e12.id);orbBoss.confirmAction(e12);orbBoss.confirmAction(e12);return [a12.hp.v,b12.hp.v,e12.en.v]""")==[40,40,0]
assert ev("""orbBoss.selectAction(e12,'1');return !UI.enemyPick""")
assert ev("""orbBoss.selectAction(e12,'0');orbBoss.confirmAction(e12);return [e12.en.v,M.log[0].t.includes('Grito')]""")==[0,True]
assert ev("""return [null,undefined,'',' ',false,-1,0.5].every(x=>!!orbBoss.energyError(e12,x))""")
assert ev("""e12.en.v=8;orbBoss.selectAction(e12,'1');document.querySelector('#enemyTargets input').checked=true;e12.en.v=2;orbBoss.confirmAction(e12);return [e12.en.v,a12.hp.v,b12.hp.v]""")==[2,40,40]
assert not errors,errors
print('Custos obrigatórios, edição, zero, múltiplos alvos e saldo OK')
b.close()
