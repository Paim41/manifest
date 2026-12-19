import {spawn} from 'node:child_process';
import {mkdtemp,readdir,readFile,writeFile,mkdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
const profileName=process.argv[2]==='public'?'public':'personal',root=profileName==='personal'?'dist':'dist-public';
const catalogue=JSON.parse(await readFile(root+'/wallpapers/catalog.json','utf8'));
const expectedIcons=Object.keys(JSON.parse(await readFile('src/brand-icons.json','utf8'))).length+Object.keys(catalogue.personalIcons||{}).length;
const profile=await mkdtemp(join(tmpdir(),'manifest-v121-'+profileName+'-'));
const chrome=spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',['--headless=new','--window-size=1440,900','--no-first-run','--disable-background-networking','--remote-debugging-port=9339','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let ws;const errors=[],warnings=[];
const assert=(condition,message)=>{if(!condition)throw Error(message)};
try{
 let info;for(let i=0;i<25;i++){try{info=await(await fetch('http://127.0.0.1:9339/json/version')).json();break}catch{}await sleep(250)}
 assert(info,'Isolated Chrome unavailable');ws=new WebSocket(info.webSocketDebuggerUrl);await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject});
 let id=0;const replies=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){replies.get(m.id)?.(m);replies.delete(m.id)}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text);else if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')errors.push(m.params.args.map(x=>x.value??x.description).join(' '));else if(m.method==='Log.entryAdded'&&m.params.entry.level==='warning')warnings.push(m.params.entry.text)};
 const send=(method,params={},sessionId)=>new Promise((resolve,reject)=>{const key=++id;const timer=setTimeout(()=>{replies.delete(key);reject(Error('CDP timeout: '+method))},15000);replies.set(key,m=>{clearTimeout(timer);resolve(m)});ws.send(JSON.stringify({id:key,method,params,...sessionId&&{sessionId}}))});
 const load=await send('Extensions.loadUnpacked',{path:resolve(root)});assert(load.result?.id,'Unpacked load failed: '+JSON.stringify(load));
 async function openTab(){
  const page=await send('Target.createTarget',{url:'about:blank'});const target=page.result.targetId;const attach=await send('Target.attachToTarget',{targetId:target,flatten:true});const session=attach.result.sessionId;
  await send('Runtime.enable',{},session);await send('Log.enable',{},session);await send('Performance.enable',{},session);await send('Page.enable',{},session);await send('Page.navigate',{url:'chrome://newtab/'},session);return {target,session};
 }
 const evaluate=async(expression,session)=>{const result=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true},session);if(result.result?.exceptionDetails)throw Error(JSON.stringify(result.result.exceptionDetails));return result.result?.result?.value};
 async function waitFor(expression,session,timeout=9000){for(let elapsed=0;elapsed<timeout;elapsed+=100){const value=await evaluate(expression,session).catch(()=>false);if(value)return value;await sleep(100)}throw Error('Timed out: '+expression)}
 const tab=await openTab(),s=tab.session;
 const run=expression=>evaluate(expression,s);
 const measure='({nav:Math.round(performance.getEntriesByType("navigation")[0]?.domContentLoadedEventEnd||0),dashboardReady:Math.round(performance.getEntriesByName("manifest-dashboard-ready")[0]?.startTime||0),wallpaperReady:Math.round(performance.getEntriesByName("manifest-wallpaper-ready")[0]?.startTime||0),firstPaint:Math.round(performance.getEntriesByName("first-paint")[0]?.startTime||0),fontReady:document.fonts.check(\'italic 900 100px "Barlow Condensed"\')})';
 await waitFor('!!document.querySelector(".onboard")',s);await waitFor('!!performance.getEntriesByName("manifest-wallpaper-ready")[0]',s);
 const cold=await run(measure);
 const defaultAsset=catalogue.assets.find(x=>x.id===catalogue.defaultId);
 const fresh=await run('({url:location.href,wallpaper:document.querySelector(".wallpaper img")?.getAttribute("src"),noSignaturePreview:!document.querySelector(".onboard .signature"),chromeStorage:!!globalThis.chrome?.storage?.local})');
 assert(fresh.url.startsWith('chrome-extension://')&&fresh.wallpaper===defaultAsset.asset&&fresh.noSignaturePreview&&fresh.chromeStorage&&cold.fontReady,'Fresh installation: '+JSON.stringify(fresh));
 await run('(()=>{const el=document.querySelector(".onboard input");Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set.call(el,"QA User");el.dispatchEvent(new Event("input",{bubbles:true}));document.querySelector(".onboard .primary").click()})()');
 await waitFor('document.querySelector(".onboard h1")?.textContent==="Set the atmosphere."',s);
 const staticOnboarding=await run('({count:document.querySelectorAll(".onboard-wall-grid button").length,selected:document.querySelector(".onboard-wall-grid [aria-pressed=true]")?.textContent})');
 await run('[...document.querySelectorAll(".onboard-tabs button")].find(x=>x.textContent==="Live Wallpapers").click()');await sleep(80);
 const liveOnboarding=await run('document.querySelectorAll(".onboard-wall-grid button").length');
 await run('[...document.querySelectorAll(".onboard-tabs button")].find(x=>x.textContent==="Static Wallpapers").click()');
 await run('document.querySelector(".onboard .primary").click()');await waitFor('document.querySelectorAll(".preset-grid button").length===6',s);
 const preset=await run('document.querySelector(".preset-grid [aria-pressed=true]")?.textContent');
 await run('document.querySelector(".onboard .primary").click()');await waitFor('!!document.querySelector(".greeting")',s);
 const greeting=await run('({buttons:document.querySelectorAll(".greeting button").length,hidden:getComputedStyle(document.querySelector("main")).visibility==="hidden",blur:getComputedStyle(document.querySelector(".greeting-poster")).filter,text:document.querySelector(".greeting")?.textContent})');
 await waitFor('!document.querySelector(".greeting")&&getComputedStyle(document.querySelector("main")).visibility==="visible"',s);
 assert(staticOnboarding.count===catalogue.assets.filter(x=>x.type==='static').length&&liveOnboarding===catalogue.assets.filter(x=>x.type==='live').length&&preset.includes('Platinum')&&greeting.buttons===0&&greeting.hidden&&greeting.blur.includes('blur(24px)')&&greeting.text.includes('QA User'),'Onboarding/signature failed');
 await run('document.querySelector(".add").click()');await waitFor('document.querySelector(".library").open',s);
 const icons=await run('(async()=>{const imgs=[...document.querySelectorAll(".catalogue-grid .catalogue-icon img")];imgs.forEach(x=>x.loading="eager");const decoded=await Promise.all(imgs.map(x=>x.decode().then(()=>true).catch(()=>false)));return {count:document.querySelectorAll(".catalogue-grid button").length,authentic:imgs.length,decoded:decoded.filter(Boolean).length}})()');
 assert(icons.count===90&&icons.authentic===expectedIcons&&icons.decoded===expectedIcons,'Icon decode count: '+JSON.stringify(icons));
 await run('document.querySelector(".catalogue-grid button").click()');await waitFor('document.querySelector(".catalogue-grid button").disabled',s);await run('document.querySelector(".library .drawer-head button").click()');
 assert(await run('document.querySelector(".shortcut img")?.getAttribute("src")==="/shortcut-icons/facebook.svg"'),'Dashboard shortcut icon');
 await send('Page.reload',{},s);await waitFor('!!document.querySelector(".greeting")',s);await waitFor('!!performance.getEntriesByName("manifest-wallpaper-ready")[0]',s);const warm=await run(measure);await waitFor('!document.querySelector(".greeting")',s);await sleep(400);
 if(profileName==='public'){await mkdir('docs',{recursive:true});const shot=await send('Page.captureScreenshot',{format:'png'},s);await writeFile('docs/public-v1.2.1-preview.png',Buffer.from(shot.result.data,'base64'));}
 await run('document.querySelector("header button").click()');await waitFor('document.querySelector(".drawer").open',s);
 const categoryCount=await run('document.querySelectorAll(".settings-layout nav button").length');
 const expanded={};for(const category of ['Personalization','Appearance','Wallpaper','Dashboard','Advanced']){
  await run(`[...document.querySelectorAll("nav button")].find(x=>x.textContent==="${category}").click()`);await sleep(100);
  expanded[category]=await run('([...document.querySelectorAll(".settings-content details")]).every(x=>x.open)');
 }
 await run('[...document.querySelectorAll("nav button")].find(x=>x.textContent==="Appearance").click()');await sleep(100);
 const themePreviews=await run('document.querySelectorAll(".theme-preview").length');
 await run('document.querySelector(".settings-content details summary").click()');await sleep(100);
 const collapsed=await run('!document.querySelector(".settings-content details").open');
 await run('[...document.querySelectorAll("nav button")].find(x=>x.textContent==="Dashboard").click()');await run('[...document.querySelectorAll("nav button")].find(x=>x.textContent==="Appearance").click()');await sleep(100);
 const collapseRetained=await run('!document.querySelector(".settings-content details").open');
 await run('document.querySelector(".drawer-head button").click()');await run('document.querySelector("header button").click()');await sleep(100);
 const resetExpanded=await run('[...document.querySelectorAll(".settings-content details")].every(x=>x.open)');
 await run('[...document.querySelectorAll("nav button")].find(x=>x.textContent==="Appearance").click()');await sleep(80);
 const accents=await run('(async()=>{const result=[];for(const btn of document.querySelectorAll(".swatches button")){btn.click();await new Promise(r=>setTimeout(r,60));result.push({label:btn.getAttribute("aria-label"),outline:getComputedStyle(document.querySelector(".clock")).webkitTextStrokeColor})}return result})()');
 const scroll=await run('(()=>{const h=document.querySelector(".drawer>.drawer-head"),c=document.querySelector(".settings-content"),top=h.getBoundingClientRect().top;c.scrollTop=250;return {stable:h.getBoundingClientRect().top===top,contentBelow:c.getBoundingClientRect().top>=h.getBoundingClientRect().bottom,scrolled:c.scrollTop>0,marker:getComputedStyle(document.querySelector(".settings-content summary")).listStyleType}})()');
 await run('[...document.querySelectorAll("nav button")].find(x=>x.textContent==="Advanced").click()');await sleep(100);const about=await run('document.querySelector(".about-brand").nextElementSibling.textContent');
 assert(categoryCount===5&&Object.values(expanded).every(Boolean)&&collapsed&&collapseRetained&&resetExpanded&&themePreviews===6&&accents.length===6&&scroll.stable&&scroll.contentBelow&&scroll.scrolled&&scroll.marker==='none'&&about==='Manifest 1.2.1 · @paim41','Settings assertion: '+JSON.stringify({expanded,collapsed,collapseRetained,resetExpanded,themePreviews,scroll,about,accents}));
 await run('[...document.querySelectorAll("nav button")].find(x=>x.textContent==="Wallpaper").click()');await sleep(100);
 const cards=await run('(async()=>{const imgs=[...document.querySelectorAll(".wall-card-select img")];imgs.forEach(x=>x.loading="eager");const decoded=await Promise.all(imgs.map(x=>x.decode().then(()=>true).catch(()=>false)));return {count:imgs.length,decoded:decoded.filter(Boolean).length}})()');
 assert(cards.count===catalogue.assets.length&&cards.decoded===cards.count,'Wallpaper thumbnail decode');
 await run('[...document.querySelectorAll(".wall-filters button")].find(x=>x.textContent==="Static").click()');const staticCards=await run('document.querySelectorAll(".wall-card").length');
 await run('document.querySelector(".wall-card .wall-favorite").click()');await run('[...document.querySelectorAll(".wall-filters button")].find(x=>x.textContent==="Favorites").click()');const favorite=await run('document.querySelectorAll(".wall-card").length');
 await run('document.querySelector(".wall-card-select").click()');await waitFor('document.querySelector(".wall-preview").open',s);await run('document.querySelector(".wall-preview .primary").click()');await sleep(150);
 assert(favorite===1&&staticCards===staticOnboarding.count,'Gallery favorite/static filter');
 let liveCards=0,videoResults=null,metrics=[];
 if(profileName==='personal'){
  await run('[...document.querySelectorAll(".wall-filters button")].find(x=>x.textContent==="Live").click()');liveCards=await run('document.querySelectorAll(".wall-card").length');assert(liveCards===6,'Live filter');
  await run('document.querySelector(".wall-card-select").click()');await waitFor('document.querySelector(".wall-preview").open',s);const previewStatic=await run('!!document.querySelector(".wall-preview img")&&!document.querySelector(".wall-preview video")');await run('[...document.querySelectorAll(".wall-preview button")].find(x=>x.textContent==="Play preview").click()');await waitFor('document.querySelector(".wall-preview video")?.paused===false',s);await run('document.querySelector(".wall-preview .primary").click()');await waitFor('document.querySelector(".wallpaper video")?.paused===false',s);await run('document.querySelector(".drawer-head button").click()');
  const sample=async mode=>{const processes=async()=>{const x=await send('SystemInfo.getProcessInfo');return x.result?.processInfo||[]};const before=await processes();const p1=await send('Performance.getMetrics',{},s);await sleep(1000);const after=await processes();const p2=await send('Performance.getMetrics',{},s);const metric=(r,n)=>r.result?.metrics?.find(x=>x.name===n)?.value;const prev=new Map(before.map(x=>[x.id,x.cpuTime]));return {mode,playing:await run('document.querySelector(".wallpaper video")?.paused===false'),poster:!!await run('document.querySelector(".wallpaper img")?.getAttribute("src")'),heapMB:Math.round((metric(p2,'JSHeapUsedSize')||0)/1048576*100)/100,taskMs:Math.round(((metric(p2,'TaskDuration')||0)-(metric(p1,'TaskDuration')||0))*1000),aggregateCpuMs:Math.round(after.filter(x=>prev.has(x.id)).reduce((sum,x)=>sum+Math.max(0,x.cpuTime-prev.get(x.id)),0)*1000)}};
  metrics.push(await sample('Balanced'));
  const setMode=async mode=>{await run('document.querySelector("header button").click()');await run('[...document.querySelectorAll("nav button")].find(x=>x.textContent==="Advanced").click()');await run(`(()=>{const e=[...document.querySelectorAll(".settings-content select")].find(el=>[...el.options].some(o=>o.value==="eco"));e.value="${mode}";e.dispatchEvent(new Event("change",{bubbles:true}));})()`);await run('document.querySelector(".drawer-head button").click()');await sleep(350)};
  await setMode('visual');await waitFor('document.querySelector(".wallpaper video")?.paused===false',s);metrics.push(await sample('Visual'));
  const blank=await send('Target.createTarget',{url:'about:blank'});await send('Target.activateTarget',{targetId:blank.result.targetId});await sleep(350);
  const hidden=await run('({hidden:document.hidden,paused:document.querySelector(".wallpaper video")?.paused===true})');await send('Target.closeTarget',{targetId:blank.result.targetId});await send('Target.activateTarget',{targetId:tab.target});await sleep(350);const resumed=await run('document.querySelector(".wallpaper video")?.paused===false');
  await setMode('eco');await waitFor('!document.querySelector(".wallpaper video")',s);metrics.push(await sample('Eco'));videoResults={previewStatic,hidden,resumed};
  assert(previewStatic&&hidden.hidden&&hidden.paused&&resumed&&metrics[0].playing&&metrics[1].playing&&!metrics[2].playing&&metrics[2].poster,'Video modes or visibility');
 }else{await run('document.querySelector(".drawer-head button").click()');}
 // Real existing V1.2 data and imported media: legacy ID maps to profile default; imported record remains intact.
 const seed=await run(`(async()=>{const canvas=document.createElement('canvas');canvas.width=64;canvas.height=36;canvas.getContext('2d').fillRect(0,0,64,36);const blob=await new Promise(r=>canvas.toBlob(r,'image/png'));const db=await new Promise((r,j)=>{const q=indexedDB.open('manifest-media',1);q.onupgradeneeded=()=>q.result.createObjectStore('wallpapers',{keyPath:'id'});q.onsuccess=()=>r(q.result);q.onerror=j});await new Promise((r,j)=>{const t=db.transaction('wallpapers','readwrite');t.objectStore('wallpapers').put({id:'existing-import',name:'QA Existing',type:'image/png',size:blob.size,blob,poster:blob});t.oncomplete=r;t.onerror=j});db.close();const before=(await chrome.storage.local.get('settings')).settings;await chrome.storage.local.set({settings:{...before,schemaVersion:3,profile:{nickname:'Legacy QA'},onboarding:true,greeting:{...before.greeting,frequency:'off'},wallpaper:{...before.wallpaper,id:'builtin-apex',favourites:['builtin-night','existing-import']},shortcuts:[{id:'original-1',label:'GitHub',url:'https://github.com/',icon:'globe'}]}});return true})()`);
 const next=await openTab(),n=next.session;await waitFor('document.querySelector(".welcome")?.textContent==="Welcome, Legacy QA."',n);
 const migration=await evaluate('({onboarding:!!document.querySelector(".onboard"),wallpaper:document.querySelector(".wallpaper img")?.getAttribute("src"),shortcut:document.querySelector(".shortcut img")?.getAttribute("src")})',n);
 assert(seed&&!migration.onboarding&&migration.wallpaper===defaultAsset.asset&&migration.shortcut==='/shortcut-icons/github.svg','Legacy migration');
 await evaluate(`(async()=>{const s=(await chrome.storage.local.get('settings')).settings;await chrome.storage.local.set({settings:{...s,wallpaper:{...s.wallpaper,id:'existing-import'}}})})()`,n);
 await waitFor('document.querySelector(".wallpaper img")?.src.startsWith("blob:")',n);
 const persisted=await evaluate('(async()=>{const s=(await chrome.storage.local.get("settings")).settings;return {id:s.wallpaper.id,shortcutId:s.shortcuts[0].id}})()',n);
 await send('Network.enable',{},n);await send('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0},n);await send('Page.reload',{},n);await waitFor('document.querySelector(".wallpaper img")?.src.startsWith("blob:")',n);const offline=await evaluate('!!document.querySelector(".clock")',n);
 const themes=[];if(profileName==='personal')for(const folder of await readdir('companion-themes')){const result=await send('Extensions.loadUnpacked',{path:resolve('companion-themes',folder)});themes.push({folder,accepted:!!result.result?.id,error:result.error?.message});}
 const report={profile:profileName,fresh,cold,warm,staticOnboarding,liveOnboarding,greeting,icons,categories:categoryCount,expanded,collapsed,collapseRetained,resetExpanded,themePreviews,accents,scroll,about,cards,staticCards,liveCards,favorite,videoResults,metrics,migration,persisted,offline,themes,errors,warnings};
 await mkdir('docs',{recursive:true});await writeFile('docs/v1.2.1-'+profileName+'-qa.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
 assert(persisted.id==='existing-import'&&persisted.shortcutId==='original-1'&&offline&&themes.every(x=>x.accepted)&&!errors.length&&!warnings.some(x=>/carbon\.svg.*preload|preload.*carbon\.svg/i.test(x)),'Installed final assertion');
}finally{ws?.close();chrome.kill()}
