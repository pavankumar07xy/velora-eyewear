"use client";
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { RotateCcw } from 'lucide-react';
import { useDemo } from '@/context/DemoContext';
import { useShop } from '@/context/ShopContext';
import { Modal } from '@/components/modal';
export function DemoPage({eyebrow,title,intro,children}:{eyebrow:string;title:string;intro:string;children:ReactNode}){
 return <div className="section-wrap demo-page"><nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span aria-current="page">{title}</span></nav><header className="demo-page-heading"><p className="eyebrow">{eyebrow}</p><h1>{title}<em>.</em></h1><p>{intro}</p></header>{children}</div>;
}
export function ResetDemo(){
 const [confirm,setConfirm]=useState(false);const demo=useDemo();const shop=useShop();const router=useRouter();
 function reset(){for(const key of ['velora-cart','velora-wishlist','velora-demo'])try{localStorage.removeItem(key);}catch{}demo.reset();shop.reset();setConfirm(false);router.replace('/');}
 return <><button className="reset-demo" onClick={()=>setConfirm(true)}><RotateCcw size={13}/>Reset Demo Data</button>{confirm&&<Modal title="Restore the presentation demo?" onClose={()=>setConfirm(false)}><p className="demo-modal-copy">Your browser’s demo cart, wishlist, persona, simulated orders and inventory edits will be reset. The starting sample orders and catalogue will be restored.</p><div className="demo-button-row"><button className="button primary" onClick={reset}>Reset demo now</button><button className="button demo-secondary" onClick={()=>setConfirm(false)}>Keep exploring</button></div></Modal>}</>;
}
export function DemoNotice({children}:{children:ReactNode}){return <div className="demo-notice">{children}</div>;}
