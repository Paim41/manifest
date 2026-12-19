from pathlib import Path
import json, re, concurrent.futures, urllib.request, urllib.error
out=Path('public/shortcut-icons')
sources_path=Path('docs/shortcut-icon-sources.json')
sources=json.loads(sources_path.read_text(encoding='utf-8'))
# Only matching individual service marks; no substitution with a related company logo.
fa='https://raw.githubusercontent.com/FortAwesome/Font-Awesome/7.2.0/svgs/brands/'
dev='https://raw.githubusercontent.com/devicons/devicon/v2.17.0/icons/'
tab='https://raw.githubusercontent.com/tabler/tabler-icons/v3.35.0/icons/outline/brand-'
candidates={
 'Zoom':('zoom','#0B5CFF',None,'zoom'),
 'Google Meet':(None,'#00897B',None,'google-meet'),
 'CodeSandbox':(None,'#151515','codesandbox','codesandbox'),
 'Replit':(None,'#F26207','replit','replit'),
 'Vercel':(None,'#000000','vercel','vercel'),
 'Netlify':(None,'#00AD9F','netlify','netlify'),
 'Supabase':(None,'#3FCF8E','supabase','supabase'),
 'Firebase':(None,'#DD2C00','firebase','firebase'),
 'MDN Web Docs':(None,'#000000',None,'mdn'),
 'W3Schools':(None,'#04AA6D',None,'w3schools'),
 'ChatGPT':('openai','#000000',None,'openai'),
 'Claude':('anthropic','#D97757',None,'claude'),
 'Gemini':(None,'#4285F4',None,'google-gemini'),
 'Perplexity':('perplexity','#1FB8CD',None,'perplexity'),
 'DeepSeek':('deepseek','#5786FE',None,'deepseek'),
 'Grok':('grok','#000000',None,'grok'),
 'Hugging Face':(None,'#FFD21E',None,'hugging-face'),
 'Google AI Studio':(None,'#4285F4',None,'google-ai-studio'),
 'Gmail':(None,'#EA4335',None,'gmail'),
 'Outlook':(None,'#0078D4',None,'microsoft-outlook'),
 'Microsoft 365':(None,'#0078D4',None,'office'),
 'Microsoft Teams':(None,'#6264A7',None,'microsoft-teams'),
 'Microsoft Copilot':(None,'#0078D4',None,'microsoft-copilot'),
 'Google Docs':(None,'#4285F4',None,'google-docs'),
 'Google Sheets':(None,'#34A853',None,'google-sheets'),
 'Google Calendar':(None,'#4285F4',None,'google-calendar'),
 'Google Keep':(None,'#F9AB00',None,'google-keep'),
 'Notion':(None,'#000000','notion','notion'),
 'Todoist':(None,'#E44332',None,'todoist'),
 'Canva':(None,'#00C4CC','canva','canva'),
 'OneDrive':(None,'#0078D4',None,'onedrive'),
 'Netflix':(None,'#E50914',None,'netflix'),
 'Disney+':(None,'#113CCF',None,'disney-plus'),
 'Prime Video':(None,'#00A8E1',None,'prime-video'),
 'Crunchyroll':(None,'#FF5E00',None,'crunchyroll'),
 'Coursera':(None,'#0056D2',None,'coursera'),
 'Udemy':(None,'#A435F0',None,'udemy'),
 'edX':(None,'#02262B',None,'edx'),
 'Khan Academy':(None,'#14BF96',None,'khan-academy'),
 'Quizlet':(None,'#4255FF',None,'quizlet'),
 'Google Scholar':('google-scholar','#4285F4',None,'google-scholar'),
 'Google Classroom':(None,'#34A853',None,'google-classroom'),
 'Epic Games':(None,'#313131',None,'epic-games'),
 'Roblox':(None,'#000000',None,'roblox'),
 'Shopee':(None,'#EE4D2D',None,'shopee'),
 'Lazada':(None,'#0F146D',None,'lazada'),
 'AliExpress':(None,'#FF4747',None,'aliexpress'),
 'Google Maps':(None,'#4285F4',None,'google-maps'),
 'Google Translate':(None,'#4285F4',None,'google-translate'),
 'Google Photos':(None,'#4285F4',None,'google-photos'),
 'Speedtest':(None,'#141526',None,'speedtest'),
 'Fast.com':(None,'#E50914',None,'fast'),
 'VirusTotal':(None,'#394EFF',None,'virustotal')
}
# Devicon originals have source-specific colors and use MIT artwork. Tabler versions retain brand-specific outline shapes.
def request(url):
 try:
  with urllib.request.urlopen(url,timeout=12) as rsp:return rsp.read().decode('utf-8')
 except (urllib.error.HTTPError,urllib.error.URLError,TimeoutError):return None
def task(row):
 label,(faslug,color,devslug,tabslug)=row
 if label in sources:return None
 urls=[]
 if faslug:urls.append((fa+faslug+'.svg','fa7-'+faslug,'CC-BY-4.0','Font Awesome Free 7.2.0'))
 if devslug:urls.append((dev+devslug+'/'+devslug+'-original.svg','dev-'+devslug,'MIT','Devicon v2.17.0'))
 if tabslug:urls.append((tab+tabslug+'.svg','tab-'+tabslug,'MIT','Tabler Icons v3.35.0'))
 for url,slug,license,library in urls:
  raw=request(url)
  if not raw or '<svg' not in raw or re.search(r'<(?:script|foreignObject)\b|\bon\w+=|https?://[^\s"]+\.(?:png|svg)',raw,re.I):continue
  changes='none'
  if library.startswith('Font Awesome'):
   raw=raw.replace('<svg ','<svg fill="'+color+'" ',1);changes='fixed presentation fill'
  elif library.startswith('Tabler'):
   raw=raw.replace('currentColor',color);changes='fixed presentation stroke'
  (out/(slug+'.svg')).write_text(raw,encoding='utf-8')
  return label,{'file':'/shortcut-icons/'+slug+'.svg','source':url,'license':license,'library':library,'color':color,'modification':changes}
 return label,None
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:results=list(pool.map(task,candidates.items()))
added={k:v for row in results if row for k,v in [row] if v}
sources.update(added)
sources_path.write_text(json.dumps(sources,indent=2),encoding='utf-8')
Path('src/brand-icons.json').write_text(json.dumps({k:v['file'] for k,v in sources.items()},indent=2),encoding='utf-8')
for filename,url in [('font-awesome-7.txt','https://raw.githubusercontent.com/FortAwesome/Font-Awesome/7.2.0/LICENSE.txt'),('devicon.txt','https://raw.githubusercontent.com/devicons/devicon/v2.17.0/LICENSE'),('tabler-icons.txt','https://raw.githubusercontent.com/tabler/tabler-icons/v3.35.0/LICENSE')]:
 body=request(url)
 if body:Path('public/licenses',filename).write_text(body,encoding='utf-8')
print('Added',len(added),'total',len(sources))
for name,result in added.items():print(name,result['library'])
print('Unresolved:',', '.join(k for k in candidates if k not in sources))
