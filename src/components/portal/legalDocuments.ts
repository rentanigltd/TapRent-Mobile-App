export interface LegalDocDef {
  id: string;
  title: string;
  type: string;
  icon: string;
  description: string;
}

export const LEGAL_DOCUMENTS: LegalDocDef[] = [
  {
    id: '1',
    title: 'Standard Tenancy Agreement',
    type: 'Official Contract',
    icon: 'document-text-outline',
    description:
      'Residential lease agreement with enforceable covenants, caution terms, and digital execution.',
  },
  {
    id: '2',
    title: 'Rent Payment Receipt',
    type: 'Financial Proof',
    icon: 'receipt-outline',
    description:
      'Itemized rent receipt with caution deposit, service charges, and property identifier.',
  },
  {
    id: '3',
    title: '7-Day Notice to Quit',
    type: 'Statutory Notice',
    icon: 'warning-outline',
    description:
      'Formal statutory notice served to tenant to quit and deliver up possession of premises.',
  },
  {
    id: '4',
    title: "30-Day Notice of Owner's Intention to Recover Possession",
    type: 'Statutory Notice',
    icon: 'business-outline',
    description:
      "Official legal notice of owner's intention to apply to court to recover possession.",
  },
  {
    id: '5',
    title: 'Property Condition & Inventory Form',
    type: 'Inspection Checklist',
    icon: 'clipboard-outline',
    description:
      'Detailed move-in / move-out inventory documenting physical state of fixtures and utilities.',
  },
  {
    id: '6',
    title: 'Tenant Guarantor Form',
    type: 'Legal Guarantee',
    icon: 'shield-checkmark-outline',
    description:
      'Guarantor undertaking form guaranteeing payment of rent and adherence to lease covenants.',
  },
  {
    id: '7',
    title: 'Demand Notice for Outstanding Rent',
    type: 'Payment Demand',
    icon: 'cash-outline',
    description:
      'Formal written demand notice for default arrears with statutory payment deadline.',
  },
  {
    id: '8',
    title: 'Final Notice to Vacate Premises',
    type: 'Vacate Notice',
    icon: 'exit-outline',
    description:
      'Final demand requiring tenant to deliver up keys and peaceful vacant possession.',
  },
];

