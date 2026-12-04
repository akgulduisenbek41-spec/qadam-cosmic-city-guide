import { describe, expect, it } from 'vitest';
import { KYZYLORDA_CENTER, MAP_MODES, DEMO_MARKERS } from './map-data';
describe('QADAM map requirements', () => {
 it('starts in Kyzylorda rather than Astana', () => { expect(KYZYLORDA_CENTER).toEqual([65.498, 44.848]); });
 it('uses a flat view in 2D and tilted view in 3D', () => { expect(MAP_MODES['2D'].pitch).toBe(0); expect(MAP_MODES['3D'].pitch).toBe(58); });
 it('includes closure, roadwork, and public transport markers', () => { expect(DEMO_MARKERS.map(marker => marker.type)).toEqual(['closure', 'work', 'transport', 'place']); });
});
