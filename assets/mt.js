/* Phần dùng chung: menu 6 mục, chân trang, định dạng số Việt Nam, đọc số liệu, biểu đồ */
(function(){
const me=document.currentScript,BASE=me.dataset.base||'',ON=me.dataset.on||'';
const LOGO='<svg viewBox="0 0 120 120" aria-hidden="true"><rect width="120" height="120" rx="28" fill="#006A44"/><path d="M27 86V40l33 30 33-42" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="M93 28v58" stroke="#fff" stroke-width="12" stroke-linecap="round"/><circle cx="93" cy="28" r="7" fill="#7FE0B5"/></svg>';
const L=[['home','index.html','Trang chủ','Điểm nổi bật hôm nay'],['tt','thi-truong.html','Thị trường','Diễn biến phiên, bàn làm việc, bản tin'],['dt','dong-tien.html','Dòng tiền','Việt Nam, toàn cầu, lãi suất'],['bv','bai-viet.html','Bài viết','Theo chủ đề'],['nm','nguoi-moi.html','Người mới','Bắt đầu từ đâu'],['cc','cong-cu.html','Công cụ','Tra cứu, tính toán']];
const NG=[['ngan-hang.html','Ngân hàng','28 ngân hàng niêm yết','M3 10h18M5 10v8M19 10v8M9 10v8M15 10v8M3 20h18M12 3l9 5H3z'],['chung-khoan.html','Chứng khoán','43 công ty chứng khoán','M3 17l6-6 4 4 8-8M14 7h7v7'],['bds-dan-dung.html','BĐS dân dụng','12 chủ đầu tư nhà ở','M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6'],['bds-kcn.html','BĐS khu công nghiệp','13 doanh nghiệp, quỹ đất, giá thuê','M3 21V10l6 3V10l6 3V6l6 3v12zM3 21h18']];
const here=location.pathname.split('/').pop()||'index.html';
const EMB=self!==top;if(EMB)document.documentElement.classList.add('m-embed');
const nav=document.createElement('div');nav.className='m-nav'+(me.dataset.flow?' m-flow':'');nav.setAttribute('role','navigation');nav.setAttribute('aria-label','Menu chính');
nav.innerHTML=`<div class="m-wrap m-in"><a class="m-logo" href="${BASE}index.html">${LOGO}<span>Minh Tâm<small>Xây Tài Sản</small></span></a><div class="m-links" id="m-links">${L.map(x=>`<a href="${BASE+x[1]}"${x[0]===ON?' aria-current="page"':''}>${x[2]}<small>${x[3]}</small></a>`).join('')}<div class="m-ddg"><button type="button" class="m-ddb" aria-expanded="false" aria-controls="m-sub"${ON==='nganh'?' aria-current="page"':''}>Dữ liệu ngành<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button><div class="m-sub" id="m-sub"><div class="m-wrap">${NG.map(x=>`<a href="${BASE+x[0]}"${x[0]===here?' aria-current="page"':''}><span class="ic"><svg viewBox="0 0 24 24"><path d="${x[3]}"/></svg></span><span><b>${x[1]}</b><small>${x[2]}</small></span></a>`).join('')}</div></div></div></div><a class="m-cta" href="https://iboard.ssi.com.vn/open-account/?mgm=3300" target="_blank" rel="noopener">Mở tài khoản</a><button class="m-burger" type="button" aria-expanded="false" aria-controls="m-links"><i></i>Menu</button></div>`;
if(!EMB)document.body.prepend(nav);
const bg=nav.querySelector('.m-burger'),db=nav.querySelector('.m-ddb'),set=o=>{nav.classList.toggle('open',o);bg.setAttribute('aria-expanded',o)},sub=o=>{nav.classList.toggle('sub',o);db.setAttribute('aria-expanded',o)};
bg.onclick=e=>{e.stopPropagation();set(!nav.classList.contains('open'))};db.onclick=e=>{e.stopPropagation();sub(!nav.classList.contains('sub'))};
document.addEventListener('click',e=>{if(!nav.contains(e.target)){set(false);sub(false)}});document.addEventListener('keydown',e=>{if(e.key==='Escape'){set(false);sub(false)}});
const T=window.MT={BASE};
T.foot=(extra='')=>{if(EMB)return;const f=document.createElement('footer');f.className='m-foot';f.innerHTML=`<div class="m-wrap"><p>${L.map(x=>`<a href="${BASE+x[1]}">${x[2]}</a>`).join('')}${NG.map(x=>`<a href="${BASE+x[0]}">${x[1]}</a>`).join('')}<a href="${BASE}index.html#lien-he">Liên hệ</a></p>${extra?`<p>${extra}</p>`:''}<p>© ${new Date().getFullYear()} Minh Tâm - Xây Tài Sản · Trần Thị Minh Tâm, Trưởng phòng Tư vấn Chứng khoán SSI · ID SSI 3300 · Zalo 0935.934.289</p><p>Nội dung mang tính chia sẻ kiến thức, nhà đầu tư tự chịu trách nhiệm với quyết định của mình.</p></div>`;document.body.append(f)};
/* định dạng */
T.nf=(x,d=0)=>x==null||!isFinite(x)?'–':new Intl.NumberFormat('vi-VN',{minimumFractionDigits:d,maximumFractionDigits:d}).format(x);
T.sg=(x,d=0)=>x==null||!isFinite(x)?'–':(+x.toFixed(d)>0?'+':'')+T.nf(x,d).replace('-','−');
T.cl=x=>x==null||!x?'':x>0?'up':'dn';
T.dd=s=>s?s.slice(0,10).split('-').reverse().join('/'):'–';T.dm=s=>s?s.slice(8,10)+'/'+s.slice(5,7):'–';
T.hm=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
T.S=(x,d,u='')=>`<span class="${T.cl(x==null?null:+x.toFixed(d))}">${T.sg(x,d)}${x==null?'':u}</span>`;
T.seg=(id,o,cur)=>`<div class="m-segs"><div class="m-seg" id="${id}">${o.map(([k,t])=>`<button type="button" data-k="${k}" aria-pressed="${k===cur}">${t}</button>`).join('')}</div></div>`;
T.onSeg=(id,fn)=>document.querySelectorAll('#'+id+' button').forEach(b=>b.onclick=()=>fn(b.dataset.k));
/* số liệu */
const J=(u,o)=>fetch(u,o).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()});
T.get=u=>J(BASE+u+(u.includes('?')?'&':'?')+Math.floor(Date.now()/6e4)).catch(()=>null);
const GH='minhtamxaytaisan/minhtamxaytaisan.github.io',BR='so-lieu-trong-phien';
T.live=async()=>{let a=null;try{a=await J(`https://api.github.com/repos/${GH}/contents/live.json?ref=${BR}`,{headers:{accept:'application/vnd.github.raw+json'},cache:'no-store'})}catch(e){}
  if(!a||!a.d)try{a=await J(`https://raw.githubusercontent.com/${GH}/${BR}/live.json?t=${Math.floor(Date.now()/6e4)}`)}catch(e){}return a&&a.d?a:null};
