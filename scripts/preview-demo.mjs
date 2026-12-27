import { chromium } from '@playwright/test';
const browser=await chromium.launch({channel:'chrome'});
for(const [name,path,width,height]of [['admin','/admin',1440,1000],['login','/login',1440,1000],['stores','/store-locator',1440,1000],['profile-mobile','/profile',390,844],['checkout-mobile','/checkout',390,844]]){
 const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
 if(name==='checkout-mobile')await page.addInitScript(()=>localStorage.setItem('velora-cart',JSON.stringify({muse:1})));
 await page.goto(`http://localhost:3005${path}`);await page.getByRole('heading',{level:1}).waitFor();
 await page.evaluate(()=>{for(const img of document.images)img.loading='eager'});await page.waitForFunction(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0));
 await page.screenshot({path:`demo-${name}.png`,fullPage:true});await page.close();
}
await browser.close();
