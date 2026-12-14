"""Exercise storage failures and two real tabs using the release page."""
import json
import sys
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

URL = Path(__file__).with_name('index.html').resolve().as_uri()
KEY = 'ferry.guiming.v1'


def action(page, name):
    page.locator(f'#folio [data-do="{name}"]').click()


def raw(page):
    return page.evaluate('key => localStorage.getItem(key)', KEY)


def seed(page, value):
    page.evaluate('([k,v]) => localStorage.setItem(k, v)', [KEY, value])
    page.reload()
    page.wait_for_selector('#folio.folio-home')


def backup(page):
    with page.expect_download() as download:
        action(page, 'export')
    return json.loads(download.value.path().read_bytes())


def upload(page, data):
    page.set_input_files('#backup', {'name': 'test.json', 'mimeType': 'application/json',
                                     'buffer': json.dumps(data).encode()})


def test():
    args = ['--use-angle=d3d11', '--enable-gpu', '--disable-software-rasterizer',
            '--force_high_performance_gpu', '--ignore-gpu-blocklist'] if sys.platform == 'win32' else []
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=args)
        context = browser.new_context(accept_downloads=True)

        def tab():
            page = context.new_page()
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.set_default_timeout(9000)
            page.goto(URL)
            page.wait_for_selector('#folio.folio-home')
            return page

        p = tab()
        assert raw(p) is None
        action(p, 'resume')
        action(p, 'start0')
        action(p, 'skip')
        expect(p.locator('.save')).to_have_text('已记入本机')
        action(p, 'map')
        action(p, 'bag')
        original = backup(p)
        assert original['story']['at'] == 'first'
        assert json.loads(raw(p)) == dict(original['story'], gear=original['gear'])

        q = tab()
        action(q, 'bag')
        upload(q, original)
        q.wait_for_selector('.folio-confirm')
        action(p, 'rank2')
        expect(q.locator('.save')).to_contain_text('其他页面')
        newer = raw(p)
        assert json.loads(newer)['diff'] == 2
        action(q, 'confirm')
        expect(q.locator('#notice')).to_contain_text('其他页面')
        action(q, 'rank1')
        assert backup(q)['story']['diff'] == 1 and raw(p) == newer
        action(q, 'home')
        action(q, 'free')
        q.keyboard.press('z')
        q.click('#landingBtn')
        action(q, 'bag')
        assert backup(q)['gear']['avatar'] != original['gear']['avatar']
        assert raw(p) == newer
        q.close()
        print('Stale import, difficulty and equipment protected. Tab-only export verified.', flush=True)

        # Hold the same lock until a real write times out, then release it.
        # A later write must succeed and the aborted request must stay aborted.
        if p.evaluate('!!navigator.locks'):
            p.evaluate("""key=>new Promise(ready=>{
              navigator.locks.request(key,()=>new Promise(release=>{
                window.releaseSaveLock=release;ready(true)
              }))
            })""", KEY)
            action(p, 'rank0')
            expect(p.locator('.save')).to_contain_text('本机未保存')
            assert raw(p) == newer and backup(p)['story']['diff'] == 0
            p.evaluate('window.releaseSaveLock()')
            action(p, 'rank2')
            expect(p.locator('.save')).to_have_text('已记入本机')
            assert raw(p) == newer
            print('Lock timeout, export and resumed writes verified.', flush=True)
        else:
            print('Web Locks unavailable. Only snapshot fallback exercised.', flush=True)

        p.evaluate("""k=>{
          const set=Storage.prototype.setItem;
          window.blocked=0;
          Storage.prototype.setItem=function(key,value){
            if(key===k){window.blocked++;throw new DOMException('quota','QuotaExceededError')}
            set.call(this,key,value)
          }
        }""", KEY)
        action(p, 'rank1')
        expect(p.locator('.save')).to_contain_text('本机未保存')
        upload(p, original)
        action(p, 'confirm')
        expect(p.locator('#notice')).to_contain_text('当前进度已保留')
        assert p.evaluate('window.blocked') == 2
        assert backup(p)['story']['diff'] == 1 and raw(p) == newer
        p.reload()
        action(p, 'bag')
        assert backup(p)['story']['diff'] == 2

        for stage, choices in [('echo', []), ('ended', [0]), ('intro', [0]*6), ('new', [1])]:
            upload(p, dict(original, story=dict(original['story'], at=stage, c=choices)))
            expect(p.locator('#notice')).to_contain_text('存档格式不符')
            assert raw(p) == newer
            p.evaluate("document.querySelector('#notice').innerText=''")
        print('Forced quota failures left prior checkpoint intact. Four impossible stages rejected.', flush=True)

        seed(p, '{invalid json')
        expect(p.locator('.save')).to_contain_text('原存档异常')
        action(p, 'bag')
        action(p, 'rank2')
        assert backup(p)['story']['diff'] == 2 and raw(p) == '{invalid json'
        upload(p, original)
        action(p, 'confirm')
        expect(p.locator('#notice')).to_contain_text('存档已恢复')
        assert json.loads(raw(p)) == dict(original['story'], gear=original['gear'])

        # A legacy game saved between the last choice and its ending must
        # resume from the map as well as from the title, even after reload.
        seed(p, json.dumps({'v': 1, 'at': 'echo', 'diff': 0, 'c': [0, 0, 1, 1, 1, 1]}))
        action(p, 'map')
        action(p, 'resume')
        action(p, 'sail')
        expect(p.locator('.save')).to_have_text('已记入本机')
        end = json.loads(raw(p))
        assert end['at'] == 'ended' and end['fragments'] == [2]
        p.reload()
        action(p, 'map')
        action(p, 'resume')
        expect(p.locator('.finale h2')).to_have_text('两岸相认')
        print('Confirmed recovery and legacy final choice → ending → reload passed.', flush=True)

        p.add_init_script("""Object.defineProperty(window,'localStorage',{get(){
           throw new DOMException('blocked','SecurityError')
        }})""")
        p.reload()
        expect(p.locator('.save')).to_contain_text('本机未保存')
        action(p, 'resume')
        action(p, 'start2')
        action(p, 'skip')
        action(p, 'map')
        action(p, 'bag')
        temp = backup(p)
        assert (temp['story']['at'], temp['story']['diff']) == ('first', 2)
        assert not errors, errors
        print('Storage disabled → playable + export verified. No page errors.')
        browser.close()


if __name__ == '__main__':
    test()
