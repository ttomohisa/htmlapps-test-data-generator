'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

async function generate(page, button = '#generateButton') {
  await page.locator(button).press('Enter');
  await page.locator('#previewResult').waitFor({ state: 'visible' });
  assert.equal(await page.evaluate(() => document.activeElement.id), 'previewTitle');
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'caseFile');
}

async function checkCaseDraft(page) {
  const mode = page.locator('#caseMode');
  const presets = page.locator('#testPresetButtons');
  const rate = page.locator('[data-test-setting="missing"]').first();
  await rate.fill('17');
  await mode.selectOption('cases');
  assert.equal(await presets.evaluate(el => getComputedStyle(el).display), 'none');
  assert.equal(await page.locator('#testPresetLabel').isVisible(), false);
  assert.equal(await page.locator('[data-preset="strict"]').isVisible(), false);
  await mode.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'templateSelect');
  await page.locator('[data-preset="strict"]').evaluate(button => button.click());
  await page.locator('#addCase').click();
  const count = page.locator('[data-case="count"]');
  await page.locator('#seedInput').fill('keep-seed');
  await count.fill('');
  await page.locator('#seedInput').fill('lost-seed');
  await page.reload();
  assert.equal(await page.locator('#seedInput').inputValue(), 'lost-seed');
  assert.equal(await count.inputValue(), '');

  await page.evaluate(() => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function () {
      Storage.prototype.setItem = write;
      throw new DOMException('Storage full', 'QuotaExceededError');
    };
  });
  await page.locator('#seedInput').fill('retry-seed');
  assert.equal(await page.locator('#localSaveWarning').isVisible(), true);
  await page.locator('#jumpToUnsaved').press('Enter');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'retryLocalSave');
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('#localSaveWarning').isVisible(), false);
  await page.reload();
  assert.equal(await page.locator('#seedInput').inputValue(), 'retry-seed');
  assert.equal(await count.inputValue(), '');
  await page.locator('[data-remove="0"]').click();
  await mode.selectOption('mix');
  assert.equal(await presets.isVisible(), true);
  assert.equal(await rate.inputValue(), '17');
  await rate.fill('0');
}

async function downloadJson(page) {
  await page.locator('#exportFormat').selectOption('json');
  await page.locator('#outputNameInput').fill('workflow');
  const pending = page.waitForEvent('download');
  await page.locator('#saveOutputButton').click();
  const file = await pending;
  assert.equal(file.suggestedFilename(), 'workflow.json');
  return JSON.parse(await fs.readFile(await file.path(), 'utf8'));
}

