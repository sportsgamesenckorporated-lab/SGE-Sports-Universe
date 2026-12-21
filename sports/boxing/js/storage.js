/* IndexedDB large-save store, with the existing localStorage format as fallback. */
let durableInFlight=false,durableQueued=null;let durableDB=null,durableReady=typeof indexedDB==='undefined',durableWriteSerial=0;
function openDurableDB(){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('SGEBoxingUniverse',1);
  req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('saves'))req.result.createObjectStore('saves')};
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);req.onblocked=()=>reject(Error('Save database blocked'));
 });
}
function durableReadKey(db,key){return new Promise((resolve,reject)=>{const req=db.transaction('saves','readonly').objectStore('saves').get(key);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
function durableWrite(s){if(!durableDB)return;if(durableInFlight){durableQueued=s;return}durableInFlight=true;const serial=++durableWriteSerial;let settled=false;function finish(ok){if(settled)return;settled=true;durableInFlight=false;if(ok)storageOK=true;else{try{localStorage.setItem(STORE,JSON.stringify(state));storageOK=true}catch(_){storageOK=false;$('message').textContent='Save capacity exceeded. Export a JSON backup immediately.';universeMsg('Automatic storage failed. Export your backup immediately.')}}const next=durableQueued;durableQueued=null;if(next)durableWrite(next)}try{let tx=durableDB.transaction('saves','readwrite');tx.objectStore('saves').put(s,'current-v11');tx.oncomplete=()=>finish(true);tx.onerror=tx.onabort=()=>{if(durableInFlight)finish(false)}}catch(_){finish(false)}}
function persistState(){
 if(typeof HUB_MODE!=='undefined'&&HUB_MODE){try{HUB.save(HUB_ID,state);storageOK=true}catch(e){storageOK=false;$('message').textContent=e.message}return;}
 if(!durableReady)return;
 state.modifiedAt=Math.max(Date.now(),Number(state.modifiedAt||0)+1);
 // Existing browser storage format is kept as a recovery mirror for smaller saves.
 try{const large=!!durableDB&&(state.universes.reduce((n,u)=>n+(u.archive?.length||0),0)+(state.archive?.length||0)>80||(state.customBoxers||[]).some(f=>f.portrait)||Object.keys(state.portraits||{}).length>8);if(!large){const json=JSON.stringify(state);if(!durableDB||json.length<2000000)localStorage.setItem(STORE,json)}storageOK=true}catch(_){storageOK=!!durableDB;if(!storageOK)$('message').textContent='Local saves unavailable. Export a backup from Records.'}
 durableWrite(state);if(typeof maybeCheckpoint==='function')maybeCheckpoint();
}
async function initDurableStorage(){
 if(typeof HUB_MODE!=='undefined'&&HUB_MODE){durableReady=true;return;}
 if(durableReady){if(typeof enableCheckpoints==='function')enableCheckpoints();return;}
 $('saveBoot').classList.remove('hidden');
 try{
  const db=await openDurableDB(),saved=(await durableReadKey(db,'current-v11'))||(await durableReadKey(db,'current-v10'))||(await durableReadKey(db,'current-v9'))||(await durableReadKey(db,'current-v8'))||(await durableReadKey(db,'current-v7'))||(await durableReadKey(db,'current-v6'))||(await durableReadKey(db,'current-v5'))||(await durableReadKey(db,'current'));durableDB=db;
  if([4,5,6,7,8,9,10,11].includes(saved?.v)&&Number(saved.modifiedAt||0)>Number(state.modifiedAt||0)){state=upgrade(saved);broadcastPrev=null;opts();setupBroadcast();setupUniverse();setupPromoter();setupElite();setupLiving();setupCustom();if(typeof setupMobile==='function')setupMobile()}
 }catch(_){durableDB=null}
 finally{durableReady=true;$('saveBoot').classList.add('hidden');update();if(typeof enableCheckpoints==='function')enableCheckpoints();if(typeof show==='function')show('home')}
}

/* Best-effort final write when the page is backgrounded or closed. */
function flushDurableState(){if(!durableReady||!durableDB||!durableQueued)return;try{const tx=durableDB.transaction('saves','readwrite');tx.objectStore('saves').put(state,'current-v11');durableQueued=null}catch(_){}}
