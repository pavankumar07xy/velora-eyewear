import { expect, test } from '@playwright/test';
import { categories, products } from '../src/data/products';

test('all categories, offers, and invalid products resolve correctly', async ({ page }) => {
  for (const category of categories) {
    await page.goto(`/${category.slug}`);
    await expect(page.locator('.catalogue-heading h1')).toContainText(category.name);
    await expect(page.locator('.catalogue-toolbar')).toContainText(`${products.filter(p=>p.category===category.name).length} products`);
    await expect(page.locator('.catalogue-grid .product-card')).toHaveCount(products.filter(p=>p.category===category.name).length);
    await expect(page.locator('.catalogue-grid .product-card').first().getByRole('link').first()).toHaveAttribute('href', /\/products\/the-/);
  }
  await page.goto('/offers');
  await expect(page.locator('.catalogue-heading')).toContainText('offers edit');
  await expect(page.locator('.original-price').first()).toBeVisible();
  await page.goto('/products/nonexistent-frame');
  await expect(page.getByText('This page or product could not be found.', { exact: true })).toBeVisible();
  await expect(page.getByRole('link',{name:'Explore eyewear',exact:true})).toBeVisible();
});

test('all 64 products have unique IDs, slugs and valid category distribution', () => {
  expect(products).toHaveLength(64);
  expect(new Set(products.map(p => p.id)).size).toBe(64);
  expect(new Set(products.map(p => p.slug)).size).toBe(64);
  for (const [index,c] of categories.entries()) expect(products.filter(p => p.category === c.name)).toHaveLength(index===0?10:9);
  for (const p of products) {
    expect(p.price).toBeGreaterThan(0);
    expect(p.colours.length).toBeGreaterThan(0);
    expect(p.images.length).toBeGreaterThan(0);
    if (p.originalPrice) expect(p.originalPrice).toBeGreaterThan(p.price);
  }
});

test('filters combine, chips remove selections and clear-all restores products', async ({ page }) => {
  await page.goto('/search');
  const sidebar = page.getByRole('complementary', { name: 'Product filters' });
  await sidebar.getByLabel('Eyeglasses', { exact: true }).check();
  await expect(page.locator('.catalogue-toolbar')).toContainText('10 products');
  await sidebar.getByLabel('In stock', { exact: true }).check();
  const expected = products.filter(p => p.category === 'Eyeglasses' && p.stock).length;
  await expect(page.locator('.catalogue-toolbar')).toContainText(`${expected} products`);
  await page.getByRole('button', { name: 'Remove Availability: In stock', exact: true }).click();
  await expect(page.locator('.catalogue-grid .product-card')).toHaveCount(10);
  await sidebar.getByRole('button', { name: 'Clear all' }).click();
  await expect(page.locator('.catalogue-toolbar')).toContainText('64 products');
  await sidebar.getByRole('spinbutton', { name: 'Maximum price' }).fill('100');
  await expect(page.getByRole('heading', { name: 'A fresh perspective awaits.' })).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters', exact: true }).click();
  await expect(page.locator('.catalogue-grid .product-card')).toHaveCount(12);
});

test('sorting, load-more and query navigation work', async ({ page }) => {
  await page.goto('/search');
  await page.getByLabel('Sort products').selectOption('price-low');
  const prices = await page.locator('.product-meta>span').allTextContents();
  const numbers = prices.map(value => Number(value.replace(/\D/g, '')));
  expect(numbers).toEqual([...numbers].sort((a,b) => a-b));
  await page.getByRole('button', { name: 'Load more products' }).click();
  await expect(page.locator('.catalogue-grid .product-card')).toHaveCount(24);
  await page.getByRole('searchbox', { name: 'Search the collection' }).fill('Muse');
  await page.locator('.catalogue-search').getByRole('button', { name: 'Search' }).click();
  await expect(page).toHaveURL(/q=Muse/);
  await expect(page.locator('.catalogue-grid .product-card')).toHaveCount(1);
  await expect(page.locator('.catalogue-grid')).toContainText('The Muse');
  await page.goto('/search?q=no-match-1234');
  await expect(page.locator('.catalogue-toolbar')).toContainText('0 products');
});

test('quick view, concept entry and focus restoration work', async ({ page }) => {
  await page.goto('/sunglasses');
  const trigger = page.getByRole('button', { name: 'Quick view The Muse', exact: true });
  await trigger.click();
  await expect(page.getByRole('dialog')).toContainText('The Muse');
  await page.getByRole('dialog').getByRole('button', { name: 'Add to bag', exact: true }).click();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await expect(page.getByRole('button', { name: 'Shopping bag, 1 items' })).toBeVisible();
  await page.locator('.catalogue-card').first().getByRole('link', { name: 'Virtual try-on · 2D' }).click();
  await expect(page).toHaveURL(/virtual-try-on\?product=the-muse/);
  await expect(page.getByRole('button', { name: 'Start Camera' })).toBeVisible();
});

