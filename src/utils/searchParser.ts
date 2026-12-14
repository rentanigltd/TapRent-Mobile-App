export interface ParsedPropertySearch {
  bedrooms?: number;
  listing_type?: string;
  remainingSearch?: string;
  tokens: string[];
}

const SELF_CONTAIN_REGEX = /\bself[\s-]*(?:contain(?:ed)?|con)\b/i;
const BEDROOM_REGEX = /\b(\d+)\s*(?:bed(?:room)?s?|br\b)\b/i;

const LISTING_TYPE_KEYWORDS: { pattern: RegExp; listingType: string }[] = [
  { pattern: /\b(?:apartment|flat|mini[\s-]*flat|self[\s-]*(?:contain(?:ed)?|con)|studio)\b/i, listingType: 'apartment' },
  { pattern: /\b(?:duplex|bungalow|terrace|detached|semi[\s-]*detached|mansion|house)\b/i, listingType: 'house' },
  { pattern: /\b(?:land|plot|plots|acre|acres)\b/i, listingType: 'land' },
  { pattern: /\b(?:office|coworking|workspace)\b/i, listingType: 'office' },
  { pattern: /\b(?:warehouse|factory|industrial)\b/i, listingType: 'warehouse' },
  { pattern: /\b(?:shop|plaza|mall|retail|commercial|restaurant|hotel)\b/i, listingType: 'commercial' },
];

export function parsePropertySearchQuery(rawQuery: string): ParsedPropertySearch {
  const cleaned = rawQuery.trim();
  if (!cleaned) return { tokens: [] };

  let working = cleaned;
  let bedrooms: number | undefined;
  let listingType: string | undefined;

  const bedroomMatch = working.match(BEDROOM_REGEX);
  if (bedroomMatch) {
    const parsed = parseInt(bedroomMatch[1], 10);
    if (Number.isFinite(parsed) && parsed > 0 && parsed <= 20) {
      bedrooms = parsed;
      working = working.replace(BEDROOM_REGEX, ' ').trim();
    }
  } else if (SELF_CONTAIN_REGEX.test(working)) {
    bedrooms = 1;
    listingType = 'apartment';
  }

  if (!listingType) {
    for (const rule of LISTING_TYPE_KEYWORDS) {
      if (rule.pattern.test(working)) {
        listingType = rule.listingType;
        break;
      }
    }
  }

  const remainingSearch = working.replace(/\s+/g, ' ').trim();
  const normalizedTokens = cleaned
    .toLowerCase()
    .replace(/[-_]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 0 && !['in', 'at', 'near', 'for', 'a', 'the', 'of'].includes(t));

  return {
    bedrooms,
    listing_type: listingType,
    remainingSearch: remainingSearch || undefined,
    tokens: normalizedTokens,
  };
}

