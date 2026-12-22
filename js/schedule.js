/* Schedule Center: creates real engine competitions on a cloned universe. */
(function(root){
'use strict';
const C=root.SGECore,E=root.SGEExtra,M=root.SGECommissioner,engine=k=>k==='football'?root.DTFEngine:root.SGEBBEngine;
function sets(w,k){const s=w.modules[k];if(!s)return [];if(k==='football'||k==='basketball')return [...new Set([...engine(k).T.values()].filter(t=>t.playable).map(t=>k==='football'?t.set:t.league))].map(x=>[x,x]);if(k==='soccer')return Object.values(s.db.competitions).filter(c=>c.type!=='FRIENDLY').map(c=>[c.id,c.name]);if(k==='boxing')return [['ALL','All divisions'],...Object.keys(root.SGEUniverse.divisionsFor(s.universes[0])).map(x=>[x,x])];return [['all','Current roster']]}
function entrants(w,k,set){let s=w.modules[k];if(!s)return [];if(k==='football'||k==='basketball')return [...engine(k).T.values()].filter(t=>t.playable&&(k==='football'?t.set:t.league)===set).map(t=>[t.id,t.name]);if(k==='soccer')return C.adapters.get(k).scheduleTeams(s,set).map(n=>[n,n]);if(k==='boxing')return [];return s.roster.map(p=>[p.id,p.name])}
function resizeDates(c,spacing,original){let first=c.fixtures[0]?.date;if(!first)return;for(const f of c.fixtures){const delta=Math.round((Date.parse(f.date)-Date.parse(first))/864e5);f.date=C.addDays(first,Math.round(delta/original)*spacing)}}
function create(w,o){
 const k=o.sport,s=w.modules[k];if(!s)throw Error('Enable this sport first.');if(s.live||k==='boxing'&&s.universes[0].schedule.some(m=>m.status==='in-progress'))throw Error('Finish the current live contest first.');
 const name=String(o.name||'').trim().slice(0,80),date=o.date,interval=Number(o.interval),ids=[...new Set(o.ids||[])],fmt=o.format||'league';
 if(!name||!C.validDate(date)||date<w.date||!Number.isInteger(interval)||interval<1||interval>28)throw Error('Enter a name, date on or after today, and interval of 1–28 days.');
 let before=new Set(C.events(w).map(e=>e.id)),comp;
 if(k==='boxing'){let u=s.universes[0],P=root.SGEPromoter,c=P.createCard(u,{name,date,venue:o.venue});let count=Number(o.count);if(!Number.isInteger(count)||count<1||count>8)throw Error('Choose 1–8 bouts.');let added=P.autoFill(u,c,{count,title:!!o.title,division:o.set});if(!added.length)throw Error('No eligible available boxers. Try another division or date.');comp=c}
 else if(k==='soccer'&&fmt==='track'){let c=s.db.competitions[o.set];if(!c||s.tracked[o.set])throw Error('Select an untracked competition. Existing tracked dates are not changed.');s.tracked[o.set]=date;comp=c}
 else {
 const allowed=new Set(entrants(w,k,o.set).map(x=>String(x[0])));if(ids.length<2||ids.some(id=>!allowed.has(String(id))))throw Error('Choose at least two eligible entrants.');
 if(k==='soccer'){const id=C.adapters.get(k).createSchedule(s,{name,ids,date,format:fmt,interval});comp=s.db.competitions[id]}
 else if(k==='football'||k==='basketball'){
 if(s.seasons.some(c=>c.name.toLowerCase()===name.toLowerCase()))throw Error('Choose a new season name.');const weeks=Number(o.rounds);comp=engine(k).createSeason(name,o.set,ids,weeks,date,!!o.playoffs);resizeDates(comp,interval,k==='football'?7:3);comp.sgeInterval=interval;s.seasons.push(comp);if(o.recurring)M.adopt(w,k,comp.id)
 }else{
 if(s.competitions.some(c=>c.name.toLowerCase()===name.toLowerCase()))throw Error('Choose a new competition name.');let group=!!E.defs[k].group;if(k==='olympics'&&ids.length<3)throw Error('Select at least three nations.');comp=E.competition(s,name,ids,date,{double:fmt==='double',playoffs:!group&&!!o.playoffs,cut:145,rounds:3,event:o.event||'decathlon',engine:'fac',scoring:'official'});resizeDates(comp,interval,group?7:1);comp.sgeInterval=interval;if(o.recurring)M.adopt(w,k,comp.id)
 }
 }
 if(o.auto)M.config(w).auto[k]=true;
 const newEvents=C.events(w).filter(e=>!before.has(e.id)&&e.status==='scheduled');if(!newEvents.length)throw Error('No pending fixtures created.');return {name:comp.name,events:newEvents,id:comp.id};
}
function preview(w,o){return create(C.clone(w),o)}
root.SGESchedule={sets,entrants,create,preview,resizeDates};
})(globalThis);
