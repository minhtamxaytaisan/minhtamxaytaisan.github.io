const H={'user-agent':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131 Safari/537.36',accept:'application/json','content-type':'application/json',origin:'https://fmarket.vn',referer:'https://fmarket.vn/'};
const list=await (await fetch('https://api.fmarket.vn/res/products/filter',{method:'POST',headers:H,body:JSON.stringify({types:['NEW_FUND','TRADING_FUND'],issuerIds:[],sortOrder:'DESC',sortField:'navTo6Months',page:1,pageSize:200,isIpo:false,fundAssetTypes:[],bondRemainPeriods:[],searchField:'',isBuyByReward:false,thirdAppIds:[]})})).json();
const types={};
for(const r of list.data.rows){const d=(await (await fetch('https://api.fmarket.vn/res/products/'+r.id,{headers:H})).json()).data;
 const docs=(d.productDocuments||[]).map(x=>[x.documentType?.code,x.fileName,x.applyAt,x.url]);for(const x of docs)types[x[0]]=(types[x[0]]||0)+1;
 console.log('=== '+d.shortName+' | '+d.owner?.shortName+' | '+(d.websiteURL||d.website||'')+' | docs '+docs.length);for(const x of docs.filter(x=>!/PROSPECTUS|CHARTER/.test(x[0]||'')))console.log('   '+x.slice(0,3).join(' | ')+' | '+x[3].slice(0,140));}
console.log('=== types',JSON.stringify(types));
// thử trang báo cáo của vài công ty quỹ
for(const u of ['https://wm.vinacapital.com/vi/bao-cao-quy/','https://www.dragoncapital.com.vn/vi/bao-cao-dinh-ky/','https://www.ssi.com.vn/ssiam/bao-cao-quy','https://www.vcbf.com/quan-he-nha-dau-tu/','https://api.fmarket.vn/res/products/23/documents']){try{const r=await fetch(u,{headers:{'user-agent':H['user-agent']},signal:AbortSignal.timeout(25000)});const t=await r.text();console.log('=== WEB '+r.status+' '+u+' len '+t.length+' pdf '+(t.match(/https?:[^"' ]+\.pdf/gi)||[]).slice(0,8).join(' '));}catch(e){console.log('=== WEB ERR '+u+' '+e.message)}}
