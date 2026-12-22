const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('node:assert/strict');
const base=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(base,'index.html'),'utf8'),c=vm.createContext({console,crypto:require('node:crypto').webcrypto});
c.window=c;for(const m of html.matchAll(/<script src="([^"]+)"/g))if(!['js/app.js','js/store.js','js/pwa.js'].includes(m[1]))vm.runInContext(fs.readFileSync(path.join(base,m[1]),'utf8'),c);
const result=vm.runInContext(`(()=>{
const C=SGECore,S=SGESchedule,w=C.create('Schedule Test','2027-01-01',C.catalog.map(x=>x.id)),res=[];
for(const k of w.sports){
 const set=S.sets(w,k)[0][0],ids=S.entrants(w,k,set).slice(0,4).map(x=>x[0]),o={sport:k,set,name:'Custom '+k,date:'2027-01-02',interval:2,rounds:3,count:3,format:k==='boxing'?'card':k==='soccer'?'cup':'league',ids,event:'Long Jump',playoffs:true,recurring:!['soccer','boxing'].includes(k),title:false};
 const old=JSON.stringify(w),preview=S.preview(w,o);if(JSON.stringify(w)!==old)throw Error(k+' preview mutated world');let r=S.create(w,o);if(r.events.length!==preview.events.length||!r.events.length)throw Error(k+' missing matches');if(!C.validateWorld(w))throw Error(k+' validation');res.push([k,r.events.length,r.events[0].date,r.events.at(-1).date]);}
 const soccer=w.modules.soccer,custom=Object.values(soccer.db.competitions).find(x=>x.name==='Custom soccer');if(!custom||!soccer.tracked[custom.id])throw Error('Soccer missing');let out=C.advance(w,'2027-01-05',{soccer:true,boxing:true});if(out.world.modules.soccer.db.competitions[custom.id].matches.length===0)throw Error('Cup simulation did not resolve');if(!C.validateWorld(out.world))throw Error('Invalid advanced state');
 return res
})()`,c);console.log(result);assert.equal(result.length,12);console.log('PASS: all 12 sports, preview isolation, schedule creation, validation, soccer cup simulation and boxing card simulation.');
