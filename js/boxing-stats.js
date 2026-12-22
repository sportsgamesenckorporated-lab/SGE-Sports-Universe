/* Read-only boxing analytics. No writes to universe or fight engine. */
(function(root){
'use strict';
const C=root.SGECore,keys=['ko','tko','decision','draw','other'];
const blank=()=>({bouts:0,wins:0,losses:0,draws:0,ko:0,tko:0,decision:0,draw:0,other:0,winKo:0,winTko:0,winDecision:0,winOther:0,lossKo:0,lossTko:0,lossDecision:0,lossOther:0});
const percent=(n,d)=>d?100*n/d:null;
function classify(result){
 if(result?.winner===null||/draw/i.test(result?.method||''))return 'draw';
 const method=String(result?.method||'').trim().toUpperCase();
 if(/^(TKO|TECHNICAL KNOCKOUT)(\b|$)/.test(method))return 'tko';
 if(/^(KO|KNOCKOUT)(\b|$)/.test(method))return 'ko';
 if(/DECISION|\b(UD|SD|MD)\b/.test(method))return 'decision';
 return 'other';
}
function bouts(u){
 if(!u)return [];
 const out=[],seen=new Set(),add=(id,division,date,red,blue,result)=>{if(!id||seen.has(String(id))||!result||red===undefined||blue===undefined||String(red)===String(blue))return;seen.add(String(id));out.push({id:String(id),division:division||'unknown',date,red:String(red),blue:String(blue),winner:result.winner===0||result.winner===1?result.winner:null,method:result.method||'Unknown',category:classify(result),round:Number(result.round)||null})};
 for(const m of u.schedule||[])if(m.status==='completed')add(m.id,m.division,m.date,m.red,m.blue,m.result);
 // Imported historical archives may contain a completed bout absent from the schedule.
 for(const b of u.archive||[])if(b.status==='finished'&&b.result&&b.fighters?.length===2&&(b.scheduledId||b.universeId===u.id))add(b.scheduledId||b.id,b.division,b.universeDate||b.date,b.fighters[0].id,b.fighters[1].id,b.result);
 return out.sort((a,b)=>String(a.date).localeCompare(String(b.date))||a.id.localeCompare(b.id));
}
function record(row,b,side=null){
 row.bouts++;row[b.category]++;
 if(side===null)return;
 if(b.category==='draw')row.draws++;
 else if(b.winner===side){row.wins++;row['win'+b.category[0].toUpperCase()+b.category.slice(1)]++}
 else if(b.winner!==null){row.losses++;row['loss'+b.category[0].toUpperCase()+b.category.slice(1)]++}
}
function analyze(u,division='all'){
 const all=bouts(u),filter=division==='all'?all:all.filter(b=>b.division===division),divs=new Map(),fighters=new Map(),rounds=new Map(),total=blank();
 const names=u?.divisions||root.SGEUniverse?.divisionsFor(u)||{};
 const div=(k)=>{if(!divs.has(k))divs.set(k,{id:k,name:names[k]||k,...blank()});return divs.get(k)};
 for(const k of Object.keys(names))div(k);
 for(const b of all)record(div(b.division),b);
 for(const [id,f] of Object.entries(u?.fighters||{}))if(division==='all'||f.division===division)fighters.set(id,{id,name:f.profile?.name||id,division:f.division,...blank()});
 const get=(id)=>{if(!fighters.has(id))fighters.set(id,{id,name:u?.fighters?.[id]?.profile?.name||id,division:u?.fighters?.[id]?.division||'unknown',...blank()});return fighters.get(id)};
 for(const b of filter){record(total,b);record(get(b.red),b,0);record(get(b.blue),b,1);if(b.round){if(!rounds.has(b.round))rounds.set(b.round,{round:b.round,...blank()});record(rounds.get(b.round),b)}}
 return {total,divisions:[...divs.values()],fighters:[...fighters.values()],rounds:[...rounds.values()].sort((a,b)=>a.round-b.round),bouts:filter};
}
root.SGEBoxingStats={analyze,bouts,classify,percent,keys};
})(globalThis);
