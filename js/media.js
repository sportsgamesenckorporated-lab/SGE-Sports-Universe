/* SGE Sports Network: read-only broadcasts from recorded simulation facts. */
(function(root){
'use strict';
const arr=x=>Array.isArray(x)?x:[], values=x=>Object.values(x||{}), C=root.SGECore;
const library=[
 ['football','8iEu2UGC9mA','NFL: memorable lucky and unlucky plays','NFL'],
 ['basketball','t22flliJLTQ','NBA: top 100 plays of the decade','NBA'],
 ['baseball','j3ykZoQMJLI','Dodgers–Yankees, 2024 World Series Game 5','MLB'],
 ['soccer','IipmpVcISXE','Argentina–France, 2022 World Cup final','FIFA'],
 ['boxing','SG8N3nuPgmU','Legendary fights: Ali, Pacquiao, Fury and more','Top Rank Boxing'],
 ['hockey','ewATIXEdUMU','Oilers–Panthers, 2024 Stanley Cup Final Game 7','NHL'],
 ['golf','KIpiwDQEwns','Tiger Woods: best shots, 1996–2019','PGA Tour'],
 ['tennis','Kv_obyZNKl4','Sinner–Alcaraz, Beijing 2024 final','Tennis TV'],
 ['motorsport','yPvoKz6tyJs','2024 British Grand Prix race highlights','Formula 1'],
 ['mma','-y2SEefVNtE','Royce Gracie vs Ken Shamrock, UFC 1','UFC'],
 ['athletics','hLQDBeqGj1U','Men’s decathlon, Budapest 2023','World Athletics'],
 ['olympics','vaNFOBQNdyM','Paris 2024 athletics day 9 highlights','Olympic Games']
].map(([sport,id,title,source])=>({sport,id,title,source}));
const idOK=id=>typeof id==='string'&&/^[A-Za-z0-9_-]{11}$/.test(id);
function youtube(input){try{const u=new URL(String(input).trim());if(u.protocol!=='https:'||u.username||u.password||u.port)return null;const h=u.hostname.toLowerCase(),p=u.pathname.split('/').filter(Boolean);let id=h==='youtu.be'?p[0]:['youtube.com','www.youtube.com','m.youtube.com','www.youtube-nocookie.com','youtube-nocookie.com'].includes(h)?(p[0]==='watch'?u.searchParams.get('v'):['embed','shorts','live'].includes(p[0])?p[1]:null):null;return idOK(id)?id:null}catch{return null}}
function videos(w){return [...library,...arr(w?.mediaVideos).filter(v=>v&&idOK(v.id)&&typeof v.title==='string'&&C.catalog.some(s=>s.id===v.sport)).map(v=>({...v,source:'My video library',custom:true}))]}
function addVideo(w,link,title,sport){const id=youtube(link);title=String(title).trim().slice(0,120);if(!id||!title||!C.catalog.some(s=>s.id===sport))throw Error('Enter a valid HTTPS YouTube video link, title and sport.');if(videos(w).some(v=>v.id===id))throw Error('This video is already in the library.');if(arr(w.mediaVideos).length>=500)throw Error('Your library has reached 500 videos.');(w.mediaVideos??=[]).push({id,title,sport});return id}
function rawSources(w){const map=new Map(),put=(k,id,g)=>{if(g)map.set(k+':'+id,g)};
 for(const k of ['football','basketball',...(root.SGEExtra?.kinds||[])]){const s=w.modules[k];if(!s)continue;for(const g of arr(s.exhibitions))put(k,g.id,g);for(const l of arr(s.seasons||s.competitions))for(const f of arr(l.fixtures))put(k,f.id,f.game)}
 for(const c of [...values(w.modules.soccer?.db?.competitions),...values(w.modules.soccer?.db?.retiredCompetitions)])arr(c.matches).forEach((g,i)=>put('soccer',c.id+':result:'+i,g));
 for(const b of arr(w.modules.boxing?.universes?.[0]?.archive))put('boxing',b.scheduledId||b.id,b);return map}
function moments(k,g){if(!g)return [];let lines=[];
 if(k==='football')lines=arr(g.log).filter(x=>x.points||/INTERCEPTION|FUMBLE|SAFETY/.test(x.result)).map(x=>({text:['Quarter '+x.quarter,x.player,x.result,Number.isFinite(x.yards)?x.yards+' yd':''].filter(Boolean).join(' · '),score:arr(x.score).join(' – ')}));
 else if(k==='basketball')lines=arr(g.log).filter(x=>arr(x.parts).some(p=>/made|BLK|STL/.test(p))).map(x=>({text:arr(x.parts).join(' · '),score:arr(x.score).join(' – ')}));
 else if(k==='boxing')lines=arr(g.events).slice().reverse().filter(x=>/knock|down|stopp|wins|round ends|end of round|decision/i.test(x.text)).map(x=>({text:'Round '+x.round+' · '+x.text}));
 else lines=arr(g.log||g.events).map(x=>typeof x==='string'?{text:x}:typeof x?.text==='string'?{text:x.text}:null).filter(Boolean);
 lines=lines.filter(x=>x.text.trim());return lines.length<=3?lines:[lines[0],lines[Math.floor(lines.length/2)],lines.at(-1)]}
function entries(w){const map=new Map(),raw=rawSources(w),news=w.news,editions=[...values(news?.editions),news?.draft].filter(Boolean);
 for(const e of root.SGENews.extract(w))map.set(e.id,{id:e.id,sport:e.k,date:e.date,report:root.SGENews.report(e,null),title:e.headline||'',estimated:e.estimated,impact:0,moments:moments(e.k,raw.get(e.id))});
 // Newspaper snapshots preserve coverage even when an engine no longer retains its original event.
 for(const ed of editions){for(const s of arr(ed.stories)){let x=map.get(s.sourceId);if(!x){const r=ed.reports?.[s.sourceId];if(!r)continue;x={id:s.sourceId,sport:s.sport,date:s.sourceDate||ed.date,report:r,title:'',estimated:s.estimated,impact:0,moments:[]};map.set(x.id,x)}const impact=Math.abs(s.rating-1);if(!x.title||impact>x.impact){x.title=s.headline;x.impact=impact;x.rating=s.rating}x.edition=ed.date}}
 for(const x of map.values()){const r=x.report;x.title=x.title||r.lines.map(l=>l.name).join(' vs ')||r.context||'Result recorded';x.score=r.lines.slice(0,r.group?3:2).map(l=>[l.place?'#'+l.place:null,l.name,l.score].filter(v=>v!==null&&v!==undefined).join(' ')).join('   |   ')||r.detail||'Recorded result';}
 return [...map.values()].sort((a,b)=>b.date.localeCompare(a.date)||b.impact-a.impact||a.id.localeCompare(b.id))}
const scene=(label,title,lines=[],score='')=>({label,title,lines:lines.filter(Boolean),score:String(score||'')});
function broadcast(entry){const r=entry.report;if(r.life)return {title:entry.title,scenes:[scene('SGE CAREER DESK • '+entry.date,entry.title,[r.context]),scene('LIVING UNIVERSE UPDATE',entry.title,[r.detail]) ]};const name=C.catalog.find(s=>s.id===entry.sport)?.name||entry.sport,lines=r.lines.slice(0,6).map(l=>[l.place?'#'+l.place:null,l.name,l.score].filter(x=>x!==null&&x!==undefined).join('   ')),scenes=[scene(name+' • '+entry.date,entry.title,[r.context,r.title?'Championship event':'',entry.estimated?'Date estimated from imported history':''])];
 for(const m of entry.moments)scenes.push(scene('RECORDED MOMENT',m.text,[],m.score));
 if(r.highlights?.length)scenes.push(scene('STATISTICAL LEADERS','By the numbers',r.highlights.slice(0,5).map(m=>m.name+' · '+m.value+' '+m.unit+' '+m.metric)));
 scenes.push(scene('FINAL RESULT',r.winner?r.winner+' wins':r.detail||'Final standings',lines.length?lines:[r.detail],r.detail&&r.detail!==r.winner?r.detail:''));return {title:entry.title,scenes}}
function roundup(date,items){const list=items.filter(x=>x.date===date).sort((a,b)=>b.impact-a.impact||a.id.localeCompare(b.id)).slice(0,8);return {title:'SGE Daily Sports Update · '+date,scenes:[scene('SPORTSCENTER • '+date,'Your daily sports update',[list.length+' featured stories']),...list.map(x=>scene((C.catalog.find(s=>s.id===x.sport)?.name||x.sport).toUpperCase(),x.title,[x.report.context,x.report.detail],x.score)),scene('SGE SPORTS NETWORK','End of broadcast',['Explore Daily Sports for all stories and results.'])]}}
root.SGEMedia={library,youtube,videos,addVideo,entries,broadcast,roundup,moments,idOK};
})(globalThis);
