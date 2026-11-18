import { JobCategory } from '@/types/job';

export interface ServiceProviderCategoryOption {
  id: JobCategory;
  value: JobCategory;
  label: string;
  shortLabel: string;
  icon: string;
  desc: string;
  description: string;
}

export const CANONICAL_JOB_CATEGORIES: readonly JobCategory[] = [
  'plumbing',
  'electrical',
  'carpentry',
  'painting',
  'cleaning',
  'moving',
  'hvac',
  'roofing',
  'masonry',
  'appliance_repair',
] as const;

export const SERVICE_PROVIDER_CATEGORIES: readonly ServiceProviderCategoryOption[] = [
  {
    id: 'plumbing',
    value: 'plumbing',
    label: 'Plumbing & Water Systems',
    shortLabel: 'Plumbing',
    icon: 'water-outline',
    desc: 'Pipes, leaks, drainage, water heaters',
    description: 'Pipes, leaks, drainage, water heaters',
  },
  {
    id: 'electrical',
    value: 'electrical',
    label: 'Electrical & Power',
    shortLabel: 'Electrical',
    icon: 'flash-outline',
    desc: 'Wiring, fixtures, conduits, panels',
    description: 'Wiring, fixtures, conduits, panels',
  },
  {
    id: 'carpentry',
    value: 'carpentry',
    label: 'Carpentry & Woodwork',
    shortLabel: 'Carpentry',
    icon: 'hammer-outline',
    desc: 'Furniture, roofing wood, doors, cabinets',
    description: 'Furniture, roofing wood, doors, cabinets',
  },
  {
    id: 'painting',
    value: 'painting',
    label: 'Painting & Decoration',
    shortLabel: 'Painting',
    icon: 'color-palette-outline',
    desc: 'Interior & exterior painting, finishes',
    description: 'Interior & exterior painting, finishes',
  },
  {
    id: 'cleaning',
    value: 'cleaning',
    label: 'Cleaning & Housekeeping',
    shortLabel: 'Cleaning',
    icon: 'sparkles-outline',
    desc: 'Deep cleaning, post-construction, housekeeping',
    description: 'Deep cleaning, post-construction, housekeeping',
  },
  {
    id: 'moving',
    value: 'moving',
    label: 'Moving & Haulage',
    shortLabel: 'Moving',
    icon: 'bus-outline',
    desc: 'Packing, haulage, furniture moving',
    description: 'Packing, haulage, furniture moving',
  },
  {
    id: 'hvac',
    value: 'hvac',
    label: 'HVAC & AC Repair',
    shortLabel: 'HVAC / AC',
    icon: 'snow-outline',
    desc: 'Air conditioning, ventilation, refrigeration',
    description: 'Air conditioning, ventilation, refrigeration',
  },
  {
    id: 'roofing',
    value: 'roofing',
    label: 'Roofing & Ceiling',
    shortLabel: 'Roofing',
    icon: 'home-outline',
    desc: 'Roof repairs, gutters, POP ceiling',
    description: 'Roof repairs, gutters, POP ceiling',
  },
  {
    id: 'masonry',
    value: 'masonry',
    label: 'Masonry & Bricklaying',
    shortLabel: 'Masonry',
    icon: 'construct-outline',
    desc: 'Brickwork, plastering, concrete',
    description: 'Brickwork, plastering, concrete',
  },
  {
    id: 'appliance_repair',
    value: 'appliance_repair',
    label: 'Appliance Repair',
    shortLabel: 'Appliance Repair',
    icon: 'build-outline',
    desc: 'Washing machines, refrigerators, home appliances',
    description: 'Washing machines, refrigerators, home appliances',
  },
] as const;

export type CategoryResolution =
  | {
      status: 'supported';
      category: JobCategory;
      label: string;
      shortLabel: string;
    }
  | {
      status: 'unsupported';
      originalValue: string;
      reason: string;
    }
  | {
      status: 'ambiguous';
      originalValue: string;
      reason: string;
    };

const CATEGORY_BY_ID: Record<JobCategory, ServiceProviderCategoryOption> =
  SERVICE_PROVIDER_CATEGORIES.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<JobCategory, ServiceProviderCategoryOption>
  );

function normalizeLookupKey(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
    .replace(/\s*\/\s*/g, ' / ')
    .replace(/\s*&\s*/g, ' & ')
    .replace(/\s+/g, ' ');
}

/**
 * Unambiguous semantic aliases mapped to the 10 documented backend JobCategory IDs.
 *
 * Explicitly excluded (unsupported/ambiguous per SP-001 specification):
 * - locksmith -> NOT mapped to carpentry
 * - pest control -> NOT mapped to cleaning
 * - generator technician / generator maintenance -> NOT mapped to appliance_repair
 * - interior decorator -> NOT mapped to painting
 * - tiling / tiling & flooring -> NOT mapped to masonry
 * - general_repairs -> ambiguous (NOT mapped to any specific trade)
 */
