/* SGE Story Impact Index 1.0 — independent, deterministic, dated news archive. */
(function(root){
'use strict';
const C=root.SGECore, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), arr=x=>Array.isArray(x)?x:[], vals=x=>Object.values(x||{}), round=x=>Math.round(x*100)/100;
function rating(p,d){return round(1+Math.sign(d)*.5*clamp((.5-clamp(p,.01,1))/.49,0,1))}
function compare(a,b){return Math.round(Math.abs(b.rating-1)*100)-Math.round(Math.abs(a.rating-1)*100)||a.id.localeCompare(b.id)}
function extract(w){
 const out=[], seen=new Set(), add=e=>{if(!seen.has(e.id)){seen.add(e.id);e.estimated=!C.validDate(e.date)||e.date<w.start||!!e.estimated;e.date=C.validDate(e.date)?e.date:w.start;e.date=clampDate(e.date,w.start,w.date);e.metrics=e.metrics||[];out.push(e)}}, P=(id,name)=>({id:String(id),name:String(name||id)}), duel=(id,k,date,people,score,context,extra={})=>add({id:k+':'+id,k,date,people,score,context,...extra});
 for(const k of ['football','basketball']){
 const s=w.modules[k];if(!s)continue;const T=(k==='football'?root.DTFEngine:root.SGEBBEngine)?.T, team=id=>P(id,T?.get(id)?.name);
 const game=(g,id,context,title)=>{if(!g?.done)return;const metrics=[];
 if(k==='basketball')arr(g.players).forEach((players,i)=>Object.entries(players||{}).forEach(([name,x])=>{if(Number.isFinite(x.pts)&&(x.pts>0||x.fga>=5))metrics.push({id:g[i?'home':'road']+':'+name,name,metric:'points',v:x.pts,low:x.fga>=5,prior:x.pts>=50?.01:x.pts>=40?.04:x.pts>=30?.15:x.pts>=20?.35:.5,lowPrior:x.pts<=5&&x.fga>=10?.12:.5,unit:'pts'})}));
 if(k==='football'){const totals=new Map();for(const e of arr(g.events)){if(!e.player||!Number.isFinite(e.yards))continue;const key=String(e.side??e.team??e.offense??'')+':'+e.player, a=totals.get(key)||{id:key,name:e.player,metric:'long play',v:0,low:false,unit:'yd'};a.v=Math.max(a.v,e.yards);totals.set(key,a)}for(const a of totals.values())if(a.v>0){a.prior=a.v>=80?.01:a.v>=60?.04:a.v>=40?.15:.5;metrics.push(a)}}
 duel(id,k,g.date,[team(g.road),team(g.home)],g.score,context,{title,metrics})};
 for(const g of arr(s.exhibitions))game(g,g.id,'Exhibition',false);
 for(const l of arr(s.seasons))for(const f of arr(l.fixtures))game(f.game,f.id,l.name,/championship/i.test(f.stage||''));
 }
 const s=w.modules.soccer;if(s)for(const c of [...vals(s.db?.competitions),...vals(s.db?.retiredCompetitions)])arr(c.matches).forEach((m,i)=>{if(m.done===false)return;const people=[P(m.h),P(m.a)];duel(c.id+':result:'+i,'soccer',m.hubDate,people,[m.hs,m.as],c.name,{estimated:m.hubDateEstimated,win:people.findIndex(p=>p.id===m.winner),title:/^FINAL$|MLS CUP|UCL FINAL/i.test(m.scheduled?.stage||'')})});
 const u=w.modules.boxing?.universes?.[0];if(u)for(const m of arr(u.schedule))if(m.status==='completed'&&m.result){const p=[P(m.red,u.fighters[m.red]?.profile?.name),P(m.blue,u.fighters[m.blue]?.profile?.name)];duel(m.id,'boxing',m.date,p,null,m.venue||'Fight card',{win:m.result.winner===null?-1:m.result.winner,detail:m.result.method+' · round '+m.result.round,title:!!m.title})}
 for(const k of root.SGEExtra?.kinds||['baseball','hockey','golf','tennis','motorsport','mma','athletics','olympics']){
 const s=w.modules[k];if(!s)continue;const game=(g,id,context,title)=>{if(!g?.done)return;const people=arr(g.people).map(p=>P(p.id,p.name)),group=!!root.SGEExtra?.defs[k]?.group||['golf','motorsport','athletics','olympics'].includes(k),metrics=[],bad=[];
 for(let i=0;i<people.length;i++){let p=people[i];if(g.detail?.cut?.[i]||g.detail?.withdrawn?.[i])bad.push({...p,why:g.detail.cut?.[i]?'misses the cut':'withdraws'});if(k==='athletics'){const marks=arr(g.detail?.marks?.[i]);const by=new Map();for(const m of marks){if(!Number.isFinite(m.mark)||m.mark<=0||!m.ev)continue;const track=root.SGEExtraData?.constants?.find(x=>x[0]===m.ev)?.[1]==='Track'||/^(100|400|110|1500)/i.test(m.ev),old=by.get(m.ev);if(!old||(track?m.mark<old.v:m.mark>old.v))by.set(m.ev,{...p,metric:m.ev,v:m.mark,invert:track,low:true,unit:''})}metrics.push(...by.values())}}
 duel(id,k,g.date,people,g.score,context,{group,ranking:g.ranking,win:people.findIndex(p=>p.id===g.winner),title,detail:g.result,metrics,bad})};
 for(const g of arr(s.exhibitions))game(g,g.id,'Exhibition',false);
 for(const c of arr(s.competitions))for(const f of arr(c.fixtures))game(f.game,f.id,c.name,/final|championship/i.test(f.stage||f.title||'')&&!/semi|quarter/i.test(f.stage||f.title||''));
 for(const b of arr(s.blocks)){const metrics=[];for(const l of arr(b.lines))for(const [key,v] of Object.entries(l.stats||{}))if(/^(HR|K|SO|SB|RBI)$/i.test(key)&&Number.isFinite(v))metrics.push({id:l.name,name:l.name,metric:key,v,low:false,unit:key});add({id:k+':block:'+b.id,k,date:b.date,context:'Quick Play · 16-game block',headline:'Quick Play baseball statistical block completed',metrics})}
 }
 for(const f of arr(w.fixtures))if(f.status==='completed')add({id:'manual:'+f.id,k:f.sport,date:f.date,context:f.venue,headline:f.title,detail:f.result});
 for(const e of arr(w.life?.events))add({id:e.id,k:e.sport,date:e.date,context:"Living Universe · "+e.type,headline:e.headline,detail:e.detail,life:e,metrics:[]});
 return out;
}
function clampDate(d,a,b){return d<a?a:d>b?b:d}
function history(){return {records:new Map(),metrics:new Map(),margins:new Map(),streaks:new Map()}}
function histKey(e,id){return e.k+'|'+id}
function prob(h,k){const a=h.records.get(k)||[0,0];return (a[0]+3)/(a[0]+a[1]+6)}
function matchup(h,e,a,b){const p=prob(h,histKey(e,a.id)),q=prob(h,histKey(e,b.id));return clamp(p*(1-q)/(p*(1-q)+q*(1-p)),.01,.99)}
function tail(a,v,upper,prior=.5){return clamp((a.filter(x=>upper?x>=v:x<=v).length+8*prior)/(a.length+8),.01,1)}
function metricHistory(h,e,m){const full=h.metrics.get(e.k+'|'+m.metric+'|'+m.id)||[],pool=h.metrics.get(e.k+'|'+m.metric)||[];return full.length>=5?full:pool}
function winIndex(e){if(e.win>=0)return e.win;if(e.group)return e.ranking?.[0]??-1;if(e.score?.length===2&&e.score[0]!==e.score[1])return e.score[0]>e.score[1]?0:1;return -1}
function report(e,h){
 const people=e.people||[],winner=winIndex(e),rank=e.ranking||[],lines=people.map((p,i)=>({name:p.name,score:Number.isFinite(e.score?.[i])?e.score[i]:null,place:e.group&&rank.includes(i)?rank.indexOf(i)+1:null,record:h?(h.records.get(histKey(e,p.id))||[0,0]).join('–'):null}));
 const order=e.group&&rank.length?[...rank.map(i=>lines[i]).filter(Boolean),...lines.filter((_,i)=>!rank.includes(i))]:lines;
 const highlights=e.metrics.filter(m=>Number.isFinite(m.v)).slice().sort((a,b)=>a.metric.localeCompare(b.metric)||(a.invert?a.v-b.v:b.v-a.v)).filter((m,i,a)=>i===0||m.metric!==a[i-1].metric).slice(0,8).map(m=>({name:m.name,metric:m.metric,value:m.v,unit:m.unit||''}));
 return {life:!!e.life,context:e.context||'',lines:order,highlights,group:!!e.group,winner:people[winner]?.name||null,title:!!e.title,margin:!e.group&&e.score?.length===2?Math.abs(e.score[0]-e.score[1]):null,detail:e.detail||'',adverse:(e.bad||[]).map(p=>p.name+' '+p.why)};
}
function stories(e,h){
 const out=[], add=(id,headline,p,d,why,detail=e.detail||'')=>out.push({id:e.id+':'+id,sourceId:e.id,sport:e.k,sourceDate:e.date,estimated:!!e.estimated,headline,detail:String(detail||''),context:e.context||'',rating:rating(p,d),probability:round(p),why,direction:Math.sign(d)});
 if(e.life){add('story',e.headline,e.life.probability,e.life.direction,'Simulated career event · editorial impact estimate',e.detail);return out}
 const ps=e.people||[],i=winIndex(e),a=ps[i],b=ps[1-i],score=e.score?.join('–')||'';
 if(a&&e.group){let p=prob(h,histKey(e,a.id))/ps.reduce((sum,x)=>sum+prob(h,histKey(e,x.id)),0); if(e.title)p=Math.min(p,.05);add('winner',a.name+' wins '+e.context,p,1,e.title?'Championship prior':'Smoothed pre-day field win records',e.detail||score);if(ps.length>=4&&e.ranking?.length===ps.length){const last=ps[e.ranking.at(-1)];if(last&&last!==a)add('last',last.name+' finishes last in '+e.context,1/ps.length,-1,'Equal-entry last-place baseline',e.detail||score)}}
 else if(a&&b){let p=matchup(h,e,a,b),why='Pre-day win records (smoothed)';
 if(e.score?.length===2){const diff=Math.abs(e.score[0]-e.score[1]),old=h.margins.get(e.k)||[],limit={football:28,basketball:30,soccer:4,baseball:8,hockey:5,tennis:4,mma:30}[e.k]||Infinity,prior=diff>=limit*1.5?.025:diff>=limit?.10:.5,mp=tail(old,diff,true,prior);if(mp<p){p=mp;why='Unusual score margin (smoothed historical tail)'}}
 if(e.title&&p>.05){p=.05;why='Championship editorial prior'}
 add('win',a.name+(e.title?' claims the title':' defeats '+b.name),p,1,why,e.detail||score);
 add('loss',b.name+(e.title?' falls short of the title':' loses to '+a.name),p,-1,why,e.detail||score);
 for(const [x,dir] of [[a,1],[b,-1]]){const old=h.streaks.get(histKey(e,x.id))||0,n=old*dir>0?Math.abs(old)+1:1;if(n>=5&&n%5===0){const q=prob(h,histKey(e,x.id));add('streak'+dir,x.name+' reaches '+n+' consecutive '+(dir>0?'wins':'losses'),Math.max(.01,Math.pow(dir>0?q:1-q,n)),dir,'Streak rarity estimate from smoothed pre-day win rate')}}
 }else if(ps.length>=2)add('draw',ps.map(x=>x.name).join(' vs ')+' — '+(i<0&&e.group?'no winner':'draw'),.5,0,'No directional result',e.detail||score);
 else if(e.headline)add('report',e.headline,.5,0,'Result without structured outcome');
 for(const [j,p] of (e.bad||[]).entries())add('bad'+j,p.name+' '+p.why,.10,-1,'Editorial prior for explicit adverse outcome');
 const ms=[];
 for(const [j,m] of e.metrics.entries()){const hist=metricHistory(h,e,m),high=tail(hist,m.v,!m.invert,m.prior??.5),low=m.low?tail(hist,m.v,!!m.invert,m.lowPrior??.5):1,d=high<=low?1:-1,p=Math.min(high,low);if(p>.40)continue;ms.push({j,m,p,d,why:hist.length?'Prior-day '+m.metric+' distribution ('+hist.length+' samples; smoothed)':'Provisional '+m.metric+' prior'})}
 ms.sort((a,b)=>a.p-b.p||a.j-b.j).slice(0,6).forEach(({j,m,p,d,why})=>add('metric'+j,m.name+' posts '+m.v+(m.unit?' '+m.unit:'')+' in '+m.metric,p,d,why));
 return out;
}
function learn(h,e){const i=winIndex(e),ps=e.people||[];if(i>=0&&ps.length>=2)ps.forEach((p,j)=>{let k=histKey(e,p.id),a=h.records.get(k)||[0,0];a[j===i?0:1]++;h.records.set(k,a);if(!e.group){const d=j===i?1:-1,old=h.streaks.get(k)||0;h.streaks.set(k,old*d>0?old+d:d)}});if(i<0&&!e.group)for(const p of ps)h.streaks.set(histKey(e,p.id),0);if(e.score?.length===2&&!e.group){let a=h.margins.get(e.k)||[];a.push(Math.abs(e.score[0]-e.score[1]));h.margins.set(e.k,a)}for(const m of e.metrics){for(const k of [e.k+'|'+m.metric,e.k+'|'+m.metric+'|'+m.id]){let a=h.metrics.get(k)||[];a.push(m.v);h.metrics.set(k,a)}}}
function edition(w,date){const n=w.news;if(!n||date<n.from||date>w.date)return null;return date===w.date?n.draft:n.editions[date]||{date,stories:[],sourceIds:[],sealed:true}}
function sync(w){
 if(!w)return;const n=w.news||(w.news={version:1,from:w.start,sealedThrough:C.addDays(w.start,-1),editions:{},draft:null,late:{}});
 const past=new Set(vals(n.editions).flatMap(ed=>ed.sourceIds)), old=new Set(n.draft?.sourceIds||[]), groups=new Map();
 for(const e of extract(w)){let d=n.late[e.id]||e.date;if(!past.has(e.id)&&d<=n.sealedThrough){d=old.has(e.id)&&n.draft.date>n.sealedThrough?n.draft.date:w.date;n.late[e.id]=d}if(!groups.has(d))groups.set(d,[]);groups.get(d).push(e)}
 const h=history(),previous=n.draft;for(const d of [...new Set([...groups.keys(),w.date,...(previous?[previous.date]:[])])].sort()){const events=groups.get(d)||[];if(d>n.sealedThrough){const ids=events.map(e=>e.id),missing=previous?.date===d?previous.sourceIds.filter(id=>!ids.includes(id)):[],items=[...events.flatMap(e=>stories(e,h)),...(previous?.date===d?previous.stories.filter(s=>missing.includes(s.sourceId)):[])].sort(compare),ed={date:d,sealed:d<w.date,sourceIds:[...ids,...missing],stories:items,reports:{...Object.fromEntries(missing.map(id=>[id,previous?.reports?.[id]]).filter(x=>x[1])),...Object.fromEntries(events.map(e=>[e.id,report(e,h)]))}};if(d===w.date)n.draft=ed;else if(ed.sourceIds.length)n.editions[d]=ed}for(const e of events)learn(h,e)}
 n.sealedThrough=C.addDays(w.date,-1);return n;
}
function validate(w){const n=w.news;if(!n)return true;let valid=e=>e&&C.validDate(e.date)&&Array.isArray(e.sourceIds)&&Array.isArray(e.stories)&&e.stories.every(s=>typeof s.id==='string'&&typeof s.headline==='string'&&typeof s.rating==='number'&&s.rating>=.5&&s.rating<=1.5);return n.version===1&&n.from===w.start&&C.validDate(n.sealedThrough)&&n.sealedThrough<=w.date&&n.editions&&n.late&&Object.entries(n.editions).every(([d,e])=>d===e.date&&d<=n.sealedThrough&&valid(e))&&(!n.draft||valid(n.draft))}
root.SGENews={rating,compare,extract,sync,edition,validate,report};
})(globalThis);
