import { AccountRole } from "@/types/user";

const ACCOUNT_TYPES: { id: AccountRole; label: string; description: string }[] = [
    { id: 'Tenant', label: 'Tenant', description: 'Search listings, book inspections in escrow, and submit service requests.' },
    { id: 'Landlord', label: 'Landlord', description: 'Direct listings (no agency fees), self-managed calendar, and delegate to Agents.' },
    { id: 'Agent', label: 'Agent', description: 'List with agency fees, track analytics, monthly availability re-validation, legal docs.' },
    { id: 'Service Provider', label: 'Service Provider', description: 'Trade-isolated job alerts, direct client messaging, 30-day free trial.' },
];

const TRADE_CATEGORIES = [
    'Plumbing & Water Systems',
    'Electrical & Power',
    'Cleaning & Housekeeping',
    'Moving & Haulage',
    'Carpentry & Woodwork',
    'Painting & Decoration',
];


export {
    ACCOUNT_TYPES,
    TRADE_CATEGORIES
};
