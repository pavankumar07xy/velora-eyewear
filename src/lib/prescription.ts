export type EyePrescription = { sph: string; cyl: string; axis: string; add: string; pd: string };
export type Prescription = { right: EyePrescription; left: EyePrescription };
export type PrescriptionMethod = 'existing' | 'later';
export type PrescriptionErrors = Partial<Record<`${'right' | 'left'}.${keyof EyePrescription}`, string>>;
export const emptyPrescription = (): Prescription => ({ right: { sph:'',cyl:'',axis:'',add:'',pd:'' }, left: { sph:'',cyl:'',axis:'',add:'',pd:'' } });
export const prescriptionFields = [
  { key:'sph', label:'SPH', explanation:'Sphere: lens power written on your prescription, in dioptres (D).' },
  { key:'cyl', label:'CYL', explanation:'Cylinder: the astigmatism power recorded on your prescription, in D. Leave blank if absent.' },
  { key:'axis', label:'AXIS', explanation:'Axis: the orientation recorded with a non-zero CYL, in degrees.' },
  { key:'add', label:'ADD', explanation:'Addition: the extra near power recorded on your prescription, in D.' },
  { key:'pd', label:'PD', explanation:'Monocular pupillary distance: the measurement for this eye, in millimetres. Do not split a total PD by guessing.' },
] as const;
// These are supported DEMO ENTRY bounds, not limits of medical suitability or
// manufacturing. Values outside them must use the provide-later workflow.
export function validatePrescription(rx: Prescription, multifocal: boolean): PrescriptionErrors {
  const errors: PrescriptionErrors = {};
  const numeric = (value: string) => /^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value.trim()) && Number.isFinite(Number(value));
  for (const eye of ['right','left'] as const) {
    const p = rx[eye];
    const check = (field: keyof EyePrescription, min: number, max: number, step: number, required: boolean, help: string) => {
      const value = p[field].trim();
      if (!value) { if (required) errors[`${eye}.${field}`] = `Enter ${field.toUpperCase()} from your existing prescription, or choose provide later.`; return; }
      const n = Number(value);
      if (!numeric(value) || n < min || n > max || Math.abs(n / step - Math.round(n / step)) > .00001) errors[`${eye}.${field}`] = help;
    };
    check('sph',-30,30,.25,true,'Supported demo SPH: −30 to +30 D in 0.25 steps. Otherwise choose provide later.');
    check('cyl',-12,12,.25,false,'Supported demo CYL: −12 to +12 D in 0.25 steps. Preserve its written sign.');
    const hasCylinder = numeric(p.cyl) && Number(p.cyl) !== 0;
    check('axis',1,180,1,hasCylinder,'Enter a whole-number AXIS from 1 to 180 as written on your prescription.');
    if (p.axis.trim() && !hasCylinder) errors[`${eye}.axis`] = 'AXIS needs a non-zero CYL. Copy the complete values or choose provide later.';
    check('add',.25,6,.25,multifocal,'Supported demo ADD: +0.25 to +6 D in 0.25 steps. Otherwise choose provide later.');
    check('pd',10,45,.1,true,'Enter this eye’s prescribed monocular PD, 10–45 mm in 0.1 steps, or choose provide later.');
  }
  return errors;
}
