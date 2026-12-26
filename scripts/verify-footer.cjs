// After building, use node scripts/verify-footer.cjs [HTML file] [chromium|firefox|webkit].
// The test opens a fresh context per viewport and cancels external link navigation.
'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const playwright = require('playwright');
const file = path.resolve(process.argv[2] || path.join(__dirname, '../dist/index.html'));
const url = pathToFileURL(file).href;
const engine = process.argv[3] || 'chromium';
const sizes = [[1360, 900], [1360, 1030], [980, 768], [821, 768], [390, 844]];

async function start(page) {
  await page.locator('#templateSelect').selectOption('user');
  await page.locator('#applyTemplateButton').click();
  await page.locator('#appConfirmOk').click();
  await page.locator('#rowCount').fill('3');
  await page.locator('#generateButton').click();
}
async function undo(page) {
  const remove = page.locator('button[data-action="delete"]');
  const before = await remove.count();
  assert(before > 1);
  await remove.first().click();
  await page.locator('#appToastAction').press('Enter');
  await page.waitForFunction(n => document.querySelectorAll('button[data-action="delete"]').length === n, before);
}

async function inspect(page, desktop) {
  const row = await page.evaluate(() => {
    const toast = document.getElementById('appToast');
    const r = toast.getBoundingClientRect();
    const style = getComputedStyle(toast);
    const intersects = selector => {
      const v = document.querySelector(selector).getBoundingClientRect();
      return Math.max(0, Math.min(v.bottom, r.bottom) - Math.max(v.top, r.top)) *
        Math.max(0, Math.min(v.right, r.right) - Math.max(v.left, r.left));
    };
    return {
      message: document.getElementById('appToastMessage').textContent.trim(),
      shown: toast.classList.contains('show') && Number(style.opacity) > 0 && r.width > 0 && r.height > 0,
      inside: r.left >= 0 && r.right <= innerWidth + 1 && r.top >= 0 && r.bottom <= innerHeight + 1,
      header: !!toast.closest('header'),
      overlap: ['[data-bk-footer] a', '#helpButton', '#languageButton', '#brandName', '#encodingSelect'].filter(selector => intersects(selector) > 0),
      width: innerWidth, height: innerHeight, overflow: document.documentElement.scrollWidth - innerWidth,
    };
  });
  assert(row.shown && row.message && row.inside, JSON.stringify(row));
  assert(row.overflow <= 1, JSON.stringify(row));
  assert.deepEqual(row.overlap, [], JSON.stringify(row));
  assert.equal(row.header, desktop, JSON.stringify(row));
  return row;
}

async function verify(browser, lang, width, height) {
  const context = await browser.newContext({
    viewport: { width, height }, locale: lang === 'ja' ? 'ja-JP' : 'en-US',
    reducedMotion: 'reduce', hasTouch: width < 821,
  });
  const errors = [];
  try {
    await context.route(/^https?:/, route => {
      errors.push('Unexpected network request');
      return route.abort();
    });
    const page = await context.newPage();
    page.setDefaultTimeout(7000);
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.locator('#languageButton').waitFor();
    if (!await page.locator('html').evaluate((el, code) => el.lang.startsWith(code), lang)) {
      await page.locator('#languageButton').click();
    }
    assert((await page.locator('html').getAttribute('lang')).startsWith(lang));
    await page.evaluate(() => document.fonts.ready);
    await start(page);
    await page.locator('#appToast.show').waitFor();
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true)))));
    const link = page.locator('[data-bk-footer] a');
    const wide = width >= 821;
    assert.equal(await link.isVisible(), wide);
    if (wide) {
      await link.evaluate(el => el.scrollIntoView({ block: 'nearest', behavior: 'instant' }));
      await link.evaluate(el => document.addEventListener('click', event => {
        event.preventDefault();
        event.stopImmediatePropagation();
        const toast = document.getElementById('appToast');
        el.dataset.verifiedClick = String(event.isTrusted && el.contains(event.target) && toast.classList.contains('show'));
      }, { capture: true, once: true }));
    }
    const first = await inspect(page, wide);
    assert.match(first.message, /ユーザー|User/i);
    if (wide) {
      const box = await link.boundingBox();
      assert(box && box.y + box.height / 2 < height);
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      assert.equal(await link.getAttribute('data-verified-click'), 'true');
    }
    if (width === 821) {
      const styles = await page.evaluate(() => {
        const list = [...document.querySelectorAll('.app-header,.app-header *')];
        const previous = list.map(e => e.style.fontSize);
        const sizes = list.map(e => parseFloat(getComputedStyle(e).fontSize));
        list.forEach((e, n) => { e.style.fontSize = (sizes[n] * 2) + 'px'; });
        return previous;
      });
      await inspect(page, true);
      await page.evaluate(previous => {
        const list = document.querySelectorAll('.app-header,.app-header *');
        list.forEach((e, n) => { e.style.fontSize = previous[n]; });
      }, styles);
    }
    if (width === 821 || width === 390) {
      await page.setViewportSize(wide ? { width: 820, height: 680 } : { width: 844, height: 390 });
      await page.waitForFunction(isWide => !!document.getElementById('appToast').closest('header') === isWide, !wide);
      assert.equal((await inspect(page, !wide)).message, first.message);
    }
    if (width === 1360 && height === 900) await undo(page);
    assert.deepEqual(errors, []);
    console.log('PASS', engine, width, height, lang, first.message);
  } finally {
    await context.close();
  }
}

(async () => {
  const browser = await playwright[engine].launch();
  let failures = 0;
  try {
    for (const [width, height] of sizes) {
      for (const lang of ['ja', 'en']) {
        try { await verify(browser, lang, width, height); }
        catch (error) {
          failures++;
          console.error('FAIL', engine, width, height, lang, error.message);
        }
      }
    }
  } finally {
    await browser.close();
  }
  assert.equal(failures, 0);
})().catch(error => { console.error(error); process.exitCode = 1; });
