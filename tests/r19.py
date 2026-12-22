"""Na raiz do projeto, com Playwright e CHROME configurados."""
from pathlib import Path
exec(Path("tests/r18.py").read_text().split('test("iniciativa')[0])
ev("""window.u19=(text='Causa 120 de dano em um inimigo.',crit='')=>{
 start18();M.placar={};x.supDesc=text;x.supNome='Aurora';x.supCrit=crit;x.sup={v:3,m:3};M.livre=false;render()
};
window.req19=(extra={})=>({op:'ultimate19',turn:chaveVez(),version:JSON.stringify([x.supDesc,x.supCrit]),alvo:y.id,aliado:z.id,...extra});
window.cast19=(extra={})=>run19(x,req19(extra));
window.fall19=()=>{let f=pet18();f.hp.v=0;M.livre=false;render();return f};
window.summon19=()=>run19(x,{op:'reinvo19',turn:chaveVez()});
""")
test("reinvoca e passa a vez","const f=fall19();let old=f.id;let msg=summon19();return [msg,atual().id===old,x.fam18.hp.v,x.en.v,loss(),todos().length]",["",True,50,30,10,4])
test("sem duas ações","fall19();x.fam18.famRound=1;summon19();return [loss(),x.fam18.hp.v]",[0,50])
test("recusa ativo","pet18();return !!summon19()",True)
test("bloqueia fora da vez","fall19();M.vez=2;return [!!summon19(),x.fam18.hp.v]",[True,0])
test("turno já gasto","fall19();registrar(x,{cat:'principal'},{op:'hab',hab:{i:0}});return [!!summon19(),x.fam18.hp.v]",[True,0])
test("sem efeitos antigos","fall19();x.fam18.ef.push({nome:'Atordoamento',g:'d',dur:2});summon19();return x.fam18.ef.length",0)
test("pedido de reinvocação","fall19();UI.pedidos=[{op:'reinvo19',turn:chaveVez(),de:x.id,pid:'fam'}];aplicarAuto();return [x.fam18.hp.v,UI.pedidos.length]",[50,0])
test("importa custo e mostra sem barra","start18();return fichaDeV({ORIGEM:'Mercenário',HP:100,'Habilidade suprema - nome':'Sol','Habilidade suprema - Desc':'Causa 42 de dano','Habilidade suprema - Custo':'Rodada 4'}).then(f=>{let a=novoAliado(f);return [a.supCrit,common19(a),htmlAcoes(a).includes('Sol')]})",['Rodada 4',True,True])
test("alvo ausente","u19();return [!!cast19({alvo:null}),loss(),x.sup.v,ecoLer(x).n]",[True,0,3,0])
test("alvo aliado inválido","u19();return [!!cast19({alvo:z.id}),x.sup.v]",[True,3])
test("alvo retirado","u19();y.hp.v=0;return [!!cast19(),x.sup.v]",[True,3])
test("sem parte silenciosa","u19('Causa 50 de dano. Apaga o tempo.');return [!!cast19(),loss(),x.sup.v]",[True,0,3])
test("dado inválido","u19('Causa [99999d99] de dano');return [!!cast19(),loss(),x.sup.v]",[True,0,3])
test("botão e alvo","u19();document.querySelector('[data-act=sup][data-c='+x.id+']').click();$('#pick19alvo').value=y.id;document.querySelector('[data-use19]').click();return [loss(),x.sup.v,x.en.v,ecoLer(x).n]",[120,0,30,1])
test("área e alvos mistos","u19('Causa [20 + Força] de dano a todos os inimigos e cura 10 de HP de todos os aliados. Concede 15 de escudo a um aliado.');x.forc=6;x.hp.v=70;let y2=novoAliado({lado:'i',hp:{v:100,m:100}});M.c.push(y2);return [cast19(),loss(),y2.hp.v,x.hp.v,z.hp.v,z.esc,x.esc]",["",26,74,80,30,15,0])
test("dado e atributo","u19('Causa [2d6 + Poder] de dano.');x.poder=4;high18(()=>cast19());return loss()",16)
test("efeitos temporários","u19('Aplica Queimadura II por 3 rodadas em todos os inimigos. Aplica Aumento de dano II por 2 rodadas em você.');return [cast19(),y.ef[0].st,y.ef[0].dur,x.ef[0].dur]",["",2,3,2])
test("DoT","u19('Causa 7 de dano contínuo por 2 rodadas em um inimigo.');cast19();forcarDots(y,x.nome);return [loss(),y.ef[0].dur]",[7,2])
test("purificação, EN e SP","u19('Remove 1 debuff em um aliado. Recupera 5 de energia em você. Recupera 2 de sanidade em você.');x.en.v=10;x.sp.v=5;addEfeito(z,'Lentidão I','d',3,0);return [cast19(),x.en.v,x.sp.v,z.ef.length]",["",15,7,0])
test("critério de rodada","u19('Causa 10 de dano','Rodada 4');let err=cast19();M.rodada=4;return [!!err,cast19(),loss()]",[True,"",10])
test("critério de dano","u19('Causa 8 de dano','Causar 10 de dano');let e=cast19();hit();let v=cast19();return [!!e,v,loss(),!!gate19(x).msg]",[True,"",18,True])
test("aprovação narrativa local","u19('Causa 10 de dano','Causar 210 de dano enquanto estiver voando');return [!!cast19(),!!run19(x,req19({confirmed:true}),true),cast19({confirmed:true}),loss()]",[True,True,"",10])
test("carga insuficiente","u19();x.sup.v=1;return [!!cast19(),x.sup.v,loss()]",[True,1,0])
test("duplicata sem carga","u19();M.livre=true;x.sup={m:0,v:0};return [cast19(),!!cast19(),loss()]",["",True,120])
test("pedido antigo","u19();let p=req19();x.supDesc='Causa 22 de dano';return [!!run19(x,p,true),x.sup.v]",[True,3])
test("pedido jogador","u19();UI.pedidos=[req19({de:x.id,pid:'ult',dano:9999})];aplicarAuto();return [loss(),x.sup.v,UI.pedidos.length]",[120,0,0])
test("especial separado","return ['magoigneo','parasita','receptaculo','devoto'].every(id=>{start18(id);x.supNome='Teste';return !common19(x)})",True)
test("Familiar não bloqueia Suprema","u19();x.arma={tipo:'Familiar',d:5};render();return [cast19(),loss()]",["",120])
test("passiva dispara uma vez","u19();x.habs=[{nome:'Eco',tipo:'Passiva',desc:'Ao usar a suprema: causa 12 de dano em todos os inimigos.'}];cast19();return loss()",132)
print("falhas",fail,errors[:2])
b.close()
pw.stop()
sys.exit(bool(fail or errors))
