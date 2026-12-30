import fs from 'node:fs';
const UA={'user-agent':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131 Safari/537.36','accept-language':'vi-VN,vi;q=0.9'};
fs.mkdirSync('pdf',{recursive:true});
async function page(u){try{const r=await fetch(u,{headers:UA,signal:AbortSignal.timeout(30000)});const t=await r.text();const ls=[...new Set([...t.matchAll(/href="([^"]+)"/gi)].map(m=>m[1]))];
 const f=ls.filter(x=>/fms|form|bao-cao|baocao|report|\.pdf/i.test(x));console.log('\n=== '+r.status+' '+r.url+' len '+t.length+' n '+f.length);for(const x of f.slice(0,60))console.log('   '+x.slice(0,220));return ls}catch(e){console.log('=== ERR '+u+' '+e.message);return[]}}
const home=await page('https://ssiam.com.vn/');
for(const x of home.filter(x=>/quy|fund|bao-cao|cong-bo|thong-tin/i.test(x)&&!/\.pdf/i.test(x)).slice(0,12)) await page(new URL(x,'https://ssiam.com.vn/').href);
const dh=await page('https://www.dragoncapital.com.vn/vi/');
for(const x of dh.filter(x=>/quy|fund|bao-cao|cong-bo|nha-dau-tu|dcds/i.test(x)&&!/\.pdf/i.test(x)).slice(0,12)) await page(new URL(x,'https://www.dragoncapital.com.vn/').href);
// thử tải mẫu SSIAM
for(const [n,u] of [['vlgf_112025.pdf','https://ssiam.com.vn/upload/files/QuanLyQuy/VLGF_FMS%20FORM_KY%20SO_Thang_112025%20-%20signed.pdf']]){const r=await fetch(u,{headers:UA});const b=Buffer.from(await r.arrayBuffer());console.log('DL',r.status,n,b.length);if(b.slice(0,4).toString()==='%PDF')fs.writeFileSync('pdf/'+n,b)}
