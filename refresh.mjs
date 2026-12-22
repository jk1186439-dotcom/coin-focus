import {coins,matches} from './public/coins.mjs'
import fs from 'node:fs'
const decode=s=>s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/<[^>]+>/g,'').trim()
export function parse(xml,c){
 const list=[],seen=new Set()
 for(const item of xml.split(/<item\b[^>]*>/).slice(1)){
 const field=k=>decode(item.match(new RegExp('<'+k+'(?: [^>]*)?>([\\s\\S]*?)</'+k+'>'))?.[1]||'')
 const source=field('source'),full=field('title'),title=source&&full.endsWith(' - '+source)?full.slice(0,-source.length-3):full
 const time=Date.parse(field('pubDate')),url=field('link'),key=title.toLowerCase().replace(/[\p{P}\s]/gu,'')
 if(!matches(title,c)||!Number.isFinite(time)||time>Date.now()+60000||Date.now()-time>7*86400000||!url.startsWith('https://news.google.com/')||seen.has(key))continue
 seen.add(key);list.push({title,source,time,url})
 }
 return list.sort((a,b)=>b.time-a.time).slice(0,30)
}
if(process.argv[1]?.endsWith('refresh.mjs')){
 const data={}
 for(const c of coins){
 const q=[...new Set([c[1],c[2],c[0]])].join(' OR ')+' when:7d'
 try{
 const r=await fetch('https://news.google.com/rss/search?hl=zh-CN&gl=CN&ceid=CN:zh-Hans&q='+encodeURIComponent(q),{signal:AbortSignal.timeout(12000)})
 if(!r.ok)throw Error(String(r.status))
 const items=parse(await r.text(),c)
 if(items.length)data[c[0]]={updated:Date.now(),items}
 console.log(c[0],items.length,items[0]?.title)
 }catch(e){console.warn(c[0],e.message)}
 }
 let prev={}
 try{prev=JSON.parse(fs.readFileSync('public/news.json'))}catch{}
 if(!Object.keys(data).length)throw Error('No live sources')
 fs.writeFileSync('public/news.json',JSON.stringify({...prev,...data}))
}
