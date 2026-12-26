import { describe, expect, it } from 'vitest';
import {
  closestEmirateForCoordinates,
  cybercrimeDestinationFor,
  smartPoliceStationMapsUrl,
} from '@/services/emirateRouting';

describe('Emirate emergency routing', () => {
  it('suggests the nearest supported emirate group from GPS coordinates locally', () => {
    expect(closestEmirateForCoordinates(25.2048, 55.2708)).toBe('dubai');
    expect(closestEmirateForCoordinates(24.4539, 54.3773)).toBe('abu-dhabi');
    expect(closestEmirateForCoordinates(25.3463, 55.4209)).toBe('northern');
    expect(closestEmirateForCoordinates(40.7128, -74.006)).toBeNull();
    expect(closestEmirateForCoordinates(Number.NaN, 55)).toBeNull();
  });

  it('routes each selected region to its named cybercrime reporting channel', () => {
    expect(cybercrimeDestinationFor('dubai')).toMatchObject({ agency: 'Dubai Police eCrime', phone: '901' });
    expect(cybercrimeDestinationFor('abu-dhabi')).toMatchObject({ agency: 'Abu Dhabi Police Aman', phone: '8002626' });
    expect(cybercrimeDestinationFor('northern')).toMatchObject({ agency: 'UAE MOI Cybercrime', phone: null });
    expect(cybercrimeDestinationFor('auto')).toMatchObject({ agency: 'UAE MOI Cybercrime' });
  });

  it('creates a Google Maps search for a Smart Police Station in the selected region', () => {
    const url = new URL(smartPoliceStationMapsUrl('dubai'));
    expect(url.hostname).toBe('www.google.com');
    expect(url.pathname).toBe('/maps/search/');
    expect(url.searchParams.get('query')).toBe('Smart Police Station near me Dubai UAE');
  });
});