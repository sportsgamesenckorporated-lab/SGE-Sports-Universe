const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),els={},events={},get=id=>els[id]??={innerHTML:'',textContent:'',value:'',checked:false};let saved;
const ctx=vm.createContext({console,crypto:require('node:crypto').webcrypto,URLSearchParams,location:{pathname:'/repo/sports/athletics/index.html',search:'?hub=1&world=test'},document:{getElementById:get,querySelectorAll:()=>[],addEventListener:(t,f)=>events[t]=f},confirm:()=>true,localStorage:{getItem:()=>null,setItem:()=>{}},parent:{SGEHubBridge:{load:()=>vm.runInContext("SGEExtra.create('athletics','2027-01-01')",ctx),save:(id,s,kind)=>{assert.equal(kind,'athletics');saved=JSON.parse(JSON.stringify(s))}}}});
ctx.window=ctx;ctx.addEventListener=()=>{};
for(const f of ['js/core.js','sports/extra/data.js','sports/extra/decathlon-data.js','sports/extra/decathlon.js','sports/extra/engine.js','sports/extra/quick.js','sports/extra/app.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx);
assert.match(get('content').innerHTML,/Full decathlon/);
function click(act){events.click({target:{closest:()=>({dataset:{act},disabled:false})}})}
get('cut').value='145';get('decEvent').value='Long Jump';get('decEngine').value='fac';get('decScoring').value='official';
click('start');assert.ok(saved?.live,get('notice').textContent);assert.equal(saved.live.detail.schedule.length,3);assert.match(get('content').innerHTML,/Coach next attempt/);
click('step');assert.equal(saved.live.step,1);assert.match(get('content').innerHTML,/Latest event resolution/);
click('sim');assert.equal(saved.exhibitions.length,1);assert.match(get('content').innerHTML,/FINAL RESULT/);assert.ok(saved.exhibitions[0].detail.best);console.log('PASS: original decathlon UI mock, select standalone event, manual step, Automa finish, saved result.');
