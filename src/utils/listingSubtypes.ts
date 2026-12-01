import { ListingType } from '@/types/property';

const COMMERCIAL_LABEL_TO_ENUM: Record<string, string> = {
  'Commercial Retail Shop': 'retail_shop',
  'Plaza Complex Unit': 'plaza_complex',
  'Shopping Mall Unit': 'shopping_mall_unit',
  'Car / Auto Showroom': 'showroom',
  'Event Center / Hall': 'event_center',
  'Restaurant & Bar Space': 'restaurant_bar',
  'Hospitality / Hotel Facility': 'hotel_hospitality',
};

const COMMERCIAL_ENUM_TO_LABEL: Record<string, string> = Object.fromEntries(
  Object.entries(COMMERCIAL_LABEL_TO_ENUM).map(([label, val]) => [val, label])
);

const OFFICE_LABEL_TO_ENUM: Record<string, string> = {
  'Open Plan Office Floor': 'open_plan_floor',
  'Private Office Suite': 'private_office_suite',
  'Serviced Executive Office': 'serviced_office',
  'Shared Coworking Desk': 'shared_coworking_space',
  'Entire Commercial Building': 'entire_commercial_building',
};

const OFFICE_ENUM_TO_LABEL: Record<string, string> = Object.fromEntries(
  Object.entries(OFFICE_LABEL_TO_ENUM).map(([label, val]) => [val, label])
);

const WAREHOUSE_LABEL_TO_ENUM: Record<string, string> = {
  'Storage & Distribution Warehouse': 'storage_distribution',
  'Industrial Manufacturing Facility': 'industrial_manufacturing',
  'Cold Storage Warehouse': 'cold_storage',
  'Logistics & Transit Hub': 'logistics_transit_hub',
  'Open Storage Yard': 'open_storage_yard',
};

const WAREHOUSE_ENUM_TO_LABEL: Record<string, string> = Object.fromEntries(
  Object.entries(WAREHOUSE_LABEL_TO_ENUM).map(([label, val]) => [val, label])
);

const APARTMENT_LABEL_TO_ENUM: Record<string, string> = {
  'Self Contain': 'self_contain',
  'Studio Apartment': 'studio',
  '1-Bedroom Flat': '1_bedroom',
  '2-Bedroom Flat': '2_bedroom',
  '3-Bedroom Flat': '3_bedroom',
  '4-Bedroom Flat': '4_bedroom',
  'Penthouse Apartment': 'penthouse',
  'Maisonette': 'maisonette',
  'Flat / Apartment': 'flat',
};

const APARTMENT_ENUM_TO_LABEL: Record<string, string> = Object.fromEntries(
  Object.entries(APARTMENT_LABEL_TO_ENUM).map(([label, val]) => [val, label])
);

const HOUSE_LABEL_TO_ENUM: Record<string, string> = {
  'Fully Detached Duplex': 'fully_detached_duplex',
  'Semi-Detached Duplex': 'semi_detached_duplex',
  'Terraced Duplex': 'terraced_duplex',
  'Bungalow': 'bungalow',
  'Penthouse Villa': 'penthouse_villa',
  'Townhouse': 'townhouse',
};

const HOUSE_ENUM_TO_LABEL: Record<string, string> = Object.fromEntries(
  Object.entries(HOUSE_LABEL_TO_ENUM).map(([label, val]) => [val, label])
);

const LAND_LABEL_TO_ENUM: Record<string, string> = {
  'Residential Land / Plot': 'residential',
  'Commercial Land': 'commercial',
  'Mixed-Use Land': 'mixed_use',
  'Industrial Land': 'industrial',
  'Agricultural Land': 'agricultural',
};

const LAND_ENUM_TO_LABEL: Record<string, string> = Object.fromEntries(
  Object.entries(LAND_LABEL_TO_ENUM).map(([label, val]) => [val, label])
);

const OTHERS_LABEL_TO_ENUM: Record<string, string> = {
  'Custom / Other Property': 'other_property',
  'Co-Working Hub': 'co_working_hub',
  'Event Center / Hall': 'event_center',
  'Religious Space': 'religious_space',
  'Parking Lot / Facility': 'parking_lot',
};

const OTHERS_ENUM_TO_LABEL: Record<string, string> = Object.fromEntries(
  Object.entries(OTHERS_LABEL_TO_ENUM).map(([label, val]) => [val, label])
);

function getMapsForListingType(listingType: ListingType | string): {
  labelToEnum: Record<string, string>;
  enumToLabel: Record<string, string>;
} {
  switch (listingType) {
    case 'commercial':
      return { labelToEnum: COMMERCIAL_LABEL_TO_ENUM, enumToLabel: COMMERCIAL_ENUM_TO_LABEL };
    case 'office':
      return { labelToEnum: OFFICE_LABEL_TO_ENUM, enumToLabel: OFFICE_ENUM_TO_LABEL };
    case 'warehouse':
      return { labelToEnum: WAREHOUSE_LABEL_TO_ENUM, enumToLabel: WAREHOUSE_ENUM_TO_LABEL };
    case 'house':
      return { labelToEnum: HOUSE_LABEL_TO_ENUM, enumToLabel: HOUSE_ENUM_TO_LABEL };
    case 'land':
      return { labelToEnum: LAND_LABEL_TO_ENUM, enumToLabel: LAND_ENUM_TO_LABEL };
    case 'others':
      return { labelToEnum: OTHERS_LABEL_TO_ENUM, enumToLabel: OTHERS_ENUM_TO_LABEL };
    case 'apartment':
    default:
      return { labelToEnum: APARTMENT_LABEL_TO_ENUM, enumToLabel: APARTMENT_ENUM_TO_LABEL };
  }
}

/**
 * Converts a UI category label (or raw backend enum) into the exact backend subtype enum.
 * Unknown/custom backend enum values are preserved verbatim (never silently rewritten).
 */
export function resolveBackendSubtype(
  listingType: ListingType | string,
  categoryOrRawEnum?: string | null
): string | undefined {
  if (!categoryOrRawEnum || typeof categoryOrRawEnum !== 'string') return undefined;
  const trimmed = categoryOrRawEnum.trim();
  if (!trimmed) return undefined;

  const { labelToEnum, enumToLabel } = getMapsForListingType(listingType);
  if (labelToEnum[trimmed]) {
    return labelToEnum[trimmed];
  }
  const lowerKey = trimmed.toLowerCase();
  if (enumToLabel[lowerKey]) {
    return lowerKey;
  }
  // Case-insensitive match against known labels
  const matchedLabelEntry = Object.entries(labelToEnum).find(
    ([label]) => label.toLowerCase() === lowerKey
  );
  if (matchedLabelEntry) {
    return matchedLabelEntry[1];
  }
  // Preserve unknown backend enum/value verbatim without falling back to retail_shop
  return trimmed;
}

/**
 * Converts a backend subtype enum into its display label for Step 1 chips.
 * Unknown backend enums are formatted safely for display while remaining intact.
 */
export function resolveCategoryDisplayLabel(
  listingType: ListingType | string,
  rawSubtype?: string | null
): string | undefined {
  if (!rawSubtype || typeof rawSubtype !== 'string') return undefined;
  const trimmed = rawSubtype.trim();
  if (!trimmed) return undefined;

  const { labelToEnum, enumToLabel } = getMapsForListingType(listingType);
  if (labelToEnum[trimmed]) {
    return trimmed;
  }
  const lowerKey = trimmed.toLowerCase();
  if (enumToLabel[lowerKey]) {
    return enumToLabel[lowerKey];
  }
  // Keep unknown backend enum safely readable
  return trimmed;
}

