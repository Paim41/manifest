import brandIcons from './brand-icons.json';
import {catalogue} from './catalogue';
import {safeUrl,type Shortcut,extension} from './settings';
import {getPersonalIcon} from './wallpapers';

const forLabel=brandIcons as Record<string,string>;
const forHost=new Map<string,{path:string;label:string}[]>();
for(const entry of catalogue){
 const url=new URL(entry.url);
 const host=url.hostname.replace(/^www\./,'');
 const entries=forHost.get(host)||[];
 entries.push({path:url.pathname,label:entry.label});
 forHost.set(host,entries);
}
export function resolveBrandIcon(item:Pick<Shortcut,'url'|'label'|'icon'|'cachedIcon'>):string|undefined {
 if(item.icon.startsWith('data:'))return item.icon;
 const normalized=safeUrl(item.url);
 if(normalized){
  const url=new URL(normalized);
  const host=url.hostname.replace(/^www\./,'');
  const entries=forHost.get(host);
  const match=entries?.length===1?entries[0]:entries?.find(entry=>url.pathname===entry.path||url.pathname.startsWith(entry.path.endsWith('/')?entry.path:entry.path+'/'));
  if(match){const icon=forLabel[match.label]||getPersonalIcon(match.label);if(icon)return icon;}
 }
 return item.cachedIcon;
}
export function initials(label:string){return Array.from(label.trim().split(/\s+/).map(x=>x[0]).join('').toUpperCase()).slice(0,2).join('')||'?';}
const inFlight=new Map<string,Promise<string|undefined>>();
const localKey=(url:string)=>'favicon:'+new URL(url).origin;
async function readCachedIcon(url:string,refresh=false):Promise<string|undefined>{
 if(!extension||!await chrome.permissions.contains({permissions:['favicon']}))return undefined;
 const key=localKey(url);const entry=(await chrome.storage.local.get(key))[key] as {icon?:string;checked?:number}|undefined;
 if(entry?.icon&&!refresh)return entry.icon;
 if(!refresh&&entry?.checked&&Date.now()-entry.checked<86400000)return undefined;
 const pending=inFlight.get(key);if(pending)return pending;
 const task=(async()=>{
  try{
   const src=new URL(chrome.runtime.getURL('/_favicon/'));src.searchParams.set('pageUrl',url);src.searchParams.set('size','64');
   const response=await fetch(src);if(!response.ok)throw Error('Chrome has no cached icon.');
   const blob=await response.blob();if(!blob.size||blob.size>65536||!/^image\/(png|jpeg|webp)$/.test(blob.type))throw Error('Unsupported favicon.');
   const image=await createImageBitmap(blob);image.close();
   const icon=await new Promise<string>((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=reject;reader.readAsDataURL(blob)});
   const test=new URL(chrome.runtime.getURL('/_favicon/'));test.searchParams.set('pageUrl','https://invalid.invalid/');test.searchParams.set('size','64');
   const fallback=await fetch(test).then(r=>r.blob());const bytes=new Uint8Array(await blob.arrayBuffer());const other=new Uint8Array(await fallback.arrayBuffer());
   if(bytes.length===other.length&&bytes.every((v,i)=>v===other[i]))throw Error('No authentic cached icon.');
   await chrome.storage.local.set({[key]:{icon,checked:Date.now()}});return icon;
  }catch{await chrome.storage.local.set({[key]:{checked:Date.now()}}).catch(()=>{});return undefined;}
 })();inFlight.set(key,task);try{return await task}finally{inFlight.delete(key)}
}
export async function getCachedFavicon(site:string){const url=safeUrl(site);return url?readCachedIcon(url):undefined;}
export async function cachedFavicon(site:string){
 if(!extension)throw Error('Cached website icons are available in the installed Chrome extension.');
 const url=safeUrl(site);if(!url)throw Error('Enter a valid website address.');
 if(!await chrome.permissions.request({permissions:['favicon']}))throw Error('Website icon permission was declined.');
 const icon=await readCachedIcon(url,true);if(!icon)throw Error('Chrome has no authentic cached website icon.');return icon;
}
