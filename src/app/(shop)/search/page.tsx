import { Suspense } from 'react';
import Catalogue from '@/components/shop/Catalogue';
import CatalogueSkeleton from '@/components/shop/CatalogueSkeleton';
export const metadata = { title: 'Find your frame | VÉLORA' };
export default function SearchPage() { return <Suspense fallback={<CatalogueSkeleton />}><Catalogue /></Suspense>; }