/* VN-Index từng phút, lấy thẳng từ nguồn công khai VNDirect */
T.idxMin=async()=>{try{const n=Math.floor(Date.now()/1e3),r=await J(`https://dchart-api.vndirect.com.vn/dchart/history?symbol=VNINDEX&resolution=1&from=${n-5*86400}&to=${n}`,{cache:'no-store'});const D=t=>new Date((t+25200)*1e3),d=D(r.t.at(-1)).toISOString().slice(0,10),o={d,t:[],c:[]};r.t.forEach((t,i)=>{const x=D(t),m=x.getUTCHours()*60+x.getUTCMinutes();if(x.toISOString().slice(0,10)===d&&m>=540&&m<=900&&!(m>690&&m<780)&&(m<=885)){o.t.push(m);o.c.push(r.c[i])}});return o.t.length?o:null}catch(e){return null}};
T.now=()=>{const v=new Date(Date.now()+7*36e5);return{d:v.toISOString().slice(0,10),m:v.getUTCHours()*60+v.getUTCMinutes(),w:v.getUTCDay()}};
T.inSession=()=>{const n=T.now();return n.w>0&&n.w<6&&n.m>=540&&n.m<=890};
T.isLive=L=>!!(L&&L.d===T.now().d&&T.inSession()&&Date.now()-Date.parse(L.updated)<12*6e4);
T.stt=(L,d,m)=>{const n=T.now();if(T.isLive(L))return`Trong phiên · số lúc ${T.hm(m||L.m)}`;if(L&&L.d===n.d&&n.m<900)return n.m>=690&&n.m<=785?`Nghỉ trưa · số lúc ${T.hm(L.m)}`:`Số lúc ${T.hm(L.m)} hôm nay`;return`Phiên ${T.dd(d)} · đã đóng cửa`};
T.at=(s,m)=>{let v=null;s.t.forEach((t,i)=>{if(t<=m)v=s.v[i]});return v};
/* thanh khoản so với phiên trước tại cùng giờ */
T.liq=(M,L)=>{if(L&&(!M||L.d>M.asof)){const p=M?.liquidity?.now,b=p?T.at(p,L.m):null;return{d:L.d,v:L.val,pd:M?.asof,b,pc:b?(L.val/b-1)*100:null,m:L.m}}const q=M.liquidity;return{d:q.d,v:q.tot,pd:q.prev,b:q.totPrev,pc:q.pct,m:885}};
T.frn=(M,L)=>{const x=M?.foreignMkt?.at(-1);if(L&&(!x||L.d>x[0]))return{d:L.d,b:L.f.b,s:L.f.s,n:L.f.n,live:1};return x?{d:x[0],b:x[1],s:x[2],n:x[3]}:null};
/* biểu đồ */
const css=k=>getComputedStyle(document.documentElement).getPropertyValue(k).trim();
T.C={get ink(){return css('--m-ink')},get mut(){return css('--m-muted')},line:'#D6E8DE',c1:'#00794E',c2:'#C98500',c3:'#8E4FB0',up:'#00794E',dn:'#C4281C',gray:'#9AAFA6'};
T.ch=[];T.kill=()=>{T.ch.forEach(c=>c.destroy());T.ch=[]};
const zero={id:'zero',beforeDatasetsDraw(c){for(const k of ['x','y']){const s=c.scales[k];if(!s||s.type!=='linear'||(c.options.indexAxis==='y')!==(k==='x'))continue;if(s.min<0&&s.max>0){const p=s.getPixelForValue(0),a=c.chartArea,g=c.ctx;g.save();g.strokeStyle='#8FAFA1';g.lineWidth=1;g.beginPath();k==='y'?(g.moveTo(a.left,p),g.lineTo(a.right,p)):(g.moveTo(p,a.top),g.lineTo(p,a.bottom));g.stroke();g.restore()}}}};
/* nhãn số cuối đường */
const ends={id:'ends',afterDatasetsDraw(c,_,o){if(!o||!o.on)return;const g=c.ctx,used=[];g.save();g.font='600 12px Poppins,sans-serif';g.textBaseline='middle';c.data.datasets.map((d,i)=>({d,p:c.getDatasetMeta(i).data.at(-1)})).filter(x=>x.p&&x.d.end).sort((a,b)=>a.p.y-b.p.y).forEach(({d,p})=>{let y=p.y;for(const u of used)if(Math.abs(u-y)<15)y=u+15;used.push(y);g.fillStyle=d.borderColor;g.beginPath();g.arc(p.x,p.y,4,0,7);g.fill();g.fillStyle=css('--m-ink');g.fillText(d.end,p.x+8,y)});g.restore()}};
const tips={id:'tips',afterDatasetsDraw(c,_,o){if(!o||!o.f)return;const g=c.ctx,H=c.options.indexAxis==='y';g.save();g.font='600 12px Poppins,sans-serif';g.fillStyle=css('--m-ink');c.getDatasetMeta(0).data.forEach((e,j)=>{const v=c.data.datasets[0].data[j];if(v==null||(o.skip&&o.skip(j)))return;if(H){g.textAlign=v>=0?'left':'right';g.textBaseline='middle';g.fillText(o.f(v,j),e.x+(v>=0?6:-6),e.y)}else{g.textAlign='center';g.textBaseline=v>=0?'bottom':'top';g.fillText(o.f(v,j),e.x,e.y+(v>=0?-4:4))}});g.restore()}};
T.chart=(id,cfg)=>{const el=typeof id==='string'?document.getElementById(id):id;if(!el||!window.Chart)return;Chart.defaults.font.family="Poppins,'Be Vietnam Pro',sans-serif";Chart.defaults.font.size=12;Chart.defaults.color=css('--m-muted');
  cfg.options=Object.assign({maintainAspectRatio:false,animation:false},cfg.options);cfg.options.plugins=Object.assign({legend:{display:false}},cfg.options.plugins);cfg.options.plugins.tooltip=Object.assign({backgroundColor:'#00422A',padding:10,cornerRadius:8,titleFont:{weight:600}},cfg.options.plugins.tooltip);cfg.plugins=[zero,ends,tips,...(cfg.plugins||[])];const c=new Chart(el,cfg);T.ch.push(c);return c};
