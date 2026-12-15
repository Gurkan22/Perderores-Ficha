from pathlib import Path
exec(Path("tests/smoke.py").read_text().split("go('/')")[0])
p.add_init_script("window.__MESA__={mesa:'abc',mestre:'gm'}")
go('/solo')
p.set_viewport_size({'width':390,'height':820})
ev("""MODO='db';M.c=[];M.rodada=1;M.vez=0;M.livre=false;P={};meuId='uid';souMestre=false;
DB={doc:()=>({set:async o=>window.sent=clone(o)})};
window.x=novoAliado({id:'p_uid',dono:'uid',nome:'Índigo',ini:50,hp:{m:90,v:90},orig:[{id:'andarilho',nivel:5},{id:'desperto',nivel:4}],arma:{tipo:'Corpo a corpo',d:10},en:{v:30,m:30}});
P.uid=x;salvarMeuPJ(x);window.y=novoAliado({nome:'Alvo',lado:'i',ini:2,ca:10,hp:{m:500,v:500}});M.c=[y];window.d20=()=>({n:20,d:[20]});render();mAtaque(x,y.id,'basico')""")
p.wait_for_timeout(180)
assert ev("return UI.atk.fase===2 && !window.sent?.mesas?.abc?.ped?.length")
p.fill('#r11HP','5')
p.fill('#r11EN','7')
ev("render()")
assert p.input_value("#r11HP")=="5" and p.input_value("#r11EN")=="7"
assert "+17" in p.locator('[data-r11-total]').inner_text()
assert ev("const box=document.querySelector('.r11gasto');return box.scrollWidth<=box.clientWidth && document.body.scrollWidth<=window.innerWidth")
if os.getenv('PREVIEW'):p.screenshot(path='../Combate-R11.png')
p.click('[data-act=aConf]')
p.wait_for_function("()=>window.sent?.mesas?.abc?.ped?.length===1")
assert ev("return sent.mesas.abc.ped[0].d.atk.gasto")=={'hp':5,'en':7}
assert ev("""souMestre=true;meuId='gm';JOGS={uid:sent.mesas.abc};montarP();lerPedidos();aplicarAuto();lerPedidos();aplicarAuto();return [y.hp.v,P.uid.hp.v,P.uid.en.v]""")==[428,85,23]
assert not errors, errors
print("Escolha no celular, pedido, crítico e reenvio sem cobrança duplicada OK")
b.close()
