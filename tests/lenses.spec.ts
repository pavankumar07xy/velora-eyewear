import { expect, test, type Page } from '@playwright/test';
import { configuredPrice, defaultLensConfiguration, parseConfiguration, configurationIssues } from '../src/data/lenses';
import { emptyPrescription, validatePrescription } from '../src/lib/prescription';
const next=(page:Page)=>page.getByRole('button',{name:'Continue',exact:true}).click();
async function reachPackage(page:Page) {await next(page);await next(page);await next(page);}

test('lens pricing and compatibility reject unsupported or tampered configurations',()=>{
  const basic={...defaultLensConfiguration};
  expect(configuredPrice(2490,basic)).toBe(3090);
  expect(parseConfiguration({...basic, price:1, prescription:{sph:'private'}})).toEqual(basic);
  expect(parseConfiguration({...basic,index:'1.67'})).toBeNull();
  expect(configurationIssues({...basic,mode:'prescription',design:'progressive'})).toHaveLength(1);
  const rich={...basic,package:'premium' as const,material:'polycarbonate' as const,index:'1.59' as const,antiReflective:true,uv:true,blueLight:true,photochromic:true};
  expect(configuredPrice(2490,rich)).toBe(6140);
});

test('prescription validation checks both eyes without inventing missing values',()=>{
  const rx=emptyPrescription();expect(Object.keys(validatePrescription(rx,true))).toHaveLength(6);
  rx.right={sph:'-1.25',cyl:'-0.50',axis:'90',add:'+1.50',pd:'31.5'};
  rx.left={sph:'+0.25',cyl:'',axis:'',add:'+1.50',pd:'32.0'};
  expect(validatePrescription(rx,true)).toEqual({});
  rx.left.cyl='-0.5';rx.left.axis='181';rx.right.pd='62';
  expect(Object.keys(validatePrescription(rx,true))).toContain('left.axis');
  expect(Object.keys(validatePrescription(rx,true))).toContain('right.pd');
  expect(rx.left.axis).toBe('181');
});

test('custom pricing, coating choices and cart editing preserve quantities',async({page})=>{
  await page.goto('/products/the-muse');
  await page.getByRole('link',{name:'Customize lenses',exact:true}).click();
  await reachPackage(page);
  await page.getByRole('radio',{name:/^Premium/}).check();
  await page.getByRole('group',{name:'Lens material',exact:true}).getByRole('radio',{name:/^Polycarbonate/}).check();
  await next(page);
  for(const name of ['Anti-reflective coating','UV protection option','Blue-light filtering option','Photochromic option'])await page.getByRole('checkbox',{name:new RegExp('^'+name)}).check();
  await expect(page.locator('.lens-total')).toContainText('6,140');
  await next(page);
  await page.getByRole('button',{name:'Add configuration to bag'}).click();
  await expect(page.locator('.bag-total')).toContainText('6,140');
  await page.getByRole('button',{name:'Increase The Muse quantity'}).click();
  await expect(page.locator('.bag-total')).toContainText('12,280');
  await page.getByRole('link',{name:'Edit lenses'}).click();
  await reachPackage(page);await next(page);
  await page.getByRole('checkbox',{name:/^Photochromic option/}).uncheck();
  await next(page);await page.getByRole('button',{name:'Save configuration'}).click();
  await expect(page.locator('.bag-item')).toHaveCount(1);
  await expect(page.locator('.bag-total')).toContainText('9,880');
  await page.reload();await expect(page.locator('.bag-total')).toContainText('9,880');
});

test('separate configurations stay separate and unavailable upload is honest',async({page})=>{
  for(const coat of [false,true]){
    await page.goto('/customize/the-muse');await reachPackage(page);await next(page);
    if(coat)await page.getByRole('checkbox',{name:/^Anti-reflective coating/}).check();
    await next(page);await page.getByRole('button',{name:'Add configuration to bag'}).click();
  }
  await expect(page.locator('.bag-item')).toHaveCount(2);
  await expect(page.locator('.bag-total')).toContainText('6,480');
  await page.goto('/customize/the-muse');await next(page);
  await page.getByRole('radio',{name:/^Prescription Use/}).check();await next(page);
  await expect(page.getByLabel('Prescription document upload unavailable')).toBeDisabled();
  await expect(page.locator('.upload-unavailable')).toContainText('Secure upload storage is not implemented');
});

