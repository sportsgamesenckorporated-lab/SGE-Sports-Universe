/* Calendar adapter for the actual World Cup Soccer Alpha 0.8.0 replay engine. */
(function(){
const C=SGECore,els=new Map(),mockDoc={getElementById(id){if(!els.has(id))els.set(id,{value:'',style:{},options:[],innerHTML:'',textContent:''});return els.get(id)},querySelectorAll(){return[]}};
let simDate=null;
const R=SGESoccerRuntime({headless:true,window:{},document:mockDoc,storage:{getItem(){return null},setItem(){}},date:()=>simDate});
const comps=s=>s.db.competitions,copy=C.clone;
function create(w){const s=R.fresh();return {date:w.date,db:s.db,live:null,tracked:{[s.db.activeCompetition]:w.date},imported:false}}
function validate(s,w){return !!s&&s.date===w.date&&s.db&&s.db.competitions&&s.db.players&&s.db.records&&typeof s.db.activeCompetition==='string'&&!!s.db.competitions[s.db.activeCompetition]&&s.tracked&&Object.entries(s.tracked).every(([k,v])=>!!s.db.competitions[k]&&C.validDate(v))&&Object.values(s.db.competitions).every(c=>typeof c.name==='string'&&Array.isArray(c.matches)&&c.matches.every(m=>typeof m.h==='string'&&typeof m.a==='string'&&Number.isFinite(m.hs)&&Number.isFinite(m.as))&&c.tournament&&c.tournament.completed)&&(!s.live||(s.live.match&&!s.live.match.done&&Array.isArray(s.live.deck)&&Number.isInteger(s.live.pos)))}
function setTracking(s,id,on){const c=comps(s)[id];if(!c||c.type==='FRIENDLY')throw Error('Select a scheduled competition.');if(on){if(!s.tracked[id])s.tracked[id]=s.date}else delete s.tracked[id]}
function fixtureDate(anchor,f,info){const regular=info.regular,dated=regular.filter(x=>C.validDate(x.date));let start=dated.length?dated.map(x=>x.date).sort()[0]:null;
 if(start&&C.validDate(f.date))return C.addDays(anchor,Math.max(0,Math.round((Date.parse(f.date)-Date.parse(start))/86400000)));
 const last=dated.length?Math.max(...dated.map(x=>Math.round((Date.parse(x.date)-Date.parse(start))/86400000))):Math.max(0,...regular.map(x=>((x.matchday||x.round||1)-1)*7));
 if(f.postseason){const stage=String(f.stage||'').toLowerCase();let n=stage.includes('wild')?0:stage.includes('round one')||stage.includes('play-off')||stage.includes('playoff')?1:stage.includes('conference semifinals')||stage.includes('16')?2:stage.includes('conference finals')||stage.includes('quarter')?3:stage.includes('semi')?4:stage.includes('final')?5:2;return C.addDays(anchor,last+7+n*14+((f.game||1)-1)*4)}
 if(['R32','R16','QF','SF','THIRD','FINAL'].includes(f.stage)){let n=['R32','R16','QF','SF','THIRD','FINAL'].indexOf(f.stage);return C.addDays(anchor,last+4+n*4)}
 return C.addDays(anchor,((f.matchday||f.round||1)-1)*7);
}
function resultEvent(s,c,m,i){const f=m.scheduled;const date=C.validDate(m.hubDate)?m.hubDate:s.date;return {id:'soccer:'+c.id+':result:'+i,sport:'soccer',source:'engine',date,title:m.h+' vs. '+m.a,venue:c.name,status:'completed',result:m.hs+'–'+m.as+(m.shootout?' · pens '+m.shootout.h+'–'+m.shootout.a:'')+(m.winner?' · '+m.winner+' advances':''),legacyDate:!m.hubDate||!!m.hubDateEstimated}}
function events(s){R.restore(s);const all=[];for(const c of [...Object.values(comps(s)),...Object.values(s.db.retiredCompetitions||{})]){(c.matches||[]).forEach((m,i)=>{if(m.done!==false)all.push(resultEvent(s,c,m,i))})}
 for(const [id,anchor] of Object.entries(s.tracked)){const c=comps(s)[id];if(!c)continue;const info=R.inspect(id),seen=new Set();for(const f of [...info.regular,...info.extra]){if(!f.home||!f.away||c.tournament.completed[f.id]||seen.has(String(f.id)))continue;seen.add(String(f.id));all.push({id:'soccer:'+id+':'+f.id,sport:'soccer',source:'engine',date:fixtureDate(anchor,f,info),title:f.home+' vs. '+f.away,venue:c.name,status:s.live?.match?.scheduled?.id===f.id&&s.db.activeCompetition===id?'in-progress':'scheduled',result:''})}}
 return all}
function summary(s){return {athletes:R.teamCount,completed:[...Object.values(comps(s)),...Object.values(s.db.retiredCompetitions||{})].reduce((n,c)=>n+c.matches.length,0),competitions:Object.keys(comps(s)).length,tracked:Object.keys(s.tracked).length}}
function advance(s,target,simulate){if(s.live)throw Error('Finish or discard the in-progress soccer match before advancing.');if(!simulate){s.date=target;return 0}R.restore(s);const original=s.db.activeCompetition;let n=0,lastSimDate=s.date;
 while(true){let due=null;for(const [id,anchor] of Object.entries(s.tracked)){let info=R.inspect(id);if(!info.next)continue;let date=fixtureDate(anchor,info.next,info);if(date<=target&&(!due||date<due.date))due={id,date}}
 if(!due)break;if(n>=350)throw Error('More than 350 soccer fixtures due; advance in shorter intervals.');simDate=due.date<lastSimDate?lastSimDate:due.date;lastSimDate=simDate;R.simulate(due.id);n++}
 R.select(original);const snap=R.snapshot();s.db=snap.db;s.live=null;s.date=target;return n}
function importBackup(w,d){if(d.format!=='SGE_SEASONS_1'||!d.database?.competitions)throw Error('Choose an SGE Soccer seasons backup.');const s={date:w.date,db:copy(d.database),live:null,tracked:{},imported:true};if(!validate(s,w))throw Error('Invalid soccer backup structure.');if(comps(s)[s.db.activeCompetition].type!=='FRIENDLY')s.tracked[s.db.activeCompetition]=w.date;for(const c of [...Object.values(comps(s)),...Object.values(s.db.retiredCompetitions||{})])for(const m of c.matches||[])if(!C.validDate(m.hubDate)){m.hubDate=w.date;m.hubDateEstimated=true}return s}
C.register('soccer',{create,validate,advance,events,summary,setTracking,importBackup});
})();
