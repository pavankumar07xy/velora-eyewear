"use client";

import { Suspense, useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, Check, LockKeyhole, FileX } from 'lucide-react';
import { money, type Product } from '@/data/products';
import { configuredPrice, defaultLensConfiguration, lensModes, lensDesigns, lensPackages, lensMaterials, lensIndices, lensCoatings, normalizeConfiguration, configurationIssues, type LensConfiguration } from '@/data/lenses';
import { emptyPrescription, validatePrescription, prescriptionFields, type PrescriptionErrors, type PrescriptionMethod } from '@/lib/prescription';
import { useShop } from '@/context/ShopContext';
import OptionCards from './OptionCards';
import PrescriptionForm from './PrescriptionForm';
import LensSummary from './LensSummary';

const steps=['Your frame','Lens type','Prescription','Lens package','Finishing touches','Review'];
export default function LensCustomizer({ product }: { product:Product }) { return <Suspense fallback={<p role="status">Loading lens studio…</p>}><Initializer product={product}/></Suspense>; }
function Initializer({ product }: { product:Product }) {
  const params=useSearchParams();const { items,ready }=useShop();const edit=params.get('edit') || undefined;
  if (!ready) return <p className="section-wrap saved-page" role="status">Preparing your lens configuration…</p>;
  const item=edit ? items.find(i=>i.key === edit && i.productId === product.id) : undefined;
  if (edit && !item) return <div className="empty saved-page"><h1>This bag item is no longer available.</h1><p>It may have been removed in another tab. Return to your bag to choose an item.</p><Link className="button primary" href="/cart">Return to bag</Link></div>;
  const colour=item?.colour ?? product.colours.find(c=>c.name === params.get('colour'))?.name ?? product.colours[0].name;
  return <Wizard key={`${product.id}:${edit ?? 'new'}`} product={product} initial={item?.configuration ?? defaultLensConfiguration} initialColour={colour} editKey={edit}/>;
}
function Wizard({ product, initial, initialColour, editKey }: { product:Product; initial:LensConfiguration; initialColour:string; editKey?:string }) {
  const [step,setStep]=useState(0);
  const [configuration,setConfiguration]=useState<LensConfiguration>({...initial});
  const [colour,setColour]=useState(initialColour);
  const [method,setMethod]=useState<PrescriptionMethod>('later');
  const [rx,setRx]=useState(emptyPrescription);
  const [errors,setErrors]=useState<PrescriptionErrors>({});
  const [message,setMessage]=useState('');
  const [adjustment,setAdjustment]=useState('');
  const [acknowledged,setAcknowledged]=useState(false);
  const heading=useRef<HTMLHeadingElement>(null);
  const router=useRouter();const { configure }=useShop();
  useEffect(() => {
    const clearPrivateValues = () => { setRx(emptyPrescription()); setAcknowledged(false); };
    window.addEventListener('pagehide', clearPrivateValues);
    return () => { window.removeEventListener('pagehide', clearPrivateValues); clearPrivateValues(); };
  }, []);
  const prescription=configuration.mode === 'prescription';
  const multifocal=configuration.design !== 'single';
  function move(next:number) { setStep(next); setMessage(''); setErrors({}); requestAnimationFrame(()=>heading.current?.focus()); }
  function update(patch:Partial<LensConfiguration>) {
    const proposed={...configuration,...patch};const next=normalizeConfiguration(proposed);
    const changed=Object.keys(proposed).some(key=>proposed[key as keyof LensConfiguration] !== next[key as keyof LensConfiguration]);
    setAdjustment(changed ? 'Some dependent options changed to keep this demo configuration available. Review the selected package, material, index and photochromic option below.' : '');
    setConfiguration(next);setAcknowledged(false);
    if (patch.mode) { setRx(emptyPrescription());setErrors({});setMethod('later'); }
  }
  function checkPrescription() {
    if (!prescription || method !== 'existing') return true;
    const next=validatePrescription(rx,multifocal);setErrors(next);
    if(Object.keys(next).length) { setMessage('Please check the prescription entries, or choose provide later.'); requestAnimationFrame(()=>document.getElementById('prescription-errors')?.focus());return false; }
    return true;
  }
  function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();setMessage('');
    if(step===2 && !checkPrescription())return;
    if(step<5) {move(step+1);return;}
    const issues=configurationIssues(configuration);
    if(issues.length) {setMessage(issues.join(' '));return;}
    if(!checkPrescription()) {setStep(2);return;}
    if(prescription && !acknowledged) {setMessage('Acknowledge that professional verification is required before fulfillment.');return;}
    try {
      if(!configure(product,colour,configuration,editKey)) {setMessage('This configuration could not be saved. Check availability and your bag, then try again.');return;}
      // Prescription values and entry method never enter cart state, URLs,
      // storage, analytics, or network requests. Clear even before navigation.
      setRx(emptyPrescription());router.push('/cart');
    } catch {setMessage('The configuration could not be saved. Your prescription remains only in this open customizer. Please try again.');}
  }
  return <div className="section-wrap lens-customizer"><nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href={`/products/${product.slug}`}>{product.name}</Link><span>/</span><span aria-current="page">Customize lenses</span></nav><div className="lens-customizer-heading"><p className="eyebrow">MADE FOR YOUR POINT OF VIEW</p><h1>A lens for your <em>perspective.</em></h1><p>Configure your frame and lenses using clearly labelled sample options.</p></div><ol className="lens-progress" aria-label="Lens customization progress">{steps.map((title,i)=><li className={i===step ? 'current' : i<step ? 'complete' : ''} key={title} aria-current={i===step ? 'step' : undefined}><button type="button" disabled={i>=step} onClick={()=>move(i)}><span>{i<step ? <Check size={13}/> : i+1}</span><strong>{title}</strong></button></li>)}</ol>
    <div className="lens-customizer-layout"><form key={step} className="lens-step-panel" autoComplete="off" noValidate onSubmit={submit}><p className="eyebrow">STEP {step+1} OF {steps.length}</p><h2 ref={heading} tabIndex={-1}>{steps[step]}</h2>
      {message && <div className="lens-error-summary" role="alert" id="prescription-errors" tabIndex={-1}><p>{message}</p>{Object.entries(errors).length>0 && <ul>{Object.entries(errors).map(([key,error])=><li key={key}><a href={`#rx-${key.replace('.','-')}`}>{key.startsWith('right') ? 'Right' : 'Left'} eye {key.split('.')[1].toUpperCase()}: {error}</a></li>)}</ul>}</div>}
      {adjustment && <p className="lens-adjustment" role="status">{adjustment}</p>}
      {step===0 && <><div className="lens-frame-preview"><Image src={product.image} alt={`Illustrative photograph for ${product.name}`} width={500} height={330}/><div><span className="eyebrow">VÉLORA · {product.category}</span><h3>{product.name}</h3><p>{product.shape} · {product.size}</p><strong>{money(product.price)} · Demo frame price</strong></div></div><OptionCards label="Frame colour" options={product.colours.map(c=>({id:c.name,label:c.name}))} value={colour} onChange={setColour}/><p className="lens-help">Photos and frame dimensions are illustrative. This demo cannot verify that a particular frame accepts your selected lenses.</p>{!product.stock && <p className="field-error">This sample frame is currently unavailable. You may explore options but cannot add it to your bag.</p>}</>}
      {step===1 && <><OptionCards label="Prescription or non-prescription" options={lensModes} value={configuration.mode} onChange={mode=>update({mode})}/><OptionCards label="Lens design" options={lensDesigns} value={configuration.design} onChange={design=>update({design})} disabledReason={design=>configuration.mode==='non-prescription' && design!=='single' ? 'Available only in prescription mode in this demo.' : undefined}/><p className="lens-help">These choices do not recommend a correction or determine suitability. Multifocal designs select the package offered by this fictional catalogue; all changes appear in the order summary.</p></>}
      {step===2 && (!prescription ? <div className="lens-notice"><LockKeyhole size={26}/><h3>No prescription needed for this selection.</h3><p>Your non-prescription configuration does not collect eye measurements or corrective powers.</p></div> : <><div className="lens-privacy-note"><LockKeyhole size={20}/><p>Enter only an existing professional prescription. Values stay in memory in this open customizer and are cleared when you leave, reload or save. They are never saved with your bag or transmitted.</p></div><OptionCards label="How will you provide your prescription?" options={[{id:'existing',label:'Enter an existing prescription',description:'Copy both eyes from a prescription already issued by a professional.'},{id:'later',label:'Provide prescription later',description:'Save only the lens configuration. No prescription values will be collected.'}]} value={method} onChange={value=>{setMethod(value);setRx(emptyPrescription());setErrors({});setMessage('');setAcknowledged(false);}}/><div className="upload-unavailable"><FileX size={22}/><div><strong>Document upload unavailable</strong><p>Secure upload storage is not implemented. No document can be selected, uploaded or verified here.</p><input type="file" disabled aria-label="Prescription document upload unavailable"/></div></div>{method==='existing' ? <PrescriptionForm value={rx} onChange={value=>{setRx(value);setAcknowledged(false);}} errors={errors} multifocal={multifocal}/> : <p className="lens-help">No prescription is on file. A qualified eye-care professional would need to supply and verify it before any fulfillment.</p>}</>)}
      {step===3 && <><OptionCards label="Lens package" options={lensPackages} value={configuration.package} onChange={value=>update({package:value})} disabledReason={value=>configuration.design==='progressive' && value!=='advanced' ? 'Progressive is offered with Advanced in this demo.' : configuration.design==='bifocal' && value==='standard' ? 'Bifocal is offered with Premium or Advanced.' : undefined}/><OptionCards label="Lens material" options={lensMaterials} value={configuration.material} onChange={material=>update({material})}/><OptionCards label="Lens index / thickness option" options={lensIndices} value={configuration.index} onChange={index=>update({index})} disabledReason={index=>{const issues=configurationIssues({...configuration,index});return issues.find(s=>s.includes('index') || s.includes('Index'));}}/><p className="lens-help">Compatibility is a demo catalogue constraint, independent of your prescription. Actual thickness and material suitability must be assessed professionally.</p></>}
      {step===4 && <><p className="lens-help">Optional catalogue extras, priced separately. Coating effectiveness, UV protection level, filtering performance and photochromic response are unverified demo content.</p><div className="lens-coating-grid">{lensCoatings.map(option=><label className={`lens-coating ${configuration[option.id] ? 'selected' : ''}`} key={option.id}><input type="checkbox" checked={configuration[option.id]} disabled={option.id==='photochromic' && configuration.package==='standard'} onChange={e=>update({[option.id]:e.target.checked})}/><span><strong>{option.label}</strong><small>+ {money(option.price)} · Demo</small>{option.id==='photochromic' && configuration.package==='standard' && <small>Offered with Premium or Advanced in this demo.</small>}</span></label>)}</div></>}
      {step===5 && <><div className="lens-review"><h3>Your frame & lens configuration</h3><dl>{Object.entries({Frame:product.name,Colour:colour,Mode:configuration.mode==='prescription' ? 'Prescription — professional verification pending' : 'Non-prescription',Design:lensDesigns.find(i=>i.id===configuration.design)!.label,Package:lensPackages.find(i=>i.id===configuration.package)!.label,Material:lensMaterials.find(i=>i.id===configuration.material)!.label,'Lens index':configuration.index,Extras:lensCoatings.filter(i=>configuration[i.id]).map(i=>i.label).join(', ') || 'None'}).map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></div>{prescription && <><div className="lens-review-rx"><h3>Temporary prescription review</h3>{method==='later' ? <p>No prescription entered. You have chosen to provide it later.</p> : <><p>These entries are not medically verified. They will be discarded when you save this configuration.</p><div className="rx-review-table"><table><caption>Entered values, in temporary memory only</caption><thead><tr><th>Eye</th>{prescriptionFields.map(f=><th key={f.key}>{f.label}</th>)}</tr></thead><tbody>{(['right','left'] as const).map(eye=><tr key={eye}><th>{eye==='right'?'Right':'Left'}</th>{prescriptionFields.map(f=><td key={f.key}>{rx[eye][f.key] || '—'}</td>)}</tr>)}</tbody></table></div></>}</div><label className="lens-verification"><input type="checkbox" checked={acknowledged} onChange={e=>setAcknowledged(e.target.checked)}/><span>I understand that a qualified eye-care professional must verify the prescription, lens configuration and frame suitability before fulfillment. This demo provides no verification and places no order.</span></label></>}<p className="lens-help">Only the selected frame colour and non-sensitive lens options are saved to your bag. No prescription values or documents are retained. Configured items remain separate, even when option selections match.</p></>}
      <div className="lens-step-navigation">{step>0 ? <button className="button lens-back" type="button" onClick={()=>move(step-1)}><ArrowLeft size={15}/>Back</button> : <Link className="text-link" href={editKey ? '/cart' : `/products/${product.slug}`}>Cancel</Link>}<button className="button primary" type="submit" disabled={step===5 && !product.stock}>{step===5 ? editKey ? 'Save configuration' : 'Add configuration to bag' : 'Continue'}<ArrowRight size={16}/></button></div>
    </form><LensSummary product={product} colour={colour} configuration={configuration}/></div><div className="lens-mobile-total" aria-hidden="true"><span>Sample total · Step {step+1} of 6</span><strong>{money(configuredPrice(product.price,configuration))}</strong></div></div>;
}
