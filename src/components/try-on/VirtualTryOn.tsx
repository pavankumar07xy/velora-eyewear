"use client";

import { Suspense, useCallback, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useRouter, useSearchParams } from 'next/navigation';
import { Camera, CameraOff, RotateCcw, ArrowUpRight, ShieldCheck, Heart, ChevronLeft, ChevronRight } from 'lucide-react';
import { money } from '@/data/products';
import { useCatalogue } from '@/context/DemoContext';
import { useShop } from '@/context/ShopContext';
import { eyewearAsset, tryOnPath } from '@/lib/try-on/assets';
import { useTryOnCamera } from './useTryOnCamera';
const ModelRenderer = dynamic(() => import('./ModelRenderer'), { ssr: false });


export default function VirtualTryOn() { return <Suspense fallback={<p className="section-wrap" role="status">Loading your eyewear studio…</p>}><Studio /></Suspense>; }
function Studio() {
  const catalogue=useCatalogue();
  const available=catalogue.filter(p=>p.dimensions && !p.archived);
  const frames=available.length?available:catalogue.filter(p=>p.dimensions);
  const params = useSearchParams();
  const router = useRouter();
  const product = frames.find(p => p.slug === params.get('product')) ?? frames[0];
  const colour = product.colours.find(c => c.name === params.get('colour'))?.name ?? product.colours[0].name;
  const asset = eyewearAsset(product, colour);
  const { video, canvas, pose, status, dimensions, start, stop, reset } = useTryOnCamera(asset);
  const { wishlist, save, add, ready } = useShop();
  const [added, setAdded] = useState('');
  const [modelError, setModelError] = useState(false);
  const modelFailure = useCallback(() => { setModelError(true); stop('The 3D asset could not load. The product-only preview remains available.', 'error'); }, [stop]);
  const active = ['requesting','loading','running'].includes(status.phase);
  const live = ['loading','running'].includes(status.phase);
  const png = asset.kind === 'png';
  function select(slug: string, tone?: string) { router.replace(tryOnPath(slug, tone), { scroll: false }); setModelError(false); }
  function scrollProducts(direction: number) { document.getElementById('tryon-products')?.scrollBy({ left: direction * 320, behavior: 'smooth' }); }
  return <div className="section-wrap tryon-page">
    <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span aria-current="page">Virtual try-on</span></nav>
    <div className="tryon-heading"><div><p className="eyebrow">A NEW POINT OF VIEW</p><h1>Your personal <em>eyewear studio.</em></h1><p>Explore frame styles with a real-time, locally tracked 2D preview.</p></div><span className="pill">2D STYLE PREVIEW</span></div>
    <div className="tryon-layout"><div><div className="camera-stage" style={{ aspectRatio: `${dimensions.width} / ${dimensions.height}` }}>
      <video ref={video} className={`tryon-video ${live ? '' : 'camera-hidden'}`} autoPlay muted playsInline aria-label="Mirrored live camera preview" />
      <canvas ref={canvas} className={`tryon-overlay ${live && png ? '' : 'camera-hidden'}`} aria-label="Face-tracked 2D eyewear overlay" />
      {!png && status.phase === 'running' && !modelError && <ModelRenderer asset={asset} pose={pose} dimensions={dimensions} onError={modelFailure} />}
      {!live && <div className="product-only-preview"><Image src={product.image} alt={`${product.name} — product-only preview, not a camera image`} fill sizes="(max-width: 800px) 100vw, 60vw" /><span>PRODUCT-ONLY PREVIEW · CAMERA OFF</span></div>}
      {status.phase === 'requesting' && <div className="camera-loading"><span className="camera-spinner" /><p>Waiting for your permission</p></div>}
      {status.phase === 'loading' && <div className="camera-loading"><span className="camera-spinner" /><p>Preparing local face tracking</p></div>}
      <div className="camera-label"><span className={live ? 'camera-dot live' : 'camera-dot'} />{live ? 'CAMERA ON · LOCAL PROCESSING' : 'CAMERA OFF'}</div>
      <span className="camera-brand">V.</span>
    </div><p className={`camera-status ${status.phase === 'error' ? 'camera-error' : ''}`} role="status">{status.message}</p>
      <div className="camera-controls">{!active ? <button className="button primary" onClick={() => void start()}><Camera size={17} />Start Camera</button> : <button className="button primary" onClick={() => stop()}><CameraOff size={17} />Stop Camera</button>}<button className="button camera-reset" disabled={status.phase !== 'running'} onClick={reset}><RotateCcw size={16} />Reset alignment</button><Link className="text-link" href={`/products/${product.slug}`} onClick={() => stop()}>Close try-on <ArrowUpRight size={14} /></Link></div>
      <div className="tryon-privacy"><ShieldCheck size={22} strokeWidth={1.3} /><p>Camera frames and landmarks stay in this browser. They are not uploaded, recorded or saved. No identity matching. The camera stops when you leave or hide this page.</p></div>
    </div><aside className="tryon-selection"><p className="eyebrow">YOUR CURRENT PERSPECTIVE</p><h2>{product.name}</h2><p className="tryon-product-subtitle">{product.category} · {product.shape}</p><div className="detail-price"><strong>{money(product.price)}</strong><span>Demo price</span></div>
      <div className="frame-only-display">{png ? <Image src={asset.src} alt={`${product.shape} style illustration in ${colour}`} width={800} height={300} /> : <Image src={product.image} alt={product.name} width={400} height={300} />}</div>
      <fieldset className="colour-options"><legend>Frame colour: {colour}</legend>{product.colours.map(c => <button type="button" key={c.name} aria-label={`Select ${c.name} colour`} aria-pressed={colour === c.name} className={colour === c.name ? 'selected' : ''} onClick={() => select(product.slug, c.name)}><span style={{ background: c.hex }} />{c.name}</button>)}</fieldset>
      <div className="detail-actions"><button className="button primary" disabled={!ready || !product.stock} onClick={() => { add(product, colour); setAdded(`${product.id}:${colour}`); }}>{product.stock ? 'Add to Cart' : 'Currently unavailable'}</button><button className="detail-wish" disabled={!ready} aria-label="Save selected frame to wishlist" aria-pressed={wishlist.includes(product.id)} onClick={() => save(product.id)}><Heart size={19} fill={wishlist.includes(product.id) ? 'currentColor' : 'none'} /></button></div>
      {added === `${product.id}:${colour}` && <p className="added-confirmation" role="status">Added to your bag in {colour}.</p>}
      <Link className="text-link" href={`/products/${product.slug}`}>View Product <ArrowUpRight size={17} /></Link>
      <p className="tryon-disclaimer">{png ? 'Flat, shape-based PNG illustrations for a fictional catalogue—not true 3D AR or exact replicas of the product photographs. Side views and depth occlusion are not simulated.' : 'Calibrated model preview. Appearance depends on the supplied asset.'} Virtual previews do not guarantee physical fit, lens performance or prescription suitability.</p>
    </aside></div>
    <section className="tryon-collection"><div className="section-heading"><div><p className="eyebrow">FIND YOUR NEXT FRAME</p><h2>A fresh <em>perspective.</em></h2></div><div className="tryon-carousel-controls"><button aria-label="Previous eyewear products" onClick={() => scrollProducts(-1)}><ChevronLeft size={18} /></button><button aria-label="Next eyewear products" onClick={() => scrollProducts(1)}><ChevronRight size={18} /></button></div></div><div id="tryon-products" className="tryon-products" aria-label="Select eyewear product">{frames.map(p => <button className={p.id === product.id ? 'selected' : ''} key={p.id} aria-pressed={p.id === product.id} aria-label={`Try ${p.name}`} onClick={() => select(p.slug)}><Image src={p.image} alt="" width={180} height={130} /><strong>{p.name}</strong><span>{money(p.price)} · Demo</span></button>)}</div></section>
  </div>;
}
