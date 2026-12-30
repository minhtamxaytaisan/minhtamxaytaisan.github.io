const UA={'user-agent':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131 Safari/537.36',accept:'text/html,application/json,*/*'};
const r=await fetch('https://smoney.com.vn/quy-dau-tu/DCDS',{headers:UA});const t=await r.text();
console.log('=== status',r.status,t.length);
const nd=t.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);console.log('=== nextdata',nd?nd[1].length:0, nd?nd[1].slice(0,3000):'');
console.log('=== scripts',(t.match(/<script[^>]+src="[^"]+"/g)||[]).slice(0,40).join('\n'));
console.log('=== api',[...new Set(t.match(/https?:\/\/[a-z0-9.\-]*\/(api|v1|v2)[^"'\s<>]*/gi)||[])].slice(0,40).join('\n'));
const i=t.indexOf('Lịch sử cơ cấu');console.log('=== around',t.slice(i,i+4000).replace(/\s+/g,' '));
for(const m of t.matchAll(/self\.__next_f\.push\(\[1,"([\s\S]{0,300})/g)){}
console.log('=== nextf count',(t.match(/__next_f\.push/g)||[]).length);
const k=t.indexOf('SLCP');console.log('=== slcp',t.slice(Math.max(0,k-1500),k+3000).replace(/\s+/g,' '));
