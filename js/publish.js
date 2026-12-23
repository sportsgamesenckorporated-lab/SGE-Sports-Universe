/* Public editions are one-way, explicit projections. Never export raw saves, IDs, credentials, settings, or front-office details. */
(function(root){
'use strict';
const C=root.SGECore,R=root.SGERecords,M=root.SGEMedia,own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),text=(v,n=600)=>String(v??'').slice(0,n),vals=x=>Object.values(x||{}),sport=k=>C.catalog.some(s=>s.id===k);
function build(w,opts={}){
 const title=text(opts.title||w.name,100).trim();if(!title)throw Error('Enter a public universe name.');
 // Work on a clone: newspaper sync and the championship helper may initialize metadata.
 const a=C.clone(w);root.SGENews.sync(a);
 const events=C.events(a).filter(e=>e.source==='engine'&&['completed','scheduled','in-progress'].includes(e.status)).map(e=>({sport:e.sport,date:e.date,title:text(e.title),venue:text(e.venue,160),status:e.status,result:text(e.result)}));
 const normalized=R.extract(a).filter(e=>!e.manual).map(e=>({...e}));
 const groups=new Map();for(const e of normalized){const key=JSON.stringify([e.sport,e.competition]);if(!groups.has(key))groups.set(key,{sport:e.sport,name:e.context,events:[]});groups.get(key).events.push(e)}
 const standings=[...groups.values()].map(g=>({sport:g.sport,competition:text(g.name,180),rows:R.analyze(g.events).leaders.map(l=>({name:text(l.name,160),played:l.starts,wins:l.wins,losses:l.losses,draws:l.draws,podiums:l.podiums,titles:l.titles,unresolved:l.unresolved,group:l.group})).sort((a,b)=>b.wins-a.wins||b.podiums-a.podiums||a.losses-b.losses||a.name.localeCompare(b.name))}));
 // Only stories attributable to actual engine events. Career events can contain private contract and management details.
 const allowed=new Set(root.SGENews.extract(a).filter(e=>!e.life&&e.k&&sport(e.k)&&e.id&&!e.id.startsWith('manual:')&&!String(e.context).startsWith('Manual')).map(e=>e.id));
 const editions=[...vals(a.news?.editions),a.news?.draft].filter(Boolean).map(ed=>({date:ed.date,stories:ed.stories.filter(s=>allowed.has(s.sourceId)&&!ed.reports?.[s.sourceId]?.life).map(s=>({sport:s.sport,headline:text(s.headline),detail:text(s.detail),context:text(s.context,160),rating:s.rating}))})).filter(ed=>ed.stories.length).sort((a,b)=>b.date.localeCompare(a.date));
 const broadcasts=M.entries(a).filter(e=>!e.report.life&&allowed.has(e.id)).slice(0,250).map(e=>({sport:e.sport,date:e.date,title:text(e.title),score:text(e.score),scenes:M.broadcast(e).scenes.slice(0,12).map(s=>({label:text(s.label,100),title:text(s.title),score:text(s.score),lines:s.lines.slice(0,8).map(v=>text(v))}))}));
 const champions=root.SGECommissioner.championships(a).map(e=>({sport:e.k,competition:text(e.name,180),champion:text(e.champion,160),date:e.date}));
 return {format:'SGE_PUBLIC_EDITION_1',title,date:a.date,published:new Date().toISOString(),sports:a.sports.filter(sport),events,editions,standings,champions,broadcasts,...(root.SGEHistory?{history:root.SGEHistory.build(a,normalized,champions)}:{})};
}
root.SGEPublish={build};
})(globalThis);
