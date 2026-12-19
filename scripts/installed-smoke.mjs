import {spawn} from 'node:child_process';
import {mkdtemp,readdir,readFile,writeFile,mkdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
const profile=await mkdtemp(join(tmpdir(),'manifest-installed-qa-'));
const chrome=spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',['--headless=new','--window-size=1440,900','--no-first-run','--disable-background-networking','--remote-debugging-port=9339','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let ws;
const assert=(condition,message)=>{if(!condition)throw Error(message)};
try{
 let info;for(let i=0;i<25;i++){try{info=await(await fetch('http://127.0.0.1:9339/json/version')).json();break}catch{}await sleep(250)}
 assert(info,'Debug browser did not open');
 ws=new WebSocket(info.webSocketDebuggerUrl);await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject});
 let id=0;const replies=new Map();const errors=[];
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){replies.get(m.id)?.(m);replies.delete(m.id)}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text);else if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')errors.push(m.params.args.map(x=>x.value??x.description).join(' '))};
 const send=(method,params={},sessionId)=>new Promise((resolve,reject)=>{const key=++id;const timer=setTimeout(()=>{replies.delete(key);reject(Error('CDP timeout: '+method))},15000);replies.set(key,m=>{clearTimeout(timer);resolve(m)});ws.send(JSON.stringify({id:key,method,params,...sessionId&&{sessionId}}))});
 const load=await send('Extensions.loadUnpacked',{path:resolve('dist')});assert(load.result?.id,'Unpacked load failed: '+JSON.stringify(load));
 async function openTab(){
  const page=await send('Target.createTarget',{url:'about:blank'});const target=page.result.targetId;const attach=await send('Target.attachToTarget',{targetId:target,flatten:true});const session=attach.result.sessionId;
  await send('Runtime.enable',{},session);await send('Performance.enable',{},session);await send('Page.enable',{},session);await send('Page.navigate',{url:'chrome://newtab/'},session);
  return {target,session};
 }
 const evaluate=async(expression,session)=>{const result=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true},session);if(result.result?.exceptionDetails)throw Error(JSON.stringify(result.result.exceptionDetails));return result.result?.result?.value};
 async function waitFor(expression,session,timeout=7000){for(let elapsed=0;elapsed<timeout;elapsed+=100){const value=await evaluate(expression,session).catch(()=>false);if(value)return value;await sleep(100)}throw Error('Timed out: '+expression)}
 const tab=await openTab();const s=tab.session;
 await waitFor('!!document.querySelector(".onboard")',s);
 const measure='({nav:Math.round(performance.getEntriesByType("navigation")[0]?.domContentLoadedEventEnd||0),dashboardReady:Math.round(performance.getEntriesByName("manifest-dashboard-ready")[0]?.startTime||0),wallpaperReady:Math.round(performance.getEntriesByName("manifest-wallpaper-ready")[0]?.startTime||0),firstPaint:Math.round(performance.getEntriesByName("first-paint")[0]?.startTime||0),fontReady:document.fonts.check(\'italic 900 100px "Barlow Condensed"\')})';
 const fresh=await evaluate('({url:location.href,title:document.title,onboarding:!!document.querySelector(".onboard"),chromeStorage:!!globalThis.chrome?.storage?.local,wallpaper:document.querySelector(".wallpaper img")?.getAttribute("src"),noSignaturePreview:!document.querySelector(".onboard .signature")})',s);
 await waitFor('!!performance.getEntriesByName("manifest-wallpaper-ready")[0]',s);const cold=await evaluate(measure,s);
 assert(fresh.url.startsWith('chrome-extension://')&&fresh.chromeStorage&&fresh.noSignaturePreview&&fresh.wallpaper?.includes('carbon')&&cold.fontReady,'Fresh startup failed');
 await evaluate('(()=>{const input=document.querySelector(".onboard input");Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set.call(input,"Paim QA");input.dispatchEvent(new Event("input",{bubbles:true}));document.querySelector(".onboard .primary").click()})()',s);
 await waitFor('document.querySelector(".onboard h1")?.textContent==="Set the atmosphere."',s);
 const step2=await evaluate('({items:document.querySelectorAll(".onboard-wall-grid button").length,selected:document.querySelector(".onboard-wall-grid [aria-pressed=true]")?.textContent})',s);
 await evaluate('document.querySelector(".onboard .primary").click()',s);await waitFor('document.querySelectorAll(".preset-grid button").length===6',s);
 const step3=await evaluate('({presets:document.querySelectorAll(".preset-grid button").length,selected:document.querySelector(".preset-grid [aria-pressed=true]")?.textContent})',s);
 await evaluate('[...document.querySelectorAll(".preset-grid button")].find(x=>x.textContent.includes("Crimson")).click()',s);
 await evaluate('document.querySelector(".onboard .primary").click()',s);
 await waitFor('!!document.querySelector(".greeting")',s);const greeting=await evaluate('({buttons:document.querySelectorAll(".greeting button").length,hidden:getComputedStyle(document.querySelector("main")).visibility==="hidden",blur:getComputedStyle(document.querySelector(".greeting-poster")).filter,text:document.querySelector(".greeting")?.textContent})',s);
 await waitFor('!document.querySelector(".greeting")&&getComputedStyle(document.querySelector("main")).visibility==="visible"',s);
 const dashboard=await evaluate('({welcome:document.querySelector(".welcome")?.textContent,outline:getComputedStyle(document.querySelector(".clock")).webkitTextStrokeColor,font:getComputedStyle(document.querySelector(".clock")).fontFamily,fontLoaded:document.fonts.check(\'italic 900 100px "Barlow Condensed"\')})',s);
 assert(step2.items===6&&step2.selected==='Carbon Circuit'&&step3.presets===6&&step3.selected.includes('Platinum')&&greeting.buttons===0&&greeting.hidden&&greeting.blur.includes('blur(')&&dashboard.welcome==='Welcome, Paim QA.'&&dashboard.fontLoaded,'Onboarding or signature failed: '+JSON.stringify({step2,step3,greeting,dashboard}));
 await evaluate('document.querySelector(".add").click()',s);await waitFor('document.querySelector(".library")?.open',s);
 const expected=Object.keys(JSON.parse(await readFile('src/brand-icons.json','utf8'))).length;
 const catalogue=await evaluate('(async()=>{const imgs=[...document.querySelectorAll(".catalogue-grid .brand-icon")];imgs.forEach(x=>x.loading="eager");const decoded=await Promise.all(imgs.map(x=>x.decode().then(()=>true).catch(()=>false)));return {entries:document.querySelectorAll(".catalogue-grid button").length,authentic:imgs.length,decoded:decoded.filter(Boolean).length}})()',s);
 assert(catalogue.entries===90&&catalogue.authentic===expected&&catalogue.decoded===expected,'Brand assets failed to decode: '+JSON.stringify(catalogue));
 await evaluate('document.querySelector(".catalogue-grid button").click()',s);await waitFor('document.querySelector(".catalogue-grid button").disabled',s);
 await evaluate('document.querySelector(".library .drawer-head button").click()',s);
 const shortcut=await evaluate('document.querySelector(".shortcut img")?.getAttribute("src")',s);assert(shortcut==='/shortcut-icons/facebook.svg','Saved shortcut icon incorrect');
 await send('Page.reload',{},s);await waitFor('!!document.querySelector(".greeting")',s);await waitFor('!!performance.getEntriesByName("manifest-wallpaper-ready")[0]',s);const warm=await evaluate(measure,s);
 await waitFor('!document.querySelector(".greeting")',s);await sleep(380);
 await mkdir('docs',{recursive:true});const shot=await send('Page.captureScreenshot',{format:'png'},s);await writeFile('docs/installed-dashboard-preview.png',Buffer.from(shot.result.data,'base64'));
 await evaluate('document.querySelector("header button").click()',s);await waitFor('document.querySelector(".drawer")?.open',s);
 const categories=await evaluate('document.querySelectorAll(".settings-layout nav button").length',s);
 await evaluate('[...document.querySelectorAll("nav button")].find(x=>x.textContent==="Advanced").click()',s);await evaluate('[...document.querySelectorAll("summary")].find(x=>x.textContent==="About").click()',s);
 const about=await evaluate('document.querySelector(".about-brand").nextElementSibling.textContent',s);
 assert(categories===5&&about==='Manifest 1.2.0 · @paim41','Settings/UTF-8 failed');
 await evaluate('[...document.querySelectorAll("nav button")].find(x=>x.textContent==="Wallpaper").click()',s);
 await send('DOM.enable',{},s);const doc=await send('DOM.getDocument',{},s);const input=await send('DOM.querySelector',{nodeId:doc.result.root.nodeId,selector:'.settings-content input[type=file]'},s);
 const inventory=JSON.parse(await readFile('docs/wallpaper-inventory/catalogue.json','utf8'));
 const files=inventory.map(item=>resolve(item.source));const importResult=await send('DOM.setFileInputFiles',{nodeId:input.result.nodeId,files},s);assert(!importResult.error,'File picker import failed');
 const ids=inventory.map(item=>item.id);
 const imported=await waitFor(`(async()=>{const db=await new Promise(r=>{const q=indexedDB.open('manifest-media',1);q.onsuccess=()=>r(q.result)});const rows=await new Promise(r=>{const q=db.transaction('wallpapers').objectStore('wallpapers').getAll();q.onsuccess=()=>r(q.result)});db.close();const matches=rows.filter(x=>${JSON.stringify(ids)}.includes(x.id));return matches.length===16&&matches.every(x=>x.poster?.size>0)?{records:matches.length,static:matches.filter(x=>x.type.startsWith('image/')).length,live:matches.filter(x=>x.type.startsWith('video/')).length,posters:matches.filter(x=>x.poster?.size>0).length}:false})()`,s,90000);
 await waitFor('document.querySelector(".wallpaper video")?.paused===false',s,15000);
 await evaluate('document.querySelector(".drawer-head button").click()',s);
 const video=await evaluate('({poster:document.querySelector(".wallpaper img")?.src.startsWith("blob:"),playing:document.querySelector(".wallpaper video")?.paused===false})',s);
 async function sample(mode){
  const processTimes=async()=>{const p=await send('SystemInfo.getProcessInfo');return p.result?.processInfo||[]};
  const before=await processTimes();const perfBefore=await send('Performance.getMetrics',{},s);await sleep(1000);const after=await processTimes();const perfAfter=await send('Performance.getMetrics',{},s);
  const metric=(r,name)=>r.result?.metrics?.find(x=>x.name===name)?.value;
  const prev=new Map(before.map(x=>[x.id,x.cpuTime]));
  const delta=after.filter(x=>prev.has(x.id)).reduce((sum,x)=>sum+Math.max(0,x.cpuTime-prev.get(x.id)),0);
  return {mode,playing:await evaluate('document.querySelector(".wallpaper video")?.paused===false',s),poster:await evaluate('document.querySelector(".wallpaper img")?.src.startsWith("blob:")',s),jsHeapMB:Math.round((metric(perfAfter,'JSHeapUsedSize')||0)/1048576*100)/100,rendererTaskMs:Math.round(((metric(perfAfter,'TaskDuration')||0)-(metric(perfBefore,'TaskDuration')||0))*1000),isolatedChromeCpuMs:before.length&&after.length?Math.round(delta*1000):null};
 }
 const balanced=await sample('Balanced');
 const setMode=async(mode)=>{await evaluate('document.querySelector("header button").click()',s);await evaluate('[...document.querySelectorAll("nav button")].find(x=>x.textContent==="Advanced").click()',s);await evaluate(`(()=>{const el=[...document.querySelectorAll(".settings-content select")].find(el=>[...el.options].some(o=>o.value==="eco"));el.value="${mode}";el.dispatchEvent(new Event("change",{bubbles:true}));})()`,s);await evaluate('document.querySelector(".drawer-head button").click()',s);await sleep(400)};
 await setMode('visual');await waitFor('document.querySelector(".wallpaper video")?.paused===false',s);const visual=await sample('Visual');
 const hidden=await send('Target.createTarget',{url:'about:blank'});await send('Target.activateTarget',{targetId:hidden.result.targetId});await sleep(300);
 const hiddenState=await evaluate('({hidden:document.hidden,paused:document.querySelector(".wallpaper video")?.paused===true})',s);
 await send('Target.closeTarget',{targetId:hidden.result.targetId});await send('Target.activateTarget',{targetId:tab.target});await sleep(300);
 const resumed=await evaluate('document.querySelector(".wallpaper video")?.paused===false',s);
 await setMode('eco');await waitFor('!document.querySelector(".wallpaper video")',s);const eco=await sample('Eco');
 assert(video.poster&&video.playing&&balanced.playing&&visual.playing&&!eco.playing&&eco.poster===true,'Performance mode playback failed');
 // Populate V1.1 data within same real extension origin; imported media is deliberately left intact.
 const seeded=await evaluate(`(async()=>{const canvas=document.createElement('canvas');canvas.width=64;canvas.height=36;const ctx=canvas.getContext('2d');ctx.fillStyle='#28313e';ctx.fillRect(0,0,64,36);const blob=await new Promise(r=>canvas.toBlob(r,'image/png'));const db=await new Promise((r,j)=>{const q=indexedDB.open('manifest-media',1);q.onupgradeneeded=()=>q.result.createObjectStore('wallpapers',{keyPath:'id'});q.onsuccess=()=>r(q.result);q.onerror=j});await new Promise((r,j)=>{const t=db.transaction('wallpapers','readwrite');t.objectStore('wallpapers').put({id:'v11-existing-media',name:'Existing PNG',type:'image/png',size:blob.size,blob,poster:blob});t.oncomplete=r;t.onerror=j});db.close();await chrome.storage.local.set({settings:{schemaVersion:2,profile:{nickname:'Legacy User'},onboarding:true,greeting:{enabled:true,frequency:'off',duration:3100},appearance:{theme:'platinum',accent:'electric-blue',layout:'compact'},clock:{format:'24',seconds:false,date:'short'},search:{engine:'bing'},shortcuts:[{id:'legacy',label:'GitHub',url:'https://github.com/',icon:'globe'}],wallpaper:{id:'v11-existing-media',darkness:42,blur:2},weather:{enabled:true,city:'Kuala Lumpur',country:'Malaysia',lat:3.14,lon:101.69,unit:'C',mode:'expanded'},performance:'eco'},'weather:3.14,101.69':{temperature_2m:29,apparent_temperature:32,relative_humidity_2m:80,weather_code:0,wind_speed_10m:4,time:Date.now()}});return true})()`,s);
 const next=await openTab();const nextSession=next.session;await waitFor('document.querySelector(".welcome")?.textContent==="Welcome, Legacy User."',nextSession);
 const migrated=await evaluate('({onboarding:!!document.querySelector(".onboard"),welcome:document.querySelector(".welcome")?.textContent,wallpaper:document.querySelector(".wallpaper img")?.src.startsWith("blob:"),icon:document.querySelector(".shortcut img")?.getAttribute("src"),accent:getComputedStyle(document.querySelector(".clock")).webkitTextStrokeColor,greeting:!!document.querySelector(".greeting"),weather:document.querySelector(".weather")?.textContent})',nextSession);
 await send('Network.enable',{},nextSession);const offlineSet=await send('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0},nextSession);await send('Page.reload',{},nextSession);
 await waitFor('document.querySelector(".welcome")?.textContent==="Welcome, Legacy User."',nextSession);
 const offline=await evaluate('({welcome:document.querySelector(".welcome")?.textContent,wallpaper:document.querySelector(".wallpaper img")?.src.startsWith("blob:"),clock:!!document.querySelector(".clock"),weather:document.querySelector(".weather")?.textContent,storage:!!globalThis.chrome?.storage?.local})',nextSession);
 await evaluate('document.querySelector("header button").click()',nextSession);await evaluate('[...document.querySelectorAll("nav button")].find(x=>x.textContent==="Appearance").click()',nextSession);await evaluate('document.querySelector(".swatches button[aria-label=Platinum]").click()',nextSession);await sleep(250);
 const persisted=await evaluate('(async()=>{const x=await chrome.storage.local.get(["settings","settingsV2Backup"]);return {schema:x.settings.schemaVersion,wallpaper:x.settings.wallpaper.id,previousAccent:x.settingsV2Backup?.appearance.accent,accent:x.settings.appearance.accent}})()',nextSession);
 const themes=[];for(const folder of await readdir('companion-themes')){const result=await send('Extensions.loadUnpacked',{path:resolve('companion-themes',folder)});themes.push({folder,accepted:!!result.result?.id,error:result.error?.message})}
 const report={fresh,cold,step2,step3,greeting,dashboard,catalogue,shortcut,warm,categories,about,imported,video,performance:[balanced,visual,eco],hiddenState,resumed,seeded,migrated,offlineEmulation:!offlineSet.error,offline,persisted,themes,errors};
 console.log(JSON.stringify(report,null,2));await writeFile('docs/installed-qa-results.json',JSON.stringify(report,null,2));
 assert(seeded&&!migrated.onboarding&&migrated.wallpaper&&migrated.icon==='/shortcut-icons/github.svg'&&!migrated.greeting&&offline.wallpaper&&offline.clock&&offline.weather?.includes('Kuala Lumpur')&&persisted.schema===3&&persisted.wallpaper==='v11-existing-media'&&persisted.previousAccent==='electric-blue'&&themes.every(x=>x.accepted)&&!errors.length,'Installed migration/console/theme validation failed');
}finally{ws?.close();chrome.kill()}
