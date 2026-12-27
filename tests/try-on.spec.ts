import { expect, test } from '@playwright/test';
import { framePose, smoothPose } from '../src/lib/try-on/tracking';

test('product-only studio switches products and colours without requesting a camera', async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(navigator.mediaDevices, 'getUserMedia', { value: () => { throw new Error('Camera must not be requested'); } }); });
  await page.goto('/virtual-try-on?product=the-muse&colour=Crystal');
  await expect(page.getByRole('heading', { name: 'The Muse', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Select Crystal colour' })).toHaveAttribute('aria-pressed','true');
  await page.getByRole('button', { name: 'Try The Harper', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'The Harper', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Select Blush colour' }).click();
  await expect(page).toHaveURL(/colour=Blush/);
  await page.getByRole('button', { name: 'Add to Cart', exact: true }).click();
  await page.goto('/cart');
  await expect(page.locator('.bag-items')).toContainText('The Harper');
  await expect(page.locator('.bag-items')).toContainText('Blush');
});

test('permission denial and unsupported browsers keep the product preview available', async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(navigator.mediaDevices, 'getUserMedia', { value: async () => { throw new DOMException('Denied','NotAllowedError'); } }); });
  await page.goto('/virtual-try-on');
  await page.getByRole('button', { name: 'Start Camera' }).click();
  await expect(page.locator('.camera-status')).toContainText('permission was denied');
  await expect(page.locator('.product-only-preview')).toBeVisible();
  await page.addInitScript(() => { Object.defineProperty(navigator, 'mediaDevices', { value: undefined }); });
  await page.reload();
  await page.getByRole('button', { name: 'Start Camera' }).click();
  await expect(page.locator('.camera-status')).toContainText('supported browser');
});

test('stopping a pending permission request disposes a late stream', async ({ page }) => {
  await page.addInitScript(() => {
    const state = window as unknown as { resolveCamera: () => void; testTrack: MediaStreamTrack };
    Object.defineProperty(navigator.mediaDevices, 'getUserMedia', { value: () => new Promise<MediaStream>(resolve => {
      state.resolveCamera = () => {
        const canvas = document.createElement('canvas'); canvas.width = 640; canvas.height = 480;
        const stream = canvas.captureStream(15); state.testTrack = stream.getTracks()[0]; resolve(stream);
      };
    }) });
  });
  await page.goto('/virtual-try-on');
  await page.getByRole('button', { name: 'Start Camera' }).click();
  await page.getByRole('button', { name: 'Stop Camera' }).click();
  await page.evaluate(() => (window as unknown as { resolveCamera: () => void }).resolveCamera());
  await expect.poll(() => page.evaluate(() => (window as unknown as { testTrack: MediaStreamTrack }).testTrack.readyState)).toBe('ended');
  await expect(page.locator('.product-only-preview')).toBeVisible();
});

