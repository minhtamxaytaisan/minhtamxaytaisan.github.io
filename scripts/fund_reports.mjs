// Tải báo cáo tháng (Phụ lục XXVI – báo cáo hoạt động của quỹ) của các quỹ mở → chữ trong out/txt/<QUỸ>_<YYYY-MM>.txt
// Chỉ tải tháng chưa có. Nguồn: trang của từng công ty quản lý quỹ.
import fs from 'node:fs'; import { execSync } from 'node:child_process';
const UA = { 'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131 Safari/537.36', 'accept-language': 'vi-VN,vi;q=0.9' };
const OUT = process.argv[2] || 'out'; fs.mkdirSync(OUT + '/txt', { recursive: true });
const have = new Set(fs.readdirSync(OUT + '/txt'));
const months = []; { const d = new Date(); for (let i = 1; i <= 25; i++) { const x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - i, 1)); months.push([x.getUTCFullYear(), x.getUTCMonth() + 1]); } }
const key = (f, y, m) => `${f}_${y}-${String(m).padStart(2, '0')}.txt`;
let got = 0;
async function save(f, y, m, url) {
  const k = key(f, y, m); if (have.has(k)) return true;
  try { const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(60000) }); if (!r.ok) return false; const b = Buffer.from(await r.arrayBuffer()); if (b.slice(0, 4).toString() !== '%PDF') return false;
    fs.writeFileSync('/tmp/x.pdf', b); execSync(`pdftotext -layout /tmp/x.pdf "${OUT}/txt/${k}"`); have.add(k); got++; fs.appendFileSync(OUT + '/nguon.tsv', `${k}\t${url}\n`); console.log('tải', k); return true; } catch (e) { console.log('lỗi', k, e.message); return false; }
}
async function html(u) { try { const r = await fetch(u, { headers: UA, signal: AbortSignal.timeout(60000) }); return r.ok ? await r.text() : ''; } catch { return ''; } }
// SSIAM: trang quỹ liệt kê mọi file; lấy file có FMS + tháng/năm
for (const [f, p] of [['VLGF', 'thong-tin-chung-quy-vlgf'], ['SSISCA', 'thong-tin-chung-quy-ssi-sca']]) {
  const t = await html('https://ssiam.com.vn/' + p);
  const ls = [...new Set([...t.matchAll(/href="([^"]+\.pdf)"/gi)].map((m) => m[1]))].filter((x) => /fms|form.?working/i.test(decodeURIComponent(x)));
  console.log(f, 'số file FMS', ls.length);
  for (const x of ls) { const s = decodeURIComponent(x); const m = s.match(/(?:Thang|T)[ _-]?(\d{1,2})[ _.-]?(20\d{2})/i); if (!m) continue; const y = +m[2], mo = +m[1]; if (!months.some((z) => z[0] === y && z[1] === mo)) continue; await save(f, y, mo, new URL(x, 'https://ssiam.com.vn/').href); }
}
// Eastspring: đường dẫn theo mẫu
for (const f of ['EVESG', 'ENF']) for (const [y, m] of months) {
  const tag = String(m).padStart(2, '0') + y; if (have.has(key(f, y, m))) continue;
  for (const sub of ['', y + '/', (y + 1) + '/']) if (await save(f, y, m, `https://www.eastspring.com/docs/librariesprovider21/financial-reports-documents/${sub}${f.toLowerCase()}_fms_form_working_thang_${tag}.pdf`)) break;
}

// VinaCapital: không có trang liệt kê công khai → thử tên file theo mẫu họ dùng (ngày công bố 1–14 tháng sau)
for (const f of ['VESAF', 'VEOF', 'VMEEF', 'VIBF']) for (const [y, m] of months) {
  if (have.has(key(f, y, m))) continue;
  const mm = String(m).padStart(2, '0'), ny = m === 12 ? y + 1 : y, nm = String(m === 12 ? 1 : m + 1).padStart(2, '0');
  const cands = [];
  for (let d = 1; d <= 14; d++) { const dd = `${ny}${nm}${String(d).padStart(2, '0')}`;
    for (const host of ['https://vinacapital.com', 'https://wm.vinacapital.com']) for (const nmf of [`${dd}-${f}-FMS-Form-Working-Thang-${mm}-${y}-Ky-so-for-filing.pdf`, `${dd}-${f}-FMS-Form-Working-Thang-${mm}-${y}-Ky-so.pdf`, `${dd}-${f}-FMS-Form-Working-Thang-${mm}-${y}.pdf`]) cands.push(`${host}/wp-content/uploads/${ny}/${nm}/${nmf}`); }
  let hit = null;
  for (let i = 0; i < cands.length && !hit; i += 12) {
    const r = await Promise.all(cands.slice(i, i + 12).map(async (u) => { try { const x = await fetch(u, { method: 'HEAD', headers: UA, signal: AbortSignal.timeout(20000) }); return x.ok && /pdf/.test(x.headers.get('content-type') || '') ? u : null; } catch { return null; } }));
    hit = r.find(Boolean);
  }
  if (hit) await save(f, y, m, hit); else console.log('không thấy', f, y, mm);
}
console.log('tải mới', got, 'tổng', have.size);
