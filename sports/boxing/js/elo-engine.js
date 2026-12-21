/* SGE Elo 2.0: opponent-adjusted ratings and transparent, non-destructive ranking modifiers. */
(function(root){
'use strict';
const enabled=u=>u.eloMode?.version===2;
const games=f=>f.w+f.l+f.d;
const experienceK=f=>games(f)<10?48:games(f)<25?36:24;
const expected=(a,b)=>1/(1+Math.pow(10,(b-a)/400));
const days=(a,b)=>Math.max(0,Math.floor((Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/86400000)||0);
function enable(u){if(enabled(u))return false;if(u.schedule.some(m=>m.status==='in-progress'||(m.status==='scheduled'&&m.title)))throw Error('Finish live bouts and complete or cancel pending title bookings before enabling Elo 2.0.');u.eloMode={version:2,enabledOn:u.date};return true}
function breakdown(u,f,date=u.date){let raw=f.elo;if(!enabled(u))return {raw,form:0,inactivity:0,score:raw,idleDays:0,k:32,provisional:games(f)<10};
 if(f.evolution?.retired&&f.evolution.retiredDate&&date>f.evolution.retiredDate)date=f.evolution.retiredDate;
 const h=f.history||[],last=h[0]?.date||f.profile.signed||u.createdDate||u.date,idleDays=days(last,date);
 const form=h.slice(0,5).reduce((n,r,i)=>n+(days(r.date,date)<=365?(r.result==='W'?1:r.result==='L'?-1:0)*(5-i):0),0);
 const inactivity=Math.min(60,Math.max(0,Math.floor((idleDays-180)/30))*5);
 return {raw,form,inactivity,score:raw+form-inactivity,idleDays,k:experienceK(f),provisional:games(f)<10};
}
function score(u,f,date=u.date){return breakdown(u,f,date).score}
function compare(u,a,b,date=u.date){return score(u,b,date)-score(u,a,date)||b.elo-a.elo||b.w-a.w||b.ko-a.ko||a.profile.name.localeCompare(b.profile.name)}
function calc(u,fs,result,title){const pre=fs.map(f=>f.elo),p=expected(pre[0],pre[1]),actual=result.winner===null?.5:result.winner===0?1:0;const modern=enabled(u);
 const base=modern?(experienceK(fs[0])+experienceK(fs[1]))/2:32;
 const method=modern&&result.winner!==null?(['KO','TKO'].includes(result.method)?1.15:result.method==='Unanimous decision'?1.05:['Split decision','Majority decision'].includes(result.method)?.9:1):1;
 const titleWeight=modern&&title?1.25:1,k=base*method*titleWeight,delta=Math.round(k*(actual-p));return {version:modern?2:1,pre,post:[pre[0]+delta,pre[1]-delta],deltas:[delta,-delta],expected:[p,1-p],baseK:base,methodWeight:method,titleWeight,k};
}
function poundForPound(u,min=3){return Object.values(u.fighters).filter(f=>!f.evolution?.retired&&games(f)>=min).map(f=>({f,...breakdown(u,f)})).sort((a,b)=>b.score-a.score||b.raw-a.raw||b.f.w-a.f.w||b.f.ko-a.f.ko||a.f.profile.name.localeCompare(b.f.profile.name))}
const api={enabled,enable,games,experienceK,expected,breakdown,score,compare,calc,poundForPound};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.SGEElo=api;
})(typeof globalThis!=='undefined'?globalThis:this);
