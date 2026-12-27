import type { Product } from '@/data/products';

export type OverlayAsset = { kind: 'png'; src: string; width: number; height: number; pupilDistance: number; anchor: [number, number] };
export type ModelAsset = { kind: 'gltf'; src: string; widthUnits: number; bridgeOffset: [number, number, number]; rotation: [number, number, number] };
export type EyewearAsset = OverlayAsset | ModelAsset;
// Add only genuine, locally hosted, calibrated model assets here when available.
export const modelAssets: Partial<Record<string, ModelAsset>> = {};
const pngAssets = new Map<string, OverlayAsset>();
export function eyewearAsset(product: Product, colour: string): EyewearAsset {
  if (modelAssets[product.id]) return modelAssets[product.id]!;
  const shape = product.shape.toLowerCase().replace(' ', '-');
  const tone = product.colours.find(c => c.name === colour)?.name.toLowerCase() ?? product.colours[0].name.toLowerCase();
  const sun = product.category === 'Sunglasses' || product.category === 'Sports Eyewear';
  const src = `/try-on/frames/${shape}-${tone}${sun ? '-sun' : ''}.png`;
  if(!pngAssets.has(src)) pngAssets.set(src,{kind:'png',src,width:800,height:300,pupilDistance:340,anchor:[400,150]});
  return pngAssets.get(src)!;
}
export const tryOnPath = (slug?: string, colour?: string) => '/virtual-try-on' + (slug ? `?product=${encodeURIComponent(slug)}${colour ? `&colour=${encodeURIComponent(colour)}` : ''}` : '');
