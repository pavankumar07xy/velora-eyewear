import { expect, test } from '@playwright/test';
import { products } from '../src/data/products';
import { couponDiscount } from '../src/data/demo';

test('coupon calculations obey thresholds, cap and invalid codes',()=>{
 expect(couponDiscount(2490,'DEMO10')).toBe(249);expect(couponDiscount(20000,'DEMO10')).toBe(1000);expect(couponDiscount(999,'DEMO10')).toBe(0);expect(couponDiscount(2500,'WELCOME500')).toBe(500);expect(couponDiscount(2499,'WELCOME500')).toBe(0);expect(couponDiscount(3000,'UNKNOWN')).toBe(0);
});

test('fictional checkout creates one demo order, clears bag and updates tracking',async({page})=>{
 await page.goto('/products/the-muse');
 await page.locator('.detail-actions').getByRole('button',{name:'Add to bag'}).click();
 await page.goto('/cart');await page.getByRole('link',{name:'Continue to demo checkout'}).click();
 await expect(page.getByRole('heading',{name:'Demo checkout.'})).toBeVisible();
 await expect(page.locator('input[type=password]')).toHaveCount(0);
 await expect(page.locator('.fictional-address')).toContainText('000000');
 await page.getByLabel('Demo coupon code').fill('invalid');await page.getByRole('button',{name:'Apply',exact:true}).click();await expect(page.locator('.demo-feedback')).toContainText('not available');
 await page.getByLabel('Demo coupon code').fill('demo10');await page.getByRole('button',{name:'Apply',exact:true}).click();
 await page.getByRole('radio',{name:/Express demo delivery/}).check();
 await expect(page.locator('.checkout-grand-total')).toContainText('2,440');
 await page.getByRole('button',{name:'Simulate Payment'}).click();await expect(page.locator('.demo-feedback')).toContainText('acknowledge');
 await page.getByRole('checkbox',{name:/I understand this is a demo/}).check();
 await page.getByRole('button',{name:'Simulate Payment'}).click();
 await expect(page).toHaveURL(/order-confirmation\?order=DEMO-/);
 await expect(page.locator('.demo-confirmation')).toContainText('fictional order');
 await expect(page.locator('.checkout-grand-total')).toContainText('2,440');
 await expect(page.getByRole('button',{name:'Shopping bag, 0 items'})).toBeVisible();
 await page.getByRole('link',{name:'Explore demo tracking'}).click();
 await page.getByRole('button',{name:'Advance demo status'}).click();await expect(page.locator('.demo-timeline [aria-current=step]')).toContainText('Preparing your frames');
 await page.reload();await expect(page.locator('.demo-timeline [aria-current=step]')).toContainText('Preparing your frames');
 await page.goto('/orders');await expect(page.locator('.order-history-card')).toHaveCount(3);
 const stored=await page.evaluate(()=>JSON.stringify({...localStorage}));for(const key of ['password','cardNumber','prescriptionValues','sph','axis'])expect(stored).not.toContain(key);
});

test('login and signup use fixed fictional personas without credentials',async({page})=>{
 await page.goto('/signup');await expect(page.locator('input')).toHaveCount(0);
 await page.getByRole('button',{name:/Continue as Riley Sample/}).click();await expect(page).toHaveURL(/\/profile$/);
 await expect(page.locator('.demo-profile')).toContainText('Riley Sample');await page.reload();await expect(page.getByLabel('Switch demo persona')).toHaveValue('riley');
 await page.getByRole('button',{name:'Sign out of demo'}).click();await expect(page.getByLabel('Switch demo persona')).toHaveValue('');
 await page.goto('/login');await page.getByRole('button',{name:/Continue as Avery Demo/}).click();await expect(page).toHaveURL(/\/profile$/);
});

