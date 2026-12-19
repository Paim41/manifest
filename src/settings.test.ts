import {describe,it,expect} from 'vitest';
import {defaults,validate,safeUrl,searchUrl,nick,parseImport,reorder} from './settings';
describe('settings and navigation',()=>{
 it('uses deterministic defaults',()=>expect(validate(null)).toEqual(defaults));
 it('rejects unsafe URL protocols',()=>{expect(safeUrl('javascript:alert(1)')).toBeNull();expect(safeUrl('data:text/html,hi')).toBeNull();expect(safeUrl('https://user:pass@example.com')).toBeNull();});
 it('normalizes a domain',()=>expect(safeUrl('example.com')).toBe('https://example.com/'));
 it('encodes searches',()=>expect(searchUrl('hello world','google')).toBe('https://www.google.com/search?q=hello%20world'));
 it('normalizes nickname',()=>expect(nick('  Hana  ')).toBe('Hana'));
 it('rejects invalid imports',()=>{expect(()=>parseImport('{}')).toThrow();expect(()=>parseImport('x')).toThrow();});
 it('rejects unsafe imported values',()=>expect(()=>parseImport(JSON.stringify({...defaults,appearance:{...defaults.appearance,accent:'invalid'}}))).toThrow());
 it('round trips settings',()=>expect(parseImport(JSON.stringify(defaults))).toEqual(defaults));
 it('sanitizes stored preferences',()=>expect(validate({appearance:{theme:'wrong'},wallpaper:{blur:999}}).wallpaper.blur).toBe(20));
 it('reorders by stable ID',()=>{const a=[{id:'a',label:'A',url:'https://a.com',icon:'globe'},{id:'b',label:'B',url:'https://b.com',icon:'globe'}];expect(reorder(a,'b','a').map(x=>x.id)).toEqual(['b','a']);});
});

import {catalogue} from './catalogue';
describe('V1.1 migration and catalogue',()=>{
 const old={schemaVersion:1,profile:{nickname:'Paim'},greeting:{frequency:'session',duration:3000},appearance:{theme:'acid-racing',accent:'metallic-grey',layout:'compact'},clock:{format:'12',seconds:true,date:'short'},search:{engine:'bing'},shortcuts:[{id:'one',label:'GitHub',url:'https://github.com/',icon:'star'}],weather:{enabled:true,city:'Kuala Lumpur',lat:3.14,lon:101.69,unit:'C'},wallpaper:{id:'saved-video',darkness:42,blur:5},performance:'eco',onboarding:true};
 it('preserves old preferences and media references',()=>{const next=validate(old);expect(next.schemaVersion).toBe(3);expect(next.profile).toEqual(old.profile);expect(next.greeting.frequency).toBe('session');expect(next.greeting.duration).toBe(3000);expect(next.appearance).toMatchObject(old.appearance);expect(next.shortcuts).toEqual(old.shortcuts);expect(next.wallpaper.id).toBe('saved-video');expect(next.wallpaper.darkness).toBe(42);expect(next.clock).toEqual(old.clock);expect(next.weather.city).toBe(old.weather.city);expect(next.performance).toBe('eco');expect(next.wallpaper.live).toBe(true);});
 it('imports legacy settings and migrates idempotently',()=>{const migrated=parseImport(JSON.stringify(old));expect(validate(migrated)).toEqual(migrated);expect(parseImport(JSON.stringify(migrated))).toEqual(migrated);});
 it('provides new installation defaults',()=>{expect(defaults.greeting.frequency).toBe('always');expect(defaults.greeting.duration).toBe(1500);expect(defaults.appearance.accent).toBe('platinum');});
 it('uses unique safe HTTPS catalogue URLs',()=>{expect(catalogue.length).toBeGreaterThanOrEqual(60);expect(new Set(catalogue.map(x=>x.url)).size).toBe(catalogue.length);expect(catalogue.every(x=>safeUrl(x.url)?.startsWith('https://'))).toBe(true);});
});

