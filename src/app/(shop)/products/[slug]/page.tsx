
import type { Metadata } from 'next';
import { products } from '@/data/products';
import ProductResolver from '@/components/demo/ProductResolver';
export function generateStaticParams() { return products.map(p => ({ slug: p.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = products.find(p => p.slug === slug);
  return { title: `${product?.name ?? 'Product not found'} | VÉLORA`, description: 'Explore a VÉLORA fictional sample product. Prices, photographs and specifications are illustrative.' };
}
export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ProductResolver slug={slug} />;
}
