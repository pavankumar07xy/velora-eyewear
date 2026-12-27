"use client";
import { notFound } from 'next/navigation';
import { useDemo } from '@/context/DemoContext';
import ProductDetails from '@/components/shop/ProductDetails';
import LensCustomizer from '@/components/lenses/LensCustomizer';
import CatalogueSkeleton from '@/components/shop/CatalogueSkeleton';
export default function ProductResolver({slug,customize=false}:{slug:string;customize?:boolean}){
 const {ready,catalogue}=useDemo();if(!ready)return <CatalogueSkeleton/>;
 const product=catalogue.find(p=>p.slug===slug);if(!product||(customize&&!product.dimensions))notFound();
 return customize?<LensCustomizer key={product.id} product={product}/>:<ProductDetails key={product.id} product={product}/>;
}
