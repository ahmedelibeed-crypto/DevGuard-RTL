"""Real Chromium test and optional capture; source is never executed."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os, json, subprocess, threading, http.server
from functools import partial
ROOT=Path(__file__).resolve().parent
class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(ROOT)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
capture=os.getenv('CAPTURE_DIR')
out=Path(capture) if capture else None
if out: out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    p=b.new_page(viewport={'width':1280,'height':850})
    requests=[]
    p.on('request',lambda r:requests.append(r.url))
    p.goto(url+'dashboard.html')
    p.click('#liveTab')
    code='const card = { paddingLeft: 16 };\nconst ui = <div style={card}>مرحبا</div>;'
    p.select_option('#scanKind','tsx')
    if out: p.screenshot(path=str(out/'video-01.png'))
    p.fill('#source',code)
    p.wait_for_function('()=>document.querySelectorAll(".liveResult").length===1')
    actual=p.evaluate('(code)=>DevGuard.scan("input.tsx",code)',code)
    expected=json.loads(subprocess.check_output(['node','-e','console.log(JSON.stringify(require("./src/engine.cjs").scan("input.tsx",process.argv[1])))',code],cwd=ROOT,text=True))
    assert actual==expected and actual[0]['column']==16,actual
    if out: p.screenshot(path=str(out/'video-02.png'))
    p.locator('.liveResult summary').first.click()
    assert p.locator('.liveResult').inner_text().find('padding-inline-start')>=0
    if out:
        p.screenshot(path=str(out/'video-03.png'))
        p.screenshot(path=str(out/'live-scan-desktop.png'))
    with p.expect_download() as d:
        p.click('#exportLive')
    report=json.loads(d.value.path().read_text())
    assert report['issues']==actual and 'lines' not in report
    p.fill('#source',code.replace('paddingLeft','paddingInlineStart'))
    p.wait_for_function('()=>document.querySelector("#scanStatus").textContent.startsWith("0 ")')
    if out: p.screenshot(path=str(out/'video-04.png'))
    p.select_option('#scanKind','html')
    p.fill('#source','<script>window.PWNED=true</script><img src="https://invalid.example/x" onerror="window.PWNED=true"><p style="margin-left:8px">test</p>')
    p.wait_for_function('()=>document.querySelectorAll(".liveResult").length===1')
    assert p.evaluate('window.PWNED') is None
    assert not any('invalid.example' in x for x in requests)
    p.fill('#source','<p class="ml-4 text-right">hello</p>')
    p.wait_for_function('()=>document.querySelector("#scanStatus").textContent.startsWith("0 ")')
    p.check('#tailwind')
    p.wait_for_function('()=>document.querySelectorAll(".liveResult").length===2')
    p.uncheck('#tailwind')
    p.click('#overview')
    p.set_input_files('#file',d.value.path())
    p.wait_for_function('()=>document.querySelector("#total").textContent==="1"')
    p.click('#demoTab')
    p.wait_for_function('()=>document.querySelector("#badCount").textContent.startsWith("8")')
    p.wait_for_function('()=>document.querySelector("#goodCount").textContent.startsWith("0")')
    p.select_option('#compareDir','LTR')
    p.wait_for_function('()=>document.querySelector("#badCount").textContent.startsWith("9")')
    p.wait_for_function('()=>document.querySelector("#goodCount").textContent.startsWith("1")')
    p.select_option('#compareDir','RTL')
    p.wait_for_function('()=>document.querySelector("#badCount").textContent.startsWith("8")')
    if out: p.screenshot(path=str(out/'comparison-desktop.png'),full_page=True)
    for w in (360,390,1280):
        p.set_viewport_size({'width':w,'height':850})
        for direction in ('RTL','LTR'):
            for theme in range(2):
                p.click('#theme')
                assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
            for state in ('before','after'):
                suffix='-ltr' if direction=='LTR' else ''
                page=b.new_page(viewport={'width':w,'height':680})
                page.goto(url+f'examples/layout-{state}{suffix}.html')
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
                if out: page.screenshot(path=str(out/f'{state}-{direction.lower()}-{w}.png'))
                page.close()
        p.click('#liveTab')
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        if w==390:
            p.fill('#source','<p style="margin-left:8px">مرحبا</p>')
            p.wait_for_function('()=>document.querySelectorAll(".liveResult").length===1')
            p.click('#language')
            if out: p.screenshot(path=str(out/'live-scan-ar-390.png'),full_page=True)
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        p.click('#demoTab')
    b.close()
server.shutdown()
print('Chromium: live scan, CLI parity, JSON export/import, inert malicious input, bilingual responsive UI, comparison passed.')
