const H={'user-agent':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131 Safari/537.36',accept:'application/json','content-type':'application/json',origin:'https://fmarket.vn',referer:'https://fmarket.vn/'};
for(const id of [23,8,122]){const j=await (await fetch('https://api.fmarket.vn/res/products/'+id,{headers:H})).json();const d=j.data;
console.log('\n=== '+id+' '+d.shortName+' keys',Object.keys(d).join(','));
for(const k of Object.keys(d)) if(/hold|asset|industr|report|document/i.test(k)) console.log('--- '+k,JSON.stringify(d[k]).slice(0,2500));
console.log('--- pf',JSON.stringify(d.productFund));}
