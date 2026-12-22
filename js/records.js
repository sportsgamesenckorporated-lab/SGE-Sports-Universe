/* SGE Records Center — calculated from completed original engine results; no writes. */
(function(root){
'use strict';
const C=root.SGECore,arr=x=>Array.isArray(x)?x:[],vals=x=>Object.values(x||{}),finite=Number.isFinite;
const person=(id,name)=>({id:String(id),name:String(name||id)}),key=(...x)=>JSON.stringify(x);
const groups=new Set(['golf','motorsport','athletics','olympics']);
function extract(w){
 const out=[],seen=new Set();
 function add(k,id,date,context,people,score,options={}){
  const eventId=k+':'+id;if(seen.has(eventId))return;seen.add(eventId);
  const valid=C.validDate(date),estimated=!valid||!!options.estimated||date<w.start||date>w.date;
  date=!valid?w.start:date<w.start?w.start:date>w.date?w.date:date;
  const rows=people.map((p,i)=>({...p,score:finite(score?.[i])?score[i]:null})),metrics=[];
  const e={id:eventId,sport:k,date,estimated,context:String(context||'Exhibition'),competition:options.competition||'exhibition',group:groups.has(k),rows,metrics,title:!!options.title,result:String(options.result||''),winners:arr(options.winners).filter(i=>Number.isInteger(i)&&i>=0&&i<rows.length),rank:arr(options.rank).filter(i=>Number.isInteger(i)&&i>=0&&i<rows.length),draw:!!options.draw,manual:!!options.manual};
  const metric=(label,p,v,unit='',low=false,additive=false,scope='')=>{if(finite(v)&&v>0&&p)metrics.push({label,holder:p.name,holderId:p.id,value:v,unit,low,additive,scope})};
  if(!e.group&&rows.length===2&&rows.every(r=>r.score!==null)&&!['boxing','mma'].includes(k)){const label={football:'Team points',basketball:'Team points',baseball:'Team runs',soccer:'Team goals',hockey:'Team goals',tennis:'Sets won'}[k];if(label)rows.forEach(r=>metric(label,r,r.score,'',false,true,options.scope));if(k!=='tennis'&&rows[0].score!==rows[1].score){const i=rows[0].score>rows[1].score?0:1;metric('Largest score margin',rows[i],Math.abs(rows[0].score-rows[1].score),'',false,false,options.scope)}}
  out.push(e);return {e,metric}
 }
 const scoreOutcome=s=>s?.length===2&&s.every(finite)?{winners:s[0]===s[1]?[]:[s[0]>s[1]?0:1],draw:s[0]===s[1]}:{winners:[],draw:false};
 for(const k of ['football','basketball']){
  const mod=w.modules[k];if(!mod)continue;const T=(k==='football'?root.DTFEngine:root.SGEBBEngine)?.T;
  function game(g,context,competition,title){if(!g?.done)return;const p=[g.road,g.home].map(id=>person(id,T?.get(id)?.name)),scope=g.league||T?.get(g.road)?.league||T?.get(g.road)?.set||'';
   const x=add(k,g.id, g.date,context,p,g.score,{...scoreOutcome(g.score),competition,title,scope});if(!x)return;
   if(k==='basketball')arr(g.players).forEach((stats,i)=>Object.entries(stats||{}).forEach(([name,r])=>{const player=person(key(p[i].id,name),name+' · '+p[i].name);for(const [label,v] of [['Player points',r.pts],['Player rebounds',(r.orb||0)+(r.drb||0)+(r.suppOrb||0)],['Player assists',r.ast],['Player steals',r.stl],['Player blocks',r.blk],['Player three-pointers',r.threeM]])x.metric(label,player,v,'',false,true,scope)}));
   else{const totals=new Map();for(const a of arr(g.events)){const team=T?.get(a.team)?.name||a.team;const player=a.player?person(key(a.team,a.player),a.player+' · '+team):null;if(player&&(/TD/.test(a.type||'')||a.type==='FG')&&Number.isFinite(a.yards))x.metric('Longest '+(a.type==='TD PASS'?'TD reception':a.type==='TD RUN'?'TD run':a.type==='FG'?'field goal':'scoring return'),player,a.yards,'yd',false,false,scope);for(const [name,label] of [[a.player,/TD/.test(a.type||'')?'Player touchdowns':a.type==='FG'?'Player field goals made':null],[a.passer,a.type==='TD PASS'?'Player TD passes':null]])if(name&&label){const pp=person(key(a.team,name),name+' · '+team),id=key(label,pp.id),t=totals.get(id)||{label,pp,n:0};t.n++;totals.set(id,t)}}for(const t of totals.values())x.metric(t.label,t.pp,t.n,'',false,true,scope)}
  }
  for(const g of arr(mod.exhibitions))game(g,'Exhibition','exhibition',false);
  for(const s of arr(mod.seasons))for(const f of arr(s.fixtures))game(f.game,s.name,s.id,/championship/i.test(f.stage||''));
 }
 const soccer=w.modules.soccer;
 if(soccer)for(const c of [...vals(soccer.db?.competitions),...vals(soccer.db?.retiredCompetitions)])arr(c.matches).forEach((g,i)=>{if(g.done===false||!g.h||!g.a||!finite(g.hs)||!finite(g.as))return;const p=[person(g.h),person(g.a)],winner=p.findIndex(r=>r.id===g.winner),scope=c.type||'';const x=add('soccer',c.id+':'+i,g.hubDate,c.name,p,[g.hs,g.as],{...(winner>=0?{winners:[winner]}:scoreOutcome([g.hs,g.as])),competition:c.id,estimated:g.hubDateEstimated,title:/^FINAL$|MLS CUP|UCL FINAL/i.test(g.scheduled?.stage||''),scope,result:g.shootout?'Penalty shootout':''});if(!x)return;p.forEach((r,j)=>x.metric('Team shots',r,j?g.ashot:g.hshot,'',false,true,scope));
 const stats=new Map(),get=(team,name)=>{const id=key(team,name);if(!stats.has(id))stats.set(id,{p:person(id,name+' · '+team),g:0,a:0,eg:0,ea:0});return stats.get(id)};
 for(const r of vals(g.gamePlayers))if(r?.name&&r.team){const t=get(r.team,r.name);t.g=Number(r.g)||0;t.a=Number(r.a)||0}
 for(const r of arr(g.events))if(r?.team&&r.sc&&(r.kind==='GOAL'||Object.prototype.hasOwnProperty.call(r,'ast'))){get(r.team,r.sc).eg++;if(r.ast&&r.ast!==r.sc)get(r.team,r.ast).ea++}
 for(const r of stats.values()){x.metric('Player goals',r.p,Math.max(r.g,r.eg),'',false,true,scope);x.metric('Player assists',r.p,Math.max(r.a,r.ea),'',false,true,scope)}
 });
 const u=w.modules.boxing?.universes?.[0];if(u){const matches=new Map(arr(u.schedule).map(m=>[String(m.id),m]));
 for(const b of root.SGEBoxingStats.bouts(u)){const m=matches.get(b.id),p=[b.red,b.blue].map(id=>person(id,u.fighters[id]?.profile?.name)),context=u.divisions?.[b.division]||b.division||'Unknown division',x=add('boxing',b.id,b.date,context,p,null,{competition:b.division,title:!!m?.title,winners:b.winner===null?[]:[b.winner],draw:b.category==='draw',result:b.method+' · R'+(b.round??'?')});if(!x)continue;if(b.winner!==null){const winner=p[b.winner];x.metric('Bout wins',winner,1,'',false,true,context);if(['ko','tko'].includes(b.category)){x.metric('Stoppage wins',winner,1,'',false,true,context);x.metric(b.category.toUpperCase()+' wins',winner,1,'',false,true,context);x.metric('Earliest stoppage round',winner,b.round,'round',true,false,context)}}}}
 for(const k of root.SGEExtra?.kinds||[]){
 const mod=w.modules[k];if(!mod)continue;
 function game(g,context,competition,title){if(!g?.done)return;const p=arr(g.people).map(r=>person(r.id,r.name)),d=g.detail||{},rank=arr(g.ranking),wi=p.findIndex(r=>r.id===g.winner),winners=arr(d.coWinners).length?d.coWinners:wi>=0?[wi]:rank.length?[rank[0]]:[],x=add(k,g.id,g.date,context,p,g.score,{competition,title,winners,rank,draw:k==='mma'&&/draw/i.test(g.method||g.result),result:g.result});if(!x)return;
 p.forEach((r,i)=>{
 if(k==='baseball'){for(const [field,label] of Object.entries({H:'Team hits',HR:'Team home runs',BB:'Team walks',K:'Team batting strikeouts'}))x.metric(label,r,d.stats?.[i]?.[field],'',false,true)}
 if(k==='hockey')x.metric('Team shots',r,d.shots?.[i],'',false,true);
 if(k==='tennis'){const games=arr(d.sets).reduce((sum,set)=>sum+(set[i]||0),0);x.metric('Games won in match',r,games,'',false,true)}
 if(k==='golf'&&arr(d.holes?.[i]).length===72&&!d.cut?.[i])x.metric('Lowest 72-hole total',r,g.score[i],'strokes',true);
 if(k==='motorsport'&&g.step===20)x.metric('Fastest 20-lap time',r,d.times?.[i]??g.score[i],'s',true);
 if(k==='mma'){x.metric('Strikes',r,d.strikes?.[i],'',false,true);x.metric('Takedowns',r,d.takedowns?.[i],'',false,true)}
 if(k==='athletics'){const marks=arr(d.marks?.[i]);if((g.opts?.event||'decathlon')==='decathlon'&&marks.length===10&&!d.withdrawn?.[i]&&rank.includes(i))x.metric('Decathlon total',r,g.score[i],'pts',false,false,g.opts?.scoring==='basic'?'Placement scoring':'Official scoring');
 for(const m of marks){if(!finite(m.mark)||m.mark<=0||!m.ev)continue;const track=root.SGEDecathlon?.isTrack?.(m.ev)??/^(100|400|110|1500)\b/.test(m.ev);x.metric(m.ev,r,m.mark,track?'s':'m',track)}}
 if(k==='olympics'){['Gold medals','Silver medals','Bronze medals'].forEach((label,j)=>x.metric(label,r,d.medals?.[i]?.[j],'',false,true));for(const ev of arr(d.events))if(ev.ev)x.metric(ev.ev,r,ev.marks?.[i],ev.u,ev.u==='s')}
 });
 }
 for(const g of arr(mod.exhibitions))game(g,'Exhibition','exhibition',false);
 for(const c of arr(mod.competitions))for(const f of arr(c.fixtures))game(f.game,c.name,c.id,/final|championship/i.test(f.title||f.stage||'')&&!/semi|quarter/i.test(f.title||f.stage||''));
 for(const b of arr(mod.blocks)){const x=add(k,'block:'+b.id,b.date,'Quick Play · 16-game block',[],null,{competition:'quickplay',result:'Statistical block'});if(!x)continue;for(const [i,l] of arr(b.lines).entries())for(const [stat,v] of Object.entries(l.stats||{}))if(/^(HR|H|RBI|SB|K|SO|BB)$/i.test(stat))x.metric('16-game block · '+stat,person(key(l.name,l.type),l.name),v,'',false,false,'Quick Play '+(l.type==='H'?'hitter':'pitcher'))}
 }
 for(const f of arr(w.fixtures))if(f.status==='completed')add(f.sport,'manual:'+f.id,f.date,f.venue||'Manual event',[],null,{competition:'manual',manual:true,result:f.title+' · '+f.result});
 return out.sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));
}
function filter(events,f={}){return events.filter(e=>(!f.sport||f.sport==='all'||e.sport===f.sport)&&(!f.competition||f.competition==='all'||key(e.sport,e.competition)===f.competition)&&(!f.from||e.date>=f.from)&&(!f.to||e.date<=f.to))}
function analyze(events){
 const records=new Map(),leaders=new Map(),totals=new Map();
 const get=(e,r)=>{const id=key(e.sport,r.id);if(!leaders.has(id))leaders.set(id,{id,sport:e.sport,name:r.name,group:e.group,starts:0,wins:0,losses:0,draws:0,podiums:0,nc:0,titles:0,unresolved:0,history:[]});return leaders.get(id)};
 for(const e of events){e.rows.forEach((r,i)=>{const l=get(e,r);l.starts++;const winner=e.winners.includes(i),place=e.rank.indexOf(i),result=winner?'Win':e.draw?'Draw':e.group?(place>=0?'#'+(place+1):'Unclassified'):e.winners.length?'Loss':'Unresolved';
 if(winner){l.wins++;if(e.title)l.titles++}else if(e.draw)l.draws++;else if(e.group){if(place<0)l.nc++}else if(e.winners.length)l.losses++;else l.unresolved++;
 if(e.group&&(winner||place>=0&&place<3))l.podiums++;l.history.push({date:e.date,event:e.context,opponents:e.rows.filter((_,j)=>j!==i).map(p=>p.name).join(', '),score:r.score,place:place>=0?place+1:null,result,detail:e.result,estimated:e.estimated});});
 // A record holder may tie; keep each distinct holder's most recent tie and every strict progression.
 for(const m of e.metrics){const id=key(e.sport,m.label,m.unit,m.scope,m.low),p={...m,sport:e.sport,date:e.date,context:e.context,eventId:e.id,estimated:e.estimated};let r=records.get(id);
 if(!r){r={id,sport:e.sport,label:m.label,scope:m.scope,unit:m.unit,low:m.low,best:m.value,holders:new Map(),progression:[]};records.set(id,r)}
 if(!r.holders.size||(m.low?m.value<r.best:m.value>r.best)){r.best=m.value;r.holders.clear();if(r.progression.at(-1)?.date===p.date)r.progression[r.progression.length-1]=p;else r.progression.push(p)}
 if(m.value===r.best&&!r.holders.has(m.holderId))r.holders.set(m.holderId,p);
 if(m.additive){const k=key(id,m.holderId),t=totals.get(k)||{...p,total:0,performances:0};t.total+=m.value;t.performances++;totals.set(k,t)}
 }}
 const sort=(a,b)=>a.sport.localeCompare(b.sport)||a.label.localeCompare(b.label)||a.scope.localeCompare(b.scope);
 return {events:events.length,leaders:[...leaders.values()],records:[...records.values()].map(r=>({...r,holders:[...r.holders.values()]})).sort(sort),totals:[...totals.values()].sort((a,b)=>sort(a,b)||b.total-a.total||a.holder.localeCompare(b.holder)),manual:events.filter(e=>e.manual).length,estimated:events.filter(e=>e.estimated).length};
}
root.SGERecords={extract,filter,analyze,key};
})(globalThis);
