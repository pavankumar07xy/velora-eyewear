import type { Metadata } from "next";
import "./globals.css";
import { Cormorant_Garamond, Inter, Manrope } from "next/font/google";
import { DemoProvider } from "@/context/DemoContext";
import { ShopProvider } from "@/context/ShopContext";

const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });
const manrope = Manrope({ subsets: ["latin"], display: "swap", variable: "--font-manrope" });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: "600", display: "swap", variable: "--font-cormorant" });

export const metadata: Metadata = {
  title: "VÉLORA — A different point of view",
  description: "Discover a new perspective. Explore the VÉLORA demo collection of considered optical frames and statement sunglasses.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={`${inter.variable} ${manrope.variable} ${cormorant.variable}`}><body><DemoProvider><ShopProvider>{children}</ShopProvider></DemoProvider></body></html>;
}
