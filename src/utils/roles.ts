/**
 * Canonical backend role identifiers documented across the TapRent Postman collections.
 */
export type BackendRole =
  | 'tenant'
  | 'landlord'
  | 'agent'
  | 'service_provider'
  | 'legal_practitioner';

/**
 * Backend role identifiers documented as accepted `target_role` values on `POST /user/switch-role`.
 * Note: `legal_practitioner` is intentionally excluded because `POST /user/switch-role`
 * only documents `tenant`, `agent`, `landlord`, and `service_provider`.
 */
export type SwitchableBackendRole =
  | 'tenant'
  | 'landlord'
  | 'agent'
  | 'service_provider';

/**
 * Human-readable display labels used across the mobile application UI.
 */
export type AccountRole =
  | 'Tenant'
  | 'Landlord'
  | 'Agent'
  | 'Service Provider'
  | 'Legal Practitioner';

export const BACKEND_ROLES: readonly BackendRole[] = [
  'tenant',
  'landlord',
  'agent',
  'service_provider',
  'legal_practitioner',
];

export const SWITCHABLE_BACKEND_ROLES: readonly SwitchableBackendRole[] = [
  'tenant',
  'landlord',
  'agent',
  'service_provider',
];

export const ACCOUNT_ROLES: readonly AccountRole[] = [
  'Tenant',
  'Landlord',
  'Agent',
  'Service Provider',
];

export const SUPPORTED_ACCOUNT_ROLES: readonly AccountRole[] = ACCOUNT_ROLES;

export type SupportedMobileRole = SwitchableBackendRole;
export const SUPPORTED_MOBILE_ROLES: readonly SupportedMobileRole[] = SWITCHABLE_BACKEND_ROLES;

const BACKEND_TO_ACCOUNT_ROLE: Readonly<Record<BackendRole, AccountRole>> = {
  tenant: 'Tenant',
  landlord: 'Landlord',
  agent: 'Agent',
  service_provider: 'Service Provider',
  legal_practitioner: 'Legal Practitioner',
};

const SWITCHABLE_BACKEND_ROLES_SET: ReadonlySet<SwitchableBackendRole> = new Set<SwitchableBackendRole>(
  SWITCHABLE_BACKEND_ROLES
);

/**
 * Normalizes any raw backend role or UI role label into a canonical `BackendRole`.
 * Returns `null` if the input is empty or is not one of the 5 documented roles.
 * Never coerces unknown strings or substrings (e.g. "admin", "lawyer", "service_admin")
 * into a privileged role.
 */
export function normalizeBackendRole(rawRole?: string | null): BackendRole | null {
  if (typeof rawRole !== 'string') {
    return null;
  }

  const canonical = rawRole
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');

  switch (canonical) {
    case 'tenant':
      return 'tenant';
    case 'landlord':
      return 'landlord';
    case 'agent':
      return 'agent';
    case 'service_provider':
      return 'service_provider';
    case 'legal_practitioner':
      return 'legal_practitioner';
    default:
      return null;
  }
}

/**
 * Maps a backend role or display label to its canonical human-readable `AccountRole` label.
 * Returns `null` if the input is not a recognized role.
 */
export function backendRoleToAccountRole(rawRole?: string | null): AccountRole | null {
  const normalized = normalizeBackendRole(rawRole);
  if (!normalized) {
    return null;
  }
  return BACKEND_TO_ACCOUNT_ROLE[normalized];
}

/**
 * Maps a UI `AccountRole` (or backend role string) to the exact documented wire `BackendRole`.
 * Returns `null` if the input is not a recognized role.
 */
export function accountRoleToBackendRole(rawRole?: AccountRole | string | null): BackendRole | null {
  return normalizeBackendRole(rawRole);
}

/**
 * Resolves the canonical backend role and display label from a user/session object.
 * Evaluates `active_role`, `activeRole`, `role`, and `accountType` in order.
 * Unknown non-empty role strings are preserved as `rawRole` for diagnostic display without
 * granting any role-specific privileges.
 */
export function resolveUserRoleInfo(
  user?: {
    role?: string | null;
    active_role?: string | null;
    activeRole?: string | null;
    accountType?: string | null;
  } | null
): {
  backendRole: BackendRole | null;
  accountType: AccountRole | string;
  isKnownRole: boolean;
  isSupportedMobileRole: boolean;
  isTenant: boolean;
  isLandlord: boolean;
  isAgent: boolean;
  isServiceProvider: boolean;
  isLegalPractitioner: boolean;
} {
  const candidates = [
    user?.active_role,
    user?.activeRole,
    user?.role,
    user?.accountType,
  ];

  for (const candidate of candidates) {
    const normalized = normalizeBackendRole(candidate);
    if (normalized) {
      const displayRole = BACKEND_TO_ACCOUNT_ROLE[normalized];
      return {
        backendRole: normalized,
        accountType: displayRole,
        isKnownRole: true,
        isSupportedMobileRole: normalized !== 'legal_practitioner',
        isTenant: normalized === 'tenant',
        isLandlord: normalized === 'landlord',
        isAgent: normalized === 'agent',
        isServiceProvider: normalized === 'service_provider',
        isLegalPractitioner: normalized === 'legal_practitioner',
      };
    }
  }

  const firstNonEmpty = candidates.find(
    (c): c is string => typeof c === 'string' && c.trim().length > 0
  );

  return {
    backendRole: null,
    accountType: firstNonEmpty ? firstNonEmpty.trim() : 'Tenant',
    isKnownRole: false,
    isSupportedMobileRole: false,
    isTenant: false,
    isLandlord: false,
    isAgent: false,
    isServiceProvider: false,
    isLegalPractitioner: false,
  };
}

/**
 * Returns true only when the role is `legal_practitioner` / `Legal Practitioner`.
 */
export function isLegalPractitionerRole(rawRole?: string | null): boolean {
  return normalizeBackendRole(rawRole) === 'legal_practitioner';
}

/**
 * Returns true only when the role is `landlord` or `agent`.
 */
export function isLandlordOrAgentRole(rawRole?: string | null): boolean {
  const normalized = normalizeBackendRole(rawRole);
  return normalized === 'landlord' || normalized === 'agent';
}

/**
 * Returns true only when the role is `service_provider`.
 */
export function isServiceProviderRole(rawRole?: string | null): boolean {
  return normalizeBackendRole(rawRole) === 'service_provider';
}

/**
 * Returns true only when the role is `tenant`.
 */
export function isTenantRole(rawRole?: string | null): boolean {
  return normalizeBackendRole(rawRole) === 'tenant';
}

/**
 * Returns true only when the role is one of the supported mobile application roles:
 * tenant, landlord, agent, or service_provider.
 * Returns false for legal_practitioner and unknown roles.
 */
export function isSupportedMobileRole(rawRole?: string | null): boolean {
  const normalized = normalizeBackendRole(rawRole);
  return (
    normalized === 'tenant' ||
    normalized === 'landlord' ||
    normalized === 'agent' ||
    normalized === 'service_provider'
  );
}

/**
 * Returns true only if the role is documented as supported by `POST /user/switch-role`.
 * Explicitly excludes `legal_practitioner` and unknown roles.
 */
export function isSwitchableBackendRole(
  rawRole?: string | null
): rawRole is SwitchableBackendRole {
  const normalized = normalizeBackendRole(rawRole);
  if (!normalized) {
    return false;
  }
  return SWITCHABLE_BACKEND_ROLES_SET.has(normalized as SwitchableBackendRole);
}

