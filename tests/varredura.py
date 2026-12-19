"""Execute na raiz com Playwright e CHROME apontando para Chromium.
Varredura R15e: cada origem (primária e fragmentada) passa por 3 rodadas de combate
com ataques, habilidades de todos os tipos, defesa, suprema e as telas de ação.
Procura erros de JavaScript, NaN/undefined nos recursos e no log."""
from pathlib import Path
exec(Path("tests/combate_r11.py").read_text().split("failed=[]")[0])
ids=ev("return Object.keys(PASSIVAS)")
print(len(ids),'origens')
ev("""window.VARRE=(id,frag)=>{const out=[];const ok=(c,t)=>{c||out.push(t)};
 setup();M.livre=false;const w=novoAliado({nome:'Quarto',lado:'i',hp:{m:300,v:300},ini:3});M.c.push(w);
 x.orig=frag?[{id:'humano',nome:'Humano',nivel:6},{id,nome:id,nivel:6}]:[{id,nome:id,nivel:10}];
 Object.assign(x,{forc:3,dest:3,bloq:3,int:3,espirito:3,poder:3,en:{v:80,m:80},sp:{v:30,m:30},classe:'Duelista',supNome:'Golpe Final',supDesc:'Causa 30 de dano.',sup:{v:5,m:5}});
 x.arma={rank:'C',aprim:[],d:12,c:0,s:0,regen:5,tipo:'Corpo a corpo',nome:'Lâmina'};
 x.habs=[{nome:'Raio',tipo:'Dano',d:15,custo:5,qa:2},{nome:'Bálsamo',tipo:'Cura',c:12,custo:5,qa:1},{nome:'Égide',tipo:'Escudo',s:10,custo:5,qa:1},{nome:'Grito',tipo:'Buff',u:2,custo:5,qa:1},{nome:'Praga',tipo:'Debuff',u:2,custo:5,qa:1},{nome:'Chama',tipo:'DOT',d:6,u:2,custo:5,qa:1}];
 try{contadores(x)}catch(e){out.push('contadores: '+e.message)}
 try{rolarIniciativa()}catch(e){out.push('iniciativa: '+e.message)}
 const tenta=(nm,f)=>{try{f()}catch(e){out.push(nm+': '+e.message)}};
 for(let r=0;r<3;r++){
  const ord=ordemAtual().slice();
  for(const c of ord){if(fora(c))continue;
   tenta('inicio '+c.nome,()=>inicioDaVez(c));
   tenta('tela '+c.nome,()=>{mAgir(c);render();UI.modal=null});
   if(c===x){
    tenta('básico',()=>hit({dano:'12',tipo:'Cortante'}));
    tenta('hab dano',()=>executarHab0({de:x.id,i:0,alvos:[{id:y.id,ok:true},{id:w.id,ok:true}],efs:[]}));
    tenta('hab cura',()=>executarHab0({de:x.id,i:1,alvos:[{id:z.id,ok:true}],efs:[]}));
    tenta('hab escudo',()=>executarHab0({de:x.id,i:2,alvos:[{id:x.id,ok:true}],efs:[]}));
    tenta('hab buff',()=>executarHab0({de:x.id,i:3,alvos:[{id:z.id,ok:true}],efs:[{nome:'Aumento de dano I',g:'b',dur:2,st:0}]}));
    tenta('hab debuff',()=>executarHab0({de:x.id,i:4,alvos:[{id:y.id,ok:true}],efs:[{nome:'Lentidão I',g:'d',dur:2,st:0}]}));
    tenta('hab dot',()=>executarHab0({de:x.id,i:5,alvos:[{id:y.id,ok:true}],efs:[{nome:'Queimadura',g:'d',dur:2,st:1}]}));
    tenta('cura básica',()=>executarCura0({de:x.id,acao:'basico',tipo:'hp',val:'8',alvos:[z.id]}));
    r===1&&tenta('suprema',()=>{mSuprema(x);render();UI.modal=null;ativarSuprema(x,2)});
    tenta('passiva (tela)',()=>{if((x.orig||[])[0]){mPassiva(x,x.orig[x.orig.length-1].id);render();UI.modal=null}});
   }else if(c.lado==='i'){
    tenta('inimigo ataca',()=>executarAtaque0({de:c.id,alvo:x.id,acao:'basico',ok:true,dano:'9',tipo:'Fogo'}));
    tenta('inimigo erra',()=>executarAtaque0({de:c.id,alvo:z.id,acao:'basico',ok:false,dano:''}));
   }
   tenta('fim '+c.nome,()=>fimDoTurno(c));
  }
  tenta('fim de rodada',()=>{M.vez=ordemAtual().length-1;proximoTurno()});
 }
 tenta('render final',()=>render());
 for(const c of [x,y,z,w])for(const k of ['hp','en','sp']){const v=c[k]&&c[k].v;ok(v==null||Number.isFinite(v),c.nome+'.'+k+'='+v)}
 for(const c of [x,y,z,w])ok(c.esc==null||Number.isFinite(c.esc),c.nome+'.esc='+c.esc);
 const ruim=M.log.map(l=>l.t).filter(t=>/NaN|undefined|\\[object|null de|Infinity/.test(t));ruim.length&&out.push('log: '+ruim.slice(0,3).join(' | '));
 const html=document.getElementById('app').innerHTML;/NaN|undefined|\\[object Object\\]/.test(html.replace(/data-[a-z]+="[^"]*"/g,''))&&out.push('tela com NaN/undefined: '+(html.match(/.{60}(NaN|undefined|\\[object Object\\]).{40}/)||[''])[0]);
 return out}""")
ruins={}
for frag in (False,True):
  for i in ids:
    errors.clear()
    r=ev(f"return VARRE({i!r},{str(frag).lower()})")
    if errors: r=r+['JS: '+e.split('\n')[0] for e in errors[:2]]
    if r: ruins[(i,frag)]=r
for (i,f),r in ruins.items():
  print(('FRAG ' if f else 'PRIM ')+i+':')
  for t in r[:6]: print('   ',t)
print('\norigens com problema:',len(ruins))
b.close();pw.stop()
