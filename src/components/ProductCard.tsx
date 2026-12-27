"use client";
import { useCatalogue } from "@/context/DemoContext";

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { Heart, Plus, Eye, ScanFace } from 'lucide-react';
import { money, type Product } from '@/data/products';
import { useShop } from '@/context/ShopContext';
import { Modal } from './modal';
import ProductOptions from './shop/ProductOptions';
import { tryOnPath } from "@/lib/try-on/assets";

type Props = { product: Product; saved?: boolean; onWishlist?: () => void; onAdd?: () => void; catalogue?: boolean };
export function ProductCard({ product:initialProduct, saved, onWishlist, onAdd, catalogue = false }: Props) {
  const product=useCatalogue().find(p=>p.id===initialProduct.id) ?? initialProduct;
  const shop = useShop();
  const [view, setView] = useState<'quick' | null>(null);
  const isSaved = saved ?? shop.wishlist.includes(product.id);
  return <article className={`product-card ${catalogue ? 'catalogue-card' : ''}`}>
    <div className="product-photo"><Link className="product-image-link" href={`/products/${product.slug}`} aria-label={`View ${product.name}`}><Image src={product.image} alt={`${product.name} — illustrative ${product.category.toLowerCase()} photograph`} fill sizes="(max-width: 600px) 48vw, (max-width: 1000px) 33vw, 25vw" /></Link><span className="product-tag">{product.stock ? product.tag : 'OUT OF STOCK'}</span><button className={`wish-button ${isSaved ? 'saved' : ''}`} disabled={!shop.ready} aria-label={`${isSaved ? 'Remove' : 'Save'} ${product.name} ${isSaved ? 'from' : 'to'} wishlist`} aria-pressed={isSaved} onClick={onWishlist ?? (() => shop.save(product.id))}><Heart size={18} fill={isSaved ? 'currentColor' : 'none'} /></button>{!catalogue && <button disabled={!shop.ready || !product.stock} className="quick-add" onClick={onAdd ?? (() => shop.add(product))}><Plus size={16} />{product.stock ? 'Add to bag' : 'Out of stock'}</button>}</div>
    {catalogue && <span className="card-brand">VÉLORA · {product.category}</span>}
    <div className="product-meta"><h3><Link href={`/products/${product.slug}`}>{product.name}</Link></h3><span>{money(product.price)}</span></div><p className="product-style">{product.style}</p>
    {catalogue && product.originalPrice && <p className="original-price"><del>{money(product.originalPrice)}</del><span>Sample discount</span></p>}
    <div className="swatches" aria-label="Available sample colours">{product.colours.map(c => <span key={c.name} title={c.name} style={{ background: c.hex }} />)}<small>Demo price & specs</small></div>
    {catalogue && <><div className="catalogue-card-actions"><button onClick={() => setView('quick')} aria-label={`Quick view ${product.name}`}><Eye size={15} />Quick view</button><button disabled={!shop.ready || !product.stock} onClick={() => shop.add(product)} aria-label={`Add ${product.name} to bag`}><Plus size={15} />{product.stock ? 'Add to bag' : 'Unavailable'}</button></div>{product.dimensions && <Link className="card-tryon" href={tryOnPath(product.slug)}><ScanFace size={14} />Virtual try-on · 2D</Link>}</>}
    {view && <Modal title="A closer look" onClose={() => setView(null)} wide>{<div className="quick-view-layout"><div><Image src={product.image} alt={`Illustrative photograph for ${product.name}`} width={500} height={500} /><Link className="text-link" href={`/products/${product.slug}`}>View full product details →</Link></div><ProductOptions product={product} /></div>}</Modal>}
  </article>;
}