test('product gallery, selected options and separate cart variants persist', async ({ page }) => {
  await page.goto('/products/the-muse');
  await page.getByRole('button', { name: 'Show product image 2' }).click();
  await expect(page.getByRole('button', { name: 'Show product image 2' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Zoom image 2 of The Muse' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Select Crystal colour' }).click();
  await page.getByRole('radio', { name: /Single vision/ }).check();
  await page.locator('.detail-actions').getByRole('button', { name: 'Add to bag' }).click();
  await page.getByRole('radio', { name: /Frame only/ }).check();
  await page.locator('.detail-actions').getByRole('button', { name: 'Add to bag' }).click();
  await page.goto('/cart');
  await expect(page.locator('.bag-item')).toHaveCount(2);
  await expect(page.locator('.bag-items')).toContainText('Crystal · Single vision');
  await expect(page.locator('.bag-total')).toContainText('5,580');
  await page.locator('.bag-item').first().getByRole('button', { name: 'Increase The Muse quantity' }).click();
  await expect(page.locator('.bag-total')).toContainText('8,670');
  await page.reload();
  await expect(page.locator('.bag-total')).toContainText('8,670');
  await page.locator('.bag-item').first().getByRole('button', { name: 'Remove The Muse from bag' }).click();
  await expect(page.locator('.bag-item')).toHaveCount(1);
});

test('wishlist synchronizes across homepage and route; legacy bag migrates', async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem('seeded')) {
      localStorage.setItem('velora-cart', JSON.stringify({ muse: 2 }));
      localStorage.setItem('velora-wishlist', JSON.stringify(['muse']));
      localStorage.setItem('seeded', 'true');
    }
  });
  await page.goto('/wishlist');
  await expect(page.locator('.catalogue-grid .product-card')).toHaveCount(1);
  await page.getByRole('button', { name: 'Remove The Muse from wishlist' }).click();
  await expect(page.getByRole('heading', { name: 'A place for your favourites.' })).toBeVisible();
  await page.goto('/cart');
  await expect(page.locator('.bag-total')).toContainText('4,980');
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Shopping bag, 2 items' })).toBeVisible();
});

test('out-of-stock item cannot be added; mobile drawer and layouts work', async ({ page }) => {
  const product = products.find(p => !p.stock)!;
  await page.goto(`/products/${product.slug}`);
  await expect(page.locator('.detail-actions .primary')).toBeDisabled();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/search');
  await page.getByRole('button', { name: 'Filters', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Eyeglasses', { exact: true }).check();
  await dialog.getByRole('button', { name: 'Show 10 products' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.locator('.catalogue-grid .product-card')).toHaveCount(10);
  for (const route of ['/search', '/products/the-muse', '/cart', '/wishlist']) {
    await page.goto(route);
    for (const width of [360, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    }
  }
});

test('catalogue selections survive reload, product navigation and browser Back', async ({ page }) => {
  await page.goto('/search?category=Eyeglasses&stock=In+stock&sort=price-high&min=1000&limit=24');
  const sidebar = page.getByRole('complementary', { name: 'Product filters' });
  await expect(sidebar.getByLabel('Eyeglasses', { exact: true })).toBeChecked();
  await expect(sidebar.getByLabel('In stock', { exact: true })).toBeChecked();
  await expect(page.getByLabel('Sort products')).toHaveValue('price-high');
  const names = await page.locator('.catalogue-grid .product-meta h3').allTextContents();
  await page.locator('.catalogue-grid .product-image-link').first().click();
  await expect(page).toHaveURL(/\/products\//);
  await page.goBack();
  await expect(page.getByLabel('Sort products')).toHaveValue('price-high');
  await expect(page.locator('.catalogue-grid .product-meta h3')).toHaveText(names);
  await page.reload();
  await expect(sidebar.getByLabel('Eyeglasses', { exact: true })).toBeChecked();
  await expect(sidebar.getByRole('spinbutton', { name: 'Minimum price' })).toHaveValue('1000');
  await expect(page.locator('.catalogue-grid .product-meta h3')).toHaveText(names);
  await sidebar.getByRole('button', { name: 'Clear all' }).click();
  await expect(page.locator('.catalogue-toolbar')).toContainText('64 products');
  await expect(page).not.toHaveURL(/category=|stock=|min=|limit=/);
});

test('load more is restored from the catalogue URL', async ({ page }) => {
  await page.goto('/search');
  await page.getByRole('button', { name: 'Load more products' }).click();
  await expect(page).toHaveURL(/limit=24/);
  await page.reload();
  await expect(page.locator('.catalogue-grid .product-card')).toHaveCount(24);
});

for (const broken of ['wishlist', 'cart'] as const) {
  test(`corrupt ${broken} storage does not discard the other saved collection`, async ({ page }) => {
    await page.addInitScript(broken => {
      if (localStorage.getItem('seeded')) return;
      localStorage.setItem('velora-wishlist', broken === 'wishlist' ? '{invalid-json' : JSON.stringify(['muse']));
      localStorage.setItem('velora-cart', broken === 'cart' ? '{invalid-json' : JSON.stringify({ muse: 2 }));
      localStorage.setItem('seeded', 'true');
    }, broken);
    await page.goto(broken === 'wishlist' ? '/cart' : '/wishlist');
    if (broken === 'wishlist') await expect(page.locator('.bag-total')).toContainText('4,980');
    else await expect(page.locator('.catalogue-grid .product-card')).toHaveCount(1);
    await page.reload();
    if (broken === 'wishlist') await expect(page.locator('.bag-total')).toContainText('4,980');
    else await expect(page.locator('.catalogue-grid')).toContainText('The Muse');
  });
}
