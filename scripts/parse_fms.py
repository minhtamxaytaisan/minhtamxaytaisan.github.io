# Đọc chữ trích từ báo cáo tháng (Phụ lục XXVI, TT98) của quỹ mở → danh mục cổ phiếu và cơ cấu tài sản
# python3 scripts/parse_fms.py <thư mục txt> <file json ra>
import re, sys, os, json

def num(s):
    s = s.strip()
    if s in ('-', ''): return 0.0
    return float(s.replace(',', ''))

def code_val(t, code):
    m = re.search(r'(?<![\d.])' + re.escape(code) + r'(?![\d.])\s+([\d,]+|-)(?=\s)', t)
    return num(m.group(1)) if m else None

ROW = re.compile(r'^\s*\d+\s+([A-Z][A-Z0-9]{2,9})\s+2246\.\d+\s+([\d,]+)\s+([\d,.]+)\s+([\d,]+)', re.M)

def parse(path):
    t = open(path, encoding='utf-8', errors='ignore').read()
    al = {k: code_val(t, c) for k, c in [('cash', '2203'), ('stock', '2205.1'), ('unlisted', '2205.2'), ('bond', '2205.3'), ('mm', '2205.4'), ('dep', '2205.5'), ('total', '2212')]}
    hold = {}
    for m in ROW.finditer(t):
        c = m.group(1)
        if c in hold: continue
        q, p, v = num(m.group(2)), num(m.group(3)), num(m.group(4))
        if q <= 0: continue
        hold[c] = [q, p, v]
    return al, hold

def main(src, out):
    res = {}
    for f in sorted(os.listdir(src)):
        m = re.match(r'([A-Z0-9-]+)_(\d{4}-\d{2})\.txt$', f)
        if not m: continue
        fund, mon = m.groups()
        al, hold = parse(os.path.join(src, f))
        if not al.get('total'):
            print('thiếu tổng tài sản', f); continue
        sv = sum(h[2] for h in hold.values())
        # kiểm tra: tổng giá trị cổ phiếu đọc được phải khớp mục 2205.1 (sai lệch < 3%)
        ok = al.get('stock') and abs(sv - al['stock']) / al['stock'] < .03 if al.get('stock') else sv == 0
        res.setdefault(fund, {})[mon] = {'al': al, 'h': hold, 'ok': bool(ok)}
        if not ok: print('lệch', f, round(sv / 1e9, 1), round((al.get('stock') or 0) / 1e9, 1), len(hold))
    json.dump(res, open(out, 'w'), ensure_ascii=False)
    for fund, d in res.items():
        print(fund, len(d), 'tháng', min(d), '→', max(d), 'đạt', sum(1 for x in d.values() if x['ok']))

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
