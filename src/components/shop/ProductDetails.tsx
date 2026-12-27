"use client";
import { useCatalogue } from "@/context/DemoContext";

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronRight, ZoomIn } from 'lucide-react';
import { categoryPath, type Product } from '@/data/products';
import { Modal } from '../modal';
import { ProductCard } from '../ProductCard';
import ProductOptions from './ProductOptions';

export default function ProductDetails({ product:initialProduct }: { product: Product }) {
  const products=useCatalogue();
  const product=products.find(p=>p.id===initialProduct.id) ?? initialProduct;
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  const related = products.filter(p => !p.archived && p.category === product.category && p.id !== product.id).slice(0, 4);
  return <div className="section-wrap product-detail-page"><nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><ChevronRight size={12} /><Link href={categoryPath(product.category)}>{product.category}</Link><ChevronRight size={12} /><span aria-current="page">{product.name}</span></nav><div className="detail-layout"><div className="product-gallery"><button className="gallery-main" onClick={() => setZoom(true)} aria-label={`Zoom image ${index + 1} of ${product.name}`}><Image src={product.images[index]} alt={`Illustrative photo ${index + 1} for ${product.name}`} fill sizes="(max-width: 700px) 95vw, 55vw" preload style={index === 1 ? { transform: "scale(1.55)" } : undefined} /><span><ZoomIn size={17} />Explore image</span></button><div className="gallery-thumbs">{product.images.map((image, i) => <button key={`${image}-${i}`} className={index === i ? 'selected' : ''} onClick={() => setIndex(i)} aria-label={`Show product image ${i + 1}`} aria-pressed={index === i}><Image src={image} alt="" width={85} height={75} style={i === 1 ? { transform: "scale(1.55)" } : undefined} /></button>)}</div><p className="demo-note">Overview and detail crop of illustrative collection photography. Selected colours and specifications may differ from the images.</p></div><ProductOptions product={product} /></div>
    <section className="product-specs"><div><p className="eyebrow">THE FINER DETAILS</p><h2>Considered in every <em>dimension.</em></h2><p>All measurements and specifications below are fictional demo data.</p></div><dl>{Object.entries({ Brand: product.brand, Category: product.category, Material: product.material, Shape: product.shape, Size: product.size, 'Rim type': product.rim, 'Product ID': product.id, ...(product.dimensions ? { 'Lens width': `${product.dimensions.lens} mm`, 'Bridge width': `${product.dimensions.bridge} mm`, 'Temple length': `${product.dimensions.temple} mm` } : { 'Frame dimensions': 'Not applicable' }) }).map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl></section>
    <section className="related-products"><div className="section-heading"><div><p className="eyebrow">ANOTHER POINT OF VIEW</p><h2>You might also <em>love.</em></h2></div><Link className="text-link" href={categoryPath(product.category)}>Explore the collection →</Link></div><div className="product-grid">{related.map(p => <ProductCard key={p.id} product={p} catalogue />)}</div></section>
    {zoom && <Modal title={`${product.name} — image detail`} onClose={() => setZoom(false)} wide><div className="zoom-image" tabIndex={0} aria-label="Enlarged product photograph. Scroll to explore."><Image src={product.images[index]} alt={`Enlarged illustrative photo for ${product.name}`} width={1400} height={1100} /></div><p className="demo-note">Scroll to explore the enlarged photograph. Press Escape to close.</p></Modal>}
  </div>;
}
