"""V40: o mestre publica todos os PJs em M.pj para os jogadores se verem."""
from pathlib import Path
exec(Path("tests/combate_r11.py").read_text().split("failed=[]")[0])
p.wait_for_function("!!window.__pjs40api",timeout=10000)
r=ev("return [typeof montarP,typeof CTX,typeof JOGS,typeof P]")
print('ok' if r[0]=='function' and r[2]=='object' else 'FALHOU','escopo',r)
# simula mesa online do mestre
r=ev("""const s=souMestre;souMestre=true;window.__ctxT=1;P.j1={id:'p_j1',nome:'Nico'};P.j2={id:'p_j2',nome:'Harrison'};M.pj={};
let ok;try{ok=(function(){try{return __pjs40api.sincronizar(1)}catch(e){return 'erro '+e}})()}finally{souMestre=s}
return [ok,Object.keys(M.pj||{}).sort().join(',')]""")
print('ok' if r==[True,'j1,j2'] else 'FALHOU','mestre publica os PJs',r)
r=ev("souMestre=true;const a=__pjs40api.sincronizar(1);souMestre=true;return a")
print('ok' if r is False else 'FALHOU','sem mudança não regrava',r)
r=ev("""souMestre=false;M.pj={j1:{c:{id:'p_j1',nome:'Nico'},t:5},j2:{c:{id:'p_j2',nome:'Harrison'},t:5},j3:{c:{id:'p_j3',nome:'Saiu'},t:5}};M.fora={j3:9};
JOGS={meu:{c:{id:'p_meu',nome:'Eu'},t:1}};for(const k of Object.keys(P))delete P[k];montarP();const r=Object.keys(P).sort().join(',');souMestre=true;return r""")
print('ok' if r=='j1,j2,meu' else 'FALHOU','jogador vê os outros PJs pela cópia do mestre (e não vê quem saiu)',r)