const UNAMBIGUOUS_CATEGORY_ALIASES: Record<string, JobCategory> = {
  // plumbing
  plumbing: 'plumbing',
  plumber: 'plumbing',
  'plumbing & water systems': 'plumbing',
  'plumbing and water systems': 'plumbing',
  'plumbing & water': 'plumbing',
  'plumbing and water': 'plumbing',

  // electrical
  electrical: 'electrical',
  electrician: 'electrical',
  'electrical & power': 'electrical',
  'electrical and power': 'electrical',
  'electrical & wiring': 'electrical',
  'electrical and wiring': 'electrical',

  // carpentry
  carpentry: 'carpentry',
  carpenter: 'carpentry',
  'carpentry & woodwork': 'carpentry',
  'carpentry and woodwork': 'carpentry',

  // painting
  painting: 'painting',
  painter: 'painting',
  'painting & decoration': 'painting',
  'painting and decoration': 'painting',
  'painting & decorating': 'painting',
  'painting and decorating': 'painting',

  // cleaning
  cleaning: 'cleaning',
  cleaner: 'cleaning',
  'house cleaner': 'cleaning',
  'cleaning & housekeeping': 'cleaning',
  'cleaning and housekeeping': 'cleaning',
  'cleaning & janitorial': 'cleaning',
  'cleaning and janitorial': 'cleaning',
  'deep cleaning': 'cleaning',

  // moving
  moving: 'moving',
  mover: 'moving',
  'moving & haulage': 'moving',
  'moving and haulage': 'moving',
  'moving & relocation': 'moving',
  'moving and relocation': 'moving',

  // hvac
  hvac: 'hvac',
  'ac technician': 'hvac',
  'hvac & ac repair': 'hvac',
  'hvac and ac repair': 'hvac',
  'hvac / ac repair': 'hvac',
  'hvac / ac': 'hvac',
  'ac & refrigeration': 'hvac',
  'ac and refrigeration': 'hvac',
  'ac repair': 'hvac',
  ac: 'hvac',

  // roofing
  roofing: 'roofing',
  roofer: 'roofing',
  'roofing & ceiling': 'roofing',
  'roofing and ceiling': 'roofing',

  // masonry
  masonry: 'masonry',
  mason: 'masonry',
  bricklayer: 'masonry',
  'masonry & bricklaying': 'masonry',
  'masonry and bricklaying': 'masonry',
  'bricklaying & masonry': 'masonry',
  'bricklaying and masonry': 'masonry',

  // appliance_repair
  'appliance repair': 'appliance_repair',
  'home appliance repair': 'appliance_repair',
};

const AMBIGUOUS_CATEGORY_KEYS = new Set<string>([
  'general repairs',
  'general repair',
  'general',
  'handyman',
  'all trades',
  'multi trade',
  'multiple',
  'other',
  ' artisan',
  'artisan',
  'service provider',
]);

export function isCanonicalJobCategory(value: unknown): value is JobCategory {
  return (
    typeof value === 'string' &&
    (CANONICAL_JOB_CATEGORIES as readonly string[]).includes(value)
  );
}

export function getServiceProviderCategoryOption(
  category: JobCategory
): ServiceProviderCategoryOption {
  return CATEGORY_BY_ID[category];
}

export function resolveServiceProviderCategory(raw: unknown): CategoryResolution {
  if (typeof raw !== 'string') {
    return {
      status: 'unsupported',
      originalValue: '',
      reason: 'Please select a supported trade category.',
    };
  }

  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      status: 'unsupported',
      originalValue: '',
      reason: 'Please select a supported trade category.',
    };
  }

  // Exact canonical check first
  const lower = trimmed.toLowerCase();
  if (isCanonicalJobCategory(lower)) {
    const opt = CATEGORY_BY_ID[lower];
    return {
      status: 'supported',
      category: lower,
      label: opt.label,
      shortLabel: opt.shortLabel,
    };
  }

  const lookupKey = normalizeLookupKey(trimmed);

  if (AMBIGUOUS_CATEGORY_KEYS.has(lookupKey)) {
    return {
      status: 'ambiguous',
      originalValue: trimmed,
      reason: `"${trimmed}" is too general. Please select one of the 10 supported trade categories.`,
    };
  }

  const mapped = UNAMBIGUOUS_CATEGORY_ALIASES[lookupKey];
  if (mapped) {
    const opt = CATEGORY_BY_ID[mapped];
    return {
      status: 'supported',
      category: mapped,
      label: opt.label,
      shortLabel: opt.shortLabel,
    };
  }

  return {
    status: 'unsupported',
    originalValue: trimmed,
    reason: `"${trimmed}" is not a supported trade category in the TapRent service catalog.`,
  };
}

export function normalizeServiceProviderCategory(raw: unknown): JobCategory | null {
  const resolution = resolveServiceProviderCategory(raw);
  return resolution.status === 'supported' ? resolution.category : null;
}

export function canSubmitCategoryToBackend(raw: unknown): boolean {
  return resolveServiceProviderCategory(raw).status === 'supported';
}

export function formatServiceProviderCategoryLabel(
  raw: unknown,
  fallback = 'Not specified'
): string {
  if (typeof raw !== 'string' || !raw.trim()) {
    return fallback;
  }
  const resolution = resolveServiceProviderCategory(raw);
  if (resolution.status === 'supported') {
    return resolution.label;
  }
  // Preserve original label for display when unsupported/ambiguous without fabricating
  return resolution.originalValue;
}

export function preserveValidSubCategories(
  subCategories: unknown,
  fallbackSubCategories?: unknown
): string[] {
  const combined: unknown[] = [];
  if (Array.isArray(subCategories)) {
    combined.push(...subCategories);
  }
  if (Array.isArray(fallbackSubCategories)) {
    combined.push(...fallbackSubCategories);
  }

  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of combined) {
    if (typeof item === 'string') {
      const cleaned = item.trim();
      if (cleaned && !seen.has(cleaned.toLowerCase())) {
        seen.add(cleaned.toLowerCase());
        result.push(cleaned);
      }
    }
  }
  return result;
}
