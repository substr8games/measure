/* SUBSTR8 mode: preserve the Measure's existing router and HIVEMIND workspace. */
let tmSubstr8Open=false;
let tmSubstr8Revision=0;
function tmSubstr8Page(){return '<section class="substr8-content" aria-label="SUBSTR8 Games"><img class="loveletter" src="substr8/assets/promotional_poster.png" alt="Loveletter promotional artwork"><a class="substr8-return" href="#/front-page">← Back to The Measure</a></section>';}
async function tmSubstr8Mode(open){
  const revision=++tmSubstr8Revision;
  if(open===tmSubstr8Open)return;
  const shell=document.querySelector('.site-shell');
  const brand=document.getElementById('tm-substr8-brand');
  const old=open?measureBrand:brand;
  const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches&&typeof old.animate==='function';
  if(motion&&old.getClientRects().length){
    const outgoing=hiveBrandStage(old,false);
    try{await outgoing.finished;}catch{}finally{outgoing.cancel();}
  }
  if(revision!==tmSubstr8Revision)return;
  tmSubstr8Open=open;
  shell.classList.toggle('tm-substr8-open',open);
  brand.setAttribute('aria-hidden',String(!open));
  if(!tmHiveOpen){
    measureBrand.setAttribute('aria-hidden',String(open));
    hiveBrandLink.href=open?'#/substr8':'#/front-page';
    hiveBrandLink.setAttribute('aria-label',open?'SUBSTR8.Games — home':'The Measure — front page');
  }
  if(motion&&!tmHiveOpen){
    const incoming=hiveBrandStage(open?brand:measureBrand,true);
    try{await incoming.finished;}catch{}finally{incoming.cancel();}
  }
}
/* Capture only a HIVEMIND entry from SUBSTR8 so the normal router can
   restore the Measure masthead before launching the existing workspace. */
nav.addEventListener('click',event=>{
  if(tmSubstr8Open&&event.target.closest('[data-tm-hive-toggle]')&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey){
    event.preventDefault();event.stopImmediatePropagation();location.hash='#/hivemind';
  }
},true);
