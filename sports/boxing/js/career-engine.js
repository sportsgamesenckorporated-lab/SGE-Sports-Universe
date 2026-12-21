/* Fictional boxing-career lifecycle. Existing universes remain Classic until explicitly enabled. */
(function(root){
'use strict';
const U=typeof module!=='undefined'&&module.exports?require('./universe-engine'):root.SGEUniverse;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));const copy=x=>JSON.parse(JSON.stringify(x));
const enabled=u=>!!u.careerMode?.enabled;
const average=r=>Math.round(Object.values(r).reduce((a,b)=>a+b,0)/Object.keys(r).length*10)/10;
function age(u,f,date=u.date){if(!enabled(u)||!f.evolution)return null;const e=f.evolution;if(e.retired&&e.retiredDate&&date>e.retiredDate)date=e.retiredDate;const elapsed=Number(date.slice(0,4))-Number(e.start.slice(0,4))-(date.slice(5)<e.start.slice(5)?1:0);return e.startAge+Math.max(0,elapsed)}
function ratings(u,f,date=u.date){
 const base=f.profile.ratings;if(!enabled(u)||!f.evolution)return copy(base);
 const a=age(u,f,date),young=Math.max(0,26-a),old=Math.max(0,a-31),e=f.evolution;
 const decay={pace:1.3,power:.65,defense:1.1,chin:1.4,stamina:1.65,skill:.65,speed:1.7,recovery:1.2,ringIQ:.25};
 return Object.fromEntries(Object.entries(base).map(([k,v])=>[k,clamp(Math.round(v+e.development-young*(k==='ringIQ'?1.3:.9)-old*(decay[k]||.9)),1,99)]));
}
function pastPeakElo(f){let elo=f.elo,peak=elo;for(const h of f.history||[]){elo-=Number(h.eloDelta||0);peak=Math.max(peak,elo)}return peak}
function initialize(u,f){
 if(f.evolution)return f.evolution;const id=f.profile.id,startAge=23+(id*7%9),retirementAge=39+(id*11%5);
 return f.evolution={start:u.date,startAge,retirementAge,development:0,readyDate:u.date,retired:false,retiredDate:null,injury:null,recoveryHistory:[],snapshots:[],peak:null,peakElo:pastPeakElo(f),inducted:null,lastAge:startAge,historyCountAtEnable:f.history.length};
}
function snapshot(u,f,reason){const e=f.evolution,a=age(u,f),overall=average(ratings(u,f));const item={date:u.date,age:a,overall,elo:f.elo,reason};const prior=e.snapshots.at(-1);if(!prior||prior.date!==item.date||prior.overall!==item.overall||prior.elo!==item.elo||prior.reason!==item.reason)e.snapshots.push(item);
 if(!e.peak||overall>e.peak.overall)e.peak={...item};
 e.peakElo=Math.max(e.peakElo,f.elo);e.lastAge=a;}
