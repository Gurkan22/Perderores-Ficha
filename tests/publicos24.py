"""Execute na raiz com Playwright e CHROME apontando para Chromium (pdf-lib local em PDFLIB_LOCAL).
Publicar personagem para todos e usar uma ficha da comunidade (Supabase simulado)."""
from pathlib import Path
import os
src=Path("tests/smoke.py").read_text().split("go('/')")[0]
LIB=os.getenv('PDFLIB_LOCAL','node_modules/pdf-lib/dist/pdf-lib.min.js')
src=src.replace(" if not url.startswith(base+'/'):return r.abort()"," if 'pdf-lib' in url: return r.fulfill(path=LIB,content_type='application/javascript')\n if not url.startswith(base+'/'):return r.abort()")
exec(src)
p.on('dialog',lambda d:d.accept())
go('/');p.wait_for_timeout(800)
p.wait_for_function("!!window.__publicos24&&!!window.PerdedoresSupabase",timeout=15000)
ev("""
window.__rows=[];
const Q=(t)=>{let f=[],op='select',payload=null,single=false;const q={
 select(){return q},eq(k,v){f.push([k,v]);return q},order(){return q},limit(){return q},single(){single=true;return q},
 upsert(r){op='upsert';payload=r;return q},delete(){op='delete';return q},
 then(ok,bad){try{let res;
  if(op==='upsert'){const i=__rows.findIndex(x=>x.owner_id===payload.owner_id&&x.char_id===payload.char_id);const row=Object.assign({id:i>=0?__rows[i].id:'u'+(__rows.length+1)},payload);i>=0?__rows[i]=row:__rows.push(row);res={error:null}}
  else if(op==='delete'){__rows=__rows.filter(x=>!f.every(([k,v])=>x[k]===v));res={error:null}}
  else{let d=__rows.filter(x=>f.every(([k,v])=>x[k]===v));res={data:single?d[0]:d,error:null}}
  ok(res)}catch(e){bad?bad(e):0}}};return q};
Object.defineProperty(PerdedoresSupabase,'client',{get(){return {from:Q}},configurable:true});
Object.defineProperty(PerdedoresSupabase,'user',{get(){return {id:'abc',user_metadata:{nickname:'Igor'}}},configurable:true});
PerdedoresSupabase.saveCharacter=()=>Promise.resolve();__ligarSalvarPub();
const id='pteste1',d={v:{Texto16:'Lince',Classe:'DUELISTA'},slots:[{i:1,nome:'Garra',tipo:'Dano'}],img:{}};
localStorage.setItem(orbKey('perdedores_p_'+id),JSON.stringify(d));
localStorage.setItem(orbKey('perdedores_personagens_v1'),JSON.stringify([{id,nome:'Lince',origem:'Mutante',nivel:2,classe:'DUELISTA',t:Date.now()}]));
render();""")
p.wait_for_timeout(500)
failed=[]
def check(name,s,exp):
    try: got=ev(s)
    except Exception as e: got='ERRO '+str(e).split('\n')[0]
    ok=got==exp;print('ok' if ok else 'FALHOU',name,'' if ok else [got,exp]);ok or failed.append(name)
ev("const b=document.querySelector('[data-u22pg=\"pers\"]');b&&b.click()");p.wait_for_timeout(800)
check('botão publicar no card',"const b=document.querySelector('[data-u24pub]');return b?b.textContent:'sem botão'",'Publicar')
p.click('[data-u24pub]');p.wait_for_timeout(800)
check('publicado com resumo',"return [__rows.length,__rows[0]&&__rows[0].owner_name,__rows[0]&&__rows[0].summary.habs.join(','),document.querySelector('[data-u24pub]').textContent]",[1,'Igor','Garra','✓ Publicado'])
check('saves atualizam a publicada',"localStorage.setItem(orbKey('perdedores_p_pteste1'),JSON.stringify({v:{Texto16:'Lince'},slots:[{i:1,nome:'Garra Nova',tipo:'Dano'}],img:{}}));PerdedoresSupabase.saveCharacter('pteste1',{},{});return new Promise(r=>setTimeout(()=>r(__rows[0].summary.habs.join(',')),400))",'Garra Nova')
ev("const b=document.querySelector('[data-u22pg=\"\"]');b&&b.click()");p.wait_for_timeout(500)
ev("import('/prontas/galeria.js').then(m=>m.abrir(()=>{}))");p.wait_for_timeout(1500)
check('galeria abre com as prontas novas',"return document.querySelectorAll('#fpDialog .fpGrid article').length",74)
ev("document.querySelector('[data-fptab=\"com\"]').click()");p.wait_for_timeout(800)
check('aba da comunidade',"return [document.querySelectorAll('#fpDialog .fpGrid article').length,document.querySelector('#fpDialog .fpNome').textContent]",[1,'Lince'])
ev("document.querySelector('#fpDialog .fpBtns button').click()");p.wait_for_timeout(4000)
check('usar faz cópia e abre',"return [JSON.parse(localStorage.getItem(orbKey('perdedores_personagens_v1'))).length,!!S.F,val('Texto16')]",[2,True,'Lince'])
check('tirar da comunidade',"return __despublicarPersonagem('pteste1').then(()=>__rows.length)",0)
print('Publicos 24:','OK' if not failed else failed)
