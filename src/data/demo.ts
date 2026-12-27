export const personas = [
  { id:'avery', name:'Avery Demo', email:'avery@example.invalid', address:'12 Example Lane, Demo City, 000000', initials:'AD' },
  { id:'riley', name:'Riley Sample', email:'riley@example.invalid', address:'24 Sample Avenue, Fictional Town, 000000', initials:'RS' },
] as const;
export const demoCoupons = [
  { code:'DEMO10', label:'10% off, up to ₹1,000', minimum:1000 },
  { code:'WELCOME500', label:'₹500 off', minimum:2500 },
] as const;
export const deliveryOptions = [{ id:'standard', label:'Standard demo delivery', price:0 },{ id:'express',label:'Express demo delivery',price:199 }] as const;
export function couponDiscount(subtotal:number, code:string) {
  if(code === 'DEMO10' && subtotal>=1000)return Math.min(1000,Math.floor(subtotal*.1));
  if(code === 'WELCOME500' && subtotal>=2500)return 500;
  return 0;
}
export const orderStages=['Demo order created','Preparing your frames','Demo shipment dispatched','Demo delivery complete'] as const;
export const sampleSales=[{month:'Jul',sales:32000},{month:'Aug',sales:46000},{month:'Sep',sales:39000},{month:'Oct',sales:61000},{month:'Nov',sales:54000},{month:'Dec',sales:78000}];
export const demoStores=[
  {id:'lavender',name:'Lavender Studio',city:'Demo City',address:'10 Example Promenade, Demo City, 000000',hours:'Sample hours: 10:00–19:00',x:28,y:35},
  {id:'peach',name:'Peach House',city:'Sample Bay',address:'22 Fictional Walk, Sample Bay, 000000',hours:'Sample hours: 11:00–20:00',x:65,y:60},
  {id:'navy',name:'Navy Atelier',city:'Demo City',address:'36 Imaginary Square, Demo City, 000000',hours:'Sample hours: 10:00–18:00',x:44,y:74},
];
export const faqs=[
  {group:'Shopping',q:'Can I buy these frames?',a:'This is a frontend demonstration. Products, prices, inventory, discounts and orders are fictional. Simulate Payment never charges money or places a genuine purchase.'},
  {group:'Shopping',q:'How do demo coupons work?',a:'Use DEMO10 for 10% off eligible subtotals of ₹1,000 or more, capped at ₹1,000. WELCOME500 takes ₹500 off subtotals of ₹2,500 or more. One sample coupon can be applied at a time.'},
  {group:'Lenses',q:'Are my prescription values saved?',a:'Prescription fields use temporary component memory only. Values are discarded on leaving or saving the customizer and are never included in cart or demo order data. Use fictional values for a presentation.'},
  {group:'Lenses',q:'Can I upload a prescription?',a:'Secure document storage is not implemented. Upload is disabled. Professional prescription, lens and frame verification would be required before any real fulfillment.'},
  {group:'Try-on',q:'Does virtual try-on use my camera automatically?',a:'No. Camera access starts only after Start Camera. MediaPipe runs locally with 2D style overlays. Frames and landmarks are never uploaded or saved. Stop Camera, leave the route, or hide the page to release the camera.'},
  {group:'Try-on',q:'Does the preview guarantee a physical fit?',a:'No. PNG overlays are approximate style illustrations. Physical fit, prescription suitability, lens performance and appearance are not verified.'},
  {group:'Delivery',q:'Are delivery, returns and warranties real?',a:'No. Delivery options and tracking timelines are simulated. This demo does not operate stores, ship goods, accept returns or provide a warranty.'},
  {group:'Privacy',q:'What is stored in my browser?',a:'Only non-sensitive demo selections, cart options, fictional persona ID, sample orders and demo inventory edits are saved. No real passwords, payment details, addresses, camera frames or prescription values are requested by checkout. Reset Demo Data restores the starting state.'},
];
