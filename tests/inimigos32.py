"""Execute na raiz com Playwright e CHROME apontando para Chromium.
Publicar inimigos e copiar inimigos da comunidade (Supabase simulado)."""
from pathlib import Path
exec(Path("tests/smoke.py").read_text().split("go('/')")[0])
p.on('dialog',lambda d:d.accept())
go('/solo');p.wait_for_timeout(600)
p.wait_for_function("!!window.__inimigos32&&!!window.PerdedoresSupabase",timeout=15000)
ev("""
window.__db={creatures:[],public_creatures:[]};window.__logado=true;
const Q=(tab)=>{let f=[],op='select',payload=null,single=false,conf='';const q={
 select(){return q},eq(k,v){f.push([k,v]);return q},order(){return q},limit(){return q},single(){single=true;return q},
 upsert(r,o){op='upsert';payload=r;conf=(o&&o.onConflict)||'';return q},delete(){op='delete';return q},
 then(ok,bad){try{let res;const T=__db[tab];
  if(op==='upsert'){const keys=conf?conf.split(','):['id'];const i=T.findIndex(x=>keys.every(k=>x[k]===payload[k]));const row=Object.assign({id:i>=0?T[i].id:(payload.id||'r'+(T.length+1))},payload);i>=0?T[i]=row:T.push(row);res={error:null}}
  else if(op==='delete'){__db[tab]=T.filter(x=>!f.every(([k,v])=>x[k]===v));res={error:null}}
  else{let d=T.filter(x=>f.every(([k,v])=>x[k]===v));res={data:single?d[0]:d,error:null}}
  ok(res)}catch(e){bad?bad(e):0}}};return q};
Object.defineProperty(PerdedoresSupabase,'client',{get(){return {from:Q}},configurable:true});
Object.defineProperty(PerdedoresSupabase,'user',{get(){return __logado?{id:'abc',user_metadata:{nickname:'Igor'}}:null},configurable:true});
PerdedoresSupabase.ready=Promise.resolve();
const ogro={id:'11111111-1111-4111-8111-111111111111',nome:'Ogro da Ponte',cat:'Bestial',level:'Médio',hp:120,ca:13,cd:12,en:20,sp:0,esc:0,iniMod:1,bloq:0,regen:0,basic:'2d6+4',fraq:'',res:'',imm:'',sub:'Guarda a ponte',passive:'',notes:'segredo do mestre',skills:[{name:'Pancada',cost:5,kind:'Dano',value:'3d6',desc:'',elem:''}],phases:[{hp:120,turns:1,actions:1}],boss:false,photo:''};
__db.creatures.push({id:ogro.id,owner_id:'abc',data:ogro});
window.ABRIR=()=>{const b=document.createElement('button');b.dataset.orbOpen='1';document.body.appendChild(b);b.click();b.remove()};
ABRIR();""")
p.wait_for_timeout(900)
failed=[]
def check(name,s,exp):
    try: got=ev(s)
    except Exception as e: got='ERRO '+str(e).split('\n')[0]
    ok=got==exp;print('ok' if ok else 'FALHOU',name,'' if ok else [got,exp]);ok or failed.append(name)
check('abas e botão publicar',"const b=document.querySelector('dialog.orb.forge');return [b.querySelectorAll('[data-u32aba]').length,(b.querySelector('[data-u32pub]')||{}).textContent]",[2,'Publicar'])
p.click('[data-u32pub]');p.wait_for_timeout(500)
check('publicado sem anotações privadas',"const r=__db.public_creatures[0]||{};return [__db.public_creatures.length,r.owner_name,r.name,r.data&&r.data.notes,r.data&&r.data.hp,r.summary&&r.summary.habs.join(','),document.querySelector('[data-u32pub]').textContent]",[1,'Igor','Ogro da Ponte','',120,'Pancada','✓ Publicado'])
ev("const c=__db.creatures[0];c.data=Object.assign({},c.data,{hp:150,notes:'outro segredo'});ABRIR()");p.wait_for_timeout(900)
check('editar atualiza a versão publicada',"const r=__db.public_creatures[0];return [r.data.hp,r.data.notes,r.summary.hp]",[150,'',150])
ev("__db.public_creatures.push({id:'p2',owner_id:'zzz',creature_id:'c9',owner_name:'Brenga',name:'Lich Antigo',summary:{cat:'Morto-vivo',level:'Chefe',hp:400,ca:17,fases:2,habs:['Toque gélido'],boss:true,turns:1,actions:2},data:{id:'c9',nome:'Lich Antigo',cat:'Morto-vivo',level:'Chefe',hp:400,ca:17,cd:16,en:50,sp:0,esc:0,iniMod:3,bloq:0,regen:0,basic:'3d8',fraq:'Sagrado',res:'',imm:'',sub:'',passive:'',notes:'',skills:[{name:'Toque gélido',cost:10,kind:'Dano',value:'4d8',desc:'',elem:'Gelo'}],phases:[{hp:400,turns:1,actions:2},{hp:200,turns:1,actions:2}],boss:true,photo:''},updated_at:new Date().toISOString()})")
p.click('[data-u32aba=com]');p.wait_for_timeout(600)
check('aba da comunidade',"const L=document.querySelector('#orbList');return [L.querySelectorAll('article').length,/Publicado por você/.test(L.textContent),/por Brenga/.test(L.textContent),!!L.querySelector('[data-u32copy]')]",[2,True,True,True])
ev("const s=document.querySelector('#orbSearch');s.value='lich';s.dispatchEvent(new Event('input',{bubbles:true}))");p.wait_for_timeout(300)
check('busca na comunidade',"return document.querySelectorAll('#orbList article').length",1)
p.click('[data-u32copy]');p.wait_for_timeout(1000)
check('copiar traz para meus inimigos',"const mine=__db.creatures.filter(c=>c.owner_id==='abc');const l=mine.find(c=>c.data.nome==='Lich Antigo');return [mine.length,!!l,l&&l.id!=='c9',l&&l.data.phases.length,[...document.querySelectorAll('#orbList article h3')].some(h=>/Lich Antigo/.test(h.textContent))]",[2,True,True,2,True])
check('copiado pode ir para o combate',"const a=[...document.querySelectorAll('#orbList article')].find(x=>/Lich Antigo/.test(x.textContent));return !!(a&&a.querySelector('[data-do=add]'))",True)
ev("const b=[...document.querySelectorAll('[data-u32pub]')].find(x=>x.textContent==='✓ Publicado');b.click()");p.wait_for_timeout(500)
check('tirar da comunidade',"return __db.public_creatures.filter(r=>r.owner_id==='abc').length",0)
ev("__logado=false;ABRIR()");p.wait_for_timeout(900)
ev("const b=document.querySelector('[data-u32pub]');b&&b.click()");p.wait_for_timeout(300)
check('sem conta pede para entrar',"return document.querySelector('#orbMsg').textContent","Entre na sua conta para publicar inimigos.")
print('Inimigos 32:','OK' if not failed else failed)
