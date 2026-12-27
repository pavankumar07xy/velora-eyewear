export const lenses = [
  { name: 'Frame only', price: 0 },
  { name: 'Single vision — demo', price: 600 },
  { name: 'Screen lens — demo', price: 900 },
] as const;
export const lensModes = [{ id: 'non-prescription', label: 'Non-prescription', description: 'A style configuration without entered corrective powers.' }, { id: 'prescription', label: 'Prescription', description: 'Use an existing professional prescription or provide it later.' }] as const;
export const lensDesigns = [{ id: 'single', label: 'Single vision', price: 0 }, { id: 'bifocal', label: 'Bifocal', price: 900 }, { id: 'progressive', label: 'Progressive', price: 1800 }] as const;
export const lensPackages = [{ id: 'standard', label: 'Standard', price: 600, description: 'The entry configuration in this fictional lens catalogue.' }, { id: 'premium', label: 'Premium', price: 1500, description: 'Adds access to more material and index combinations.' }, { id: 'advanced', label: 'Advanced', price: 2500, description: 'Includes all combinations offered in this demo catalogue.' }] as const;
export const lensMaterials = [{ id: 'resin', label: 'Optical resin', price: 0 }, { id: 'polycarbonate', label: 'Polycarbonate', price: 250 }] as const;
export const lensIndices = [{ id: '1.50', label: 'Standard index · 1.50', price: 0 }, { id: '1.59', label: 'Polycarbonate index · 1.59', price: 0 }, { id: '1.60', label: 'Slim index · 1.60', price: 700 }, { id: '1.67', label: 'Higher index · 1.67', price: 1200 }] as const;
export const lensCoatings = [{ id: 'antiReflective', label: 'Anti-reflective coating', price: 300 }, { id: 'uv', label: 'UV protection option', price: 150 }, { id: 'blueLight', label: 'Blue-light filtering option', price: 250 }, { id: 'photochromic', label: 'Photochromic option', price: 1200 }] as const;
export type LensConfiguration = {
  mode: typeof lensModes[number]['id']; design: typeof lensDesigns[number]['id']; package: typeof lensPackages[number]['id'];
  material: typeof lensMaterials[number]['id']; index: typeof lensIndices[number]['id'];
  antiReflective: boolean; uv: boolean; blueLight: boolean; photochromic: boolean;
};
export const defaultLensConfiguration: LensConfiguration = { mode: 'non-prescription', design: 'single', package: 'standard', material: 'resin', index: '1.50', antiReflective: false, uv: false, blueLight: false, photochromic: false };
export function configurationIssues(c: LensConfiguration): string[] {
  const issues: string[] = [];
  if (c.mode === 'non-prescription' && c.design !== 'single') issues.push('Non-prescription configurations offer the single-vision design only in this demo.');
  if (c.design === 'bifocal' && c.package === 'standard') issues.push('The demo bifocal design is offered with Premium or Advanced packages.');
  if (c.design === 'progressive' && c.package !== 'advanced') issues.push('The demo progressive design is offered with the Advanced package.');
  if (c.material === 'polycarbonate' && c.index !== '1.59') issues.push('The demo polycarbonate material is offered at index 1.59.');
  if (c.material === 'resin' && c.index === '1.59') issues.push('Index 1.59 belongs to the polycarbonate option in this demo.');
  if (c.index === '1.60' && c.package === 'standard') issues.push('Index 1.60 is offered with Premium or Advanced packages.');
  if (c.index === '1.67' && c.package !== 'advanced') issues.push('Index 1.67 is offered with the Advanced package.');
  if (c.photochromic && c.package === 'standard') issues.push('The demo photochromic option is offered with Premium or Advanced packages.');
  return issues;
}
export function normalizeConfiguration(c: LensConfiguration): LensConfiguration {
  const next = { ...c };
  if (next.mode === 'non-prescription') next.design = 'single';
  if (next.design === 'bifocal' && next.package === 'standard') next.package = 'premium';
  if (next.design === 'progressive') next.package = 'advanced';
  if (next.material === 'polycarbonate') next.index = '1.59';
  else if (next.index === '1.59' || (next.index === '1.67' && next.package !== 'advanced') || (next.index === '1.60' && next.package === 'standard')) next.index = '1.50';
  if (next.package === 'standard') next.photochromic = false;
  return next;
}
export function parseConfiguration(value: unknown): LensConfiguration | null {
  if (!value || typeof value !== 'object') return null;
  const v = value as Record<string, unknown>;
  const has = (items: readonly { id: string }[], key: string) => items.some(i => i.id === v[key]);
  if (!has(lensModes,'mode') || !has(lensDesigns,'design') || !has(lensPackages,'package') || !has(lensMaterials,'material') || !has(lensIndices,'index') || !lensCoatings.every(i => typeof v[i.id] === 'boolean')) return null;
  // Rebuild an allowlisted value: prescription fields, extra metadata and stored
  // prices are deliberately never copied into a cart configuration.
  const c: LensConfiguration = { mode: v.mode as LensConfiguration['mode'], design: v.design as LensConfiguration['design'], package: v.package as LensConfiguration['package'], material: v.material as LensConfiguration['material'], index: v.index as LensConfiguration['index'], antiReflective: v.antiReflective as boolean, uv: v.uv as boolean, blueLight: v.blueLight as boolean, photochromic: v.photochromic as boolean };
  return configurationIssues(c).length ? null : c;
}
export function configurationLabel(c: LensConfiguration) { return `${lensDesigns.find(i => i.id === c.design)!.label} · ${lensPackages.find(i => i.id === c.package)!.label}`; }
export function lensBreakdown(frame: number, c: LensConfiguration) {
  return [
    { label: 'Frame', price: frame },
    { label: lensDesigns.find(i => i.id === c.design)!.label + ' design', price: lensDesigns.find(i => i.id === c.design)!.price },
    { label: lensPackages.find(i => i.id === c.package)!.label + ' package', price: lensPackages.find(i => i.id === c.package)!.price },
    { label: lensMaterials.find(i => i.id === c.material)!.label, price: lensMaterials.find(i => i.id === c.material)!.price },
    { label: 'Index ' + c.index, price: lensIndices.find(i => i.id === c.index)!.price },
    ...lensCoatings.filter(i => c[i.id]).map(i => ({ label: i.label, price: i.price })),
  ];
}
export const configuredPrice = (frame: number, c: LensConfiguration) => lensBreakdown(frame,c).reduce((sum,i) => sum + i.price,0);
