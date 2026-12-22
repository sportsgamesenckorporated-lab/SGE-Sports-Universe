const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
for(const k of ['baseball','hockey','golf','tennis','motorsport','mma','athletics','olympics']){
 const els={},events={},get=id=>els[id]??=( {innerHTML:'',textContent:'',value:'',checked:false});let saved;
 const ctx=vm.createContext({console,crypto:require('node:crypto').webcrypto,URLSearchParams,location:{pathname:'/repo/sports/'+k+'/index.html',search:'?hub=1&world=test'},document:{getElementById:get,addEventListener:(t,f)=>events[t]=f},confirm:()=>true,localStorage:{getItem:()=>null,setItem:()=>{}},parent:{SGEHubBridge:{load:()=>vm.runInContext("SGEExtra.create('"+k+"','2027-01-01')",ctx),save:(id,s,kind)=>{assert.equal(kind,k);saved=JSON.parse(JSON.stringify(s))}}}});
 ctx.window=ctx;ctx.addEventListener=()=>{};
 for(const f of ['js/core.js','sports/extra/data.js','sports/extra/engine.js','sports/extra/quick.js','sports/extra/app.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx);
 assert.match(get('content').innerHTML,/Start exhibition/);
 function click(act){events.click({target:{closest:()=>({dataset:{act},disabled:false})}})}
 // The mock does not parse innerHTML; provide explicit values for optional controls.
 get('cut').value='160';get('rounds').value='3';
 click('start');assert.ok(saved?.live,k+' start '+get('notice').textContent);
 click('step');assert.ok(saved.live?.step===1||saved.exhibitions.length===1,k+' step');
 if(saved.live)click('sim');assert.equal(saved.exhibitions.length,1,k+' final '+get('notice').textContent);
 assert.match(get('content').innerHTML,/FINAL RESULT/);ctx.SGEExtraModule.flush();
}
console.log('PASS: eight sport UI mocks boot, start, step, simulate, persist and render results through bridge.');
