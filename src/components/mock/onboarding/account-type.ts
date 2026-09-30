import { AccountRole } from "@/types/user";

const ACCOUNT_TYPES: { id: AccountRole; label: string; description: string }[] = [
    { id: 'Tenant', label: 'Tenant', description: 'Search listings, schedule inspections, and submit service requests.' },
    { id: 'Landlord', label: 'Landlord', description: 'List properties directly, manage your calendar, and delegate to agents.' },
    { id: 'Agent', label: 'Agent', description: 'List properties, track analytics, manage agreements, and invite tenants.' },
    { id: 'Service Provider', label: 'Service Provider', description: 'Get local job alerts, message clients directly, and grow your trade.' },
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