async function exercise(browser, target, language, viewport) {
  const context = await browser.newContext({ locale: language, viewport, reducedMotion: 'reduce' });
  try {
    const page = await context.newPage();
    const errors = [], network = [];
    page.on('pageerror', err => errors.push(err.message));
    page.on('request', req => { if (/^https?:/i.test(req.url())) network.push(req.url()); });
    await page.goto(pathToFileURL(path.resolve(__dirname, '..', target)).href);
    await page.locator('#columnList .column-row').first().waitFor();
    await checkCaseDraft(page);
    const columns = page.locator('#columnList .column-row');
    const email = columns.nth(2);
    const missing = email.locator('[data-test-setting="missing"]');
    await page.locator('#seedInput').fill('42');
    await email.locator('[data-test-setting="invalid"]').fill('1');
    await missing.fill('100');
    await page.locator('#generateButton').press('Enter');
    assert.equal(await missing.evaluate(el => el === document.activeElement), true);
    assert.match(await email.innerText(), /101\s*%/);

    await missing.fill('0');
    await generate(page);
    assert.equal(await page.locator('#previewBodyRows tr').count(), 20);
    await page.locator('button[data-example-mode="invalid"]').press('Enter');
    const sample = await page.locator('#testExampleRows td').allTextContents();
    const rowNumber = Number(sample[0]);
    assert.ok(rowNumber > 20);
    assert.equal(sample[1], 'email');
    const records = await downloadJson(page);
    assert.equal(records.length, 100);
    assert.equal(JSON.parse(sample[2]), records[rowNumber - 1].email);

    await page.locator('#templateSelect').selectOption('order');
    await page.locator('#applyTemplateButton').click();
    await page.locator('#appConfirmOk').click();
    await page.locator('#rowCount').fill('3');
    assert.match(await page.locator('#templateSummary').innerText(), /7.*3/);
    await generate(page, '#templateGenerateButton');
    assert.equal(await page.locator('#previewBodyRows tr').count(), 3);
    assert.equal(await page.locator('#previewHead th').first().textContent(), 'order_id');

    const header = page.locator('#appliedTemplateName');
    await page.locator('#appToast.show').waitFor({ state: 'hidden' });
    assert.equal(await header.isVisible(), viewport.width > 820);
    await page.locator('#languageButton').click();
    assert.match(await header.textContent(), language === 'ja' ? /Order/ : /注文/);
    await page.locator('#languageButton').click();

    await page.locator('#templateSelect').selectOption('user');
    await page.locator('#applyTemplateButton').click();
    await page.locator('#appConfirmOk').click();
    await page.locator('#addColumnButton').click();
    assert.equal(await header.isVisible(), false);
    await page.locator('#languageButton').click();
    assert.equal(await page.locator('#appToastMessage').innerText(), language === 'ja' ? 'Column added.' : '列を追加しました。');
    await page.locator('#languageButton').click();
    const kana = columns.last();
    await kana.locator('[data-role="type"]').selectOption('ja_kana');
    await kana.locator('[data-role="name"]').fill('reading');
    await kana.locator('[data-setting="sourceColumn"]').selectOption({ label: 'name' });
    await generate(page);
    const linked = await downloadJson(page);
    assert.match(linked[0].reading, /^[ぁ-ゖ]+ [ぁ-ゖ]+$/u);
    await page.reload();
    const sourceSelect = page.locator('[data-setting="sourceColumn"]');
    await sourceSelect.waitFor();
    assert.equal(await sourceSelect.locator('option:checked').textContent(), 'name');
    await generate(page);
    assert.deepEqual(await downloadJson(page), linked);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
    assert.deepEqual(errors, []);
    assert.deepEqual(network, []);
    console.log('PASS', target, language, viewport.width + 'px', 'email sample matches JSON at row', rowNumber, '· validation focus · quick template · persisted readings · offline');
  } finally {
    await context.close();
  }
}

