const UA={'user-agent':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36'};
const get=async(u,b,h={})=>{const r=await fetch(u,{method:b?'POST':'GET',headers:{...UA,...h,...(b&&typeof b!=='string'?{'content-type':'application/json'}:{})},body:b?(typeof b==='string'?b:JSON.stringify(b)):undefined,signal:AbortSignal.timeout(30000)});return {s:r.status,b:Buffer.from(await r.arrayBuffer()),h:r.headers}};
const show=async(n,u,f,b,h)=>{try{const r=await get(u,b,h);const t=r.b.toString();console.log(`### ${n} | ${r.s} | len ${t.length} | cors ${r.h.get('access-control-allow-origin')}\n`+(f?f(t,r):t.replace(/\s+/g,' ').slice(0,700)))}catch(e){console.log(`### ${n} | ERR ${e.message}`)}};
const P=[];
P.push(show('kr d','https://m.stock.naver.com/api/index/KOSPI/trend?bizdate=20261228'));
P.push(show('kr d2','https://m.stock.naver.com/api/index/KOSPI/trend?bizdate=20261215'));
P.push(show('nw INX','https://api.stock.naver.com/index/.INX/price?page=2&pageSize=60',t=>{const a=JSON.parse(t);return a.length+JSON.stringify(a[0]).slice(-420)}));
P.push(show('nsdl a','https://www.fpi.nsdl.co.in/web/Reports/Archive.aspx',t=>(t.match(/<input[^>]+>/g)||[]).map(x=>x.slice(0,140)).join('\n').slice(0,1500)));
P.push(show('nsdl latest','https://www.fpi.nsdl.co.in/web/Reports/Latest.aspx',t=>t.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi,' ').replace(/<[^>]+>/g,'|').replace(/[\s|]*\|[\s|]*/g,'|').match(/Daily Trends in FPI Investments[\s\S]{0,1700}/)?.[0]));
P.push(show('hnx js','https://hnx.vn/vi-vn/trai-phieu/duong-cong-loi-suat.html',t=>{const i=t.indexOf('SearchAndNextPageYieldCurveData');return t.slice(i-1500,i+900)+'\n=====\n'+(t.match(/<table[\s\S]{0,2500}/)?.[0]||'').replace(/\s+/g,' ')}));
P.push(show('effr','https://markets.newyorkfed.org/api/rates/unsecured/effr/search.json?startDate=2022-01-01&endDate=2026-12-29',t=>{const a=JSON.parse(t).refRates;return a.length+JSON.stringify(a.at(-1))}));
P.push(show('tga','https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v1/accounting/dts/operating_cash_balance?filter=account_type:eq:Treasury%20General%20Account%20(TGA)%20Closing%20Balance&sort=-record_date&page%5Bsize%5D=3',t=>t.slice(0,700)));
P.push(show('fred4','https://fred.stlouisfed.org/graph/fredgraph.csv?id=WALCL&cosd=2026-12-01'));
P.push(show('fred api multi','https://fred.stlouisfed.org/graph/fredgraph.csv?id=WALCL,M2SL&cosd=2026-06-01',null,null,{accept:'text/csv',referer:'https://fred.stlouisfed.org/'}));
P.push(show('tic totals','https://ticdata.treasury.gov/resource-center/data-chart-center/tic/Documents/slt_table1.txt',t=>[...new Set(t.split('\n').map(x=>x.split('\t').slice(0,2).join('|')))].slice(-45).join(' ; ')));
P.push(show('vci icb','https://iq.vietcap.com.vn/api/iq-insight-service/v1/search-bar?language=1',t=>t.slice(0,1200)));
P.push(show('sectors','https://minhtamxaytaisan.github.io/data/sectors.json',t=>{const j=JSON.parse(t);return JSON.stringify(Object.keys(j))+JSON.stringify(j.sectors.map(s=>[s.n||s.name,Object.keys(s)]).slice(0,3))+JSON.stringify(j.sectors[0]).slice(0,900)+j.updated}));
P.push(show('raw cors','https://raw.githubusercontent.com/minhtamxaytaisan/minhtamxaytaisan.github.io/main/mk/hose.json?x=1',(t,r)=>JSON.stringify([...r.h].filter(x=>/cache|age|etag/.test(x[0])))));
P.push(show('em cn','https://datacenter-web.eastmoney.com/api/data/v1/get?reportName=RPT_MUTUAL_DEAL_HISTORY&columns=TRADE_DATE,MUTUAL_TYPE,NET_DEAL_AMT,DEAL_AMT&source=WEB&client=WEB&filter='+encodeURIComponent('(MUTUAL_TYPE="006")')+'&sortColumns=TRADE_DATE&sortTypes=-1&pageSize=3&pageNumber=1'));
await Promise.all(P);
// kiểm tra tổng khớp lệnh và khối ngoại từ bảng giá VCI
try{const g=JSON.parse((await get('https://trading.vietcap.com.vn/api/price/symbols/getByGroup?group=HOSE')).b);const s=g.map(x=>x.symbol);const r=await get('https://trading.vietcap.com.vn/api/price/symbols/getList',{symbols:s});const a=JSON.parse(r.b);
let v=0,vs=0,fb=0,fs=0,fbs=0,fss=0,ty={};for(const x of a){const m=x.matchPrice||{},t=x.listingInfo?.stockType||'?';ty[t]=(ty[t]||0)+1;v+=m.accumulatedValue||0;fb+=m.foreignBuyValue||0;fs+=m.foreignSellValue||0;if(t==='STOCK'){vs+=m.accumulatedValue||0;fbs+=m.foreignBuyValue||0;fss+=m.foreignSellValue||0}}
console.log('### tổng VCI',s.length,a.length,r.b.length,JSON.stringify(ty),'khớp all',v,'khớp STOCK',vs,'ngoại all',fb/1e9,fs/1e9,(fb-fs)/1e9,'ngoại STOCK',fbs/1e9,fss/1e9,(fbs-fss)/1e9)}catch(e){console.log('### VCI ERR',e.message)}