const D=s=>Date.parse(s.length===7?s+'-15':s);
/* đường theo thời gian: S=[{n,c,s:[[ngày,số]],step,end}] */
T.lines=(id,S,{d=2,u='',from,min,max,fill}={})=>{const X=S.map(s=>s.s.filter(p=>p[1]!=null&&(!from||p[0]>=from)));const lo=Math.min(...X.flat().map(p=>D(p[0]))),hi=Math.max(...X.flat().map(p=>D(p[0]))),yr=(hi-lo)/864e5>500;
  const tk=[];{const a=new Date(lo),span=(hi-lo)/864e5,st=yr?12:span>200?2:1;let y=a.getUTCFullYear(),m=yr?0:a.getUTCMonth();for(;;){const t=Date.UTC(y,m,1);if(t>hi)break;if(t>=lo)tk.push(t);m+=st;if(m>11){y+=Math.floor(m/12);m%=12}}}
  const lb=t=>{const q=new Date(t);return yr?String(q.getUTCFullYear()):'T'+(q.getUTCMonth()+1)+(q.getUTCMonth()===0?'/'+String(q.getUTCFullYear()).slice(2):'')};
  return T.chart(id,{type:'line',data:{datasets:S.map((s,i)=>({label:s.n,data:X[i].map(p=>({x:D(p[0]),y:p[1]})),borderColor:s.c,backgroundColor:s.c+'1A',fill:fill?'origin':false,borderWidth:2,pointRadius:0,pointHoverRadius:4,stepped:s.step?'before':false,tension:0,end:s.end===false?null:T.nf(X[i].at(-1)?.[1],d)+u}))},
   options:{parsing:false,normalized:true,layout:{padding:{right:16+7.4*Math.max(...S.map((q,i)=>(T.nf(X[i].at(-1)?.[1],d)+u).length)),top:8}},interaction:{mode:'nearest',axis:'x',intersect:false},plugins:{ends:{on:1},tooltip:{callbacks:{title:t=>T.dd(new Date(t[0].parsed.x).toISOString()),label:t=>` ${t.dataset.label}: ${T.nf(t.parsed.y,d)}${u}`}}},
    scales:{x:{type:'linear',min:lo,max:hi,grid:{display:false},border:{color:'#B9D6C8'},afterBuildTicks:a=>{a.ticks=tk.map(value=>({value}))},ticks:{callback:lb,maxRotation:0,autoSkip:true,autoSkipPadding:12}},y:{min,max,grid:{display:false},border:{display:false},ticks:{maxTicksLimit:6,callback:v=>T.nf(v,Math.abs(v)<10&&v%1?1:0)+(u==='%'?'%':'')}}}}})};
