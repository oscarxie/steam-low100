"""Run after npm run build. Serve only dist under a simulated GitHub project path."""
import os
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright, expect

os.chdir(Path(__file__).resolve().parents[1])
Path('.cache').mkdir(exist_ok=True)
class Site(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, '.js':'text/javascript'}
    def do_GET(self):
        if not urlsplit(self.path).path.startswith('/test-repo/'):
            return self.send_error(404)
        self.path = self.path[len('/test-repo'):]
        return super().do_GET()

    def log_message(self, *args):
        pass

server = ThreadingHTTPServer(('127.0.0.1', 0), lambda *args: Site(*args, directory='dist'))
threading.Thread(target=server.serve_forever, daemon=True).start()

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=p.chromium.executable_path)
    page = browser.new_page(viewport={'width':1366, 'height':768})
    errors=[]
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('response', lambda r: errors.append(r.url) if r.status>=400 else None)
    page.set_default_timeout(5000)
    page.goto(f'http://127.0.0.1:{server.server_port}/test-repo/',wait_until='networkidle')
    def btn(name):
        return page.get_by_role('button',name=name,exact=True)
    articles=page.locator('article')
    def snap(name):
        page.evaluate('document.fonts.ready')
        page.wait_for_timeout(450)
        page.screenshot(path='.cache/'+name+'.jpg',quality=88)
    expect(articles).to_have_count(100)
    snap('compact')
    for i in range(5):
        btn('下一款').click()
        page.wait_for_timeout(150)
    expect(page.locator('h1')).to_contain_text('2077')
    btn('查看详情').click()
    expect(page.locator('.chart svg').first).to_be_visible()
    btn('下一张截图').click()
    expect(page.locator('.gallery>span')).to_have_text('2 / 3')
    page.locator('dialog .favorite').click()
    page.locator('dialog').evaluate('(d)=>d.scrollTop=d.scrollHeight')
    snap('prices')
    page.keyboard.press('Escape')
    page.reload(wait_until='networkidle')
    page.locator('.wishlist').click()
    expect(articles).to_have_count(1)
    expect(page.locator('.summary')).to_contain_text('¥89.4')
    btn('必玩 TOP 10').click()
    expect(articles).to_have_count(10)
    btn('发现游戏').click()
    page.locator('.search input').fill('rdr2')
    expect(articles).to_have_count(1)
    btn('清除搜索').click()
    btn('筛选').click()
    btn('黑五新史低').click()
    expect(articles).to_have_count(15)
    btn('重置所有条件').click()
    page.locator('select').select_option(label='史低价从低到高')
    expect(articles.first).to_contain_text('¥5.8')
    btn('多人合作').click()
    assert 0<articles.count()<100
    btn('全部').click()
    btn('随机发现').click()
    btn('关闭').click()
    btn('价格统计').click()
    btn('现价快照').click()
    expect(page.locator('.hist')).to_have_count(6)
    btn('关闭').click()
    btn('预算选购').click()
    btn('按史低价').click()
    page.locator('form input').fill('100')
    btn('生成组合').click()
    assert 0 < sum(float(v[1:]) for v in page.locator('.pick b').all_text_contents()) <= 100.001
    btn('全部加入心愿单').click()
    assert articles.count()>1
    btn('发现游戏').click()
    for width in [320,375,390,700,820,1024,1280,1920]:
        page.set_viewport_size({'width':width,'height':880})
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),width
    page.set_viewport_size({'width':390,'height':844})
    btn('导航菜单').click()
    btn('必玩 TOP 10').click()
    expect(articles).to_have_count(10)
    page.locator('article .stretched').first.click()
    expect(page.get_by_role('dialog')).to_be_visible()
    btn('关闭').click()
    assert not errors,errors[:5]
    print('PASS: subpath, assets, gallery, search, filters, sorting, persistence, budget, charts and mobile')
    browser.close()
server.shutdown()

