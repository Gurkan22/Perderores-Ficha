/* V42 · catálogo de aprimorar, sem navegador: ideias equilibradas nas duas versões e ida e volta da frase de cada peça possível.
   Rode na raiz: node tests/aprimora42_leitura.js */
const fs=require('fs'),vm=require('vm'),path=require('path'),RAIZ=path.join(__dirname,'..','mods');
const W={};W.window=W;const ctx={window:W,console,document:{},setInterval(){},clearInterval(){}};
const FX=[];
W.V23={N:s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim(),registrar(o){(o.fx||[]).forEach(f=>FX.push(f));W._m=(W._m||[]).concat(o.marcas||[])},FX,GAT:[],CND:[]};
ctx.V23=W.V23;vm.createContext(ctx);
for(const f of ['origemcat41','aprimoraori42','aprimoracat42'])vm.runInContext(fs.readFileSync(path.join(RAIZ,f+'.js'),'utf8'),ctx);
const A=W.APR42,O=W.ORI41,N=W.V23.N;const FXK=Object.fromEntries(FX.map(f=>[f[0],f]));
const custoFx=f=>{const d=FXK[f.k];return typeof d[3]==='function'?d[3](f):d[3]*(d[4]>0&&f.v>d[4]?Math.ceil(f.v/d[4]):1)};
const ler=t=>{const n=N(t);for(const f of FX){const m=n.match(f[2]);if(m)return Object.assign({k:f[0]},m[1]?{v:+m[1]}:{},typeof f[6]==='function'?f[6](m):{})}return null};
let ruins=0,tot=0;
for(const id of Object.keys(A.X))for(const frag of [0,1]){
 O.fragK=()=>frag;
 for(const [nm,oq,hist,L0,LF] of A.X[id].id){const L=frag&&LF||L0;
  const p=A.pecasIdeia(id,L,frag);if(!p){if(!frag)console.log('!!',id,nm,'não cabe na completa');continue}
  tot++;
  const mel=Object.entries(p.mel).map(([k,v])=>({k,v}));
  const pod=p.apr.concat(mel).reduce((s,f)=>s+custoFx(f),0)+(p.carga?A.custo(p.carga):0);
  const ws=p.apr.map(A.peso).filter(x=>x!=null);const lim=Math.min(6,2+(ws.length?Math.min(...ws):0)+(p.carga?1:0));
  const nivel=pod<1?'vazia':pod<=lim-1?'fraca':pod<=lim?'equilibrada':pod<=lim+1?'forte':'acima';
  if(nivel!=='equilibrada'){ruins++;console.log(nivel.padEnd(8),(frag?'frag ':'comp ')+id,'|',nm,'| poder',pod,'limite',lim,'|',p.apr.map(f=>f.k.split('_').slice(0,1)+'_'+f.k.split('_').slice(2)+':'+[f.g,f.q,f.n,f.e,f.ev].filter(x=>x!=null).join('/')+'='+custoFx(f)+'w'+A.peso(f)).join(' + '))}
  p.apr.forEach(f=>{const t=A.frase(f),r=ler(t);if(!r||r.k!==f.k||['g','q','n','e','ev'].some(c=>(f[c]??null)!==(r[c]??null)))ruins++,console.log('LEITURA',id,nm,t,JSON.stringify(f),JSON.stringify(r))});
 }}
console.log('ideias',tot,'fora do equilíbrio',ruins,'fx',FX.length,'tam regex marcas',W._m.join('|').length);
// ida e volta de todas as peças possíveis
let n=0,err=0;
for(const id of Object.keys(A.X))for(const frag of [0,1]){O.fragK=()=>frag;
 for(const pt of Object.keys(A.X[id].pt)){if(!A.vale(id,pt,frag))continue;const p=A.ponto(id,pt),k='ot_'+id+'_'+pt,L=[];
  A.faz(id,pt).forEach(g=>A.alvos(id,pt,g).forEach(q=>{if(/buff/.test(g))A.nomes(id,pt,g).forEach(e=>{for(let v=1;v<=A.nvMax(e);v++)L.push({k,g,q,n:v,e})});else [1,7].forEach(v=>L.push({k,g,q,n:v}))}));
  (p.bon||[]).forEach(g=>[2,15].forEach(v=>L.push({k,g,n:v})));
  if(p.s)A.RECS.forEach(([i,rk])=>{const ga=A.ganhoDe(i,rk);if(i!==id&&!ga.c1)for(let v=1;v<=(ga.mx||1);v++)L.push({k,g:'r:'+i+'_'+rk,n:v})});
  if(p.dob)A.opsDob(id,pt,frag).forEach(([v])=>L.push({k:'od_'+id+'_'+pt,n:v}));
  [].concat(p.fo||[]).forEach(rk=>Object.keys(A.FEV).filter(ev=>!(p.semEv||[]).includes(ev)).forEach(ev=>L.push({k:'of_'+id+'_'+rk,ev,n:A.ganhoDe(id,rk).v})));
  L.forEach(f=>{n++;const t=A.frase(f),r=ler(t);if(!r||r.k!==f.k||['g','q','n','e','ev'].some(c=>(f[c]??null)!==(r[c]??null))){err++;err<15&&console.log('LEITURA',t,JSON.stringify(f),JSON.stringify(r))}
   if(/, (?:ganha|recupera|causa|cura|concede|aplica|remove|reduz|rouba|o |a |os |marca|detona|prolonga|puxa|converte|divide|contra)| e (?:ganha|recupera|causa|cura|concede|aplica|remove|reduz|rouba|o |a |os |marca|detona|prolonga|puxa|converte|divide|contra)/i.test(t)){err++;console.log('PARTE A FRASE',t)}
   if(f.k.startsWith('o')&&!(custoFx(f)>0)){err++;console.log('SEM PREÇO',JSON.stringify(f))}});
 }}
console.log('peças',n,'erros',err);
if(ruins||err)process.exit(1);
