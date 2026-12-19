from pathlib import Path
import json, re, concurrent.futures, urllib.request, urllib.error
path=Path('docs/shortcut-icon-sources.json');sources=json.loads(path.read_text(encoding='utf-8'))
out=Path('public/shortcut-icons')
def request(url):
 try:
  with urllib.request.urlopen(url,timeout=15) as r:return r.read().decode('utf-8'),r.geturl()
 except (urllib.error.URLError,TimeoutError,UnicodeError):return None,None
# LobeHub owns the licensed static SVG collection and supplies named model variants.
lobe={
 'Claude':['claude-color','claude'],'Gemini':['gemini-color','gemini'],'Perplexity':['perplexity-color','perplexity'],'DeepSeek':['deepseek-color','deepseek'],'Grok':['grok'],'Hugging Face':['huggingface-color','huggingface'],'Google AI Studio':['googleaistudio-color','googleaistudio'],'Microsoft Copilot':['copilot-color','copilot']
}
# Check newer MIT Tabler artwork, only where a precisely matching product mark exists.
tab={
 'Google Meet':('google-meet','#00897B'),'MDN Web Docs':('mdn','#000000'),'W3Schools':('w3schools','#04AA6D'),'Outlook':('microsoft-outlook','#0078D4'),'Microsoft Teams':('microsoft-teams','#6264A7'),'Google Docs':('google-docs','#4285F4'),'Google Sheets':('google-sheets','#34A853'),'Google Calendar':('google-calendar','#4285F4'),'Google Keep':('google-keep','#F9AB00'),'Todoist':('todoist','#E44332'),'Disney+':('disney-plus','#113CCF'),'Prime Video':('prime-video','#00A8E1'),'Crunchyroll':('crunchyroll','#FF5E00'),'Coursera':('coursera','#0056D2'),'Udemy':('udemy','#A435F0'),'edX':('edx','#02262B'),'Khan Academy':('khan-academy','#14BF96'),'Quizlet':('quizlet','#4255FF'),'Google Classroom':('google-classroom','#34A853'),'Epic Games':('epic-games','#313131'),'Roblox':('roblox','#000000'),'Lazada':('lazada','#0F146D'),'AliExpress':('aliexpress','#FF4747'),'Google Translate':('google-translate','#4285F4'),'Fast.com':('fast','#E50914'),'VirusTotal':('virustotal','#394EFF')
}
def safe(raw):return raw and '<svg' in raw and not re.search(r'<(?:script|foreignObject)\b|\bon\w+=|\b(?:href|xlink:href)="https?:',raw,re.I)
def task(label):
 if label in sources:return None
 if label in lobe:
  for name in lobe[label]:
   for folder in ['icons/','']:
    raw,actual=request('https://unpkg.com/@lobehub/icons-static-svg@latest/'+folder+name+'.svg')
    if safe(raw):
     if 'currentColor' in raw:raw=raw.replace('currentColor','#161616');mod='fixed monochrome presentation'
     else:mod='none'
     slug='lobe-'+name;(out/(slug+'.svg')).write_text(raw,encoding='utf-8')
     return label,{'file':'/shortcut-icons/'+slug+'.svg','source':actual,'license':'MIT','library':'LobeHub Icons static SVG','modification':mod}
 if label in tab:
  slug,color=tab[label];raw,actual=request('https://raw.githubusercontent.com/tabler/tabler-icons/main/icons/outline/brand-'+slug+'.svg')
  if safe(raw):
   raw=raw.replace('currentColor',color);filename='tab-'+slug
   (out/(filename+'.svg')).write_text(raw,encoding='utf-8')
   return label,{'file':'/shortcut-icons/'+filename+'.svg','source':actual,'license':'MIT','library':'Tabler Icons (main snapshot)','color':color,'modification':'fixed presentation stroke'}
 return None
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:result=list(pool.map(task,[*lobe,*tab]))
added=dict(x for x in result if x)
sources.update(added);path.write_text(json.dumps(sources,indent=2),encoding='utf-8')
Path('src/brand-icons.json').write_text(json.dumps({k:v['file'] for k,v in sources.items()},indent=2),encoding='utf-8')
if any(v['library'].startswith('LobeHub') for v in added.values()):
 license,_=request('https://raw.githubusercontent.com/lobehub/lobe-icons/master/LICENSE')
 if license:Path('public/licenses/lobehub-icons.txt').write_text(license,encoding='utf-8')
print('Added',len(added),'total',len(sources));print(json.dumps(added,indent=2));print('Unresolved',', '.join(x for x in [*lobe,*tab] if x not in sources))
