Run npm test for two isolated Node integration suites. Run npm run build before testing public product/home shell HTML.

Optional end-to-end browser test: install Python Playwright and Chromium separately, then boot the server at port 3137 using a disposable database (DB_PATH=:memory:) with ADMIN_EMAIL=admin@example.test and ADMIN_PASSWORD=BrowserTest123!; run python tests/cms-browser-smoke.py. Set CHROMIUM_PATH if using a custom executable. These fixture credentials must never be used in production.
