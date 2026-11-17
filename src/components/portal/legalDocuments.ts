export type LegalDocAvailabilityStatus = 'supported' | 'unavailable';

export const SUPPORTED_LEGAL_DOCUMENT_IDS = ['1', '2', '3', '4', '5', '6', '8'] as const;

export const PAID_LEGAL_DOCUMENT_IDS = ['1', '3', '4', '8'] as const;
export const FREE_LEGAL_DOCUMENT_IDS = ['2', '5', '6'] as const;

export function isPaidLegalDocument(id?: string | null): boolean {
  const normalizedId = typeof id === 'string' ? id.trim() : '';
  return (PAID_LEGAL_DOCUMENT_IDS as readonly string[]).includes(normalizedId);
}

export function isFreeLegalDocument(id?: string | null): boolean {
  const normalizedId = typeof id === 'string' ? id.trim() : '';
  return (FREE_LEGAL_DOCUMENT_IDS as readonly string[]).includes(normalizedId);
}

export const LEGAL_DOC_UNAVAILABLE_BADGE_LABEL = 'Unavailable — backend integration pending';
export const LEGAL_DOC_UNAVAILABLE_TITLE = 'Document generation unavailable';
export const LEGAL_DOC_UNAVAILABLE_MESSAGE =
  'This document template is not yet supported by the current backend integration. You cannot generate or download this document here at this time.';

export interface LegalDocAvailability {
  id: string;
  isSupported: boolean;
  status: LegalDocAvailabilityStatus;
  badgeLabel: string | null;
  title: string;
  message: string;
}

export interface LegalDocDef {
  id: string;
  title: string;
  type: string;
  icon: string;
  description: string;
  availability: LegalDocAvailabilityStatus;
}

export function getLegalDocumentAvailability(id?: string | null): LegalDocAvailability {
  const normalizedId = typeof id === 'string' ? id.trim() : '';
  const isSupported = SUPPORTED_LEGAL_DOCUMENT_IDS.includes(
    normalizedId as (typeof SUPPORTED_LEGAL_DOCUMENT_IDS)[number]
  );

  return {
    id: normalizedId,
    isSupported,
    status: isSupported ? 'supported' : 'unavailable',
    badgeLabel: isSupported ? null : LEGAL_DOC_UNAVAILABLE_BADGE_LABEL,
    title: isSupported ? 'Supported' : LEGAL_DOC_UNAVAILABLE_TITLE,
    message: isSupported ? '' : LEGAL_DOC_UNAVAILABLE_MESSAGE,
  };
}

export const LEGAL_DOCUMENTS: LegalDocDef[] = [
  {
    id: '1',
    title: 'Standard Tenancy Agreement',
    type: 'Official Contract',
    icon: 'document-text-outline',
    description:
      'Residential lease agreement with enforceable covenants, caution terms, and digital execution.',
    availability: 'supported',
  },
  {
    id: '2',
    title: 'Rent Payment Receipt',
    type: 'Financial Proof',
    icon: 'receipt-outline',
    description:
      'Itemized rent receipt with caution deposit, service charges, and property identifier.',
    availability: 'supported',
  },
  {
    id: '3',
    title: '7-Day Notice to Quit',
    type: 'Statutory Notice',
    icon: 'warning-outline',
    description:
      'Formal statutory notice served to tenant to quit and deliver up possession of premises.',
    availability: 'supported',
  },
  {
    id: '4',
    title: "30-Day Notice of Owner's Intention to Recover Possession",
    type: 'Statutory Notice',
    icon: 'business-outline',
    description:
      "Official legal notice of owner's intention to apply to court to recover possession.",
    availability: 'supported',
  },
  {
    id: '5',
    title: 'Property Condition & Inventory Form',
    type: 'Inspection Checklist',
    icon: 'clipboard-outline',
    description:
      'Detailed move-in / move-out inventory documenting physical state of fixtures and utilities.',
    availability: 'supported',
  },
  {
    id: '6',
    title: 'Tenant Guarantor Form',
    type: 'Legal Guarantee',
    icon: 'shield-checkmark-outline',
    description:
      'Guarantor undertaking form guaranteeing payment of rent and adherence to lease covenants.',
    availability: 'supported',
  },
  {
    id: '7',
    title: 'Demand Notice for Outstanding Rent',
    type: 'Payment Demand',
    icon: 'cash-outline',
    description:
      'Formal written demand notice for default arrears with statutory payment deadline.',
    availability: 'unavailable',
  },
  {
    id: '8',
    title: 'Final Notice to Vacate Premises',
    type: 'Vacate Notice',
    icon: 'exit-outline',
    description:
      'Final demand requiring tenant to deliver up keys and peaceful vacant possession.',
    availability: 'supported',
  },
];

