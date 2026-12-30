import {execSync} from 'node:child_process';import fs from 'node:fs';
const UA={'user-agent':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131 Safari/537.36'};
const P=['https://www.eastspring.com/docs/librariesprovider21/financial-reports-documents/enf_fms_form_working_thang_112026.pdf'];
// BMFF: tìm link pdf thật của báo cáo tháng trong trang (livewire)
const t=await (await fetch('https://mbcapital.com.vn/quan-ly-quy/BMFF',{headers:UA})).text();
const k=t.indexOf('BMFF_BAOCAOTHANG_T11.2026');console.log('=== BMFF ctx',t.slice(k-1500,k+400).replace(/\s+/g,' '));
const all=[...new Set(t.match(/https?:\/\/mbcapital\.com\.vn\/storage\/[^"'\s]+\.pdf/g)||[])];console.log('=== BMFF pdfs',all.join('\n'));
for(const u of P){const b=Buffer.from(await (await fetch(u,{headers:UA})).arrayBuffer());fs.writeFileSync('/tmp/a.pdf',b);console.log('=== PDF',u,b.length);
try{console.log(execSync('pdftotext -layout /tmp/a.pdf - | head -c 9000').toString())}catch(e){console.log('pdftotext lỗi',e.message)}}
