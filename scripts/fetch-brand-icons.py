import json
from pathlib import Path
from urllib.request import urlopen
from concurrent.futures import ThreadPoolExecutor
from urllib.error import HTTPError
source='https://raw.githubusercontent.com/FortAwesome/Font-Awesome/6.7.2/svgs/brands/'
mapping={
 'Facebook':('facebook','#0866FF'),'Instagram':('instagram','#E4405F'),'Threads':('threads','#000000'),'X':('x-twitter','#000000'),'TikTok':('tiktok','#000000'),'Reddit':('reddit','#FF4500'),'Pinterest':('pinterest','#BD081C'),'LinkedIn':('linkedin','#0A66C2'),'Snapchat':('snapchat','#FFFC00'),
 'WhatsApp Web':('whatsapp','#25D366'),'Telegram Web':('telegram','#26A5E4'),'Discord':('discord','#5865F2'),'Messenger':('facebook-messenger','#0866FF'),'Slack':('slack','#611F69'),'Microsoft Teams':('microsoft','#737373'),'GitHub':('github','#181717'),'GitLab':('gitlab','#FC6D26'),'Bitbucket':('bitbucket','#0052CC'),'Stack Overflow':('stack-overflow','#F58025'),'CodePen':('codepen','#000000'),'npm':('npm','#CB3837'),'Google Drive':('google-drive','#4285F4'),'Dropbox':('dropbox','#0061FF'),'Trello':('trello','#0052CC'),'Figma':('figma','#F24E1E'),'YouTube':('youtube','#FF0000'),'YouTube Music':('youtube','#FF0000'),'Spotify':('spotify','#1ED760'),'Twitch':('twitch','#9146FF'),'Bilibili':('bilibili','#00A1D6'),'Steam':('steam','#000000'),'Xbox':('xbox','#107C10'),'PlayStation':('playstation','#0070D1'),'Amazon':('amazon','#FF9900'),'eBay':('ebay','#0064D2'),'Cloudflare':('cloudflare','#F38020'),'Wikipedia':('wikipedia-w','#000000'),'freeCodeCamp':('free-code-camp','#0A0A23')
}
# Microsoft is a different mark than Teams; use a fallback instead.
mapping.pop('Microsoft Teams')
folder=Path('public/shortcut-icons');folder.mkdir(exist_ok=True)
def get(pair):
 slug,color=pair;url=source+slug+'.svg'
 try:
  raw=urlopen(url,timeout=20).read().decode('utf-8')
  if not raw.startswith('<svg') or '<path' not in raw:raise ValueError('unexpected format')
  # Reuse official icon artwork; set a fixed brand color, never dashboard accent.
  raw=raw.replace('<svg ','<svg fill="'+color+'" ',1)
  (folder/(slug+'.svg')).write_text(raw,encoding='utf-8')
  return slug,{'file':'/shortcut-icons/'+slug+'.svg','source':url,'license':'CC-BY-4.0','color':color,'modification':'fixed presentation fill'}
 except Exception as e:return slug,{'error':str(e)}
pairs=set(mapping.values())
with ThreadPoolExecutor(max_workers=6) as pool:results=dict(pool.map(get,pairs))
approved={label:results[pair[0]] for label,pair in mapping.items() if 'error' not in results[pair[0]]}
Path('src/brand-icons.json').write_text(json.dumps({k:v['file'] for k,v in approved.items()},indent=2),encoding='utf-8')
Path('docs/shortcut-icon-sources.json').write_text(json.dumps(approved,indent=2),encoding='utf-8')
print('Approved catalogue mappings:',len(approved),'unique SVGs:',len(set(v['file'] for v in approved.values())))
print('Failures:',{k:v for k,v in results.items() if 'error' in v})
try:
 license=urlopen('https://raw.githubusercontent.com/FortAwesome/Font-Awesome/6.7.2/LICENSE.txt',timeout=20).read()
 Path('public/licenses/font-awesome.txt').write_bytes(license)
except Exception as e:print('License fetch:',e)