test('admin edits and creates products with working details, cart and reset',async({page})=>{
 await page.goto('/admin');await page.getByRole('button',{name:'Products',exact:true}).click();await page.getByRole('button',{name:'Edit The Muse',exact:true}).click();
 let dialog=page.getByRole('dialog');await dialog.getByLabel('Product name',{exact:true}).fill('The Muse Studio');await dialog.getByLabel('Sample price in INR').fill('3290');await dialog.getByRole('button',{name:'Save demo product'}).click();
 await page.goto('/products/the-muse');await expect(page.locator('.product-options h1')).toHaveText('The Muse Studio');await expect(page.locator('.detail-price')).toContainText('3,290');
 await page.locator('.detail-actions').getByRole('button',{name:'Add to bag'}).click();await page.goto('/cart');await expect(page.locator('.bag-total')).toContainText('3,290');
 await page.goto('/admin');await page.getByRole('button',{name:'Products',exact:true}).click();await page.getByRole('button',{name:'Add demo product'}).click();
 dialog=page.getByRole('dialog');await dialog.getByLabel('Product name',{exact:true}).fill('The Presentation Frame');await dialog.getByLabel('Sample price in INR').fill('2990');await dialog.getByRole('button',{name:'Save demo product'}).click();
 await page.getByLabel('Search inventory').fill('The Presentation Frame');await page.locator('.admin-product-cell').click();await expect(page.locator('.product-options h1')).toHaveText('The Presentation Frame');
 await page.locator('.detail-actions').getByRole('button',{name:'Add to bag'}).click();await page.reload();await expect(page.locator('.product-options h1')).toHaveText('The Presentation Frame');
 await page.goto('/cart');await expect(page.locator('.bag-item')).toHaveCount(2);await expect(page.locator('.bag-total')).toContainText('6,280');
 await page.getByRole('button',{name:'Reset Demo Data'}).click();await page.getByRole('button',{name:'Reset demo now'}).click();await expect(page).toHaveURL('http://localhost:3005/');
 await page.goto('/cart');await expect(page.locator('.cart-contents')).toHaveCount(0);await expect(page.getByRole('heading',{name:'A little room for something you.'})).toBeVisible();
 await page.goto('/products/the-muse');await expect(page.locator('.product-options h1')).toHaveText('The Muse');await expect(page.locator('.detail-price')).toContainText('2,490');
 await page.goto('/orders');await expect(page.locator('.order-history-card')).toHaveCount(2);
});

test('FAQ, contact request preview and schematic store search work',async({page})=>{
 await page.goto('/faq');await page.getByRole('searchbox',{name:'Search frequently asked questions'}).fill('camera');await expect(page.locator('.demo-faq details')).toHaveCount(2);
 await page.locator('.demo-faq summary').first().click();await expect(page.locator('.demo-faq details[open] p')).toBeVisible();
 await page.goto('/contact');await page.getByLabel('Sample topic').selectOption('Demo order');await page.getByRole('button',{name:'Preview request'}).click();await expect(page.locator('.demo-feedback')).toContainText('Nothing was sent or stored');
 await page.goto('/store-locator');await page.getByLabel('Search demo studios').fill('Sample Bay');await expect(page.locator('.demo-store-card')).toHaveCount(1);await page.locator('.demo-store-card').click();await expect(page.locator('.map-pin.selected')).toContainText('Peach House');
});

test('every presentation route renders, loads its assets and has no runtime errors',async({page})=>{
 test.setTimeout(180000);const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
 const routes=['/','/eyeglasses','/sunglasses','/computer-glasses','/contact-lenses','/sports-eyewear','/kids-eyewear','/accessories','/offers','/search','/wishlist','/cart','/virtual-try-on','/login','/signup','/profile','/orders','/checkout','/order-confirmation?order=DEMO-SAMPLE-001','/order-tracking?order=DEMO-SAMPLE-001','/about','/contact','/faq','/store-locator','/privacy','/terms','/admin',...products.map(p=>'/products/'+p.slug),...products.filter(p=>p.dimensions).map(p=>'/customize/'+p.slug)];
 for(const route of routes){
  const response=await page.goto(route);expect(response?.status(),route).toBe(200);await expect(page.getByRole('heading',{level:1})).toBeVisible();
  await page.evaluate(()=>{for(const image of document.images)image.loading='eager';});
  await page.waitForFunction(()=>[...document.images].every(image=>image.complete&&image.naturalWidth>0));
 }
 expect(errors).toEqual([]);
});

test('new presentation pages stay within mobile and tablet viewports',async({page})=>{
 for(const route of ['/login','/signup','/profile','/orders','/checkout','/order-tracking','/about','/contact','/faq','/store-locator','/admin']){
  await page.goto(route);await expect(page.getByRole('heading',{level:1})).toBeVisible();
  for(const width of [360,768,1440]){await page.setViewportSize({width,height:900});await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),{message:`No overflow on ${route} at ${width}`}).toBe(true);}
 }
});
