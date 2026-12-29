// Thăm dò API SSI v3: chỉ in tên trường và vài giá trị mẫu, không in khoá.
const SSI='https://api.ssi.com.vn/api/v3';
const tok=await (await fetch(SSI+'/auth/token',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({apiKey:process.env.SSI_API_KEY,apiSecret:process.env.SSI_API_SECRET})})).json();
const H={accept:'application/json','content-type':'application/json',authorization:'Bearer '+tok.accessToken};
async function g(path,q){const u=`${SSI}${path}?${new URLSearchParams(q)}`;const r=await fetch(u,{headers:H});const t=await r.text();
  console.log('\n=== '+path+' '+JSON.stringify(q)+' HTTP '+r.status+' limit '+r.headers.get('x-ratelimit-limit')+' rem '+r.headers.get('x-ratelimit-remaining')+' reset '+r.headers.get('x-ratelimit-reset'));
  console.log(t.slice(0,1500));return t;}
await g('/data/securitiesByBoard',{board:'HOSE'});
await g('/data/masterData',{board:'HOSE'});
await g('/data/masterData',{symbol:'FPT'});
await g('/data/indexList',{board:'HOSE'});
await g('/data/indexSummary',{index:'VNINDEX'});
await g('/data/indexSummary',{index:'VNINDEX',tradingDate:'2026/12/29'});
await g('/data/indexSummary',{index:'VNINDEX',tradingDate:'2021/12/29'});
await g('/data/indexSummary',{board:'HOSE',tradingDate:'2026/12/29'});
await g('/data/securitiesSummary',{symbol:'FPT',from:'2026/12/22',to:'2026/12/29',pageIndex:1,pageSize:10});
await g('/data/securitiesSummary',{board:'HOSE',from:'2026/12/29',to:'2026/12/29',pageIndex:1,pageSize:5});
await g('/data/ohlc',{symbol:'VNINDEX',from:'2026/12/29 09:00:00',to:'2026/12/29 15:00:00',timeFrame:'1m',pageIndex:1,pageSize:5});
await g('/data/ohlc',{symbol:'VNINDEX',from:'2026/12/01',to:'2026/12/29',timeFrame:'1d',pageIndex:1,pageSize:5});
await g('/data/ohlc',{symbol:'FPT',from:'2026/12/29 09:00:00',to:'2026/12/29 15:00:00',timeFrame:'1m',pageIndex:1,pageSize:3});
await g('/data/marketFile',{});
