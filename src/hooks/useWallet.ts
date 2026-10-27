import { selectAccountType, selectUser } from '@/features/auth/authSelectors';
import { useGetUserBankAccountsQuery } from '@/services/bankApi';
import {
  useGetLedgerQuery,
  useGetLedgerSummaryQuery,
  useGetWalletQuery,
  usePreviewWithdrawalMutation,
  useTopupWalletMutation,
  useVerifyTopupMutation,
  useWithdrawMutation,
} from '@/services/walletApi';
import { UserBankAccount } from '@/types/bank';
import {
  EarningsByCategory,
  LedgerSummary,
  LedgerTransaction,
  WalletData,
  WithdrawalPayload,
  WithdrawalPreviewResponse,
} from '@/types/wallet';
import { useToast } from '@omnitoast/native';
import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { useSelector } from 'react-redux';

interface CachedBackendFeeConfig {
  fee_percentage: number;
  fee_cap: number;
  currency: string;
}

let cachedWalletFeeConfig: CachedBackendFeeConfig | null = null;

export function useWallet() {
  const router = useRouter();
  const { toast } = useToast();
  const user = useSelector(selectUser);
  const accountType = useSelector(selectAccountType);

  const [ledgerPage, setLedgerPage] = useState<number>(1);

  // Queries
  const {
    data: walletResponse,
    isLoading: isWalletLoading,
    isFetching: isWalletFetching,
    isError: isWalletError,
    refetch: refetchWallet,
  } = useGetWalletQuery();

  const {
    data: ledgerResponse,
    isLoading: isLedgerLoading,
    isFetching: isLedgerFetching,
    isError: isLedgerError,
    refetch: refetchLedger,
  } = useGetLedgerQuery({ page: ledgerPage, limit: 20 });

  const {
    data: summaryResponse,
    isFetching: isSummaryFetching,
    refetch: refetchSummary,
  } = useGetLedgerSummaryQuery();

  const {
    data: bankAccountsResponse,
    isFetching: isBanksFetching,
    refetch: refetchBanks,
  } = useGetUserBankAccountsQuery();

  // Mutations
  const [topupWallet, { isLoading: isTopupLoading }] = useTopupWalletMutation();
  const [verifyTopup] = useVerifyTopupMutation();
  const [previewWithdrawal, { isLoading: isPreviewFeeLoading }] =
    usePreviewWithdrawalMutation();
  const [withdraw, { isLoading: isWithdrawing }] = useWithdrawMutation();

  // Modals state
  const [isTopUpModalVisible, setIsTopUpModalVisible] = useState(false);
  const [isPaystackModalVisible, setIsPaystackModalVisible] = useState(false);
  const [paystackCheckoutUrl, setPaystackCheckoutUrl] = useState<string | null>(null);
  const [paystackReference, setPaystackReference] = useState<string | null>(null);
  const [paystackAmountFormatted, setPaystackAmountFormatted] = useState<string>('');

  const [isWithdrawModalVisible, setIsWithdrawModalVisible] = useState(false);
  const [isAddBankModalVisible, setIsAddBankModalVisible] = useState(false);

  const [selectedTransaction, setSelectedTransaction] =
    useState<LedgerTransaction | null>(null);
  const [isTxDetailVisible, setIsTxDetailVisible] = useState(false);

  // Escrow Deposit state
  const [isEscrowModalVisible, setIsEscrowModalVisible] = useState(false);

  // Derived state
  const wallet: WalletData | null = walletResponse?.data?.wallet || null;
  const earningsByCategory: EarningsByCategory | null =
    walletResponse?.data?.earnings_by_category || null;

  const availableCash: number | null = wallet ? wallet.available_balance : null;
  const pendingBalance: number = wallet?.pending_balance ?? 0;
  const escrowBalance: number = wallet?.escrow_balance ?? 0;
  const totalEarned: number = wallet?.total_earned ?? 0;
  const totalWithdrawn: number = wallet?.total_withdrawn ?? 0;
  const totalToppedUp: number = wallet?.total_topped_up ?? 0;
  const isFrozen: boolean = Boolean(wallet?.is_frozen);

  const inspectionEarnings: number | null =
    earningsByCategory ? earningsByCategory.inspection_payout : null;
  const rewardPoints: number | null = null;

  const transactions: LedgerTransaction[] | null =
    ledgerResponse?.data?.transactions ?? null;
  const ledgerSummary: LedgerSummary | null = summaryResponse?.data ?? null;
  const bankAccounts: UserBankAccount[] = bankAccountsResponse?.data ?? [];

  const isRefreshing =
    isWalletFetching || isLedgerFetching || isSummaryFetching || isBanksFetching;

  // Refresh handler
  const handleRefresh = useCallback(async () => {
    await Promise.all([
      refetchWallet(),
      refetchLedger(),
      refetchSummary(),
      refetchBanks(),
    ]);
  }, [refetchWallet, refetchLedger, refetchSummary, refetchBanks]);

  // Top-Up Actions
  const handleOpenTopUp = () => {
    if (isFrozen) {
      toast.error('Your wallet is frozen. Please contact support.');
      return;
    }
    setIsTopUpModalVisible(true);
  };

  const handleProceedToCheckout = async (amount: number) => {
    if (isFrozen) {
      toast.error('Your wallet is frozen. Please contact support.');
      return;
    }

    const res = await topupWallet({ amount }).unwrap();
    console.log("top up res", res);

    if (res?.data?.authorization_url && res?.data?.reference) {
      setPaystackCheckoutUrl(res.data.authorization_url);
      setPaystackReference(res.data.reference);
      setPaystackAmountFormatted(`₦${amount.toLocaleString()}`);
      setIsTopUpModalVisible(false);
      setIsPaystackModalVisible(true);
    } else {
      throw new Error('Could not retrieve payment checkout URL.');
    }
  };

  const handleVerifyTopup = async (refOverride?: string): Promise<boolean> => {
    const ref = refOverride || paystackReference;
    if (!ref) return false;

    try {
      const res = await verifyTopup({ reference: ref }).unwrap();
      console.log("verifiy top up res", res);

      if (res?.data?.id || res?.success) {
        toast.success('Wallet funded successfully!');
        await handleRefresh();
        return true;
      }
      return false;
    } catch (err: any) {
      console.warn('Top-up verification failed:', err);
      return false;
    }
  };

  const handleClosePaystack = () => {
    setIsPaystackModalVisible(false);
    setPaystackCheckoutUrl(null);
    setPaystackReference(null);
  };

  // Withdrawal Actions
  const handleOpenWithdraw = () => {
    if (isFrozen) {
      toast.error('Your wallet is currently frozen. Withdrawals are disabled.');
      return;
    }
    setIsWithdrawModalVisible(true);
  };

  const handlePreviewFee = useCallback(
    async (amount: number): Promise<WithdrawalPreviewResponse | null> => {
      // If fee configuration is already received once from backend, return calculation without re-requesting
      if (cachedWalletFeeConfig) {
        const fee_amount = Math.min(
          Math.round((amount * cachedWalletFeeConfig.fee_percentage) / 100),
          cachedWalletFeeConfig.fee_cap
        );
        const net_payout = Math.max(0, amount - fee_amount);
        const cachedResult: WithdrawalPreviewResponse = {
          requested_amount: amount,
          fee_percentage: cachedWalletFeeConfig.fee_percentage,
          fee_cap: cachedWalletFeeConfig.fee_cap,
          fee_amount,
          net_payout,
          currency: cachedWalletFeeConfig.currency,
        };
        console.log(
          `[useWallet] Fee rule already received once from backend (${cachedWalletFeeConfig.fee_percentage}% capped at ₦${cachedWalletFeeConfig.fee_cap}). Returning preview for ₦${amount} locally without backend request:`,
          cachedResult
        );
        return cachedResult;
      }

      console.log(`[useWallet] Requesting withdrawal fee preview from backend for ₦${amount}...`);
      try {
        const res = await previewWithdrawal({ amount }).unwrap();
        console.log('[useWallet] Backend withdrawal preview response received:', res);

        if (res?.data) {
          cachedWalletFeeConfig = {
            fee_percentage: res.data.fee_percentage,
            fee_cap: res.data.fee_cap,
            currency: res.data.currency || 'NGN',
          };
          console.log(
            `[useWallet] Cached backend fee rules for future requests: ${cachedWalletFeeConfig.fee_percentage}% capped at ₦${cachedWalletFeeConfig.fee_cap}`
          );
        }

        return res.data ?? null;
      } catch (err) {
        console.warn('[useWallet] Failed to fetch withdrawal preview from backend:', err);
        return null;
      }
    },
    [previewWithdrawal]
  );

  const handleExecuteWithdrawal = async (payload: WithdrawalPayload) => {
    if (isFrozen) {
      throw new Error('Wallet is frozen. Withdrawal not permitted.');
    }

    await withdraw(payload).unwrap();
    toast.success('Withdrawal request submitted successfully!');
    await handleRefresh();
  };

  // Transaction Detail Actions
  const handleOpenTxDetail = (tx: LedgerTransaction) => {
    setSelectedTransaction(tx);
    setIsTxDetailVisible(true);
    router.push({
      pathname: '/(app)/wallet/transaction-detail',
      params: {
        id: tx.id,
        transaction_reference: tx.transaction_reference,
        entry_type: tx.entry_type,
        transaction_category: tx.transaction_category,
        amount: String(tx.amount),
        fee_amount: String(tx.fee_amount),
        net_amount: String(tx.net_amount),
        currency: tx.currency,
        payment_method: tx.payment_method || '',
        status: tx.status,
        narration: tx.narration || '',
        created_at: tx.created_at,
      },
    } as any);
  };

  const handleCloseTxDetail = () => {
    setSelectedTransaction(null);
    setIsTxDetailVisible(false);
  };

  const handleProcessEscrowDeposit = async (
    _amount: number,
    _bookingTitle?: string
  ) => {
    setIsEscrowModalVisible(false);
    toast.info(
      'Escrow payments are currently unavailable. Inspection bookings do not require an upfront wallet deposit.'
    );
    router.push('/(app)/profile/calendar');
  };

  return {
    router,
    user,
    accountType,
    wallet,
    availableCash,
    pendingBalance,
    escrowBalance,
    totalEarned,
    totalWithdrawn,
    totalToppedUp,
    isFrozen,
    inspectionEarnings,
    rewardPoints,
    transactions,
    ledgerSummary,
    bankAccounts,
    isWalletLoading,
    isWalletError,
    isLedgerLoading,
    isLedgerError,
    ledgerPage,
    setLedgerPage,
    totalLedgerPages: ledgerResponse?.data?.total_pages ?? 1,
    totalLedgerCount: ledgerResponse?.data?.total ?? 0,
    isRefreshing,
    handleRefresh,
    // Top-up
    isTopUpModalVisible,
    setIsTopUpModalVisible,
    handleOpenTopUp,
    handleProceedToCheckout,
    isTopupLoading,
    // Paystack
    isPaystackModalVisible,
    paystackCheckoutUrl,
    paystackReference,
    paystackAmountFormatted,
    handleVerifyTopup,
    handleClosePaystack,
    // Withdrawal
    isWithdrawModalVisible,
    setIsWithdrawModalVisible,
    handleOpenWithdraw,
    handlePreviewFee,
    handleExecuteWithdrawal,
    isPreviewFeeLoading,
    isWithdrawing,
    // Bank accounts
    isAddBankModalVisible,
    setIsAddBankModalVisible,
    // Transaction detail
    selectedTransaction,
    isTxDetailVisible,
    handleOpenTxDetail,
    handleCloseTxDetail,
    // Escrow
    isEscrowModalVisible,
    setIsEscrowModalVisible,
    handleProcessEscrowDeposit,
  };
}
