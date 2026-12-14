(() => {
 'use strict';
 const all=q=>Array.from(document.querySelectorAll(q));
 const one=q=>document.querySelector(q);
 function updateArt(){
   const ed=window.SparkONSkin.get();
   all('[data-look]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.look===ed)));
   all('[data-art]').forEach(img=>{
     const src='/spark08/faces/'+img.dataset.art+'-'+ed+'.webp';
     if(img.getAttribute('src')===src)return;
     img.src=src;
     img.alt=img.alt.split(' · ')[0]+' · '+ed+' card';
   });
   all('.flip08').forEach(btn=>btn.setAttribute('aria-pressed','false'));
 }
 all('[data-look]').forEach(btn=>btn.addEventListener('click',()=>window.SparkONSkin.set(btn.dataset.look)));
 window.addEventListener('sparkon:skinchange',updateArt);
 window.addEventListener('pageshow',updateArt);
 updateArt();
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 all('[data-tilt]').forEach(node=>{
   const clear=()=>{node.classList.remove('tilting');for(const key of ['--rx','--ry','--x','--y'])node.style.removeProperty(key)};
   const tilt=e=>{
     if(motion.matches)return;
     const b=node.getBoundingClientRect(),x=Math.min(1,Math.max(0,(e.clientX-b.left)/b.width)),y=Math.min(1,Math.max(0,(e.clientY-b.top)/b.height));
     node.classList.add('tilting');
     node.style.setProperty('--rx', (0.5-y)*17+'deg');node.style.setProperty('--ry',(x-.5)*19+'deg');
     node.style.setProperty('--x',x*100+'%');node.style.setProperty('--y',y*100+'%');
   };
   node.addEventListener('pointermove',tilt);
   node.addEventListener('pointerdown',tilt);
   for(const ev of ['pointercancel','pointerleave','pointerup','blur'])node.addEventListener(ev,clear);
 });
 all('.flip08').forEach(btn=>{
   btn.addEventListener('click',()=>{
     const back=btn.getAttribute('aria-pressed')!=='true';
     btn.setAttribute('aria-pressed',String(back));
   });
 });
 const input=one('[data-search] input');
 if(input){
   const buttons=all('[data-filter]'), cards=all('[data-topics]'),msg=one('#found08');
   let filter;
   function apply(persist=true){
     let n=0;
     buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));
     const q=input.value.trim().toLowerCase().replaceAll('’',"'");
     for(const entry of cards){
       entry.hidden=!(filter==='all'||entry.dataset.topics.split(' ').includes(filter)) ||
         !(entry.dataset.find+' '+entry.dataset.topics).toLowerCase().replaceAll('’',"'").includes(q);
       if(!entry.hidden)n++;
     }
     msg.textContent=n+(n===1?' result':' results');
     one('.nada08').hidden=!!n;
     if(persist){
       const u=new URL(location.href);
       for(const [key,value] of [['q',input.value],['set',filter==='all'?'':filter]])value?u.searchParams.set(key,value):u.searchParams.delete(key);
       history.replaceState(history.state,'',u);
     }
   }
   function restore(){
     const params=new URLSearchParams(location.search),set=params.get('set');
     input.value=params.get('q')||'';
     filter=buttons.some(b=>b.dataset.filter===set)?set:'all';
     apply(false);
   }
   input.addEventListener('input',()=>apply());
   buttons.forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;apply()}));
   one('[data-reset]').addEventListener('click',()=>{filter='all';input.value='';apply();input.focus()});
   window.addEventListener('pageshow',restore);
   restore();
 }
 const cost=one('#cost08');
 if(cost){
   cost.addEventListener('submit',e=>e.preventDefault());
   cost.addEventListener('input',()=>{
     const a=one('#deck08').valueAsNumber,b=one('#boost08').valueAsNumber,post=a+b?30:0;
     one('#post08').textContent=cost.checkValidity()?post+' kr':'—';
     one('output').value=cost.checkValidity()?(79*a+25*b+post)+' kr':'Enter 0–20';
   });
 }
})();
