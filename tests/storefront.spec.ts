import { expect, test } from "@playwright/test";

test("homepage renders, loads photography, and changes carousel slides", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/");
  await expect(page).toHaveTitle(/VÉLORA/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("See the world.");
  await page.getByRole("button", { name: "Next slide", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Chase the light.");
  await page.getByRole("button", { name: "Previous slide", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("See the world.");
  await page.evaluate(() => { for (const image of document.images) image.loading = "eager"; });
  await page.waitForFunction(() => [...document.images].every(img => img.complete && img.naturalWidth > 0));
  expect(errors).toEqual([]);
});

test("navigation opens the matching catalogue", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Eyeglasses", exact: true }).click();
  await expect(page).toHaveURL(/\/eyeglasses$/);
  await expect(page.locator(".catalogue-toolbar")).toContainText("10 products");
});

test("search finds products, handles no results, and restores focus", async ({ page }) => {
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Search products" });
  await trigger.click();
  const input = page.getByRole("searchbox");
  await input.fill("Muse");
  await expect(page.locator("dialog .product-card")).toHaveCount(1);
  await expect(page.getByRole("dialog")).toContainText("The Muse");
  await input.fill("no-such-frame");
  await expect(page.getByRole("heading", { name: "No frames found" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test("wishlist survives reload and can be removed", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Save The Muse to wishlist", exact: true }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Wishlist, 1 items" })).toBeVisible();
  await page.getByRole("button", { name: "Wishlist, 1 items" }).click();
  await expect(page.getByRole("dialog")).toContainText("The Muse");
  await page.getByRole("dialog").getByRole("button", { name: "Remove The Muse from wishlist" }).click();
  await expect(page.getByRole("dialog")).toContainText("A place for your favourites.");
});

test("cart adds products, changes quantity, persists, and removes items", async ({ page }) => {
  await page.goto("/");
  const product = page.locator("#bestsellers .product-card").first();
  await product.hover();
  await product.getByRole("button", { name: "Add to bag" }).click();
  await page.getByRole("button", { name: "Shopping bag, 1 items" }).click();
  await expect(page.getByRole("dialog")).toContainText("The Muse");
  await page.getByRole("button", { name: "Increase The Muse quantity" }).click();
  await expect(page.locator(".bag-total")).toContainText("4,980");
  await page.reload();
  await page.getByRole("button", { name: "Shopping bag, 2 items" }).click();
  await expect(page.getByRole("dialog")).toContainText("Continue to demo checkout");
  await page.getByRole("button", { name: "Remove The Muse from bag" }).click();
  await expect(page.getByRole("dialog")).toContainText("Your bag is waiting");
});

test("mobile navigation works with no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("button", { name: "Sunglasses", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page).toHaveURL(/\/sunglasses$/);
  await expect(page.locator(".catalogue-grid .product-card")).toHaveCount(9);
  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), { message: `No horizontal overflow at ${width}px` }).toBe(true);
  }
});

test("newsletter and try-on clearly communicate demo behavior", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Your next look, imagined/ }).click();
  await expect(page).toHaveURL(/virtual-try-on/);
  await expect(page.getByRole("button", { name: "Start Camera" })).toBeVisible();
  await page.goto("/");
  await page.getByRole("textbox", { name: "Email address", exact: true }).fill("preview@example.com");
  await page.getByRole("button", { name: "Subscribe to newsletter demo" }).click();
  await expect(page.getByRole("status").filter({ hasText: "No email was sent or stored" })).toBeVisible();
});
