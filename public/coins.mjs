export const coins=[
 ['BTC','比特币','Bitcoin','₿','#f59320'],
 ['ETH','以太坊','Ethereum','Ξ','#6375eb'],
 ['SOL','索拉纳','Solana','≋','#8448cb'],
 ['XRP','瑞波币','XRP','X','#394860'],
 ['DOGE','狗狗币','Dogecoin','Ð','#b88719'],
 ['ADA','艾达币','Cardano','₳','#038ab8']
]
export function matches(title,[symbol,cn,en]){
 const key=symbol==='SOL'||symbol==='ADA'?symbol+'(?=币|\\s*[/\\-]?(?:USDT|USD)|.{0,25}(?:代币|加密|区块链|钱包|链上|币价|美元|交易所|现货|比特币|以太坊|BTC|ETH|持仓|合约|爆仓))':symbol
 return title.includes(cn)||new RegExp('(?<![a-z0-9])(?:'+key+'|'+en+')(?![a-z0-9])','i').test(title)
}
