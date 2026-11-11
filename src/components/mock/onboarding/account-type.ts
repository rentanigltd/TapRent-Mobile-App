import { AccountRole } from "@/types/user";

const ACCOUNT_TYPES: { id: AccountRole; label: string; description: string }[] = [
    { id: 'Tenant', label: 'Tenant', description: 'Search listings, book escrow-protected inspections, and submit service requests.' },
    { id: 'Landlord', label: 'Landlord', description: 'List properties directly with no agency fees, manage your calendar, and delegate to agents.' },
    { id: 'Agent', label: 'Agent', description: 'List properties, charge agency fees, track analytics, and invite tenants.' },
    { id: 'Service Provider', label: 'Service Provider', description: 'Get job alerts for your trade, submit quotes, and message clients directly.' },
    { id: 'Legal Practitioner', label: 'Legal Practitioner', description: 'Review statutory notices, verify tenancy compliance, and apply official NBA stamp and seal.' },
];

const TRADE_CATEGORIES = [
    'Plumbing & Water Systems',
    'Electrical & Power',
    'Carpentry & Woodwork',
    'Painting & Decoration',
    'Cleaning & Housekeeping',
    'Moving & Haulage',
    'HVAC & AC Repair',
    'Roofing & Ceiling',
    'Masonry & Bricklaying',
    'Appliance Repair',
    'Pest Control',
    'Generator Maintenance',
    'Tiling & Flooring',
    'Aluminium & Glass Work',
];

export {
    ACCOUNT_TYPES,
    TRADE_CATEGORIES
};
