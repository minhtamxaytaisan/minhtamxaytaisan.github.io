// Dòng tiền toàn cầu, lãi suất, lợi suất trái phiếu → mk/world.json (chạy vài lần mỗi ngày)
// Nguồn nào lỗi thì GIỮ số cũ của nguồn đó, không điền số thay thế.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const F = 'mk/world.json';
const UA = { 'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36', 'accept-language': 'en-US,en;q=0.9' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(u, o = {}, tries = 3) {
  let e0; for (let i = 0; i < tries; i++) {
    try { const r = await fetch(u, { ...o, headers: { ...UA, ...o.headers }, signal: AbortSignal.timeout(o.ms || 45000) }); if (r.ok) return Buffer.from(await r.arrayBuffer()); e0 = new Error('HTTP ' + r.status); } catch (e) { e0 = e; }
    await sleep(1500 * (i + 1));
  } throw e0;
}
const js = async (u, o, t) => JSON.parse((await get(u, o, t)).toString());
const num = (s) => { const x = parseFloat(String(s ?? '').replace(/[,\s+]/g, '')); return Number.isFinite(x) ? x : null; };
const r = (x, d = 1) => Math.round(x * 10 ** d) / 10 ** d;
const old = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F, 'utf8')) : {};
const W = { idx: {}, ff: {}, policy: {}, y10: {}, curve: {}, us: {}, ok: {}, ...old };
const st = {};
async function part(name, fn) { try { await fn(); W.ok[name] = new Date().toISOString(); st[name] = 'ok'; } catch (e) { st[name] = 'LỖI ' + String(e.message).slice(0, 160); } console.log(name, st[name]); }
const today = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
const addD = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
const wd = (d) => { const k = new Date(d).getUTCDay(); return k > 0 && k < 6; };
const lastDays = (n) => { const a = []; for (let i = 0; a.length < n; i++) { const d = addD(today, -i); if (wd(d)) a.push(d); } return a.reverse(); };
const merge = (a, b, keep = 270) => { const m = new Map((a || []).map((x) => [x[0], x])); for (const x of b) m.set(x[0], x); return [...m.values()].sort((x, y) => (x[0] < y[0] ? -1 : 1)).slice(-keep); };
const monday = (d) => { const k = (new Date(d).getUTCDay() + 6) % 7; return addD(d, -k); };

await part('fx', async () => { const j = await js('https://open.er-api.com/v6/latest/USD'); W.fx = { d: new Date(j.time_last_update_unix * 1000).toISOString().slice(0, 10), ...Object.fromEntries(['VND', 'JPY', 'KRW', 'TWD', 'INR', 'HKD', 'CNY'].map((k) => [k, j.rates[k]])) }; });

// Chỉ số các thị trường lớn (Naver Finance, giá đóng cửa)
const IDX = { US: ['.INX', 'S&P 500'], NQ: ['.IXIC', 'Nasdaq'], JP: ['.N225', 'Nikkei 225'], CN: ['.SSEC', 'Shanghai'], HK: ['.HSI', 'Hang Seng'], TW: ['.TWII', 'Taiwan'], IN: ['.BSESN', 'Sensex'] };
for (const [k, [code, n]] of Object.entries(IDX)) await part('idx ' + k, async () => {
  const out = []; for (let p = 1; p <= (W.idx[k]?.s?.length > 200 ? 1 : 5); p++) { const a = await js(`https://api.stock.naver.com/index/${code}/price?page=${p}&pageSize=60`); if (!a.length) break; for (const x of a) out.push([x.localTradedAt.slice(0, 10), num(x.closePrice)]); await sleep(250); }
  if (!out.length) throw new Error('trống'); W.idx[k] = { n, s: merge(W.idx[k]?.s, out) };
});
await part('idx KR', async () => { const out = []; for (let p = 1; p <= (W.idx.KR?.s?.length > 200 ? 1 : 5); p++) { const a = await js(`https://m.stock.naver.com/api/index/KOSPI/price?page=${p}&pageSize=60`); if (!a.length) break; for (const x of a) out.push([x.localTradedAt.slice(0, 10), num(x.closePrice)]); await sleep(250); } W.idx.KR = { n: 'KOSPI', s: merge(W.idx.KR?.s, out) }; });

