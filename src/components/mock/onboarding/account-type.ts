import { AccountRole } from "@/types/user";
import { SERVICE_PROVIDER_CATEGORIES } from "@/constants/serviceProviderTaxonomy";

const ACCOUNT_TYPES: { id: AccountRole; label: string; description: string }[] = [
    { id: 'Tenant', label: 'Tenant', description: 'Search listings, book escrow-protected inspections, and submit service requests.' },
    { id: 'Landlord', label: 'Landlord', description: 'List properties directly with no agency fees, manage your calendar, and delegate to agents.' },
    { id: 'Agent', label: 'Agent', description: 'List properties, charge agency fees, track analytics, and invite tenants.' },
    { id: 'Service Provider', label: 'Service Provider', description: 'Get job alerts for your trade, submit quotes, and message clients directly.' },
];

const TRADE_CATEGORY_OPTIONS = SERVICE_PROVIDER_CATEGORIES;

const TRADE_CATEGORIES = SERVICE_PROVIDER_CATEGORIES.map((category) => category.label);

export {
    ACCOUNT_TYPES,
    TRADE_CATEGORIES,
    TRADE_CATEGORY_OPTIONS,
};
