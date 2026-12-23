/* Public record book. Read-only aggregation of actual completed engine results.
   Raw save and source IDs never leave this projection. */
(function(root){
'use strict';
const C=root.SGECore,teamSports=new Set(['football','basketball','baseball','soccer','hockey']),orgSports=new Set([...teamSports,'motorsport','olympics']),text=(v,n=160)=>String(v??'').slice(0,n),key=(...a)=>JSON.stringify(a),round=v=>Math.round(v*100)/100,blank=()=>({played:0,wins:0,losses:0,draws:0,podiums:0,finalWins:0,unresolved:0,estimated:0,recorded:0,metrics:new Map()});
const yearOf=d=>d.slice(0,4),setYear=(p,y)=>{if(!p.years.has(y))p.years.set(y,blank());return p.years.get(y)};
function addMetric(s,m){const k=key(m.label,m.unit,!!m.additive,!!m.low),x=s.metrics.get(k)||{label:text(m.label),unit:text(m.unit,40),additive:!!m.additive,low:!!m.low,value:m.value,performances:0};x.value=m.additive?(x.performances?x.value:0)+m.value:x.performances?(m.low?Math.min(x.value,m.value):Math.max(x.value,m.value)):m.value;x.performances++;s.metrics.set(k,x)}
function addRow(s,e,i){s.played++;s.estimated+=Number(e.estimated);const win=e.winners.includes(i),pos=e.rank.indexOf(i);if(win){s.wins++;if(e.title)s.finalWins++}else if(e.draw)s.draws++;else if(e.group?pos<0:!e.winners.length)s.unresolved++;else if(!e.group)s.losses++;if(e.group&&(win||pos>=0&&pos<3))s.podiums++}
function pubSummary(s){return {...s,metrics:[...s.metrics.values()].map(m=>({...m,value:round(m.value)})).sort((a,b)=>a.label.localeCompare(b.label))}}
const rate=s=>s.played-s.unresolved>0?(s.wins+.5*s.draws)/(s.played-s.unresolved):0;
const podiumRate=s=>s.played-s.unresolved>0?s.podiums/(s.played-s.unresolved):0;
function build(w,events,champions=[]){
 const ps=new Map(),cs=new Map(),played=[],awards=[],ids=new Map(),used=new Set(),seriesMap=new Map();
 // Use opaque public aliases, never raw source UUIDs. Deterministic aliases permit public bookmarks.
 function alias(kind,k){const kk=kind+'|'+k;if(ids.has(kk))return ids.get(kk);let h=2166136261;for(let i=0;i<kk.length;i++)h=Math.imul(h^kk.charCodeAt(i),16777619);const base=kind+'-'+(h>>>0).toString(36);let id=base,n=1;while(used.has(id))id=base+'-'+(++n);used.add(id);ids.set(kk,id);return id}
 for(const s of w.commissioner?.series||[])for(const id of [...(s.history||[]),s.current])seriesMap.set(key(s.sport,id),key(s.sport,s.id));
 function profile(k,id,name,kind='competitor',group=false,team=null){const pk=key(k,id,kind);if(!ps.has(pk))ps.set(pk,{id:alias('p',pk),sport:k,name:text(name),kind,group,team,stats:blank(),years:new Map(),competitions:new Set(),championships:[]});return ps.get(pk)}
 function competition(e){const ck=key(e.sport,e.competition);if(!cs.has(ck)){const lk=seriesMap.get(ck)||ck;cs.set(ck,{id:alias('c',ck),league:alias('l',lk),sport:e.sport,name:text(e.context,180),first:e.date,last:e.date,results:0,rows:new Map(),champions:[]})}return cs.get(ck)}
 function attach(p,c){p.competitions.add(c.id)}
 for(const e of events){if(e.manual||!C.validDate(e.date)||!e.rows.length)continue;const c=competition(e),y=yearOf(e.date);c.results++;if(e.date<c.first)c.first=e.date;if(e.date>c.last)c.last=e.date;
 const rowProfiles=e.rows.map((r,i)=>{const p=profile(e.sport,r.id,r.name,orgSports.has(e.sport)?'team':'competitor',e.group);attach(p,c);addRow(p.stats,e,i);addRow(setYear(p,y),e,i);if(!c.rows.has(p.id))c.rows.set(p.id,blank());addRow(c.rows.get(p.id),e,i);return p});
 const seen=new Set();for(const m of e.metrics){if(!Number.isFinite(m.value))continue;let p;const row=e.rows.findIndex(r=>r.id===m.holderId);
 if(row>=0)p=rowProfiles[row];
 else if(teamSports.has(e.sport)&&/^(Player |Longest )/.test(m.label)){let parsed;try{parsed=JSON.parse(m.holderId)}catch{continue}if(!Array.isArray(parsed)||parsed.length!==2)continue;const teamIndex=e.rows.findIndex(r=>r.id===String(parsed[0]));if(teamIndex<0)continue;p=profile(e.sport,m.holderId,parsed[1],'player',false,rowProfiles[teamIndex].id);attach(p,c);if(!seen.has(p.id)){seen.add(p.id);p.stats.recorded++;setYear(p,y).recorded++;p.stats.estimated+=Number(e.estimated);setYear(p,y).estimated+=Number(e.estimated)}}
 if(p){addMetric(p.stats,m);addMetric(setYear(p,y),m)}}
 played.push({sport:e.sport,date:e.date,competition:c.id,estimated:!!e.estimated,final:!!e.title,result:text(e.rows.map(r=>r.name+(r.score===null||r.score===undefined?'':' '+r.score)).join(' · ')+(e.result?' | '+e.result:''),300),rows:e.rows.map((r,i)=>({profile:rowProfiles[i].id,score:r.score,winner:e.winners.includes(i),draw:e.draw,place:e.rank.includes(i)?e.rank.indexOf(i)+1:null}))});
 }
 const byId=new Map([...ps.values()].map(p=>[p.id,p]));
 // Exact competition/name match only. Do not guess a champion identity from similar names.
 for(const ch of champions){const cands=[...cs.values()].filter(c=>c.sport===ch.sport&&c.name===ch.competition),qualified=cands.filter(c=>[...c.rows.keys()].filter(id=>byId.get(id).name===ch.champion).length===1);let p=null;
 if(qualified.length===1){const c=qualified[0];p=byId.get([...c.rows.keys()].find(id=>byId.get(id).name===ch.champion));c.champions.push({name:text(ch.champion),profile:p.id,date:ch.date})}
 else if(!cands.length){const exact=[...ps.values()].filter(p=>p.sport===ch.sport&&p.kind!=='player'&&p.name===ch.champion);if(exact.length===1)p=exact[0]}
 if(p&&!p.championships.some(x=>x.date===ch.date&&x.competition===ch.competition))p.championships.push({competition:text(ch.competition,180),date:ch.date})
 }
 const current=yearOf(w.date),annual=new Map(),award=(y,k,label,value,ids,unit='')=>awards.push({year:y,sport:k,label,value:round(value),unit,profiles:ids.sort()});
 function annualGroup(y,k,kind){const a=key(y,k,kind);if(!annual.has(a))annual.set(a,[]);return annual.get(a)}
 for(const p of ps.values())for(const [y,s] of p.years)if(y<current){if(p.kind==='player'&&s.recorded>=3)annualGroup(y,p.sport,'player').push([p,s]);else if(p.kind!=='player'&&s.played-s.unresolved>=3)annualGroup(y,p.sport,'competitor').push([p,s])}
 for(const [k,group] of annual){const [y,sport,kind]=JSON.parse(k);
 if(kind==='competitor'){const scored=group.map(([p,s])=>({id:p.id,value:round(100*(p.group?(.6*rate(s)+.4*podiumRate(s)):rate(s)))}));const best=Math.max(...scored.map(x=>x.value));award(y,sport,'Competitor of the year',best,scored.filter(x=>x.value===best).map(x=>x.id),'rating')}
 else {const ms=new Map();for(const [p,s] of group)for(const m of s.metrics.values()){if(!m.additive||!m.label.startsWith('Player '))continue;const mk=key(m.label,m.unit);if(!ms.has(mk))ms.set(mk,[]);ms.get(mk).push({id:p.id,value:m.value})}for(const [mk,rows] of ms){const [label,unit]=JSON.parse(mk),best=Math.max(...rows.map(r=>r.value));award(y,sport,label+' leader',best,rows.filter(r=>r.value===best).map(r=>r.id),unit)}}
 }
 // Hall qualification is computed from retained, closed calendar years; no retirement or invented induction date.
 const awardsById=new Map();for(const a of awards)for(const id of a.profiles){if(!awardsById.has(id))awardsById.set(id,[]);awardsById.get(id).push(a)}
 function hall(p){const closed=[...p.years].filter(([y])=>y<current).sort(([a],[b])=>a.localeCompare(b));let starts=0,wins=0,podiums=0,finalWins=0,qualified=null,score=0;const a=awardsById.get(p.id)||[];for(let i=0;i<closed.length;i++){const [y,s]=closed[i];starts+=p.kind==='player'?s.recorded:s.played-s.unresolved;wins+=s.wins;podiums+=s.podiums;finalWins+=s.finalWins;const honors=a.filter(x=>x.year<=y).length;score=p.kind==='player'?10*(i+1)+2*Math.min(starts,40)+15*honors:10*(i+1)+3*Math.min(wins,40)+Math.min(podiums,40)+15*finalWins+20*honors;if(!qualified&&i>=2&&starts>=10&&score>=100)qualified=y}return {score,years:closed.length,events:starts,qualified,awards:a.length}}
 const profiles=[...ps.values()].map(p=>({id:p.id,sport:p.sport,name:p.name,kind:p.kind,group:p.group,team:p.team,stats:pubSummary(p.stats),years:[...p.years].sort(([a],[b])=>b.localeCompare(a)).map(([year,s])=>({year,...pubSummary(s)})),competitions:[...p.competitions],championships:p.championships,hall:hall(p)}));
 const competitions=[...cs.values()].map(c=>({...c,rows:[...c.rows].map(([profile,s])=>({profile,...pubSummary(s)})).sort((a,b)=>rate(b)-rate(a)||b.wins-a.wins||b.podiums-a.podiums||a.profile.localeCompare(b.profile))}));
 const leagues=new Map();for(const c of competitions){if(!leagues.has(c.league))leagues.set(c.league,{id:c.league,sport:c.sport,name:c.name.replace(/ · (Founders Season|Season \d+)$/,''),seasons:[]});leagues.get(c.league).seasons.push(c.id)}
 return {version:1,profiles,competitions,leagues:[...leagues.values()],results:played,awards:awards.sort((a,b)=>b.year.localeCompare(a.year)||a.sport.localeCompare(b.sport)||a.label.localeCompare(b.label)),hall:profiles.filter(p=>p.hall.qualified).map(p=>({profile:p.id,year:p.hall.qualified,score:p.hall.score})).sort((a,b)=>a.year.localeCompare(b.year)||b.score-a.score),dynasties:profiles.filter(p=>p.kind==='team').map(p=>({profile:p.id,championships:p.championships.length,finalWins:p.stats.finalWins,wins:p.stats.wins,rate:round(rate(p.stats)*100)})).sort((a,b)=>b.championships-a.championships||b.finalWins-a.finalWins||b.wins-a.wins||b.rate-a.rate)};
}
root.SGEHistory={build};
})(globalThis);
