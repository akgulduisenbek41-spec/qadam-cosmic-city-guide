export const KYZYLORDA_CENTER: [number, number] = [65.498, 44.848];
export const MAP_MODES = { '2D': { pitch: 0, bearing: 0 }, '3D': { pitch: 58, bearing: -24 } };
export type MapMode = keyof typeof MAP_MODES;
export type Place = { name: string; coordinates: [number, number] };
export const PLACES: Place[] = [
  { name: 'Қызылорда орталығы', coordinates: KYZYLORDA_CENTER },
  { name: 'Сырдария жағалауы', coordinates: [65.482, 44.836] },
  { name: 'Теміржол вокзалы', coordinates: [65.527, 44.852] },
];
export const DEMO_MARKERS = [
  { coordinates: [65.494, 44.853] as [number, number], type: 'closure', icon: '!', title: 'Жол жабық', detail: 'Үлгі белгі · жолдың жабылуы' },
  { coordinates: [65.505, 44.845] as [number, number], type: 'work', icon: '⚒', title: 'Жол жұмысы', detail: 'Үлгі белгі · жөндеу жұмыстары' },
  { coordinates: [65.514, 44.854] as [number, number], type: 'transport', icon: '▣', title: 'Қоғамдық көлік', detail: 'Үлгі белгі · аялдама' },
  { coordinates: [65.486, 44.845] as [number, number], type: 'place', icon: '+', title: 'Қала нысаны', detail: 'Үлгі белгі · таңдаулы орын' },
];
