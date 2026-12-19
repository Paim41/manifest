import http from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {join,extname} from 'node:path';
import {spawn} from 'node:child_process';
import {mkdtemp} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';

const ROOT='dist-website';
const MIME={'.html':'text/html','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.woff':'font/woff','.json':'application/json','.ico':'image/x-icon','.txt':'text/plain'};
const server=http.createServer(async(req,res)=>{
 const urlPath=(req.url||'/').split('?')[0];
 let file=join(ROOT,urlPath==='/'||urlPath.startsWith('/demo')?'index.html':urlPath);
 try{const data=await readFile(file);res.writeHead(200,{'Content-Type':MIME[extname(file)]||'application/octet-stream'});res.end(data);}
 catch{res.writeHead(404);res.end('Not found');}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const {port}=server.address();
const base=`http://127.0.0.1:${port}`;
const profile=await mkdtemp(join(tmpdir(),'manifest-site-qa-'));
const chrome=spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',[
 '--headless=new','--window-size=1440,900','--no-first-run','--disable-background-networking',
 '--remote-debugging-port=9345','--user-data-dir='+profile,'about:blank'
],{windowsHide:true,stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ws,id=0;const pending=new Map(),errors=[];
try{
 let info;for(let i=0;i<30;i++){try{info=await(await fetch('http://127.0.0.1:9345/json/version')).json();break}catch{}await sleep(200)}
 assert(info,'Chrome unavailable');
 ws=new WebSocket(info.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){pending.get(m.id)?.(m);pending.delete(m.id);}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text);};
 const send=(method,params={},sessionId)=>new Promise(r=>{const n=++id;pending.set(n,r);ws.send(JSON.stringify({id:n,method,params,...(sessionId?{sessionId}:{})}))});
 const evalIn=async(expression,sessionId)=>{const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true},sessionId);if(r.result?.exceptionDetails)throw Error(r.result.exceptionDetails.text);return r.result?.result?.value};
 const t=await send('Target.createTarget',{url:'about:blank'});
 const s=(await send('Target.attachToTarget',{targetId:t.result.targetId,flatten:true})).result.sessionId;
 await send('Runtime.enable',{},s);await send('Page.enable',{},s);
 await mkdir('docs',{recursive:true});

 // 1) Landing page
 await send('Page.navigate',{url:base+'/'},s);
 await sleep(1200);
 const landing=await evalIn(`({title:document.title,h1:document.querySelector('h1')?.textContent,themes:document.querySelectorAll('.site-theme-card').length,features:document.querySelectorAll('.feature-card').length,overflow:document.documentElement.scrollWidth>window.innerWidth})`,s);
 assert.equal(landing.themes,6);assert.equal(landing.features,12);assert.equal(landing.overflow,false);
 const shot1=await send('Page.captureScreenshot',{format:'png'},s);
 await writeFile('docs/website-landing-preview.png',Buffer.from(shot1.result.data,'base64'));

 // 2) Authentic /demo route
 await send('Page.navigate',{url:base+'/demo'},s);
 await sleep(2000);
 const demo=await evalIn(`({title:document.title,hasApp:!!document.querySelector('.app'),hasBack:!!document.querySelector('.demo-back-pill'),wallpaper:document.querySelector('.wallpaper img')?.getAttribute('src'),hasOnboard:!!document.querySelector('.onboard')})`,s);
 assert(demo.hasApp&&demo.hasBack,'Demo did not mount');
 const shot2=await send('Page.captureScreenshot',{format:'png'},s);
 await writeFile('docs/website-demo-preview.png',Buffer.from(shot2.result.data,'base64'));

 console.log(JSON.stringify({landing,demo,errors},null,2));
 assert.equal(errors.length,0,'Console errors: '+JSON.stringify(errors));
}finally{ws?.close();chrome.kill();server.close();}
