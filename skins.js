// Preview artwork only. The page theme and account's owned cards stay independent.
(() => {
  'use strict';
  const key='sparkonScreenSkin', normal=v=>v==='basic'?'original':['original','premium','hero'].includes(v)?v:'premium';
  let current='premium';
  try{current=normal(localStorage.getItem(key)||sessionStorage.getItem(key))}catch{}
  function set(value,persist=true){
    current=normal(value);
    try{sessionStorage.setItem(key,current==='original'?'basic':current);if(persist)localStorage.setItem(key,current)}catch{}
    document.documentElement.dataset.theme='premium';
    document.documentElement.dataset.preview=current;
    window.dispatchEvent(new CustomEvent('sparkon:skinchange',{detail:{skin:current}}));
  }
  window.SparkONSkin=Object.freeze({get:()=>current,set});
  set(current,false);
  window.addEventListener('storage',e=>{if(e.key===key)set(e.newValue,false)});
})();
