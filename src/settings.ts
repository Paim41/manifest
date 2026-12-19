import {getDefaultWallpaper,getDistributionProfile,normalizeWallpaperId} from './wallpapers';
export const ACCENTS = {'metallic-grey':'#A1A1AA',platinum:'#D4D4D8','acid-lime':'#B6F51B',redline:'#FF4141','electric-blue':'#4285FF','amber-gt':'#FFB326',ultraviolet:'#A875FF'} as const;
export const ENGINES = {google:'https://www.google.com/search?q=',bing:'https://www.bing.com/search?q=',brave:'https://search.brave.com/search?q=',duckduckgo:'https://duckduckgo.com/?q=',startpage:'https://www.startpage.com/sp/search?query='} as const;
export type Shortcut = {id:string; label:string; url:string; icon:string;cachedIcon?:string;hidden?:boolean};
export const defaults = {schemaVersion:3,profile:{nickname:''},greeting:{enabled:true,frequency:'always',duration:1500,text:'Hi,',style:'luxury',background:'blurred',blur:24,darkness:30,color:'#D4D4D8',followAccent:true,transition:'cinematic',skipInteraction:true},appearance:{theme:'platinum',accent:'platinum',layout:'centered',outline:1},glass:{enabled:true,opacity:75,blur:16,tint:8,glow:'subtle',followAccent:true},dashboard:{clock:true,date:true,welcome:true,search:true,shortcuts:true,weather:true,logo:true,footer:true,localMode:true,clockSize:100,searchWidth:100,iconSize:24,columns:6,spacing:12},clock:{format:'24',seconds:false,date:'long'},search:{engine:'google'},shortcuts:[] as Shortcut[],weather:{enabled:false,city:'',country:'',lat:0,lon:0,unit:'C',mode:'compact'},wallpaper:{id:'builtin-midnight-pass',darkness:60,blur:0,brightness:100,position:'center',fit:'cover',live:true,favourites:[] as string[],recent:[] as string[]},performance:'balanced',onboarding:false};
export type Settings = typeof defaults;
export function safeUrl(raw:string):string|null {
  const s=raw.trim(); if(!s || /[\s<>]/.test(s)) return null;
  try { const u=new URL(/^[\w.-]+\.[a-z]{2,}(?::\d+)?(?:[/?#]|$)/i.test(s)?'https://'+s:s); return ['https:','http:'].includes(u.protocol)&&u.hostname&&!u.username&&!u.password?u.href:null; } catch{return null;}
}
export function searchUrl(query:string,engine:string){return safeUrl(query) || ENGINES[engine as keyof typeof ENGINES]+encodeURIComponent(query.trim());}
export const nick=(v:unknown)=>typeof v==='string'?Array.from(v.trim()).slice(0,24).join(''):'';
const one=(v:unknown,choices:string[],fallback:string)=>typeof v==='string'&&choices.includes(v)?v:fallback;
const num=(v:unknown,min:number,max:number,fallback:number)=>typeof v==='number'&&Number.isFinite(v)?Math.max(min,Math.min(max,v)):fallback;
const ids=(v:unknown):string[]=>Array.isArray(v)?[...new Set(v.filter(x=>typeof x==='string'&&x.length<=100))].slice(0,100):[];
export function validate(input:any):Settings {
 if(!input || typeof input!=='object') return {...structuredClone(defaults),wallpaper:{...structuredClone(defaults.wallpaper),id:getDefaultWallpaper(),darkness:getDistributionProfile()==='personal'?35:defaults.wallpaper.darkness}};
 const s=structuredClone(defaults);
 s.profile.nickname=nick(input.profile?.nickname); s.onboarding=input.onboarding===true;
 s.greeting.frequency=one(input.greeting?.frequency,['session','day','always','off'],defaults.greeting.frequency); s.greeting.duration=num(input.greeting?.duration,1000,5000,defaults.greeting.duration);
 const g=input.greeting||{};s.greeting={...s.greeting,enabled:g.enabled!==false,text:typeof g.text==='string'?g.text.slice(0,40):'Hi,',style:one(g.style,['luxury','classic'],'luxury'),background:one(g.background,['blurred','original','darkened','carbon'],'blurred'),blur:num(g.blur,0,40,24),darkness:num(g.darkness,0,90,30),color:typeof g.color==='string'&&/^#[0-9a-f]{6}$/i.test(g.color)?g.color:'#D4D4D8',followAccent:g.followAccent!==false,transition:one(g.transition,['cinematic','fade','instant'],'cinematic'),skipInteraction:g.skipInteraction!==false};
 const glass=input.glass||{};s.glass={enabled:glass.enabled!==false,opacity:num(glass.opacity,40,100,75),blur:num(glass.blur,0,24,16),tint:num(glass.tint,0,20,8),glow:one(glass.glow,['off','subtle'],'subtle'),followAccent:glass.followAccent!==false};
 for(const key of ['clock','date','welcome','search','shortcuts','weather','logo','footer','localMode'] as const)s.dashboard[key]=input.dashboard?.[key]!==false;
 for(const [key,min,max] of [['clockSize',50,125],['searchWidth',50,100],['iconSize',16,40],['columns',2,8],['spacing',4,28]] as const)s.dashboard[key]=num(input.dashboard?.[key],min,max,defaults.dashboard[key]);
 s.appearance.theme=one(input.appearance?.theme,['platinum','acid-racing'],'platinum');s.appearance.accent=one(input.appearance?.accent,Object.keys(ACCENTS),'platinum');s.appearance.layout=one(input.appearance?.layout,['centered','compact','left-aligned','minimal'],'centered');s.appearance.outline=num(input.appearance?.outline,0,3,1);
 s.clock.format=one(input.clock?.format,['12','24'],'24');s.clock.seconds=input.clock?.seconds===true;s.clock.date=one(input.clock?.date,['long','short','numeric'],'long');
 s.search.engine=one(input.search?.engine,Object.keys(ENGINES),'google');s.performance=one(input.performance,['eco','balanced','visual'],'balanced');
 const seen=new Set<string>(); if(Array.isArray(input.shortcuts))for(const x of input.shortcuts.slice(0,24)){if(x&&typeof x.id==='string'&&!seen.has(x.id)&&typeof x.label==='string'&&typeof x.url==='string'&&safeUrl(x.url)){seen.add(x.id);s.shortcuts.push({id:x.id.slice(0,100),label:x.label.slice(0,40),url:safeUrl(x.url)!,icon:typeof x.icon==='string'&&(/^(globe|star|work|video|mail)$/.test(x.icon)||/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]{1,90000}$/.test(x.icon))?x.icon:'globe',...(typeof x.cachedIcon==='string'&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]{1,90000}$/.test(x.cachedIcon)?{cachedIcon:x.cachedIcon}:{}),...(x.hidden===true?{hidden:true}:{})});}}
 s.weather={enabled:input.weather?.enabled===true,city:typeof input.weather?.city==='string'?input.weather.city.slice(0,100):'',lat:num(input.weather?.lat,-90,90,0),lon:num(input.weather?.lon,-180,180,0),unit:one(input.weather?.unit,['C','F'],'C'),country:typeof input.weather?.country==='string'?input.weather.country.slice(0,100):'',mode:one(input.weather?.mode,['compact','expanded'],'compact')};
 s.wallpaper={id:normalizeWallpaperId(typeof input.wallpaper?.id==='string'?input.wallpaper.id.slice(0,100):getDefaultWallpaper()),darkness:num(input.wallpaper?.darkness,0,90,60),blur:num(input.wallpaper?.blur,0,20,0),brightness:num(input.wallpaper?.brightness,20,150,100),position:one(input.wallpaper?.position,['center','top','bottom','left','right'],'center'),fit:one(input.wallpaper?.fit,['cover','contain','fill'],'cover'),live:input.wallpaper?.live!==false,favourites:[...new Set(ids(input.wallpaper?.favourites).map(normalizeWallpaperId))],recent:[...new Set(ids(input.wallpaper?.recent).map(normalizeWallpaperId))]};
 return s;
}
function matchesImport(input:unknown,normalized:unknown):boolean {
 if(Array.isArray(input))return Array.isArray(normalized)&&input.length===normalized.length&&input.every((item,index)=>matchesImport(item,normalized[index]));
 if(input&&typeof input==='object')return !!normalized&&typeof normalized==='object'&&Object.entries(input).every(([key,value])=>key==='schemaVersion'||(Object.hasOwn(normalized,key)&&matchesImport(value,(normalized as Record<string,unknown>)[key])));
 return input===normalized;
}
export function parseImport(raw:string){
 if(raw.length>3_000_000)throw Error('Settings file is too large');
 const input=JSON.parse(raw);
 if(![1,2,3].includes(input?.schemaVersion)||!input.profile||!input.appearance||!Array.isArray(input.shortcuts))throw Error('Unsupported settings format');
 if(input.wallpaper&&typeof input.wallpaper.id==='string')input.wallpaper.id=normalizeWallpaperId(input.wallpaper.id);
 for(const key of ['favourites','recent'])if(Array.isArray(input.wallpaper?.[key])&&input.wallpaper[key].every((id:unknown)=>typeof id==='string'))input.wallpaper[key]=[...new Set(input.wallpaper[key].map(normalizeWallpaperId))];
 const normalized=validate(input);
 if(!matchesImport(input,normalized)||(input.schemaVersion===3&&!matchesImport(normalized,input)))throw Error('Settings contain unsupported or unsafe values');
 return normalized;
}
export function reorder(items:Shortcut[],id:string,target:string){const list=[...items];const i=list.findIndex(x=>x.id===id),j=list.findIndex(x=>x.id===target);if(i<0||j<0)return list;list.splice(j,0,list.splice(i,1)[0]);return list;}
export const extension=!!globalThis.chrome?.storage?.local;
export async function load(){return validate(extension?(await chrome.storage.local.get('settings')).settings:JSON.parse(localStorage.getItem('settings')||'null'));}
export async function save(s:Settings){
 if(extension){const old=await chrome.storage.local.get(['settings','settingsV1Backup','settingsV2Backup']);const version=(old.settings as {schemaVersion?:number}|undefined)?.schemaVersion;if(version===1&&!old.settingsV1Backup)await chrome.storage.local.set({settingsV1Backup:old.settings,settings:s});else if(version===2&&!old.settingsV2Backup)await chrome.storage.local.set({settingsV2Backup:old.settings,settings:s});else await chrome.storage.local.set({settings:s});}
 else {const raw=localStorage.getItem('settings');if(raw){try{const version=JSON.parse(raw)?.schemaVersion;const key='settingsV'+version+'Backup';if((version===1||version===2)&&!localStorage.getItem(key))localStorage.setItem(key,raw)}catch{/* invalid settings already recovered */}}localStorage.setItem('settings',JSON.stringify(s));}
}