import {resolveBrandIcon,initials} from './shortcut-icons';
describe('V1.2 identity refinement',()=>{
 it('preserves V1.1 duration, legacy wallpaper identity, completion and uploaded icon',()=>{
  const old={...structuredClone(defaults),schemaVersion:2,onboarding:true,greeting:{...defaults.greeting,duration:3100,frequency:'session'},appearance:{theme:'acid-racing',accent:'redline',layout:'compact'},wallpaper:{...defaults.wallpaper,id:'existing-media'},shortcuts:[{id:'saved',label:'Custom',url:'https://example.com/',icon:'data:image/png;base64,AAAA'}]};
  const migrated=parseImport(JSON.stringify(old));expect(migrated.schemaVersion).toBe(3);expect(migrated.onboarding).toBe(true);expect(migrated.greeting.duration).toBe(3100);expect(migrated.greeting.frequency).toBe('session');expect(migrated.appearance.outline).toBe(1);expect(migrated.wallpaper.id).toBe('existing-media');expect(migrated.shortcuts).toEqual(old.shortcuts);expect(validate(migrated)).toEqual(migrated);
 });
 it('uses local default wallpaper and outline for a fresh install',()=>{expect(defaults.wallpaper.id).toBe('builtin-midnight-pass');expect(defaults.appearance.outline).toBe(1);expect(defaults.onboarding).toBe(false);});
 it('migrates explicit old default identifier and retains zero outline',()=>{const v=validate({wallpaper:{id:''},appearance:{outline:0}});expect(v.wallpaper.id).toBe('builtin-midnight-pass');expect(v.appearance.outline).toBe(0);});
 it('resolves recognizable icons by known site URL and keeps custom uploads',()=>{const fb={url:'https://www.facebook.com/profile',label:'Custom label',icon:'globe'};expect(resolveBrandIcon(fb)).toBe('/shortcut-icons/facebook.svg');expect(resolveBrandIcon({url:'https://instagram.com/',label:'Instagram',icon:'globe'})).toBe('/shortcut-icons/instagram.svg');expect(resolveBrandIcon({...fb,icon:'data:image/png;base64,AAAA'})).toBe('data:image/png;base64,AAAA');});
 it('uses cached icon or initials for unsupported sites',()=>{const custom={url:'https://example.com/',label:'Example Site',icon:'globe'};expect(resolveBrandIcon(custom)).toBeUndefined();expect(resolveBrandIcon({...custom,cachedIcon:'data:image/png;base64,AAAA'})).toBe('data:image/png;base64,AAAA');expect(initials(custom.label)).toBe('ES');});
 it('rejects an invalid legacy import instead of applying it',()=>{expect(()=>parseImport(JSON.stringify({...defaults,schemaVersion:2,appearance:{...defaults.appearance,accent:'invalid'}}))).toThrow();});
});

it('resolves direct and shared-host product routes without substituting unrelated brands',()=>{expect(resolveBrandIcon({url:'https://discord.com/',label:'Discord',icon:'globe'})).toBe('/shortcut-icons/discord.svg');expect(resolveBrandIcon({url:'https://docs.google.com/document/d/one',label:'Docs',icon:'globe'})).toContain('commons-google-docs');expect(resolveBrandIcon({url:'https://docs.google.com/spreadsheets/d/one',label:'Sheets',icon:'globe'})).toContain('commons-google-sheets');expect(resolveBrandIcon({url:'https://docs.google.com/other',label:'Other',icon:'globe'})).toBeUndefined();});

it('migrates removed wallpaper IDs while preserving imported media and favorites',()=>{const old=structuredClone(defaults);old.wallpaper.id='builtin-apex';old.wallpaper.favourites=['builtin-night','local-existing'];old.wallpaper.recent=['builtin-carbon','builtin-dusk'];const migrated=parseImport(JSON.stringify(old));expect(migrated.wallpaper.id).toBe('builtin-midnight-pass');expect(migrated.wallpaper.favourites).toEqual(['builtin-midnight-pass','local-existing']);expect(migrated.wallpaper.recent).toEqual(['builtin-midnight-pass']);expect(validate(migrated)).toEqual(migrated);});
