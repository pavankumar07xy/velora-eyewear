"use client";
import { useCatalogue } from "@/context/DemoContext";
import Link from 'next/link';
import { Heart } from 'lucide-react';
import { useShop } from '@/context/ShopContext';

import { ProductCard } from '../ProductCard';
import CatalogueSkeleton from './CatalogueSkeleton';
export default function Wishlist() {
  const products = useCatalogue();
  const { ready, wishlist } = useShop();
  if (!ready) return <CatalogueSkeleton />;
  return <div className="section-wrap saved-page"><nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span aria-current="page">Wishlist</span></nav><p className="eyebrow">A LITTLE MORE YOU</p><h1>Your <em>wishlist.</em></h1><p className="saved-count" role="status">{wishlist.length} saved favourites · demo collection</p>{wishlist.length ? <div className="catalogue-grid">{products.filter(p => wishlist.includes(p.id)).map(p => <ProductCard key={p.id} product={p} catalogue />)}</div> : <div className="empty"><Heart /><h2>A place for your favourites.</h2><p>Tap the heart on a frame to save it for later.</p><Link className="button primary" href="/eyeglasses">Find your frame</Link></div>}</div>;
}
