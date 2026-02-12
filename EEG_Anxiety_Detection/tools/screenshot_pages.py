from playwright.sync_api import sync_playwright

pages = ['/dashboard.html','/face','/voice']

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={'width':1280,'height':800})
    for pth in pages:
        url = f'http://127.0.0.1:5000{pth}'
        page.goto(url)
        page.screenshot(path=f'tools/screenshots/{pth.strip("/").replace("/","_")}.png')
    browser.close()
