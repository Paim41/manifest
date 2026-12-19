export type GalleryAsset={id:string;name:string;category:string;type:'static'|'live';asset:string;thumbnail:string;poster?:string;width?:number;height?:number;bytes?:number;license?:string;distributionEligible?:boolean};
type WallpaperCatalogue={profile:'personal'|'public';defaultId:string;assets:GalleryAsset[];personalIcons?:Record<string,string>};
const fallback:WallpaperCatalogue={profile:'public',defaultId:'builtin-midnight-pass',assets:[{id:'builtin-midnight-pass',name:'Midnight Pass',category:'Original',type:'static',asset:'/wallpapers/midnight-pass.svg',thumbnail:'/wallpapers/midnight-pass.svg',width:1920,height:1080,license:'MIT',distributionEligible:true}]};
let config=fallback;
export let gallery:GalleryAsset[]=fallback.assets;
export const getDefaultWallpaper=()=>config.defaultId;
export const getDistributionProfile=()=>config.profile;
export const getPersonalIcon=(label:string)=>config.personalIcons?.[label];
export async function loadWallpaperCatalogue(){
 try{const response=await fetch('/wallpapers/catalog.json');if(!response.ok)return;const data=await response.json() as WallpaperCatalogue;
  if(Array.isArray(data.assets)&&data.assets.some(x=>x.id===data.defaultId&&x.type==='static')){config=data;gallery=data.assets;}
 }catch{/* original local default remains available */}
}
export function normalizeWallpaperId(id:string){
 if(!id||['builtin-carbon','builtin-apex','builtin-orbit','builtin-dusk','builtin-silver','builtin-night'].includes(id)||id==='builtin-midnight-pass'&&config.profile==='personal')return config.defaultId;
 return id;
}
export function wallpaperAsset(id:string){return gallery.find(item=>item.id===normalizeWallpaperId(id));}
export function wallpaperStill(asset:GalleryAsset){return asset.type==='live'?asset.poster||asset.thumbnail:asset.asset;}
export function defaultAsset(){return gallery.find(asset=>asset.id===config.defaultId)||fallback.assets[0];}