T.bars=(id,rows,{d=0,u='',lab=true,h=false,every,neg}={})=>{const n=rows.length;return T.chart(id,{type:'bar',data:{labels:rows.map(r=>r[0]),datasets:[{data:rows.map(r=>r[1]),backgroundColor:rows.map(r=>r[2]||(r[1]>=0?T.C.up:T.C.dn)),borderRadius:4,maxBarThickness:24,categoryPercentage:.82,barPercentage:.9}]},
   options:{indexAxis:h?'y':'x',layout:{padding:{top:h?0:18,bottom:h||!rows.some(r=>r[1]<0)?0:14,right:h?0:14}},interaction:{mode:'index',axis:h?'y':'x',intersect:false},plugins:{tips:lab?{f:v=>(neg?'−':'')+T.nf(v,d).replace('-','−'),skip:j=>!h&&(every?(n-1-j)%every!==0:n>(innerWidth<672?8:16))}:{},tooltip:{callbacks:{label:t=>' '+(neg?'−'+T.nf(t.parsed.x,d):T.sg(h?t.parsed.x:t.parsed.y,d))+u}}},
    scales:{[h?'y':'x']:{grid:{display:false},border:{display:h?false:true,color:'#B9D6C8'},ticks:{maxRotation:0,autoSkip:!h,color:css('--m-ink'),autoSkipPadding:8}},[h?'x':'y']:{grid:{display:false},border:{display:false},grace:h?'22%':'8%',ticks:{display:!h,maxTicksLimit:5,callback:v=>T.nf(v)}}}}})};
