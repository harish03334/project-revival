export type UAEEmirate = 'auto' | 'dubai' | 'abu-dhabi' | 'northern';
export type DetectedEmirate = Exclude<UAEEmirate, 'auto'>;

export interface CybercrimeDestination {
  agency: string;
  agencyAr: string;
  phone: string | null;
  reportUrl: string;
  reportLabel: string;
  reportLabelAr: string;
}

const DESTINATIONS: Record<UAEEmirate, CybercrimeDestination> = {
  auto: {
    agency: 'UAE MOI Cybercrime',
    agencyAr: 'الجرائم الإلكترونية بوزارة الداخلية الإماراتية',
    phone: null,
    reportUrl: 'https://u.ae/en/information-and-services/justice-safety-and-the-law/safety/cyber-safety-and-digital-security',
    reportLabel: 'UAE cybercrime reporting guidance',
    reportLabelAr: 'إرشادات الإبلاغ عن الجرائم الإلكترونية في الإمارات',
  },
  dubai: {
    agency: 'Dubai Police eCrime',
    agencyAr: 'منصة الجرائم الإلكترونية لشرطة دبي',
    phone: '901',
    reportUrl: 'https://www.ecrime.ae/',
    reportLabel: 'Open Dubai Police eCrime',
    reportLabelAr: 'افتح منصة الجرائم الإلكترونية لشرطة دبي',
  },
  'abu-dhabi': {
    agency: 'Abu Dhabi Police Aman',
    agencyAr: 'خدمة أمان بشرطة أبوظبي',
    phone: '8002626',
    reportUrl: 'https://aman.adpolice.gov.ae/awareness/cybercrimes',
    reportLabel: 'Open Abu Dhabi Police Aman',
    reportLabelAr: 'افتح خدمة أمان بشرطة أبوظبي',
  },
  northern: {
    agency: 'UAE MOI Cybercrime',
    agencyAr: 'الجرائم الإلكترونية بوزارة الداخلية الإماراتية',
    phone: null,
    reportUrl: 'https://u.ae/en/information-and-services/justice-safety-and-the-law/safety/cyber-safety-and-digital-security',
    reportLabel: 'UAE cybercrime reporting guidance',
    reportLabelAr: 'إرشادات الإبلاغ عن الجرائم الإلكترونية في الإمارات',
  },
};

interface EmirateCentre {
  emirate: DetectedEmirate;
  latitude: number;
  longitude: number;
}

// Approximate city centres, used locally to choose a suggested emirate only.
const EMIRATE_CENTRES: EmirateCentre[] = [
  { emirate: 'abu-dhabi', latitude: 24.4539, longitude: 54.3773 },
  { emirate: 'abu-dhabi', latitude: 24.1917, longitude: 55.7606 },
  { emirate: 'dubai', latitude: 25.2048, longitude: 55.2708 },
  { emirate: 'northern', latitude: 25.3463, longitude: 55.4209 },
  { emirate: 'northern', latitude: 25.4052, longitude: 55.5136 },
  { emirate: 'northern', latitude: 25.7895, longitude: 55.9432 },
  { emirate: 'northern', latitude: 25.1288, longitude: 56.3265 },
  { emirate: 'northern', latitude: 25.5647, longitude: 55.5552 },
];

/** Local nearest-city estimate. Coordinates are never sent to a geocoding service. */
export function closestEmirateForCoordinates(latitude: number, longitude: number): DetectedEmirate | null {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  if (latitude < 22.5 || latitude > 26.5 || longitude < 51 || longitude > 57) return null;

  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const distance = (centre: EmirateCentre) => {
    const lat1 = radians(latitude);
    const lat2 = radians(centre.latitude);
    const deltaLat = radians(centre.latitude - latitude);
    const deltaLon = radians(centre.longitude - longitude);
    const haversine =
      Math.sin(deltaLat / 2) ** 2 +
      Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLon / 2) ** 2;
    return 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
  };

  let closest: EmirateCentre | null = null;
  let closestDistance = Number.POSITIVE_INFINITY;
  for (const centre of EMIRATE_CENTRES) {
    const candidateDistance = distance(centre);
    if (candidateDistance < closestDistance) {
      closest = centre;
      closestDistance = candidateDistance;
    }
  }
  return closest?.emirate ?? null;
}

export function cybercrimeDestinationFor(emirate: UAEEmirate): CybercrimeDestination {
  return DESTINATIONS[emirate] ?? DESTINATIONS.auto;
}

export function smartPoliceStationMapsUrl(emirate: UAEEmirate): string {
  const region =
    emirate === 'dubai'
      ? 'Dubai UAE'
      : emirate === 'abu-dhabi'
        ? 'Abu Dhabi UAE'
        : emirate === 'northern'
          ? 'Sharjah UAE'
          : 'UAE';
  const query = `Smart Police Station near me ${region}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}