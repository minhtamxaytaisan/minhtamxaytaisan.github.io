// Quỹ mở Việt Nam → mk/funds.json (bản mới nhất) và mk/funds-hist.json (mỗi kỳ báo cáo một bản để so mua/bán).
// Nguồn: Fmarket (số liệu do các công ty quản lý quỹ công bố hằng tháng). Nguồn lỗi thì giữ file cũ.
import fs from 'node:fs';
const H = { 'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131 Safari/537.36', accept: 'application/json', 'content-type': 'application/json', origin: 'https://fmarket.vn', referer: 'https://fmarket.vn/' };
const F = 'https://api.fmarket.vn/res/';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function j(u, b, tries = 3) { for (let i = 0; i < tries; i++) { try { const r = await fetch(u, { method: b ? 'POST' : 'GET', headers: H, body: b ? JSON.stringify(b) : undefined, signal: AbortSignal.timeout(40000) }); if (r.ok) return await r.json(); console.log('HTTP', r.status, u); } catch (e) { console.log('ERR', e.message, u); } await sleep(1500 * (i + 1)); } return null; }
const r1 = (x, d = 2) => (x == null ? null : Math.round(x * 10 ** d) / 10 ** d);
const list = await j(F + 'products/filter', { types: ['NEW_FUND', 'TRADING_FUND'], issuerIds: [], sortOrder: 'DESC', sortField: 'navTo6Months', page: 1, pageSize: 200, isIpo: false, fundAssetTypes: [], bondRemainPeriods: [], searchField: '', isBuyByReward: false, thirdAppIds: [] });
const rows = list?.data?.rows || [];
if (rows.length < 30) { console.log('danh sách quỹ thiếu', rows.length); process.exit(0); }
const out = [];
for (let i = 0; i < rows.length; i += 4) {
  const part = await Promise.all(rows.slice(i, i + 4).map((r) => j(F + 'products/' + r.id)));
  for (const p of part) {
    const d = p?.data; if (!d) continue;
    const t = d.dataFundAssetType?.name || '';
    const kind = /MMF/i.test(t) ? 'mmf' : /trái phiếu/i.test(t) ? 'bond' : /cân bằng/i.test(t) ? 'bal' : /cổ phiếu/i.test(t) ? 'stock' : 'other';
    const n = d.productNavChange || {};
    const rt = d.fundReport?.reportTime || d.productAssetHoldingList?.[0]?.reportTime;
    out.push({
      c: d.shortName, name: d.name, mgr: d.owner?.shortName, kind, nav: r1(d.nav, 2), since: d.firstIssueAt ? new Date(d.firstIssueAt + 7 * 36e5).toISOString().slice(0, 10) : null,
      aum: d.fundReport?.totalAssetValue ? r1(d.fundReport.totalAssetValue / 1e9, 1) : null,
      rep: rt ? new Date(rt + 7 * 36e5).toISOString().slice(0, 10) : null, mon: d.productFund?.updateAssetHoldingTime || null,
      r: { m1: n.navTo1Months, m3: n.navTo3Months, m6: n.navTo6Months, ytd: n.navToLastYear, y1: n.navTo12Months, y3: n.navTo36Months },
      al: (d.productAssetHoldingList || []).map((a) => [a.assetType?.code, a.assetType?.name, r1(a.assetPercent, 2)]),
      top: (d.productTopHoldingList || []).map((h) => [h.stockCode, r1(h.netAssetPercent, 2), h.volume, h.assetValue ? r1(h.assetValue / 1e9, 2) : null, h.price, h.industry]),
      bond: (d.productTopHoldingBondList || []).map((h) => [h.stockCode, r1(h.netAssetPercent, 2), h.industry]),
      ind: (d.productIndustriesHoldingList || []).map((x) => [x.industry, r1(x.assetPercent, 2)]),
    });
  }
  await sleep(300);
}
console.log('số quỹ', out.length, 'kỳ', [...new Set(out.map((f) => f.mon))].join(','));
if (out.length < 30) process.exit(0);
fs.writeFileSync('mk/funds.json', JSON.stringify({ updated: new Date().toISOString(), src: 'Fmarket (số liệu do công ty quản lý quỹ công bố)', funds: out }));
// lưu bản theo kỳ báo cáo của từng quỹ
let hist = {}; try { hist = JSON.parse(fs.readFileSync('mk/funds-hist.json', 'utf8')); } catch {}
let add = 0;
for (const f of out) {
  if (!f.mon) continue; const h = (hist[f.c] = hist[f.c] || {});
  if (!h[f.mon]) add++;
  h[f.mon] = { aum: f.aum, nav: f.nav, al: f.al.map((a) => [a[0], a[2]]), top: f.top.map((t) => [t[0], t[1], t[2]]) };
  const ks = Object.keys(h).sort((a, b) => (a.split('/').reverse().join('') < b.split('/').reverse().join('') ? -1 : 1));
  while (ks.length > 36) delete h[ks.shift()];
}
fs.writeFileSync('mk/funds-hist.json', JSON.stringify(hist));
console.log('thêm kỳ mới', add);
