/* Perdedores V22 · correções de regra que precisam rodar depois da mesa.
   R20/R20b · Mago Imperial: o turno pago (Subjugamento Imperial) pode ser repetido na mesma vez,
   o custo extra dobra a cada uso, não gasta a ação do turno e não gera Marcas de Subjugamento
   (decisão da mesa; o livro diz que toda habilidade gera marca). */
(function(){
  if(!window.orbMesa)return;
  try{
    if(typeof executarHab!=="function"||typeof classificar!=="function")return;
    let _IMPX=0;
    const ehImp=a=>{try{return !!a&&(priO(a,"magoimperial")||oF(a,"magoimperial"))}catch(x){return false}};
    executarHab=(f=>function(e){const v=_IMPX;_IMPX=e&&e.impExtra?1:0;try{return f.apply(this,arguments)}finally{_IMPX=v}})(executarHab);
    classificar=(f=>function(a,o){
      try{
        if(a&&o&&o.op==="hab"&&ehImp(a)){
          const box=!souMestre&&document.getElementById("hImpX");
          if(_IMPX||(o.hab&&o.hab.impExtra)||(box&&box.checked))
            return minhaVez(a)?{cat:"livre"}:{motivo:"O turno pago do Imperial é na sua vez."};
        }
      }catch(x){}
      return f.apply(this,arguments);
    })(classificar);
    if(typeof mudaCt==="function")mudaCt=(f=>function(a,k,d){try{if(_IMPX&&d>0&&k&&/^marcas de subjugamento/i.test(nt(k.n||"")))return}catch(x){}return f.apply(this,arguments)})(mudaCt);
    if(typeof marcarAcao==="function")marcarAcao=(f=>function(){if(_IMPX)return;return f.apply(this,arguments)})(marcarAcao);
    if(typeof contarAcao==="function")contarAcao=(f=>function(){if(_IMPX)return;return f.apply(this,arguments)})(contarAcao);
    if(typeof bloqueioJog==="function")bloqueioJog=(f=>function(){if(_IMPX&&ehImp(typeof meu==="function"&&meu()))return minhaVez(meu())?"":"O turno pago do Imperial é na sua vez.";return f.apply(this,arguments)})(bloqueioJog);
    window.__V22_IMP=1;
  }catch(x){console.warn("v22 imperial",x)}
})();
