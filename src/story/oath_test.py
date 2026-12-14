"""A campaign keeps its one discipline over resets, reloads and arcade rounds."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist'] if sys.platform=='win32' else [])
 errors=[]
 p=b.new_page(viewport={'width':1440,'height':810})
 p.on("pageerror",lambda exc:errors.append(str(exc)))
 p.goto(Path(__file__).with_name('index.html').resolve().as_uri())
 def go(*actions):
  for i in actions:p.click('#folio [data-do="'+i+'"]',timeout=5500)
 def expect(n):
  p.wait_for_function('i=>JSON.parse(localStorage.getItem("ferry.guiming.v1"))?.path===i',arg=n,timeout=4000)
 go('resume','start0','skip','play')
 p.click('[data-discipline="3"]',timeout=4500)
 expect(3)
 for key in ['7','8','r','z','7']:p.keyboard.press(key)
 assert '墨骨' in p.locator('.pathTop').inner_text()
 p.click('#landingBtn');go('home','free')
 p.keyboard.press('7')
 assert '飞白' in p.locator('.pathTop').inner_text()
 p.keyboard.press('9')
 assert '飞白' in p.locator('.pathTop').inner_text()
 p.keyboard.press('r')
 p.keyboard.press('8')
 assert '破墨' in p.locator('.pathTop').inner_text()
 expect(3)
 p.reload()
 go('resume','play')
 p.keyboard.press('7')
 assert '墨骨' in p.locator('.pathTop').inner_text()
 expect(3)
 p.click('#landingBtn')
 go('home','bag','new','start1','confirm','skip','play')
 p.keyboard.press('8')
 expect(2)
 assert '破墨' in p.locator('.pathTop').inner_text()
 assert not errors,errors
 print("Production campaign choice survived reset, free mode, save, reload and replacement run",flush=True)
 b.close()
