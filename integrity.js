/* Read-only save integrity audit. No automatic edits to user history. */
(function(root){
'use strict';
const U=typeof module!=='undefined'&&module.exports?require('./universe-engine'):root.SGEUniverse,E=typeof module!=='undefined'&&module.exports?require('./engine'):root.SGEEngine;
const validRatings=f=>f&&typeof f.name==='string'&&E.ratingKeys.every(k=>Number.isFinite(f.ratings?.[k])&&f.ratings[k]>=1&&f.ratings[k]<=99);
function audit(s){
 const issues=[],stats={universes:0,bouts:0,exhibitions:0,fighters:0,scheduled:0};let issueCount=0;
 function issue(where,msg){issueCount++;if(issues.length<100)issues.push({where,msg})}
 function unique(items,where){const seen=new Set();for(const id of items){if(id==null||seen.has(id))issue(where,'Missing or duplicate ID: '+id);seen.add(id)}return seen}
 function bout(b,where){if(!b||b.status!=='finished'||!b.result||![null,0,1].includes(b.result.winner)||!Array.isArray(b.fighters)||b.fighters.length!==2||!Array.isArray(b.s)||b.s.length!==2||!Array.isArray(b.rounds)||!Array.isArray(b.events)){issue(where,'Invalid completed bout structure');return false}return true}
 if(!s||!Array.isArray(s.universes)||!Array.isArray(s.archive)){issue('Game','Missing universe or exhibition collection');return {ok:false,issues,issueCount,stats}}
 stats.exhibitions=s.archive.length;unique(s.archive.map(b=>b?.id),'Exhibitions');for(const b of s.archive)bout(b,'Exhibition '+b?.id);
 const universeIds=unique(s.universes.map(u=>u?.id),'Universes');if(s.activeUniverse&&!universeIds.has(s.activeUniverse))issue('Game','Active universe is missing');
 if(s.customBoxers){if(!Array.isArray(s.customBoxers))issue('Custom roster','Invalid roster collection');else {unique(s.customBoxers.map(f=>f?.id),'Custom roster');for(const f of s.customBoxers)if(!validRatings(f))issue('Custom roster','Invalid ratings for '+(f?.name||'unnamed boxer'))}}
 for(const u of s.universes){
  const w=u?.name||u?.id||'Universe';stats.universes++;
  if(!u||!u.fighters||!u.titles||!Array.isArray(u.archive)||!Array.isArray(u.schedule)||!U.validDate(u.date)){issue(w,'Missing universe structure or invalid calendar date');continue}
  const fs=u.fighters,af=u.archive,ms=u.schedule,classes=U.divisionsFor(u),matchMap=new Map(ms.filter(Boolean).map(m=>[m.id,m])),archiveMap=new Map(af.filter(Boolean).map(b=>[b.id,b])),records=new Map(),expectedHistory=new Map(),pending=new Set();
  stats.bouts+=af.length;stats.fighters+=Object.keys(fs).length;unique(ms.map(m=>m?.id),w+' schedule');unique(af.map(b=>b?.id),w+' archive');
  let maxNumber=0;
  for(const m of ms){if(!m){issue(w,'Empty booking');continue}maxNumber=Math.max(maxNumber,Number(m.number)||0);if(!fs[m.red]||!fs[m.blue]||m.red===m.blue||!classes[m.division]||!U.validDate(m.date)||!['scheduled','completed','in-progress','canceled'].includes(m.status))issue(w,'Invalid scheduling reference '+m.id);
   if(m.status==='completed'&&!archiveMap.has(m.id))issue(w,'Completed booking has no archive result: '+m.id);
   if(m.status==='scheduled'||m.status==='in-progress'){stats.scheduled++;if(m.date<u.date)issue(w,'Pending bout before current calendar: '+m.id);for(const id of [m.red,m.blue]){if(pending.has(id))issue(w,'Fighter has multiple pending bouts: '+id);pending.add(id)}if(m.status==='in-progress'&&m.live?.status!=='live')issue(w,'Missing live bout snapshot: '+m.id)}
  }
  if(!Number.isInteger(u.nextId)||u.nextId<=maxNumber)issue(w,'Next booking ID is not greater than existing IDs');
  for(const b of af){if(!bout(b,w+' / '+b?.id))continue;const m=matchMap.get(b.id);if(!m||m.status!=='completed'||m.red!==b.fighters[0].id||m.blue!==b.fighters[1].id||m.result?.winner!==b.result.winner||m.result?.method!==b.result.method||m.result?.round!==b.result.round||b.universeId!==u.id||m.date!==b.universeDate)issue(w,'Archive/booking mismatch '+b.id);
   if(m?.result?.eloModel===2||b.eloChange){const x=b.eloChange;if(!x||x.version!==2||![x.pre,x.post,x.deltas,x.expected].every(v=>Array.isArray(v)&&v.length===2&&v.every(Number.isFinite))||x.deltas[0]+x.deltas[1]!==0||x.post.some((v,i)=>v!==x.pre[i]+x.deltas[i])||m?.result?.eloDelta!==x.deltas[0])issue(w,'Invalid Elo 2.0 rating movement '+b.id)}
   for(let i=0;i<2;i++){const id=b.fighters[i].id;if(!fs[id]){issue(w,'Archive fighter missing: '+id);continue}if(!records.has(id)){records.set(id,{w:0,l:0,d:0,ko:0,lossKO:0});expectedHistory.set(id,new Map())}const r=records.get(id),result=b.result.winner===null?'D':b.result.winner===i?'W':'L';r[result.toLowerCase()]++;if(['KO','TKO'].includes(b.result.method)){if(result==='W')r.ko++;if(result==='L')r.lossKO++}expectedHistory.get(id).set(b.id,result)}
  }
  for(const [id,f] of Object.entries(fs)){if(!f||Number(id)!==f.profile?.id||!validRatings(f.profile)||!classes[f.division]||!Number.isFinite(f.elo)||!Array.isArray(f.history)){issue(w,'Invalid fighter profile '+id);continue}
   const reigns=Object.values(u.titles).flatMap(t=>Array.isArray(t?.lineage)?t.lineage:[]).filter(r=>r?.fighter===Number(id));if(f.titleWins!==reigns.length||f.titleDefenses!==reigns.reduce((n,r)=>n+(r.defenses||0),0))issue(w,f.profile.name+': title career totals differ from lineage');const r=records.get(Number(id))||{w:0,l:0,d:0,ko:0,lossKO:0},history=expectedHistory.get(Number(id))||new Map();for(const k of Object.keys(r))if(f[k]!==r[k])issue(w,f.profile.name+': '+k+' is '+f[k]+', expected '+r[k]);if(f.history.length!==history.size||f.history.some(x=>history.get(x.id)!==x.result)||new Set(f.history.map(x=>x.id)).size!==f.history.length)issue(w,f.profile.name+': career history does not reconcile with archive');
  }
  for(const d of Object.keys(classes)){const t=u.titles[d];if(!t||!Array.isArray(t.lineage)){issue(w,'Missing title lineage '+d);continue}const last=t.lineage.at(-1);if(t.champion!==null&&(!fs[t.champion]||fs[t.champion].division!==d||fs[t.champion].evolution?.retired||last?.fighter!==t.champion||last?.end))issue(w,'Champion/lineage mismatch '+d);if(t.champion===null&&last&&!last.end)issue(w,'Vacant title has an open reign '+d);if(t.lineage.some(r=>!r||!fs[r.fighter]||!U.validDate(r.start)||(r.end&&!U.validDate(r.end))))issue(w,'Invalid title reign '+d)}
  if(u.living?.events&&u.promoter?.cards){const ids=new Set(u.promoter.cards.map(c=>c.id));for(const id of u.living.events)if(!ids.has(id))issue(w,'AI event missing from promoter history '+id)}
 }
 return{ok:issueCount===0,issueCount,issues,stats}
}
const api={audit};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.SGEIntegrity=api;
})(typeof globalThis!=='undefined'?globalThis:this);
