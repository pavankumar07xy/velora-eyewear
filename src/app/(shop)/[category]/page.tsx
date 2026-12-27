import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { categories } from '@/data/products';
import Catalogue from '@/components/shop/Catalogue';
import CatalogueSkeleton from '@/components/shop/CatalogueSkeleton';

export function generateStaticParams() { return [...categories.map(c => ({ category: c.slug })), { category: 'offers' }]; }
export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const { category } = await params;
  const name = categories.find(c => c.slug === category)?.name ?? 'Offers';
  return { title: `${name} | VÉLORA`, description: `Explore the fictional VÉLORA ${name.toLowerCase()} collection. Sample prices and specifications.` };
}
export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  if (category !== 'offers' && !categories.some(c => c.slug === category)) notFound();
  return <Suspense fallback={<CatalogueSkeleton />}><Catalogue category={category} /></Suspense>;
}
