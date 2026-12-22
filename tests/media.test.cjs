const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),c=vm.createContext({console,URL,crypto:require('node:crypto').webcrypto});c.window=c;
for(const m of html.matchAll(/<script src="([^"]+)"/g))if(!['js/store.js','js/app.js','js/pwa.js'].includes(m[1]))vm.runInContext(fs.readFileSync(path.join(__dirname,'..',m[1]),'utf8'),c);
vm.runInContext(`(()=>{
 const M=SGEMedia,C=SGECore,E=SGEExtra,w=C.create('Media test','2027-01-01',E.kinds);let seed=123;const rng=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 for(const k of E.kinds){const s=w.modules[k],g=E.simulate(E.start(k,s.roster.slice(0,E.defs[k].group?4:2),w.date,{cut:160},rng),rng);E.finish(s,g)}
 SGENews.sync(w);let before=JSON.stringify(w),es=M.entries(w);if(es.length!==8||new Set(es.map(e=>e.sport)).size!==8)throw Error('Missing sports');for(const e of es){const p=M.broadcast(e);if(p.scenes.length<2||!p.scenes.at(-1).label.includes('FINAL'))throw Error('Broadcast missing final result')}
 if(M.roundup(w.date,es).scenes.length!==10)throw Error('roundup');if(JSON.stringify(w)!==before)throw Error('Broadcast changed universe');
 w.date='2027-01-02';SGENews.sync(w);w.modules.baseball.exhibitions=[];if(!M.entries(w).some(e=>e.sport==='baseball'&&e.date==='2027-01-01'))throw Error('Archived snapshot missing');
 if(M.library.length!==12||M.library.some(v=>!M.idOK(v.id)))throw Error('video coverage');
 if(M.youtube('https://youtu.be/j3ykZoQMJLI')!=='j3ykZoQMJLI'||M.youtube('https://youtube.com.evil.com/watch?v=j3ykZoQMJLI')!==null||M.youtube('javascript:alert(1)')!==null)throw Error('URL validation');
 const custom=C.create('Custom library','2027-01-01',['baseball']);M.addVideo(custom,'https://www.youtube.com/watch?v=abcdefghijk','Custom','boxing');if(!M.videos(C.clone(custom)).some(v=>v.id==='abcdefghijk')||!C.validateWorld(custom))throw Error('save roundtrip');
 const old=C.create('Old','2027-01-01',['baseball']);if(M.entries(old).length||M.videos(old).length!==12)throw Error('legacy save');
 console.log('PASS: 8 actual sport simulations, daily roundup, historical snapshot, read-only recaps, 12 video sources, valid links and legacy saves');
 })()`,c);
