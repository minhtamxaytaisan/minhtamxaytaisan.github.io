// Dữ liệu thị trường cho trang thi-truong.html → mk/market.json
// Nguồn: DNSE (VN-Index và nến 1 phút từng mã), VNDirect finfo (giá, vốn hoá, khối ngoại, tự doanh – số liệu HOSE),
// danh sách mã HOSE lấy từ SSI (mk/hose.json). Có khoá SSI (SSI_API_KEY/SSI_API_SECRET) thì đối chiếu tổng phiên với SSI.
import fs from 'node:fs';
const UA = { 'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131 Safari/537.36', accept: 'application/json' };
const V = 'https://api-finfo.vndirect.com.vn/v4/';
const DN = 'https://services.entrade.com.vn/chart-api/v2/ohlcs/';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function j(u, tries = 4) {
  for (let i = 0; i < tries; i++) {
    try { const r = await fetch(u, { headers: UA, signal: AbortSignal.timeout(40000) }); if (r.ok) return await r.json(); console.log('HTTP', r.status, u.slice(0, 140)); }
    catch (e) { console.log('ERR', e.message, u.slice(0, 140)); }
    await sleep(1500 * (i + 1));
  }
  return null;
}
async function pool(items, n, fn) { const out = new Array(items.length); let k = 0; await Promise.all(Array.from({ length: n }, async () => { while (k < items.length) { const i = k++; out[i] = await fn(items[i], i); } })); return out; }
const r1 = (x, d = 1) => Math.round(x * 10 ** d) / 10 ** d;
const B = 1e9;
const HOSE = new Set(JSON.parse(fs.readFileSync('mk/hose.json', 'utf8')).codes);
const vnDate = (sec) => new Date((sec + 7 * 3600) * 1000).toISOString().slice(0, 10);
const vnMin = (sec) => { const d = new Date((sec + 7 * 3600) * 1000); return d.getUTCHours() * 60 + d.getUTCMinutes(); };

// 1) Các phiên gần nhất + điểm đóng cửa VN-Index (DNSE, nến ngày)
const now = Math.floor(Date.now() / 1000);
const dayBars = await j(`${DN}index?from=${now - 70 * 86400}&to=${now}&symbol=VNINDEX&resolution=1D`);
if (!dayBars?.t?.length) throw new Error('Không lấy được VN-Index theo ngày');
const sess = dayBars.t.map((t, i) => ({ d: vnDate(t), c: dayBars.c[i], v: dayBars.v[i] }));
const N = 20; // tháng = 20 phiên
const last = sess.slice(-(N + 1)); // thêm 1 phiên trước để có điểm tham chiếu
const days = last.slice(1).map((s) => s.d);
const prevClose = Object.fromEntries(last.slice(1).map((s, i) => [s.d, last[i].c]));
const idxClose = Object.fromEntries(sess.map((s) => [s.d, s.c]));
const D0 = days.at(-1), D1 = days.at(-2);
console.log('phiên', days[0], '→', D0);

// 2) Giá từng mã theo phiên (VNDirect stock_prices) – lọc HOSE
const px = {};
await pool(days, 4, async (d) => {
  const r = await j(`${V}stock_prices?q=date:${d}~type:STOCK&size=1500&fields=code,basicPrice,close,nmValue,nmVolume,floor`);
  px[d] = {}; for (const x of r?.data || []) if (HOSE.has(x.code)) px[d][x.code] = x;
  console.log('giá', d, Object.keys(px[d]).length);
});

// 3) Số cổ phiếu lưu hành ≈ vốn hoá ÷ giá đóng cửa ngày vốn hoá (VNDirect ratios 51003)
const codes = [...HOSE];
const shares = {};
const caps = await pool(Array.from({ length: Math.ceil(codes.length / 40) }, (_, i) => codes.slice(i * 40, i * 40 + 40)), 4, (g) =>
  j(`${V}ratios/latest?filter=itemCode:51003&where=code:${g.join(',')}&order=reportDate&fields=code,value,reportDate`));
const pxByCode = (c, d) => px[d]?.[c];
for (const r of caps) for (const x of r?.data || []) {
  const p = pxByCode(x.code, x.reportDate)?.close ?? pxByCode(x.code, D0)?.close;
  if (p && x.value) shares[x.code] = x.value / (p * 1000);
}
console.log('số mã có vốn hoá', Object.keys(shares).length);

// 4) Mức tác động lên VN-Index từng phiên: (giá − tham chiếu) × KL lưu hành ÷ hệ số chia
const imp = {}; const check = {};
for (const d of days) {
  const P = px[d]; let cap = 0;
  for (const c in P) if (shares[c] && P[c].basicPrice) cap += P[c].basicPrice * shares[c];
  const div = cap / prevClose[d]; let sum = 0; imp[d] = {};
  for (const c in P) if (shares[c] && P[c].basicPrice && P[c].close) { const v = ((P[c].close - P[c].basicPrice) * shares[c]) / div; imp[d][c] = v; sum += v; }
  check[d] = { calc: r1(sum, 2), real: r1(idxClose[d] - prevClose[d], 2) };
}
console.log('đối chiếu điểm', JSON.stringify(check));

