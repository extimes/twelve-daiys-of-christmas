// Observer's own visual check: real clock for animations, seeded just below 600.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),p=require('path');const g=p.join(__dirname,'../../game'),o=process.argv[2];
const s=http.createServer((q,r)=>{const f=p.join(g,q.url==='/'?'index.html':q.url.split('?')[0]);try{const b=fs.readFileSync(f);r.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'}[p.extname(f)]});r.end(b)}catch{r.writeHead(404).end()}}).listen(0,async()=>{
const b=await chromium.launch({chromiumSandbox:true}),c=await b.newContext({viewport:{width:360,height:800},hasTouch:true,isMobile:true}),pg=await c.newPage();const out={};
await pg.addInitScript(()=>{let w;Object.defineProperty(window,'Workshop',{configurable:true,get:()=>w,set:v=>{const f=v.createState;v.createState=()=>Object.assign(f(),window.__seeded?{}:{loaded:598,made:600,wrapped:2,elapsedMs:332400,coins:40});w=v}})});
await pg.goto('http://127.0.0.1:'+s.address().port+'/');
await pg.click('#start');await pg.waitForTimeout(250);await pg.screenshot({path:o+'/1-door.png'});await pg.waitForTimeout(900);
const load='[data-station=load] .work';await pg.tap(load);await pg.waitForTimeout(200);await pg.screenshot({path:o+'/2-cargo.png'});await pg.waitForTimeout(800);await pg.tap(load);await pg.waitForTimeout(1300);
await pg.screenshot({path:o+'/3-victory.png'});out.title=await pg.textContent('#resultTitle');out.time=await pg.textContent('#scoreTime');
await pg.fill('#initials','a1');await pg.click('.save');out.short=await pg.textContent('#scoreError');await pg.fill('#initials','jz1');await pg.click('.save');out.saved=await pg.textContent('#scoreStatus');
await pg.click('#keep');await pg.waitForTimeout(3000);await pg.screenshot({path:o+'/4-bonus.png'});out.label=await pg.textContent('#clockLabel');out.completed=await pg.textContent('#completed');out.dialog=await pg.evaluate(()=>document.querySelector('#result').open);
for(const id of ['make','wrap','load']){await pg.tap(`[data-station=${id}] .work`);await pg.waitForTimeout(850)}out.loaded=await pg.textContent('#loaded');
await pg.click('#finish');await pg.waitForTimeout(700);await pg.screenshot({path:o+'/5-summary.png'});out.summary=await pg.textContent('#resultTitle');out.formHidden=await pg.evaluate(()=>document.querySelector('#scoreForm').hidden);
await pg.reload();out.afterReload=await pg.textContent('#intro .score-list');out.store=await pg.evaluate(()=>JSON.stringify({...localStorage}));console.log(out);await b.close();s.close()});
