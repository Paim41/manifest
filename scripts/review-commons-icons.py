import json, urllib.parse, urllib.request, concurrent.futures
from pathlib import Path
names=['Google Meet','MDN Web Docs','W3Schools','Google AI Studio','Microsoft Outlook','Microsoft Teams','Google Docs','Google Sheets','Google Calendar','Google Keep','Todoist','Disney Plus','Prime Video','Crunchyroll','Coursera','Udemy','edX','Khan Academy','Quizlet','Google Classroom','Epic Games','Roblox','Lazada','AliExpress','Google Translate','Fast.com','VirusTotal']
def search(name):
 params={'action':'query','generator':'search','gsrsearch':name+' logo filetype:svg','gsrnamespace':6,'gsrlimit':5,'prop':'imageinfo','iiprop':'url|mime|extmetadata','iiextmetadatafilter':'LicenseShortName|LicenseUrl|UsageTerms|Artist|AttributionRequired','format':'json'}
 try:
  req=urllib.request.Request('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(params),headers={'User-Agent':'ManifestIconLicenseAudit/1.2 (local development; Wikimedia Commons metadata review)'})
  with urllib.request.urlopen(req,timeout=12) as r:data=json.load(r)
  result=[]
  for p in data.get('query',{}).get('pages',{}).values():
   x=p.get('imageinfo',[{}])[0];m=x.get('extmetadata',{})
   result.append({'title':p['title'],'url':x.get('url'),'mime':x.get('mime'),'license':m.get('LicenseShortName',{}).get('value'),'licenseUrl':m.get('LicenseUrl',{}).get('value'),'artist':m.get('Artist',{}).get('value'),'index':p.get('index')})
  return name,sorted(result,key=lambda x:x.get('index') or 999)
 except Exception as e:return name,{'error':str(e)}
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:data=dict(pool.map(search,names))
Path('docs/commons-icon-review.json').write_text(json.dumps(data,indent=2),encoding='utf-8')
for name,items in data.items():
 print(name,[(x['title'],x['license']) for x in items] if isinstance(items,list) else items)