// 5) Khối ngoại và tự doanh theo mã
const fr = {}, pr = {};
await pool(days, 3, async (d) => {
  const a = await j(`${V}foreigns?q=tradingDate:${d}~type:STOCK&size=1500&fields=code,buyVal,sellVal,netVal`);
  fr[d] = {}; for (const x of a?.data || []) if (HOSE.has(x.code)) fr[d][x.code] = [x.buyVal, x.sellVal, x.netVal];
  const b = await j(`${V}proprietary_trading?q=date:${d}~type:STOCK&size=1500&fields=code,buyingVal,sellingVal,netVal`);
  pr[d] = {}; for (const x of b?.data || []) if (HOSE.has(x.code)) pr[d][x.code] = [x.buyingVal, x.sellingVal, x.netVal];
  console.log('ngoại/tự doanh', d, Object.keys(fr[d]).length, Object.keys(pr[d]).length);
});

const per = { d: days.slice(-1), w: days.slice(-5), m: days };
function topBy(src, ds, k = 10, f = (v) => v) {
  const s = {}; for (const d of ds) for (const c in src[d] || {}) s[c] = (s[c] || 0) + f(src[d][c]);
  const arr = Object.entries(s).filter(([, v]) => v);
  const up = arr.filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, k);
  const dn = arr.filter(([, v]) => v < 0).sort((a, b) => a[1] - b[1]).slice(0, k);
  return { up, dn };
}
const pct = (c, ds) => { const a = px[ds[0]]?.[c]?.basicPrice, b = px[ds.at(-1)]?.[c]?.close; return a && b ? r1((b / a - 1) * 100, 2) : null; };
const out = { updated: new Date().toISOString(), asof: D0, prev: D1, sessions: days, impact: {}, foreign: {}, prop: {}, check };
for (const [k, ds] of Object.entries(per)) {
  const t = topBy(imp, ds); const fx = (a) => a.map(([c, v]) => [c, r1(v, 2), pct(c, ds)]);
  out.impact[k] = { from: ds[0], to: ds.at(-1), up: fx(t.up), dn: fx(t.dn), total: r1(idxClose[ds.at(-1)] - prevClose[ds[0]], 2) };
  for (const [name, src] of [['foreign', fr], ['prop', pr]]) {
    const t2 = topBy(src, ds, 10, (v) => v[2]);
    const gv = (c, i) => ds.reduce((s, d) => s + (src[d]?.[c]?.[i] || 0), 0);
    const fz = (a) => a.map(([c, v]) => [c, r1(v / B, 1), r1(gv(c, 0) / B, 1), r1(gv(c, 1) / B, 1)]);
    out[name][k] = { from: ds[0], to: ds.at(-1), buy: fz(t2.up), sell: fz(t2.dn) };
  }
}

// 6) Diễn biến VN-Index trong phiên (nến 1 phút DNSE) – phiên mới nhất
const ib = await j(`${DN}index?from=${now - 8 * 86400}&to=${now}&symbol=VNINDEX&resolution=1`);
const intr = { d: D0, ref: prevClose[D0], t: [], c: [] };
ib?.t?.forEach((t, i) => { if (vnDate(t) === D0) { intr.t.push(vnMin(t)); intr.c.push(ib.c[i]); } });
out.intraday = intr;

// 7) Thanh khoản khớp lệnh luỹ kế trong phiên: cộng nến 1 phút của từng mã HOSE (phiên mới nhất và phiên trước)
const liq = { [D0]: new Float64Array(400), [D1]: new Float64Array(400) };
const actives = [...new Set([...Object.keys(px[D0] || {}), ...Object.keys(px[D1] || {})])].filter((c) => (px[D0]?.[c]?.nmValue || 0) + (px[D1]?.[c]?.nmValue || 0) > 0);
let unit = null;
await pool(actives, 10, async (c) => {
  const r = await j(`${DN}stock?from=${now - 8 * 86400}&to=${now}&symbol=${c}&resolution=1`, 3);
  r?.t?.forEach((t, i) => { const d = vnDate(t); if (!liq[d]) return; const m = vnMin(t) - 540; if (m < 0 || m >= 400) return; liq[d][m] += r.v[i] * r.c[i]; });
});
const tot = (d) => Object.values(px[d] || {}).reduce((s, x) => s + (x.nmValue || 0), 0);
const raw0 = liq[D0].reduce((a, b) => a + b, 0);
unit = raw0 ? tot(D0) / raw0 : 1; // DNSE trả giá theo nghìn đồng → hệ số ~1000
console.log('hệ số đơn vị', unit, 'tổng DNSE', raw0, 'tổng khớp', tot(D0));
const cum = (arr) => { const t = [], v = []; let s = 0; for (let m = 0; m < 400; m++) { if (!arr[m]) continue; s += arr[m]; t.push(m + 540); v.push(r1((s * unit) / B, 0)); } return { t, v }; };
out.liquidity = { d: D0, prev: D1, now: cum(liq[D0]), before: cum(liq[D1]), tot: r1(tot(D0) / B, 0), totPrev: r1(tot(D1) / B, 0) };
out.liquidity.pct = out.liquidity.totPrev ? r1((out.liquidity.tot / out.liquidity.totPrev - 1) * 100, 1) : null;
out.liqHist = days.map((d) => [d, r1(tot(d) / B, 0)]);

