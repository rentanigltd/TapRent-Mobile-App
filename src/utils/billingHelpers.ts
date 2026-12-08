import { UserEntitlement } from '@/types/billing';
import { UserWalletData } from '@/types/wallet';

export interface PrimeBoostCreditSummary {
  hasPrimeEntitlement: boolean;
  primeCreditsRemaining: number | null;
  isCreditsExhausted: boolean;
}

/**
 * Resolves authoritative Prime boost credits strictly from `prime_access.units_balance`
 * in `GET /billing/entitlements` (never from `listing_boost.units_balance`, which is
 * reserved for standalone boost packs).
 */
export function resolvePrimeBoostCredits(
  entitlements: readonly UserEntitlement[] | undefined | null
): PrimeBoostCreditSummary {
  if (!Array.isArray(entitlements) || entitlements.length === 0) {
    return {
      hasPrimeEntitlement: false,
      primeCreditsRemaining: null,
      isCreditsExhausted: false,
    };
  }

  const primeEnt = entitlements.find((e) => e?.service_code === 'prime_access');
  if (!primeEnt) {
    return {
      hasPrimeEntitlement: false,
      primeCreditsRemaining: null,
      isCreditsExhausted: false,
    };
  }

  const rawUnits =
    typeof primeEnt.units_balance === 'number' && !Number.isNaN(primeEnt.units_balance)
      ? Math.max(0, primeEnt.units_balance)
      : null;

  return {
    hasPrimeEntitlement: true,
    primeCreditsRemaining: rawUnits,
    isCreditsExhausted: rawUnits !== null && rawUnits <= 0,
  };
}

/**
 * Detects whether a backend error message from POST /properties/:id/boost/prime
 * indicates that the user has exhausted their Prime boost credits.
 */
export function isPrimeCreditExhaustedError(message: string | undefined | null): boolean {
  if (!message || typeof message !== 'string') return false;
  const lower = message.toLowerCase();
  return (
    lower.includes('no boost credit') ||
    lower.includes('insufficient boost credit') ||
    lower.includes('0 credit') ||
    lower.includes('exhausted') ||
    lower.includes('no remaining') ||
    lower.includes('already used') ||
    (lower.includes('credit') && (lower.includes('limit') || lower.includes('none') || lower.includes('used')))
  );
}

export interface WalletAvailabilitySummary {
  availableBalance: number;
  currency: string;
  isFrozen: boolean;
}

/**
 * Extracts authoritative NGN available balance and freeze status from GET /user/wallet.
 */
export function extractAvailableWalletBalance(
  walletResponse: { data?: UserWalletData | any } | undefined | null
): WalletAvailabilitySummary {
  const wallet = walletResponse?.data?.wallet;
  const rawBalance = wallet?.available_balance;
  const parsedBalance =
    typeof rawBalance === 'number'
      ? rawBalance
      : typeof rawBalance === 'string' && rawBalance.trim() !== ''
        ? Number(rawBalance)
        : NaN;
  const availableBalance =
    Number.isFinite(parsedBalance) && parsedBalance > 0
      ? parsedBalance
      : 0;

  return {
    availableBalance,
    currency: typeof wallet?.currency === 'string' && wallet.currency ? wallet.currency : 'NGN',
    isFrozen: Boolean(wallet?.is_frozen),
  };
}

export interface InspectionFeeRules {
  platformPercentage: number | null;
  minFeeNgn: number | null;
  hasAuthoritativeRate: boolean;
}

export interface InspectionPayoutBreakdown {
  grossFee: number;
  platformFee: number | null;
  netPayout: number | null;
  platformPercentage: number | null;
  minFeeNgn: number | null;
  hasAuthoritativeRate: boolean;
}

/**
 * Reads authoritative `inspection_fee` freemium_rules from GET /billing/entitlements.
 * Never hardcodes platform_percentage or min_fee_ngn.
 */
export function extractInspectionFeeRules(
  entitlements: readonly UserEntitlement[] | undefined | null
): InspectionFeeRules {
  if (!Array.isArray(entitlements)) {
    return {
      platformPercentage: null,
      minFeeNgn: null,
      hasAuthoritativeRate: false,
    };
  }

  const inspectionEnt = entitlements.find((e) => e?.service_code === 'inspection_fee');
  const rules = inspectionEnt?.freemium_rules;
  const pct =
    typeof rules?.platform_percentage === 'number' &&
    Number.isFinite(rules.platform_percentage) &&
    rules.platform_percentage >= 0
      ? rules.platform_percentage
      : null;
  const minFee =
    typeof rules?.min_fee_ngn === 'number' &&
    Number.isFinite(rules.min_fee_ngn) &&
    rules.min_fee_ngn >= 0
      ? rules.min_fee_ngn
      : null;

  return {
    platformPercentage: pct,
    minFeeNgn: minFee,
    hasAuthoritativeRate: pct !== null && minFee !== null,
  };
}

/**
 * Authoritative host payout formula approved by backend:
 * - Free inspections (gross_fee <= 0): platform_fee = 0, net_payout = 0
 * - Paid inspections (gross_fee > 0):
 *     platform_fee = Math.min(gross_fee, Math.max(gross_fee * (platform_percentage / 100), min_fee_ngn))
 *     net_payout = gross_fee - platform_fee
 */
export function calculateInspectionPayoutBreakdown(
  grossFeeInput: number,
  rules: InspectionFeeRules
): InspectionPayoutBreakdown {
  const grossFee =
    typeof grossFeeInput === 'number' && Number.isFinite(grossFeeInput) && grossFeeInput > 0
      ? grossFeeInput
      : 0;

  if (grossFee <= 0) {
    return {
      grossFee: 0,
      platformFee: 0,
      netPayout: 0,
      platformPercentage: rules.platformPercentage,
      minFeeNgn: rules.minFeeNgn,
      hasAuthoritativeRate: rules.hasAuthoritativeRate,
    };
  }

  if (!rules.hasAuthoritativeRate || rules.platformPercentage === null || rules.minFeeNgn === null) {
    return {
      grossFee,
      platformFee: null,
      netPayout: null,
      platformPercentage: rules.platformPercentage,
      minFeeNgn: rules.minFeeNgn,
      hasAuthoritativeRate: false,
    };
  }

  const calculatedFee = Math.min(
    grossFee,
    Math.max(grossFee * (rules.platformPercentage / 100), rules.minFeeNgn)
  );
  const roundedPlatformFee = Math.round(calculatedFee * 100) / 100;
  const netPayout = Math.max(0, Math.round((grossFee - roundedPlatformFee) * 100) / 100);

  return {
    grossFee,
    platformFee: roundedPlatformFee,
    netPayout,
    platformPercentage: rules.platformPercentage,
    minFeeNgn: rules.minFeeNgn,
    hasAuthoritativeRate: true,
  };
}

