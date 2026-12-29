const UA={'user-agent':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131 Safari/537.36',accept:'application/json, text/plain, */*'};
const V='https://api-finfo.vndirect.com.vn/v4/';
const G=[
 'proprietary_trading?q=code:VNINDEX&sort=date:desc&size=3',
 'proprietary_trading?q=code:STOCK_HOSE&sort=date:desc&size=3',
 'proprietary_trading?q=type:INDEX~date:2026-12-29&size=10',
 'proprietary_trading?q=type:SECURITIES~date:2026-12-29&size=10',
 'proprietary_trading?q=floor:HOSE~type:STOCK~date:2026-12-29&size=1000&sort=netVal:desc',
 'foreigns?q=code:VNINDEX&sort=tradingDate:desc&size=2000',
 'foreigns?q=floor:HOSE~type:STOCK~tradingDate:2026-12-29&size=1000',
 'stocks?q=floor:HOSE~type:STOCK~status:listed&size=1000&fields=code',
 'ratios/latest?filter=itemCode:51003&where=floor:HOSE&order=reportDate&fields=code,value,reportDate&size=1000',
 'ratios/latest?filter=itemCode:51003&where=code:FPT,VCB,HPG&order=reportDate&fields=code,value,reportDate',
 'ratios/latest?filter=itemCode:51003&where=code:FPT~VCB&order=reportDate&fields=code,value,reportDate',
 'ratios?q=itemCode:51003~reportDate:2026-12-29&size=3',
 'ratios?q=code:FPT~itemCode:51003&sort=reportDate:desc&size=3',
 'stock_prices?q=code:FPT&sort=date:desc&size=2',
 'stock_prices?q=floor:HOSE~date:2026-12-29&size=3',
];
for(const p of G){const u=V+p;try{const r=await fetch(u,{headers:UA,signal:AbortSignal.timeout(30000)});const t=await r.text();let extra='';try{const j=JSON.parse(t);if(j.data){extra=' n='+j.data.length+' total='+j.totalElements+' last='+JSON.stringify(j.data.at(-1)).slice(0,250);}}catch{}console.log('\n=== '+r.status+' '+p+' len '+t.length+extra);console.log(t.slice(0,600));}catch(e){console.log('\n=== ERR '+p+' '+e.message);}}
