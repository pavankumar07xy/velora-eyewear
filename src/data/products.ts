export const categories = [
  { slug: 'eyeglasses', name: 'Eyeglasses', note: 'Considered shapes for your everyday perspective.' },
  { slug: 'sunglasses', name: 'Sunglasses', note: 'Statement shades for a sunnier state of mind.' },
  { slug: 'computer-glasses', name: 'Computer Glasses', note: 'Explore the screen-time edit. Lens performance is unverified demo content.' },
  { slug: 'contact-lenses', name: 'Contact Lenses', note: 'A fictional lens collection. No prescription, fit or medical suitability is verified.' },
  { slug: 'sports-eyewear', name: 'Sports Eyewear', note: 'Movement-inspired designs. No protective or impact certification is claimed.' },
  { slug: 'kids-eyewear', name: 'Kids Eyewear', note: 'Small frames with plenty of personality.' },
  { slug: 'accessories', name: 'Accessories', note: 'The finishing touches for your everyday eyewear.' },
] as const;
export type Category = typeof categories[number]['name'];
export type Colour = { name: string; hex: string };
export type Product = {
  id: string; slug: string; name: string; brand: string; style: string; category: Category;
  price: number; originalPrice?: number; image: string; images: string[]; color: string; colours: Colour[];
  material: string; shape: string; size: string; rim: string;
  dimensions: { lens: number; bridge: number; temple: number } | null;
  stock: boolean; tag: string; fresh?: boolean; archived?: boolean;
};
const palette: Colour[] = [{ name: 'Midnight', hex: '#282a32' }, { name: 'Tortoiseshell', hex: '#69432e' }, { name: 'Gold', hex: '#a88b59' }, { name: 'Blush', hex: '#d4a6a0' }, { name: 'Crystal', hex: '#d9d4ca' }, { name: 'Forest', hex: '#536458' }];
const names = ['Muse', 'Harper', 'Riviera', 'Sol', 'Noa', 'Coast', 'Arlo', 'Cleo', 'Eden', 'Remy', 'Alba', 'Milo', 'Sage', 'Luca', 'Iris', 'Nova', 'Atlas', 'Wren', 'Elio', 'Lena', 'Sora', 'Jude', 'Orla', 'Vale', 'Aster', 'Briar', 'Dune', 'Eira', 'Fern', 'Grove', 'Halo', 'Indie', 'Juno', 'Koa', 'Lyra', 'Marlow', 'Nori', 'Oriel', 'Pax', 'Quinn', 'Reed', 'Siena', 'Tala', 'Uma', 'Vesper', 'Willow', 'Xavi', 'Yara', 'Zuri', 'Archive', 'Folio', 'Nomad', 'Porte', 'Tuck', 'Voyage', 'Wander', 'Aurora', 'Beacon', 'Cove', 'Drift', 'Ember', 'Flora', 'Glimmer', 'Haven'];
const seeds = [
  { id: 'muse', category: 'Sunglasses', price: 2490, image: '/images/sunglasses.jpg', shape: 'Round', colour: 2 },
  { id: 'harper', category: 'Eyeglasses', price: 1990, image: '/images/hero.jpg', shape: 'Browline', colour: 1 },
  { id: 'riviera', category: 'Sunglasses', price: 2790, image: '/images/optical.jpg', shape: 'Round', colour: 4 },
  { id: 'sol', category: 'Sunglasses', price: 2290, image: '/images/model.jpg', shape: 'Round', colour: 3 },
  { id: 'noa', category: 'Computer Glasses', price: 2190, image: '/images/hero.jpg', shape: 'Browline', colour: 1 },
  { id: 'coast', category: 'Sunglasses', price: 2990, image: '/images/editorial.jpg', shape: 'Round', colour: 0 },
];
const allocation = categories.flatMap((c, index) => Array.from({ length: (index === 0 ? 10 : 9) - seeds.filter(s => s.category === c.name).length }, () => c.name));
export const products: Product[] = names.map((name, i) => {
  const seed = seeds[i];
  const category = (seed?.category ?? allocation[i - seeds.length]) as Category;
  const isLens = category === 'Contact Lenses';
  const isAccessory = category === 'Accessories';
  const colour = palette[seed?.colour ?? i % palette.length];
  const image = seed?.image ?? (isLens ? '/images/contacts.jpg' : isAccessory ? '/images/case.jpg' : category === 'Sunglasses' || category === 'Sports Eyewear' ? ['/images/sunglasses.jpg', '/images/optical.jpg', '/images/model.jpg'][i % 3] : ['/images/hero.jpg', '/images/studio-frame.jpg', '/images/rimless.jpg', '/images/cat-eye.jpg'][i % 4]);
  const shape = isLens || isAccessory ? 'Not applicable' : seed?.shape ?? ['Round', 'Rectangle', 'Square', 'Cat eye', 'Aviator', 'Browline'][i % 6];
  const price = seed?.price ?? (isLens ? 690 + (i % 5) * 200 : isAccessory ? 490 + (i % 5) * 200 : 1490 + (i % 9) * 350);
  return {
    id: seed?.id ?? name.toLowerCase(), slug: `the-${name.toLowerCase()}`, name: `The ${name}`, brand: 'VÉLORA', category, price,
    originalPrice: i % 3 === 0 ? price + 700 : undefined,
    style: `${shape === 'Not applicable' ? isLens ? 'Lens concept' : 'Travel case' : shape} · ${colour.name}`,
    image, images: [image, image],
    color: colour.hex, colours: [colour, palette[(palette.indexOf(colour) + 2) % palette.length]],
    material: isLens ? 'Hydrogel (demo)' : isAccessory ? 'Vegan leather (demo)' : ['Acetate', 'Titanium', 'TR90', 'Stainless steel'][i % 4],
    shape, size: isLens || isAccessory ? 'One size' : category === 'Kids Eyewear' ? 'Small' : ['Small', 'Medium', 'Large'][i % 3],
    rim: isLens || isAccessory ? 'Not applicable' : ['Full rim', 'Half rim', 'Rimless'][Math.floor(i / 2) % 3],
    dimensions: isLens || isAccessory ? null : { lens: (category === 'Kids Eyewear' ? 44 : 49) + i % 6, bridge: 16 + i % 4, temple: category === 'Kids Eyewear' ? 125 + i % 5 : 138 + i % 8 },
    stock: i % 9 !== 8, tag: i === 0 ? 'BESTSELLER' : i === 1 ? 'EDITOR’S PICK' : i % 3 === 0 ? 'DEMO OFFER' : 'NEW ARRIVAL', fresh: i > 1,
  };
});
export const money = (value: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
export const categoryPath = (name: string) => '/' + (categories.find(c => c.name.toLowerCase() === name.toLowerCase())?.slug ?? 'eyeglasses');
export function shopPath(value: string) {
  if (value === 'Blue light') return '/computer-glasses';
  if (value === 'Offers') return '/offers';
  if (categories.some(c => c.name.toLowerCase() === value.toLowerCase())) return categoryPath(value);
  if (value === 'All') return '/search';
  if (value === 'New') return '/search?new=1';
  return `/search?q=${encodeURIComponent(value === 'Women' || value === 'Men' ? '' : value)}`;
}
