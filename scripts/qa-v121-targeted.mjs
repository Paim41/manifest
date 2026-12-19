import {spawn} from 'node:child_process';
import {mkdtemp,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
const profile=await mkdtemp(join(tmpdir(),'manifest-v121-targeted-'));
const chrome=spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',['--headless=new','--no-first-run','--disable-background-networking','--remote-debugging-port=9340','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let ws;const errors=[];
try{
 let info;for(let i=0;i<25;i++){try{info=await(await fetch('http://127.0.0.1:9340/json/version')).json();break}catch{}await sleep(250)}
 ws=new WebSocket(info.webSocketDebuggerUrl);await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject});
 let id=0;const replies=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){replies.get(m.id)?.(m);replies.delete(m.id)}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text)};
 const send=(method,params={},sessionId)=>new Promise((resolve,reject)=>{const n=++id;const timer=setTimeout(()=>reject(Error('CDP timeout '+method)),15000);replies.set(n,m=>{clearTimeout(timer);resolve(m)});ws.send(JSON.stringify({id:n,method,params,...sessionId&&{sessionId}}))});
 const ext=await send('Extensions.loadUnpacked',{path:resolve('dist-public')});if(!ext.result?.id)throw Error('Extension load failed');
 const target=await send('Target.createTarget',{url:'chrome://newtab/'});const attach=await send('Target.attachToTarget',{targetId:target.result.targetId,flatten:true});const s=attach.result.sessionId;
 await send('Runtime.enable',{},s);const run=async expression=>{const result=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true},s);if(result.result?.exceptionDetails)throw Error(JSON.stringify(result.result.exceptionDetails));return result.result?.result?.value};
 async function wait(expression){for(let i=0;i<80;i++){if(await run(expression))return;await sleep(100)}throw Error('Timed out '+expression)}
 await wait('!!document.querySelector(".onboard")');
 await run('chrome.storage.local.set({settings:{schemaVersion:3,profile:{nickname:"QA User"},onboarding:true,greeting:{enabled:true,frequency:"always",duration:1500},appearance:{theme:"platinum",accent:"platinum",layout:"centered"},wallpaper:{id:"builtin-midnight-pass"},shortcuts:[]}})');
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]},s);await send('Page.reload',{},s);await wait('!!document.querySelector(".clock")&&!document.querySelector(".onboard")');
 const reduced=await run('({motion:document.querySelector(".app").dataset.motion,greeting:!!document.querySelector(".greeting"),font:document.fonts.check(\'italic 900 100px "Barlow Condensed"\')})');
 await run('document.querySelector(".add").click()');await wait('document.querySelector(".library").open');
 const fallback=await run('document.querySelectorAll(".catalogue-grid .shortcut-monogram").length');
 const setInput=(selector,value)=>`(()=>{const e=document.querySelector(${JSON.stringify(selector)});Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event("input",{bubbles:true}))})()`;
 await run(setInput('.library input','VirusTotal'));await wait('document.querySelectorAll(".catalogue-grid button").length===1');
 const search=await run('document.querySelector(".catalogue-grid button").textContent.includes("VirusTotal")');
 await run(setInput('.library input',''));await run('(()=>{const e=document.querySelector(".library select");e.value="Shopping";e.dispatchEvent(new Event("change",{bubbles:true}))})()');await sleep(100);const filtered=await run('document.querySelectorAll(".catalogue-grid button").length');
 await run('document.querySelector(".custom-site").click()');await wait('document.querySelector(".editor").open');
 await run(setInput('.editor input[required]:first-of-type','QA Example'));await run(setInput('.editor input[placeholder="example.com"]','example.com'));await run('document.querySelector(".editor .primary").click()');await wait('!!document.querySelector(".shortcut a")');
 const custom=await run('document.querySelector(".shortcut a").href');
 await run('document.querySelector(".shortcut-edit").click()');await wait('document.querySelector(".editor").open');await run(setInput('.editor input[required]:first-of-type','QA Edited'));await run('document.querySelector(".editor .primary").click()');await wait('document.querySelector(".shortcut a").textContent.includes("QA Edited")');
 await run('document.querySelector("header button").click()');await run('[...document.querySelectorAll("nav button")].find(x=>x.textContent==="Dashboard").click()');await wait('[...document.querySelectorAll("button")].some(x=>x.getAttribute("aria-label")==="Delete QA Edited")');
 await run('window.confirm=()=>true;[...document.querySelectorAll("button")].find(x=>x.getAttribute("aria-label")==="Delete QA Edited").click()');await wait('!document.querySelector(".shortcut a")');
 await send('Emulation.setDeviceMetricsOverride',{width:480,height:680,deviceScaleFactor:1,mobile:false},s);await sleep(200);
 const responsive=await run('(()=>{const d=document.querySelector(".drawer"),c=document.querySelector(".settings-content"),h=document.querySelector(".drawer>.drawer-head");return {drawerFits:d.getBoundingClientRect().width<=innerWidth+1,contentFits:c.scrollWidth<=c.clientWidth+2,headerSeparated:c.getBoundingClientRect().top>=h.getBoundingClientRect().bottom,cursor:getComputedStyle(document.body).cursor,buttonCursor:getComputedStyle(document.querySelector(".drawer-head button")).cursor}})()');
 const output={reduced,fallback,search,filtered,custom,edited:true,removed:true,responsive,errors};console.log(JSON.stringify(output,null,2));await writeFile('docs/v1.2.1-targeted-qa.json',JSON.stringify(output,null,2));
 if(reduced.motion!=='off'||reduced.greeting||!reduced.font||fallback!==8||!search||filtered!==5||custom!=='https://example.com/'||!responsive.drawerFits||!responsive.contentFits||!responsive.headerSeparated||responsive.cursor!=='auto'||responsive.buttonCursor!=='pointer'||errors.length)throw Error('Targeted validation failed');
}finally{ws?.close();chrome.kill()}
