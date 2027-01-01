from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    p=b.new_page()
    p.goto(Path('dashboard.html').resolve().as_uri())
    for w in (320,360,390,1280):
        p.set_viewport_size(dict(width=w,height=850))
        for _ in range(2):
            p.click('#theme')
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
    p.set_input_files('#file','examples/web.json')
    p.wait_for_function('()=>document.querySelector("#project").value==="1"')
    p.locator('article select').first.select_option('2')
    p.reload()
    p.select_option('#project','1')
    assert p.inner_text('#done')=='1'
    p.select_option('#filter','2')
    assert p.locator('article').count()==1
    with p.expect_download() as download:
        p.click('#save')
    assert download.value.path().stat().st_size
    p.set_input_files('#file',dict(name='bad.json',mimeType='application/json',buffer=b'{}'))
    p.wait_for_selector('#notice:not(:empty)')
    assert p.inner_text('#done')=='1'
    p.set_input_files('#file','examples/phone.json')
    p.wait_for_selector('code:text("MOBILE")')
    assert p.inner_text('#total')=='1'
    p.click('#demoTab')
    p.click('#loadBefore')
    assert p.inner_text('#total')=='3'
    p.click('#demoTab')
    p.click('#loadAfter')
    assert p.inner_text('#total')=='0'
    p.click('#language')
    assert p.locator('html').get_attribute('dir')=='rtl'
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    p.reload()
    assert p.locator('html').get_attribute('lang')=='ar'
    b.close()
