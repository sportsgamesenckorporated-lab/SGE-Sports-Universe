const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path');
const c=vm.createContext({console});vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/boxing-stats.js'),'utf8'),c);
const r=vm.runInContext(`(()=>{const u={id:'w',divisions:{HW:'Heavyweight',MW:'Middleweight'},fighters:{1:{profile:{name:'One'},division:'MW'},2:{profile:{name:'Two'},division:'HW'},3:{profile:{name:'Three'},division:'MW'}},schedule:[
{id:'a',status:'completed',division:'HW',date:'2027-01-01',red:1,blue:2,result:{winner:0,method:'KO',round:4}},
{id:'b',status:'completed',division:'HW',date:'2027-01-02',red:1,blue:2,result:{winner:1,method:'TKO',round:7}},
{id:'c',status:'completed',division:'MW',date:'2027-01-03',red:1,blue:3,result:{winner:0,method:'Split decision',round:10}},
{id:'d',status:'completed',division:'MW',date:'2027-01-04',red:1,blue:3,result:{winner:null,method:'Majority draw',round:10}},
{id:'e',status:'scheduled',division:'MW',red:1,blue:3}],
archive:[{scheduledId:'a',status:'finished',division:'HW',fighters:[{id:1},{id:2}],result:{winner:0,method:'KO',round:4}},{scheduledId:'f',status:'finished',division:'MW',universeDate:'2027-01-05',fighters:[{id:1},{id:3}],result:{winner:1,method:'Disqualification',round:5}}]};
const old=JSON.stringify(u),all=SGEBoxingStats.analyze(u),hw=SGEBoxingStats.analyze(u,'HW');if(JSON.stringify(u)!==old)throw Error('Mutated data');return {all,hw}})()`,c);
assert.equal(r.all.total.bouts,5);assert.equal(r.all.total.ko,1);assert.equal(r.all.total.tko,1);assert.equal(r.all.total.decision,1);assert.equal(r.all.total.draw,1);assert.equal(r.all.total.other,1);
const f=r.all.fighters.find(x=>x.id==='1');assert.equal(f.bouts,5);assert.equal(f.wins,2);assert.equal(f.losses,2);assert.equal(f.draws,1);assert.equal(f.winKo,1);assert.equal(f.winDecision,1);assert.equal(f.lossTko,1);assert.equal(r.hw.total.bouts,2);assert.equal(r.hw.fighters.find(x=>x.id==='1').bouts,2);assert.equal(r.all.rounds.find(x=>x.round===4).ko,1);
console.log('PASS: KO/TKO/decision/draw/other, historical division, fighter win/loss breakdown, archive deduplication, round stats, no data mutation.');
