/* Original SGE promoter engine: event cards, seeded brackets and season progression. */
(function(root){
'use strict';
const U=typeof module!=='undefined'&&module.exports?require('./universe-engine'):root.SGEUniverse;
const divisions=u=>Object.keys(U.divisionsFor(u));
function ensure(u){return u.promoter??={cards:[],tournaments:[],seasons:[],nextCard:1,nextTournament:1,nextSeason:1}}
function createCard(u,{name,date,venue,tournamentId=null,seasonId=null}){
 const p=ensure(u);if(!name?.trim()||!U.validDate(date)||date<u.date)throw Error('Enter a card name and a date on or after the universe date.');
 const c={id:u.id+'-card-'+p.nextCard++,name:name.trim().slice(0,90),date,venue:String(venue||'SGE Grand Arena').trim().slice(0,100),tournamentId,seasonId};p.cards.push(c);return c;
}
function matches(u,c){return u.schedule.filter(m=>m.cardId===c.id).sort((a,b)=>(a.cardRole==='main'?999:a.cardOrder)-(b.cardRole==='main'?999:b.cardOrder)||a.number-b.number)}
function cardStatus(u,c){const m=matches(u,c);if(c.canceled)return 'canceled';if(!m.length)return 'draft';if(m.every(x=>x.status==='completed'||x.status==='canceled'))return m.some(x=>x.status==='completed')?'completed':'canceled';if(m.some(x=>x.status==='in-progress'||x.status==='completed'))return 'in progress';return 'scheduled'}
function addBout(u,c,req){
 if(c.canceled||['completed','canceled'].includes(cardStatus(u,c)))throw Error('This card is closed.');
 const m=matches(u,c);if(m.some(x=>x.status==='completed'||x.status==='in-progress'))throw Error('A card cannot be changed once action begins.');
 const role=req.role==='main'?'main':'undercard';
 if(role==='main'&&m.some(x=>x.cardRole==='main'&&x.status!=='canceled'))throw Error('This card already has a main event.');
 return U.schedule(u,{...req,date:c.date,venue:c.venue,cardId:c.id,cardRole:role,cardOrder:m.length+1,tournamentId:c.tournamentId||req.tournamentId||null});
}
function cancelCard(u,c){if(c.tournamentId)throw Error('Cancel the tournament rather than its card.');const ms=matches(u,c);if(ms.some(m=>m.status==='completed'||m.status==='in-progress'))throw Error('Cannot cancel a card that has begun.');ms.filter(m=>m.status==='scheduled').forEach(m=>U.cancel(u,m));c.canceled=true}
function promoteMain(u,c,id){if(matches(u,c).some(m=>m.status==='completed'||m.status==='in-progress'))throw Error('Card has already begun.');if(c.tournamentId)throw Error('Tournament card roles are set by the bracket.');const m=matches(u,c).find(x=>x.id===id&&x.status==='scheduled');if(!m)throw Error('Choose a booked fight.');for(const x of matches(u,c))if(x.cardRole==='main')x.cardRole='undercard';m.cardRole='main'}
function canUse(u,f,t=null,date=u.date){return !U.booked(u,f.profile.id)&&!U.reserved(u,f.profile.id,t)&&U.careerAvailable(u,f,date)}
function available(u,d,excludeChampion=false,date=u.date){return U.rankings(u,d,true,false,date).filter(f=>canUse(u,f,null,date)&&(!excludeChampion||u.titles[d].champion!==f.profile.id))}
function rankedPair(u,d,title,date=u.date){
 const t=u.titles[d],ranked=U.contenders(u,d,date).filter(f=>canUse(u,f,null,date));
 if(title){if(t.champion!==null){const c=u.fighters[t.champion];return canUse(u,c,null,date)&&ranked.length?[c.profile.id,ranked[0].profile.id]:null}return ranked.length>=2?[ranked[0].profile.id,ranked[1].profile.id]:null}
 const pool=available(u,d,true,date);if(pool.length<2)return null;
 // Prefer fighters with fewer career bouts, then competitive Elo matchups. Avoid immediate rematches when possible.
 const games=f=>f.w+f.l+f.d;pool.sort((a,b)=>games(a)-games(b)||((a.history[0]?.date||'').localeCompare(b.history[0]?.date||''))||b.elo-a.elo);
 const a=pool[0];const prior=a.history[0]?.opponent;const o=pool.slice(1).sort((x,y)=>(x.profile.id===prior?1000:0)-(y.profile.id===prior?1000:0)||Math.abs(x.elo-a.elo)-Math.abs(y.elo-a.elo)||games(x)-games(y))[0];return[a.profile.id,o.profile.id];
}
function autoFill(u,c,{count=4,title=true,division='ALL',startOffset=0}={}){
 if(c.tournamentId)throw Error('Tournament cards are bracket controlled.');count=Math.min(10,Math.max(1,Number(count)||4));const booked=matches(u,c).filter(m=>m.status!=='canceled');if(booked.some(m=>m.status!=='scheduled'))throw Error('Card has already begun.');
 let added=[];const D=divisions(u),divs=division==='ALL'?[...D.slice(startOffset%D.length),...D.slice(0,startOffset%D.length)]:[division];let main=booked.some(m=>m.cardRole==='main');
 if(!main&&title&&booked.length<count){for(const d of divs){const pair=rankedPair(u,d,true,c.date);if(!pair||U.pending(u).some(m=>m.title&&m.division===d))continue;added.push(addBout(u,c,{division:d,red:pair[0],blue:pair[1],rounds:12,title:true,role:'main'}));main=true;break}}
 let k=0;while(booked.length+added.length<count&&k<count*divs.length*2){const d=divs[k++%divs.length],pair=rankedPair(u,d,false,c.date);if(!pair)continue;const role=main?'undercard':'main';added.push(addBout(u,c,{division:d,red:pair[0],blue:pair[1],rounds:10,title:false,role}));main=true}
 return added;
}
function simCard(u,c,engine,rng){let n=0;for(const m of matches(u,c).filter(m=>['scheduled','in-progress'].includes(m.status))){U.simulate(u,m,engine,rng);n++}return n}
function seedOrder(size){let order=[1,2];while(order.length<size){const n=order.length*2;order=order.flatMap(s=>[s,n+1-s])}return order}
function eligibleEntrants(u,d,date=u.date){return U.rankings(u,d,false,false,date).filter(f=>canUse(u,f,null,date))}
function createTournament(u,{name,division,size,entrants,date,venue,rounds=8,interval=14}){
 const p=ensure(u);size=Number(size);rounds=Number(rounds);interval=Number(interval);
 if(!name?.trim()||![4,8,16].includes(size)||!U.divisionsFor(u)[division]||!U.validDate(date)||date<u.date||![4,6,8,10,12].includes(rounds)||![7,14,28].includes(interval))throw Error('Invalid tournament setup.');
 const eligible=new Set(eligibleEntrants(u,division,date).map(f=>f.profile.id)),ids=(Array.isArray(entrants)?[...entrants]:eligibleEntrants(u,division,date).slice(0,size).map(f=>f.profile.id));
 if(ids.length!==size||new Set(ids).size!==size||!ids.every(id=>eligible.has(id)))throw Error('Choose exactly '+size+' available non-champions in the division.');
 const ranked=U.rankings(u,division,false,false,date).map(f=>f.profile.id);ids.sort((a,b)=>ranked.indexOf(a)-ranked.indexOf(b));
 const t={id:u.id+'-tournament-'+p.nextTournament++,name:name.trim().slice(0,90),division,size,entrants:ids,venue:String(venue||'SGE Grand Arena'),rounds,interval,start:date,status:'active',stages:[],winner:null,error:null};
 p.tournaments.push(t);const order=seedOrder(size).map(s=>ids[s-1]);makeStage(u,t,order,date);return t;
}
function stageName(n){return n===2?'Final':n===4?'Semifinals':n===8?'Quarterfinals':'Round of '+n}
function safeDate(u,ids,date){return ids.reduce((d,id)=>{const r=U.careerReady(u,u.fighters[id]);return r>d?r:d},date)}
function makeStage(u,t,ids,date){date=safeDate(u,ids,date);
 const stage={number:t.stages.length+1,name:stageName(ids.length),date,nodes:[]};t.stages.push(stage);
 const c=createCard(u,{name:t.name+' • '+stage.name,date,venue:t.venue,tournamentId:t.id});
 for(let i=0;i<ids.length;i+=2){const node={id:t.id+'-r'+stage.number+'-m'+(i/2+1),red:ids[i],blue:ids[i+1],winner:null,matches:[]};stage.nodes.push(node);
  const m=addBout(u,c,{division:t.division,red:node.red,blue:node.blue,rounds:t.rounds,title:false,role:i===ids.length-2?'main':'undercard',tournamentNode:node.id});node.matches.push(m.id)
 }
 return stage;
}
function onComplete(u,m,b){
 if(!m.tournamentId)return;const t=ensure(u).tournaments.find(x=>x.id===m.tournamentId);if(!t||t.status!=='active')return;
 const st=t.stages.find(s=>s.nodes.some(n=>n.id===m.tournamentNode)),node=st?.nodes.find(n=>n.id===m.tournamentNode);if(!node||node.winner!==null)return;
 try{
  if(b.result.winner===null){
   const date=safeDate(u,[node.red,node.blue],U.nextDay(u.date,t.interval)),c=createCard(u,{name:t.name+' • Draw rematch',date,venue:t.venue,tournamentId:t.id});
   const replay=addBout(u,c,{division:t.division,red:node.red,blue:node.blue,rounds:t.rounds,title:false,role:'main',tournamentNode:node.id});node.matches.push(replay.id);return;
  }
  node.winner=b.result.winner===0?m.red:m.blue;
  if(st.nodes.every(n=>n.winner!==null)){
   const ids=st.nodes.map(n=>n.winner);
   if(ids.length===1){t.status='completed';t.winner=ids[0];t.end=u.date}
   else makeStage(u,t,ids,U.nextDay(u.date,t.interval))
  }
 }catch(e){t.error=e.message}
}
function cancelTournament(u,t){if(t.status!=='active')throw Error('Tournament is not active.');const pending=U.pending(u).filter(m=>m.tournamentId===t.id);if(pending.some(m=>m.status==='in-progress'))throw Error('Finish the in-progress tournament fight before canceling.');for(const m of pending)U.cancel(u,m,true);t.status='canceled';t.end=u.date}
function createSeason(u,{name,start,weeks=12,cadence=14,cardSize=4,title=true,division='ALL',venue}){
 const p=ensure(u);weeks=Number(weeks);cadence=Number(cadence);cardSize=Number(cardSize);
 if(!name?.trim()||!U.validDate(start)||start<u.date||![4,8,12,26,52].includes(weeks)||![7,14,28].includes(cadence)||!Number.isInteger(cardSize)||cardSize<1||cardSize>8||!['ALL',...divisions(u)].includes(division))throw Error('Invalid season setup.');
 if(p.seasons.some(s=>s.status==='active'))throw Error('Finish or stop the active season first.');
 const s={id:u.id+'-season-'+p.nextSeason++,name:name.trim().slice(0,80),start,end:U.nextDay(start,weeks*7-1),next:start,weeks,cadence,cardSize,title:!!title,division,venue:String(venue||'SGE Grand Arena'),status:'active',events:[],skipped:0};p.seasons.push(s);return s;
}
function advanceThrough(u,target,engine,rng,limit=500){
 if(!U.validDate(target)||target<u.date)throw Error('Choose a valid date on or after the current date.');
 let fights=0;
 while(U.nextMatch(u)&&U.nextMatch(u).date<=target&&fights<limit){U.simulate(u,U.nextMatch(u),engine,rng);fights++}
 if(U.nextMatch(u)&&U.nextMatch(u).date<=target)return {fights,complete:false};
 U.advance(u,target);return {fights,complete:true};
}
function seasonStep(u,s,engine,rng){
 if(s.status!=='active')throw Error('Season not active.');
 const date=s.next;if(date>s.end){const x=advanceThrough(u,s.end,engine,rng);if(x.complete)s.status='completed';return {fights:x.fights,card:null,complete:x.complete}}
 // If a manually advanced calendar has passed the event, skip missed slots.
 if(date<u.date){s.skipped++;s.next=U.nextDay(date,s.cadence);if(s.next>s.end)s.status='completed';return{fights:0,card:null,complete:true}}
 const prior=advanceThrough(u,date,engine,rng);if(!prior.complete)return {fights:prior.fights,card:null,complete:false};
 const c=createCard(u,{name:s.name+' • Event '+(s.events.length+s.skipped+1),date,venue:s.venue,seasonId:s.id});
 const added=autoFill(u,c,{count:s.cardSize,title:s.title,division:s.division,startOffset:s.events.length+s.skipped});
 if(!added.length){c.canceled=true;s.skipped++}else s.events.push(c.id);
 const fights=added.length?simCard(u,c,engine,rng):0;s.next=U.nextDay(date,s.cadence);
 if(s.next>s.end){const end=advanceThrough(u,s.end,engine,rng);if(end.complete)s.status='completed';return {fights:prior.fights+fights+end.fights,card:c,complete:end.complete}}
 return {fights:prior.fights+fights,card:c,complete:true};
}
function runSeason(u,s,engine,rng){let events=0,fights=0;while(s.status==='active'&&events<60){const r=seasonStep(u,s,engine,rng);events++;fights+=r.fights;if(!r.complete)break}return{events,fights,status:s.status}}
function stopSeason(s){if(s.status!=='active')throw Error('Season is not active.');s.status='stopped'}
U.setCompletionHook(onComplete);
const api={ensure,createCard,matches,cardStatus,addBout,cancelCard,promoteMain,autoFill,simCard,available,rankedPair,seedOrder,eligibleEntrants,createTournament,cancelTournament,createSeason,seasonStep,runSeason,stopSeason,advanceThrough};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.SGEPromoter=api;
})(typeof globalThis!=='undefined'?globalThis:this);
