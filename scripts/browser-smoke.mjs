import {spawn} from 'node:child_process';
import {createServer} from 'node:http';
import {readFile, mkdtemp,writeFile,mkdir} from 'node:fs/promises';
import {resolve,extname,join} from 'node:path';
import {tmpdir} from 'node:os';
const root=resolve('dist');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.woff':'font/woff','.ico':'image/x-icon','.webp':'image/webp','.png':'image/png'};
const server=createServer(async(req,res)=>{try{const path=resolve(root,'.'+(req.url==='/'?'/index.html':req.url));if(!path.startsWith(root))throw Error('path');res.setHeader('Content-Type',mime[extname(path)]||'application/octet-stream');res.end(await readFile(path))}catch{res.writeHead(404);res.end()}});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url='http://127.0.0.1:'+server.address().port;
const profile=await mkdtemp(join(tmpdir(),'manifest-browser-qa-'));
const chrome=spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',['--headless=new','--window-size=1440,900','--no-first-run','--disable-background-networking','--remote-debugging-port=9338','--user-data-dir='+profile,url],{windowsHide:true,stdio:'ignore'});
let ws;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
try{
 let target;for(let i=0;i<25;i++){try{target=(await (await fetch('http://127.0.0.1:9338/json/list')).json()).find(x=>x.type==='page'&&x.url.startsWith(url));if(target)break}catch{}await sleep(250)}
 if(!target)throw Error('Browser target not available');
 ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject});
 let id=0;const callbacks=new Map();const errors=[];ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){callbacks.get(m.id)?.(m);callbacks.delete(m.id)}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text)};
 const send=(method,params={})=>new Promise(resolve=>{const key=++id;callbacks.set(key,resolve);ws.send(JSON.stringify({id:key,method,params}))});
 await send('Runtime.enable');
 const run=async expression=>{const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.result?.exceptionDetails)throw Error(JSON.stringify(r.result.exceptionDetails));return r.result?.result?.value};
 for(let i=0;i<40;i++){if(await run('!!document.querySelector(".onboard")'))break;await sleep(100)}
 const cold=await run('({onboarding:!!document.querySelector(".onboard"),fonts:document.fonts.check(\'italic 900 100px "Barlow Condensed"\'),nav:Math.round(performance.getEntriesByType("navigation")[0].domContentLoadedEventEnd),dashboardReady:Math.round(performance.getEntriesByName("manifest-dashboard-ready")[0]?.startTime||0),wallpaperReady:Math.round(performance.getEntriesByName("manifest-wallpaper-ready")[0]?.startTime||0)})');
 const onboardingClean=await run('!document.querySelector(".onboard .signature")&&document.querySelector(".onboard h1").textContent==="Make it yours."');
 await run('document.querySelector(".onboard .primary").click()');await sleep(150);
 const stepTwo=await run('({title:document.querySelector(".onboard h1")?.textContent,tiles:document.querySelectorAll(".onboard-wall-grid button").length,selected:document.querySelector(".onboard-wall-grid [aria-pressed=true]")?.textContent})');
 await run('[...document.querySelectorAll(".onboard-tabs button")].find(x=>x.textContent==="Live Wallpapers").click()');
 await sleep(100);
 const liveEmpty=await run('!!document.querySelector(".onboard input[type=file]")');
 await run('[...document.querySelectorAll(".onboard-tabs button")].find(x=>x.textContent==="Static Wallpapers").click()');
 await run('document.querySelector(".onboard .primary").click()');await sleep(150);
 const stepThree=await run('({title:document.querySelector(".onboard h1")?.textContent,presets:document.querySelectorAll(".preset-grid button").length,selected:document.querySelector(".preset-grid [aria-pressed=true]")?.textContent})');
 await run('[...document.querySelectorAll(".preset-grid button")].find(x=>x.textContent.includes("Crimson")).click()');
 await run('document.querySelector(".onboard .primary").click()');await sleep(250);
 const greeting=await run('({present:!!document.querySelector(".greeting"),buttons:document.querySelectorAll(".greeting button").length,hidden:getComputedStyle(document.querySelector("main")).visibility==="hidden"})');
 await sleep(1600);
 const dashboard=await run('({welcome:document.querySelector(".welcome")?.textContent,clock:document.querySelector(".clock")?.textContent,search:!!document.querySelector(".search input"),greeting:!!document.querySelector(".greeting"),outline:getComputedStyle(document.querySelector(".clock")).webkitTextStrokeColor})');
 await run('document.querySelector(".add").click()');await sleep(100);
 const library=await run('({open:document.querySelector(".library").open,count:document.querySelectorAll(".catalogue-grid button").length,authentic:document.querySelectorAll(".catalogue-grid .brand-icon").length})');
 await run('document.querySelector(".catalogue-grid button").click()');await sleep(100);
 const addedDisabled=await run('document.querySelector(".catalogue-grid button").disabled');
 await run('document.querySelector(".library .drawer-head button").click()');await sleep(80);
 const shortcut=await run('({label:document.querySelector(".shortcut a>span:last-child")?.textContent,icon:document.querySelector(".shortcut a img")?.getAttribute("src")})');
 await run('document.querySelector("header button").click()');await sleep(100);
 const settingsCount=await run('document.querySelectorAll(".settings-layout nav button").length');
 await run('[...document.querySelectorAll("nav button")].find(x=>x.textContent==="Advanced").click()');
 await run('[...document.querySelectorAll("summary")].find(x=>x.textContent==="About").click()');
 const about=await run('document.querySelector(".about-brand").nextElementSibling.textContent');
 await run('[...document.querySelectorAll("nav button")].find(x=>x.textContent==="Wallpaper").click()');await sleep(150);
 const gallery=await run('document.querySelectorAll(".wall-card").length');
 await run('document.querySelectorAll(".wall-card button")[3].click()');await sleep(150);
 const wallpaper=await run('document.querySelector(".wallpaper img")?.getAttribute("src")');
 await send('Page.reload');await sleep(650);
 const warm=await run('({greeting:!!document.querySelector(".greeting"),wallpaper:document.querySelector(".wallpaper img")?.getAttribute("src"),nav:Math.round(performance.getEntriesByType("navigation")[0].domContentLoadedEventEnd),dashboardReady:Math.round(performance.getEntriesByName("manifest-dashboard-ready")[0]?.startTime||0),wallpaperReady:Math.round(performance.getEntriesByName("manifest-wallpaper-ready")[0]?.startTime||0)})');
 await sleep(1500);
 await mkdir('docs',{recursive:true});const shot=await send('Page.captureScreenshot',{format:'png'});await writeFile('docs/dashboard-preview.png',Buffer.from(shot.result.data,'base64'));
 // Import one supplied video in the isolated profile; its data never enters the package.
 await run('document.querySelector("header button").click()');await sleep(80);
 await run('[...document.querySelectorAll("nav button")].find(x=>x.textContent==="Wallpaper").click()');await sleep(80);
 await send('DOM.enable');const doc=await send('DOM.getDocument');const input=await send('DOM.querySelector',{nodeId:doc.result.root.nodeId,selector:'.settings-content input[type=file]'});
 await send('DOM.setFileInputFiles',{nodeId:input.result.nodeId,files:[resolve('4KWallpaperLive/4KLIVE (6).mp4')]});
 let video={};for(let i=0;i<35;i++){video=await run('({poster:document.querySelector(".wallpaper img")?.getAttribute("src")?.startsWith("blob:"),video:!!document.querySelector(".wallpaper video"),playing:document.querySelector(".wallpaper video")?.paused===false})');if(video.poster&&video.playing)break;await sleep(300)}
 await run('[...document.querySelectorAll("nav button")].find(x=>x.textContent==="Advanced").click()');
 await run('(()=>{const el=[...document.querySelectorAll(".settings-content select")].find(el=>[...el.options].some(o=>o.value==="eco"));el.value="eco";el.dispatchEvent(new Event("change",{bubbles:true}));})()');await sleep(250);
 const eco=await run('({poster:document.querySelector(".wallpaper img")?.getAttribute("src")?.startsWith("blob:"),video:!!document.querySelector(".wallpaper video")})');
 const report={cold,onboardingClean,stepTwo,liveEmpty,stepThree,greeting,dashboard,library,addedDisabled,shortcut,settingsCount,about,gallery,wallpaper,warm,video,eco,errors};console.log(JSON.stringify(report,null,2));
 if(!cold.onboarding||!cold.fonts||!onboardingClean||stepTwo.tiles!==6||!liveEmpty||stepThree.presets!==6||!greeting.present||greeting.buttons!==0||!greeting.hidden||!dashboard.search||dashboard.greeting||!library.open||library.count!==90||library.authentic!==73||!addedDisabled||shortcut.label!=='Facebook'||!shortcut.icon||settingsCount!==5||about!=='Manifest 1.2.0 · @paim41'||gallery!==6||!wallpaper||!warm.greeting||!warm.wallpaper||!video.poster||!video.playing||!eco.poster||eco.video||errors.length)throw Error('Smoke assertions failed');
}finally{ws?.close();chrome.kill();server.close()}

