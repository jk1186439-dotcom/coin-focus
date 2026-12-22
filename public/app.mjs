import {coins,matches} from './coins.mjs'
const $=s=>document.getElementById(s),nav=document.querySelector('nav'),search=document.querySelector('input')
const time=t=>new Date(+t).toLocaleString('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false})
const fmt=v=>(+v).toLocaleString('en-US',{maximumFractionDigits:8})
let coin,news={},rev=0,loading=false
function stories(){
 const [s,n]=coin,pack=news[s],q=search.value.trim().toLowerCase()
 $('heading').textContent=n+'资讯'
 $('list').replaceChildren()
 const items=(pack?.items||[]).filter(x=>matches(x.title,coin)&&x.title.toLowerCase().includes(q)&&Date.now()-x.time<604800000&&x.url.startsWith('https://news.google.com/'))
 $('stamp').textContent=pack?items.length+' 条 · 采集于 '+time(pack.updated)+(Date.now()-pack.updated>3600000?' · 更新延迟':''):'等待资讯'
 for(const x of items){
 const a=document.createElement('a');a.className='story';a.href=x.url;a.rel='noopener noreferrer';a.target='_blank'
 for(const [tag,value] of [['time',time(x.time)],['b',x.title],['small',x.source],['span','↗']]){
 const el=document.createElement(tag);el.textContent=value;a.append(el)}
 $('list').append(a)}
 if(!items.length)$('list').textContent=pack?'没有匹配的报道':'暂无可用资讯'
}
async function json(url){const r=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(7500)});if(!r.ok)throw Error();return r.json()}
async function refresh(){try{news=await json('./news.json');stories()}catch{$('stamp').textContent='更新失败 · 保留上次结果'}}
async function quote(symbol,chart){
 const pair=symbol+'-USDT'
 try{
 const r=await json('https://www.okx.com/api/v5/market/'+(chart?'candles?instId='+pair+'&bar=1H&limit=25':'ticker?instId='+pair))
 if(r.code!=='0'||!r.data?.length||(!chart&&r.data[0].instId!==pair))throw Error()
 return {data:r.data,source:'OKX',unit:'USDT'}
 }catch{
 const base='https://api.exchange.coinbase.com/products/'+symbol+'-USD/'
 if(chart){
 const raw=await json(base+'candles?granularity=3600')
 return {data:raw.slice(0,25).map(([t,...rest])=>[t*1000,...rest]),source:'Coinbase',unit:'USD'}
 }
 const [x,y]=await Promise.all([json(base+'ticker'),json(base+'stats')])
 return {source:'Coinbase',unit:'USD',data:[{last:x.price,ts:Date.parse(x.time),open24h:y.open,high24h:y.high,low24h:y.low}]}
 }
}
async function market(chart=false){
 const id=rev,pair=coin[0]+'-USDT'
 if(!chart&&loading)return
 if(!chart)loading=true
 try{
 const r=await quote(coin[0],chart)
 if(id!==rev)return
 if(chart){
 const rows=r.data.slice().reverse(),v=rows.map(x=>+x[4]),min=Math.min(...v),max=Math.max(...v)
 if(rows.length<2||!v.every(Number.isFinite))throw Error()
 const line='M'+v.map((p,i)=>[600*i/(v.length-1),max===min?80:150-140*(p-min)/(max-min)].join(',')).join(' L')
 $('line').setAttribute('d',line);$('fill').setAttribute('d',line+' L600 160 L0 160 Z')
 $('from').textContent=time(rows[0][0]);$('to').textContent=time(rows.at(-1)[0]);$('chartStatus').textContent=r.source+' · '+r.unit+' · 1 小时线'
 }else{
 const x=r.data[0];if(!(+x.last>0&&+x.open24h>0&&+x.ts>0))throw Error()
 const pct=(x.last/x.open24h-1)*100
 $('pair').textContent=coin[1]+' · '+coin[0]+'/'+r.unit; $('price').textContent=fmt(x.last);$('high').textContent=fmt(x.high24h);$('low').textContent=fmt(x.low24h)
 $('change').textContent=(pct>=0?'+':'')+pct.toFixed(2)+'%';$('change').style.color=pct>=0?'#00866b':'#cc3653'
 $('live').textContent=r.source+' · '+(Date.now()-x.ts>60000?'行情延迟 · ':'行情时间 · ')+new Date(+x.ts).toLocaleTimeString('zh-CN')
 }
 }catch{if(id===rev){$(chart?'chartStatus':'live').textContent='数据暂不可用 · 将重试';if(!chart)for(const k of ['price','change','high','low'])$(k).textContent='—'}}
 finally{if(id===rev&&!chart)loading=false}
}
function select(c){
 coin=c;rev++;loading=false;search.value='';location.hash=c[0]
 for(const b of nav.children)b.setAttribute('aria-pressed',b.dataset.s===c[0])
 $('pair').textContent=c[1]+' · '+c[0]+'/USDT'
 for(const k of ['price','change','high','low','from','to','live','chartStatus'])$(k).textContent='—'
 for(const k of ['line','fill'])$(k).removeAttribute('d')
 stories();market();market(true)
}
for(const c of coins){
 const b=document.createElement('button');b.dataset.s=c[0];b.innerHTML='<i style="background:'+c[4]+'">'+c[3]+'</i><b>'+c[1]+'<small>'+c[0]+'</small></b>';b.onclick=()=>select(c);nav.append(b)
}
function route(){const c=coins.find(x=>x[0]===location.hash.slice(1))||coins[0];if(c!==coin)select(c)}
window.onhashchange=route;search.oninput=stories;route();refresh()
setInterval(()=>{if(!document.hidden)market()},5000)
setInterval(()=>{if(!document.hidden){market(true);refresh()}},60000)
document.onvisibilitychange=()=>{if(!document.hidden){market();market(true);refresh()}}
