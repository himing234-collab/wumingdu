"""Test checkpoint recovery and backup portability in the standalone release."""
import json
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright, expect


def test():
    url = (Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).with_name("index.html")).resolve().as_uri()
    args = ['--use-angle=d3d11','--enable-gpu','--disable-software-rasterizer',
            '--force_high_performance_gpu','--ignore-gpu-blocklist'] if sys.platform=='win32' else []
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=args)

        def fresh_page():
            page = browser.new_page(viewport={'width':1366, 'height':768}, accept_downloads=True)
            page.set_default_timeout(6500)
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.on('console', lambda m: errors.append(m.text[:350]) if m.type=='error' else None)
            page.goto(url)
            page.wait_for_selector('#folio.folio-home')
            assert page.evaluate("typeof window.qa==='undefined'")
            return page

        def action(name):
            p.click('#folio [data-do="' + name + '"]')

        def enter():
            expect(p.locator('#folio .act h2')).to_have_text('两岸呼灯')
            expect(p.locator('#folio footer')).to_contain_text('听雨')
            action('play')
            expect(p.locator('#stage.campaign #questName')).to_be_visible()
            expect(p.locator('#questName')).to_have_text('两岸呼灯')
            expect(p.locator('#landingBtn')).to_have_text('渡程')

        def export_data():
            with p.expect_download() as download:
                action('export')
            return download.value.path().read_bytes()

        def upload(raw):
            with p.expect_file_chooser() as fc:
                action('import')
            fc.value.set_files({'name':'ferry.json', 'mimeType':'application/json', 'buffer':raw})

        def verify_gear():
            expect(p.locator('#activeBlade')).to_contain_text('湛卢')
            expect(p.locator('#lineage')).to_contain_text('逍遥')
            expect(p.locator('#actorName')).to_have_text('杜雁回')
            expect(p.locator('#washMode')).to_have_attribute('aria-pressed','false')

        p = fresh_page()
        action('resume')
        action('start0')
        action('skip')
        enter()
        p.click('#landingBtn')
        expect(p.locator('#folio.folio-map')).to_be_visible()
        p.reload()
        action('resume')
        enter()
        p.keyboard.press('b')
        p.click('#collection [data-blade="4"]')
        p.click('#take')
        p.keyboard.press('m')
        p.click('[data-master="4"]')
        p.click('[data-form="2"]')
        p.click('#join')
        p.keyboard.press('z')
        p.keyboard.press('c')
        verify_gear()
        p.click('#landingBtn')
        action('home')
        action('bag')
        raw = export_data()
        save = json.loads(raw)
        assert (save['story']['diff'],save['story']['at'],save['story']['c']) == (0,'first',[])
        assert [save['gear'][key] for key in ('gear','master','form','avatar','inkMode')] == [4,4,2,1,False]
        print('Native checkpoint, equipment and export passed.',flush=True)
        p.close()

        # An isolated context prevents a previously saved loadout from masking a broken import.
        p = fresh_page()
        action('bag')
        upload(raw)
        action('confirm')
        expect(p.locator('#notice')).to_contain_text('存档已恢复')
        p.reload()
        action('resume')
        enter()
        verify_gear()
        p.click('#landingBtn')
        action('home')
        action('bag')
        broken = {**save,'story':{**save['story'],'diff':2},'gear':{**save['gear'],'gear':900}}
        upload(json.dumps(broken).encode())
        expect(p.locator('#notice')).to_contain_text('存档格式不符')
        assert json.loads(export_data()) == save
        action('home')
        action('free')
        expect(p.locator('#landingBtn')).to_have_text('题页')
        expect(p.locator('#quest')).to_be_hidden()
        verify_gear()
        p.keyboard.press('j')
        p.wait_for_timeout(300)
        p.click('#landingBtn')
        action('resume')
        enter()
        verify_gear()
        browser.close()
    assert not errors,errors
    print('Round trip, corrupt save rejection and arcade return passed.')


if __name__ == '__main__':
    test()
