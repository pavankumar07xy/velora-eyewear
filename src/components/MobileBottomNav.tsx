"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ContactRound, Glasses, HeartPulse, House, MessageSquareQuote } from "lucide-react";

const items = [
  { label: "Home", href: "/", Icon: House },
  { label: "Eyewear", href: "/eyeglasses", Icon: Glasses },
  { label: "Doctor", href: "/#doctor", Icon: HeartPulse },
  { label: "Reviews", href: "/#reviews", Icon: MessageSquareQuote },
  { label: "Contact", href: "/#contact", Icon: ContactRound },
] as const;

export default function MobileBottomNav() {
  const pathname = usePathname();
  const [hash, setHash] = useState("");

  useEffect(() => {
    const updateHash = () => setHash(window.location.hash);
    updateHash();
    window.addEventListener("hashchange", updateHash);
    return () => window.removeEventListener("hashchange", updateHash);
  }, []);

  return (
    <nav className="mobile-bottom-nav" aria-label="Important sections">
      {items.map(({ label, href, Icon }) => {
        const sectionHash = href.includes("#") ? href.slice(href.indexOf("#")) : "";
        const active = sectionHash ? pathname === "/" && hash === sectionHash : pathname === href;
        return (
          <Link key={label} href={href} className={active ? "active" : undefined} aria-current={active ? "page" : undefined}>
            <Icon size={20} strokeWidth={1.6} aria-hidden="true" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
