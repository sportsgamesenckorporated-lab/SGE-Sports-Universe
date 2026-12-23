/* Drive Time Football: JavaScript port of DTF Phase 18.1, 21 and 27. */
(function(root){
'use strict';
const D=root.DTF_DATA,T=new Map(D.teams.map(t=>[t.id,t])),uid=()=>root.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2),die=(r,n=6)=>1+Math.floor(r()*n),dice=r=>die(r)+die(r),clone=x=>JSON.parse(JSON.stringify(x)),add=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
function team(id){const t=T.get(id);if(!t||!t.playable)throw Error('Team chart is not playable: '+id);return t}
function game(road,home,date,playoff=false,strength=null){team(road);team(home);if(road===home)throw Error('Select different teams.');return {id:uid(),road,home,date,playoff,...(strength?{rosterStrength:[strength[road]||0,strength[home]||0]}:{}),idx:0,score:[0,0],poss:[0,0],log:[],events:[],returnChecks:[],done:false}}
function picker(t,cat,key){let h=17;for(const c of key)h=(h*31+c.charCodeAt(0))%2147483629;const roll=h%99+1, m=(t.finders[cat]||[]).filter(a=>roll>=a[0]&&roll<=a[1]);return {name:m.length===1?m[0][2]:null,roll,category:cat}}
function length(type,r){for(const a of Object.values(D.length[type]||{})){const y=a[(die(r,10)-1)*10+die(r,10)-1];if(typeof y==='number')return y;if(y!=='!')return null}return null}
function score(g,side,points,row){g.score[side]+=points;row.points=points;row.scoringSide=side}
function event(g,row,side,type,cat,points,dist,r){const t=team(side?g.home:g.road),rowIndex=g.log.length+2,key=t.id+'|'+cat+'|'+rowIndex+'|1',player=picker(t,cat,key),passer=type==='TD PASS'?picker(t,'PASSING',t.id+'|PASSING|'+rowIndex+'|2'):null;const e={side,team:t.id,quarter:row.quarter,type,points,yards:dist,player:player.name,roll:player.roll,category:cat,passer:passer?.name||null};g.events.push(e);row.player=player.name;row.passer=e.passer;row.yards=dist}
function returnCheck(g,side,kind,q,r){const t=team(side?g.home:g.road),ratings=t.returns[kind]||[];if(!ratings.length)return;const roll=dice(r),hit=ratings.includes(roll);(g.returnChecks??=[]).push({quarter:q,side,kind,roll,hit});if(!hit)return;const row={quarter:q,side,kind:'return',result:kind+' TD',roll,points:0};const p=6+(dice(r)<=t.xp?1:0);score(g,side,p,row);event(g,row,side,kind+' TD',{'INT':'INT RET','FUM':'FUM RET','KR':'KICK RET','PR':'PUNT RET'}[kind],p,length(kind,r),r);row.score=[...g.score];g.log.push(row)}
function step(g,r=Math.random){if(g.done)return g;const i=g.idx;let q,slot,side;if(i<18){q=Math.floor(i/6)+1;slot=Math.floor(i%6/2)+1;side=i%2}else if(i<28){q=4;slot=Math.floor((i-18)/2)+1;side=i%2}else{q=5+Math.floor((i-28)/2);slot=1;side=i%2;if(i>=68)throw Error('Overtime safety limit reached; no result posted.')}
 const t=team(side?g.home:g.road),opp=team(side?g.road:g.home),row={quarter:q,slot,side,kind:'drive',result:'',points:0};g.idx++;let skip=false;
 if(slot>2){row.extraRoll=dice(r);if(row.extraRoll>t.extra){row.result='No extra drive';skip=true}else if((q===2&&slot===3)||(q===4&&slot===5)){row.clockRoll=dice(r);if(row.clockRoll<=t.clock){row.result='Time expired';skip=true}}}
 if(!skip){g.poss[side]++;const f=D.fac[Math.floor(r()*D.fac.length)],off=f[1]==='OFFENSE',chart=off?t:opp,k=off?'OFF':'DEF';row.fac=f[0];row.control=f[1];row.roll=f[3];row.result=chart.normal[k][f[3]-2];// Roster effect only chooses another legal result on the same source card, without replacing the chart.
 const edge=(g.rosterStrength?.[side]||0)-(g.rosterStrength?.[1-side]||0);
 const quality=x=>({'TD RUN':7,'TD PASS':7,'FG':3,'RED ZONE':4,'MSD FG':-1,'INTERCEPTION':-3,'FUMBLE':-3,'SAFETY':-4}[x]??0);
 if(edge&&r()<Math.min(.65,Math.abs(edge)/50)){const alt=dice(r),v=chart.normal[k][alt-2];if(edge*(quality(v)-quality(row.result))>0){row.originalRoll=row.roll;row.roll=alt;row.result=v;row.rosterAdjusted=true}}
 if(row.result==='RED ZONE'){row.redRoll=f[4];row.result=chart.red[k][f[4]-2]}
 const res=row.result;if(res==='TD RUN'||res==='TD PASS'){const p=6+(f[5]<=t.xp?1:0);score(g,side,p,row);event(g,row,side,res,res==='TD RUN'?'RUSHING':'RECEIVING',p,length(res==='TD RUN'?'RUSH':'PASS',r),r)}
 else if(res==='FG'){score(g,side,3,row);event(g,row,side,res,'FIELD GOALS',3,length('FG',r),r)}
 else if(res==='MSD FG'){event(g,row,side,res,'FIELD GOALS',0,length('FG MISS',r),r)}
 else if(res==='SAFETY')score(g,1-side,2,row);
 }
 row.score=[...g.score];g.log.push(row);
 if(!skip&&['INTERCEPTION','FUMBLE'].includes(row.result))returnCheck(g,1-side,row.result==='INTERCEPTION'?'INT':'FUM',q,r);
 if(i===11||i===27)for(const s of [0,1])for(const k of ['KR','PR'])returnCheck(g,s,k,q,r);
 if(g.idx>=28&&g.idx%2===0&&(!g.playoff||g.score[0]!==g.score[1]))g.done=true;
 return g;
}
function simulate(g,r=Math.random){while(!g.done)step(g,r);return g}
function createSeason(name,set,ids,weeks,date,post=true){if(!name.trim()||ids.length<2||new Set(ids).size!==ids.length||ids.some(id=>team(id).set!==set)||!Number.isInteger(weeks)||weeks<1||weeks>38)throw Error('Choose at least two playable teams and 1–38 weeks.');let a=[...ids];if(a.length%2)a.push(null);const fixtures=[],id=uid();for(let w=0;w<weeks;w++){for(let j=0;j<a.length/2;j++){let x=a[j],y=a[a.length-1-j];if(x&&y){if((w+j)%2)[x,y]=[y,x];fixtures.push({id:uid(),road:x,home:y,date:add(date,w*7),week:w+1,stage:'Regular season',game:null})}}a.splice(1,0,a.pop())}return {id,name:name.trim(),set,ids:[...ids],weeks,start:date,post,fixtures,champion:null}}
function table(s){const rows=new Map(s.ids.map(id=>[id,{id,w:0,l:0,t:0,pf:0,pa:0}]));for(const f of s.fixtures){if(!f.game?.done||f.stage!=='Regular season')continue;let a=rows.get(f.road),b=rows.get(f.home),[x,y]=f.game.score;a.pf+=x;a.pa+=y;b.pf+=y;b.pa+=x;if(x>y){a.w++;b.l++}else if(x<y){b.w++;a.l++}else{a.t++;b.t++}}const pct=x=>(x.w+x.t/2)/(x.w+x.l+x.t||1);return [...rows.values()].sort((a,b)=>pct(b)-pct(a)||(b.pf-b.pa)-(a.pf-a.pa)||b.pf-a.pf||a.id.localeCompare(b.id))}
function update(s){if(s.champion||s.fixtures.some(f=>!f.game?.done))return;const post=s.fixtures.filter(f=>f.stage!=='Regular season');if(!s.post){s.champion=table(s)[0].id;return}let seeds,round,date;if(!post.length){let n=Math.min(8,2**Math.floor(Math.log2(s.ids.length)));seeds=table(s).slice(0,n).map(x=>x.id);round=1;date=add(s.start,s.weeks*7)}else{round=Math.max(...post.map(f=>f.round))+1;const prev=post.filter(f=>f.round===round-1);seeds=prev.map(f=>f.game.score[0]>f.game.score[1]?f.road:f.home);if(seeds.length===1){s.champion=seeds[0];return}date=add(prev[0].date,7)}const stage=seeds.length===2?'Championship':seeds.length===4?'Semifinals':'Quarterfinals';for(let j=0;j<seeds.length/2;j++)s.fixtures.push({id:uid(),road:seeds[seeds.length-1-j],home:seeds[j],date,stage,round,game:null})}
function finish(s,g){if(!g.done)throw Error('Game is not complete.');if(g.fixtureId){const season=s.seasons.find(l=>l.id===g.seasonId),f=season?.fixtures.find(x=>x.id===g.fixtureId);if(!f||f.game)throw Error('Fixture not available.');f.game=clone(g);update(season)}else if(!s.exhibitions.some(x=>x.id===g.id))s.exhibitions.push(clone(g));s.live=null}
function fixtureGame(s,l,f){if(f.game)throw Error('Already completed.');if(f.date>s.date)throw Error('Advance the master calendar to this fixture first.');const g=game(f.road,f.home,s.date,f.stage!=='Regular season',s.rosterStrength);g.seasonId=l.id;g.fixtureId=f.id;return g}
root.DTFEngine={D,T,team,game,step,simulate,createSeason,table,update,finish,fixtureGame};
})(globalThis);
