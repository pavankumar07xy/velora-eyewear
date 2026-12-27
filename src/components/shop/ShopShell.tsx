"use client";

import { useState, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useDemo } from '@/context/DemoContext';
import { useShop } from '@/context/ShopContext';
import { shopPath } from '@/data/products';
import AnnouncementBar from '../AnnouncementBar';
import Navbar from '../Navbar';
import Footer from '../Footer';
import { Modal } from '../modal';
import TryOnContent from './TryOnContent';
import MobileBottomNav from '../MobileBottomNav';

export default function ShopShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const {personaId}=useDemo();
  const { wishlist, bagCount } = useShop();
  const [menu, setMenu] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const [dialog, setDialog] = useState<string | null>(null);
  function shop(value: string) { setMobile(false); router.push(shopPath(value)); }
  function open(value: 'search' | 'wishlist' | 'cart' | 'account') {
    if (value === 'account') { setMobile(false); router.push(personaId ? '/profile' : '/login'); }
    else { setMobile(false); router.push(`/${value}`); }
  }
  const primaryNavigation = [
    ['EYEGLASSES', '/eyeglasses'],
    ['SUNGLASSES', '/sunglasses'],
    ['COMPUTER GLASSES', '/computer-glasses'],
    ['CONTACT LENSES', '/contact-lenses'],
    ['ACCESSORIES', '/accessories'],
    ['OFFERS', '/offers'],
    ['REVIEWS', '/#reviews'],
    ['OUR DOCTOR', '/#doctor'],
    ['CONTACT', '/#contact'],
  ];
  return <><a className="skip-link" href="#main">Skip to content</a><AnnouncementBar /><Navbar menu={menu} setMenu={setMenu} mobile={mobile} setMobile={setMobile} wishlist={wishlist} bagCount={bagCount} shop={shop} open={open} /><main id="main" className="shop-main">{children}</main><Footer shop={shop} showInfo={setDialog} onTryOn={() => router.push('/virtual-try-on')} /><MobileBottomNav />{mobile && <Modal title="Explore VÉLORA" onClose={() => setMobile(false)}><nav className="mobile-nav" aria-label="Mobile navigation">{primaryNavigation.map(([label, href]) => <Link className={`nav-link${pathname === href ? ' active' : ''}`} aria-current={pathname === href ? 'page' : undefined} key={href} href={href} onClick={() => setMobile(false)}>{label}</Link>)}{['virtual-try-on','about','faq','store-locator','admin'].map(path => { const href = `/${path}`; return <Link className={pathname === href ? 'active' : undefined} aria-current={pathname === href ? 'page' : undefined} key={path} href={href} onClick={() => setMobile(false)}>{path.charAt(0).toUpperCase() + path.slice(1)} →</Link>; })}</nav></Modal>}{dialog && <Modal title={dialog} onClose={() => setDialog(null)}>{dialog === 'Virtual try-on' ? <TryOnContent /> : <div className="info-content"><p>This is a VÉLORA concept storefront. Accounts, social channels, store contact details, shipping, returns and warranties are not connected or verified.</p><p>Your wishlist and bag are saved in this browser. Sample prices, discounts and specifications are demo data. No payments or orders are accepted.</p></div>}</Modal>}</>;
}
