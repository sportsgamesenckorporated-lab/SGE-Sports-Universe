const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('node:assert/strict');
const c=vm.createContext({console,crypto:require('node:crypto').webcrypto});c.window=c;
for(const f of ['js/core.js','sports/extra/data.js','sports/extra/decathlon-data.js','sports/extra/decathlon.js','sports/extra/engine.js','js/extra-adapter.js','js/news.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),c);
const result=vm.runInContext(`(()=>{
const C=SGECore,N=SGENews,E=SGEExtra,w=C.create('News','2027-01-01',['baseball','athletics']);
if(N.rating(.01,1)!==1.5||N.rating(.01,-1)!==.5||N.rating(.5,1)!==1||N.rating(.25,1)!==1.26)throw Error('formula');
const s=w.modules.baseball, p=s.roster.slice(0,2);
const game=(id,date,a,b)=>({id,date,done:true,people:p,score:[a,b],ranking:a>b?[0,1]:[1,0],winner:p[a>b?0:1].id,detail:{},result:a+'–'+b});
s.exhibitions.push(game('first',w.date,3,1),game('second',w.date,14,0));N.sync(w);
let ed=N.edition(w,w.date);if(ed.stories.length!==4||ed.stories[0].rating===1||Math.abs(ed.stories[0].rating-1)!==Math.abs(1-ed.stories[1].rating))throw Error('ranking');
const old=JSON.stringify(ed.stories);w.date='2027-01-04';N.sync(w);if(JSON.stringify(N.edition(w,'2027-01-01').stories)!==old||!N.edition(w,'2027-01-02').sealed||N.edition(w,'2027-01-02').stories.length)throw Error('archive');
s.exhibitions.push(game('late','2027-01-01',4,2));N.sync(w);if(N.edition(w,w.date).sourceIds.length!==1||JSON.stringify(N.edition(w,'2027-01-01').stories)!==old)throw Error('late');
const serialized=JSON.stringify(w.news);N.sync(w);if(JSON.stringify(w.news)!==serialized)throw Error('idempotency');if(!N.validate(C.clone(w)))throw Error('archive validation');
const a=w.modules.athletics,g=E.simulate(E.start('athletics',a.roster.slice(0,4),w.date,{event:'Long Jump'}));a.exhibitions.push(g);N.sync(w);if(!N.edition(w,w.date).stories.some(s=>s.sport==='athletics'))throw Error('individual');
return true
})()`,c);
assert.equal(result,true);console.log('PASS: impact formula, ranking, sealed daily archive, empty editions, late results, persistence and actual athletics.');
