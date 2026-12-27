import { chromium } from '@playwright/test';
const browser = await chromium.launch({ channel: 'chrome' });
for (const [name, width, height] of [['desktop', 1440, 1000], ['mobile', 390, 844]]) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
  await page.goto('http://localhost:3005');
  await page.getByRole('heading', { level: 1 }).waitFor();
  await page.evaluate(() => { for (const image of document.images) image.loading = 'eager'; });
  await page.waitForFunction(() => [...document.images].every(img => img.complete));
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  console.log(name, await page.locator('h1').evaluate(el => ({ font: getComputedStyle(el).fontSize, em: getComputedStyle(el.querySelector('em')).fontSize, width: el.clientWidth })));
  await page.screenshot({ path: `${name}-preview.png`, fullPage: true });
  await page.close();
}
await browser.close();
