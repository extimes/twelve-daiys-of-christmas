'use strict';
// Dependency-free Chromium smoke harness. Run through verify.ps1's process-tree deadline guard.
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const {spawn} = require('node:child_process');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../..');
const evidence = path.resolve(process.argv[2] || '');
const deadline = Date.parse(process.argv[3]);
if (!evidence.startsWith(path.join(root, 'evidence/runs/')) || !fs.statSync(evidence).isDirectory()) throw Error('Existing run evidence directory required');
if (!Number.isFinite(deadline) || deadline <= Date.now()) throw Error('Future shared deadline required');
const chrome = [path.join(process.env.PROGRAMFILES || 'C:/Program Files', 'Google/Chrome/Application/chrome.exe'), path.join(process.env['PROGRAMFILES(X86)'] || 'C:/Program Files (x86)', 'Microsoft/Edge/Application/msedge.exe')].find(p => fs.existsSync(p));
const report = {at: new Date().toISOString(), checks: [], matrix: {}, limits: ['Mobile is Chromium viewport/touch emulation, not a physical phone.', 'No Firefox or WebKit automation backend installed; installed Chrome does not provide those engines.', 'Browser smoke does not prove a full winning path, real-time ten minute departure, visibility pause or restart. Use existing deterministic suites and independent QA.']};
for (const engine of ['firefox', 'webkit']) for (const mode of ['desktop', 'mobile']) report.matrix[`${engine}-${mode}`] = {result:'blocked', reason:'No installed engine/automation backend found in inventory; no installation authorized.'};
let browser, server, socket;
let stderr = '';
const profile = path.join(evidence, 'chromium-profile');
const hardStop = setTimeout(() => { console.error('Shared/bounded deadline reached'); process.exit(124); }, Math.min(100000, deadline - Date.now()));
function check(name, details) { report.checks.push({name, result:'pass', details}); }
async function main() {
  if (!chrome) { for (const mode of ['desktop','mobile']) report.matrix[`chromium-${mode}`] = {result:'blocked', reason:'Installed Chrome/Edge not found'}; throw Error('Chromium unavailable'); }
  const assets = [];
  server = http.createServer((req,res) => {
    const url = new URL(req.url, 'http://localhost');
    if (!url.pathname.startsWith('/day-11/')) { res.writeHead(404).end(); return; }
    let file;
    try { file = path.resolve(root, 'game', decodeURIComponent(url.pathname.slice('/day-11/'.length)) || 'index.html'); } catch { res.writeHead(400).end(); return; }
    if (!file.startsWith(path.join(root,'game') + path.sep)) { res.writeHead(403).end(); return; }
    const type = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp'}[path.extname(file)] || 'application/octet-stream';
    fs.readFile(file, (err,data) => { assets.push({url:req.url,status:err?404:200}); res.writeHead(err?404:200, {'Content-Type':type,'Content-Security-Policy':"default-src 'self'; img-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'",'Cache-Control':'no-store'}); res.end(err?'Not found':data); });
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const args = ['--headless=new','--remote-debugging-address=127.0.0.1','--remote-debugging-port=0',`--user-data-dir=${profile}`,'--no-first-run','--no-default-browser-check','--disable-background-networking','--disable-component-update','--disable-sync','--metrics-recording-only','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost','about:blank'];
  report.browser = {executable:chrome, args, sandbox:'Default enabled; no sandbox/TLS disabling flags', origin};
  browser = spawn(chrome, args, {stdio:['ignore','pipe','pipe'], windowsHide:true});
  browser.stderr.on('data', b => { stderr += b; });
  browser.stdout.on('data', () => {});
  await new Promise((resolve,reject) => { const end = Math.min(Date.now()+15000, deadline); const t=setInterval(() => { if (/ERROR:|WARNING:|Access is denied|access.denied/i.test(stderr)) {clearInterval(t);reject(Error('Chromium emitted an operating-system/startup diagnostic; coverage blocked without retry: '+stderr));} else if (stderr.includes('DevTools listening on ')) {clearInterval(t);resolve();} else if (browser.exitCode !== null || Date.now()>end) {clearInterval(t);reject(Error('Chromium startup failed: '+stderr));} },100); browser.once('error', e=>{clearInterval(t);reject(e);}); });
  fs.writeFileSync(path.join(evidence,'chromium-startup.log'), stderr);
  const endpoint = /DevTools listening on (ws:\/\/[^\s]+)/.exec(stderr)[1];
  socket = new WebSocket(endpoint);
  await new Promise((resolve,reject)=>{socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',reject,{once:true});});
  let next=0; const pending=new Map(); const events=[];
  socket.addEventListener('message', ({data}) => { const m=JSON.parse(data); if (m.id) { const p=pending.get(m.id); if (p) {pending.delete(m.id);clearTimeout(p.timer);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);} } else events.push(m); });
  function send(method,params={},sessionId) { return new Promise((resolve,reject)=>{ const id=++next; const timer=setTimeout(()=>{pending.delete(id);reject(Error('CDP timeout '+method));},10000);pending.set(id,{resolve,reject,timer});socket.send(JSON.stringify({id,method,params,...(sessionId?{sessionId}:{})})); }); }
  for (const mobile of [false,true]) {
    const mode=mobile?'mobile':'desktop';
    const {targetId}=await send('Target.createTarget',{url:'about:blank'});
    const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true});
    const c=(method,params)=>send(method,params,sessionId);
    const evaluate=async expression=>{const r=await c('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
    await c('Page.enable'); await c('Runtime.enable'); await c('Network.enable');
    await c('Fetch.enable',{patterns:[{urlPattern:'*'}]});
    // Refuse every page network request outside this ephemeral loopback origin.
    const route = ({data}) => { const m=JSON.parse(data); if(m.method==='Fetch.requestPaused'&&m.sessionId===sessionId) { const allowed=m.params.request.url.startsWith(origin+'/'); c(allowed?'Fetch.continueRequest':'Fetch.failRequest',allowed?{requestId:m.params.requestId}:{requestId:m.params.requestId,errorReason:'BlockedByClient'}).catch(e=>console.error(e.message)); } };
    socket.addEventListener('message',route);
    await c('Emulation.setDeviceMetricsOverride',{width:mobile?360:1280,height:mobile?800:900,deviceScaleFactor:1,mobile});
    await c('Emulation.setTouchEmulationEnabled',{enabled:mobile,maxTouchPoints:mobile?1:0});
    await c('Page.navigate',{url:origin+'/day-11/'});
    for(let i=0;i<60;i++){if(await evaluate('document.readyState === "complete" && !!document.querySelector("#intro[open]")'))break;await new Promise(r=>setTimeout(r,100));}
    assert.equal(await evaluate('document.querySelector("#intro").open'),true);
    const click = async selector => { const box=await evaluate(`(()=>{const b=document.querySelector(${JSON.stringify(selector)});b.scrollIntoView({block:'center'});const r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()`); if(mobile){await c('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[box]});await c('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}else{await c('Input.dispatchMouseEvent',{type:'mousePressed',...box,button:'left',clickCount:1});await c('Input.dispatchMouseEvent',{type:'mouseReleased',...box,button:'left',clickCount:1});} };
    if(mobile) await click('#start'); else {await evaluate('document.querySelector("#start").focus()');await c('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});await c('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});}
    assert.equal(await evaluate('document.querySelector("#intro").open'),false);
    const wait = ()=>evaluate('new Promise(r=>setTimeout(r,600))');
    for(const station of ['make','wrap','load']) {await click(`[data-station="${station}"] .work`);await wait();}
    const state = await evaluate('({loaded:document.querySelector("#loaded").textContent,coins:document.querySelector("#coins").textContent,left:document.querySelector("#left").textContent,width:innerWidth,scroll:document.documentElement.scrollWidth,images:[...document.images].filter(i=>!i.complete||i.naturalWidth===0).map(i=>i.src)})');
    assert.equal(state.loaded,'1'); assert.ok(Number(state.coins)>0); assert.ok(state.scroll<=state.width,`horizontal overflow ${JSON.stringify(state)}`); assert.deepEqual(state.images,[]);
    check(`chromium-${mode}-smoke`,{...state,input:mobile?'CDP touch tap':'Enter start and mouse station buttons',path:'/day-11/'});
    const shot=await c('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(evidence,`chromium-${mode}.png`),Buffer.from(shot.data,'base64'));
    const faults=events.filter(e=>e.sessionId===sessionId && (e.method==='Runtime.exceptionThrown'||(e.method==='Runtime.consoleAPICalled'&&e.params.type==='error')||e.method==='Network.loadingFailed'||(e.method==='Network.responseReceived'&&e.params.response.status>=400)));
    assert.deepEqual(faults,[],JSON.stringify(faults));
    check(`chromium-${mode}-console-network`,{faults,requests:assets.length});
    report.matrix[`chromium-${mode}`]={result:'pass',scope:'Smoke only: start, manual chain, income, images, no horizontal overflow, console/network. Not full gameplay acceptance.'};
    await send('Target.closeTarget',{targetId});socket.removeEventListener('message',route);
  }
  report.requests=assets;
  await send('Browser.close');
}
main().catch(e=>{report.error=e.stack;const result=e.code==='ERR_ASSERTION'?'fail':'blocked';for(const mode of ['desktop','mobile']) if(!report.matrix[`chromium-${mode}`]) report.matrix[`chromium-${mode}`]={result,reason:e.message};console.error(e.stack);process.exitCode=result==='fail'?1:0;}).finally(async()=>{
  if(socket) socket.close();
  if(browser && browser.exitCode===null) { browser.kill(); await new Promise(r=>{browser.once('exit',r);setTimeout(r,3000);}); }
  if(server) await new Promise(r=>server.close(r));
  clearTimeout(hardStop);
  report.cleanup={serverClosed:!server?.listening,browserExitCode:browser?.exitCode??null,browserSignal:browser?.signalCode??null};
  fs.writeFileSync(path.join(evidence,'chromium-startup.log'), stderr);
  fs.writeFileSync(path.join(evidence,'browser-report.json'),JSON.stringify(report,null,2));
  console.log(JSON.stringify(report,null,2));
});
