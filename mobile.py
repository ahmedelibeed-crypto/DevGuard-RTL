"""Measure horizontal overflow in trusted local HTML, without scripts or network."""
import json, os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

def measure(file):
    results=[]
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
        page=browser.new_page(java_script_enabled=False,offline=True)
        page.route('**/*',lambda r: r.continue_() if r.request.url.startswith('file:') else r.abort())
        page.goto(Path(file).resolve().as_uri())
        for width in (360,390):
            page.set_viewport_size(dict(width=width,height=800))
            excess=page.evaluate('document.documentElement.scrollWidth-document.documentElement.clientWidth')
            results.append(dict(width=width,overflow_px=excess))
        browser.close()
    return results

if __name__=='__main__':
    rows=measure(sys.argv[1])
    print(json.dumps(rows,indent=2))
    sys.exit(int(any(r['overflow_px'] for r in rows)))
