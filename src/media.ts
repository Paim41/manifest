import {extension} from './settings';
export type Media={id:string;name:string;type:string;size:number;blob:Blob;poster?:Blob};
function db():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{const r=indexedDB.open('manifest-media',1);r.onupgradeneeded=()=>r.result.createObjectStore('wallpapers',{keyPath:'id'});r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
async function tx<T>(mode:IDBTransactionMode,action:(store:IDBObjectStore)=>IDBRequest<T>):Promise<T>{const d=await db();return new Promise((resolve,reject)=>{const t=d.transaction('wallpapers',mode),r=action(t.objectStore('wallpapers'));t.oncomplete=()=>{d.close();resolve(r.result)};t.onerror=()=>{d.close();reject(t.error)};t.onabort=()=>{d.close();reject(t.error)};});}
export const listMedia=()=>tx<Media[]>('readonly',s=>s.getAll());
export const getMedia=(id:string)=>tx<Media|undefined>('readonly',s=>s.get(id));
export const deleteMedia=(id:string)=>tx('readwrite',s=>s.delete(id));
export async function upload(file:File,id?:string){if(!/^(image\/(jpeg|png|webp|avif)|video\/(mp4|webm))$/.test(file.type)||file.size>50*1024*1024||!file.size)throw Error('Choose a supported image or video under 50 MB.');if(!id){const hash=await crypto.subtle.digest('SHA-256',await file.arrayBuffer());id='local-'+Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('').slice(0,16);}const cached=await getMedia(id);if(cached)return cached;const poster=await createPoster(file);const m={id,name:file.name,type:file.type,size:file.size,blob:file,poster};await tx('readwrite',s=>s.put(m));return m;}
export async function greetingClaim(frequency:string){if(frequency==='off')return false;if(frequency==='always')return true;if(extension)return chrome.runtime.sendMessage({type:'greeting',frequency});const key=frequency==='day'?'greeting-day':'greeting-session';const storage=frequency==='day'?localStorage:sessionStorage;const value=frequency==='day'?new Date().toDateString():'yes';if(storage.getItem(key)===value)return false;storage.setItem(key,value);return true;}

async function createPoster(file:File):Promise<Blob>{
 const url=URL.createObjectURL(file);
 const video=file.type.startsWith('video');
 const element=video?document.createElement('video'):new Image();
 try{
  await new Promise<void>((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Media could not be decoded.')),10000);const done=()=>{clearTimeout(timer);resolve()};element.onerror=()=>{clearTimeout(timer);reject(Error('Unsupported or damaged media.'))};if(element instanceof HTMLVideoElement){element.muted=true;element.preload='metadata';element.onloadeddata=done;element.preload='auto';}else element.onload=done;element.src=url;});
  const width=element instanceof HTMLVideoElement?element.videoWidth:element.naturalWidth;
  const height=element instanceof HTMLVideoElement?element.videoHeight:element.naturalHeight;
  if(!width||!height)throw Error('Media has no usable dimensions.');
  const canvas=document.createElement('canvas');canvas.width=Math.min(width,480);canvas.height=Math.max(1,Math.round(height*canvas.width/width));canvas.getContext('2d')?.drawImage(element,0,0,canvas.width,canvas.height);
  return await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Preview unavailable')),'image/webp',.75));
 }finally{if(element instanceof HTMLVideoElement){element.pause();element.removeAttribute('src');element.load()}URL.revokeObjectURL(url);}
}

export async function downloadWallpaper(id:string,source:{url:string;filename:string;license:string;credit:string},progress:(percent:number)=>void){
 const cached=await getMedia(id);if(cached)return cached;
 const url=new URL(source.url);if(url.protocol!=='https:'||url.username||url.password||!source.license||!source.credit)throw Error('Wallpaper source or licence is invalid.');
 const response=await fetch(url,{credentials:'omit',redirect:'error'});if(!response.ok||!response.body)throw Error('Wallpaper download failed.');
 const max=50*1024*1024;const size=Number(response.headers.get('content-length'))||0;if(size>max)throw Error('Wallpaper exceeds the 50 MB limit.');
 const chunks:Uint8Array<ArrayBuffer>[]=[];let total=0;const reader=response.body.getReader();try{while(true){const {value,done}=await reader.read();if(done)break;total+=value.length;if(total>max)throw Error('Wallpaper exceeds the 50 MB limit.');chunks.push(new Uint8Array(value));progress(size?Math.min(99,Math.round(total/size*100)):0);}}finally{await reader.cancel().catch(()=>{});}
 const result=await upload(new File(chunks,source.filename,{type:response.headers.get('content-type')?.split(';')[0]||''}),id);progress(100);return result;
}

