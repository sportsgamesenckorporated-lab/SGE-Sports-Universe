/* Source-based Decathlon Strategy: original 100 FAC cards, historical anchors and v2.2 rules. */
(function(root){
'use strict';
const D=root.SGEExtraData,A=root.SGEDecathlonData,events=D.constants.map(x=>x[0]),strats=['Safe','Normal','Push','Max'],cost=[1,0,-1,-2],bands=['Poor','Below Typical','Typical','Strong','Exceptional'],clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),die=r=>1+Math.floor(r()*6),round=v=>Math.round((v+Number.EPSILON)*100)/100;
const bounds=[[5,8,12,15],[7,9,12,15],[8,9,11,13],[7,9,10,12]];
const lookup=name=>D.constants.find(x=>x[0]===name),isTrack=e=>lookup(e)[1]==='Track';
function official(e,mark){if(!Number.isFinite(mark)||mark<=0)return 0;let [,type,a,b,c]=lookup(e),n=type==='Track'?b-mark:(type==='FieldCM'?mark*100:mark)-b;return Math.floor(a*Math.max(0,n)**c)}
function shuffled(values,r){let a=values.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function profile(p){let k=Object.keys(D.athletes)[Number(p.id.split('-').at(-1))];return A.profiles[k]||A.profiles[p.name]||{risks:{}}}
function init(g,r){
 let e=g.opts.event;if(e!=='decathlon'&&!events.includes(e))e='decathlon';g.opts.event=e;g.opts.engine=g.opts.engine==='dice'?'dice':'fac';g.opts.scoring=g.opts.scoring==='basic'?'basic':'official';if(e!=='decathlon')g.opts.scoring='official';
 let n=g.people.length,bag=[],form=[];for(let i=0;i<n;i++){if(!bag.length)bag=shuffled([-1,-1,-1,-1,0,0,0,0,1,1,1,1,1],r);form.push(bag.pop())}
 Object.assign(g.detail,{decVersion:23,energy:Array(n).fill(10),maxEnergy:Array(n).fill(10),form,marks:g.people.map(()=>[]),withdrawn:Array(n).fill(false),places:g.people.map(()=>Array(n).fill(0)),deck:shuffled(A.cards.map(c=>c.id),r),cursor:0,cycles:1,coWinners:[],schedule:e==='decathlon'?events.slice():Array(e==='Long Jump'?3:1).fill(e)});
 g.people.forEach(p=>p.decProfile=profile(p));
}
function automa(energy,behind,idx,r){let x=die(r),pos=idx===0?1:behind===0?0:behind<=100?1:behind<=250?2:3,i=pos===0?(x<=3?0:1):pos===1?(x===1?0:x<=4?1:2):pos===2?(x<=2?1:x<=5?2:3):(x===1?1:x<=4?2:3);if(idx<3)i--;else if(idx>=7)i+=behind===0?-1:1;i=clamp(i,0,3);if(energy<=2)i=0;else if(energy<=4)i=Math.min(i,1);else if(energy>=9&&behind>=100)i=Math.min(3,i+1);return i}
function draw(d,r){if(d.cursor>=d.deck.length){d.deck=shuffled(A.cards.map(c=>c.id),r);d.cursor=0;d.cycles++}let next=d.deck[d.cursor++];return A.cards.find(c=>c.id===next)}
function roll(g,i,r){let d=g.detail;if(g.opts.engine==='fac'){let c=draw(d,r);return {band:c.bands[strats[i]],mod:c.mod,cat:c.cat,wr:c.wr,source:'FAC-'+String(c.id).padStart(3,'0')}}let a=[die(r),die(r),die(r)],x=a.reduce((a,b)=>a+b,0),seq=a.join(''),m=[die(r),die(r)];return {band:bounds[i].filter(b=>x>b).length,mod:m[0]-m[1],cat:seq==='146'||seq==='641',wr:seq==='236'||seq==='632',source:'Dice '+a.join('-')+' / mod '+m.join('-')}}
function preflight(g,choice){let d=g.detail;if(!d.decVersion)return;for(let i=0;i<g.people.length;i++){let c=typeof choice==='object'?choice[g.people[i].id]:choice,j=strats.indexOf(c);if(!d.withdrawn[i]&&j>=0&&d.energy[i]+cost[j]<0)throw Error(g.people[i].name+' does not have enough energy for '+c+'.')}}
function place(marks,track,n){let result=marks.map((v,i)=>({i,mark:v})).filter(x=>Number.isFinite(x.mark)&&x.mark>0).sort((a,b)=>track?a.mark-b.mark:b.mark-a.mark),pts=Array(n).fill(0),position=Array(n).fill(null);for(let j=0;j<result.length;){let k=j+1;while(k<result.length&&result[k].mark===result[j].mark)k++;let v=0;for(let p=j;p<k;p++)v+=Math.max(0,20-2*p);v/=k-j;for(let p=j;p<k;p++){pts[result[p].i]=v;position[result[p].i]=j+1}j=k}return {pts,position,rank:result.map(x=>x.i)}}
function step(g,r,choice){
 let d=g.detail,idx=g.step-1,ev=d.schedule[idx],standalone=g.opts.event!=='decathlon',lj=standalone&&ev==='Long Jump',prior=g.score.slice(),leader=Math.max(...prior),plan=g.people.map((p,i)=>{let c=typeof choice==='object'?choice[p.id]:choice,j=strats.indexOf(c);return j>=0?j:automa(d.energy[i],leader-prior[i],idx,r)});
 let entries=[];
 for(let i=0;i<g.people.length;i++){
  let p=g.people[i],j=plan[i],entry;
  if(d.withdrawn[i]){entry={ev,mark:null,pts:0,strat:'Withdrawn',status:'DNF',source:'—',band:null,mod:0};entries.push(entry);continue}
  d.energy[i]=clamp(d.energy[i]+cost[j],0,d.maxEnergy[i]);let a=roll(g,j,r),band=clamp(a.band+d.form[i]+(lj?[-1,0,1,2][j]:0),0,4),mark=round(Math.max(.01,p.marks[ev][band]+a.mod*D.increments[ev]*(isTrack(ev)?-1:1))),status='Legal',risk=p.decProfile?.risks?.[ev],notes=[];
  if(a.cat)notes.push('Catastrophe check');
  // Source athlete history is an independent event-level check. Other missing event charts are not invented.
  if(risk&&r()<risk.rate){mark=null;status=risk.withdraw?'DNF':'No mark';if(risk.withdraw)d.withdrawn[i]=true;notes.push('Historical athlete risk')}
  if(lj&&mark!==null&&die(r)+die(r)<=[0,2,3,4][j]){mark=null;status='Foul';notes.push('Takeoff check')}
  if(a.wr){let benchmark=Number(g.opts.recordMarks?.[ev]);if(mark!==null&&benchmark>0&&band>=3){mark=round(benchmark+(band===4?D.increments[ev]*(isTrack(ev)?-1:1):0));notes.push(band===4?'Break entered benchmark':'Tie entered benchmark')}else notes.push('Record pace check · '+(benchmark>0?'normal mark retained':'no benchmark configured'))}
  entry={ev,mark,pts:official(ev,mark),strat:strats[j],band,mod:a.mod,source:a.source,status,notes,cat:a.cat,wr:a.wr};entries.push(entry);
 }
 let placement=place(entries.map(x=>x.mark),isTrack(ev),entries.length);
 for(let i=0;i<entries.length;i++){let x=entries[i];x.place=placement.position[i];x.basic=placement.pts[i];if(x.place!==null)d.places[i][x.place-1]++;d.marks[i].push(x);if(standalone){let m=d.marks[i].map(v=>v.mark).filter(Number.isFinite);let best=m.length?(isTrack(ev)?Math.min(...m):Math.max(...m)):null;g.score[i]=official(ev,best)}else g.score[i]+=g.opts.scoring==='basic'?x.basic:x.pts;g.log.push(ev+' · '+g.people[i].name+' · '+(x.mark===null?x.status:x.mark+' '+(isTrack(ev)?'s':'m'))+' · '+x.strat+' · '+x.source+' · '+(x.notes||[]).join(' / ')+' · energy '+d.energy[i])}
 if(g.step<d.schedule.length)return;
 let rank;
 if(standalone){let best=d.marks.map(rows=>{let legal=rows.map(x=>x.mark).filter(Number.isFinite);return legal.length?(isTrack(ev)?Math.min(...legal):Math.max(...legal)):null}),p=place(best,isTrack(ev),best.length);rank=p.rank;d.best=best;d.coWinners=rank.filter(i=>best[i]===best[rank[0]])}
 else{const compare=(i,j)=>g.score[j]-g.score[i]||(g.opts.scoring==='basic'?d.places[j].reduce((a,b,k)=>a||b-d.places[i][k],0):0);rank=g.score.map((_,i)=>i).filter(i=>!d.withdrawn[i]).sort(compare);d.coWinners=rank.filter(i=>compare(i,rank[0])===0)}
 g.done=true;g.ranking=rank;g.winner=rank.length?g.people[rank[0]].id:null;g.method=standalone?'Individual event':'Decathlon';g.result=summary(g);
}
function summary(g){let d=g.detail,ev=g.opts.event;return g.done?(!g.ranking.length?'No classified finishers':d.coWinners.map(i=>g.people[i].name).join(' & ')+' · '+(ev==='decathlon'?g.score[g.ranking[0]]+' '+(g.opts.scoring==='basic'?'placement':'official')+' pts':d.best[g.ranking[0]]+' '+(isTrack(ev)?'s':'m')+' · '+ev)):(ev==='decathlon'?'Day '+(g.step<5?'1':'2')+' · Event '+g.step+' / 10 · Next: '+d.schedule[g.step]:ev+' · Attempt '+g.step+' / '+d.schedule.length)}
function validate(g){let d=g.detail;if(!d?.decVersion)return true;let n=g.people.length;return d.decVersion===23&&Array.isArray(d.schedule)&&d.schedule.length>0&&d.schedule.every(e=>events.includes(e))&&g.step>=0&&g.step<=d.schedule.length&&['fac','dice'].includes(g.opts.engine)&&['official','basic'].includes(g.opts.scoring)&&Array.isArray(d.deck)&&d.deck.length===100&&new Set(d.deck).size===100&&d.deck.every(x=>Number.isInteger(x)&&x>=1&&x<=100)&&Number.isInteger(d.cursor)&&d.cursor>=0&&d.cursor<=100&&Array.isArray(d.energy)&&d.energy.length===n&&d.energy.every(x=>Number.isInteger(x)&&x>=0&&x<=10)&&Array.isArray(d.marks)&&d.marks.length===n&&d.marks.every(x=>Array.isArray(x)&&x.length===g.step)&&Array.isArray(d.withdrawn)&&d.withdrawn.length===n&&Array.isArray(d.form)&&d.form.length===n&&d.form.every(x=>[-1,0,1].includes(x))}
root.SGEDecathlon={validate,events,strats,bands,official,place,automa,init,preflight,step,summary,profile,isTrack};
})(globalThis);