// 8) Thống kê toàn thị trường HOSE theo ngày: khối ngoại (từ 2018), tự doanh (từ 2022)
const fm = await j(`${V}foreigns?q=code:VNINDEX&sort=tradingDate:desc&size=3000&fields=tradingDate,buyVal,sellVal,netVal`);
out.foreignMkt = (fm?.data || []).filter((x) => x.tradingDate <= D0).map((x) => [x.tradingDate, r1(x.buyVal / B, 1), r1(x.sellVal / B, 1), r1(x.netVal / B, 1)]).reverse();
const pm = await j(`${V}proprietary_trading?q=code:VNINDEX&sort=date:desc&size=3000&fields=date,buyingVal,sellingVal,netVal`);
out.propMkt = (pm?.data || []).filter((x) => x.date <= D0).map((x) => [x.date, r1(x.buyingVal / B, 1), r1(x.sellingVal / B, 1), r1(x.netVal / B, 1)]).reverse();

// 9) Đối chiếu với SSI nếu có khoá
if (process.env.SSI_API_KEY && process.env.SSI_API_SECRET) {
  try {
    const t = await (await fetch('https://api.ssi.com.vn/api/v3/auth/token', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ apiKey: process.env.SSI_API_KEY, apiSecret: process.env.SSI_API_SECRET }) })).json();
    const tok = t.accessToken || t.data?.accessToken;
    if (tok) {
      const s = await (await fetch(`https://api.ssi.com.vn/api/v3/data/indexSummary?index=VNINDEX&tradingDate=${D0.replaceAll('-', '/')}`, { headers: { authorization: 'Bearer ' + tok } })).json();
      out.ssi = s?.data || s; console.log('SSI', JSON.stringify(out.ssi).slice(0, 400));
    }
  } catch (e) { console.log('SSI lỗi', e.message); }
}

out.src = 'Danh sách mã HOSE: SSI. Diễn biến chỉ số và khớp lệnh từng phút: DNSE. Giá, vốn hoá, khối ngoại, tự doanh: VNDirect (số liệu HOSE công bố).';
fs.writeFileSync('mk/market.json', JSON.stringify(out));
// Chuỗi VN-Index khoảng 13 tháng để so với chỉ số thế giới
try { const yb = await j(`${DN}index?from=${now - 400 * 86400}&to=${now}&symbol=VNINDEX&resolution=1D`); if (yb?.t?.length > 100) fs.writeFileSync('mk/vnindex.json', JSON.stringify({ s: yb.t.map((t, i) => [vnDate(t), yb.c[i]]) })); } catch (e) { console.log('chuỗi dài lỗi', e.message); }
console.log('xong', D0, (fs.statSync('mk/market.json').size / 1024).toFixed(0), 'KB');

// 10) Định giá VN-Index: điểm từ 2000 (DNSE), P/E và P/B theo ngày (VNDirect, có từ 15/12/2017). Nguồn lỗi thì giữ file cũ.
try {
  const vb = await j(`${DN}index?from=946684800&to=${now}&symbol=VNINDEX&resolution=1D`);
  const pe = await j(`${V}ratios?q=code:VNINDEX~itemCode:81007&sort=reportDate:asc&size=10000&fields=reportDate,value`);
  const pb = await j(`${V}ratios?q=code:VNINDEX~itemCode:81013&sort=reportDate:asc&size=10000&fields=reportDate,value`);
  if (vb?.t?.length > 4000 && pe?.data?.length > 1000 && pb?.data?.length > 1000) {
    const val = { updated: new Date().toISOString(), idx: vb.t.map((t, i) => [vnDate(t), r1(vb.c[i], 2)]), pe: pe.data.map((x) => [x.reportDate, r1(x.value, 2)]), pb: pb.data.map((x) => [x.reportDate, r1(x.value, 3)]), src: 'Điểm VN-Index: DNSE. P/E, P/B: VNDirect.' };
    fs.writeFileSync('mk/valuation.json', JSON.stringify(val));
    console.log('định giá', val.idx[0], val.idx.at(-1), val.pe.length, val.pe.at(-1), val.pb.at(-1));
  } else console.log('định giá thiếu', vb?.t?.length, pe?.data?.length, pb?.data?.length);
} catch (e) { console.log('định giá lỗi', e.message); }
