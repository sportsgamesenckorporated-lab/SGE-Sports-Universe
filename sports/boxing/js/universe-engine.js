/* Original SGE Boxing Universe logic. Independent of DOM and storage. */
(function(root){
'use strict';
const Elo=typeof module!=='undefined'&&module.exports?require('./elo-engine'):root.SGEElo;
const divisions={HW:'Heavyweight',MW:'Middleweight',WW:'Welterweight',LW:'Lightweight',FW:'Featherweight'};
const divisionsFor=u=>u?.divisions||divisions;const titleName=(u,d)=>u.titles[d]?.label||'SGE '+(divisionsFor(u)[d]||d)+' Championship';const copy=o=>JSON.parse(JSON.stringify(o));let completionHook=null,careerHook=null,worldHook=null;function setWorldHook(hook){worldHook=hook}function setCompletionHook(fn){completionHook=fn}function setCareerHook(hook){careerHook=hook}function careerAvailable(u,f,date=u.date){return !careerHook||careerHook.available(u,f,date)}function careerReady(u,f){return careerHook?careerHook.ready(u,f):u.date}function reserved(u,id,tournamentId=null){return (u.promoter?.tournaments||[]).some(t=>t.status==='active'&&t.id!==tournamentId&&t.entrants.includes(id))}
const validDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
const nextDay=(s,days=7)=>new Date(Date.parse(s+'T00:00:00Z')+days*86400000).toISOString().slice(0,10);
const freshCareer=()=>({w:0,l:0,d:0,ko:0,lossKO:0,titleWins:0,titleDefenses:0,punches:0,landed:0,knockdowns:0,history:[]});
function create(name,date,boxers,id,classes=divisions){
 if(!name.trim()||!validDate(date))throw Error('Enter a universe name and valid starting date.');
 const fighters={};for(const f of boxers){
  const eligible=f.division.split('-').filter(v=>classes[v]), division=eligible[0]||Object.keys(classes)[0];
  const avg=Object.values(f.ratings).reduce((a,b)=>a+b,0)/Object.keys(f.ratings).length;
  fighters[f.id]={profile:copy(f),division,eligible:eligible.length?eligible:[division],elo:Math.round(1500+(avg-80)*12),...freshCareer()};
 }
 return {id,name:name.trim().slice(0,80),date,createdDate:date,divisions:copy(classes),fighters,titles:Object.fromEntries(Object.keys(classes).map(d=>[d,{champion:null,lineage:[]}])),schedule:[],archive:[],nextId:1};
}
function record(f){return f.w+'–'+f.l+'–'+f.d}
function rankings(u,d,includeChampion=false,includeRetired=false,date=u.date){
 const champ=u.titles[d]?.champion;
 return Object.values(u.fighters).filter(f=>f.division===d&&(includeRetired||!f.evolution?.retired)&&(includeChampion||f.profile.id!==champ)).map(f=>({f,score:Elo.score(u,f,date)})).sort((a,b)=>b.score-a.score||b.f.elo-a.f.elo||b.f.w-a.f.w||b.f.ko-a.f.ko||a.f.profile.name.localeCompare(b.f.profile.name)).map(r=>r.f);
}
function pending(u){return u.schedule.filter(x=>x.status==='scheduled'||x.status==='in-progress').sort((a,b)=>a.date.localeCompare(b.date)||((a.cardRole==='main'?1:0)-(b.cardRole==='main'?1:0))||a.number-b.number)}
function booked(u,id){return pending(u).some(m=>m.red===id||m.blue===id)}
function contenders(u,d,date=u.date){return rankings(u,d,false,false,date).slice(0,15)}
function titleEligible(u,d,a,b,date=u.date){
 const c=u.titles[d]?.champion,ranked=new Set(contenders(u,d,date).map(f=>f.profile.id));
 return c===null?ranked.has(a)&&ranked.has(b):(a===c&&ranked.has(b))||(b===c&&ranked.has(a));
}
function schedule(u,req){
 const {division:d,red:a,blue:b,date,venue}=req,t=!!req.title,r=t?12:Number(req.rounds);
 if(!divisionsFor(u)[d]||!u.fighters[a]||!u.fighters[b]||a===b)throw Error('Choose two different boxers.');
 if(u.fighters[a].division!==d||u.fighters[b].division!==d)throw Error('Both boxers must belong to the selected division.');
 if(!validDate(date)||date<u.date)throw Error('Choose a date on or after the universe calendar date.');
 if(![4,6,8,10,12].includes(r))throw Error('Invalid round count.');
 if(!careerAvailable(u,u.fighters[a],date)||!careerAvailable(u,u.fighters[b],date))throw Error('A fighter is retired or on mandatory recovery until after this date.');
 if(reserved(u,a,req.tournamentId)||reserved(u,b,req.tournamentId))throw Error('A boxer is reserved for an active tournament.');
 if(booked(u,a)||booked(u,b))throw Error('A boxer already has a scheduled or in-progress bout.');
 if(t&&!titleEligible(u,d,a,b,date))throw Error('Title bouts require the champion and a top-15 challenger, or two top-15 contenders for a vacant title.');
 if(t&&pending(u).some(m=>m.title&&m.division===d))throw Error('A title bout is already scheduled in this division.');
 const number=u.nextId++;
 const match={id:u.id+'-bout-'+number,number,division:d,red:a,blue:b,date,venue:String(venue||'SGE Grand Arena').trim().slice(0,100),title:t,rounds:r,status:'scheduled',result:null,cardId:req.cardId||null,cardRole:req.cardRole||null,cardOrder:req.cardOrder||0,tournamentId:req.tournamentId||null,tournamentNode:req.tournamentNode||null};
 u.schedule.push(match);return match;
}
function nextMatch(u){return pending(u)[0]||null}
function canPlay(u,m){
 if(!m||!['scheduled','in-progress'].includes(m.status))throw Error('Bout is not pending.');
 const next=nextMatch(u);if(next&&m.date>next.date)throw Error('Complete or cancel the earlier scheduled bouts first.');
 if(m.cardRole==='main'&&m.cardId&&pending(u).some(x=>x.cardId===m.cardId&&x.id!==m.id&&x.cardRole!=='main'))throw Error('Complete the undercard before the main event.');
 if(m.status==='scheduled'&&(!careerAvailable(u,u.fighters[m.red],m.date)||!careerAvailable(u,u.fighters[m.blue],m.date)))throw Error('A booked fighter is unavailable.');
 if(m.date<u.date)throw Error('This event is behind the universe calendar.');
 if(m.status==='scheduled'&&m.title&&!titleEligible(u,m.division,m.red,m.blue,m.date))throw Error('Championship eligibility changed. Cancel and rebook the title fight.');
 return true;
}
function advance(u,target){const n=nextMatch(u);if(!validDate(target)||target<u.date)throw Error('Calendar cannot move backwards.');if(n&&target>n.date)throw Error('Complete the scheduled fights before advancing past '+n.date+'.');u.date=target;if(careerHook)careerHook.calendar(u);if(worldHook)worldHook.calendar(u);return target}
function begin(u,m,engine,tactics=['Balanced','Balanced']){
 canPlay(u,m);advance(u,m.date);
 if(m.status==='in-progress'&&m.live)return copy(m.live);
 const fs=[u.fighters[m.red],u.fighters[m.blue]].map(x=>({...copy(x.profile),division:x.division,ratings:careerHook?careerHook.ratings(u,x,m.date):copy(x.profile.ratings),careerAge:careerHook?careerHook.age(u,x,m.date):null}));
 let b=engine.newBout(fs,m.rounds,m.id,tactics);b.venue=m.venue;b.universeId=u.id;b.scheduledId=m.id;b.universeDate=m.date;b.titleFight=m.title;b.championship=m.title?titleName(u,m.division):null;b.division=m.division;b.cardId=m.cardId||null;b.cardRole=m.cardRole||null;b.tournamentId=m.tournamentId||null;b.cardName=u.promoter?.cards.find(c=>c.id===m.cardId)?.name||null;b.tournamentName=u.promoter?.tournaments.find(t=>t.id===m.tournamentId)?.name||null;
 b.events.unshift({round:1,exchange:0,text:(m.title?titleName(u,m.division)+'! ':'Opening bell! ')+fs[0].name+' faces '+fs[1].name+'.'});
 m.status='in-progress';m.live=copy(b);return b;
}
function sync(u,b){const m=u.schedule.find(x=>x.id===b.scheduledId);if(m&&m.status==='in-progress'&&b.status==='live')m.live=copy(b)}
function changeTitle(u,d,w,date,reason){
 const t=u.titles[d];if(t.champion===w)return;
 const prior=t.lineage[t.lineage.length-1];if(prior&&!prior.end){prior.end=date;prior.endReason=reason}
 t.champion=w;if(w!==null)t.lineage.push({fighter:w,start:date,end:null,defenses:0,retentions:0,reason});
}
function complete(u,b){
 const m=u.schedule.find(x=>x.id===b.scheduledId);
 if(!m||b.universeId!==u.id||b.status!=='finished'||!b.result||b.fighters[0].id!==m.red||b.fighters[1].id!==m.blue)throw Error('Invalid completed universe bout.');
 if(m.status==='completed')return m;
 if(m.status!=='in-progress')throw Error('Bout was not started.');
 const fs=[u.fighters[m.red],u.fighters[m.blue]],r=b.result,w=r.winner;
 const calc=Elo.calc(u,fs,r,m.title),delta=calc.deltas[0],oldRank=fs.map(f=>Elo.breakdown(u,f,m.date));fs[0].elo=calc.post[0];fs[1].elo=calc.post[1];
 const stopped=['KO','TKO'].includes(r.method);
 fs.forEach((f,i)=>{if(w===null)f.d++;else if(i===w){f.w++;if(stopped)f.ko++}else{f.l++;if(stopped)f.lossKO++}
 const s=b.s[i];f.punches+=s.thrown||0;f.landed+=s.landed||0;f.knockdowns+=b.s[1-i].kd||0;
 f.history.unshift({id:m.id,date:m.date,division:m.division,opponent:fs[1-i].profile.id,result:w===null?'D':i===w?'W':'L',method:r.method,round:r.round,title:m.title,eloDelta:calc.deltas[i],...(calc.version===2?{eloModel:2,eloBefore:calc.pre[i],eloAfter:calc.post[i],eloExpected:calc.expected[i],eloK:calc.k}:{})})});
 let titleEvent='';if(m.title){
  const t=u.titles[m.division],winner=w===null?null:fs[w].profile.id;
  if(winner===null){if(t.champion!==null){const reign=t.lineage[t.lineage.length-1];reign.retentions++;titleEvent='Champion retains on a draw'}else titleEvent='Title remains vacant after draw'}
  else if(t.champion===winner){t.lineage[t.lineage.length-1].defenses++;t.lineage[t.lineage.length-1].retentions++;fs[w].titleDefenses++;titleEvent='Successful title defense'}
  else{const was=t.champion;changeTitle(u,m.division,winner,m.date,was===null?'Won vacant title':'Won title from '+u.fighters[was].profile.name);fs[w].titleWins++;titleEvent='New '+titleName(u,m.division)+' champion'}
 }
 if(calc.version===2)b.eloChange={...calc,rankBefore:oldRank,rankAfter:fs.map(f=>Elo.breakdown(u,f,m.date))};
 m.status='completed';m.result={winner:w,method:r.method,round:r.round,titleEvent,eloDelta:delta,...(calc.version===2?{eloModel:2}: {})};delete m.live;
 b.titleEvent=titleEvent;if(careerHook)careerHook.afterFight(u,m,b);u.archive.unshift(copy(b));if(completionHook)completionHook(u,m,b);if(careerHook)careerHook.calendar(u);if(worldHook)worldHook.afterFight(u,m,b);return m;
}
function simulate(u,m,engine,rng){let b=begin(u,m,engine);engine.simulate(b,rng);complete(u,b);return b}
function cancel(u,m,allowTournament=false){if(m.tournamentId&&!allowTournament)throw Error('Cancel the tournament to cancel its bracket fights.');if(m.status!=='scheduled')throw Error('Only an unstarted scheduled bout can be canceled.');m.status='canceled';return m}
function vacate(u,d){const t=u.titles[d];if(t.champion===null)throw Error('The title is already vacant.');if(pending(u).some(m=>m.division===d&&m.title))throw Error('Complete or cancel the scheduled title bout before vacating.');changeTitle(u,d,null,u.date,'Vacated')}
function move(u,id,d){const f=u.fighters[id];if(f?.evolution?.retired)throw Error('Retired fighters cannot change divisions.');if(!f||!f.eligible.includes(d))throw Error('Fighter is not eligible in that division.');if(reserved(u,id))throw Error('Fighter is reserved for an active tournament.');if(booked(u,id))throw Error('Complete or cancel the boxer’s pending bout first.');if(u.titles[f.division].champion===id)throw Error('Vacate the championship before moving divisions.');f.division=d}
const api={divisions,divisionsFor,titleName,create,rankings,contenders,titleEligible,schedule,pending,nextMatch,begin,sync,complete,simulate,cancel,advance,nextDay,vacate,move,record,booked,validDate,reserved,setCompletionHook,setCareerHook,setWorldHook,careerAvailable,careerReady};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.SGEUniverse=api;
})(typeof globalThis!=='undefined'?globalThis:this);
