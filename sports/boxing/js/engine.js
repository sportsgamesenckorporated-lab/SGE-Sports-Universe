/* Original SGE Boxing engine 0.2. Pure simulation; no browser or storage dependency. */
(function(root){
'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const tactics={
 Balanced:{pace:1,accuracy:0,power:1,defense:0,cost:1,counter:0},
 Pressure:{pace:1.20,accuracy:-.025,power:1.08,defense:-.04,cost:1.23,counter:0},
 'Box & move':{pace:.91,accuracy:.022,power:.9,defense:.065,cost:.86,counter:0},
 Counter:{pace:.83,accuracy:.035,power:1.07,defense:.035,cost:.87,counter:.12},
 'Power shots':{pace:.84,accuracy:-.04,power:1.20,defense:-.045,cost:1.15,counter:0},
 Recover:{pace:.65,accuracy:-.015,power:.83,defense:.055,cost:.66,counter:0}
};
const styles={
 Boxer:{pace:1,accuracy:.015,power:1,defense:.02,jab:.62},
 Slugger:{pace:.9,accuracy:-.018,power:1.14,defense:-.025,jab:.31},
 Swarmer:{pace:1.16,accuracy:.005,power:.98,defense:-.012,jab:.38},
 Counterpuncher:{pace:.88,accuracy:.03,power:1.05,defense:.035,jab:.47},
 'Boxer-puncher':{pace:1,accuracy:.01,power:1.06,defense:0,jab:.51}
};
const ratingKeys=['pace','power','defense','chin','stamina','skill','speed','recovery','ringIQ'];
function stats(){return {stamina:100,damage:0,kd:0,thrown:0,landed:0,impact:0,roundLanded:0,roundImpact:0,roundKD:0,jabThrown:0,jabLanded:0,powerThrown:0,powerLanded:0,roundThrown:0,roundJabs:0,roundPower:0}}
function newBout(fighters,rounds,id,tactical=['Balanced','Balanced']){
 return {engine:2,id,fighters:JSON.parse(JSON.stringify(fighters)),round:1,maxRounds:rounds,exchange:0,status:'live',s:[stats(),stats()],rounds:[],events:[],result:null,tactical:[...tactical]};
}
function emit(b,text){b.events.unshift({round:b.round,exchange:b.exchange,text});if(b.events.length>500)b.events.length=500}
function totals(b){return [0,1,2].map(j=>b.rounds.reduce((v,r)=>[v[0]+r.cards[j][0],v[1]+r.cards[j][1]],[0,0]))}
function finish(b,winner,method,reason){b.status='finished';b.result={winner,method,round:b.round,exchange:b.exchange,reason};emit(b,winner===null?'The judges declare a '+method.toLowerCase()+'.':b.fighters[winner].name+' wins by '+method+'! '+reason)}
function decision(b){
 const wins=[0,0];let draws=0;for(const [r,z] of totals(b)){if(r>z)wins[0]++;else if(z>r)wins[1]++;else draws++}
 const w=wins[0]>=2?0:wins[1]>=2?1:null;
 if(w===null)finish(b,null,draws===3?'Unanimous draw':draws>=2?'Majority draw':'Split draw','Final scorecards.');
 else finish(b,w,wins[w]===3?'Unanimous decision':draws===1?'Majority decision':'Split decision','Final scorecards.');
}
function scoreRound(b,rng){
 const [a,z]=b.s;
 const landed=a.roundLanded-z.roundLanded,impact=a.roundImpact-z.roundImpact;
 const accuracy=(a.roundLanded/Math.max(1,a.roundThrown)-z.roundLanded/Math.max(1,z.roundThrown))*10;
 const cards=[{l:1.1,p:.40,a:1},{l:.65,p:.70,a:.5},{l:.95,p:.5,a:1.5}].map(w=>{
  const d=landed*w.l+impact*w.p+accuracy*w.a+(rng()-.5)*10;
  let r=d>=0?10:9,blue=d>=0?9:10;
  if(Math.abs(d)<.35){r=blue=10}
  if(a.roundKD!==z.roundKD){if(a.roundKD>z.roundKD){r=9;blue=10}else{r=10;blue=9}}
  const diff=a.roundKD-z.roundKD;if(diff>0)r=Math.max(7,r-diff);else if(diff<0)blue=Math.max(7,blue+diff);
  return[r,blue];
 });
 b.rounds.push({round:b.round,cards,detail:b.s.map(s=>({thrown:s.roundThrown,landed:s.roundLanded,jabs:s.roundJabs,power:s.roundPower,impact:Math.round(s.roundImpact*10)/10,kd:s.roundKD,stamina:Math.round(s.stamina),damage:Math.round(s.damage)})),tactics:[...b.tactical]});
}
function step(b,rng=Math.random){
 if(b.status!=='live')return;
 b.exchange++;
 const r=b.fighters.map(f=>f.ratings);
 const tempo=r.map((x,i)=>x.speed+(b.s[i].stamina-50)*.16);
 const first=rng()<clamp(.5+(tempo[0]-tempo[1])/180,.2,.8)?0:1;
 const report=[];
 for(const i of [first,1-first]){
  const j=1-i,a=b.s[i],z=b.s[j],f=b.fighters[i],g=b.fighters[j],p=r[i],q=r[j],st=styles[f.style]||styles.Boxer,def=styles[g.style]||styles.Boxer,ta=tactics[b.tactical[i]]||tactics.Balanced,tb=tactics[b.tactical[j]]||tactics.Balanced;
  const fatigue=.65+a.stamina*.0035,defFatigue=(100-z.stamina)*.0007;
  const volume=Math.max(1,Math.round((2.7+p.pace/21+rng()*3)*st.pace*ta.pace*fatigue));
  const jabShare=clamp(st.jab+(b.tactical[i]==='Box & move'?.14:b.tactical[i]==='Power shots'?-.24:0),.12,.85);
  const acc=clamp(.44+(p.skill-q.defense)/185+(p.speed-q.speed)/360+(p.ringIQ-q.ringIQ)/520+st.accuracy+ta.accuracy-def.defense-tb.defense+defFatigue-(100-a.stamina)*.0009,.14,.75);
  let jt=0,jl=0,pt=0,pl=0,impact=0;
  for(let n=0;n<volume;n++){
   const jab=rng()<jabShare;jab?jt++:pt++;
   const hit=rng()<clamp(acc+(jab?.065:-.035)+ta.counter*(1-tb.defense)*.15,.10,.85);
   if(hit){jab?jl++:pl++;impact+=(jab?.61:1.43)*(0.56+p.power/110)*ta.power*st.power*(.78+rng()*.45)}
  }
  const landed=jl+pl;
  a.thrown+=volume;a.landed+=landed;a.impact+=impact;a.jabThrown+=jt;a.jabLanded+=jl;a.powerThrown+=pt;a.powerLanded+=pl;
  a.roundThrown+=volume;a.roundLanded+=landed;a.roundImpact+=impact;a.roundJabs+=jl;a.roundPower+=pl;
  a.stamina=clamp(a.stamina-(.55+volume*.19+pt*.08)*ta.cost*(1.44-p.stamina/150),0,100);
  z.damage=clamp(z.damage+impact*.235*(1.17-q.chin/370),0,100);
  z.stamina=clamp(z.stamina-impact*.12,0,100);
  if(landed)report.push(f.name+' lands '+jl+' jab'+(jl===1?'':'s')+' and '+pl+' power shot'+(pl===1?'':'s')+' ('+landed+'/'+volume+').');else report.push(f.name+' cannot find the target.');
  const kdChance=pl?clamp((impact-4)*.0045+(p.power-q.chin)*.00135+z.damage*.00048+(100-z.stamina)*.00025,0,.24):0;
  if(rng()<kdChance){
   z.kd++;z.roundKD++;z.damage=clamp(z.damage+5,0,100);z.stamina=clamp(z.stamina-5,0,100);report.push(g.name+' is down!');
   const ko=clamp(.025+z.damage*.002+(p.power-q.chin)*.0027+(100-z.stamina)*.0007,0,.55);
   if(rng()<ko){emit(b,report.join(' '));finish(b,i,'KO','Unable to beat the count.');return}
   if(z.roundKD>=3||z.damage>=96){emit(b,report.join(' '));finish(b,i,'TKO','Referee stops the contest.');return}
   report.push(g.name+' beats the count.');
  }
  if(z.damage>=99||(z.damage>87&&rng()<.037)){emit(b,report.join(' '));finish(b,i,'TKO','Accumulated punishment prompts a stoppage.');return}
 }
 emit(b,report.join(' '));
 if(b.exchange===6){
  scoreRound(b,rng);emit(b,'End of round '+b.round+'. Judges submit their cards.');
  if(b.round===b.maxRounds){decision(b);return}
  for(let i=0;i<2;i++){let a=b.s[i];a.stamina=clamp(a.stamina+2+r[i].recovery/22+(b.tactical[i]==='Recover'?2:0),0,100);a.roundLanded=a.roundImpact=a.roundKD=a.roundThrown=a.roundJabs=a.roundPower=0}
  b.round++;b.exchange=0;
 }
}
function simulate(b,rng=Math.random){for(let n=0;b.status==='live'&&n<100;n++)step(b,rng);return b}
const api={ratingKeys,tactics,styles,stats,newBout,emit,totals,step,simulate};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.SGEEngine=api;
})(typeof globalThis!=='undefined'?globalThis:this);
