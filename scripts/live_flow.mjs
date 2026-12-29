// Dòng tiền TRONG PHIÊN sàn HOSE: cứ 2 phút lấy bảng giá một lần → nhánh so-lieu-trong-phien, file live.json
// Nguồn: bảng giá Vietcap (giá trị khớp lệnh, khối ngoại, số mã tăng/giảm). Chạy sáng tới 11:33, chiều tới 15:06.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const ONCE = process.argv.includes('--once'), OUT = process.env.LIVE_DIR || '/tmp/live', EVERY = 120e3;
const UA = { 'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131 Safari/537.36', 'content-type': 'application/json' };
const API = 'https://trading.vietcap.com.vn/api/price/';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vn = () => new Date(Date.now() + 7 * 36e5); const day = () => vn().toISOString().slice(0, 10); const min = () => vn().getUTCHours() * 60 + vn().getUTCMinutes();
const j = async (p, b) => { const r = await fetch(API + p, { method: b ? 'POST' : 'GET', headers: UA, body: b ? JSON.stringify(b) : undefined, signal: AbortSignal.timeout(20000) }); const t = await r.text(); if (!r.ok || !t) throw new Error(`HTTP ${r.status} len ${t.length} ${p}`); return JSON.parse(t); };
const r1 = (x, d = 1) => Math.round(x * 10 ** d) / 10 ** d;
const secOf = {}; try { for (const f of fs.readdirSync('data/px')) { const d = JSON.parse(fs.readFileSync('data/px/' + f, 'utf8')); const n = d.ind || ({ bank: 'Ngân hàng', sec: 'Chứng khoán' })[d.g]; if (d.s && n) secOf[d.s] = n; } } catch {}
console.log('mã có ngành', Object.keys(secOf).length);
fs.mkdirSync(OUT, { recursive: true }); const FN = OUT + '/live.json';
let prev = null; try { prev = JSON.parse(fs.readFileSync(FN, 'utf8')); } catch {}
let codes = null;
async function snap() {
  if (!codes) { codes = (await j('symbols/getByGroup?group=HOSE')).map((x) => x.symbol).filter((s) => /^[A-Z0-9]{3}$/.test(s)); console.log('mã HOSE', codes.length); }
  const [ix, ...parts] = await Promise.all([j('marketIndex/getList', { symbols: ['VNINDEX', 'VN30'] }), ...Array.from({ length: Math.ceil(codes.length / 150) }, (_, i) => j('symbols/getList', { symbols: codes.slice(i * 150, i * 150 + 150) }))]);
  const VN = ix.find((x) => x.symbol === 'VNINDEX'), V30 = ix.find((x) => x.symbol === 'VN30'); const d = VN.time.slice(0, 10);
  const rows = parts.flat().map((x) => { const m = x.matchPrice || {}, l = x.listingInfo || {}; if (l.stockType !== 'STOCK' || (l.tradingDate && l.tradingDate !== d)) return null; const ref = m.referencePrice || l.refPrice, p = m.matchPrice || ref; return { s: l.symbol, v: (m.accumulatedValue || 0) / 1e3, c: ref ? (p / ref - 1) * 100 : 0, fb: (m.foreignBuyValue || 0) / 1e9, fs: (m.foreignSellValue || 0) / 1e9 }; }).filter(Boolean);
  const sum = (f) => rows.reduce((a, x) => a + f(x), 0); const val = sum((x) => x.v), fb = sum((x) => x.fb), fs_ = sum((x) => x.fs);
  const top = (f, n = 10) => rows.map((x) => [x.s, r1(f(x), 1), r1(x.c, 2)]).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, n);
  const S = {}; for (const x of rows) { const n = secOf[x.s]; if (!n) continue; const g = (S[n] ||= { n, v: 0, w: 0, f: 0, up: 0, dn: 0, t: [] }); g.v += x.v; g.w += x.c * x.v; g.f += x.fb - x.fs; if (x.c > 0) g.up++; else if (x.c < 0) g.dn++; g.t.push([x.s, r1(x.v, 1), r1(x.c, 2)]); }
  const sectors = Object.values(S).map((g) => ({ n: g.n, v: r1(g.v), c: g.v ? r1(g.w / g.v, 2) : 0, f: r1(g.f), up: g.up, dn: g.dn, t: g.t.sort((a, b) => b[1] - a[1]).slice(0, 5) })).sort((a, b) => b.v - a.v);
  const t = new Date(Date.parse(VN.time) + 7 * 36e5); const mm = Math.min(t.getUTCHours() * 60 + t.getUTCMinutes(), 900);
  const ser = prev?.d === d ? prev.ser.filter((x) => x[0] < mm) : []; ser.push([mm, VN.price, r1(val, 0), r1(fb - fs_, 1)]);
  const o = { updated: new Date().toISOString(), d, m: mm, idx: { p: VN.price, ref: VN.refPrice, ch: r1(VN.change, 2), pc: r1(VN.changePercent, 2), all: r1(VN.totalValue / 1e3, 0), up: VN.totalStockIncrease, dn: VN.totalStockDecline, eq: VN.totalStockNoChange, ce: VN.totalStockCeiling, fl: VN.totalStockFloor, v30: V30 && [V30.price, r1(V30.changePercent, 2)] }, val: r1(val, 0), f: { b: r1(fb), s: r1(fs_), n: r1(fb - fs_), buy: top((x) => x.fb - x.fs), sell: top((x) => x.fs - x.fb).map((x) => [x[0], -x[1], x[2]]) }, top: top((x) => x.v), sectors, ser, src: 'Bảng giá Vietcap' };
  prev = o; fs.writeFileSync(FN, JSON.stringify(o)); return o;
}
let pushed = '';
function push() { const g = (...a) => execFileSync('git', ['-C', OUT, ...a], { stdio: 'pipe' }).toString(); const body = JSON.stringify({ ...prev, updated: 0 }); if (body === pushed) return; g('add', 'live.json'); try { g('commit', '--amend', '-q', '-m', 'Số liệu trong phiên ' + prev.d); } catch { return; } g('push', '-q', '-f', 'origin', 'HEAD:so-lieu-trong-phien'); pushed = body; }
if (ONCE) { const o = await snap(); console.log(JSON.stringify({ ...o, sectors: o.sectors.slice(0, 4) }).slice(0, 3500)); push(); process.exit(0); }
const END = min() < 685 ? 693 : 906; if (min() >= 906) { console.log('đã hết phiên'); process.exit(0); }
while (min() < 540 || (min() > 693 && min() < 777)) await sleep(30e3);
let bad = 0;
while (min() <= END) { const t0 = Date.now(); try { const o = await snap(); if (o.d !== day()) { console.log('hôm nay không có phiên hoặc chưa mở', o.d); if (min() > 580) break; } else { push(); console.log(vn().toISOString().slice(11, 16), o.idx.p, o.val, o.f.n); } bad = 0; } catch (e) { console.log('LỖI', e.message); if (++bad > 15) process.exit(1); } await sleep(Math.max(5e3, EVERY - (Date.now() - t0))); }
