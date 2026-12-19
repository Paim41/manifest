import {mkdirSync,readFileSync,writeFileSync,copyFileSync,readdirSync,existsSync,statSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {join,normalize,isAbsolute} from 'node:path';

mkdirSync('release',{recursive:true});
const version=JSON.parse(readFileSync('public/manifest.json','utf8')).version;
const personal='Manifest-v'+version+'-Personal.zip';
const publicZip='Manifest-v'+version+'-Public.zip';
const themes='Manifest-Companion-Themes-v'+version+'.zip';
const publicOnly=process.argv.includes('--public-only');
const files=publicOnly?[publicZip,themes]:[personal,publicZip,themes];
const forbiddenNames=/(Cached Theme\.pak|\.DS_Store|Thumbs\.db|\.log$|\.tmp$|\.bak$)/i;

function packageProfile(root,profile,filename){
 const entries=readdirSync(root);
 const manifest=JSON.parse(readFileSync(join(root,'manifest.json'),'utf8'));
 const catalogue=JSON.parse(readFileSync(join(root,'wallpapers/catalog.json'),'utf8'));
 if(manifest.version!==version||catalogue.profile!==profile||!catalogue.assets.some(x=>x.id===catalogue.defaultId&&x.type==='static'))throw Error('Invalid '+profile+' build');
 if(profile==='public'&&(catalogue.assets.some(x=>!x.distributionEligible||x.type==='live')||existsSync(join(root,'private-icons'))||existsSync(join(root,'wallpapers/live'))||existsSync(join(root,'wallpapers/static'))))throw Error('Public profile contains restricted media.');
 if(!entries.includes('index.html')||!entries.includes('manifest.json'))throw Error('Extension entry points missing.');
 // Explicit root entries are compatible with Windows Extract All.
 execFileSync('tar',['-a','-cf','release/'+filename,'-C',root,...entries],{stdio:'inherit'});
}

if(!publicOnly)packageProfile('dist','personal',personal);
packageProfile('dist-public','public',publicZip);

const themeEntries=[];
const themeDirs=readdirSync('companion-themes').filter(name=>statSync(join('companion-themes',name)).isDirectory()).sort();
for(const name of themeDirs){
 const relManifest=name+'/manifest.json';
 const manifest=JSON.parse(readFileSync(join('companion-themes',relManifest),'utf8'));
 if(manifest.manifest_version!==3||manifest.version!==version||!manifest.theme?.colors)throw Error('Invalid companion theme '+name);
 themeEntries.push(relManifest);
 const images=manifest.theme.images||{};
 for(const [key,imgRel] of Object.entries(images)){
  if(typeof imgRel!=='string'||isAbsolute(imgRel)||normalize(imgRel).startsWith('..')||forbiddenNames.test(imgRel))throw Error('Invalid theme image path in '+name+' ('+key+'): '+imgRel);
  const full=join('companion-themes',name,imgRel);
  if(!existsSync(full))throw Error('Missing theme image in '+name+' ('+key+'): '+imgRel);
  const archiveRel=(name+'/'+imgRel).replace(/\\/g,'/');
  if(!themeEntries.includes(archiveRel))themeEntries.push(archiveRel);
 }
}
if(themeEntries.some(p=>forbiddenNames.test(p)))throw Error('Forbidden file detected in companion theme package list');
execFileSync('tar',['-a','-cf','release/'+themes,'-C','companion-themes',...themeEntries],{stdio:'inherit'});

for(const [src,dest] of [['docs/INSTALLATION.md','INSTALLATION.md'],['CHANGELOG.md','CHANGELOG.md'],['docs/releases/RELEASE_NOTES.md','RELEASE_NOTES.md']])copyFileSync(src,'release/'+dest);
writeFileSync('release/CHECKSUMS.sha256',files.map(file=>createHash('sha256').update(readFileSync('release/'+file)).digest('hex')+'  '+file).join('\n')+'\n');
console.log(JSON.stringify({version,packaged:files,themeEntries:themeEntries.length},null,2));
