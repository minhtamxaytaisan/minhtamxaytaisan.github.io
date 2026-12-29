// Thăm dò nguồn số liệu công khai (không cần khoá). Chỉ in trạng thái và 1200 ký tự đầu.
const UA={'user-agent':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131 Safari/537.36',accept:'application/json, text/plain, */*',origin:'https://iboard.ssi.com.vn',referer:'https://iboard.ssi.com.vn/'};
const now=Math.floor(Date.now()/1000), d3=now-3*86400;
const U=[
 'https://iboard-query.ssi.com.vn/stock/exchange/hose?boardId=MAIN',
 'https://iboard-query.ssi.com.vn/v2/stock/exchange/hose?boardId=MAIN',
 'https://iboard-query.ssi.com.vn/exchange-index/VNINDEX?hasHistory=true',
 'https://iboard-query.ssi.com.vn/exchange-index/multiple?indexIds=VNINDEX',
 `https://iboard-api.ssi.com.vn/statistics/charts/history?resolution=1&symbol=VNINDEX&from=${d3}&to=${now}`,
 'https://iboard-api.ssi.com.vn/statistics/company/stock-price?symbol=FPT&page=1&pageSize=3&fromDate=22/12/2026&toDate=29/12/2026',
 'https://iboard-query.ssi.com.vn/stock/FPT',
 'https://iboard-query.ssi.com.vn/v2/stock/FPT',
 'https://iboard-api.ssi.com.vn/statistics/market/top-impact?exchange=hose&period=1d',
 'https://iboard-query.ssi.com.vn/analysis/top-stock?exchange=hose&type=foreign',
 'https://iboard-api.ssi.com.vn/statistics/company/foreign-trading?symbol=FPT&page=1&pageSize=3',
 'https://iboard-api.ssi.com.vn/statistics/company/proprietary-trading?symbol=FPT&page=1&pageSize=3',
 'https://cafef.vn/du-lieu/Ajax/PageNew/DataHistory/GDTuDoanh.ashx?Symbol=&StartDate=12/29/2026&EndDate=12/29/2026&PageIndex=1&PageSize=5',
 'https://cafef.vn/du-lieu/Ajax/PageNew/DataHistory/GDTuDoanh.ashx?Symbol=FPT&StartDate=&EndDate=&PageIndex=1&PageSize=3',
 'https://cafef.vn/du-lieu/Ajax/PageNew/DataHistory/GDKhoiNgoai.ashx?Symbol=VNINDEX&StartDate=&EndDate=&PageIndex=1&PageSize=3',
 'https://api-finfo.vndirect.com.vn/v4/stocks?q=code:FPT&size=1',
 'https://api-finfo.vndirect.com.vn/v4/foreigns?q=code:FPT&size=2&sort=tradingDate',
 'https://api-finfo.vndirect.com.vn/v4/proprietary_trading?q=code:FPT&size=2',
 'https://services.entrade.com.vn/chart-api/v2/ohlcs/index?from='+d3+'&to='+now+'&symbol=VNINDEX&resolution=1',
 'https://trading.vietcap.com.vn/api/market-watch/v2/IndexImpact/getIndexImpact?index=VNINDEX',
];
for(const u of U){try{const r=await fetch(u,{headers:UA,signal:AbortSignal.timeout(20000)});const t=await r.text();console.log('\n=== '+r.status+' '+u+' len '+t.length);console.log(t.slice(0,1200));}catch(e){console.log('\n=== ERR '+u+' '+e.message);}}