function enable(u){
 if(enabled(u))return false;u.careerMode={enabled:true,start:u.date,hall:[]};for(const f of Object.values(u.fighters)){initialize(u,f);snapshot(u,f,'Evolution enabled')}return true;
}
function register(u,f,startAge,retirementAge){if(!enabled(u))throw Error('Career evolution required');const e=initialize(u,f);e.startAge=startAge;e.retirementAge=retirementAge;snapshot(u,f,'Rookie signing');return e}
function ready(u,f){return enabled(u)&&f.evolution?.readyDate?f.evolution.readyDate:u.date}
function available(u,f,date=u.date){return !enabled(u)||!f.evolution||(!f.evolution.retired&&ready(u,f)<=date)}
function status(u,f,date=u.date){if(!enabled(u))return 'Classic';if(f.evolution?.retired)return 'Retired';if(ready(u,f)>date)return 'Recovery';return 'Active'}
function eligibility(f){return !!f.evolution?.retired&&(f.w>=25||(f.w>=15&&f.titleWins>0)||f.titleDefenses>=5)}
function induct(u,f){if(!eligibility(f)||f.evolution.inducted)return false;const e=f.evolution;e.inducted=u.date;u.careerMode.hall.push({fighter:f.profile.id,date:u.date,record:U.record(f),wins:f.w,kos:f.ko,titles:f.titleWins,defenses:f.titleDefenses,peakElo:e.peakElo});return true}
function retire(u,f,reason='Voluntary retirement'){
 if(!enabled(u))throw Error('Enable career evolution first.');const e=f.evolution;if(e.retired)throw Error('This fighter is already retired.');
 if(U.booked(u,f.profile.id)||U.reserved(u,f.profile.id))throw Error('Complete or cancel pending fights and tournaments before retirement.');
 for(const [d,t] of Object.entries(u.titles))if(t.champion===f.profile.id){U.vacate(u,d);t.lineage.at(-1).endReason='Retired'}
 e.retired=true;e.retiredDate=u.date;e.retirementReason=reason;e.injury=null;snapshot(u,f,reason);induct(u,f);return e;
}
function calendar(u){
 if(!enabled(u))return;
 for(const f of Object.values(u.fighters)){const e=initialize(u,f);if(e.retired)continue;
  if(e.injury&&u.date>=e.readyDate)e.injury=null;
  if(age(u,f)!==e.lastAge)snapshot(u,f,'Age milestone');
  if(age(u,f)>=e.retirementAge&&!U.booked(u,f.profile.id)&&!U.reserved(u,f.profile.id))retire(u,f,'Age retirement');
 }
}
function setStartAge(u,f,value,retireAt){
 if(!enabled(u))throw Error('Enable career evolution first.');const e=f.evolution;value=Number(value);retireAt=Number(retireAt);
 if(e.retired||f.history.length!==e.historyCountAtEnable||U.booked(u,f.profile.id)||U.reserved(u,f.profile.id)||u.date!==u.careerMode.start)throw Error('Initial ages can only be set before new career fights and calendar progression.');
 if(!Number.isInteger(value)||value<18||value>45||!Number.isInteger(retireAt)||retireAt<36||retireAt>50||retireAt<=value)throw Error('Choose an age 18–45 and later retirement age 36–50.');
 e.startAge=value;e.retirementAge=retireAt;e.snapshots=[];e.peak=null;e.lastAge=value;snapshot(u,f,'Initial age configured');
}
function afterFight(u,m,b){
 if(!enabled(u))return;const results=[];for(let i=0;i<2;i++){
 const f=u.fighters[i===0?m.red:m.blue],e=initialize(u,f),s=b.s[i],lost=b.result.winner!==null&&b.result.winner!==i,won=b.result.winner===i;
 const stopped=['KO','TKO'].includes(b.result.method),damage=Math.max(0,s.damage||0),kd=s.kd||0;
 let rest=14,reason='Standard training rest';
 if(stopped&&lost){rest=42;reason='Simulated impact injury'}else if(damage>=85||kd>=2){rest=35;reason='Simulated cut / swelling'}else if(damage>=55||kd>=1){rest=28;reason='Simulated knockdown recovery'}else if(stopped||damage>=30){rest=21;reason='Simulated bruising / fatigue'}
 e.readyDate=U.nextDay(m.date,rest);e.injury=reason==='Standard training rest'?null:{type:reason,date:m.date,until:e.readyDate};e.recoveryHistory.unshift({date:m.date,until:e.readyDate,days:rest,reason,bout:m.id});
 const a=age(u,f),change=(won?.55:lost?-.30:.15)+(a<26?.30:0)+(a<26&&f.profile.generated?Math.max(0,(f.profile.potential-75)/100):0)-(a>34?.12:0);e.development=clamp(Math.round((e.development+change)*100)/100,-6,6);
 snapshot(u,f,won?'Win':lost?'Loss':'Draw');results.push({fighter:f.profile.id,age:a,days:rest,ready:e.readyDate,reason,development:e.development,overall:average(ratings(u,f))});
 }b.recovery=results;
}
function achievements(u,f){
 const out=[];const add=(key,label,description)=>out.push({key,label,description});const total=f.w+f.l+f.d;
 if(total>=1)add('debut','Debut','First completed universe bout');
 for(const n of [1,5,10,25,50,100])if(f.w>=n)add('w'+n,n===1?'First victory':n+' career wins',f.w+' wins');
 for(const n of [5,10,25,50])if(f.ko>=n)add('ko'+n,n+' stoppage wins',f.ko+' KO/TKO wins');
 if(f.titleWins)add('title','World champion',f.titleWins+' title-winning bouts');
 for(const n of [3,5,10])if(f.titleDefenses>=n)add('def'+n,n+' title defenses',f.titleDefenses+' defenses');
 const divs=Object.entries(u.titles).filter(([d,t])=>t.lineage.some(r=>r.fighter===f.profile.id));if(divs.length>=2)add('multi','Multi-division champion',divs.map(([d])=>U.divisionsFor(u)[d]).join(' / '));
 const cups=(u.promoter?.tournaments||[]).filter(t=>t.status==='completed'&&t.winner===f.profile.id);if(cups.length)add('cup','Tournament champion',cups.length+' tournament wins');
 if(f.evolution?.inducted)add('hof','Hall of Fame','Inducted '+f.evolution.inducted);
 return out;
}
function streak(f){let n=0,best=0,cur=0;const ordered=[...f.history].reverse();for(const h of ordered){if(h.result==='W'){n++;best=Math.max(best,n)}else n=0}for(const h of f.history){if(h.result!=='W')break;cur++}return{current:cur,best}}
function rivalries(u){const pairs={};for(const b of u.archive){if(!b.result||!b.fighters)continue;const ids=b.fighters.map(f=>f.id).sort((a,b)=>a-b),key=ids.join('-'),p=pairs[key]??={ids,meetings:0,wins:[0,0],draws:0,titleBouts:0,latest:'',bouts:[]};p.meetings++;if(b.result.winner===null)p.draws++;else p.wins[ids.indexOf(b.fighters[b.result.winner].id)]++;if(b.titleFight)p.titleBouts++;p.latest=p.latest>b.universeDate?p.latest:b.universeDate;p.bouts.push(b.id)}return Object.values(pairs).filter(p=>p.meetings>=2).sort((a,b)=>b.meetings-a.meetings||b.titleBouts-a.titleBouts||b.latest.localeCompare(a.latest))}
function leaders(u,metric){const values=f=>metric==='wins'?f.w:metric==='kos'?f.ko:metric==='defenses'?f.titleDefenses:metric==='titleWins'?f.titleWins:metric==='fights'?f.w+f.l+f.d:metric==='streak'?streak(f).best:metric==='elo'?f.evolution?.peakElo??pastPeakElo(f):0;return Object.values(u.fighters).map(f=>({f,value:values(f)})).filter(r=>r.value>0).sort((a,b)=>b.value-a.value||a.f.profile.name.localeCompare(b.f.profile.name)).slice(0,20)}
U.setCareerHook({available,ready,ratings,age,calendar,afterFight});
const api={enabled,enable,register,age,ratings,average,ready,available,status,calendar,setStartAge,retire,eligibility,induct,achievements,streak,rivalries,leaders};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.SGECareer=api;
})(typeof globalThis!=='undefined'?globalThis:this);
