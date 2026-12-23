const fs=require('fs'),vm=require('vm'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),ctx=vm.createContext({console,URL,crypto:require('node:crypto').webcrypto});ctx.window=ctx;
for(const m of html.matchAll(/<script src="([^"]+)"/g))if(!['js/store.js','js/app.js','js/pwa.js'].includes(m[1]))vm.runInContext(fs.readFileSync(path.join(__dirname,'..',m[1]),'utf8'),ctx);
vm.runInContext(`(()=>{
const C=SGECore,F=SGEFranchise,L=SGELife,D=SGEDevelopment,w=C.create('Development','2027-01-01',['baseball','hockey','football','basketball','soccer']),check=(x,m)=>{if(!x)throw Error(m)};
F.start(w);const old=JSON.stringify(w.modules);check(D.start(w)&&JSON.stringify(w.modules)===old,'opt in preserves existing cards');
for(const k of ['baseball','hockey','football','basketball','soccer']){
 const l=F.createLeague(w,{sport:k,name:k+' league',cap:10000}),a=F.available(w,k)[0],t=F.createTeam(w,{league:l.id,division:l.divisions[0].id,...(['baseball','hockey'].includes(k)?{name:k+' Captains',ratings:[5,5,5,5]}:{adopt:a.id})});
 const n=D.draftClass(w,t.id);check(n>=8&&F.pool(w,t.id).length===n,'draft class '+k);let rejected=false;try{D.draftClass(w,t.id)}catch{rejected=true}check(rejected,'duplicate draft class');
 let pool=F.pool(w,t.id),p=pool[0];p.skill=80;p.potential=96;const report=D.scout(w,t.id,p.id);check(report.low<=96&&report.high>=96,'scouting');const c=F.sign(w,t.id,p.id,100,2,true);
 const pre=D.profile(w,t.id).delta;check(pre>0,'strength metric');
 if(k!=='soccer'){D.configure(w,t.id,true);const s=w.modules[k];if(F.native.has(k)){check(s.roster.find(r=>r.id===t.teamId).r[0]>5,'native rating change');let opp=s.roster.find(r=>r.id!==t.teamId),g=SGEExtra.start(k,[s.roster.find(r=>r.id===t.teamId),opp],w.date);const before=JSON.stringify(g.people);D.configure(w,t.id,false);check(s.roster.find(r=>r.id===t.teamId).r[0]===5&&JSON.stringify(g.people)===before,'native game snapshots/restoration');D.configure(w,t.id,true)}
 else{check(s.rosterStrength[t.teamId]===pre,'source card modifier');const E=k==='football'?DTFEngine:SGEBBEngine,opp=F.available(w,k).find(x=>x.scope===t.scope);const g=k==='football'?E.game(t.teamId,opp.id,w.date,false,s.rosterStrength):E.game(t.teamId,opp.id,w.date,Math.random,s.rosterStrength);check(g.rosterStrength[0]===pre,'game snapshot');D.configure(w,t.id,false);check(g.rosterStrength[0]===pre&&!Object.hasOwn(s.rosterStrength,t.teamId),'snapshot persists after disable');D.configure(w,t.id,true);E.simulate(g);check(g.done,'dynamic game completes');s.exhibitions.push(g)}
 }
 const trained=D.train(w,t.id,p.id);check(trained.after>trained.before,'young prospect develops');rejected=false;try{D.train(w,t.id,p.id)}catch{rejected=true}check(rejected,'training duplicate');const snap=D.snapshot(w,t.id);check(snap.strength>60,'preseason archive');
 L.change(w,p.id,'injury',7);D.sync(w);check(D.profile(w,t.id).delta===0,'injured athlete excluded');L.change(w,p.id,'recover');D.sync(w);check(D.profile(w,t.id).delta>0,'recovery');F.release(w,c.id);D.sync(w);check(D.profile(w,t.id).delta===0,'release affects ratings');
 check(C.validateWorld(w),'valid world '+k);
}
const x=C.advance(w,'2027-02-01',false).world;check(C.validate(C.clone({schema:1,worlds:[x],active:x.id})),'roundtrip');check(x.news.editions['2027-01-01'].stories.some(s=>s.headline.includes('preseason')),'news archive');check(!C.validateWorld({...x,development:{...x.development,version:99}}),'invalid version');
console.log('PASS: opt-in, five sports scouting & development, training limits, four game engine adjustments, snapshots, injury/recovery, release, news and save roundtrip');
})()`,ctx);
