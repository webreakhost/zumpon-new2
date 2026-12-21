"""After npm run build and npm start, run with Python Playwright + a working Chromium.
Set CHROMIUM_PATH if needed; use a disposable local database. No screenshots saved."""
import os
from playwright.sync_api import sync_playwright
base=os.getenv('ZUMPON_URL','http://localhost:3001')
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None,args=['--no-sandbox'])
    page=browser.new_page()
    for width in (1440,390):
        page.set_viewport_size({'width':width,'height':900})
        for route in ('/','/men/jeans/baggy/','/blog/','/cart/','/wishlist/','/account/','/vendor/','/vendor/register/','/vendor/login/','/vendor/dashboard/','/admin/'):
            page.goto(base+route)
            page.locator('.seo-header').wait_for(state='visible')
            page.locator('.seo-footer').wait_for(state='visible')
            assert page.locator('.seo-main-head').evaluate("(el)=>['flex','grid'].includes(getComputedStyle(el).display)"),(width,route)
            assert page.locator('.seo-footer-grid').evaluate("(el)=>getComputedStyle(el).display==='grid'"),(width,route)
            page.locator('.seo-header img').evaluate("(el)=>el.decode()")
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 2'),(width,route)
    browser.close()
print('Chrome visibility and responsive layout checks passed.')
