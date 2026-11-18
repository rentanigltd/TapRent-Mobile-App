/**
 * Categorized Property Amenities and Features
 * Tailored dynamically by property type (Residential vs Land vs Commercial/Office/Warehouse)
 */

export const RESIDENTIAL_AMENITIES = [
  '24/7 Security',
  'Borehole Water',
  'Prepaid Electricity Meter',
  'Swimming Pool',
  'Gym / Fitness Center',
  'Fitted Kitchen',
  'Furnished',
  'Dedicated Parking',
  "Boys' Quarters (BQ)",
  'Backup Generator',
  'CCTV Surveillance',
  'Children Playground',
  'Gated Estate',
  'Fenced Compound',
];

export const LAND_AMENITIES = [
  'Survey Plan',
  'C of O (Certificate of Occupancy)',
  "Governor's Consent",
  'Gazette / Excision',
  'Perimeter Fencing',
  'Dry / Flat Land',
  'Corner Piece',
  'Tarred Road Access',
  'Electricity Supply Access',
  'Gated Estate Layout',
  'Free from Acquisition',
];

export const COMMERCIAL_AMENITIES = [
  'Elevator / Lift',
  'Workstation Desks',
  'Meeting Rooms',
  'Three-Phase Industrial Power',
  'High Foot Traffic',
  'Main Road Frontage',
  'Allocated Customer Parking',
  'Loading Dock / Bay',
  'High Ceiling Clearance',
  '24/7 Security Patrol',
  'Fibre Optic Internet',
  'CCTV Surveillance',
  'Central Air Conditioning',
];

export function getAmenitiesForCategory(category?: string | null): string[] {
  if (!category || typeof category !== 'string') return RESIDENTIAL_AMENITIES;
  const lower = category.toLowerCase().trim();
  if (lower === 'land') {
    return LAND_AMENITIES;
  }
  if (
    lower === 'commercial' ||
    lower === 'office' ||
    lower === 'warehouse' ||
    lower === 'shop' ||
    lower === 'retail'
  ) {
    return COMMERCIAL_AMENITIES;
  }
  return RESIDENTIAL_AMENITIES;
}

