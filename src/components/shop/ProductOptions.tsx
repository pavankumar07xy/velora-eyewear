"use client";
import { useCatalogue } from "@/context/DemoContext";

import { useState } from 'react';
import { Heart, ScanFace, ShoppingBag } from 'lucide-react';
import { money, type Product } from '@/data/products';
import { lenses, useShop } from '@/context/ShopContext';
import Link from "next/link";
import { tryOnPath } from "@/lib/try-on/assets";

export default function ProductOptions({ product:initialProduct }: { product: Product }) {
  const product=useCatalogue().find(p=>p.id===initialProduct.id) ?? initialProduct;
  const { save, add, wishlist, ready } = useShop();
  const [colour, setColour] = useState(product.colours[0].name);
  const [lens, setLens] = useState<string>('Frame only');
  const [added, setAdded] = useState('');
  const lensPrice = lenses.find(option => option.name === lens)?.price ?? 0;
  const saved = wishlist.includes(product.id);
  return <div className="product-options">
    <span className="eyebrow">VÉLORA · {product.category}</span>
    <h1>{product.name}</h1><p className="detail-subtitle">{product.shape === 'Not applicable' ? product.category : `${product.shape} · ${product.material} · ${product.size}`}</p>
    <div className="detail-price"><strong>{money(product.price + lensPrice)}</strong>{product.originalPrice && <del>{money(product.originalPrice + lensPrice)}</del>}<span>Demo price{product.originalPrice ? ' & discount' : ''}</span></div>
    <p className="demo-note">Fictional product. Specifications and colours are sample data; photography is illustrative and may differ from the selected design.</p>
    <fieldset className="colour-options"><legend>Colour: {colour}</legend>{product.colours.map(c => <button key={c.name} type="button" aria-label={`Select ${c.name} colour`} aria-pressed={colour === c.name} className={colour === c.name ? 'selected' : ''} onClick={() => setColour(c.name)}><span style={{ background: c.hex }} />{c.name}</button>)}</fieldset>
    {product.dimensions && <fieldset className="lens-options"><legend>Select lenses</legend>{lenses.map(option => <label key={option.name}><input type="radio" name={`lens-${product.id}`} value={option.name} checked={lens === option.name} onChange={() => setLens(option.name)} /><span>{option.name}</span><small>{option.price ? `+ ${money(option.price)}` : 'Included'}</small></label>)}<p className="demo-note">Quick lens choices do not collect a prescription. Use Customize lenses for the full demo; professional verification is not provided.</p></fieldset>}
    {product.dimensions && <Link className="button lens-customize-entry" href={`/customize/${product.slug}?colour=${encodeURIComponent(colour)}`}>Customize lenses <span aria-hidden="true">→</span></Link>}
    <span className={`stock-label ${!product.stock ? 'unavailable' : ''}`}>{product.stock ? 'In stock — demo availability' : 'Out of stock — demo availability'}</span>
    <div className="detail-actions"><button disabled={!ready || !product.stock} className="button primary" onClick={() => { add(product, colour, lens); setAdded(`${colour}|${lens}`); }}><ShoppingBag size={17} />{product.stock ? 'Add to bag' : 'Currently unavailable'}</button><button disabled={!ready} className="detail-wish" aria-label={`${saved ? 'Remove' : 'Save'} ${product.name} ${saved ? 'from' : 'to'} wishlist`} aria-pressed={saved} onClick={() => save(product.id)}><Heart size={20} fill={saved ? 'currentColor' : 'none'} /></button></div>
    {added === `${colour}|${lens}` && <p className="added-confirmation" role="status">Added to your bag with the selected options.</p>}
    {product.dimensions && <Link className="text-link" href={tryOnPath(product.slug, colour)}><ScanFace size={17} />Virtual try-on · 2D preview</Link>}
  </div>;
}
