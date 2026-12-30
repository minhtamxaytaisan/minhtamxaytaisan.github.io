// Từ chữ báo cáo tháng (out/txt) → mk/fund-holdings.json: danh mục từng tháng, mua/bán so tháng trước, giá vốn ước tính.
// Giá vốn ước tính: tháng nào quỹ mua thêm thì coi như mua ở giá bình quân (theo khối lượng) của tháng đó; bán bớt thì giá vốn giữ nguyên.
// Số cổ phiếu được quy đổi theo chia tách, cổ tức cổ phiếu (hệ số giá điều chỉnh của VNDirect) để không tính nhầm thành mua.
import fs from 'node:fs';
const SRC = (process.argv[2] || 'out') + '/txt';
const UA = { 'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131 Safari/537.36', accept: 'application/json' };
const r1 = (x, d = 1) => (x == null ? null : Math.round(x * 10 ** d) / 10 ** d);
const num = (s) => (s === '-' || !s ? 0 : +s.replace(/,/g, ''));
const codeVal = (t, c) => { const m = t.match(new RegExp('(?<![\\d.])' + c.replace('.', '\\.') + '(?![\\d.])\\s+([\\d,]+|-)(?=\\s)')); return m ? num(m[1]) : null; };
const ROW = /^\s*\d+\s+([A-Z][A-Z0-9]{2,9})\s+2246\.\d+\s+([\d,]+)\s+([\d,.]+)\s+([\d,]+)/gm;
const KIND = { VLGF: 'stock', SSISCA: 'stock', EVESG: 'stock', ENF: 'bal', VESAF: 'stock', VEOF: 'stock', VMEEF: 'stock', VIBF: 'bal' };
const NAME = { VLGF: 'SSIAM', SSISCA: 'SSIAM', EVESG: 'Eastspring', ENF: 'Eastspring', VESAF: 'VinaCapital', VEOF: 'VinaCapital', VMEEF: 'VinaCapital', VIBF: 'VinaCapital' };

const F = {};
for (const f of fs.existsSync(SRC) ? fs.readdirSync(SRC) : []) {
  const m = f.match(/^([A-Z0-9-]+)_(\d{4}-\d{2})\.txt$/); if (!m) continue;
  const t = fs.readFileSync(SRC + '/' + f, 'utf8');
  const al = { cash: codeVal(t, '2203'), stock: codeVal(t, '2205.1'), bond: codeVal(t, '2205.3'), mm: codeVal(t, '2205.4'), dep: codeVal(t, '2205.5'), total: codeVal(t, '2212') };
  if (!al.total) { console.log('thiếu tổng tài sản', f); continue; }
  const h = {}; for (const x of t.matchAll(ROW)) { if (h[x[1]]) continue; const q = num(x[2]); if (q > 0) h[x[1]] = [q, num(x[3]), num(x[4])]; }
  const sv = Object.values(h).reduce((s, x) => s + x[2], 0);
  if (al.stock && Math.abs(sv - al.stock) / al.stock > 0.03) { console.log('lệch, bỏ', f, sv, al.stock); continue; }
  (F[m[1]] = F[m[1]] || {})[m[2]] = { al, h };
}
const codes = [...new Set(Object.values(F).flatMap((d) => Object.values(d).flatMap((x) => Object.keys(x.h))))];
console.log('quỹ', Object.keys(F).length, 'mã', codes.length);
if (!codes.length) process.exit(0);

// Giá theo tháng (VNDirect): bình quân theo khối lượng, giá điều chỉnh; hệ số điều chỉnh cuối tháng; giá mới nhất
const firstMon = Object.values(F).flatMap((d) => Object.keys(d)).sort()[0];
const PX = {};
async function getPx(c) {
  for (let i = 0; i < 3; i++) { try { const r = await fetch(`https://api-finfo.vndirect.com.vn/v4/stock_prices?q=code:${c}~date:gte:${firstMon}-01&sort=date:asc&size=1000&fields=date,close,adClose,adAverage,average,nmVolume`, { headers: UA, signal: AbortSignal.timeout(30000) }); if (r.ok) return (await r.json()).data || []; } catch {} await new Promise((s) => setTimeout(s, 1500)); }
  return [];
}
for (let i = 0; i < codes.length; i += 6) await Promise.all(codes.slice(i, i + 6).map(async (c) => {
  const rows = await getPx(c); const mo = {};
  for (const x of rows) { const k = x.date.slice(0, 7); const o = (mo[k] = mo[k] || { v: 0, w: 0, f: 1 }); const v = x.nmVolume || 0; o.v += v; o.w += (x.adAverage || x.adClose) * v; o.f = x.adClose ? x.close / x.adClose : 1; o.last = x.adClose; }
  const last = rows.at(-1);
  PX[c] = { m: Object.fromEntries(Object.entries(mo).map(([k, o]) => [k, { vw: o.v ? o.w / o.v : o.last, f: o.f }])), now: last ? last.adClose : null, d: last?.date };
}));

