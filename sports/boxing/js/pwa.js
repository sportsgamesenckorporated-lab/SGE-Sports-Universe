/* PWA installation and release updates are user-controlled. */
(function(){
 const status=document.getElementById('installStatus'),update=document.getElementById('pwaUpdate');if(!status||!update)return;
 const installed=window.matchMedia?.('(display-mode: standalone)').matches||navigator.standalone===true;
 const supported='serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1');
 if(!supported){status.textContent='Open the HTTPS GitHub Pages edition to install and cache offline.';return}
 status.textContent=installed?'Running as an installed app. Checking offline cache…':'Open in Safari and use Share → Add to Home Screen. Checking offline cache…';
 let reload=false,waiting=null;
 function prompt(reg){if(!reg.waiting)return;waiting=reg.waiting;update.classList.remove('hidden');status.textContent='An app update is ready. Save your progress before applying it.';}
 update.onclick=()=>{if(!waiting)return;if(!confirm('Reload SGE Boxing to apply the update? Your local saves will be kept.'))return;try{save()}catch(_){}reload=true;waiting.postMessage({type:'SKIP_WAITING'})};
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(reload)location.reload()});
 window.addEventListener('load',async()=>{try{const reg=await navigator.serviceWorker.register('./service-worker.js');prompt(reg);if(reg.active&&!reg.waiting)status.textContent=(installed?'Installed app':'Web app')+' • offline cache active';reg.addEventListener('updatefound',()=>{const worker=reg.installing;worker?.addEventListener('statechange',()=>{if(worker.state==='installed'){if(navigator.serviceWorker.controller)prompt(reg);else status.textContent='Offline cache ready. You can add the app to your Home Screen.'}})});await reg.update().catch(()=>{})}catch(_){status.textContent='Offline setup failed. You can still play online.'}});
})();
