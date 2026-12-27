import CartContents from '@/components/shop/CartContents';
import Link from 'next/link';
export const metadata = { title: 'Your shopping bag | VÉLORA' };
export default function CartPage() { return <div className="section-wrap saved-page"><nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span aria-current="page">Shopping bag</span></nav><p className="eyebrow">A FRAME OF YOUR OWN</p><h1>Your shopping <em>bag.</em></h1><div className="cart-page-content"><CartContents /></div></div>; }
