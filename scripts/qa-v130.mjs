import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtemp,readFile,writeFile,readdir,mkdir,stat} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';

const profileName=process.argv[2]==='personal'?'personal':'public';
const root=profileName==='personal'?'dist':'dist-public';
const expectedVersion=JSON.parse(await readFile('public/manifest.json','utf8')).version;
const catalogue=JSON.parse(await readFile(join(root,'wallpapers/catalog.json'),'utf8'));
const defaultAsset=catalogue.assets.find(x=>x.id===catalogue.defaultId);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const profile=await mkdtemp(join(tmpdir(),'manifest-v130-'+profileName+'-'));
const port=profileName==='personal'?9341:9342;
const chrome=spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',[
 '--headless=new','--window-size=1440,900','--no-first-run','--disable-background-networking',
 '--remote-debugging-port='+port,'--user-data-dir='+profile,'about:blank'
],{windowsHide:true,stdio:'ignore'});

let ws,id=0;
const pending=new Map(),errors=[],warnings=[];
try{
 let info;
 for(let i=0;i<30;i++){try{info=await(await fetch(`http://127.0.0.1:${port}/json/version`)).json();break}catch{}await sleep(250)}
 assert(info,'Isolated Chrome unavailable');
 ws=new WebSocket(info.webSocketDebuggerUrl);
 await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=rej});
 ws.onmessage=e=>{
  const m=JSON.parse(e.data);
  if(m.id){const x=pending.get(m.id);pending.delete(m.id);x?.(m)}
  else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text);
  else if(m.method==='Runtime.consoleAPICalled'&&['error','warning'].includes(m.params.type))warnings.push(m.params.args.map(a=>a.value??a.description).join(' '));
  else if(m.method==='Log.entryAdded'&&['error','warning'].includes(m.params.entry.level))warnings.push(m.params.entry.text);
 };
 const send=(method,params={},sessionId)=>new Promise(res=>{
  const n=++id;pending.set(n,res);ws.send(JSON.stringify({id:n,method,params,...(sessionId?{sessionId}:{})}));
 });
 const evalIn=async(expression,sessionId)=>{
  const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true},sessionId);
  if(r.result?.exceptionDetails)throw Error(r.result.exceptionDetails.text);
  return r.result?.result?.value;
 };

 const load=await send('Extensions.loadUnpacked',{path:resolve(root)});
 assert(load.result?.id,'Extension load failed: '+JSON.stringify(load));

 const t=await send('Target.createTarget',{url:'about:blank'});
 const s=(await send('Target.attachToTarget',{targetId:t.result.targetId,flatten:true})).result.sessionId;
 await send('Runtime.enable',{},s);await send('Log.enable',{},s);await send('Page.enable',{},s);
 await send('Page.navigate',{url:'chrome://newtab/'},s);

 let ready=false;
 for(let i=0;i<30;i++){try{ready=await evalIn('!!document.querySelector(".app")',s);if(ready)break}catch{}await sleep(200)}
 assert(ready,'New Tab app did not mount');
 await sleep(1800); // Allow default 1.5s Signature Reveal to finish automatically

 const startup=await evalIn(`(async()=>{
  await document.fonts.ready;
  const fonts=[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family);
  return {
   url:location.href,
   wallpaper:document.querySelector('.wallpaper img')?.getAttribute('src'),
   fontReady:fonts.some(f=>f.includes('Barlow Condensed')),
   footer:document.querySelector('footer')?.textContent||'',
   noSkip:!document.querySelector('.greeting button'),
  };
 })()`,s);
 assert(startup.url.startsWith('chrome-extension://'),'Not extension URL');
 assert.equal(startup.wallpaper,defaultAsset.asset,'Default wallpaper mismatch');
 assert(startup.fontReady,'Clock font not loaded');

 // Complete onboarding quickly if shown
 const onboarding=await evalIn('document.querySelector(".app")?.dataset.onboarding',s);
 if(onboarding==='on'){
  await evalIn('(()=>{const inp=document.querySelector(".onboard input");if(inp){const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set;setter.call(inp,"QA User");inp.dispatchEvent(new Event("input",{bubbles:true}));}document.querySelector(".onboard .primary")?.click();})()',s);
  await sleep(300);
  await evalIn('document.querySelector(".onboard .primary")?.click()',s);
  await sleep(300);
  await evalIn('document.querySelector(".onboard .primary")?.click()',s);
  await sleep(1800);
 }

 const footerText=await evalIn('document.querySelector("footer")?.textContent||""',s);
 assert(footerText.includes('V'+expectedVersion),'Footer version mismatch: '+footerText);

 if(profileName==='public'){
  await mkdir('docs',{recursive:true});
  const shot=await send('Page.captureScreenshot',{format:'png'},s);
  await writeFile('docs/public-v1.3.0-preview.png',Buffer.from(shot.result.data,'base64'));
 }

 // Open Settings -> Appearance -> check textured Browser Themes previews
 await evalIn('document.querySelector("button[aria-label=\\"Open settings\\"]")?.click()',s);
 await sleep(350);
 await evalIn('[...document.querySelectorAll(".drawer nav button")].find(b=>b.textContent?.trim()==="Appearance")?.click()',s);
 await sleep(300);

 const themeCheck=await evalIn(`(async()=>{
  const cards=[...document.querySelectorAll('.theme-preview')];
  const results=[];
  for(const card of cards){
   const mock=card.querySelector('.theme-mockup');
   const bg=getComputedStyle(mock).backgroundImage;
   const match=bg.match(/url\\("?([^")]+)"?\\)/);
   const src=match?match[1]:'';
   const img=new Image();
   const decoded=await new Promise(res=>{img.onload=()=>res(img.naturalWidth>0);img.onerror=()=>res(false);img.src=src;});
   results.push({name:card.querySelector('strong')?.textContent,src,decoded,w:img.naturalWidth,h:img.naturalHeight,hasBtn:!!card.querySelector('.theme-accent-btn')});
  }
  return results;
 })()`,s);
 assert.equal(themeCheck.length,6,'Expected 6 theme preview cards');
 assert(themeCheck.every(x=>x.decoded&&x.hasBtn),'Theme preview failed decode: '+JSON.stringify(themeCheck));

 // Test Apply Dashboard Accent independently updates dashboard accent & Get Chrome Theme shows manual guide
 const initialBtnText=await evalIn('[...document.querySelectorAll(".theme-preview")].find(c=>c.textContent?.includes("Crimson"))?.querySelector(".theme-accent-btn")?.textContent?.trim()',s);
 assert.equal(initialBtnText,'Apply Dashboard Accent','Expected Apply Dashboard Accent label');
 await evalIn('[...document.querySelectorAll(".theme-preview")].find(c=>c.textContent?.includes("Crimson"))?.querySelector(".theme-accent-btn")?.click()',s);
 await sleep(200);
 const activeBtnText=await evalIn('[...document.querySelectorAll(".theme-preview")].find(c=>c.textContent?.includes("Crimson"))?.querySelector(".theme-accent-btn")?.textContent?.trim()',s);
 assert.equal(activeBtnText,'Dashboard Accent Active','Expected Dashboard Accent Active label');
 const accentAfter=await evalIn('getComputedStyle(document.querySelector(".app")).getPropertyValue("--accent").trim()',s);
 assert.equal(accentAfter.toUpperCase(),'#FF4141','Apply Dashboard Accent did not update dashboard accent');
 const getBtnText=await evalIn('[...document.querySelectorAll(".theme-preview")].find(c=>c.textContent?.includes("Crimson"))?.querySelector(".theme-get-btn")?.textContent?.trim()',s);
 assert.equal(getBtnText,'Get Chrome Theme','Expected Get Chrome Theme button');
 await evalIn('[...document.querySelectorAll(".theme-preview")].find(c=>c.textContent?.includes("Crimson"))?.querySelector(".theme-get-btn")?.click()',s);
 await sleep(150);
 const guideVisible=await evalIn('!!document.querySelector(".theme-guide")?.textContent?.includes("Load Unpacked")',s);
 assert(guideVisible,'Manual install guide did not open on Get Chrome Theme click');

 // Check About version
 await evalIn('[...document.querySelectorAll(".drawer nav button")].find(b=>b.textContent?.trim()==="Advanced")?.click()',s);
 await sleep(250);
 const aboutText=await evalIn('document.body.innerText',s);
 assert(aboutText.includes(`Manifest ${expectedVersion} · @paim41`),'About version string missing or corrupted');

 // Capture Settings Appearance screenshot for visual check on public
 if(profileName==='public'){
  await evalIn('[...document.querySelectorAll(".drawer nav button")].find(b=>b.textContent?.trim()==="Appearance")?.click()',s);
  await sleep(300);
  await evalIn('document.querySelector(".theme-options")?.scrollIntoView()',s);
  await sleep(250);
  const shot=await send('Page.captureScreenshot',{format:'png'},s);
  await writeFile('docs/public-v1.3.0-themes-preview.png',Buffer.from(shot.result.data,'base64'));
 }

 // Load all 6 textured companion themes via Extensions.loadUnpacked
 const themes=[];
 const dirs=(await readdir('companion-themes')).sort();
 for(const folder of dirs){
  if(!(await stat(join('companion-themes',folder))).isDirectory())continue;
  const r=await send('Extensions.loadUnpacked',{path:resolve('companion-themes',folder)});
  themes.push({folder,accepted:!!r.result?.id,error:r.error?.message||null});
 }
 assert(themes.length===6&&themes.every(x=>x.accepted),'Companion theme load failed: '+JSON.stringify(themes));

 const report={profile:profileName,version:expectedVersion,startup,footerText,accentAfter,themeCheck,themes,errors,warnings};
 await mkdir('docs',{recursive:true});
 await writeFile(`docs/v1.3.0-${profileName}-qa.json`,JSON.stringify(report,null,2));
 console.log(JSON.stringify(report,null,2));
 assert(!errors.length,'Runtime errors: '+JSON.stringify(errors));
 assert(!warnings.some(w=>/carbon\.svg.*preload|preload.*carbon\.svg/i.test(w)),'Obsolete carbon.svg preload warning detected');
}finally{
 ws?.close();
 chrome.kill();
}
