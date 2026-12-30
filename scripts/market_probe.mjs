const UA={'user-agent':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131 Safari/537.36',accept:'application/json, text/plain, */*'};
const V='https://api-finfo.vndirect.com.vn/v4/';
const G=[
 V+'ratios/latest?where=code:VNINDEX&size=100&fields=itemCode,itemName,value,reportDate',
 V+'ratios?q=code:VNINDEX~itemCode:51006&sort=reportDate:asc&size=3',
 V+'ratios?q=code:VNINDEX~itemCode:51006&sort=reportDate:desc&size=3',
 V+'ratios?q=code:VNINDEX~itemCode:51012&sort=reportDate:asc&size=3',
 V+'ratios?q=code:VNINDEX&sort=reportDate:desc&size=20&fields=itemCode,itemName,value,reportDate',
 V+'stock_prices?q=code:VNINDEX&sort=date:asc&size=2',
 'https://services.entrade.com.vn/chart-api/v2/ohlcs/index?from=946684800&to=1000000000&symbol=VNINDEX&resolution=1D',
 'https://trading.vietcap.com.vn/api/iq-insight-service/v1/market-watch/index-valuation?indexCode=VNINDEX&timeFrame=ALL',
 'https://api.simplize.vn/api/historical/index/valuation/VNINDEX?type=all',
];
for(const u of G){try{const r=await fetch(u,{headers:UA,signal:AbortSignal.timeout(30000)});const t=await r.text();let x='';try{const j=JSON.parse(t);if(j.data&&Array.isArray(j.data))x=' n='+j.data.length+' total='+j.totalElements}catch{}console.log('\n=== '+r.status+' '+u+' len '+t.length+x);console.log(t.slice(0,2500));}catch(e){console.log('\n=== ERR '+u+' '+e.message);}}
