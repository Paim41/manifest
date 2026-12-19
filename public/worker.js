let queue=Promise.resolve();
chrome.runtime.onMessage.addListener((m,_sender,respond)=>{
 if(m.type==='greeting'){queue=queue.then(async()=>{const daily=m.frequency==='day';const store=daily?chrome.storage.local:chrome.storage.session;const key=daily?'greetingDay':'greetingSession';const value=daily?new Date().toDateString():true;const old=await store.get(key);if(old[key]===value)respond(false);else{await store.set({[key]:value});respond(true);}}).catch(()=>respond(false));return true;}
});
