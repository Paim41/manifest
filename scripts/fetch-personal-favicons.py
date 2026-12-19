from pathlib import Path
import concurrent.futures,urllib.request,urllib.parse,io,json,re
from html.parser import HTMLParser
from PIL import Image
from xml.etree import ElementTree as ET
root=Path('private-icons');root.mkdir(exist_ok=True)
mapping=json.loads(Path('src/brand-icons.json').read_text(encoding='utf-8'))
entries=re.findall(r"'([^'|]+)\|([^'|]+)'",Path('src/catalogue.ts').read_text(encoding='utf-8'))
old=json.loads((root/'catalog.json').read_text()) if (root/'catalog.json').exists() else {}
class Links(HTMLParser):
 def __init__(self):super().__init__();self.links=[]
 def handle_starttag(self,tag,attrs):
  if tag!='link':return
  a=dict(attrs);rel=a.get('rel','').lower().split()
  if ('icon' in rel or 'apple-touch-icon' in rel) and a.get('href'):self.links.append(a['href'])
def request(url,maxsize):
 if urllib.parse.urlparse(url).scheme!='https':raise ValueError('HTTPS only')
 req=urllib.request.Request(url,headers={'User-Agent':'Manifest/1.2.1 Personal favicon discovery (no user URLs)'})
 with urllib.request.urlopen(req,timeout=12) as r:
  if urllib.parse.urlparse(r.geturl()).scheme!='https':raise ValueError('HTTPS only')
  data=r.read(maxsize+1)
  if len(data)>maxsize:raise ValueError('too large')
  return data,r.geturl()
def work(row):
 label,host=row
 if label in mapping:return None
 if label in old and (root/Path(old[label]['file']).name).is_file():return label,old[label]
 site='https://'+host;links=[]
 try:
  data,actual=request(site,1500000);parser=Links();parser.feed(data.decode('utf-8','replace'));links.extend(urllib.parse.urljoin(actual,x) for x in parser.links)
 except Exception:pass
 origin=urllib.parse.urlsplit(site);links.append(origin.scheme+'://'+origin.netloc+'/favicon.ico')
 for url in dict.fromkeys(links):
  try:
   data,source=request(url,262144)
   slug=re.sub(r'[^a-z0-9]+','-',label.lower()).strip('-')
   if b'<svg' in data[:1000]:
    raw=data.decode('utf-8')
    if re.search(r'<(?:script|foreignObject)\b|\bon\w+=|\b(?:href|xlink:href)="https?:|<!DOCTYPE',raw,re.I) or not ET.fromstring(raw).tag.endswith('svg'):continue
    path=root/(slug+'.svg');path.write_text(raw,encoding='utf-8')
   else:
    im=Image.open(io.BytesIO(data));im.load();im.thumbnail((96,96));path=root/(slug+'.png');im.convert('RGBA').save(path)
   return label,{'file':'/private-icons/'+path.name,'source':source,'website':site,'license':'redistribution unverified; personal only','resolution':'official website-declared favicon or origin favicon'}
  except Exception:continue
 print('No usable official favicon:',label);return None
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:result=list(pool.map(work,entries))
icons=dict(x for x in result if x);(root/'catalog.json').write_text(json.dumps(icons,indent=2),encoding='utf-8')
print('Personal-only favicon resolutions:',len(icons),list(icons))
