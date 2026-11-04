import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';

await mkdir('test-results', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, acceptDownloads: true });
  await page.goto(process.env.TEST_URL ?? 'http://localhost:5173');
  await page.waitForFunction(() => document.querySelector('canvas.story')?.width === 1080);
  const result = await page.evaluate(async () => {
    const { paginateMessages, messageHeight, wrapText, FEEDBACK_WIDTH, FEEDBACK_MIN_SIZE, loadFonts, sample, formatMessageTime, feedbackFont } = await import('/src/renderer.ts');
    const { drawFeedback } = await import('/src/feedback.ts');
    await loadFonts();
    const canvas = document.createElement('canvas'); canvas.width = 1080; canvas.height = 1920;
    const ctx = canvas.getContext('2d');
    const texts = ['شكراً ❤️', 'Thanks for everything!', sample.repeat(14), 'مَرْحَباً'.repeat(140)];
    const pages = paginateMessages(texts);
    const actual = pages.flatMap(p => p.messages).flatMap(m => m.lines).join('');
    const expected = texts.flatMap(text => wrapText(ctx, text, FEEDBACK_MIN_SIZE, FEEDBACK_WIDTH)).join('');
    let fits = true;
    for (const p of pages) {
      if (p.messages.reduce((height, m) => height + messageHeight(m), 0) + (p.messages.length - 1) * 16 > 760) fits = false;
      for (const m of p.messages) {
        if (wrapText(ctx, m.lines.join('\n'), m.size, FEEDBACK_WIDTH).length !== m.lines.length) fits = false;
      }
    }
    const short = paginateMessages(['شكراً ❤️', 'بنتي صارت تحب الرياضيات', 'Thank you!']);
    const bounds = [];
    const fillText = ctx.fillText.bind(ctx);
    ctx.fillText = (text, x, y) => {
      bounds.push({ text, x, y, width: ctx.measureText(text).width });
      fillText(text, x, y);
    };
    drawFeedback(ctx, short[0], '#ffffff', 887);
    const widths = short[0].messages.map(m => {
      ctx.font = feedbackFont(m.size, m.rtl);
      return Math.max(...m.lines.map(line => ctx.measureText(line).width));
    });
    const reply = paginateMessages([{ text: 'حبيبتي الله يسعدك 🤍', outgoing: true }]);
    const replyCanvas = document.createElement('canvas'); replyCanvas.width = 1080; replyCanvas.height = 1920;
    const replyCtx = replyCanvas.getContext('2d');
    drawFeedback(replyCtx, reply[0], '#ffffff', 887);
    const right = Array.from(replyCtx.getImageData(944, 1267, 1, 1).data).slice(0, 3);
    const pixels = replyCtx.getImageData(0, 887, 1080, 760).data;
    let checkPixels = 0;
    for (let i = 0; i < pixels.length; i += 4) if (pixels[i] === 83 && pixels[i + 1] === 189 && pixels[i + 2] === 235) checkPixels++;
    const longReplies = paginateMessages([{ text: sample.repeat(30), outgoing: true }]);
    return { preserved: actual === expected, fits, pages: pages.length, shortPages: short.length, shortMessages: short[0].messages.length, widths, bounds, times: [0, 12, 17].map(hour => formatMessageTime(new Date(2026, 10, 3, hour, 21))), right, checkPixels, repliesPreserved: longReplies.length > 1 && longReplies.every(p => p.outgoing) };
  });
  assert(result.preserved, 'Every message and long grapheme token must be preserved in order');
  assert(result.fits, 'Messages must fit inside the safe template area');
  assert.deepEqual(result.right, [0, 92, 75], 'Replies must be green and anchored on the right');
  assert(result.checkPixels > 10, 'Replies must include two blue read checks');
  assert(result.repliesPreserved, 'Long replies must retain their outgoing style on every page');
  assert(result.pages > 1);
  assert.deepEqual(result.times, ['12:21 AM', '12:21 PM', '5:21 PM']);
  assert.equal(result.shortPages, 1);
  assert.equal(result.shortMessages, 3);
  assert(new Set(result.widths.map(Math.round)).size > 1, 'Bubble widths must follow message length');
  assert(result.bounds.every(b => b.x >= 134 && b.x + b.width <= 961 && b.y > 887 && b.y < 1647), 'All text and reactions must remain inside the safe area');
  await page.getByRole('textbox', { name: 'Feedback', exact: true }).fill('شكراً من قلبي مس تيماء ❤️');
  await page.getByRole('button', { name: /Add message/ }).click();
  await page.getByRole('textbox', { name: 'Feedback 2', exact: true }).fill('بنتي صارت تحب الرياضيات وتستنى حصتك 🤍');
  assert.equal(await page.getByRole('button', { name: 'Add my reply', exact: true }).count(), 0);
  await page.getByRole('button', { name: 'My replies', exact: true }).click();
  assert.equal(await page.getByRole('textbox').count(), 1);
  assert.equal(await page.getByRole('textbox').inputValue(), '', 'Reply starts with its own blank text');
  assert.equal(await page.getByRole('button', { name: 'Add message', exact: true }).count(), 0);
  await page.getByRole('textbox', { name: 'Feedback 3', exact: true }).fill('Thank you so much!');
  await page.getByRole('button', { name: 'Incoming messages', exact: true }).click();
  assert.equal(await page.getByRole('textbox', { name: 'Feedback', exact: true }).inputValue(), 'شكراً من قلبي مس تيماء ❤️');
  assert.equal(await page.getByRole('textbox', { name: 'Feedback 2', exact: true }).inputValue(), 'بنتي صارت تحب الرياضيات وتستنى حصتك 🤍');
  await page.getByRole('button', { name: 'My replies', exact: true }).click();
  assert.equal(await page.getByRole('textbox').inputValue(), 'Thank you so much!', 'Switching folders preserves reply text');
  await page.getByRole('button', { name: 'Add my reply', exact: true }).click();
  assert.equal(await page.getByRole('textbox').count(), 2);
  await page.getByRole('button', { name: 'Delete message 4', exact: true }).click();
  await page.waitForTimeout(150);
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Mobile layout must not scroll horizontally');
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: 'test-results/mobile-messages.png', fullPage: true });
  await page.getByRole('button', { name: 'المعاينة والحفظ', exact: true }).click();
  assert(await page.locator('.preview-panel').isVisible());
  assert(!await page.locator('.messages-section').isVisible());
  const preview = await page.locator('canvas.story').evaluate(c => c.toDataURL().split(',')[1]);
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download PNG', exact: true }).click();
  await (await pending).saveAs('test-results/whatsapp-multiple.png');
  assert.equal((await readFile('test-results/whatsapp-multiple.png')).toString('base64'), preview);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: 'test-results/messages-mobile.png', fullPage: true });
  await page.getByRole('button', { name: 'الرسائل', exact: true }).click();
  await page.getByRole('button', { name: 'Incoming messages', exact: true }).click();
  await page.getByRole('button', { name: 'Delete message 2', exact: true }).click();
  assert.equal(await page.getByRole('textbox').count(), 1);
  await page.getByRole('button', { name: 'Delete message 1', exact: true }).click();
  assert.equal(await page.getByRole('textbox').count(), 1);
  assert.equal(await page.getByRole('textbox', { name: 'Feedback', exact: true }).inputValue(), '');
  await page.getByRole('button', { name: 'My replies', exact: true }).click();
  assert.equal(await page.getByRole('textbox').inputValue(), 'Thank you so much!', 'Clearing incoming text does not alter replies');
  await page.getByRole('button', { name: 'التصميم', exact: true }).click();
  assert(await page.locator('.design-section').isVisible());
  assert(!await page.locator('.messages-section').isVisible());
  assert(!await page.locator('.preview-panel').isVisible());
  assert.equal(await page.getByRole('button', { name: 'بدون صورة', exact: true }).getAttribute('aria-pressed'), 'true');
  await page.getByRole('button', { name: 'مع صورة', exact: true }).click();
  await page.locator('input[type=file]').setInputFiles('test-results/whatsapp-multiple.png');
  await page.locator('.portrait-miniature').waitFor();
  await page.waitForFunction(() => { const img = document.querySelector('.portrait-miniature'); return img?.complete && img.naturalWidth > 0; });
  await page.screenshot({ path: 'test-results/mobile-design.png', fullPage: true });
  await page.getByRole('button', { name: 'بدون صورة', exact: true }).click();
  assert.equal(await page.locator('.portrait-picker').count(), 0);
  await page.getByRole('button', { name: 'مع صورة', exact: true }).click();
  assert.equal(await page.locator('.portrait-miniature').count(), 1, 'Hiding a photo keeps it available when re-enabled');
  await page.getByRole('button', { name: 'Sweet Messages', exact: true }).click();
  for (const width of [320, 360, 390, 430, 768]) {
    await page.setViewportSize({ width, height: 844 });
    for (const tab of ['الرسائل', 'التصميم', 'المعاينة والحفظ']) {
      await page.getByRole('button', { name: tab, exact: true }).click();
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}px ${tab}: no horizontal overflow`);
      const targets = await page.locator('.mobile-navigation button').evaluateAll(buttons => buttons.map(b => b.getBoundingClientRect().height));
      assert(targets.every(height => height >= 44), 'Mobile tabs must have comfortable touch targets');
    }
  }
  await page.setViewportSize({ width: 844, height: 390 });
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Landscape must not overflow');
  console.log('PASS: multiple left-anchored messages, content-sized bubbles, Arabic/English/emoji, long-text preservation, safe bounds, add/delete, mobile layout, and exact PNG export.');
} finally { await browser.close(); }
