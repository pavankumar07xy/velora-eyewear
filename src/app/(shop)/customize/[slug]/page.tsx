
import type { Metadata } from 'next';
import { products } from '@/data/products';
import ProductResolver from '@/components/demo/ProductResolver';
export function generateStaticParams() { return products.filter(p=>p.dimensions).map(p=>({slug:p.slug})); }
export async function generateMetadata({ params }: { params:Promise<{slug:string}> }):Promise<Metadata> {
  const { slug }=await params;const p=products.find(p=>p.slug===slug);
  return { title:`Customize ${p?.name ?? 'lenses'} | VÉLORA`, description:'Explore sample lens configurations. Prescription entries remain in temporary memory and require professional verification.' };
}
export default async function CustomizePage({ params }: { params:Promise<{slug:string}> }) {
  const { slug }=await params;
  return <ProductResolver slug={slug} customize/>;
}
