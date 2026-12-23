const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),ctx=vm.createContext({console,URL,crypto:require('node:crypto').webcrypto});ctx.window=ctx;
for(const m of html.matchAll(/<script src="([^"]+)"/g))if(!['js/store.js','js/app.js','js/pwa.js'].includes(m[1]))vm.runInContext(fs.readFileSync(path.join(__dirname,'..',m[1]),'utf8'),ctx);
vm.runInContext(`(()=>{
 const C=SGECore,w=C.create('Private name','2027-01-01',['baseball','football','basketball','soccer','boxing','hockey']),S=SGESchedule,F=SGEFranchise,L=SGELife,E=SGEExtra;
 F.start(w);const l=F.createLeague(w,{sport:'baseball',name:'PRIVATE CONTRACT LEAGUE',cap:1000});const t=F.createTeam(w,{league:l.id,name:'Public Team',division:l.divisions[0].id,ratings:[5,5,5,5],owner:'PRIVATE OWNER'});L.generate(w,'baseball');F.sign(w,t.id,F.pool(w,t.id)[0].id,100,1,true);
 const s=w.modules.baseball,ids=[t.teamId,s.roster[0].id];S.create(w,{sport:'baseball',name:'Public Competition',set:'all',ids,date:w.date,interval:1,format:'double'});const x=C.advance(w,w.date,{baseball:true}).world;const old=JSON.stringify(x);
 x.fixtures.push({id:'manual-secret',sport:'baseball',date:x.date,title:'PRIVATE MANUAL',venue:'PRIVATE VENUE',status:'completed',result:'PRIVATE RESULT'});
 const before=JSON.stringify(x),p=SGEPublish.build(x,{title:'Public universe'}),j=JSON.stringify(p);
 if(p.format!=='SGE_PUBLIC_EDITION_1'||p.title!=='Public universe'||!p.events.some(e=>e.status==='completed')||!p.standings.length||!p.editions.length||!p.broadcasts.length)throw Error('Projection missing results or highlights');
 if(JSON.stringify(x)!==before)throw Error('Projection mutated save');
 for(const secret of ['PRIVATE OWNER','PRIVATE MANUAL','PRIVATE CONTRACT LEAGUE','PRIVATE RESULT','Private name','manual-secret','franchise-event','"modules"','"contracts"','"settings"',x.id])if(j.includes(secret))throw Error('Private data leaked: '+secret);
 const p2=SGEPublish.build(C.create('Empty','2027-01-01',['baseball']));if(p2.events.length||p2.broadcasts.length)throw Error('Empty publication fabricated scores');
 console.log('PASS: public projection, no mutation, engine results, schedule, news, standings, highlight and private-field exclusion');
})()`,ctx);
const src=fs.readFileSync(path.join(__dirname,'../public/portal.js'),'utf8');assert.doesNotMatch(src,/localStorage|indexedDB|postMessage|SGEStore/);
const card=fs.readFileSync(path.join(__dirname,'../public/cards.js'),'utf8'),soc=fs.readFileSync(path.join(__dirname,'../sports/soccer/engine.js'),'utf8');
for(const r of [/^var TEAMS=(\[.*?\]),FAC_DECK=/m,/^var COLLECTION_TEAMS=(\[.*\]);$/m,/^COLLECTION_TEAMS=COLLECTION_TEAMS\.concat\((\[.*\])\);$/m])assert.ok(JSON.parse(soc.match(r)[1]).length);
