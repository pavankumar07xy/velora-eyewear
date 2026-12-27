"use client";

import { Glasses, Truck, RotateCcw, ShieldCheck } from "lucide-react";

export default function Benefits() {
  return (
    <section className="benefits" aria-label="The Vélora experience"><div className="section-wrap benefits-inner">{[[Glasses, "Considered design", "Details that make a difference"], [Truck, "Delivered with care", "Shipping options at launch"], [RotateCcw, "A little peace of mind", "Return policy coming at launch"], [ShieldCheck, "Quality in every detail", "Warranty details to be confirmed"]].map(([Icon, title, text]) => { const BenefitIcon = Icon as typeof Glasses; return <div className="benefit" key={title as string}><BenefitIcon size={27} strokeWidth={1.3} /><div><strong>{title as string}</strong><span>{text as string}</span></div></div>; })}</div><p className="benefits-note">Service concepts shown for this demo; availability and policies are unverified.</p></section>
  );
}
