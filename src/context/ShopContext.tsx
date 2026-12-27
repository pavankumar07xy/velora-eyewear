"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { type Product } from "@/data/products";

import { lenses, parseConfiguration, configuredPrice, configurationLabel, type LensConfiguration } from "@/data/lenses";
import { useDemo } from "./DemoContext";
export { lenses } from "@/data/lenses";
export type CartItem = { key: string; productId: string; colour: string; lens: string; quantity: number; configuration?: LensConfiguration };
type ShopState = {
  wishlist: string[]; items: CartItem[]; ready: boolean; bagCount: number;
  save: (id: string) => void;
  add: (product: Product, colour?: string, lens?: string) => void;
  configure: (product: Product, colour: string, configuration: LensConfiguration, editKey?: string) => boolean;
  clear: () => void; reset: () => void;
  quantity: (key: string, change: number) => void;
  remove: (key: string) => void;
};
const ShopContext = createContext<ShopState | null>(null);
export const itemPrice = (p: Product, item: CartItem) => item.configuration ? configuredPrice(p.price, item.configuration) : p.price + (lenses.find(l => l.name === item.lens)?.price ?? 0);

function readSavedValue(key: string, fallback: unknown): unknown {
  try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; }
  catch { return fallback; }
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const { catalogue:products, ready:demoReady } = useDemo();
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!demoReady) return;
    function read() {
      try {
        const saved: unknown = readSavedValue("velora-wishlist", []);
        setWishlist(Array.isArray(saved) ? [...new Set(saved.filter((id): id is string => typeof id === "string" && products.some(p => p.id === id)))] : []);
        const stored = readSavedValue("velora-cart", {});
        const bag = stored && typeof stored === "object" && !Array.isArray(stored) ? stored as Record<string, unknown> : {};
        const entries = (bag.version === 2 || bag.version === 3) && Array.isArray(bag.items) ? bag.items : Object.entries(bag).map(([productId, quantity]) => ({ productId, quantity, colour: products.find(p => p.id === productId)?.colours[0].name, lens: "Frame only" }));
        const merged = new Map<string, CartItem>();
        for (const raw of entries) {
          if (!raw || typeof raw !== "object") continue;
          const p = products.find(p => p.id === raw.productId);
          if (!p || !Number.isInteger(raw.quantity) || raw.quantity <= 0) continue;
          const colour = p.colours.some(c => c.name === raw.colour) ? raw.colour : p.colours[0].name;
          const lens = p.dimensions && lenses.some(l => l.name === raw.lens) ? raw.lens : "Frame only";
          const configuration = raw.configuration === undefined ? undefined : parseConfiguration(raw.configuration);
          if (configuration === null || (configuration && !p.dimensions)) continue;
          if (configuration) {
            const key = typeof raw.key === 'string' && raw.key.startsWith(p.id + '|custom:') ? raw.key : p.id + '|custom:' + crypto.randomUUID();
            merged.set(key, { key, productId:p.id, colour, lens:configurationLabel(configuration), quantity:Math.min(99,raw.quantity), configuration });
            continue;
          }
          const key = p.id + '|' + colour + '|' + lens;
          merged.set(key, { key, productId: p.id, colour, lens, quantity: Math.min(99, raw.quantity + (merged.get(key)?.quantity ?? 0)) });
        }
        setItems([...merged.values()]);
      } catch { /* Invalid or unavailable storage leaves shopping usable in memory. */ }
      setReady(true);
    }
    const frame = requestAnimationFrame(read);
    const sync = (event: StorageEvent) => { if (event.key === "velora-cart" || event.key === "velora-wishlist" || event.key === null) read(); };
    window.addEventListener("storage", sync);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("storage", sync); };
  }, [products, demoReady]);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem("velora-wishlist", JSON.stringify(wishlist)); localStorage.setItem("velora-cart", JSON.stringify({ version: 3, items })); } catch { /* Private browsers can still shop during this visit. */ }
  }, [wishlist, items, ready]);
  useEffect(() => { if (!notice) return; const timer = setTimeout(() => setNotice(""), 3200); return () => clearTimeout(timer); }, [notice]);

  function add(product: Product, colour = product.colours[0].name, lens: string = "Frame only") {
    if (!product.stock || !ready) return;
    const key = `${product.id}|${colour}|${lens}`;
    setItems(current => current.some(i => i.key === key) ? current.map(i => i.key === key ? { ...i, quantity: Math.min(99, i.quantity + 1) } : i) : [...current, { key, productId: product.id, colour, lens, quantity: 1 }]);
    setNotice(`${product.name} added to your bag`);
  }
  function configure(product: Product, colour: string, value: LensConfiguration, editKey?: string) {
    const configuration = parseConfiguration(value);
    if (!ready || !product.stock || !product.dimensions || !configuration || !product.colours.some(c => c.name === colour)) return false;
    const existing = editKey ? items.find(i => i.key === editKey && i.productId === product.id) : undefined;
    if (editKey && !existing) return false;
    const key = existing && existing.key.startsWith(product.id + '|custom:') ? existing.key : product.id + '|custom:' + crypto.randomUUID();
    const item: CartItem = { key, productId:product.id, colour, lens:configurationLabel(configuration), quantity:existing?.quantity ?? 1, configuration };
    setItems(current => existing ? current.map(i => i.key === editKey ? item : i) : [...current,item]);
    setNotice(existing ? 'Lens configuration updated' : product.name + ' added with your lens configuration');
    return true;
  }
  const value: ShopState = {
    wishlist, items, ready, bagCount: items.reduce((sum, i) => sum + i.quantity, 0), add, configure, clear: () => setItems([]), reset: () => { setItems([]); setWishlist([]); setNotice(""); },
    save: id => { if (ready) setWishlist(current => current.includes(id) ? current.filter(i => i !== id) : [...current, id]); },
    quantity: (key, change) => setItems(current => current.map(i => i.key === key ? { ...i, quantity: Math.min(99, i.quantity + change) } : i).filter(i => i.quantity > 0)),
    remove: key => setItems(current => current.filter(i => i.key !== key)),
  };
  return <ShopContext.Provider value={value}>{children}{notice && <div className="toast" role="status"><Check size={17} />{notice}<Link href="/cart">View bag →</Link><button onClick={() => setNotice("")} aria-label="Dismiss notification">×</button></div>}</ShopContext.Provider>;
}
export function useShop() {
  const state = useContext(ShopContext);
  if (!state) throw new Error("useShop must be used inside ShopProvider");
  return state;
}
