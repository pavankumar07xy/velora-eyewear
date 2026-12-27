"use client";

import { useId } from 'react';
import { money } from '@/data/products';
export type Option<T extends string> = { id:T; label:string; price?:number; description?:string };
export default function OptionCards<T extends string>({ label, options, value, onChange, disabledReason }: { label:string; options:readonly Option<T>[]; value:T; onChange:(value:T)=>void; disabledReason?:(value:T)=>string | undefined }) {
  const name=useId();
  return <fieldset className="lens-choice-group"><legend>{label}</legend><div className="lens-choice-grid">{options.map(option => {
    const reason=disabledReason?.(option.id);
    return <label className={`lens-choice ${value === option.id ? 'selected' : ''} ${reason ? 'disabled' : ''}`} key={option.id}><input type="radio" name={name} value={option.id} checked={value === option.id} disabled={Boolean(reason)} onChange={()=>onChange(option.id)} /><span className="lens-choice-title">{option.label}</span>{option.description && <span className="lens-choice-description">{option.description}</span>}{option.price !== undefined && <span className="lens-choice-price">{option.price ? `+ ${money(option.price)}` : 'No additional charge'} <small>· Demo</small></span>}{reason && <span className="lens-choice-reason">{reason}</span>}</label>;
  })}</div></fieldset>;
}