const out = { updated: new Date().toISOString(), note: 'Giá vốn là ước tính của Minh Tâm từ số cổ phiếu quỹ báo cáo cuối mỗi tháng và giá bình quân tháng đó.', funds: {}, flow: {} };
for (const [f, d] of Object.entries(F)) {
  const ms = Object.keys(d).sort(); const pos = {}; const series = [];
  for (const mon of ms) {
    const { al, h } = d[mon];
    const adjQ = (c, q) => q * ((PX[c]?.m[mon]?.f) || 1); // quy về số cổ phiếu tương đương hôm nay
    const seen = new Set();
    let buy = 0, sell = 0;
    for (const [c, [q]] of Object.entries(h)) {
      const qa = adjQ(c, q), p = pos[c], vw = PX[c]?.m[mon]?.vw;
      seen.add(c);
      if (!p) { pos[c] = { q: qa, cost: vw || null, since: mon }; if (series.length && vw) buy += qa * vw * 1000; continue; }
      const dq = qa - p.q;
      if (dq > 0 && vw) { p.cost = p.cost ? (p.cost * p.q + dq * vw) / qa : vw; buy += dq * vw * 1000; }
      else if (dq < 0 && vw) sell += -dq * vw * 1000;
      p.q = qa;
    }
    for (const c of Object.keys(pos)) if (!seen.has(c)) { const vw = PX[c]?.m[mon]?.vw; if (vw) sell += pos[c].q * vw * 1000; delete pos[c]; }
    const T = al.total;
    series.push([mon, r1((al.stock || 0) / T * 100), r1(((al.cash || 0) + (al.dep || 0) + (al.mm || 0)) / T * 100), r1((al.bond || 0) / T * 100), r1(T / 1e9), series.length ? r1(buy / 1e9) : null, series.length ? r1(sell / 1e9) : null]);
    const fl = (out.flow[mon] = out.flow[mon] || { buy: 0, sell: 0, n: 0, stock: 0, cash: 0, total: 0 });
    if (series.length > 1) { fl.buy += buy / 1e9; fl.sell += sell / 1e9; fl.n++; }
    fl.stock += (al.stock || 0) / 1e9; fl.cash += ((al.cash || 0) + (al.dep || 0) + (al.mm || 0)) / 1e9; fl.total += T / 1e9;
  }
  const lm = ms.at(-1), pm = ms.at(-2), H = d[lm].h, P = pm ? d[pm].h : {};
  const hold = Object.entries(H).sort((a, b) => b[1][2] - a[1][2]).map(([c, [q, p, v]]) => {
    const pq = P[c]?.[0] ?? 0, cost = pos[c]?.cost, now = PX[c]?.now;
    // giá vốn và giá hiện tại đều là giá điều chỉnh (nghìn đồng)
    return [c, q, q - pq, r1(v / 1e9, 1), r1(v / d[lm].al.total * 100, 2), cost ? r1(cost * 1000, -1) : null, now ? r1(now * 1000, -1) : null, cost && now ? r1((now / cost - 1) * 100, 1) : null, pos[c]?.since || null];
  });
  const gone = Object.keys(P).filter((c) => !H[c]).map((c) => [c, P[c][0]]);
  out.funds[f] = { mgr: NAME[f] || '', kind: KIND[f] || 'stock', from: ms[0], last: lm, prev: pm || null, series, hold, gone, px: PX[hold[0]?.[0]]?.d || null };
}
// Tỷ trọng gộp: chỉ tính từ tháng mọi quỹ đã có số; tháng quỹ nào thiếu báo cáo thì dùng số tháng gần nhất trước đó của quỹ ấy
{ const start = Object.values(out.funds).map((x) => x.from).sort().at(-1); const all = Object.keys(out.flow).sort().filter((m) => m >= start);
  for (const m of all) { const x = out.flow[m]; x.stock = 0; x.cash = 0; x.total = 0;
    for (const f of Object.values(out.funds)) { const s = f.series.filter((r) => r[0] <= m).at(-1); if (!s) continue; x.stock += s[1] * s[4] / 100; x.cash += s[2] * s[4] / 100; x.total += s[4]; } }
  for (const m of Object.keys(out.flow)) if (m < start) delete out.flow[m]; }
for (const k of Object.keys(out.flow)) { const x = out.flow[k]; for (const z of ['buy', 'sell', 'stock', 'cash', 'total']) x[z] = r1(x[z]); }
fs.writeFileSync('mk/fund-holdings.json', JSON.stringify(out));
console.log('ghi xong', Object.entries(out.funds).map(([f, x]) => `${f} ${x.from}→${x.last} ${x.hold.length} mã`).join(' | '));
