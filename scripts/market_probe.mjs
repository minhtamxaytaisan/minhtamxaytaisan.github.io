const UA={'user-agent':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131 Safari/537.36',accept:'application/json, text/plain, */*'};
const V='https://api-finfo.vndirect.com.vn/v4/';
async function g(u,o={},n=1500){try{const r=await fetch(u,{headers:{...UA,...(o.h||{})},method:o.m||'GET',body:o.b,signal:AbortSignal.timeout(30000)});const t=await r.text();let x='';try{const j=JSON.parse(t);if(j.data&&Array.isArray(j.data))x=' n='+j.data.length+' total='+j.totalElements}catch{}console.log('\n=== '+r.status+' '+u+' len '+t.length+x);console.log(t.slice(0,n));return t}catch(e){console.log('\n=== ERR '+u+' '+e.message)}}
for(const c of ['81007','81013']){await g(V+`ratios?q=code:VNINDEX~itemCode:${c}&sort=reportDate:asc&size=3&fields=reportDate,value`,{},400);}
await g(V+`ratios?q=code:VNINDEX~itemCode:81007&sort=reportDate:desc&size=10000&fields=reportDate,value`,{},300);
const VC={h:{origin:'https://trading.vietcap.com.vn',referer:'https://trading.vietcap.com.vn/'}};
await g('https://trading.vietcap.com.vn/api/iq-insight-service/v1/market-watch/index-valuation?comGroupCode=VNINDEX&indexCode=VNINDEX&timeFrame=ALL&type=PE',VC,800);
const FM={h:{'content-type':'application/json',origin:'https://fmarket.vn',referer:'https://fmarket.vn/'}};
const t=await g('https://api.fmarket.vn/res/products/filter',{...FM,m:'POST',b:JSON.stringify({types:['NEW_FUND','TRADING_FUND'],issuerIds:[],sortOrder:'DESC',sortField:'navTo6Months',page:1,pageSize:100,isIpo:false,fundAssetTypes:[],bondRemainPeriods:[],searchField:'',isBuyByReward:false,thirdAppIds:[]})},3000);
let id=null;try{const j=JSON.parse(t);const rows=j.data.rows;console.log('=== funds',rows.length,JSON.stringify(rows.map(r=>[r.id,r.shortName,r.dataFundAssetType?.name,r.nav])));id=rows[0].id}catch(e){console.log('parse',e.message)}
if(id){await g('https://api.fmarket.vn/res/products/'+id,FM,6000);
await g('https://api.fmarket.vn/res/product/get-nav-history',{...FM,m:'POST',b:JSON.stringify({isAllData:1,productId:id,fromDate:null,toDate:'20261230'})},600);}
