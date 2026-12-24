// open the real app (index.html) in headless Chromium; the page's own top-level names are reachable from page.evaluate
'use strict';
process.env.PLAYWRIGHT_BROWSERS_PATH = process.env.PLAYWRIGHT_BROWSERS_PATH || '/opt/pw-browsers';
const path = require('path'), { chromium } = require('playwright');
async function open() {
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1280, height: 850 } }), errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.addInitScript(() => { window.noIdeaTip = 1; });
  await page.goto('file://' + path.resolve(__dirname, '../../index.html'));
  await page.waitForTimeout(500);
  return { browser, page, errors };
}
module.exports = { open };
