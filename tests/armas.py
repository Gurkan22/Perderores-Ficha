"""Aprimoramentos de arma na mesa: cada um na situação em que dispara.
Rode na raiz com CHROME apontando para um Chromium local."""
from pathlib import Path
exec(Path("tests/r15c.py").read_text().split("\nfailed=[]")[0])
falhas=[]
def ok(nome,cod,esp):
    r=ev(cod);b=r==esp;print(('ok  ' if b else 'FALHOU ')+nome+('' if b else f'  obtido={r!r} esperado={esp!r}'))
    b or falhas.append(nome)
ev("""window.SEED=()=>{let s=777;Math.random=()=>((s=(s*16807)%2147483647)/2147483647)};
window.AR=(aprs,extra)=>{SEED();setup();M.livre=false;x.arma=Object.assign({rank:'F',aprim:aprs,defeitos:[],d:10,c:8,s:0,tipo:'Espada',nome:'Lâmina'},extra||{});y.hp.v=y.hp.m=300;z.hp.v=40;z.hp.m=90;z.en.v=0;rolarIniciativa();M.log=[]};
window.ATK=o=>executarAtaque0(Object.assign({de:x.id,alvo:y.id,acao:'basico',arma:true,ok:true,dano:String(x.arma.d)},o||{}));""")
ok('Recarga: disparo carregado dobra',"AR(['Recarga']);ATK();return 300-y.hp.v",20)
ok('Sobrecarga: triplica no lugar de dobrar',"AR(['Recarga','Sobrecarga']);ATK();return 300-y.hp.v",30)
ok('Golpe de Abertura: primeiro ataque dobra, segundo normal',"AR(['Golpe de Abertura']);ATK();const a=300-y.hp.v;ATK();return [a,300-y.hp.v-a]",[20,10])
ok('Trajetória Curva: +5 de acerto',"AR(['Trajetória Curva']);return bonusAcertoArma(x,y).b",5)
ok('Frágil: margem de crítico +1',"AR(['Frágil']);const a=margemArma(x);AR([]);return a-margemArma(x)",-1)
ok('Guarda Ampla: +5 de defesa',"AR(['Guarda Ampla']);const a=modAtaque(x);AR([]);return a-modAtaque(x)",5)
ok('Errática: segundo inimigo leva metade',"AR(['Errática']);w=novoAliado({nome:'Q',lado:'i',hp:{m:100,v:100}});M.c.push(w);ATK();return [300-y.hp.v,100-w.hp.v]",[10,5])
ok('Ímpeto: 5 acertos dão 1 de Momento',"AR(['Ímpeto']);x.mom={v:0,m:3};for(let i=0;i<5;i++)ATK();return x.mom.v",1)
ok('Sinergia: desconto na próxima habilidade',"AR(['Sinergia']);ATK();return x.sinergia&&x.sinergia.v",10)
ok('Fluxo Compartilhado: metade da regeneração vai aos aliados',"AR(['Fluxo Compartilhado'],{regen:6});x.regen=6;x.en.v=0;ATK();return [x.en.v,z.en.v]",[3,3])
ok('Irradiação: cura todos com metade',"AR(['Irradiação']);executarCura0({de:x.id,alvos:[x.id,z.id],tipo:'hp',val:'8',acao:'basico',arma:true});return z.hp.v",44)
ok('Purificante: remove debuff e cura metade',"AR(['Purificante']);z.ef.push({id:'d1',nome:'Lentidão I',g:'d',dur:2,st:0,conta:'r'});executarCura0({de:x.id,alvos:[z.id],tipo:'hp',val:'8',acao:'basico',arma:true});return [z.ef.length,z.hp.v]",[0,44])
ok('Coreografia: aliado que age na rodada recebe +3',"AR(['Coreografia']);executarCura0({de:x.id,alvos:[z.id],tipo:'hp',val:'8',acao:'basico',arma:true});z.hp.v=40;const o=ordemAtual();M.vez=(o.indexOf(z)-1+o.length)%o.length;proximoTurno();return z.hp.v",43)
ok('Adaptável: ação livre de troca',"AR(['Adaptável']);return itensFolha(x).some(i=>/Adaptável: trocar/.test(i.nome))",True)
ok('Inerte: arma ignora buff de dano',"AR(['Inerte']);addEfeito(x,'Aumento de dano I','b',2,0);window._ATQARMA=x;let r;try{r=danoEf(x).b}finally{window._ATQARMA=null}return r",0)
ok('Elo Espiritual: familiar recebe o buff do dono',"AR(['Elo Espiritual']);x.invs=[];invocar(x,'Familiar',20,{});addEfeito(x,'Aumento de defesa I','b',2,0);return (x.invs[0].ef||[]).map(e=>e.nome)",['Aumento de defesa I'])
ok('nenhum aprimoramento quebra o ataque',"const L=Object.keys(ARMA_APR);const e=[];L.forEach(k=>{try{AR([k]);ATK();executarCura0({de:x.id,alvos:[z.id],tipo:'hp',val:'8',acao:'basico',arma:true});executarAtaque0({de:y.id,alvo:x.id,acao:'basico',ok:true,dano:'12'});fimRodada()}catch(t){e.push(k+': '+t.message)}});return [L.length,e]",[65,[]])
print('falhas:',len(falhas))
import sys;sys.exit(1 if falhas else 0)
