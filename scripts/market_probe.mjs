const UA={'user-agent':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131 Safari/537.36',accept:'application/json, text/plain, */*',origin:'https://trading.vietcap.com.vn',referer:'https://trading.vietcap.com.vn/'};
const V='https://api-finfo.vndirect.com.vn/v4/';
const r0=await (await fetch(V+'ratios?q=code:VNINDEX~reportDate:2026-12-29&size=200&fields=itemCode,itemName,value',{headers:UA})).json();
console.log('=== items',JSON.stringify(r0.data.map(x=>[x.itemCode,x.itemName,x.value])).slice(0,6000));
const G=[];
for(const t of ['PE','PB','pe','P/E']) G.push(`https://trading.vietcap.com.vn/api/iq-insight-service/v1/market-watch/index-valuation?indexCode=VNINDEX&timeFrame=ALL&type=${t}`);
G.push('https://trading.vietcap.com.vn/api/iq-insight-service/v1/market-watch/index-valuation?indexCode=VNINDEX&timeFrame=ONE_YEAR&type=PE');
for(const u of G){try{const r=await fetch(u,{headers:UA,signal:AbortSignal.timeout(30000)});const t=await r.text();console.log('\n=== '+r.status+' '+u+' len '+t.length);console.log(t.slice(0,1500));}catch(e){console.log('\n=== ERR '+u+' '+e.message);}}
