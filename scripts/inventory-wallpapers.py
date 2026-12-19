from pathlib import Path
from PIL import Image
import subprocess, json, hashlib
root=Path('docs/wallpaper-inventory');root.mkdir(parents=True,exist_ok=True)
prev=root/'previews';prev.mkdir(exist_ok=True)
seen=set();records=[]
for folder,kind in [('4KWallpaper','static'),('4KWallpaperLive','live')]:
 for p in sorted(Path(folder).rglob('*')):
  if not p.is_file() or p.suffix.lower() not in {'.png','.jpg','.jpeg','.webp','.avif','.mp4','.webm'}:continue
  digest=hashlib.sha256(p.read_bytes()).hexdigest();id='local-'+digest[:16]
  entry={'id':id,'name':p.stem,'type':kind,'source':p.as_posix(),'format':p.suffix[1:].lower(),'bytes':p.stat().st_size,'sha256':digest,'duplicate':digest in seen,'license':'unverified','distributionEligible':False};seen.add(digest)
  thumb=prev/(id+'.webp')
  try:
   if kind=='static':
    with Image.open(p) as im:
     w,h=im.size;entry.update(width=w,height=h,aspect=round(w/h,4),is4K=w>=3840 and h>=2160)
     im.thumbnail((480,270));im.convert('RGB').save(thumb,'WEBP',quality=75);entry['thumbnail']=thumb.relative_to(root).as_posix()
   else:
    data=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(p)],text=True));stream=next(s for s in data['streams'] if s['codec_type']=='video');w,h=stream['width'],stream['height'];codec=stream['codec_name'];entry.update(width=w,height=h,aspect=round(w/h,4),is4K=w>=3840 and h>=2160,codec=codec,duration=float(data['format']['duration']),hasAudio=any(s['codec_type']=='audio' for s in data['streams']),playbackCompatibility='likely' if codec in ('h264','vp8','vp9','av1') else 'platform dependent')
    subprocess.run(['ffmpeg','-v','error','-y','-ss','0.2','-i',str(p),'-frames:v','1','-vf','scale=480:-2','-c:v','libwebp','-quality','75',str(thumb)],check=True,timeout=45)
    entry['poster']=thumb.relative_to(root).as_posix()
  except Exception as e:entry['error']=str(e)
  records.append(entry)
(root/'catalogue.json').write_text(json.dumps(records,indent=2),encoding='utf-8')
print(json.dumps([{k:e.get(k) for k in ('name','format','width','height','codec','duration','duplicate','thumbnail','poster','error')} for e in records],indent=2))
