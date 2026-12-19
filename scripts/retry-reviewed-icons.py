from pathlib import Path
import json, re, urllib.parse, urllib.request, urllib.error, hashlib, time
from xml.etree import ElementTree as ET
path=Path('docs/shortcut-icon-sources.json');sources=json.loads(path.read_text(encoding='utf-8'))
files={'Outlook':('Outlook.com icon (2012-2019).svg','Microsoft Corporation'),'Lazada':('Lazada (2019).svg','Laz Group'),'AliExpress':('AliExpress 2024.svg','AliExpress'),'Fast.com':('Fast.com logo vertical.svg','Netflix'),'VirusTotal':('VirusTotal logo.svg','Unknown author; VirusTotal official source'),'Microsoft Teams':('Microsoft Office Teams (2025–present).svg','Microsoft'),'Google Keep':('Google Keep 2020 Logo.svg','Google'),'Google Classroom':('Google Classroom Logo.svg','Google'),'Google Translate':('Google Translate logo.svg','Google Inc.'),'Prime Video':('Prime Video logo (2024).svg','Amazon.com, Inc.'),'Crunchyroll':('Crunchyroll 2024.svg','Crunchyroll'),'Udemy':('Udemy logo.svg','Udemy'),'Coursera':('Coursera-Logo 600x600.svg','Lawrie Sisley Talansky / Coursera design team')}
for label,(filename,author) in files.items():
 if label in sources:continue
 f=filename.replace(' ','_');digest=hashlib.md5(f.encode()).hexdigest();encoded=urllib.parse.quote(f);url=f'https://upload.wikimedia.org/wikipedia/commons/{digest[0]}/{digest[:2]}/{encoded}'
 try:
  req=urllib.request.Request(url,headers={'User-Agent':'ManifestIconLicenseAudit/1.2 (local development; identified file license)'})
  with urllib.request.urlopen(req,timeout=15) as r:raw=r.read().decode('utf-8')
  if len(raw)>100000 or re.search(r'<(?:script|foreignObject)\b|\bon\w+=|\b(?:href|xlink:href)="https?:|<!DOCTYPE',raw,re.I) or not ET.fromstring(raw).tag.endswith('svg'):raise ValueError('asset not supported')
  slug='commons-'+re.sub(r'[^a-z0-9]+','-',label.lower()).strip('-');Path('public/shortcut-icons',slug+'.svg').write_text(raw,encoding='utf-8')
  sources[label]={'file':'/shortcut-icons/'+slug+'.svg','source':url,'licensePage':'https://commons.wikimedia.org/wiki/File:'+encoded,'author':author,'license':'CC-BY-SA-4.0 (conservative: Commons structured data also lists this licence; file unmodified)' if label=='Coursera' else 'Public domain (PD-textlogo/PD-shape as marked on source page)','library':'Wikimedia Commons','modification':'none'}
  print('Added',label)
  time.sleep(2)
 except urllib.error.HTTPError as e:
  print('Skipped',label,e)
  if e.code==429:print('Rate limit remains; stop requests and retain the safe fallback.');break
 except Exception as e:print('Skipped',label,e)
path.write_text(json.dumps(sources,indent=2),encoding='utf-8');Path('src/brand-icons.json').write_text(json.dumps({k:v['file'] for k,v in sources.items()},indent=2),encoding='utf-8');print('Total',len(sources))



