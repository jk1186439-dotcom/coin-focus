import test from 'node:test'
import assert from 'node:assert/strict'
import {parse} from './refresh.mjs'
import {coins,matches} from './public/coins.mjs'
import fs from 'node:fs'
test('exclusive ticker filter',()=>{
 for(const c of coins)for(const other of coins)assert.equal(matches(other[1]+'价格',c),c===other)
 for(const title of ['ADA法律争议','SOL音乐节','BTCC发布公告','METHOD','汽车产业'])assert.ok(!coins.some(c=>matches(title,c)))
 assert.ok(matches('BTC与ETH',coins[1]))
})
test('source name, invalid links and duplicates',()=>{
 const item=(title,url='https://news.google.com/a')=>'<item><title>'+title+' - BTC</title><source>BTC</source><link>'+url+'</link><pubDate>'+new Date().toUTCString()+'</pubDate></item>'
 assert.equal(parse(item('BTC')+item('BTC')+item('汽车')+item('比特币','javascript:void(0)'),coins[0]).length,1)
})
test('each stored headline matches its own category',()=>{
 const n=JSON.parse(fs.readFileSync('public/news.json'))
 for(const c of coins)for(const x of n[c[0]].items)assert.ok(matches(x.title,c))
})
