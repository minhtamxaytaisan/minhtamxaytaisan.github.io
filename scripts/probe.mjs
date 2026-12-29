const UA={'user-agent':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36','origin':'https://minhtamxaytaisan.github.io'};
const now=Math.floor(Date.now()/1000),a=now-3*86400;
const V='https://api-finfo.vndirect.com.vn/v4/',DN='https://services.entrade.com.vn/chart-api/v2/ohlcs/';
const L=[
['dnse idx',DN+`index?from=${a}&to=${now}&symbol=VNINDEX&resolution=1`],
['dnse vn30',DN+`index?from=${a}&to=${now}&symbol=VN30&resolution=1D`],
['dnse stock',DN+`stock?from=${a}&to=${now}&symbol=FPT&resolution=1`],
['vnd foreign',V+'foreigns?q=code:VNINDEX&sort=tradingDate:desc&size=2'],
['vnd dchart',`https://dchart-api.vndirect.com.vn/dchart/history?symbol=VNINDEX&resolution=1&from=${a}&to=${now}`],
['vci list','https://trading.vietcap.com.vn/api/price/symbols/getList',{symbols:['FPT','VIC']}],
['vci group','https://trading.vietcap.com.vn/api/price/symbols/getByGroup?group=HOSE'],
['vci idx','https://trading.vietcap.com.vn/api/price/marketIndex/getList',{symbols:['VNINDEX','VN30']}],
...['DGS10','DFEDTARU','RRPONTSYD','WALCL','WTREGEN','DTWEXBGS','BAMLH0A0HYM2','M2SL'].map(s=>['fred '+s,`https://fred.stlouisfed.org/graph/fredgraph.csv?id=${s}&cosd=2026-11-15`]),
['ust','https://home.treasury.gov/resource-center/data-chart-center/interest-rates/daily-treasury-rates.csv/2026/all?type=daily_treasury_yield_curve&field_tdr_date_value=2026&page&_format=csv'],
['nyfed','https://markets.newyorkfed.org/api/rates/all/latest.json'],
['nyfed rrp','https://markets.newyorkfed.org/api/rp/reverserepo/propositions/search.json?startDate=2026-12-20'],
...['^GSPC','^N225','^KS11','000001.SS','^HSI','^TWII','VNM','EEM','DX-Y.NYB','GC=F','BTC-USD','^VIX'].map(s=>['yh '+s,`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(s)}?range=5d&interval=1d`]),
['mof jp week','https://www.mof.go.jp/policy/international_policy/reference/itn_transactions_in_securities/week.csv'],
['mof jgb','https://www.mof.go.jp/english/policy/jgbs/reference/interest_rate/jgbcme.csv'],
['naver trend','https://m.stock.naver.com/api/index/KOSPI/trend'],
['naver day','https://finance.naver.com/sise/investorDealTrendDay.naver?bizdate=20261229&sosok='],
...['KR10YT=RR','JP10YT=RR','US10YT=RR','CN10YT=RR','VN10YT=RR'].map(s=>['naver bond '+s,`https://m.stock.naver.com/front-api/marketIndex/prices?category=bond&reutersCode=${s}&page=1&pageSize=3`]),
['twse','https://www.twse.com.tw/rwd/en/fund/BFI82U?response=json&dayDate=20261229&type=day'],
['em south','https://datacenter-web.eastmoney.com/api/data/v1/get?reportName=RPT_MUTUAL_DEAL_HISTORY&columns=ALL&source=WEB&client=WEB&filter='+encodeURIComponent('(MUTUAL_TYPE="006")')+'&sortColumns=TRADE_DATE&sortTypes=-1&pageSize=2&pageNumber=1'],
['em north','https://datacenter-web.eastmoney.com/api/data/v1/get?reportName=RPT_MUTUAL_DEAL_HISTORY&columns=ALL&source=WEB&client=WEB&filter='+encodeURIComponent('(MUTUAL_TYPE="005")')+'&sortColumns=TRADE_DATE&sortTypes=-1&pageSize=2&pageNumber=1'],
['em yield','https://datacenter-web.eastmoney.com/api/data/v1/get?reportName=RPTA_WEB_TREASURYYIELD&columns=ALL&source=WEB&client=WEB&sortColumns=SOLAR_DATE&sortTypes=-1&pageSize=2&pageNumber=1'],
['bis','https://stats.bis.org/api/v1/data/WS_CBPOL/D.US+CN+JP+KR+XM+GB+IN+VN+TH+ID?startPeriod=2026-12-15&format=csv'],
['ici','https://www.ici.org/research/stats/combined_flows'],
['tic','https://ticdata.treasury.gov/resource-center/data-chart-center/tic/Documents/slt_table1.txt'],
['set','https://www.set.or.th/api/set/market/SET/investor-type?lang=en'],
['nsdl','https://www.fpi.nsdl.co.in/web/Reports/Latest.aspx'],
['hnx yc','https://hnx.vn/vi-vn/trai-phieu/duong-cong-loi-suat.html'],
['wgb','https://www.worldgovernmentbonds.com/bond-historical-data/vietnam/10-years/'],
['vbma','https://vbma.org.vn/vi/market-data/government-bond'],
['abo','https://asianbondsonline.adb.org/economy/?economy=VN'],
['sbv','https://www.sbv.gov.vn/vi/l%C3%A3i-su%E1%BA%A5t1'],
];
const run=async([n,u,b])=>{try{const r=await fetch(u,{method:b?'POST':'GET',headers:{...UA,...(b?{'content-type':'application/json'}:{})},body:b?JSON.stringify(b):undefined,signal:AbortSignal.timeout(25000)});const t=await r.text();const s=t.replace(/\s+/g,' ');return `### ${n} | ${r.status} | CORS=${r.headers.get('access-control-allow-origin')} | len ${t.length}\n${/<html/i.test(s.slice(0,600))?'[html] '+(s.match(/<title>.*?<\/title>/i)||[''])[0].slice(0,120):s.slice(0,420)} ...... ${s.slice(-260)}`}catch(e){return `### ${n} | ERR ${e.message} ${e.cause?.code||''}`}};
for(let i=0;i<L.length;i+=8)for(const x of await Promise.all(L.slice(i,i+8).map(run)))console.log(x);
