const UA={'user-agent':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131 Safari/537.36',accept:'application/json, text/plain, */*'};
const now=Math.floor(Date.now()/1000), d3=now-3*86400;
const G=[
 `https://services.entrade.com.vn/chart-api/v2/ohlcs/index?from=${d3}&to=${now}&symbol=VNINDEX&resolution=1`,
 `https://services.entrade.com.vn/chart-api/v2/ohlcs/index?from=${d3}&to=${now}&symbol=VNINDEX&resolution=5`,
 `https://services.entrade.com.vn/chart-api/v2/ohlcs/index?from=${d3}&to=${now}&symbol=VNINDEX&resolution=1D`,
 `https://services.entrade.com.vn/chart-api/v2/ohlcs/stock?from=${d3}&to=${now}&symbol=FPT&resolution=1`,
 `https://dchart-api.vndirect.com.vn/dchart/history?resolution=1&symbol=VNINDEX&from=${d3}&to=${now}`,
 'https://api-finfo.vndirect.com.vn/v4/ratios/latest?filter=itemCode:51003,51016&where=code:FPT&order=reportDate&fields=itemCode,value,reportDate',
 'https://api-finfo.vndirect.com.vn/v4/ratios/latest?where=code:FPT&size=60',
 'https://api-finfo.vndirect.com.vn/v4/proprietary_trading?q=code:FPT&sort=date:desc&size=2',
 'https://api-finfo.vndirect.com.vn/v4/proprietary_trading?q=floor:HOSE~date:2026-12-29&size=3',
 'https://api-finfo.vndirect.com.vn/v4/proprietary_trading?q=date:2026-12-26&size=3&sort=netVal:desc',
 'https://api-finfo.vndirect.com.vn/v4/foreigns?q=floor:HOSE~tradingDate:2026-12-29&size=3&sort=netVal:desc',
 'https://api-finfo.vndirect.com.vn/v4/stock_prices?q=code:VNINDEX&size=2&sort=date:desc',
 'https://cafef.vn/du-lieu/Ajax/PageNew/DataHistory/GDTuDoanh.ashx?Symbol=VNINDEX&StartDate=&EndDate=&PageIndex=1&PageSize=3',
 'https://cafef.vn/du-lieu/Ajax/PageNew/DataHistory/GDTuDoanh.ashx?Symbol=FPT&StartDate=12/20/2026&EndDate=12/29/2026&PageIndex=1&PageSize=3',
 'https://trading.vietcap.com.vn/api/price/symbols/getByGroup?group=HOSE',
 'https://cafef.vn/du-lieu/Ajax/PageNew/RealtimeChartHeader.ashx?type=1',
];
for(const u of G){try{const r=await fetch(u,{headers:UA,signal:AbortSignal.timeout(20000)});const t=await r.text();console.log('\n=== '+r.status+' '+u+' len '+t.length);console.log(t.slice(0,900));}catch(e){console.log('\n=== ERR '+u+' '+e.message);}}
async function post(u,b){try{const r=await fetch(u,{method:'POST',headers:{...UA,'content-type':'application/json',origin:'https://trading.vietcap.com.vn',referer:'https://trading.vietcap.com.vn/'},body:JSON.stringify(b)});const t=await r.text();console.log('\n=== POST '+r.status+' '+u+' '+JSON.stringify(b)+' len '+t.length);console.log(t.slice(0,900));}catch(e){console.log('ERR',u,e.message)}}
await post('https://trading.vietcap.com.vn/api/chart/OHLCChart/gap-chart',{timeFrame:'ONE_MINUTE',symbols:['VNINDEX'],to:now,countBack:300});
await post('https://trading.vietcap.com.vn/api/price/symbols/getList',{symbols:['FPT','VCB']});
await post('https://trading.vietcap.com.vn/api/market-watch/v2/IndexImpact/getIndexImpact',{group:'HOSE',timeFrame:'ONE_DAY'});
