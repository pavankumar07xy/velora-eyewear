import type { OverlayAsset } from './assets';
import type { FramePose } from './tracking';

export interface EyewearRenderer { draw(pose: FramePose | null): void; dispose(): void }
export class PngRenderer implements EyewearRenderer {
  private image: HTMLImageElement | null = null;
  private revision = 0;
  private asset: OverlayAsset | null = null;
  constructor(private canvas: HTMLCanvasElement) {}
  async setAsset(asset: OverlayAsset) {
    const revision = ++this.revision;
    this.image = null;
    this.asset = asset;
    this.draw(null);
    const image = new Image();
    image.src = asset.src;
    await image.decode();
    if (revision === this.revision) this.image = image;
  }
  draw(pose: FramePose | null) {
    const ctx = this.canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    if (!pose || !this.image || !this.asset) return;
    const scale = pose.eyeDistance / this.asset.pupilDistance;
    ctx.save();
    ctx.translate(pose.x, pose.y);
    ctx.rotate(pose.roll);
    // A modest affine projection follows pose; it is still a flat PNG, not 3D.
    ctx.transform(scale, 0, Math.sin(pose.yaw) * scale * .16, scale * Math.cos(pose.pitch), 0, 0);
    ctx.drawImage(this.image, -this.asset.anchor[0], -this.asset.anchor[1], this.asset.width, this.asset.height);
    ctx.restore();
  }
  dispose() { this.revision++; this.image = null; this.asset = null; this.draw(null); }
}
