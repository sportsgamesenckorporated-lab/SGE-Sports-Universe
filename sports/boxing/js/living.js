function refreshLivingDivisions(u){for(const id of ["livingDivision","livingSignDivision"]){const el=$(id),old=el.value,all=id==="livingDivision";el.innerHTML=(all?'<option value="ALL">All</option>':'')+Object.entries(SGEUniverse.divisionsFor(u)).map(([d,n])=>'<option value="'+h(d)+'">'+h(n)+'</option>').join('');if(old==="ALL"&&all||SGEUniverse.divisionsFor(u)[old])el.value=old}}
/* Living Universe dashboard and cooperative simulation (one event cycle per tick). */
let livingTab='news',livingRun=null;
function livingMsg(s){$('livingMessage').textContent=s}
function livingAction(fn){try{let msg=fn();save();renderLiving();livingMsg(msg||'Saved.')}catch(e){livingMsg(e.message)}}
function livingFighter(u,id){return id===null||id===undefined?'—':universeFighter(u,id)}
function setLivingTab(t){livingTab=t;renderLiving()}
function renderLiving(){
 const u=activeUniverse();if(!u)return;refreshLivingDivisions(u);const on=SGELiving.enabled(u),w=u.living,fs=Object.values(u.fighters);
 $('livingMode').textContent=on?'Living Universe active • '+w.start:'Manual universe • automation off';
 $('enableLiving').disabled=on;$('enableLiving').textContent=on?'Living Universe enabled':'Enable Living Universe';
 $('livingControls').classList.toggle('hidden',!on);$('livingBody').classList.toggle('hidden',!on);
 if(!on)return;
 const running=!!livingRun;$('livingRun').disabled=running;$('livingStop').disabled=!running;$('livingConfigSave').disabled=running;$('livingSign').disabled=running;
 $('livingKPIs').innerHTML=[['Active fighters',fs.filter(f=>!f.evolution?.retired).length],['Generated prospects',fs.filter(f=>f.profile.generated).length],['AI events',w.events.length],['Award years',w.awards.length]].map(([k,v])=>'<div><small>'+k+'</small><b>'+v+'</b></div>').join('');
 $('livingNext').textContent='Next automated cycle: '+(w.nextCycle<u.date?u.date:w.nextCycle)+' • Calendar: '+u.date;
 const cfg=w.settings;for(const [id,key] of [['livingCadence','cadence'],['livingSize','cardSize'],['livingFloor','floor']])$(id).value=cfg[key];
 for(const [id,key] of [['livingRookies','rookies'],['livingMatchmaking','matchmaking'],['livingTitles','titles']])$(id).checked=cfg[key];
 $('livingTabs').querySelectorAll('button').forEach(b=>b.classList.toggle('selected',b.dataset.ltab===livingTab));
 for(const t of ['news','prospects','promoters','awards'])$('l-'+t).classList.toggle('hidden',livingTab!==t);
 if(livingTab==='news')renderLivingNews(u);if(livingTab==='prospects')renderProspects(u);if(livingTab==='promoters')renderAIPromoters(u);if(livingTab==='awards')renderAwards(u);
}
function renderLivingNews(u){const filter=$('livingNewsFilter').value||'all',items=u.living.news.filter(n=>filter==='all'||n.type===filter).slice(0,120);$('livingNews').innerHTML=items.map(n=>'<article class="world-news"><div class="eyebrow">'+h(n.date)+' • '+h(n.type.toUpperCase())+'</div><h3>'+h(n.title)+'</h3><p>'+h(n.body)+'</p>'+(n.bout?'<button class="name-link" data-world-report="'+h(n.bout)+'">Fight report</button>':n.fighter!==undefined?'<button class="name-link" data-world-fighter="'+n.fighter+'">Career profile</button>':'')+'</article>').join('')||'<div class="empty">No stories in this category yet.</div>'}
function renderProspects(u){
 const d=$('livingDivision').value||'ALL',fs=Object.values(u.fighters).filter(f=>f.profile.generated&&(d==='ALL'||f.division===d)).sort((a,b)=>b.profile.potential-a.profile.potential||b.elo-a.elo);
 $('livingProspectRows').innerHTML=fs.slice(0,200).map(f=>'<tr><td><button class="name-link" data-world-fighter="'+f.profile.id+'">'+h(f.profile.name)+'</button><div class="sub">'+h(f.profile.personality)+'</div></td><td>'+h(f.division)+'</td><td>'+C_age(u,f)+'</td><td>'+SGECareer.average(SGECareer.ratings(u,f))+'</td><td>'+f.profile.potential+'</td><td>'+SGEUniverse.record(f)+'</td><td>'+h(SGELiving.reputation(u,f))+'</td></tr>').join('')||'<tr><td colspan="7">No generated prospects yet. Sign one or run automation.</td></tr>';
 $('livingDivisionCounts').innerHTML=Object.entries(SGEUniverse.divisionsFor(u)).map(([k,v])=>'<div><small>'+v+'</small><b>'+SGEUniverse.rankings(u,k,true).length+'</b></div>').join('');
}
function C_age(u,f){return SGECareer.age(u,f)??'—'}
function renderAIPromoters(u){const cards=(u.promoter?.cards||[]).filter(c=>c.aiPromoter);$('aiPromoterRows').innerHTML=SGELiving.promoters.map(p=>{const c=cards.filter(x=>x.aiPromoter===p),b=c.reduce((n,x)=>n+SGEPromoter.matches(u,x).filter(m=>m.status==='completed').length,0);return '<div class="schedule-card"><h3>'+h(p)+'</h3><p>'+c.length+' cards • '+b+' completed bouts</p></div>'}).join('');$('livingEventRows').innerHTML=cards.slice().reverse().slice(0,100).map(c=>{const matches=SGEPromoter.matches(u,c),main=matches.find(m=>m.cardRole==='main');return '<tr><td>'+h(c.date)+'</td><td>'+h(c.name)+'</td><td>'+matches.length+'</td><td>'+h(SGEPromoter.cardStatus(u,c))+'</td><td>'+(main?.status==='completed'?'<button class="name-link" data-world-report="'+h(main.id)+'">Main event</button>':'—')+'</td></tr>'}).join('')||'<tr><td colspan="5">No computer-promoted events yet.</td></tr>'}
function renderAwards(u){$('livingAwards').innerHTML=u.living.awards.map(a=>'<article class="schedule-card award-card"><div class="eyebrow">SEASON '+a.year+' • '+a.bouts+' BOUTS</div><h3>Annual SGE Awards</h3>'+[['Fighter of the year',a.fighter],['Knockout leader',a.knockout],['Rookie of the year',a.prospect]].map(([name,id])=>'<div class="award-line"><span>'+name+'</span>'+(id===null?'<strong>—</strong>':'<button class="name-link" data-world-fighter="'+id+'">'+h(livingFighter(u,id))+'</button>')+'</div>').join('')+'<div class="award-line"><span>Fight of the year</span>'+(a.fight?'<button class="name-link" data-world-report="'+h(a.fight)+'">'+h(u.archive.find(b=>b.id===a.fight)?.fighters.map(f=>f.name).join(' vs. ')||'Fight report')+'</button>':'—')+'</div></article>').join('')||'<div class="empty">Awards are calculated automatically when the universe crosses January 1.</div>'}
function livingSaveConfig(){livingAction(()=>{SGELiving.configure(activeUniverse(),{cadence:$('livingCadence').value,cardSize:$('livingSize').value,floor:$('livingFloor').value,rookies:$('livingRookies').checked,matchmaking:$('livingMatchmaking').checked,titles:$('livingTitles').checked});return'Automation preferences saved.'})}
function livingEnable(){if(confirm('Enable Living Universe? Career evolution will also be enabled if needed. No events will simulate until you run the controls. Back up your universe first.'))livingAction(()=>{SGELiving.enable(activeUniverse());return'Living Universe enabled.'})}
function livingSign(){livingAction(()=>{const f=SGELiving.sign(activeUniverse(),$('livingSignDivision').value);return f.profile.name+' signed.'})}
function livingStart(){
 const u=activeUniverse();if(livingRun||!SGELiving.enabled(u))return;const days=Number($('livingDuration').value)||28;if(![28,90,365,730,1825].includes(days))return;
 if(u.promoter?.seasons.some(s=>s.status==='active')){livingMsg('Finish or stop the active manual promoter season first.');return}
 if(!confirm('Simulate '+days+' days? Previously scheduled bouts may be completed and new events, rookies and retirements generated. Export a backup first.'))return;
 const run=livingRun={u,target:SGEUniverse.nextDay(u.date,days),cycles:0,fights:0,rookies:0,start:u.date,stop:false};renderLiving();
 function end(message){livingRun=null;save();if(activeUniverse()===u&&universeTab==='living'){renderUniverse();livingMsg(message)}}
 function tick(){if(run.stop||activeUniverse()!==u||universeTab!=='living'||view!=='universe'){end('Simulation stopped at '+u.date+'.');return}
 try{const x=SGELiving.advance(u,run.target,SGEEngine,Math.random,1);run.cycles+=x.cycles;run.fights+=x.fights;run.rookies+=x.rookies;save();$('livingProgress').value=Math.min(1,(Date.parse(u.date)-Date.parse(run.start))/Math.max(1,Date.parse(run.target)-Date.parse(run.start)));livingMsg(u.date+' • '+run.fights+' fights • '+run.rookies+' rookies • '+run.cycles+' cycles');
 if(x.complete){end('Complete through '+u.date+' • '+run.fights+' fights • '+run.rookies+' rookies.');return}setTimeout(tick,25)
 }catch(e){end('Paused: '+e.message+' • '+u.date)}}
 $('livingProgress').value=0;setTimeout(tick,25)
}
function setupLiving(){
 $('livingTabs').onclick=e=>{const b=e.target.closest('[data-ltab]');if(b)setLivingTab(b.dataset.ltab)};
 $('livingView').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.worldFighter!==undefined){setUniverseTab('elite');selectEliteFighter(b.dataset.worldFighter)}if(b.dataset.worldReport)openUniverseReport(b.dataset.worldReport)};
 $('enableLiving').onclick=livingEnable;$('livingRun').onclick=livingStart;$('livingStop').onclick=()=>{if(livingRun)livingRun.stop=true};$('livingConfigSave').onclick=livingSaveConfig;$('livingSign').onclick=livingSign;$('livingNewsFilter').onchange=()=>renderLivingNews(activeUniverse());$('livingDivision').onchange=()=>renderProspects(activeUniverse());
}
