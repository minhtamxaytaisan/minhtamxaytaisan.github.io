import fs from 'node:fs';
const UA={'user-agent':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131 Safari/537.36'};
fs.mkdirSync('pdf',{recursive:true});
const L=JSON.parse(fs.readFileSync('scripts/pdf_list.json','utf8'));
for(const [name,u] of L){try{const r=await fetch(u,{headers:UA,signal:AbortSignal.timeout(40000)});const b=Buffer.from(await r.arrayBuffer());console.log(r.status,name,b.length,(r.headers.get('content-type')||''));if(r.ok&&b.slice(0,4).toString()==='%PDF')fs.writeFileSync('pdf/'+name,b);}catch(e){console.log('ERR',name,e.message)}}