/* cổng mật khẩu: dùng chung mật khẩu với các trang dữ liệu ngành */
const B={iter:200000,iv:"ISdtX6bTlJZatAYL",ct:"LpmXdNqQKiv1O59NPBMrcHrxQJzsi0OsPWzKScRR3RV4MeEOoarSgTlJ8DYo",wraps:[{salt:"4qyBBOo67NONxS4O6VFo5g==",iv:"kQzvgH/Dwc/XjYVq",ct:"woSYKNbPF2c8pr8P5xTWpuhMN8UsZ2PmOsqYIhcT0uWV4Zmo5+THaT8jo2nRnA+9"}]};
const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function ok(pw){try{const S=crypto.subtle,km=await S.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']);for(const w of B.wraps)try{const k=await S.deriveKey({name:'PBKDF2',salt:b64(w.salt),iterations:B.iter,hash:'SHA-256'},km,{name:'AES-GCM',length:256},false,['decrypt']);await S.decrypt({name:'AES-GCM',iv:b64(w.iv)},k,b64(w.ct));return true}catch(e){}}catch(e){}return false}
T.fonts=()=>Promise.race([Promise.all(['600 12px Poppins','500 12px Poppins','500 12px "Be Vietnam Pro"','600 12px "Be Vietnam Pro"'].map(f=>document.fonts.load(f,'0ộ'))).catch(()=>{}),new Promise(r=>setTimeout(r,2500))]);
T.gate=async(box,start0)=>{const start=async()=>{await T.fonts();start0()};let pw=null;try{pw=sessionStorage.getItem('mtxts_pw')}catch(e){}if(pw&&await ok(pw))return start();
  box.innerHTML=`<form class="m-card m-gate"><h1 style="font-size:20px">Khu vực thành viên</h1><p>Nhập mật khẩu để xem dữ liệu phân tích.</p><input type="password" aria-label="Mật khẩu" placeholder="Mật khẩu"><button class="m-btn pri">Đăng nhập</button><p class="m-err" role="alert"></p></form>`;
  const f=box.querySelector('form'),i=f.querySelector('input'),e=f.querySelector('.m-err');f.onsubmit=async v=>{v.preventDefault();if(!i.value)return;e.textContent='Đang kiểm tra…';if(await ok(i.value)){try{sessionStorage.setItem('mtxts_pw',i.value)}catch(x){}start()}else e.textContent='Mật khẩu chưa đúng, bạn thử lại nhé.'}};
})();
