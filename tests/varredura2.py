"""Execute na raiz com Playwright e CHROME apontando para Chromium.
Varredura R15e (2): classes, raças, tipos de arma e de habilidade, supremas e a tela do jogador."""
from pathlib import Path
exec(Path("tests/varredura.py").read_text().split("ruins={}")[0])
ev("""window.VARRE2=(o)=>{const out=[];const tenta=(nm,f)=>{try{f()}catch(e){out.push(nm+': '+e.message)}};
 setup();M.livre=false;const w=novoAliado({nome:'Quarto',lado:'i',hp:{m:300,v:300},ini:3});M.c.push(w);
 Object.assign(x,{forc:3,dest:3,bloq:3,int:3,espirito:3,poder:3,en:{v:80,m:80},sp:{v:30,m:30},classe:o.classe||'DUELISTA',raca:o.raca||'',supNome:'Último',supDesc:o.sup||'Causa 30 de dano.',sup:{v:5,m:5},orig:[{id:o.orig||'mercenario',nome:'x',nivel:8}]});
 x.arma={rank:o.rank||'C',aprim:o.apr||[],d:12,c:o.wc||0,s:0,regen:5,tipo:o.arma||'ARMA BRANCA',nome:'Arma',defeitos:[]};
 x.habs=(o.habs||[]).map((h,i)=>Object.assign({nome:'H'+i,custo:5,qa:1},h));
 tenta('iniciativa',()=>rolarIniciativa());
 for(let r=0;r<2;r++){for(const c of ordemAtual().slice()){if(fora(c))continue;tenta('inicio',()=>inicioDaVez(c));
  if(c===x){tenta('tela mestre',()=>{mAgir(x);render();UI.modal=null});
   tenta('tela jogador',()=>{souMestre=false;try{window.meuId=x.dono='p1';mAgir(x);render()}finally{souMestre=true;UI.modal=null}});
   tenta('básico',()=>hit({dano:'12',tipo:'Cortante'}));
   x.habs.forEach((h,i)=>tenta('hab '+h.tipo,()=>{const al=/Cura|Escudo|Buff|Purifica|Ressurrei/.test(h.tipo)?[{id:z.id,ok:true}]:/Invoca/.test(h.tipo)?[{id:x.id,ok:true}]:[{id:y.id,ok:true}];mHab(x,i);render();UI.modal=null;executarHab0({de:x.id,i,alvos:al,efs:[]})}));
   r===0&&tenta('suprema',()=>{mSuprema(x);render();tfLerSel(x);UI.modal=null;tipoSupC(x)==='dominio'?orb.activate(x):ativarSuprema(x,2)});
  }else if(c.lado==='i')tenta('inimigo',()=>executarAtaque0({de:c.id,alvo:x.id,acao:'basico',ok:true,dano:'9',tipo:'Fogo'}));
  tenta('fim',()=>fimDoTurno(c))}
  tenta('rodada',()=>{M.vez=ordemAtual().length-1;proximoTurno()})}
 tenta('render',()=>render());
 for(const c of M.c)for(const k of ['hp','en','sp']){const v=c[k]&&c[k].v;(v==null||Number.isFinite(v))||out.push(c.nome+'.'+k+'='+v)}
 const ruim=M.log.map(l=>l.t).filter(t=>/NaN|undefined|\\[object|Infinity/.test(t));ruim.length&&out.push('log: '+ruim.slice(0,3).join(' | '));
 return out}""")
HABS="[{tipo:'Dano',d:14},{tipo:'Cura',c:10},{tipo:'Escudo',s:10},{tipo:'Buff',u:2},{tipo:'Debuff',u:2},{tipo:'DOT',d:5,u:2},{tipo:'Ataque extra',d:8,u:1},{tipo:'Cura prolongada',c:5,u:2},{tipo:'Escudo prolongado',s:5,u:2},{tipo:'Invocação',d:6,s:20,u:1},{tipo:'Purificação',u:1},{tipo:'Ressurreição',c:10}]"
casos=[]
for c in ['DUELISTA','ESTRATEGISTA','DEFENSOR','CURANDEIRO','VANGUARDA']: casos.append(f"{{classe:'{c}',habs:{HABS}}}")
for r in ['ABISSAL','ALIEN','ANJO','ATLANTE','AUTOMATRON','BESTIAL','CRIATURA FANTÁSTICA','FADA','FAYNE','HOMEM CAMELO','HOMUNCULUS','HUMANO','KITSUNE','MEIO-CETRA','VAMPIRO']: casos.append(f"{{raca:'{r}',habs:{HABS}}}")
for t in ['ARMA DE FOGO','ARMA BRANCA','FEITIÇO','PROJETIL','CORPO A CORPO','CAJADO','ARMA DE ARREMESSO','PROJEÇÃO ASTRAL','FAMILIAR','DANÇA']: casos.append(f"{{arma:'{t}',wc:6}}")
for rk in ['S++','S','A','B','D','F']: casos.append(f"{{rank:'{rk}',apr:Object.keys(ARMA_APR).slice(0,6)}}")
casos.append("{rank:'B',apr:Object.keys(ARMA_APR).slice(6,12)}"); casos.append("{rank:'B',apr:Object.keys(ARMA_APR).slice(12,18)}"); casos.append("{rank:'B',apr:Object.keys(ARMA_APR).slice(18)}")
casos.append("{sup:'Transformação. Força 2: a. Resistência 1: b. Regeneração 2: c. Alcance Ampliado: d',orig:'mutante'}")
casos.append("{sup:'Expansão de Domínio: Campo de Ossos',orig:'magoselvagem'}")
ruins=[]
for cs in casos:
  errors.clear()
  r=ev(f"return VARRE2({cs})")
  if errors: r=r+['JS: '+e.split('\n')[0] for e in errors[:2]]
  if r: ruins.append((cs[:70],r))
for cs,r in ruins:
  print(cs); [print('   ',t) for t in r[:6]]
print('\ncasos:',len(casos),' com problema:',len(ruins))
b.close();pw.stop()
