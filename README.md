# ◈ 币种聚焦 · Coin Focus

**[打开实时看板](https://jk1186439-dotcom.github.io/coin-focus/)**

[比特币](https://jk1186439-dotcom.github.io/coin-focus/#BTC) · [以太坊](https://jk1186439-dotcom.github.io/coin-focus/#ETH) · [索拉纳](https://jk1186439-dotcom.github.io/coin-focus/#SOL) · [瑞波币](https://jk1186439-dotcom.github.io/coin-focus/#XRP) · [狗狗币](https://jk1186439-dotcom.github.io/coin-focus/#DOGE) · [艾达币](https://jk1186439-dotcom.github.io/coin-focus/#ADA)

选一个币种查看 OKX 现货价格、24 小时涨跌、高低点、小时走势与相关报道。搜索框只筛选当前分类。无需注册，无交易、钱包连接或 API 密钥。

- 网页处于前台时每 5 秒请求行情，每分钟更新图表和新闻缓存。OKX 请求失败时尝试 Coinbase 美元报价。走势图与报价各自标注来源和单位，行情访问受所在网络与地区限制。
- GitHub Actions 计划每 15 分钟采集 Google 新闻中文 RSS，实际执行可能延迟。每类最多显示近 7 天的 30 条标题，点击前往原文。失败时保留旧数据并显示时间。
- 仅匹配标题中明确出现的币名或代码。多币种报道可以同时归入相关分类。缩写匹配可能误判或遗漏。内容归原发布者所有，仅供信息参考。
- 本地开发使用 Node.js 22+。运行 `node --test test.mjs` 测试，运行 `node refresh.mjs` 更新资讯，通过静态 HTTP 服务器打开 public 目录。分类表在 public/coins.mjs。

