"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { products, type Product } from '@/data/products';
import { couponDiscount, deliveryOptions, personas } from '@/data/demo';
import { configuredPrice, lenses, parseConfiguration, configurationLabel } from '@/data/lenses';
import type { CartItem } from './ShopContext';
export type ProductEdit = { name:string; price:number; stock:boolean; archived:boolean };
export type ExtraProduct = ProductEdit & { id:string; slug:string; templateId:string };
export type OrderLine = { productId:string; name:string; image:string; colour:string; lens:string; unitPrice:number; quantity:number };
export type DemoOrder = { id:string; createdAt:string; personaId:string; lines:OrderLine[]; subtotal:number; discount:number; shipping:number; total:number; coupon:string; stage:number };
const seedOrders:DemoOrder[]=[{id:'DEMO-SAMPLE-001',createdAt:'2026-12-10T10:30:00.000Z',personaId:'avery',lines:[{productId:'muse',name:'The Muse',image:'/images/sunglasses.jpg',colour:'Gold',lens:'Frame only',unitPrice:2490,quantity:1}],subtotal:2490,discount:0,shipping:0,total:2490,coupon:'',stage:2},{id:'DEMO-SAMPLE-002',createdAt:'2026-11-24T09:00:00.000Z',personaId:'riley',lines:[{productId:'harper',name:'The Harper',image:'/images/hero.jpg',colour:'Tortoiseshell',lens:'Frame only',unitPrice:1990,quantity:1}],subtotal:1990,discount:0,shipping:0,total:1990,coupon:'',stage:3}];
type DemoState={ready:boolean;catalogue:Product[];orders:DemoOrder[];personaId:string|null;signIn:(id:string)=>void;signOut:()=>void;updateProduct:(id:string,edit:ProductEdit)=>void;createProduct:(templateId:string,edit:ProductEdit)=>string;reset:()=>void;setStage:(id:string,stage:number)=>void;placeOrder:(items:CartItem[],coupon:string,delivery:string,persona:string)=>string|null};
const DemoContext=createContext<DemoState|null>(null);
const cleanEdit=(v:unknown):ProductEdit|null=>{
  if(!v||typeof v!=='object')return null;const e=v as Record<string,unknown>;
  if(typeof e.name!=='string'||!e.name.trim()||e.name.length>60||typeof e.price!=='number'||!Number.isInteger(e.price)||e.price<100||e.price>20000||typeof e.stock!=='boolean'||typeof e.archived!=='boolean')return null;
  return {name:e.name.trim(),price:e.price,stock:e.stock,archived:e.archived};
};
export function DemoProvider({children}:{children:ReactNode}){
 const [ready,setReady]=useState(false);const [personaId,setPersona]=useState<string|null>(null);const [orders,setOrders]=useState<DemoOrder[]>(seedOrders);const [edits,setEdits]=useState<Record<string,ProductEdit>>({});const [extra,setExtra]=useState<ExtraProduct[]>([]);
 useEffect(()=>{const frame=requestAnimationFrame(()=>{
  try{
   const raw=JSON.parse(localStorage.getItem('velora-demo')||'{}');
   if(personas.some(p=>p.id===raw.personaId))setPersona(raw.personaId);
   const parsedEdits:Record<string,ProductEdit>={};if(raw.edits&&typeof raw.edits==='object')for(const [id,value]of Object.entries(raw.edits)){const edit=cleanEdit(value);if(edit&&products.some(p=>p.id===id))parsedEdits[id]=edit;}setEdits(parsedEdits);
   const extras:ExtraProduct[]=[];if(Array.isArray(raw.extra))for(const value of raw.extra.slice(0,20)){const edit=cleanEdit(value);if(edit&&typeof value.id==='string'&&/^demo-[a-f0-9-]+$/.test(value.id)&&value.slug===value.id&&products.some(p=>p.id===value.templateId)&&!extras.some(p=>p.id===value.id))extras.push({...edit,id:value.id,slug:value.slug,templateId:value.templateId});}setExtra(extras);
   if(Array.isArray(raw.orders)){
    const available=[...products,...extras.map(e=>({...products.find(p=>p.id===e.templateId)!,id:e.id}))];
    const parsed:DemoOrder[]=[];
    for(const o of raw.orders.slice(0,50)){
     if(!o||!/^DEMO-[A-Z0-9-]{3,40}$/.test(o.id)||!Array.isArray(o.lines)||typeof o.createdAt!=='string'||Number.isNaN(Date.parse(o.createdAt))||!personas.some(p=>p.id===o.personaId)||!Number.isInteger(o.stage)||o.stage<0||o.stage>3)continue;
     const lines:OrderLine[]=[];
     for(const l of o.lines){const p=available.find(p=>p.id===l.productId);if(!p||!Number.isInteger(l.quantity)||l.quantity<1||l.quantity>99||!Number.isInteger(l.unitPrice)||l.unitPrice<0||l.unitPrice>50000)continue;lines.push({productId:p.id,name:typeof l.name==='string'?l.name.slice(0,60):p.name,image:p.image,colour:p.colours.find(c=>c.name===l.colour)?.name??p.colours[0].name,lens:typeof l.lens==='string'?l.lens.slice(0,120):'Frame only',unitPrice:l.unitPrice,quantity:l.quantity});}
     if(!lines.length)continue;const subtotal=lines.reduce((s,l)=>s+l.unitPrice*l.quantity,0);const coupon=['DEMO10','WELCOME500'].includes(o.coupon)?o.coupon:'';const discount=couponDiscount(subtotal,coupon);const shipping=o.shipping===199?199:0;
     parsed.push({id:o.id,createdAt:o.createdAt,personaId:o.personaId,lines,subtotal,discount,shipping,total:subtotal-discount+shipping,coupon,stage:o.stage});
    }setOrders(parsed);
   }
  }catch{/* Corrupt demo state is replaced by the presentation defaults. */}setReady(true);
 });return()=>cancelAnimationFrame(frame);},[]);
 useEffect(()=>{if(ready)try{localStorage.setItem('velora-demo',JSON.stringify({version:1,personaId,orders,edits,extra}));}catch{/* Demo stays usable in memory. */}},[ready,personaId,orders,edits,extra]);
 const catalogue=useMemo(()=>[...products.map(p=>{const e=edits[p.id];return e?{...p,...e,stock:e.stock&&!e.archived,originalPrice:p.originalPrice&&p.originalPrice>e.price?p.originalPrice:undefined}:p;}),...extra.map(e=>{const p=products.find(p=>p.id===e.templateId)!;return {...p,...e,stock:e.stock&&!e.archived,originalPrice:undefined};})],[edits,extra]);
 function placeOrder(items:CartItem[],coupon:string,delivery:string,persona:string){
  if(!ready||!items.length||!personas.some(p=>p.id===persona))return null;
  const lines:OrderLine[]=[];
  for(const item of items){const p=catalogue.find(p=>p.id===item.productId);if(!p||!p.stock||p.archived||!Number.isInteger(item.quantity)||item.quantity<1||item.quantity>99)return null;const config=item.configuration?parseConfiguration(item.configuration):null;if(item.configuration&&!config)return null;const lens=config?configurationLabel(config):lenses.find(l=>l.name===item.lens)?.name??'Frame only';const unitPrice=config?configuredPrice(p.price,config):p.price+(lenses.find(l=>l.name===lens)?.price??0);lines.push({productId:p.id,name:p.name,image:p.image,colour:p.colours.find(c=>c.name===item.colour)?.name??p.colours[0].name,lens,unitPrice,quantity:item.quantity});}
  const subtotal=lines.reduce((s,l)=>s+l.unitPrice*l.quantity,0);const discount=couponDiscount(subtotal,coupon);const shipping=deliveryOptions.find(d=>d.id===delivery)?.price??0;
  const id='DEMO-'+crypto.randomUUID().slice(0,13).toUpperCase();setOrders(current=>[{id,createdAt:new Date().toISOString(),personaId:persona,lines,subtotal,discount,shipping,total:subtotal-discount+shipping,coupon:discount?coupon:'',stage:0},...current].slice(0,50));return id;
 }
 const value:DemoState={ready,catalogue,orders,personaId,signIn:id=>{if(personas.some(p=>p.id===id))setPersona(id);},signOut:()=>setPersona(null),updateProduct:(id,edit)=>{const clean=cleanEdit(edit);if(!clean)return;if(products.some(p=>p.id===id))setEdits(current=>({...current,[id]:clean}));else setExtra(current=>current.map(p=>p.id===id?{...p,...clean}:p));},createProduct:(templateId,edit)=>{const clean=cleanEdit(edit);if(!clean||!products.some(p=>p.id===templateId)||extra.length>=20)return '';const id='demo-'+crypto.randomUUID();setExtra(current=>[...current,{...clean,id,slug:id,templateId}]);return id;},reset:()=>{setPersona(null);setOrders(seedOrders);setEdits({});setExtra([]);},setStage:(id,stage)=>{if(Number.isInteger(stage)&&stage>=0&&stage<=3)setOrders(current=>current.map(o=>o.id===id?{...o,stage}:o));},placeOrder};
 return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}
export function useDemo(){const state=useContext(DemoContext);if(!state)throw new Error('DemoProvider is required');return state;}
export function useCatalogue(){return useDemo().catalogue;}
