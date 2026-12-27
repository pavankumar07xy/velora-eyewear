"use client";

import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { categories } from '@/data/products';

const images = ['/images/hero.jpg', '/images/sunglasses.jpg', '/images/hero.jpg', '/images/contacts.jpg', '/images/optical.jpg', '/images/model.jpg', '/images/case.jpg', '/images/sunglasses.jpg'];
export default function Categories() {
  return <section className="categories section-wrap" aria-labelledby="category-title"><div className="section-heading centered"><p className="eyebrow">A FRAME FOR EVERY YOU</p><h2 id="category-title">Find your kind of <em>eyewear.</em></h2></div><div className="category-grid">{[...categories, { name: 'Offers', slug: 'offers' }].map((category, i) => <Link className="category" key={category.slug} href={`/${category.slug}`}><span className={`category-image category-${i}`}><Image src={images[i]} alt="" fill sizes="140px" /><span><ArrowUpRight size={22} /></span></span><span>{category.name}</span></Link>)}</div></section>;
}