test('entered prescription is validated, reviewed and never persisted or transmitted',async({page})=>{
  const sent:string[]=[];
  page.on('request',request=>{if(request.method()!=='GET')sent.push(request.url());});
  await page.goto('/customize/the-muse');await next(page);
  await page.getByRole('radio',{name:/^Prescription Use/}).check();
  await page.getByRole('radio',{name:/^Progressive/}).check();await next(page);
  await page.getByRole('radio',{name:/^Enter an existing prescription/}).check();
  await next(page);await expect(page.locator('#prescription-errors')).toBeFocused();
  await expect(page.locator('#rx-right-sph')).toHaveAttribute('aria-invalid','true');
  const rx={right:{sph:'-1.25',cyl:'-0.50',axis:'90',add:'+1.50',pd:'31.5'},left:{sph:'+0.25',cyl:'',axis:'',add:'+1.50',pd:'32.0'}};
  for(const [eye,values]of Object.entries(rx))for(const [field,value]of Object.entries(values))await page.locator(`#rx-${eye}-${field}`).fill(value);
  const storage=()=>page.evaluate(()=>JSON.stringify({local:{...localStorage},session:{...sessionStorage}}));
  expect(await storage()).not.toContain('31.5');expect(page.url()).not.toContain('31.5');
  await next(page);await expect(page.getByRole('radio',{name:/^Advanced/})).toBeChecked();
  await next(page);await next(page);
  await expect(page.locator('.rx-review-table')).toContainText('31.5');
  await page.getByRole('button',{name:'Add configuration to bag'}).click();
  await expect(page.locator('#prescription-errors')).toContainText('professional verification');
  await page.getByRole('checkbox',{name:/qualified eye-care professional/}).check();
  await page.getByRole('button',{name:'Add configuration to bag'}).click();
  await expect(page).toHaveURL(/\/cart$/);
  await expect(page.locator('.bag-total')).toContainText('6,790');
  const stored=await storage();for(const value of ['31.5','-1.25','sph','axis','prescriptionMethod'])expect(stored).not.toContain(value);
  expect(sent).toEqual([]);
  await page.getByRole('link',{name:'Edit lenses'}).click();await next(page);await next(page);
  await page.getByRole('radio',{name:/^Enter an existing prescription/}).check();
  await expect(page.locator('#rx-right-sph')).toHaveValue('');
});

test('provide-later path works and configurator is responsive',async({page})=>{
  await page.goto('/customize/the-harper');await next(page);
  await page.getByRole('radio',{name:/^Prescription Use/}).check();await next(page);
  await expect(page.getByRole('radio',{name:/^Provide prescription later/})).toBeChecked();
  await next(page);await next(page);await next(page);
  await page.getByRole('checkbox',{name:/qualified eye-care professional/}).check();
  await page.getByRole('button',{name:'Add configuration to bag'}).click();
  await expect(page.locator('.bag-items')).toContainText('Professional verification required');
  await page.goto('/customize/the-muse');
  for(const width of [360,768,1440]){await page.setViewportSize({width,height:900});await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
});

test('leaving and returning to the customizer clears temporary prescription values',async({page})=>{
  await page.goto('/customize/the-muse');await next(page);
  await page.getByRole('radio',{name:/^Prescription Use/}).check();await next(page);
  await page.getByRole('radio',{name:/^Enter an existing prescription/}).check();
  await page.locator('#rx-right-sph').fill('-2.25');
  await page.getByRole('navigation',{name:'Main navigation'}).getByRole('link',{name:'Eyeglasses',exact:true}).click();
  await expect(page).toHaveURL(/\/eyeglasses$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/customize\/the-muse$/);
  await expect(page.locator('.lens-step-panel')).toBeVisible();
  if(!await page.locator('#rx-right-sph').count()){
    await next(page);await page.getByRole('radio',{name:/^Prescription Use/}).check();await next(page);
    await page.getByRole('radio',{name:/^Enter an existing prescription/}).check();
  }
  await expect(page.locator('#rx-right-sph')).toHaveValue('');
});

test('cart revalidates saved configuration prices and removes sensitive extra properties',async({page})=>{
  await page.addInitScript(config=>{
    localStorage.setItem('velora-cart',JSON.stringify({version:3,items:[{key:'muse|custom:fixture',productId:'muse',colour:'Gold',lens:'Injected price',quantity:1,configuration:{...config,privateRx:'PRIVATE_VALUE'},price:1,privateRx:'PRIVATE_VALUE'}]}));
  },defaultLensConfiguration);
  await page.goto('/cart');
  await expect(page.locator('.bag-total')).toContainText('3,090');
  await expect.poll(()=>page.evaluate(()=>localStorage.getItem('velora-cart'))).not.toContain('PRIVATE_VALUE');
  await expect.poll(()=>page.evaluate(()=>localStorage.getItem('velora-cart'))).not.toContain('Injected price');
});
