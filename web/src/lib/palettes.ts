export interface Palette {
  a: string;
  b: string;
  c: string;
  label: string;
}

const PALETTES: Record<string, Palette> = {
  ramen:    { a: '#3a2a18', b: '#78532a', c: '#d9a24a', label: 'TONKOTSU RAMEN' },
  pasta:    { a: '#2e1f14', b: '#8a5a2b', c: '#e7c06a', label: 'CACIO E PEPE' },
  sushi:    { a: '#101817', b: '#2c4a3a', c: '#c9a65a', label: 'SUSHI' },
  dosa:     { a: '#2a1d0c', b: '#8d5a1a', c: '#f1c045', label: 'DOSA' },
  matcha:   { a: '#121c13', b: '#4d6a3a', c: '#b6c66e', label: 'MATCHA' },
  pho:      { a: '#1d160f', b: '#6e4a2a', c: '#d6a34a', label: 'PHO' },
  taco:     { a: '#221208', b: '#8a3e1e', c: '#e79a3e', label: 'TACO' },
  onigiri:  { a: '#131613', b: '#304030', c: '#c9d89a', label: 'ONIGIRI' },
  biryani:  { a: '#2a1906', b: '#9a5816', c: '#f3b33a', label: 'BIRYANI' },
  tiramisu: { a: '#1b1107', b: '#5a381e', c: '#c79a63', label: 'TIRAMISU' },
  bibimbap: { a: '#1e1407', b: '#7d4816', c: '#e8a53a', label: 'BIBIMBAP' },
  gelato:   { a: '#161815', b: '#3a4f37', c: '#d6c79a', label: 'GELATO' },
  curry:    { a: '#2a1a06', b: '#8a4a16', c: '#f3a83a', label: 'CURRY' },
  pavbhaji: { a: '#2a1106', b: '#9a3a16', c: '#f3833a', label: 'PAV BHAJI' },
  default:  { a: '#1a1a1a', b: '#3a4a3a', c: '#c9b48a', label: 'FOOD' },
};

const KEYWORDS: Array<[string, keyof typeof PALETTES]> = [
  ['ramen', 'ramen'],
  ['pasta', 'pasta'],
  ['cacio', 'pasta'],
  ['sushi', 'sushi'],
  ['chirashi', 'sushi'],
  ['dosa', 'dosa'],
  ['matcha', 'matcha'],
  ['latte', 'matcha'],
  ['pho', 'pho'],
  ['taco', 'taco'],
  ['onigiri', 'onigiri'],
  ['biryani', 'biryani'],
  ['tiramisu', 'tiramisu'],
  ['bibimbap', 'bibimbap'],
  ['gelato', 'gelato'],
  ['ice cream', 'gelato'],
  ['curry', 'curry'],
  ['pav', 'pavbhaji'],
  ['bhaji', 'pavbhaji'],
  ['omlette', 'curry'],
  ['puri', 'curry'],
  ['aaloo', 'curry'],
];

export function paletteFor(dishName: string): Palette {
  const dn = dishName.toLowerCase();
  for (const [kw, key] of KEYWORDS) {
    if (dn.includes(kw)) return { ...PALETTES[key], label: dishName.toUpperCase() };
  }
  return { ...PALETTES.default, label: dishName.toUpperCase() };
}
