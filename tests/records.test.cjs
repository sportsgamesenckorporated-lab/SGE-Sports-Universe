const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),c=vm.createContext({console,URL,crypto:require('node:crypto').webcrypto});c.window=c;
for(const m of html.matchAll(/<script src="([^"]+)"/g))if(!['js/store.js','js/app.js','js/pwa.js'].includes(m[1]))vm.runInContext(fs.readFileSync(path.join(__dirname,'..',m[1]),'utf8'),c);
vm.runInContext(`(()=>{
 const R=SGERecords,C=SGECore,E=SGEExtra,w=C.create('Records','2027-01-01',C.catalog.map(s=>s.id));let seed=123;const rng=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 for(const k of E.kinds){const s=w.modules[k],g=E.simulate(E.start(k,s.roster.slice(0,E.defs[k].group?4:2),w.date,{cut:160},rng),rng);E.finish(s,g)}
 const F=DTFEngine,ft=F.D.teams.filter(t=>t.playable&&t.set===F.D.teams.find(t=>t.playable).set).slice(0,2),fg=F.simulate(F.game(ft[0].id,ft[1].id,w.date),rng);F.finish(w.modules.football,fg);
 const B=SGEBBEngine,bt=B.D.teams.filter(t=>t.playable&&t.league==='NBA').slice(0,2),bg=B.simulate(B.game(bt[0].id,bt[1].id,w.date,rng),rng);B.finish(w.modules.basketball,bg);
 // Legacy soccer snapshots and a completed scheduled/archive boxing bout.
 const sc=w.modules.soccer.db;sc.competitions={test:{id:'test',name:'Cup',type:'CUP',matches:[{done:true,h:'A',a:'B',hs:2,as:2,winner:'B',hubDate:w.date,shootout:{h:2,a:3},gamePlayers:{p:{name:'A Player',team:'A',g:2,a:0}},events:[{kind:'GOAL',team:'A',sc:'A Player',ast:null}]}]}};
 const u=w.modules.boxing.universes[0],ids=Object.keys(u.fighters).slice(0,2),b={id:'bout',division:u.fighters[ids[0]].division,date:w.date,red:ids[0],blue:ids[1],status:'completed',title:true,result:{winner:0,method:'KO',round:3}};u.schedule.push(b);u.archive.push({id:'archive',scheduledId:'bout',status:'finished',division:b.division,universeDate:w.date,fighters:ids.map(id=>({id})),result:b.result});
 const before=JSON.stringify(w),events=R.extract(w),a=R.analyze(events);
 if(events.length!==12||new Set(events.map(e=>e.sport)).size!==12)throw Error('12 sport coverage '+events.length);
 if(JSON.stringify(w)!==before)throw Error('Mutated universe');
 const s=a.leaders.find(l=>l.sport==='soccer'&&l.name==='B');if(s.wins!==1||s.draws!==0)throw Error('Soccer penalties winner');
 if(a.records.find(r=>r.sport==='soccer'&&r.label==='Player goals').best!==2)throw Error('Goals duplicate');
 if(a.records.find(r=>r.sport==='boxing'&&r.label==='Earliest stoppage round').best!==3)throw Error('Boxing KO');
 if(a.leaders.filter(l=>l.sport==='boxing').reduce((sum,l)=>sum+l.titles,0)!==1)throw Error('Title event');
 if(a.leaders.filter(l=>l.sport==='golf').some(l=>l.losses!==0)||!a.records.some(r=>r.sport==='golf'&&r.low))throw Error('Golf group/lowest');
 if(!a.records.some(r=>r.sport==='athletics'&&r.low&&r.unit==='s')||!a.records.some(r=>r.sport==='athletics'&&!r.low&&r.unit==='m'))throw Error('Track direction');
 if(!a.records.some(r=>r.sport==='basketball'&&r.label==='Player points')||!a.records.some(r=>r.sport==='football'&&r.label==='Team points'))throw Error('Team and player records');
 if(R.filter(events,{sport:'soccer',competition:R.key('soccer','test')}).length!==1||R.filter(events,{from:'2027-01-02'}).length!==0)throw Error('Filters');
 const e=events.find(x=>x.sport==='soccer'),p={...e,id:'tie',date:'2027-01-02',metrics:[{label:'Player goals',holder:'Another player',holderId:'other',value:2,unit:'',low:false,additive:true,scope:'CUP'}]};const rs=R.analyze([e,p]).records.find(r=>r.label==='Player goals');if(rs.holders.length!==2||rs.best!==2||rs.progression.length!==1)throw Error('Record ties');
 const empty=C.create('Old save','2027-01-01',['baseball']);if(R.extract(empty).length!==0||!C.validateWorld(empty))throw Error('Legacy empty save');console.log('PASS: completed records for 12 sports, deduplication, shootout winner, player goals, boxing method, field events, tied records, filters, read-only saves');
})()`,c);