// Khối ngoại Hàn Quốc theo ngày (tỷ won → 100 triệu won/đơn vị)
await part('ff KR', async () => {
  const have = new Set((W.ff.KR?.s || []).slice(0, -2).map((x) => x[0])); const out = [];
  const trade = new Set((W.idx.KR?.s || []).map((x) => x[0]));
  for (const d of lastDays(130)) { if (have.has(d) || (trade.size && !trade.has(d))) continue; const j = await js(`https://m.stock.naver.com/api/index/KOSPI/trend?bizdate=${d.replaceAll('-', '')}`); if (j.bizdate === d.replaceAll('-', '') && num(j.foreignValue) != null) out.push([d, num(j.foreignValue)]); await sleep(200); }
  W.ff.KR = { cur: 'KRW', unit: 1e8, freq: 'd', s: merge(W.ff.KR?.s, out) }; if (!W.ff.KR.s.length) throw new Error('trống');
});
// Khối ngoại Đài Loan (Sở Giao dịch Đài Loan)
await part('ff TW', async () => {
  const have = new Set((W.ff.TW?.s || []).map((x) => x[0])); const trade = new Set((W.idx.TW?.s || []).map((x) => x[0])); const out = []; let err = 0;
  for (const d of lastDays(130)) { if (have.has(d) || (trade.size && !trade.has(d))) continue;
    try { const j = await js(`https://www.twse.com.tw/rwd/en/fund/BFI82U?response=json&dayDate=${d.replaceAll('-', '')}&type=day`, {}, 2); const x = (j.data || []).find((q) => /^Foreign Investors include/i.test(q[0])); if (x && j.date === d.replaceAll('-', '')) out.push([d, num(x[3]) / 1e6]); } catch (e) { if (++err > 4) break; }
    await sleep(2600); }
  W.ff.TW = { cur: 'TWD', unit: 1e6, freq: 'd', s: merge(W.ff.TW?.s, out) }; if (!W.ff.TW.s.length) throw new Error('trống');
});
// Khối ngoại Ấn Độ (NSDL, cổ phiếu, triệu USD do NSDL quy đổi)
const nsdl = (h) => { const s = h.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]+>/g, '|').replace(/&nbsp;/g, ' ').replace(/[\s|]*\|[\s|]*/g, '|'); const d = s.match(/Daily Trends in FPI Investments on (\d{2})-(\w{3})-(\d{4})/); const eq = s.match(/\|Equity\|Stock Exchange\|[\s\S]*?Sub-total\|([^|]+)\|([^|]+)\|([^|]+)\|([^|]+)\|/); if (!d || !eq) return null; const mo = 'JanFebMarAprMayJunJulAugSepOctNovDec'.indexOf(d[2]) / 3 + 1; const v = eq[4].trim(); const n = num(v.replace(/[()]/g, '')); return n == null ? null : [`${d[3]}-${String(mo).padStart(2, '0')}-${d[1]}`, v.startsWith('(') ? -n : n]; };
await part('ff IN', async () => {
  const x = nsdl((await get('https://www.fpi.nsdl.co.in/web/Reports/Latest.aspx')).toString()); if (!x) throw new Error('không đọc được'); const out = [x];
  try { const have = new Set((W.ff.IN?.s || []).map((q) => q[0])); const base = 'https://www.fpi.nsdl.co.in/web/Reports/Archive.aspx'; const pg = (await get(base)).toString(); const hid = Object.fromEntries([...pg.matchAll(/<input type="hidden" name="([^"]+)"[^>]*?value="([^"]*)"/g)].map((m) => [m[1], m[2]])); const btn = pg.match(/<input type="submit" name="([^"]+)" value="([^"]*)"/); let bad = 0;
    for (const d of lastDays(65)) { if (have.has(d) || d === x[0]) continue; const [y, m, q] = d.split('-'); const ds = `${q}-${'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[m - 1]}-${y}`; const b = new URLSearchParams({ ...hid, txtDate: ds, hdnDate: ds, ...(btn ? { [btn[1]]: btn[2] } : {}) }); const z = nsdl((await get(base, { method: 'POST', body: b, headers: { 'content-type': 'application/x-www-form-urlencoded' } }, 1)).toString()); if (z && z[0] === d) { out.push(z); bad = 0; } else if (++bad > 6) break; await sleep(400); }
  } catch (e) { console.log('  lưu trữ Ấn Độ:', e.message); }
  W.ff.IN = { cur: 'USD', unit: 1e6, freq: 'd', s: merge(W.ff.IN?.s, out) };
});
// Nhật Bản: nhà đầu tư nước ngoài mua ròng cổ phiếu theo tuần; người Nhật mua ròng trái phiếu dài hạn nước ngoài (Bộ Tài chính Nhật)
await part('ff JP', async () => {
  const t = new TextDecoder('shift_jis').decode(await get('https://www.mof.go.jp/policy/international_policy/reference/itn_transactions_in_securities/week.csv'));
  const cells = (l) => [...l.matchAll(/("([^"]*)"|[^,]*)(,|$)/g)].map((m) => m[2] ?? m[1]); const eq = [], bd = [];
  for (const l of t.split(/\r?\n/)) { const c = cells(l); const m = c[0].normalize('NFKC').replace(/\s/g, '').match(/^(\d{4})\.(\d+)\.(\d+)[~〜～](?:(\d{4})\.)?(\d+)\.(\d+)$/); if (!m) continue; const y = m[4] ? +m[4] : +m[1] + (+m[5] < +m[2] ? 1 : 0); const d = `${y}-${m[5].padStart(2, '0')}-${m[6].padStart(2, '0')}`; if (num(c[14]) == null) continue; eq.push([d, num(c[14])]); bd.push([d, num(c[6])]); }
  if (eq.length < 100) throw new Error('đọc được ' + eq.length + ' tuần'); W.ff.JP = { cur: 'JPY', unit: 1e8, freq: 'w', s: eq.slice(-110) }; W.jpOut = { cur: 'JPY', unit: 1e8, freq: 'w', s: bd.slice(-110) };
});
// Trung Quốc: dòng tiền đại lục sang Hồng Kông (ròng) và giá trị giao dịch chiều vào đại lục (không còn công bố số ròng)
await part('ff CN', async () => {
  const q = async (t) => (await js(`https://datacenter-web.eastmoney.com/api/data/v1/get?reportName=RPT_MUTUAL_DEAL_HISTORY&columns=TRADE_DATE,NET_DEAL_AMT,DEAL_AMT&source=WEB&client=WEB&filter=${encodeURIComponent(`(MUTUAL_TYPE="${t}")`)}&sortColumns=TRADE_DATE&sortTypes=-1&pageSize=250&pageNumber=1`)).result.data;
  const s = (await q('006')).filter((x) => x.NET_DEAL_AMT != null).map((x) => [x.TRADE_DATE.slice(0, 10), r(x.NET_DEAL_AMT, 1)]).reverse(); const n = (await q('005')).filter((x) => x.DEAL_AMT != null).map((x) => [x.TRADE_DATE.slice(0, 10), r(x.DEAL_AMT, 0)]).reverse();
  W.ff.HK = { cur: 'HKD', unit: 1e6, freq: 'd', s }; W.cnNorth = { cur: 'CNY', unit: 1e6, freq: 'd', s: n };
});
// Mỹ: vốn nước ngoài mua ròng cổ phiếu và trái phiếu kho bạc Mỹ theo tháng (Bộ Tài chính Mỹ – TIC)
await part('ff US', async () => {
  const t = (await get('https://ticdata.treasury.gov/resource-center/data-chart-center/tic/Documents/slt_table1.txt')).toString(); const a = [];
  for (const l of t.split(/\r?\n/)) { const c = l.split('\t'); if (c[1] === '99996' && /^\d{4}-\d{2}$/.test(c[2])) a.push([c[2], num(c[16]), num(c[7]), num(c[4])]); }
  if (a.length < 12) throw new Error('trống'); a.sort((x, y) => (x[0] < y[0] ? -1 : 1)); W.ff.US = { cur: 'USD', unit: 1e6, freq: 'm', s: a.slice(-37) };
});

// Lãi suất điều hành
await part('policy US', async () => { const a = (await js(`https://markets.newyorkfed.org/api/rates/unsecured/effr/search.json?startDate=2022-01-01&endDate=${today}`)).refRates.reverse(); const o = []; for (const x of a) if (!o.length || o.at(-1)[1] !== x.targetRateTo) o.push([x.effectiveDate, x.targetRateTo]); W.policy.US = { s: o, last: a.at(-1).effectiveDate }; W.us.effr = a.slice(-270).map((x) => [x.effectiveDate, x.percentRate]); });
await part('policy BIS', async () => {
  fs.mkdirSync('/tmp/bis', { recursive: true }); fs.writeFileSync('/tmp/bis/a.zip', await get('https://data.bis.org/static/bulk/WS_CBPOL_csv_flat.zip', { ms: 120000 })); execFileSync('unzip', ['-o', '-q', '/tmp/bis/a.zip', '-d', '/tmp/bis']); const f = fs.readdirSync('/tmp/bis').find((x) => x.endsWith('.csv')); const L = fs.readFileSync('/tmp/bis/' + f, 'utf8').split(/\r?\n/); const cells = (l) => [...l.matchAll(/("([^"]*)"|[^,]*)(,|$)/g)].map((m) => m[2] ?? m[1]); const H = cells(L[0]); const ix = (k) => H.findIndex((h) => h.split(':')[0].trim() === k); const iF = ix('FREQ'), iA = ix('REF_AREA'), iT = ix('TIME_PERIOD'), iV = ix('OBS_VALUE'); const M = { JP: 'JP', CN: 'CN', KR: 'KR', IN: 'IN', XM: 'EU' }; const g = {};
  for (const l of L) { if (!/JP|CN|KR|IN|XM/.test(l)) continue; const c = cells(l); if ((c[iF] || '').split(':')[0] !== 'D') continue; const k = M[(c[iA] || '').split(':')[0]]; const v = num(c[iV]); if (!k || v == null || c[iT] < '2022-01-01') continue; (g[k] ||= []).push([c[iT], v]); }
  if (!g.JP) throw new Error('không thấy cột: ' + H.slice(0, 8).join('|')); for (const k in g) { g[k].sort((x, y) => (x[0] < y[0] ? -1 : 1)); const o = []; for (const x of g[k]) if (!o.length || o.at(-1)[1] !== x[1]) o.push(x); W.policy[k] = { s: o, last: g[k].at(-1)[0] }; }
});
// Lợi suất trái phiếu
await part('y10 US', async () => { const Y = +today.slice(0, 4), a = []; for (const y of [Y - 1, Y]) { let t; try { t = (await get(`https://home.treasury.gov/resource-center/data-chart-center/interest-rates/daily-treasury-rates.csv/${y}/all?type=daily_treasury_yield_curve&field_tdr_date_value=${y}&page&_format=csv`)).toString(); } catch (e) { if (y === Y) continue; throw e; } const L = t.trim().split(/\r?\n/), H = L[0].replaceAll('"', '').split(','); const i = (k) => H.indexOf(k); for (const l of L.slice(1)) { const c = l.split(','); const [m, d, yy] = c[0].split('/'); if (!yy) continue; a.push([`${yy}-${m}-${d}`, num(c[i('10 Yr')]), num(c[i('2 Yr')]), num(c[i('3 Mo')]), num(c[i('5 Yr')]), num(c[i('30 Yr')])]); } } if (a.length < 50) throw new Error('trống'); a.sort((x, y) => (x[0] < y[0] ? -1 : 1)); W.y10.US = a.slice(-270).map((x) => [x[0], x[1]]); W.us.y2 = a.slice(-270).map((x) => [x[0], x[2]]); const z = a.at(-1); W.curve.US = { d: z[0], p: [['3T', z[3]], ['2N', z[2]], ['5N', z[4]], ['10N', z[1]], ['30N', z[5]]] }; });
for (const k of ['JP', 'CN', 'KR']) await part('y10 ' + k, async () => { const out = []; for (let p = 1; p <= (W.y10[k]?.length > 200 ? 1 : 5); p++) { const j = await js(`https://m.stock.naver.com/front-api/marketIndex/prices?category=bond&reutersCode=${k}10YT=RR&page=${p}&pageSize=60`); if (!j.result?.length) break; for (const x of j.result) out.push([x.localTradedAt.slice(0, 10), num(x.closePrice)]); await sleep(250); } if (!out.length) throw new Error('trống'); W.y10[k] = merge(W.y10[k], out); });
// Việt Nam: đường cong lợi suất TPCP của HNX
await part('y10 VN', async () => {
  const have = new Set((W.y10.VN || []).map((x) => x[0])); const want = [...new Set([...lastDays(262).filter((d, i, a) => new Date(d).getUTCDay() === 5 || i >= a.length - 10)])].filter((d) => !have.has(d) || d >= addD(today, -4)); const out = []; let smp = '';
  for (const d of want) { const [y, m, q] = d.split('-'); const h = (await get('https://hnx.vn/ModuleReportBonds/Bond_YieldCurve/SearchAndNextPageYieldCurveData', { method: 'POST', body: `pDate=${encodeURIComponent(`${q}/${m}/${y}`)}`, headers: { 'content-type': 'application/x-www-form-urlencoded; charset=UTF-8', 'x-requested-with': 'XMLHttpRequest', referer: 'https://hnx.vn/vi-vn/trai-phieu/duong-cong-loi-suat.html' } }, 2)).toString(); const tx = h.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]+>/g, '|').replace(/&nbsp;/g, ' ').replace(/[\s|]*\|[\s|]*/g, '|'); smp = tx;
    const g = (n) => { const z = tx.match(new RegExp(`\\|${n} năm\\|([\\d.,]+)(?:\\|([\\d.,]+))?(?:\\|([\\d.,]+))?`)); return z ? z.slice(1).map((v) => (v ? parseFloat(v.replace(',', '.')) : null)) : null; }; const t10 = g(10); if (t10) out.push([d, t10, g(1), g(2), g(5), g(15), g(30)]); await sleep(300); }
  console.log('  mẫu HNX:', smp.slice(0, 700)); W._hnx = out.slice(-2);
  if (!out.length) throw new Error('không đọc được'); const pick = (v) => (v ? v.filter((x) => x != null).at(-1) : null); W.y10.VN = merge(W.y10.VN, out.map((x) => [x[0], pick(x[1])])); const z = out.at(-1); W.curve.VN = { d: z[0], p: [['1N', pick(z[2])], ['2N', pick(z[3])], ['5N', pick(z[4])], ['10N', pick(z[1])], ['15N', pick(z[5])], ['30N', pick(z[6])]] };
});
// Thanh khoản hệ thống Mỹ
await part('us rrp', async () => { const a = (await js(`https://markets.newyorkfed.org/api/rp/reverserepo/propositions/search.json?startDate=${addD(today, -400)}`)).repo.operations; const m = {}; for (const x of a) m[x.operationDate] = (m[x.operationDate] || 0) + (x.totalAmtAccepted || 0); W.us.rrp = Object.entries(m).map(([d, v]) => [d, r(v / 1e9, 2)]).sort((x, y) => (x[0] < y[0] ? -1 : 1)).slice(-270); });
await part('us tga', async () => { const a = (await js(`https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v1/accounting/dts/operating_cash_balance?filter=account_type:eq:${encodeURIComponent('Treasury General Account (TGA) Closing Balance')},record_date:gte:${addD(today, -400)}&sort=record_date&page%5Bsize%5D=400&fields=record_date,open_today_bal`)).data; W.us.tga = a.map((x) => [x.record_date, r(num(x.open_today_bal) / 1e3, 1)]).filter((x) => x[1] != null); if (!W.us.tga.length) throw new Error('trống'); });
for (const [k, id, div] of [['fed', 'WALCL', 1e3], ['m2', 'M2SL', 1]]) await part('us ' + k, async () => { const t = (await get(`https://fred.stlouisfed.org/graph/fredgraph.csv?id=${id}&cosd=2024-01-01`, { headers: { origin: 'https://minhtamxaytaisan.github.io', 'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36' }, ms: 40000 }, 3)).toString(); W.us[k] = t.trim().split(/\r?\n/).slice(1).map((l) => l.split(',')).filter((x) => x[0] >= '2024-01-01' && num(x[1]) != null).map((x) => [x[0], r(num(x[1]) / div, 1)]); });

W.updated = new Date().toISOString(); W.st = st;
fs.writeFileSync(F, JSON.stringify(W)); console.log('xong', (fs.statSync(F).size / 1024).toFixed(0), 'KB', JSON.stringify(st));
if (Object.values(st).filter((x) => x === 'ok').length < 8) process.exit(1);
