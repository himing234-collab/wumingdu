"""Local browser smoke test for the published music layer."""
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

docs = Path(__file__).resolve().parents[2] / 'docs'
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=str(docs)))
Thread(target=server.serve_forever, daemon=True).start()
root = f'http://127.0.0.1:{server.server_port}'
key = 'wmd.ten.recall93.v3.settings'

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe', headless=True)
    for name in ('story.html', 'arena.html', 'bridge.html'):
        page = browser.new_page()
        page.on('pageerror', lambda e: print(name, 'error', str(e)[:170], flush=True))
        page.add_init_script("""const OldAudio=window.Audio;
          window.Audio=function(...args){const a=new OldAudio(...args);window.__bgmAudio=a;return a};""")
        page.goto(f'{root}/ten/{name}', wait_until='domcontentloaded')
        page.wait_for_timeout(1500)
        print(name, 'url', page.url, 'button count', page.locator('#bgmToggle').count(), 'body', page.evaluate('document.body.innerHTML.slice(-180)'), flush=True)
        page.locator('#bgmToggle').wait_for(timeout=20000)
        assert page.locator('#bgmToggle').get_attribute('aria-pressed') == 'true'
        page.keyboard.press('KeyJ')
        page.wait_for_function('window.__bgmAudio && !window.__bgmAudio.paused', timeout=10000)
        page.wait_for_timeout(2500)
        state = page.evaluate("""() => ({src:__bgmAudio.src, time:__bgmAudio.currentTime,
          volume:__bgmAudio.volume, loop:__bgmAudio.loop,
          ready:__bgmAudio.readyState, network:__bgmAudio.networkState,
          paused:__bgmAudio.paused, error:__bgmAudio.error?.message})""")
        print(name, 'audio state', state, flush=True)
        assert state['src'].endswith('huiyandu.mp3') and state['loop']
        if name == 'story.html':
            page.evaluate('window.__bgmAudio.currentTime=59.8')
            page.wait_for_timeout(650)
            assert page.evaluate('window.__bgmAudio.currentTime') < 2
        page.evaluate("""k=>localStorage.setItem(k,JSON.stringify({mute:true,volume:65}))""", key)
        page.wait_for_timeout(1200)
        assert page.evaluate('window.__bgmAudio.paused')
        print(name, 'play/mute OK', state)
        page.close()
    mobile = browser.new_page(viewport={'width': 844, 'height': 390}, is_mobile=True, has_touch=True)
    mobile.add_init_script("""const OldAudio=window.Audio;
      window.Audio=function(...args){const a=new OldAudio(...args);window.__bgmAudio=a;return a};""")
    mobile.goto(f'{root}/ten/arena.html', wait_until='domcontentloaded')
    mobile.locator('#bgmToggle').wait_for(timeout=20000)
    assert mobile.locator('#bgmToggle').is_visible()
    mobile.touchscreen.tap(200, 180)
    mobile.wait_for_timeout(1000)
    print('mobile state', mobile.evaluate("""() => ({audio:!!window.__bgmAudio,
      paused:window.__bgmAudio?.paused, error:window.__bgmAudio?.error?.message,
      visible:document.visibilityState})"""), flush=True)
    assert mobile.evaluate('window.__bgmAudio && !window.__bgmAudio.paused')
    print('mobile touch playback OK')
    browser.close()
server.shutdown()
