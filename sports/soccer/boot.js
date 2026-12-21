(function(){
const p=new URLSearchParams(location.search),id=p.get('world'),embedded=p.get('hub')==='1';
if(!embedded||window.parent===window||!window.parent.SGEHubBridge){document.getElementById('engineStatus').textContent='Open Soccer through the Universe Hub.';return}
const bridge=window.parent.SGEHubBridge,initial=bridge.load(id,'soccer');
const storage={getItem(){return JSON.stringify(initial.db)},setItem(){}};
SGESoccerRuntime({window,document,storage,initial,date:()=>bridge.date(id),onSave:s=>bridge.save(id,s,'soccer'),alert:window.alert.bind(window),confirm:window.confirm.bind(window),prompt:window.prompt.bind(window)});
window.addEventListener('pagehide',()=>{try{window.SGESoccerModule?.flush()}catch(_){}});
})();