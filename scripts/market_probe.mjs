const UA={'user-agent':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131 Safari/537.36',accept:'application/json,*/*'};
const U=['https://vinacapital.com/wp-content/uploads/2026/06/20260615-VINACAPITAL-VESAF_Monthly-Factsheet_May-2026-VN.pdf',
'https://vinacapital.com/wp-json/wp/v2/media?search=fms&per_page=100&_fields=source_url,date',
'https://wm.vinacapital.com/wp-json/wp/v2/media?search=fms&per_page=100&_fields=source_url,date',
'https://wm.vinacapital.com/wp-content/uploads/2026/06/20260615-VINACAPITAL-VESAF_Monthly-Factsheet_May-2026-VN.pdf',
'https://www.dragoncapital.com.vn/wp-json/wp/v2/media?search=DCDS&per_page=100&_fields=source_url,date',
'https://www.dragoncapital.com.vn/wp-json/','https://cdn.dragoncapital.com/media/2026/07/13083221/VEF_MR_202606.pdf',
'https://www.vcbf.com/quan-he-nha-dau-tu/bao-cao-cua-cac-quy-mo/bao-cao-hoat-dong/?p=2',
'https://www.uobam.com.vn/uobam/funds-and-services/funds/uveef/index.page','https://fundmanagement-miraeasset.com.vn/thong-tin-ve-quy/magef'];
for(const u of U){try{const r=await fetch(u,{headers:UA,signal:AbortSignal.timeout(30000)});const t=await r.text();console.log('\n=== '+r.status+' '+u+' len '+t.length+' '+(r.headers.get('content-type')||''));
 if(/json/.test(r.headers.get('content-type')||''))console.log(t.slice(0,3000));else{const ls=[...new Set([...t.matchAll(/href="([^"]+\.pdf[^"]*)"/gi)].map(m=>m[1]))];for(const x of ls.slice(0,40))console.log('   '+x.slice(0,200));}}catch(e){console.log('\n=== ERR '+u+' '+e.message)}}
