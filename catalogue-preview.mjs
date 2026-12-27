import { chromium } from '@playwright/test';
const browser = await chromium.launch({ channel: 'chrome' });
for(const [name,route,width,height] of [['catalogue-desktop','/eyeglasses',1440,1000],['catalogue-mobile','/search',390,844],['product-desktop','/products/the-muse',1440,1000]]) {
 const page = await browser.newPage({viewport:{width,height}, reducedMotion:'reduce'});
 await page.goto(`http://localhost:3005${route}`);
 await page.getByRole('heading', { level: 1 }).waitFor();
 await page.evaluate(()=>{for(const img of document.images)img.loading='eager'});
 await page.waitForFunction(()=>[...document.images].every(img=>img.complete&&img.naturalWidth>0));
 await page.screenshot({path:`${name}.png`,fullPage:true});
 await page.close();
}
await browser.close();
