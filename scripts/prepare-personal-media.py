from pathlib import Path
import hashlib,json,shutil,subprocess
from PIL import Image
root=Path('docs/wallpaper-inventory');root.mkdir(parents=True,exist_ok=True)
previews=root/'previews';previews.mkdir(exist_ok=True)
inventory_path=root/'catalogue.json'
old={r['sha256']:r for r in json.loads(inventory_path.read_text(encoding='utf-8'))} if inventory_path.exists() else {}
out=Path('dist/wallpapers');out.mkdir(parents=True,exist_ok=True)
for folder in ['static','live','thumbnails','posters']:(out/folder).mkdir(exist_ok=True)
records=[];assets=[];seen=set()
for folder,kind in [('4KWallpaper','static'),('4KWallpaperLive','live')]:
 for source in sorted(Path(folder).rglob('*')):
  valid={'.jpg','.jpeg','.png','.webp','.avif'} if kind=='static' else {'.mp4','.webm'}
  if not source.is_file() or source.suffix.lower() not in valid:continue
  sha=hashlib.sha256(source.read_bytes()).hexdigest();id='local-'+sha[:16]
  duplicate=sha in seen;seen.add(sha)
  rec={'id':id,'name':source.stem,'type':kind,'source':source.as_posix(),'format':source.suffix[1:].lower(),'bytes':source.stat().st_size,'sha256':sha,'duplicate':duplicate,'license':'unverified','distributionEligible':False,'personalEligible':True,'publicEligible':False,'sourceUrl':None,'creator':None}
  if duplicate:records.append(rec);continue
  cached=old.get(sha);thumb=previews/(id+'.webp')
  try:
   if cached and cached.get('width') and cached.get('height') and thumb.is_file():
    with Image.open(thumb) as im:im.verify()
    for key in ['width','height','aspect','is4K','codec','duration','hasAudio','playbackCompatibility']:
     if key in cached:rec[key]=cached[key]
   elif kind=='static':
    with Image.open(source) as im:
     w,h=im.size;im.verify()
    with Image.open(source) as im:im.thumbnail((480,270));im.convert('RGB').save(thumb,'WEBP',quality=75)
    rec.update(width=w,height=h,aspect=round(w/h,4),is4K=w>=3840 and h>=2160)
   else:
    meta=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(source)],text=True))
    video=next(s for s in meta['streams'] if s['codec_type']=='video');w,h=video['width'],video['height']
    rec.update(width=w,height=h,aspect=round(w/h,4),is4K=w>=3840 and h>=2160,codec=video['codec_name'],duration=float(meta['format']['duration']),hasAudio=any(s['codec_type']=='audio' for s in meta['streams']))
    subprocess.run(['ffmpeg','-v','error','-y','-ss','0.2','-i',str(source),'-frames:v','1','-vf','scale=480:-2','-c:v','libwebp','-quality','75',str(thumb)],check=True,timeout=45)
   if kind=='live' and rec.get('codec') not in ('h264','vp8','vp9','av1'):raise ValueError('Unsupported video codec')
   if kind=='static':rec['thumbnail']=thumb.relative_to(root).as_posix()
   else:rec['poster']=thumb.relative_to(root).as_posix()
   filename=id+source.suffix.lower();shutil.copy2(source,out/kind/filename)
   thumb_path=out/'thumbnails'/(id+'.webp');shutil.copy2(thumb,thumb_path)
   # A selected live wallpaper and its gallery card share the same generated poster.
   entry={'id':id,'name':('Obsidian Ribbon' if id=='local-a1bc4c5241220430' else source.stem+' · '+source.suffix[1:].upper()),'type':kind,'category':kind.title(),'asset':'/wallpapers/'+kind+'/'+filename,'thumbnail':'/wallpapers/thumbnails/'+id+'.webp','width':rec['width'],'height':rec['height'],'bytes':rec['bytes'],'license':'unverified – personal use only','distributionEligible':False}
   if kind=='live':entry['poster']=entry['thumbnail']
   assets.append(entry)
  except Exception as e:rec['error']=str(e);rec['personalEligible']=False
  records.append(rec)
inventory_path.write_text(json.dumps(records,indent=2),encoding='utf-8')
preferred='local-a1bc4c5241220430'
default=next((x['id'] for x in assets if x['id']==preferred and x['type']=='static'),None) or next((x['id'] for x in assets if x['type']=='static'),None)
if not default:raise SystemExit('No valid static personal wallpaper; use the public build.')
private_icons=Path('private-icons/catalog.json')
icons={}
if private_icons.exists():
 icon_dir=Path('dist/private-icons');icon_dir.mkdir(exist_ok=True)
 public_icons=json.loads(Path('src/brand-icons.json').read_text(encoding='utf-8'))
 for label,item in json.loads(private_icons.read_text(encoding='utf-8')).items():
  if label in public_icons:continue
  source=private_icons.parent/Path(item['file']).name
  if source.is_file():
   shutil.copy2(source,icon_dir/source.name);icons[label]='/private-icons/'+source.name
(out/'catalog.json').write_text(json.dumps({'profile':'personal','defaultId':default,'assets':assets,'personalIcons':icons},indent=2),encoding='utf-8')
print('Personal wallpaper assets:',len(assets),'static:',sum(x['type']=='static' for x in assets),'live:',sum(x['type']=='live' for x in assets),'default:',default)
