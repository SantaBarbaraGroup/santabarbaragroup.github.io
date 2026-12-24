// The light and dark switch. The choice is kept for the next page and the next visit.
document.querySelector('#mode').onclick=()=>{const root=document.documentElement;
 root.dataset.mode=root.dataset.mode=='dark'?'light':'dark';
 try{localStorage.setItem('mode',root.dataset.mode)}catch{}
 dispatchEvent(new Event('modechange'))};
