"use client";
import { useDemo, useCatalogue } from "@/context/DemoContext";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ArrowRight, ArrowUpRight, Heart, Search, UserRound, Glasses, X } from "lucide-react";
import { shopPath, type Product } from "@/data/products";
import { ProductCard } from "./ProductCard";
import { Modal } from "./modal";
import AnnouncementBar from "./AnnouncementBar";
import Navbar from "./Navbar";
import Hero from "./Hero";
import Categories from "./Categories";
import Benefits from "./Benefits";
import Trending from "./Trending";
import DoctorSection from "./DoctorSection";
import Testimonials from "./Testimonials";
import ContactSection from "./ContactSection";
import MobileBottomNav from "./MobileBottomNav";
import Footer from "./Footer";
import { useShop } from "@/context/ShopContext";
import { useRouter } from "next/navigation";
import CartContents from "./shop/CartContents";
import Link from "next/link";

type Panel = "search" | "wishlist" | "cart" | "account" | "tryon" | "info" | "consultation" | null;




export default function Storefront() {
  const products = useCatalogue();
  const {personaId}=useDemo();



  const [panel, setPanel] = useState<Panel>(null);
  const [menu, setMenu] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const { wishlist, save, add, bagCount } = useShop();
  const router = useRouter();


  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [info, setInfo] = useState("Our demo store");
  const reduced = useReducedMotion();
  const brandRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (reduced) return;
    const context = gsap.context(() => { gsap.fromTo(".brand-watermark", { x: -35 }, { x: 35, duration: 12, repeat: -1, yoyo: true, ease: "sine.inOut" }); }, brandRef);
    return () => context.revert();
  }, [reduced]);

  function shop(value: string) { setMenu(null); setMobile(false); setPanel(null); router.push(shopPath(value)); }
  function open(next: Panel) { if (next === "account") { router.push(personaId ? "/profile" : "/login"); return; } if (next === "tryon") { router.push("/virtual-try-on"); return; } setMenu(null); setMobile(false); setPanel(next); }
  function showInfo(title: string) { setInfo(title); open("info"); }
  const matches = (p: Product, value: string) => value === "All" || (value === "New" ? p.fresh : `${p.name} ${p.style} ${p.category}`.toLowerCase().includes((value === "Blue light" ? "Computer Glasses" : value).toLowerCase()));
  const filtered = products.filter(p => !p.archived && matches(p, filter));
  const results = products.filter(p => !p.archived && matches(p, query.trim() || "All"));



  const card = (product: Product) => <ProductCard key={product.id} product={product} saved={wishlist.includes(product.id)} onWishlist={() => save(product.id)} onAdd={() => add(product)} />;

  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <AnnouncementBar />
    <Navbar menu={menu} setMenu={setMenu} mobile={mobile} setMobile={setMobile} wishlist={wishlist} bagCount={bagCount} shop={shop} open={open} />
    <main id="main">
      <Hero shop={shop} onTryOn={() => router.push("/virtual-try-on")} pausedByOverlay={Boolean(panel || menu || mobile)} />

      <Categories />

      <Benefits />

      <Trending shop={shop} />

      <section className="section-wrap bestsellers" id="bestsellers"><div className="section-heading"><div><p className="eyebrow">THE ONES TO KNOW</p><h2>Meet your new <em>favourites.</em></h2></div><button className="text-link" onClick={() => { setQuery(""); open("search"); }}>View all eyewear <ArrowUpRight size={17} /></button></div><div className="product-toolbar"><div className="filter-tabs" aria-label="Filter products">{["All", "Eyeglasses", "Sunglasses", "Blue light"].map(value => <button aria-pressed={filter === value} className={filter === value ? "active" : ""} key={value} onClick={() => setFilter(value)}>{value === "All" ? "All favourites" : value}</button>)}{!["All", "Eyeglasses", "Sunglasses", "Blue light"].includes(filter) && <button className="active" onClick={() => setFilter("All")}>{filter} <X size={12} /></button>}</div><span>Sample collection · demo prices</span></div><div className="product-grid">{filtered.slice(0, 4).map(card)}</div>{filtered.length === 0 && <p className="empty">A new perspective is on its way. Explore another collection.</p>}</section>

      <section className="new-arrivals" id="new-arrivals"><div className="section-wrap"><div className="section-heading"><div><p className="eyebrow">FRESH FRAMES, FRESH ENERGY</p><h2>New season. <em>New perspective.</em></h2></div><button className="text-link" onClick={() => shop("New")}>Shop new arrivals <ArrowUpRight size={17} /></button></div><div className="arrival-layout"><div className="arrival-editorial"><Image src="/images/campaign.jpg" alt="Editorial portrait with colourful statement eyewear" fill sizes="(max-width: 650px) 100vw, 35vw" /><div><span className="eyebrow">EXPRESS YOURSELF</span><h3>Anything but<br /><em>ordinary.</em></h3></div></div><div className="arrival-products">{products.filter(p => p.fresh).slice(0, 2).map(card)}</div></div></div></section>

      <section className="brand section-wrap" id="our-story" ref={brandRef}><div className="brand-art"><span className="brand-watermark">V.</span><div className="brand-frame"><Glasses strokeWidth={0.65} /><span>A DIFFERENT POINT OF VIEW</span></div><span className="brand-art-caption">THOUGHTFULLY DESIGNED, BEAUTIFULLY YOU.</span></div><div className="brand-copy"><p className="eyebrow">MORE THAN A PAIR OF FRAMES</p><h2>A clearer vision.<br /><em>A little more you.</em></h2><p>We believe the best things you wear don’t change who you are. They bring a little more of you into focus.</p><p>VÉLORA is a concept built around considered design, expressive shapes, and the simple joy of finding your frame. Eyewear for the way you see the world.</p><button className="text-link" onClick={() => showInfo("The VÉLORA story")}>Get to know VÉLORA <ArrowUpRight size={17} /></button></div></section>

      <DoctorSection onConsult={() => setPanel("consultation")} />

      <Testimonials />

      <ContactSection />
    </main>
    <Footer shop={shop} showInfo={showInfo} onTryOn={() => open("tryon")} />


    <MobileBottomNav />
    {mobile && <Modal title="Explore VÉLORA" onClose={() => setMobile(false)}><nav className="mobile-nav" aria-label="Mobile navigation">{[["EYEGLASSES","Eyeglasses"],["SUNGLASSES","Sunglasses"],["COMPUTER GLASSES","Computer Glasses"],["CONTACT LENSES","Contact Lenses"],["ACCESSORIES","Accessories"],["OFFERS","Offers"]].map(([label, navFilter]) => <button className="nav-link" key={label} onClick={() => shop(navFilter)}>{label}<ArrowUpRight size={18} /></button>)}<Link className="nav-link" href="/#reviews" onClick={() => setMobile(false)}>REVIEWS</Link><Link className="nav-link" href="/#doctor" onClick={() => setMobile(false)}>OUR DOCTOR</Link><Link className="nav-link" href="/#contact" onClick={() => setMobile(false)}>CONTACT</Link></nav></Modal>}
    {panel && <Modal title={panel === "search" ? "Find your frame" : panel === "wishlist" ? `Your wishlist (${wishlist.length})` : panel === "cart" ? `Your shopping bag (${bagCount})` : panel === "account" ? "Welcome to VÉLORA" : panel === "consultation" ? "Demo appointment" : panel === "tryon" ? "A new way to find your frame" : info} onClose={() => setPanel(null)} wide={panel === "search" || panel === "wishlist"}>
      {panel === "search" && <><div className="search-field"><Search size={21} /><input aria-label="Search by product name, style or category" type="search" placeholder="Try ‘round’, ‘sunglasses’ or ‘The Muse’" value={query} onChange={e => setQuery(e.target.value)} /></div><p className="result-count" role="status">{results.length} {results.length === 1 ? "frame" : "frames"} to discover · demo collection</p><Link className="text-link" href={`/search?q=${encodeURIComponent(query)}`}>Open full search results →</Link><div className="modal-products">{results.slice(0, 12).map(card)}</div>{!results.length && <div className="empty"><Glasses /><h3>No frames found</h3><p>Try another name, shape, or category.</p><button className="button primary" onClick={() => setQuery("")}>Explore all frames</button></div>}</>}
      {panel === "wishlist" && (wishlist.length ? <><Link className="text-link" href="/wishlist">Open your wishlist →</Link><div className="modal-products">{products.filter(p => wishlist.includes(p.id)).map(card)}</div></> : <div className="empty"><Heart /><h3>A place for your favourites.</h3><p>Tap the heart on a frame to save it for later.</p><button className="button primary" onClick={() => shop("All")}>Find your frame <ArrowRight size={16} /></button></div>)}
      {panel === "cart" && <CartContents />}

      {panel === "account" && <div className="empty"><UserRound /><h3>Your perspective. Your space.</h3><p>Account creation and sign-in are not connected in this demo. Your wishlist and bag are saved on this device.</p><button className="button primary" onClick={() => open("wishlist")}>Explore your wishlist <Heart size={16} /></button></div>}

      {panel === "consultation" && <div className="consultation-demo"><p className="pill">DEMO APPOINTMENT</p><h3>Book a Consultation</h3><p>This is a clearly labelled demonstration. No appointment is created and no real medical or personal information is collected.</p><button className="button primary" onClick={() => setPanel(null)}>Close demo preview</button></div>}

      {panel === "info" && <div className="info-content">{info === "Frame size guide" ? <><p>Look for three measurements inside your current frame’s temple, such as 52–18–140: lens width, bridge width, and temple length in millimetres.</p><p>Sample frames in this demo do not have verified measurements. Confirm fit with an optician before buying.</p></> : info === "Care guide" ? <><p>Rinse frames with lukewarm water and dry gently using a clean microfibre cloth. Avoid abrasive cleaners and leaving eyewear in a hot car.</p><p>Follow the manufacturer’s care instructions for your specific lenses and coatings.</p></> : info === "The VÉLORA story" ? <><p>VÉLORA is an eyewear brand concept that celebrates personal expression through thoughtful shapes, quiet details, and a fresh perspective.</p><p>This is a demonstration storefront. Product photography is illustrative; materials, product specifications, and availability have not been verified.</p></> : <><p>This is a VÉLORA concept storefront. {info === "Shipping & returns" ? "Shipping regions, delivery times, returns and warranty terms have not been established." : info === "Privacy policy" ? "The demo saves your wishlist and shopping bag in this browser’s local storage. Newsletter submissions are not saved or sent. No account or payment data is collected by the storefront." : info === "Social channels" ? "Social channels have not been connected." : info === "Contact us" ? "No verified store address, email, phone number, or customer service is available." : "Store policies and commercial terms have not been established."}</p><p>Prices, offers, warranties, store information, and product details are sample content. No orders or payments can be placed here.</p></>}</div>}
    </Modal>}
  </>;
}


