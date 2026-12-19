from pathlib import Path
import json,re,hashlib,urllib.request,urllib.parse,concurrent.futures
from xml.etree import ElementTree as ET
# File-specific public-domain declarations reviewed on Commons. All retain their original artwork.
files={
 'Google Meet':('Google Meet icon (2020).svg','Google'),
 'Google Docs':('Google Docs 2020 Logo.svg','Google'),
 'Google Sheets':('Google Sheets 2020 Logo.svg','Google'),
 'Google Calendar':('Google Calendar icon (2026).svg','Google'),
 'Google Keep':('Google Keep 2020 Logo.svg','Google'),
 'Google Classroom':('Google Classroom Logo.svg','Google'),
 'Google Translate':('Google Translate logo.svg','Google Inc.'),
 'Microsoft Teams':('Microsoft Office Teams (2025–present).svg','Microsoft'),
 'MDN Web Docs':('MDN Web Docs logo.svg','Mozilla Foundation / Luc Doucedame'),
 'Udemy':('Udemy logo.svg','Udemy'),
 'Quizlet':('Quizlet Logo 2021.svg','Quizlet Inc.'),
 'Coursera':('Coursera-Logo 600x600.svg','Lawrie Sisley Talansky / Coursera design team'),
 'Crunchyroll':('Crunchyroll 2024.svg','Crunchyroll'),
 'Prime Video':('Prime Video logo (2024).svg','Amazon.com, Inc.')
}
path=Path('docs/shortcut-icon-sources.json');sources=json.loads(path.read_text(encoding='utf-8'))
def fetch(row):
 label,(filename,author)=row
 if label in sources:return None
 f=filename.replace(' ','_');digest=hashlib.md5(f.encode()).hexdigest();encoded=urllib.parse.quote(f)
 url=f'https://upload.wikimedia.org/wikipedia/commons/{digest[0]}/{digest[:2]}/{encoded}'
 page='https://commons.wikimedia.org/wiki/File:'+encoded
 try:
  req=urllib.request.Request(url,headers={'User-Agent':'ManifestIconLicenseAudit/1.2 (local icon identification; Wikimedia Commons)'})
  with urllib.request.urlopen(req,timeout=15) as r:raw=r.read().decode('utf-8')
  if len(raw)>100000 or re.search(r'<(?:script|foreignObject)\b|\bon\w+=|\b(?:href|xlink:href)="https?:|<!DOCTYPE',raw,re.I):raise ValueError('rejected potentially unsafe SVG')
  if not ET.fromstring(raw).tag.endswith('svg'):raise ValueError('not SVG')
  slug='commons-'+re.sub(r'[^a-z0-9]+','-',label.lower()).strip('-')
  Path('public/shortcut-icons',slug+'.svg').write_text(raw,encoding='utf-8')
  license='Public domain (PD-textlogo/PD-shape as marked on source page)'
  if label=='Coursera':license='CC-BY-SA-4.0 (conservative: Commons structured data also lists this licence; file unmodified)'
  return label,{'file':'/shortcut-icons/'+slug+'.svg','source':url,'licensePage':page,'author':author,'license':license,'library':'Wikimedia Commons','modification':'none'}
 except Exception as e:print('Skipped',label,str(e));return None
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:results=list(pool.map(fetch,files.items()))
added=dict(x for x in results if x)
sources.update(added);path.write_text(json.dumps(sources,indent=2),encoding='utf-8')
Path('src/brand-icons.json').write_text(json.dumps({k:v['file'] for k,v in sources.items()},indent=2),encoding='utf-8')
print('Added',len(added),'total',len(sources),list(added))
