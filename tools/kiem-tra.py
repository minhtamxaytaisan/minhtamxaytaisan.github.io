"""Chụp thật từng trang ở 3 cỡ màn hình và báo lỗi: tràn ngang, chữ bị cắt, chữ quá nhỏ, nút dưới 44px, lỗi chạy.
Dùng: python3 tools/kiem-tra.py [trang ...]  → ảnh ở /tmp/kiem-tra/  (cần node, playwright)"""
import sys,re,asyncio,os,subprocess,json,threading,functools,http.server
from playwright.async_api import async_playwright
ROOT='/tmp/kiem-tra/node_modules/'
REPO=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT='/tmp/kiem-tra/'
def css(fam,pkg,ws):
    o=''
    for w in ws:
        for sub,rng in (('vietnamese','U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB'),('latin','U+0000-00FF,U+2000-206F,U+2212,U+2190-2199')):
            f=f'{ROOT}@fontsource/{pkg}/files/{pkg}-{sub}-{w}-normal.woff2'
            if os.path.exists(f): o+=f"@font-face{{font-family:'{fam}';font-weight:{w};src:url(https://f.local/{pkg}/files/{pkg}-{sub}-{w}-normal.woff2) format('woff2');unicode-range:{rng}}}"
    return o
CSS=css('Be Vietnam Pro','be-vietnam-pro',[400,500,600,700,800,900])+css('Poppins','poppins',[500,600,700])
SIZES={'mobile':(390,844),'tablet':(820,1180),'desktop':(1440,900)}
async def route(r):
    u=r.request.url
    if 'localhost' in u: return await r.continue_()
    if 'fonts.googleapis' in u: return await r.fulfill(body=CSS,content_type='text/css')
    if 'f.local' in u: return await r.fulfill(path=ROOT+'@fontsource/'+u.split('f.local/')[1],headers={'access-control-allow-origin':'*','content-type':'font/woff2'})
    if 'chart.umd' in u or 'chart.js' in u.lower(): return await r.fulfill(path=ROOT+'chart.js/dist/chart.umd.js',content_type='text/javascript')
    if 'lightweight-charts' in u: return await r.fulfill(path=ROOT+'lightweight-charts/dist/lightweight-charts.standalone.production.js',content_type='text/javascript')
    if 'so-lieu-trong-phien' in u: 
        p=OUT+'live.json'
        return await r.fulfill(path=p,content_type='application/json',headers={'access-control-allow-origin':'*'}) if os.path.exists(p) else await r.abort()
    await r.abort()
CHECK='''()=>{const o=[],W=document.documentElement.clientWidth;if(document.documentElement.scrollWidth>W+1)o.push('TRÀN NGANG trang '+document.documentElement.scrollWidth+'>'+W);
const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!='hidden'&&s.opacity!='0'};
document.querySelectorAll('a,button,input,select,summary').forEach(e=>{if(!vis(e))return;const r=e.getBoundingClientRect();if(r.height<44&&getComputedStyle(e).display!='inline'&&W<1056)o.push('NÚT THẤP '+Math.round(r.height)+'px: '+(e.innerText||e.id||e.className||'').toString().trim().slice(0,30))});
document.querySelectorAll('h1,h2,h3,h4,p,b,small,span,td,button,a').forEach(e=>{if(!vis(e))return;const r=e.getBoundingClientRect();let p=e.parentElement,sc=false;while(p){const ox=getComputedStyle(p).overflowX;if(ox!='visible'){sc=true;break}p=p.parentElement}if(!sc&&r.right>W+2)o.push('CHỮ RA NGOÀI: '+e.innerText.slice(0,40));if(e.scrollWidth>e.clientWidth+2&&e.clientWidth>0&&getComputedStyle(e).overflow=='hidden'&&getComputedStyle(e).textOverflow!='ellipsis')o.push('CHỮ BỊ CẮT: '+e.innerText.slice(0,40));if(parseFloat(getComputedStyle(e).fontSize)<11.5&&e.innerText&&e.children.length==0)o.push('CHỮ NHỎ '+getComputedStyle(e).fontSize+': '+e.innerText.slice(0,30))});
return [...new Set(o)].slice(0,40)}'''
async def main(page,out,sizes,js=None,full=True,wait=1500):
    bad=0
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for s in sizes:
            w,h=SIZES[s];c=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=s!='desktop',locale='vi-VN',timezone_id='Asia/Ho_Chi_Minh')
            await c.route('**/*',route)
            await c.add_init_script("try{sessionStorage.setItem('mtxts_pw',"+json.dumps(os.environ.get('MTXTS_PW',''))+")}catch(e){}")
            g=await c.new_page();er=[]
            g.on('pageerror',lambda e:er.append(str(e)[:300]))
            await g.goto('http://localhost:8123/'+page);await g.wait_for_timeout(wait)
            if js: await g.evaluate(js);await g.wait_for_timeout(700)
            if full:
                await g.evaluate("async()=>{for(let y=0;y<document.body.scrollHeight;y+=600){scrollTo({top:y,behavior:'instant'});await new Promise(r=>setTimeout(r,60))}scrollTo({top:0,behavior:'instant'})}");await g.wait_for_timeout(500)
            loi=[x for x in await g.evaluate(CHECK) if 'tv-attr' not in x];bad+=len(loi)+len(er)
            print('ĐẠT ' if not loi and not er else 'LỖI ',page,s,*er,*loi,sep='\n   ' if loi or er else ' ')
            await g.screenshot(path=f'{out}-{s}.png',full_page=full)
        await b.close()
    return bad

ALL=['index.html','thi-truong.html#phien','thi-truong.html#tacdong','thi-truong.html#tin','thi-truong.html#nganh','dong-tien.html#tq','dong-tien.html#vn/phien','dong-tien.html#vn/nganh','dong-tien.html#vn/ngoai','dong-tien.html#vn/doanh','dong-tien.html#tg','dong-tien.html#ls','bai-viet.html','bai-viet.html#thanh-khoan-va-gia','nguoi-moi.html','cong-cu.html','ngan-hang.html','chung-khoan.html','bds-dan-dung.html','bds-kcn.html','ban-lam-viec/']
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True)
    if not os.path.exists(ROOT+'chart.js'): subprocess.run('npm init -y >/dev/null && npm i --silent @fontsource/be-vietnam-pro @fontsource/poppins chart.js@4.4.1 lightweight-charts@4',shell=True,cwd=OUT,check=True)
    r=subprocess.run(['git','-C',REPO,'fetch','-q','origin','so-lieu-trong-phien'])
    if r.returncode==0: open(OUT+'live.json','wb').write(subprocess.run(['git','-C',REPO,'show','FETCH_HEAD:live.json'],capture_output=True).stdout)
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self,*a): pass
    srv=http.server.ThreadingHTTPServer(('localhost',8123),functools.partial(H,directory=REPO));threading.Thread(target=srv.serve_forever,daemon=True).start()
    n=0
    for p in (sys.argv[1:] or ALL): n+=asyncio.run(main(p,OUT+re.sub(r'[^a-z0-9]+','-',p.replace('.html','')).strip('-'),list(SIZES)))
    print('\nTổng lỗi:',n);sys.exit(1 if n else 0)
