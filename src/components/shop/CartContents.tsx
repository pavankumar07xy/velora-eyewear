"use client";
import { useCatalogue } from "@/context/DemoContext";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { money } from "@/data/products";
import { lensBreakdown, lensCoatings } from "@/data/lenses";
import { itemPrice, useShop } from "@/context/ShopContext";

export default function CartContents() {
  const products = useCatalogue();
  const { items, ready, quantity, remove } = useShop();
  if (!ready) return <p role="status">Loading your bag…</p>;
  if (!items.length) return <div className="empty"><ShoppingBag /><h3>A little room for something you.</h3><p>Your bag is waiting for its first frame.</p><Link className="button primary" href="/eyeglasses">Explore the collection</Link></div>;
  const total = items.reduce((sum, item) => { const p = products.find(p => p.id === item.productId)!; return sum + itemPrice(p, item) * item.quantity; }, 0);
  return <div className="cart-contents"><div className="bag-items">{items.map(item => {
    const p = products.find(p => p.id === item.productId)!;
    return <article className="bag-item" key={item.key}>
      <Link href={`/products/${p.slug}`}><Image src={p.image} alt={p.name} width={95} height={95} /></Link>
      <div><Link href={`/products/${p.slug}`}><h3>{p.name}</h3></Link><p>{item.colour} · {item.lens}</p><strong>{money(itemPrice(p, item))}</strong>{item.configuration && <><p>Index {item.configuration.index} · {item.configuration.material}</p><p>{lensCoatings.filter(c=>item.configuration![c.id]).map(c=>c.label).join(', ') || 'No optional coatings'}</p><details className="cart-lens-breakdown"><summary>Sample price breakdown</summary><dl>{lensBreakdown(p.price,item.configuration).map(part=><div key={part.label}><dt>{part.label}</dt><dd>{money(part.price)}</dd></div>)}</dl></details>{item.configuration.mode === 'prescription' && <p className="cart-verification">Prescription not stored. Professional verification required before fulfillment.</p>}</>}{p.dimensions && <Link className="cart-edit-lenses" href={`/customize/${p.slug}?edit=${encodeURIComponent(item.key)}`}>{item.configuration ? 'Edit lenses' : 'Customize lenses'}</Link>}{!p.stock && <p>Currently unavailable in this demo</p>}<div className="quantity"><button aria-label={`Decrease ${p.name} quantity`} onClick={() => quantity(item.key, -1)}><Minus size={13} /></button><span aria-live="polite">{item.quantity}</span><button aria-label={`Increase ${p.name} quantity`} onClick={() => quantity(item.key, 1)} disabled={item.quantity >= 99 || !p.stock}><Plus size={13} /></button></div></div>
      <button className="icon-button" aria-label={`Remove ${p.name} from bag`} onClick={() => remove(item.key)}><Trash2 size={17} /></button>
    </article>;
  })}</div><div className="bag-total"><span>Subtotal</span><strong>{money(total)}</strong></div><p className="demo-note">Demo total, including selected sample lens options. Shipping, taxes, product specifications, offers and availability are unverified. Checkout is a local simulation; no real orders or payments are accepted.</p><p className="checkout-note">Explore a fictional checkout with fixed sample details. No real payment is processed. Demo coupons: DEMO10 and WELCOME500.</p><Link className="button primary full cart-checkout-link" href="/checkout">Continue to demo checkout →</Link><Link className="text-link" href="/eyeglasses">Continue exploring →</Link></div>;
}
