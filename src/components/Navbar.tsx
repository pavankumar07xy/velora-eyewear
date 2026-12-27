"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import { shopPath } from "@/data/products";
import { Menu } from "lucide-react";

type NavbarProps = {
  menu: string | null;
  setMenu: Dispatch<SetStateAction<string | null>>;
  mobile: boolean;
  setMobile: Dispatch<SetStateAction<boolean>>;
  wishlist: string[];
  bagCount: number;
  shop: (filter: string) => void;
  open: (panel: "search" | "wishlist" | "account" | "cart") => void;
};

export default function Navbar({ setMenu, mobile, setMobile }: NavbarProps) {
  const pathname = usePathname();
  const [hash, setHash] = useState("");
  useEffect(() => {
    const updateHash = () => setHash(window.location.hash);
    updateHash();
    window.addEventListener("hashchange", updateHash);
    return () => window.removeEventListener("hashchange", updateHash);
  }, []);
  const navigation = [
    ["EYEGLASSES", "Eyeglasses"],
    ["SUNGLASSES", "Sunglasses"],
    ["COMPUTER GLASSES", "Blue light"],
    ["CONTACT LENSES", "Contact Lenses"],
    ["ACCESSORIES", "Accessories"],
    ["OFFERS", "Offers"],
    ["REVIEWS", "/#reviews"],
    ["OUR DOCTOR", "/#doctor"],
    ["CONTACT", "/#contact"],
  ];
  return (
    <header className="header" onKeyDown={e => { if (e.key === "Escape") setMenu(null); }}>
      <div className="header-inner">
        <button className="icon-button mobile-toggle" aria-label="Open navigation" aria-expanded={mobile} onClick={() => setMobile(true)}><Menu /></button>
        <Link className="wordmark" href="/" aria-label="Vélora home">VÉLORA<span>EYEWEAR, REIMAGINED</span></Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {navigation.map(([label, filter]) => {
            const sectionHref = filter.startsWith("/#");
            const href = sectionHref ? filter : shopPath(filter);
            const sectionHash = filter.slice(1);
            const active = sectionHref ? pathname === "/" && hash === sectionHash : pathname === href;
            return (
              <Link href={href} key={label} className={`nav-link${active ? " active" : ""}`} aria-current={active ? "page" : undefined}>
                {label}
                {label === "OFFERS" && <span className="nav-dot" />}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
