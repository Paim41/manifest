import {readFileSync,readdirSync,existsSync,statSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join,normalize,isAbsolute} from 'node:path';

const read=path=>JSON.parse(readFileSync(path,'utf8'));
const sha256=path=>createHash('sha256').update(readFileSync(path)).digest('hex');

const expectedVersion=read('public/manifest.json').version;
const pkgVersion=read('package.json').version;
if(pkgVersion!==expectedVersion)throw Error('Version mismatch: package.json='+pkgVersion+' public/manifest.json='+expectedVersion);

// 1) Verify approved brand asset pack hashes (37 assets)
const assetRoot='Manifest_Brand_Asset_Pack_V1.0';
const inventory=read(join(assetRoot,'manifest.json')).assets;
for(const asset of inventory){
 const hash=sha256(join(assetRoot,asset.path));
 if(hash!==asset.sha256)throw Error('Brand asset changed: '+asset.path);
}

// 2) Verify dist manifests (personal and/or public)
const checkProfile=(dir)=>{
 if(!existsSync(join(dir,'manifest.json')))return false;
 const m=read(join(dir,'manifest.json'));
 if(m.version!==expectedVersion||m.manifest_version!==3||m.chrome_url_overrides?.newtab!=='index.html'||!existsSync(join(dir,'index.html')))throw Error('Invalid '+dir+' manifest');
 return true;
};
const hasPersonal=checkProfile('dist');
const hasPublic=checkProfile('dist-public');
if(!hasPersonal&&!hasPublic)throw Error('Neither dist nor dist-public exists');

// 3) Verify source theme texture hashes (when ThemeTextures/ is present locally)
const expectedTextures={
 'platinum.png':'be39e055ea71b18c8fbc087557896eb180dd6612a651fd400e63e2de9ee8e5ae',
 'acid-racing.png':'59859899dd7b70b0063da8e4becb5aa6821e9705bc74ec1b6763e0a4c3202646',
 'crimson.png':'970554998363e9fd1cae883d68301e7be5299b2276e98c399079a93a71b8e06b',
 'electric-blue.png':'919c8798e866ac5276977481995134f85bd320325859d1f9f5e149ddb41bbcc8',
 'amber-gt.png':'1ef4b0e4aeeb637fd10ecfe2c629b99680ea93cdd0758ee8f9af9a5c743169e7',
 'ultraviolet.png':'72473d9860e3190721eb97aa62480deeffee0ed63b16c0519863b108bc46b264'
};
let textureHashesVerified=0;
if(existsSync('ThemeTextures')){
 for(const [file,expected] of Object.entries(expectedTextures)){
  const fp=join('ThemeTextures',file);
  if(!existsSync(fp))throw Error('Missing source texture: '+file);
  if(sha256(fp)!==expected)throw Error('Source texture modified: '+file);
  textureHashesVerified++;
 }
}

// 4) Verify all six companion themes, image assets, PNG signatures, and WCAG contrast
const presets={
 platinum:{accent:'D4D4D8',name:'Manifest Platinum'},
 'acid-racing':{accent:'B6F51B',name:'Manifest Acid Racing'},
 redline:{accent:'FF4141',name:'Manifest Crimson'},
 'electric-blue':{accent:'4285FF',name:'Manifest Electric Blue'},
 'amber-gt':{accent:'FFB326',name:'Manifest Amber GT'},
 ultraviolet:{accent:'A875FF',name:'Manifest Ultraviolet'}
};
const pngSig=Buffer.from([0x89,0x50,0x4E,0x47,0x0D,0x0A,0x1A,0x0A]);
const requiredImages=['theme_frame','theme_frame_inactive','theme_toolbar','theme_tab_background'];
const luminance=rgb=>rgb.map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((a,x,i)=>a+x*[.2126,.7152,.0722][i],0);
const ratio=(a,b)=>{const x=[luminance(a),luminance(b)].sort((a,b)=>b-a);return (x[0]+.05)/(x[1]+.05)};
const themes=[];
const dirs=readdirSync('companion-themes').filter(d=>statSync(join('companion-themes',d)).isDirectory()).sort();
if(dirs.length!==Object.keys(presets).length)throw Error('Expected 6 companion themes, found '+dirs.length);

for(const dir of dirs){
 const theme=read(join('companion-themes',dir,'manifest.json'));
 const colors=theme.theme?.colors;
 const preset=presets[dir];
 if(!preset||theme.manifest_version!==3||theme.version!==expectedVersion||theme.name!==preset.name)throw Error('Invalid theme '+dir);
 if(colors.tab_text.map(x=>x.toString(16).padStart(2,'0')).join('').toUpperCase()!==preset.accent)throw Error('Accent mismatch: '+dir);
 for(const color of Object.values(colors))if(!Array.isArray(color)||color.length!==3||color.some(x=>!Number.isInteger(x)||x<0||x>255))throw Error('Invalid theme RGB: '+dir);
 const contrast={activeTab:ratio(colors.tab_text,colors.toolbar),inactiveTab:ratio(colors.tab_background_text,colors.frame),bookmarks:ratio(colors.bookmark_text,colors.toolbar),toolbarIcons:ratio(colors.toolbar_button_icon,colors.toolbar)};
 if(contrast.activeTab<4.5||contrast.inactiveTab<4.5||contrast.bookmarks<4.5||contrast.toolbarIcons<3)throw Error('Theme contrast: '+dir+' '+JSON.stringify(contrast));

 const images=theme.theme?.images||{};
 if(images.theme_ntp_background)throw Error('Theme must not override dashboard wallpaper: '+dir);
 let imageBytes=0;
 for(const key of requiredImages){
  const rel=images[key];
  if(typeof rel!=='string'||isAbsolute(rel)||normalize(rel).startsWith('..'))throw Error('Invalid/missing theme image '+key+' in '+dir);
  const full=join('companion-themes',dir,rel);
  if(!existsSync(full))throw Error('Missing image file: '+full);
  const buf=readFileSync(full);
  if(buf.length<24||!buf.subarray(0,8).equals(pngSig))throw Error('Invalid PNG header: '+full);
  imageBytes+=buf.length;
 }
 const previewPath=join('public','theme-previews',dir+'.webp');
 if(!existsSync(previewPath))throw Error('Missing dashboard preview: '+previewPath);
 themes.push({name:theme.name,folder:dir,images:requiredImages.length,imageBytes,...Object.fromEntries(Object.entries(contrast).map(([k,v])=>[k,+v.toFixed(2)]))});
}

// 5) Verify checksums if release/CHECKSUMS.sha256 exists for the current version
let checksumsVerified=0;
const checksumPath='release/CHECKSUMS.sha256';
if(existsSync(checksumPath)){
 const lines=readFileSync(checksumPath,'utf8').trim().split(/\r?\n/).filter(Boolean);
 for(const line of lines){
  const [expectedHash,file]=line.split(/\s+/);
  if(!file||!expectedHash)continue;
  if(!existsSync(join('release',file)))throw Error('Missing release file listed in checksums: '+file);
  if(sha256(join('release',file))!==expectedHash)throw Error('Checksum mismatch for '+file);
  checksumsVerified++;
 }
}

console.log(JSON.stringify({manifest:expectedVersion,hasPersonal,hasPublic,brandHashes:inventory.length,textureHashesVerified,checksumsVerified,themes},null,2));
