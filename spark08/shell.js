(() => {
  'use strict';
  const header=document.querySelector('.s8-top'), menu=header.querySelector('.menu08'), nav=header.querySelector('#s8-nav'), more=nav.querySelector('details');
  const toggle=open=>{
    nav.classList.toggle('is-open',open);
    menu.setAttribute('aria-expanded',String(open));
    menu.setAttribute('aria-label',open?'Close menu':'Open menu');
    menu.querySelector('path').setAttribute('d',open?'M5 5l14 14M19 5 5 19':'M2 8h20M2 16h20');
    if(!open)more.open=false;
  };
  menu.addEventListener('click',()=>toggle(!nav.classList.contains('is-open')));
  document.addEventListener('click',e=>{if(!header.contains(e.target)||e.target.closest('a'))toggle(false);else if(!more.contains(e.target))more.open=false});
  document.addEventListener('focusin',e=>{if(!header.contains(e.target))toggle(false)});
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape')return;
    if(more.open){more.open=false;more.querySelector('summary').focus()}
    else if(nav.classList.contains('is-open')){toggle(false);menu.focus()}
  });
  matchMedia('(max-width:865px)').addEventListener('change',()=>toggle(false));
  window.addEventListener('pageshow',()=>toggle(false));
})();