test('real MediaPipe tracks a test image stream, changes its pose, and stops on navigation', async ({ page }) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  const uploads: string[] = [];
  page.on('request', request => { if (request.method() !== 'GET' || !request.url().startsWith('http://localhost:3005/')) uploads.push(request.url()); });
  page.on('pageerror', error => errors.push(error.message));
  // Camera input is a local stock-photo canvas stream. The detector itself is
  // the actual shipped MediaPipe model: no mocked landmarks or tracking output.
  await page.addInitScript(() => {
    const state = window as unknown as { testTrack: MediaStreamTrack; shiftFace: number; hideFace?: boolean };
    state.shiftFace = 0;
    Object.defineProperty(navigator.mediaDevices, 'getUserMedia', { value: async () => {
      const image = new Image(); image.src = '/face-fixture.jpg'; await image.decode();
      const canvas = document.createElement('canvas'); canvas.width = 640; canvas.height = 480;
      const ctx = canvas.getContext('2d')!;
      const paint = () => { ctx.fillStyle = '#eee'; ctx.fillRect(0,0,640,480); if (!state.hideFace) ctx.drawImage(image, 150 + state.shiftFace, 0, 340, 480); if (state.testTrack?.readyState !== 'ended') requestAnimationFrame(paint); };
      const stream = canvas.captureStream(20); state.testTrack = stream.getTracks()[0]; paint(); return stream;
    } });
  });
  await page.route('**/face-fixture.jpg', route => route.fulfill({ path: 'tests/fixtures/face.jpg', contentType: 'image/jpeg' }));
  await page.goto('/virtual-try-on');
  await page.getByRole('button', { name: 'Start Camera' }).click();
  await expect(page.locator('.camera-status')).toContainText('Tracking your face', { timeout: 60000 });
  const centre = () => page.locator('.tryon-overlay').evaluate((el: HTMLCanvasElement) => {
    const data = el.getContext('2d')!.getImageData(0,0,el.width,el.height).data;
    let total=0, weighted=0;
    for(let y=0;y<el.height;y++)for(let x=0;x<el.width;x++){ const alpha=data[(y*el.width+x)*4+3]; total+=alpha; weighted+=x*alpha; }
    return total ? weighted/total : -1;
  });
  await expect.poll(centre).toBeGreaterThan(0);
  const initial = await centre();
  await page.evaluate(() => { (window as unknown as { shiftFace: number }).shiftFace = 65; });
  await expect.poll(centre, { timeout: 15000 }).toBeGreaterThan(initial + 30);
  await page.evaluate(() => { (window as unknown as { hideFace: boolean }).hideFace = true; });
  await expect.poll(centre).toBe(-1);
  await page.evaluate(() => { (window as unknown as { hideFace: boolean }).hideFace = false; });
  await expect.poll(centre).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Try The Harper', exact: true }).click();
  await expect(page.locator('.camera-status')).toContainText('Tracking your face');
  await page.getByRole('button', { name: 'Reset alignment' }).click();
  await expect.poll(centre).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Stop Camera' }).click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { testTrack: MediaStreamTrack }).testTrack.readyState)).toBe('ended');
  await page.getByRole('button', { name: 'Start Camera' }).click();
  await expect(page.locator('.camera-status')).toContainText('Tracking your face', { timeout: 60000 });
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable:true, value:true }); document.dispatchEvent(new Event('visibilitychange')); });
  await expect.poll(() => page.evaluate(() => (window as unknown as { testTrack: MediaStreamTrack }).testTrack.readyState)).toBe('ended');
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable:true, value:false }); });
  await page.getByRole('button', { name: 'Start Camera' }).click();
  await expect(page.locator('.camera-status')).toContainText('Tracking your face', { timeout:60000 });
  await page.getByRole('link', { name: 'Close try-on' }).click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { testTrack: MediaStreamTrack }).testTrack.readyState)).toBe('ended');
  expect(errors).toEqual([]);
  expect(uploads).toEqual([]);
});

test('pose smoothing handles invalid input and the rotation wrap boundary', () => {
  expect(framePose([], 640,480)).toBeNull();
  const p = { x: 0, y: 0, eyeDistance: 100, roll: Math.PI-.01, yaw: 0, pitch: 0 };
  const result = smoothPose(p,{...p,x:100,roll:-Math.PI+.01},33);
  expect(result.x).toBeGreaterThan(0); expect(result.x).toBeLessThan(100);
  expect(Math.abs(result.roll-p.roll)).toBeLessThan(.02);
});

test('tracking initialization failure releases the camera and retains product-only mode', async ({ page }) => {
  await page.route('**/try-on/face_landmarker.task', route => route.abort());
  await page.addInitScript(() => {
    const state = window as unknown as { testTrack: MediaStreamTrack };
    Object.defineProperty(navigator.mediaDevices, 'getUserMedia', { value: async () => {
      const c = document.createElement('canvas'); c.width=640; c.height=480;
      c.getContext('2d')!.fillRect(0,0,640,480);
      const stream=c.captureStream(15); state.testTrack=stream.getTracks()[0]; return stream;
    } });
  });
  await page.goto('/virtual-try-on');
  await page.getByRole('button', { name: 'Start Camera' }).click();
  await expect(page.locator('.camera-status')).toContainText('could not start', { timeout:30000 });
  await expect.poll(() => page.evaluate(() => (window as unknown as { testTrack: MediaStreamTrack }).testTrack.readyState)).toBe('ended');
  await expect(page.locator('.product-only-preview')).toBeVisible();
});

test('studio remains usable at mobile and tablet widths', async ({ page }) => {
  await page.goto('/virtual-try-on');
  for(const width of [360,390,768,1440]) {
    await page.setViewportSize({ width, height:900 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await expect(page.getByRole('button', { name:'Start Camera' })).toBeVisible();
  }
});