async function typedOrders(browser, target, locale, viewport) {
  const context = await browser.newContext({locale,viewport,timezoneId:locale === 'ja'?'Asia/Tokyo':'UTC',reducedMotion:'reduce'});
  try {
    const page = await context.newPage(), errors = [], requests = [];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('request',r=>{if (/^https?:/.test(r.url())) requests.push(r.url());});
    await page.goto(pathToFileURL(path.resolve(__dirname,'..',target)).href);
    await page.locator('#openCsvImport').click();
    const csv = 'code,quantity,price,subtotal,event_at,end_at\r\n00123,3,0.10,0.30,2026-12-08T23:59:30,2026-12-09T00:00:00';
    await page.locator('#csvInput').fill(csv); await page.locator('#csvInspect').click();
    const imported = page.locator('#csvColumns [data-csv="type"]');
    assert.equal(await imported.nth(0).inputValue(),'string');
    assert.equal(await imported.nth(1).inputValue(),'integer');
    await page.locator('#csvUse').click(); await page.locator('#appConfirmOk').click();
    const cols = page.locator('#columnList .column-row');
    await page.locator('#rowCount').fill('100');
    await page.locator('#seedInput').fill('orders');
    const start = cols.nth(4), end = cols.nth(5), subtotal = cols.nth(3);
    await start.locator('[data-setting="mode"]').selectOption('sequence');
    await start.locator('[data-setting="start"]').fill('2026-12-08T23:59:30');
    await start.locator('[data-setting="step"]').fill('30');
    await subtotal.locator('details summary').click();
    await subtotal.locator('[data-relation="kind"]').selectOption('subtotal');
    await subtotal.locator('[data-relation="quantityId"]').selectOption({label:'quantity'});
    await subtotal.locator('[data-relation="unitPriceId"]').selectOption({label:'price'});
    await end.locator('details summary').click();
    await end.locator('[data-relation="kind"]').selectOption('endAfterStart');
    await end.locator('[data-relation="sourceId"]').selectOption({label:'event_at'});
    await page.locator('#caseMode').selectOption('cases'); await page.locator('#addCase').click();
    await page.locator('[data-case="columnId"]').selectOption({label:'subtotal'});
    await page.locator('[data-case="code"]').selectOption('relation.subtotal_mismatch');
    await generate(page);
    const json = await downloadJson(page);
    assert.equal(json.length,100);
    assert.equal(json[1].event_at,'2026-12-09T00:00:00.000');
    for (const [i,row] of json.entries()) {
      assert.equal(Math.round(row.subtotal*100),Math.round(row.price*100)*row.quantity+(i===99?1:0));
      assert.ok(row.end_at >= row.event_at);
    }
    let pending = page.waitForEvent('download'); await page.locator('#caseFile').click();
    const report = await fs.readFile(await (await pending).path(),'utf8');
    assert.match(report,/\r\n100,subtotal,invalid,relation.subtotal_mismatch,/);
    await page.locator('#exportFormat').selectOption('parquet');
    await page.locator('#parquetPanel summary').click();
    assert.equal(await page.locator('[data-parquet="4"]').inputValue(),'timestamp_local_ms');
    await page.locator('[data-parquet="5"]').selectOption('timestamp_local_ms');
    pending = page.waitForEvent('download'); await page.locator('#saveOutputButton').click();
    const bytes = await fs.readFile(await (await pending).path());
    assert.equal(bytes.toString('ascii',0,4),'PAR1');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1),true);
    await page.reload(); await generate(page);
    assert.deepEqual(await downloadJson(page),json);
    // A source clock change must reach linked columns and survive a page reload.
    await start.locator('[data-setting="clock"]').selectOption('utc');
    await start.locator('[data-setting="offsetMinutes"]').fill('540');
    await page.locator('#exportFormat').selectOption('parquet');
    await page.locator('#parquetPanel summary').click();
    const endType = page.locator('[data-parquet="5"]');
    assert.equal(await endType.inputValue(),'timestamp_utc_ms');
    assert.equal(await endType.locator('option[value="timestamp_local_ms"]').count(),0);
    await page.locator('[data-parquet="5"]').focus();
    await endType.selectOption('string');
    assert.equal(await endType.evaluate(el=>el === document.activeElement),true);
    await endType.selectOption('timestamp_utc_ms');
    await page.reload(); await generate(page);
    const utc = await downloadJson(page);
    assert.equal(utc[0].event_at,'2026-12-08T14:59:30.000Z');
    assert.ok(utc.every(r=>r.end_at.endsWith('Z')));
    assert.deepEqual(errors,[]); assert.deepEqual(requests,[]);
    console.log('PASS',target,locale,viewport.width+'px','CSV import → time sequence → two relationships → specified case → JSON, Parquet and case CSV → reload');
  } finally { await context.close(); }
}

(async () => {
  const browser = await chromium.launch();
  try {
    await typedOrders(browser,'dist/index.html','ja',{width:390,height:844});
    await typedOrders(browser,'dist/index.self-extract.html','en',{width:1360,height:900});
    await exercise(browser, 'dist/index.html', 'ja', { width: 360, height: 800 });
    await exercise(browser, 'dist/index.self-extract.html', 'en', { width: 1360, height: 900 });
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
