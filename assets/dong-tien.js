(async()=>{const T=MT,$=s=>document.querySelector(s),{nf,sg,S,dd,dm,hm,C}=T;const main=$('#main');
T.gate(main,async()=>{
main.innerHTML='<p class="m-card">Đang tải số liệu…</p>';
let [M,W,X,F,L]=await Promise.all([T.get('mk/market.json'),T.get('mk/world.json'),T.get('ban-lam-viec/ts.json'),T.get('data/sectors.json'),T.live()]);
if(!M&&!L){main.innerHTML='<p class="m-card">Chưa tải được số liệu, bạn tải lại trang sau ít phút.</p>';return}
W=W||{idx:{},ff:{},policy:{},y10:{},curve:{},us:{},fx:{}};X=X||{};
const st={tab:'tq',vn:'phien',per:'1',sort:'v',all:false,fp:'d',fs:'10',pp:'d',ps:'10',third:'JP'};
/* ---------- tính sẵn ---------- */
const N={VN:'Việt Nam',US:'Mỹ',CN:'Trung Quốc',HK:'Hồng Kông',JP:'Nhật Bản',KR:'Hàn Quốc',TW:'Đài Loan',IN:'Ấn Độ',EU:'Khu vực đồng Euro'};
const last=a=>a&&a.length?a.at(-1):null;
const back=(a,days)=>{if(!a||!a.length)return null;const t=new Date(Date.parse(last(a)[0])-days*864e5).toISOString().slice(0,10);let v=null;for(const x of a)if(x[0]<=t&&x[1]!=null)v=x;return v};
const chg=(a,days)=>{const l=last(a),b=back(a,days);return l&&b?l[1]-b[1]:null};
const usd=(k)=>{const f=W.ff[k];if(!f)return null;const r=f.cur==='USD'?1:W.fx[f.cur];return r?f.s.map(x=>[x[0],x[1]*f.unit/r/1e6]):null};
const vnF=()=>{const a=(M?.foreignMkt||[]).map(x=>[x[0],x[3]]);if(L&&(!a.length||L.d>last(a)[0]))a.push([L.d,L.f.n]);return a};
const vnUsd=()=>W.fx.VND?vnF().slice(-400).map(x=>[x[0],x[1]*1e9/W.fx.VND/1e6]):null;
const FU=k=>k==='VN'?vnUsd():usd(k);
const FQ=k=>k==='VN'?'d':W.ff[k]?.freq;
const sumL=(a,n)=>a&&a.length>=n?a.slice(-n).reduce((s,x)=>s+x[1],0):null;
const flows=k=>{const a=FU(k),q=FQ(k);if(!a||!a.length)return null;return q==='d'?{w:sumL(a,5),m:sumL(a,20),one:a.length<5?last(a):null,d:last(a)[0],q}:q==='w'?{w:last(a)[1],m:sumL(a,4),d:last(a)[0],q}:{w:null,m:last(a)[1],d:last(a)[0],q}};
const vnIdx=()=>{const a=(M?.sessions||[]);return a};
const idx=k=>{if(k==='VN'){const p=L&&(!M||L.d>=M.asof)?L.idx:null;const c=p?p.p:last(M.intraday.c.map(x=>[0,x]))[1];const im=M?.impact?.m,rf=p?p.ref:M.intraday.ref;let m20=null;if(im){const base=(M.intraday.c.at(-1))-im.total;m20=(c/base-1)*100}return{n:'VN-Index',c,d1:(c/rf-1)*100,d20:m20,d:p?L.d:M.asof}}
  const o=W.idx[k];if(!o)return null;const s=o.s,l=last(s);return{n:o.n,c:l[1],d1:(l[1]/s.at(-2)[1]-1)*100,d20:s.length>20?(l[1]/s.at(-21)[1]-1)*100:null,d:l[0]}};
const VNP=[['2022-01-01',4],['2022-09-23',5],['2022-10-25',6],['2023-04-03',5.5],['2023-05-25',5],['2023-06-19',4.5]];
const today=T.now().d;const polS=k=>{const a=k==='VN'?VNP:W.policy[k]?.s;return a?[...a.filter(x=>x[0]<today),[k==='VN'?today:(W.policy[k].last||today),last(a)[1]]]:null};
const pol=k=>k==='VN'?4.5:last(W.policy[k]?.s||[])?.[1];
const ib=(X.ib||[]).filter(x=>x.on!=null).map(x=>[x.d,x.on]),fxv=(X.fx||[]).filter(x=>x.vs!=null).map(x=>[x.d,x.vs]),fxc=(X.fx||[]).filter(x=>x.c!=null).map(x=>[x.d,x.c]);
const netL=()=>{const u=W.us;if(!u.fed||!u.tga||!u.rrp)return null;const at=(a,d)=>{let v=null;for(const x of a)if(x[0]<=d)v=x[1];return v};return u.fed.map(x=>{const g=at(u.tga,x[0]),r=at(u.rrp,x[0]);return g==null||r==null?null:[x[0],x[1]-g-r]}).filter(Boolean)};
const mon=s=>s.length===7?`tháng ${+s.slice(5)}/${s.slice(0,4)}`:dd(s);

/* ---------- khung trang ---------- */
const TABS=[['tq','Tổng quan'],['vn','Việt Nam'],['tg','Toàn cầu'],['ls','Lãi suất']];
main.innerHTML=`<header class="m-head"><div><h1>Dòng tiền</h1><p>Tiền đang chảy vào đâu, từ đâu tới và điều gì đang kéo nó đi.</p></div><span class="m-chip" id="stt"><i></i><span></span></span></header>
<div class="m-tabs" role="tablist">${TABS.map(([k,t])=>`<button type="button" role="tab" data-t="${k}">${t}</button>`).join('')}</div><div id="v"></div>`;
const chip=()=>{const on=T.isLive(L),e=$('#stt');e.classList.toggle('on',on);e.lastChild.textContent=T.stt(L,L&&(!M||L.d>=M.asof)?L.d:M.asof)};
const go=(t,sub,push=true)=>{st.tab=t;if(sub)st[t==='vn'?'vn':'x']=sub;document.querySelectorAll('.m-tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===t));if(push)history.replaceState(null,'','#'+t+(sub?'/'+sub:''));draw();if(push)scrollTo({top:0})};
document.querySelectorAll('.m-tabs button').forEach(b=>b.onclick=()=>go(b.dataset.t,b.dataset.t==='vn'?'phien':null));
const links=()=>document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{const[a,c]=b.dataset.go.split('/');go(a,c)});
const more=(to,t)=>`<button type="button" class="m-btn" data-go="${to}">${t}</button>`;
const cv=(id,c='')=>`<div class="m-cv ${c}"><canvas id="${id}" role="img" aria-label="Biểu đồ"></canvas></div>`;
const lg=a=>`<div class="m-lg">${a.map(([c,t,l])=>`<span><i class="${l?'l':''}" style="background:${c}"></i>${t}</span>`).join('')}</div>`;
const col=k=>k==='VN'?C.c1:k==='US'?C.c2:C.c3;

/* ---------- 1. TỔNG QUAN ---------- */
function summary(){const f=T.frn(M,L),q=T.liq(M,L),a=vnF(),o=[];const s5=sumL(a,5),s20=sumL(a,20);
  o.push(`<b>Việt Nam:</b> khối ngoại ${f.n>=0?'mua ròng':'bán ròng'} <b>${nf(Math.abs(f.n))} tỷ</b> trên HOSE ${f.live&&L.m<885?`tính đến ${hm(L.m)} ngày`:'phiên'} ${dm(f.d)}. Cộng 5 phiên gần nhất ${s5>=0?'mua ròng':'bán ròng'} ${nf(Math.abs(s5))} tỷ, 20 phiên ${s20>=0?'mua ròng':'bán ròng'} ${nf(Math.abs(s20))} tỷ.`);
  const g=['JP','KR','TW'].map(k=>[k,flows(k)]).filter(x=>x[1]&&x[1].m!=null),i=g.filter(x=>x[1].m>0).map(x=>N[x[0]]),u=g.filter(x=>x[1].m<0).map(x=>N[x[0]]);
  if(g.length)o.push(`<b>Châu Á, khoảng 4 tuần qua:</b> ${[i.length?`vốn ngoại vào ròng ${i.join(', ')}`:'',u.length?`rút ròng khỏi ${u.join(', ')}`:''].filter(Boolean).join('; ')}.`);
  const uy=last(W.y10.US),c=chg(W.y10.US,30),vy=last(W.y10.VN);if(uy)o.push(`<b>Lãi suất:</b> Fed ${nf(pol('US')-.25,2)}–${nf(pol('US'),2)}%, lợi suất trái phiếu Mỹ 10 năm ${nf(uy[1],2)}% (${sg(c,2)} điểm % trong 30 ngày)${vy?`, ${uy[1]>vy[1]?'cao hơn':'thấp hơn'} Việt Nam ${nf(Math.abs(uy[1]-vy[1]),2)} điểm %`:''}.`);
  return `<ul class="m-sum">${o.map(x=>`<li><span>${x}</span></li>`).join('')}</ul>`}
const MK=['VN','US','CN','HK','JP','KR','TW','IN'];
function wkBars(k,n=12){const a=FU(k),q=FQ(k);if(!a)return'';let v;if(q==='d'){const m={};for(const x of a){const d=new Date(x[0]),w=Math.floor((d/864e5+3)/7);m[w]=(m[w]||0)+x[1]}v=Object.values(m).slice(-n)}else v=a.slice(-n).map(x=>x[1]);if(v.length<4)return'';const mx=Math.max(...v.map(Math.abs))||1;return `<span class="m-sp" aria-hidden="true">${v.map(x=>{const h=Math.max(1.5,Math.abs(x)/mx*15);return `<i style="height:${h}px;top:${x>=0?-h/2:h/2}px;background:${x>=0?C.up:C.dn}"></i>`}).join('')}</span>`}
function world(full){const big=Math.max(...MK.map(k=>flows(k)).filter(Boolean).map(f=>Math.abs(f.m||0)),1);
  const cell=k=>{const f=flows(k);if(k==='CN')return ['<small>Không công bố</small>','<small>Không công bố</small>',''];if(!f)return['–','–',''];const w=f.one?`${S(f.one[1])}<small>1 phiên</small>`:f.w==null?'–':S(f.w);return[w,f.m==null?'–':S(f.m)+(f.q==='m'?`<small>${mon(f.d)}</small>`:''),`<span class="m-dv"><i class="${f.m>=0?'p':'n'}" style="width:${Math.max(1.5,Math.sqrt(Math.abs(f.m||0)/big)*48)}px"></i></span>`]};
  return `<div class="m-tw m-stick"><table class="m-t" id="wt"><thead><tr><th>Thị trường</th><th>Chỉ số</th><th>1 phiên</th><th>20 phiên</th><th>Vốn ngoại ròng<br>1 tuần</th><th>Vốn ngoại ròng<br>4 tuần</th><th>12 tuần gần nhất</th><th>Lãi suất<br>điều hành</th><th>Trái phiếu<br>10 năm</th></tr></thead><tbody>${MK.map(k=>{const i=idx(k),c=cell(k),p=pol(k),y=last(W.y10[k]);return `<tr><td><b>${N[k]}</b>${k==='HK'?'<small>vốn từ đại lục sang</small>':`<small>${i?i.n:''}</small>`}</td><td>${i?nf(Math.round(i.c)):'–'}<small>${i?dm(i.d):''}</small></td><td>${i?S(i.d1,1,'%'):'–'}</td><td>${i&&i.d20!=null?S(i.d20,1,'%'):'–'}</td><td>${c[0]}</td><td>${c[1]}</td><td>${wkBars(k)}</td><td>${p!=null?nf(p,2)+'%':'–'}</td><td>${y?nf(y[1],2)+'%':'–'}</td></tr>`}).join('')}</tbody></table></div>`}
/* bản gọn cho tổng quan: đọc được ngay trên điện thoại */
function worldLite(){const ks=['VN','JP','KR','TW','HK'],R=ks.map(k=>[k,flows(k),idx(k)]).filter(x=>x[1]&&x[1].m!=null),big=Math.max(...R.map(x=>Math.abs(x[1].m)));
  return `<table class="m-t m-lite"><thead><tr><th>Thị trường</th><th>Chỉ số, 20 phiên</th><th>Vốn ngoại 4 tuần<br>(triệu USD)</th></tr></thead><tbody>${R.map(([k,f,i])=>`<tr class="lk" data-go="tg"><td><b>${N[k]}</b>${k==='HK'?'<small>từ đại lục sang</small>':''}</td><td>${S(i.d20,1,'%')}</td><td>${S(f.m)}<br><span class="m-dv"><i class="${f.m>=0?'p':'n'}" style="width:${Math.max(1.5,Math.abs(f.m)/big*48)}px"></i></span></td></tr>`).join('')}</tbody></table>`}
function factors(){const u=W.us,uy=W.y10.US,vy=W.y10.VN,nl=netL(),om=X.omo?.last,out=last(X.omo?.out||[]),nt=last(X.omo?.net||[]);const row=(t,a,b,r)=>`<tr><td><b>${t}</b></td><td data-l="Mỹ">${a}</td><td data-l="Việt Nam">${b}</td><td class="tx">${r}</td></tr>`;const c30=(a,d=2,un=' điểm %')=>{const x=chg(a,30);return x==null?'':`<small>30 ngày: ${sg(x,d)}${un}</small>`};const pc30=a=>{const l=last(a),b=back(a,30);return l&&b?`<small>30 ngày: ${sg((l[1]/b[1]-1)*100,1)}%</small>`:''};
  const pd=last(W.policy.US?.s||[]);
  return `<div class="m-tw m-stick"><table class="m-t m-fac"><thead><tr><th>Yếu tố</th><th>Mỹ</th><th>Việt Nam</th><th class="tx">Thường ảnh hưởng thế nào</th></tr></thead><tbody>
  ${row('Lãi suất điều hành',`${nf(pol('US'),2)}%<small>trần, từ ${dd(pd?.[0])}</small>`,`4,50%<small>tái cấp vốn, từ 19/06/2023</small>`,'Lãi suất tăng làm vốn đắt hơn, tiền có xu hướng rời cổ phiếu sang tiền gửi, trái phiếu.')}
  ${row('Lãi suất qua đêm',`${nf(last(u.effr)?.[1],2)}%<small>EFFR ${dm(last(u.effr)?.[0])}</small>`,`${nf(last(ib)?.[1],2)}%<small>liên ngân hàng ${dm(last(ib)?.[0])}</small>`,'Tăng vọt là dấu hiệu hệ thống ngân hàng đang căng tiền.')}
  ${row('Trái phiếu chính phủ 10 năm',`${nf(last(uy)?.[1],2)}%${c30(uy)}`,`${nf(last(vy)?.[1],2)}%${c30(vy)}`,'Lợi suất Mỹ cao hơn Việt Nam thì vốn ngoại có thêm lý do ở lại Mỹ.')}
  ${row('Tiền trong hệ thống',nl?`${nf(last(nl)[1])} tỷ USD<small>28 ngày: ${sg(chg(nl,28))} tỷ</small>`:'–',out?`${nf(out[1])} tỷ<small>OMO lưu hành ${dm(isoD(out[0]))}</small>`:'–','Ngân hàng trung ương bơm tiền ra thì thanh khoản chung dễ chịu hơn, hút về thì ngược lại.')}
  ${row('Tỷ giá',u.usd?`${nf(last(u.usd)[1],1)}${pc30(u.usd)}<small>chỉ số USD của Fed</small>`:'–',`${nf(last(fxv)?.[1])}${pc30(fxv)}<small>Vietcombank bán ra</small>`,'Tiền Đồng mất giá làm nhà đầu tư nước ngoài lỗ tỷ giá, dễ bán ròng hơn.')}
  </tbody></table></div>`}
const isoD=s=>/^\d{2}\/\d{2}\/\d{4}/.test(s)?s.split('/').reverse().join('-'):s;
function vTQ(){const q=T.liq(M,L),f=T.frn(M,L),p=last(M?.propMkt||[]),i=idx('VN'),lv=L&&(!M||L.d>=M.asof)?L:null;const br=lv?.idx;
  $('#v').innerHTML=`<section class="m-sec" style="margin-top:var(--m-5)"><div class="m-card">${summary()}</div></section>
  <section class="m-sec"><div class="m-sech"><h2>Việt Nam ${T.isLive(L)?'trong phiên':'phiên '+dm(i.d)}</h2>${more('vn/phien','Xem chi tiết Việt Nam')}</div>
  <div class="m-kpis">
   <button type="button" class="m-kpi" data-go="vn/phien"><small>Khớp lệnh HOSE</small><b>${nf(q.v)}<u>tỷ</u></b><em>${q.pc==null?'':`${S(q.pc,1,'%')} so với phiên ${dm(q.pd)}${q.m<885?' cùng giờ':''}`}</em></button>
   <button type="button" class="m-kpi" data-go="vn/ngoai"><small>Khối ngoại ròng</small><b class="${T.cl(f.n)}">${sg(f.n)}<u>tỷ</u></b><em>Mua ${nf(f.b)} · bán ${nf(f.s)}</em></button>
   <button type="button" class="m-kpi" data-go="vn/doanh"><small>Tự doanh ròng ${p?dm(p[0]):''}</small><b class="${T.cl(p?.[3])}">${p?sg(p[3]):'–'}<u>tỷ</u></b><em>Sở công bố sau 17 giờ</em></button>
   <button type="button" class="m-kpi" data-go="vn/phien"><small>Mã tăng / giảm</small><b>${br?`<span class="up">${br.up}</span> / <span class="dn">${br.dn}</span>`:'–'}</b><em>VN-Index ${nf(Math.round(i.c))} (${S(i.d1,1,'%')})</em></button>
  </div>
  ${lv?.sectors?.length?`<div class="m-card" style="margin-top:var(--m-4)"><h3>Ngành hút tiền nhiều nhất <span>· khớp lệnh, tỷ đồng</span></h3>${cv('cs')}<button type="button" class="m-btn" data-go="vn/nganh" style="margin-top:var(--m-3)">Xem tất cả ngành</button></div>`:''}</section>
  <section class="m-sec m-grid m-g2"><div class="m-card"><div class="m-sech" style="margin-bottom:var(--m-3)"><h2>Toàn cầu</h2>${more('tg','Xem chi tiết toàn cầu')}</div>${worldLite()}<p class="m-note">Hồng Kông là tiền từ Trung Quốc đại lục sang. Trung Quốc đã ngừng công bố vốn ngoại ròng vào Thượng Hải, Thâm Quyến.</p></div>
  <div class="m-card"><div class="m-sech" style="margin-bottom:var(--m-3)"><h2>Lợi suất trái phiếu 10 năm</h2>${more('ls','Xem chi tiết lãi suất')}</div>${lg([[C.c1,'Việt Nam',1],[C.c2,'Mỹ',1]])}${cv('cy','t')}<p class="m-read"><b>Cách đọc:</b> đường Mỹ nằm càng cao trên đường Việt Nam, vốn ngoại càng có lý do ở lại Mỹ.</p></div></section>
  <section class="m-sec"><div class="m-sech"><h2>Các yếu tố kéo dòng tiền: Mỹ và Việt Nam</h2></div>${factors()}</section>`;
  if(lv?.sectors?.length)T.bars('cs',lv.sectors.slice(0,innerWidth<672?6:8).map(s=>[s.n,s.v,C.up]),{h:true,u:' tỷ'});
  T.lines('cy',[{n:'Việt Nam',c:C.c1,s:W.y10.VN||[]},{n:'Mỹ',c:C.c2,s:W.y10.US||[]}],{u:'%',from:last(W.y10.VN||[['']])&&W.y10.VN?.[0]?.[0]});links()}

/* ---------- 2. VIỆT NAM ---------- */
function vVN(){const o=[['phien','Trong phiên'],['nganh','Theo ngành'],['ngoai','Khối ngoại'],['doanh','Tự doanh']];
  $('#v').innerHTML=`<div style="margin:var(--m-5) 0 var(--m-4)">${T.seg('svn',o,st.vn)}</div><div id="w"></div>`;T.onSeg('svn',k=>go('vn',k));({phien:wP,nganh:wN,ngoai:()=>wF('foreign'),doanh:()=>wF('prop')})[st.vn]();links()}
function wP(){const q=T.liq(M,L),nl=L&&(!M||L.d>M.asof),A=nl?{t:L.ser.map(x=>x[0]),v:L.ser.map(x=>x[2])}:M.liquidity.now,B=nl?M.liquidity.now:M.liquidity.before,f=T.frn(M,L);const fs=L&&L.d===f.d&&L.ser.length>5?L.ser:null;
  $('#w').innerHTML=`<div class="m-grid"><div class="m-card"><h3>Tiền vào nhanh hay chậm hơn phiên trước <span>· khớp lệnh cộng dồn HOSE, tỷ đồng</span></h3>${lg([[C.c1,`Phiên ${dm(q.d)}: ${nf(q.v)} tỷ`,1],[C.gray,`Phiên ${dm(q.pd)}`,1]])}${cv('c1','t')}<p class="m-read"><b>Cách đọc:</b> đường xanh nằm trên đường xám ở cùng một giờ là tiền vào mạnh hơn phiên trước.</p></div>
  ${fs?`<div class="m-card"><h3>Khối ngoại ròng cộng dồn trong phiên <span>· tỷ đồng</span></h3>${cv('c4')}</div>`:''}
  <div class="m-card"><h3>Giá trị khớp lệnh 20 phiên <span>· tỷ đồng</span></h3>${cv('c2')}</div>
  ${L?.top?`<div class="m-card"><h3>10 mã giao dịch nhiều nhất <span>· phiên ${dm(L.d)}, tỷ đồng</span></h3><div class="m-tw" style="margin-top:var(--m-3)"><table class="m-t"><thead><tr><th>Mã</th><th>Khớp lệnh</th><th>Giá</th></tr></thead><tbody>${L.top.map(x=>`<tr><td><b class="m-num">${x[0]}</b></td><td>${nf(x[1])}</td><td>${S(x[2],1,'%')}</td></tr>`).join('')}</tbody></table></div></div>`:''}</div>`;
  const P=o=>o.t.map((t,i)=>({x:t,y:o.v[i]}));const x={type:'linear',min:540,max:900,grid:{display:false},ticks:{stepSize:innerWidth<672?60:30,maxRotation:0,callback:hm}};const y={grid:{display:false},border:{display:false},ticks:{maxTicksLimit:6,callback:v=>nf(v)}};
  T.chart('c1',{type:'line',data:{datasets:[{label:'Phiên '+dm(q.d),data:P(A),borderColor:C.c1,backgroundColor:C.c1+'1A',fill:'origin',borderWidth:2.5,pointRadius:A.t.length<3?4:0},{label:'Phiên '+dm(q.pd),data:P(B),borderColor:C.gray,borderWidth:2,pointRadius:0}]},options:{parsing:false,interaction:{mode:'nearest',axis:'x',intersect:false},plugins:{tooltip:{callbacks:{title:t=>hm(t[0].parsed.x),label:t=>` ${t.dataset.label}: ${nf(t.parsed.y)} tỷ`}}},scales:{x,y:{...y,beginAtZero:true}}}});
  if(fs)T.chart('c4',{type:'line',data:{datasets:[{label:'Ròng',data:fs.map(r=>({x:r[0],y:r[3]})),borderColor:C.c1,borderWidth:2,pointRadius:0,segment:{borderColor:c=>c.p1.parsed.y<0?C.dn:C.up}}]},options:{parsing:false,interaction:{mode:'nearest',axis:'x',intersect:false},plugins:{tooltip:{callbacks:{title:t=>hm(t[0].parsed.x),label:t=>` ${sg(t.parsed.y)} tỷ`}}},scales:{x,y}}});
  const H=(M?.liqHist||[]).slice();if(nl)H.push([L.d,L.val]);T.bars('c2',H.slice(-20).map((r,i,a)=>[dm(r[0]),r[1],i===a.length-1?C.c1:'#8CC3AA']),{u:' tỷ',every:innerWidth<672?5:2})}
function wN(){const live=L?.sectors||[],base=F?.sectors||[];const m={};base.forEach(s=>m[s.name]=s);const R=(live.length?live.map(s=>({n:s.n,v:s.v,c1:s.c,f:s.f,up:s.up,dn:s.dn,t:s.t,b:m[s.n]})):base.map(s=>({n:s.name,v:s.v,c1:s.c1,t:s.top.map(x=>[x.s,x.v,x.c]),b:s})));const c=r=>st.per==='1'?r.c1:st.per==='5'?r.b?.c5:st.per==='20'?r.b?.c20:r.b?.cY;const rt=r=>r.b?.avg&&!T.isLive(L)?r.v/r.b.avg:null;
  const key={v:r=>r.v,f:r=>r.f??-1e9,c:r=>c(r)??-1e9}[st.sort];R.sort((a,b)=>key(b)-key(a));const mx=Math.max(...R.map(r=>r.v)),sh=st.all?R:R.slice(0,12);
  $('#w').innerHTML=`<div class="m-card"><div class="m-sech"><h2>Tiền vào ngành nào</h2><p>Phiên ${dm(L?.d||F?.date)}. Bấm vào một ngành để xem các mã giao dịch nhiều nhất.</p>${T.seg('so',[['v','Tiền nhiều'],['f','Khối ngoại'],['c','Tăng giá']],st.sort)}${T.seg('sp',[['1','1 phiên'],['5','5 phiên'],['20','20 phiên'],['Y','Từ đầu năm']],st.per)}</div>
  <div class="m-tw m-stick"><table class="m-t" id="nt"><thead><tr><th>Ngành</th><th>Khớp lệnh<br>(tỷ)</th><th>% giá</th>${live.length?'<th>Khối ngoại<br>(tỷ)</th><th>Mã tăng / giảm</th>':''}<th>So với TB<br>20 phiên</th></tr></thead><tbody>${sh.map((r,i)=>`<tr class="lk" data-i="${i}"><td><b>${r.n}</b></td><td>${nf(r.v)}</td><td>${c(r)==null?'–':S(c(r),1,'%')}</td>${live.length?`<td>${S(r.f)}</td><td><span class="up">${r.up}</span> / <span class="dn">${r.dn}</span></td>`:''}<td>${rt(r)==null?'–':nf(rt(r)*100)+'%'}</td></tr><tr hidden><td colspan="6" style="white-space:normal;text-align:left">${r.t.map(x=>`<a class="m-btn" style="margin:4px 8px 4px 0" href="cong-cu.html?ma=${x[0]}"><b class="m-num">${x[0]}</b>&nbsp;${nf(x[1])} tỷ · ${S(x[2],1,'%')}</a>`).join('')}</td></tr>`).join('')}</tbody></table></div>
  ${R.length>12?`<button type="button" class="m-btn" id="al" style="margin-top:var(--m-3)">${st.all?'Thu gọn':`Xem thêm ${R.length-12} ngành`}</button>`:''}<p class="m-note">% giá là bình quân theo giá trị giao dịch. Cột “So với TB 20 phiên” hiện sau khi phiên đóng cửa, số 5 phiên, 20 phiên, từ đầu năm cập nhật mỗi tối (đến ${dd(F?.date)}).</p></div>`;
  T.onSeg('so',k=>{st.sort=k;draw()});T.onSeg('sp',k=>{st.per=k;draw()});const al=$('#al');if(al)al.onclick=()=>{st.all=!st.all;draw()};document.querySelectorAll('#nt tr.lk').forEach(t=>t.onclick=()=>{t.nextElementSibling.hidden=!t.nextElementSibling.hidden})}
const PER=[['d','Ngày'],['w','Tuần'],['m','Tháng']],STA=[['10','10 phiên'],['1m','Tháng này'],['12m','12 tháng'],['5y','5 năm']];
function agg(a,k){if(k==='10')return a.slice(-10).map(x=>[dm(x[0]),x[1],x[2],x[3]]);if(k==='1m'){const l=last(a)[0].slice(0,7);return a.filter(x=>x[0].slice(0,7)===l).map(x=>[dm(x[0]),x[1],x[2],x[3]])}const m={};for(const x of a){const y=x[0].slice(0,7);(m[y]=m[y]||[y,0,0,0]);m[y][1]+=x[1];m[y][2]+=x[2];m[y][3]+=x[3]}return Object.values(m).slice(k==='12m'?-12:-60).map(x=>['T'+ +x[0].slice(5)+'/'+x[0].slice(2,4),x[1],x[2],x[3]])}
function wF(nm){const fr=nm==='foreign',a=fr?'f':'p',P0=M[nm],p=st[a+'p'],k=st[a+'s'],lv=fr&&L&&L.d>M.asof;let P=P0[p];if(lv&&p==='d')P={from:L.d,to:L.d,buy:L.f.buy,sell:L.f.sell};const A=(fr?M.foreignMkt:M.propMkt).slice();if(lv)A.push([L.d,L.f.b,L.f.s,L.f.n]);const G=agg(A,k),t=G.reduce((s,x)=>[s[0]+x[1],s[1]+x[2],s[2]+x[3]],[0,0,0]),name=fr?'Khối ngoại':'Tự doanh';
  $('#w').innerHTML=`<div class="m-grid"><div class="m-card"><div class="m-sech"><h2>${name} mua, bán ròng cả sàn HOSE</h2>${T.seg('s2',STA,k)}</div><p>Cộng giai đoạn: mua <b class="m-num">${nf(t[0])}</b>, bán <b class="m-num">${nf(t[1])}</b>, ròng <b class="m-num ${T.cl(t[2])}">${sg(t[2])} tỷ</b></p>${cv('c3','t')}</div>
  <div class="m-card"><div class="m-sech"><h2>10 mã mua ròng và bán ròng nhiều nhất</h2>${T.seg('s1',PER,p)}<p>${dd(P.from)}${P.from!==P.to?' – '+dd(P.to):''}, tỷ đồng</p></div><div class="m-grid m-g2"><div><h3 class="up">Mua ròng</h3>${cv('c1','t')}</div><div><h3 class="dn">Bán ròng</h3>${cv('c2','t')}</div></div>
  <p class="m-note">Ròng = mua − bán, gồm cả khớp lệnh và thỏa thuận.${fr?'':' Số tự doanh do Sở Giao dịch Chứng khoán TP.HCM công bố, thường có sau 17 giờ, có từ 17/05/2022.'}</p></div></div>`;
  T.onSeg('s1',x=>{st[a+'p']=x;draw()});T.onSeg('s2',x=>{st[a+'s']=x;draw()});
  T.bars('c3',G.map(x=>[x[0],x[3]]),{u:' tỷ',every:G.length>24?1e3:innerWidth<672?2:1});T.bars('c1',P.buy.map(x=>[x[0],x[1]]),{h:true,u:' tỷ'});T.bars('c2',P.sell.map(x=>[x[0],-x[1],C.dn]),{h:true,u:' tỷ',neg:true})}

/* ---------- 3. TOÀN CẦU ---------- */
function weekly(k){const a=FU(k),q=FQ(k);if(!a)return[];if(q!=='d')return a.slice(-26);const m={};for(const x of a){const d=new Date(x[0]),f=new Date(+d+((5-(d.getUTCDay()||7))*864e5)).toISOString().slice(0,10);m[f]=(m[f]||0)+x[1]}const e=Object.entries(m).sort((x,y)=>x[0]<y[0]?-1:1).slice(-26),z=last(a)[0];if(e.at(-1)[0]>z)e.at(-1)[0]=z;return e}
function vTG(){const ks=['VN','JP','KR','TW','HK'];const tic=W.ff.US?.s||[];
  $('#v').innerHTML=`<section class="m-sec" style="margin-top:var(--m-5)"><div class="m-sech"><h2>So sánh các thị trường</h2><p>Vốn ngoại ròng quy ra triệu USD theo tỷ giá ${dd(W.fx.d)} để so được với nhau. Xanh là vào, đỏ là ra.</p></div>${world()}
  <p class="m-note">Nhật Bản công bố theo tuần, Mỹ theo tháng (chậm khoảng 2 tháng), các nước còn lại theo ngày. “1 tuần” là 5 phiên, “4 tuần” là 20 phiên gần nhất. Ấn Độ bắt đầu lưu từ 29/12/2026 nên chưa đủ số cộng dồn. Trung Quốc ngừng công bố vốn ngoại ròng, chỉ còn giá trị giao dịch: ${W.cnNorth?nf(last(W.cnNorth.s)[1]/1e3,1)+' tỷ nhân dân tệ ngày '+dm(last(W.cnNorth.s)[0]):'–'}.</p></section>
  <section class="m-sec"><div class="m-sech"><h2>Chỉ số chạy đua: ai mạnh hơn</h2><p>Quy tất cả về 100 tại cùng một ngày đầu, nhìn đường nào lên cao hơn.</p>${T.seg('s3',['US','JP','KR','CN','TW','HK','IN'].map(k=>[k,N[k]]),st.third==='VN'?'US':st.third)}</div><div class="m-card"><div id="lgx"></div>${cv('ci','t')}</div></section>
  <section class="m-sec"><div class="m-sech"><h2>Vốn ngoại theo tuần</h2><p>26 tuần gần nhất, triệu USD. Mỗi nước một thang đo riêng, chỉ so chiều vào hay ra.</p></div><div class="m-grid m-g3">${ks.map(k=>`<div class="m-card"><h3>${N[k]} ${k==='HK'?'<span>· từ đại lục sang</span>':''}</h3>${cv('w'+k)}</div>`).join('')}
  <div class="m-card"><h3>Mỹ <span>· nước ngoài mua ròng cổ phiếu, theo tháng</span></h3>${cv('wUS')}</div></div></section>`;
  /* chỉ số quy về 100 – VN lấy từ 20 phiên có trong số liệu */
  const vn=vnSeries(),k=st.third,b=W.idx[k]?.s||[],from=[vn[0]?.[0]||'0',b[0]?.[0]||'0'].sort().at(-1);const nz=a=>{const c=a.filter(x=>x[0]>=from),o=c[0]?.[1];return c.map(x=>[x[0],x[1]/o*100])};const Q=[{n:'Việt Nam',c:C.c1,s:nz(vn)}];if(k!=='US')Q.push({n:'Mỹ (S&P 500)',c:C.c2,s:nz(W.idx.US.s)});Q.push({n:`${N[k]}${k==='US'?' (S&P 500)':''}`,c:k==='US'?C.c2:C.c3,s:nz(b)});
  $('#lgx').innerHTML=lg(Q.map(q=>[q.c,q.n,1]));T.lines('ci',Q,{d:0});T.onSeg('s3',x=>{st.third=x;const y=scrollY;draw();scrollTo(0,y)});
  ks.forEach(k=>T.bars('w'+k,weekly(k).map(x=>[dm(x[0]),x[1]]),{lab:false,u:' triệu USD'}));T.bars('wUS',tic.slice(-18).map(x=>['T'+ +x[0].slice(5)+'/'+x[0].slice(2,4),x[1]]),{lab:false,u:' triệu USD'})}
let VS=null;const vnSeries=()=>VS||[];

/* ---------- 4. LÃI SUẤT, TỶ GIÁ ---------- */
function vLS(){const k=st.third in {JP:1,KR:1,CN:1,EU:1}?st.third:'JP';const nl=netL(),tic=W.ff.US?.s||[],om=(X.omo?.out||[]).map(x=>[isoD(x[0]),x[1]]).filter(x=>/^\d{4}-/.test(x[0]));
  const card=(h,l,id,r,c='')=>`<div class="m-card"><h3>${h}</h3>${l?lg(l):''}${cv(id,c)}<p class="m-read"><b>Cách đọc:</b> ${r}</p></div>`;
  $('#v').innerHTML=`<section class="m-sec" style="margin-top:var(--m-5)"><div class="m-sech"><h2>Mỹ và Việt Nam cạnh nhau</h2></div>${factors()}</section>
  <section class="m-sec"><div class="m-sech"><h2>Giá của tiền</h2><p>Việt Nam và Mỹ luôn hiện, chọn thêm một nước để so.</p>${T.seg('s4',[['JP','Nhật'],['KR','Hàn'],['CN','Trung Quốc'],['EU','Euro']],k)}</div><div class="m-grid m-g2">
  ${card('Lãi suất điều hành <span>· %/năm</span>',[[C.c1,'Việt Nam',1],[C.c2,'Mỹ',1],[C.c3,N[k],1]],'r1','đường đi lên là ngân hàng trung ương thắt chặt tiền, đi xuống là nới lỏng. Việt Nam là lãi suất tái cấp vốn, Mỹ là mức trần'+(k==='CN'?', Trung Quốc là lãi suất cho vay cơ bản 1 năm':'')+'.','t')}
  ${card('Lợi suất trái phiếu chính phủ 10 năm <span>· %/năm</span>',[[C.c1,'Việt Nam',1],[C.c2,'Mỹ',1],...(k==='EU'?[]:[[C.c3,N[k],1]])],'r2','lợi suất tăng nhanh thường gây áp lực lên định giá cổ phiếu.','t')}
  ${card('Đường cong lợi suất <span>· %/năm theo kỳ hạn</span>',[[C.c1,'Việt Nam '+dm(W.curve.VN?.d),1],[C.c2,'Mỹ '+dm(W.curve.US?.d),1]],'r3','đường dốc lên là bình thường. Kỳ hạn ngắn cao hơn dài thường báo hiệu lo ngại suy thoái.')}
  ${card('Lãi suất qua đêm <span>· %/năm, từ đầu năm</span>',[[C.c1,'Việt Nam, liên ngân hàng',1],[C.c2,'Mỹ, EFFR',1]],'r4','đỉnh nhọn của Việt Nam là những lúc ngân hàng thiếu tiền ngắn hạn.')}</div></section>
  <section class="m-sec"><div class="m-sech"><h2>Lượng tiền</h2></div><div class="m-grid m-g2">
  ${card('Mỹ: thanh khoản ròng <span>· tỷ USD</span>',null,'r5','lấy tài sản của Fed trừ tiền Kho bạc Mỹ gửi tại Fed và tiền gửi qua nghiệp vụ mua lại đảo ngược. Tăng là tiền trong hệ thống nhiều lên.')}
  ${card('Mỹ: cung tiền M2 <span>· tỷ USD</span>',null,'r6','M2 tăng nghĩa là lượng tiền trong nền kinh tế tăng.')}
  ${om.length>3?card('Việt Nam: OMO đang lưu hành <span>· tỷ đồng</span>',null,'r7','đây là số tiền Ngân hàng Nhà nước đang cho hệ thống vay ngắn hạn. Cao là hệ thống đang cần hỗ trợ.'):''}
  ${card('Vốn nước ngoài vào Mỹ <span>· triệu USD mỗi tháng</span>',[[C.c1,'Cổ phiếu'],[C.c2,'Trái phiếu kho bạc']],'r8','cột dương là nước ngoài mua ròng. Số của Bộ Tài chính Mỹ, chậm khoảng 2 tháng.')}</div></section>
  <section class="m-sec"><div class="m-sech"><h2>Tỷ giá</h2></div><div class="m-card"><h3>USD/VND từ đầu năm <span>· đồng</span></h3>${lg([[C.c1,'Vietcombank bán ra',1],[C.c2,'Tỷ giá trung tâm',1]])}${cv('r9','t')}<p class="m-read"><b>Cách đọc:</b> đường đi lên là tiền Đồng yếu đi so với USD.</p></div></section>`;
  T.onSeg('s4',x=>{st.third=x;const y=scrollY;draw();scrollTo(0,y)});
  T.lines('r1',[{n:'Việt Nam',c:C.c1,s:polS('VN'),step:1},{n:'Mỹ',c:C.c2,s:polS('US')||[],step:1},{n:N[k],c:C.c3,s:polS(k)||[],step:1}],{u:'%',min:k==='JP'?-1:0,max:7});
  T.lines('r2',[{n:'Việt Nam',c:C.c1,s:W.y10.VN||[]},{n:'Mỹ',c:C.c2,s:W.y10.US||[]},...(W.y10[k]?[{n:N[k],c:C.c3,s:W.y10[k]}]:[])],{u:'%',from:W.y10.VN?.[0]?.[0]});
  const yr={'3T':.25,'1N':1,'2N':2,'5N':5,'10N':10,'15N':15,'30N':30},cx=t=>Math.log(t+1),cp=o=>(o?.p||[]).filter(x=>x[1]!=null).map(x=>({x:cx(yr[x[0]]),y:x[1]}));
  T.chart('r3',{type:'line',data:{datasets:[['Việt Nam',C.c1,W.curve.VN],['Mỹ',C.c2,W.curve.US]].map(([n,c,o])=>({label:n,data:cp(o),borderColor:c,backgroundColor:c,borderWidth:2,pointRadius:4,pointBorderColor:'#fff',pointBorderWidth:1.5}))},options:{parsing:false,interaction:{mode:'nearest',axis:'x',intersect:false},plugins:{tooltip:{callbacks:{title:t=>(v=>v<1?'3 tháng':v+' năm')(+(Math.exp(t[0].parsed.x)-1).toFixed(2)),label:t=>` ${t.dataset.label}: ${nf(t.parsed.y,2)}%`}}},scales:{x:{type:'linear',min:cx(0),max:cx(32),grid:{display:false},afterBuildTicks:a=>{a.ticks=(innerWidth<672?[.25,2,5,10,30]:[.25,2,5,10,15,30]).map(v=>({value:cx(v)}))},ticks:{callback:v=>(q=>q<1?'3 tháng':q+' năm')(Math.round((Math.exp(v)-1)*100)/100),maxRotation:0,autoSkipPadding:6}},y:{grid:{display:false},border:{display:false},ticks:{maxTicksLimit:5,callback:v=>nf(v,1)+'%'}}}}});
  T.lines('r4',[{n:'Việt Nam',c:C.c1,s:ib},{n:'Mỹ',c:C.c2,s:W.us.effr||[]}],{u:'%',from:ib[0]?.[0]});
  if(nl)T.lines('r5',[{n:'Thanh khoản ròng',c:C.c2,s:nl}],{d:0});if(W.us.m2)T.lines('r6',[{n:'M2',c:C.c2,s:W.us.m2}],{d:0});if(om.length>3)T.lines('r7',[{n:'OMO lưu hành',c:C.c1,s:om}],{d:0});
  const tq=tic.slice(-(innerWidth<672?8:13));T.chart('r8',{type:'bar',data:{labels:tq.map(x=>'T'+ +x[0].slice(5)+'/'+x[0].slice(2,4)),datasets:[{label:'Cổ phiếu',data:tq.map(x=>x[1]),backgroundColor:C.c1,borderRadius:3,maxBarThickness:16},{label:'Trái phiếu kho bạc',data:tq.map(x=>x[2]),backgroundColor:C.c2,borderRadius:3,maxBarThickness:16}]},options:{interaction:{mode:'index',intersect:false},plugins:{tooltip:{callbacks:{label:t=>` ${t.dataset.label}: ${sg(t.parsed.y)} triệu USD`}}},scales:{x:{grid:{display:false},ticks:{maxRotation:0,autoSkipPadding:6}},y:{grid:{display:false},border:{display:false},ticks:{maxTicksLimit:5,callback:v=>nf(v)}}}}});
  T.lines('r9',[{n:'Vietcombank bán ra',c:C.c1,s:fxv},{n:'Tỷ giá trung tâm',c:C.c2,s:fxc}],{d:0});links()}

function draw(){T.kill();chip();({tq:vTQ,vn:vVN,tg:vTG,ls:vLS})[st.tab]()}
/* chuỗi VN-Index dài để so với thế giới */
const long=await T.get('mk/vnindex.json');VS=long?.s||null;if(VS&&L&&L.d>last(VS)[0])VS=[...VS,[L.d,L.idx.p]];
const h=location.hash.slice(1).split('/');if(TABS.some(x=>x[0]===h[0])){st.tab=h[0];if(h[0]==='vn'&&['phien','nganh','ngoai','doanh'].includes(h[1]))st.vn=h[1]}
go(st.tab,st.tab==='vn'?st.vn:null,false);
T.foot('Nguồn: khớp lệnh, khối ngoại trong phiên từ bảng giá Vietcap; khối ngoại, tự doanh cuối ngày từ VNDirect (số HOSE công bố); lãi suất, OMO, tỷ giá Việt Nam từ Bàn làm việc đầu tư; lợi suất Việt Nam từ HNX; quốc tế từ Fed New York, Bộ Tài chính Mỹ, Bộ Tài chính Nhật, Ngân hàng Thanh toán Quốc tế, Sở Giao dịch Đài Loan, NSDL Ấn Độ, Naver Finance, East Money.'+(W.updated?` Số quốc tế lấy lúc ${new Date(W.updated).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit'})}.`:''));
/* tự làm mới trong phiên */
setInterval(async()=>{if(document.hidden||!T.inSession())return;const n=await T.live();if(n&&n.updated!==L?.updated){L=n;if(st.tab==='tq'||st.tab==='vn'){const y=scrollY;draw();scrollTo(0,y)}else chip()}},12e4);
})})();
