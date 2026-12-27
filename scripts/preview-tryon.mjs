import { chromium } from '@playwright/test';
const browser=await chromium.launch({channel:'chrome'});
for(const [name,width,height] of [['desktop',1440,1000],['mobile',390,844]]) {
 const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
 await page.goto('http://localhost:3005/virtual-try-on?product=the-muse');
 await page.getByRole('button',{name:'Start Camera'}).waitFor();
 await page.evaluate(()=>{for(const img of document.images)img.loading='eager'});
 await page.waitForFunction(()=>[...document.images].every(img=>img.complete&&img.naturalWidth>0));
 await page.screenshot({path:`tryon-${name}.png`,fullPage:true});
 await page.close();
}
await browser.close();
