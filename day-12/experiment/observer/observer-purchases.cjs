// Is a purchase ever made with too few coins, or was the button's displayed state simply one frame old?
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),p=require('path');const {CHECKS,FAST_CLOCK}=require('../../browser/checks.cjs');const root=p.join(__dirname,'../../..');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const s=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u.endsWith('/'))u+='index.html';try{const b=fs.readFileSync(p.join(root,u));r.writeHead(200,{'Content-Type':T[p.extname(u)]||'text/plain'});r.end(b)}catch{r.writeHead(404).end()}}).listen(0,async()=>{
const b=await chromium.launch({chromiumSandbox:true}),play=CHECKS.find(c=>c.name==='play-win'),tot={};
const one=async(g)=>{const c=await b.newContext({viewport:{width:360,height:800},hasTouch:true,isMobile:true}),pg=await c.newPage();
await pg.addInitScript({content:FAST_CLOCK});await pg.addInitScript(()=>{let w;window.__p={bought:0,overdrawn:0,stale:0};Object.defineProperty(window,'Workshop',{configurable:true,get:()=>w,set:v=>{const buy=v.buy;v.buy=(st,id,k)=>{const q=v.quote(st,id,k),dis=document.querySelector(`[data-station=${id}] .buy[data-kind=${k}]`).hasAttribute('aria-disabled'),n=buy(st,id,k);if(n!==st){__p.bought++;if(st.coins<q.cost||n.coins<0)__p.overdrawn++;if(dis)__p.stale++}return n};w=v}})});
await pg.goto(`http://127.0.0.1:${s.address().port}/${g}/game/`);let r='pass';try{await play.run({page:pg,mobile:true,shot:async()=>{}})}catch(e){r=String(e.message).split('\n')[0]}
const t=tot[g]=tot[g]||{games:0,bought:0,overdrawn:0,stale:0,results:{}},x=await pg.evaluate(()=>window.__p);t.games++;for(const k in x)t[k]+=x[k];t.results[r]=(t.results[r]||0)+1;await c.close()};
const end=Date.now()+45000;await Promise.all(['day-11','day-11.2','day-11','day-11.2'].map(async g=>{while(Date.now()<end)await one(g)}));console.log(JSON.stringify(tot,null,1));await b.close();s.close()});
