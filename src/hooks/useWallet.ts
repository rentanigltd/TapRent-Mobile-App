import { selectAccountType, selectUser } from '@/features/auth/authSelectors';
import { useToast } from '@omnitoast/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

export interface WalletTransaction {
  id: string;
  type: 'credit' | 'debit';
  title: string;
  category: 'inspection_payout' | 'withdrawal' | 'referral_bonus' | 'subscription';
  amount: number;
  feeDeducted?: number;
  netAmount: number;
  status: 'completed' | 'processing' | 'failed';
  date: string;
  reference: string;
}

const STORAGE_KEY = '@renta_wallet_data_v1';

export function useWallet() {
  const router = useRouter();
  const { toast } = useToast();
  const user = useSelector(selectUser);
  const accountType = useSelector(selectAccountType);

  const [availableCash, setAvailableCash] = useState<number | null>(null);
  const [inspectionEarnings, setInspectionEarnings] = useState<number | null>(null);
  const [rewardPoints, setRewardPoints] = useState<number | null>(null);
  const [transactions, setTransactions] = useState<WalletTransaction[] | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Withdrawal state
  const [isWithdrawModalVisible, setIsWithdrawModalVisible] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountHolderName, setAccountHolderName] = useState('');
  const [isSensitiveAuthVisible, setIsSensitiveAuthVisible] = useState(false);
  const [isSubmittingWithdraw, setIsSubmittingWithdraw] = useState(false);

  // Escrow Deposit state
  const [isEscrowModalVisible, setIsEscrowModalVisible] = useState(false);
  const [escrowDepositParams, setEscrowDepositParams] = useState<{
    booking_id?: string;
    amount?: number;
    title?: string;
  } | null>(null);

  useEffect(() => {
    loadSavedWallet();
  }, []);

  const handleProcessEscrowDeposit = async (_amount: number, _bookingTitle?: string) => {
    setIsEscrowModalVisible(false);
    toast.info(
      'Wallet escrow deposits are currently unavailable pending backend ledger rollout. Please use direct booking card payment.'
    );
    router.push('/(app)/profile/calendar');
  };

  const loadSavedWallet = async () => {
    try {
      // Purge legacy mock financial data from AsyncStorage
      await AsyncStorage.removeItem(STORAGE_KEY);
      setAvailableCash(null);
      setInspectionEarnings(null);
      setRewardPoints(null);
      setTransactions(null);
    } catch (e) {
      console.warn('Failed to reset wallet data:', e);
    }
  };

  const saveWalletState = async () => {
    // No-op: client does not persist unverified local balances
  };

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await new Promise((resolve) => setTimeout(resolve, 800));
    await loadSavedWallet();
    setIsRefreshing(false);
  }, []);

  const handleOpenWithdraw = () => {
    setIsWithdrawModalVisible(true);
  };

  const handleInitiateWithdrawal = () => {
    toast.info('Direct wallet withdrawals are currently unavailable pending backend disbursement integration.');
  };

  const handleSensitiveAuthSuccess = async () => {
    setIsSensitiveAuthVisible(false);
    toast.info('Direct wallet withdrawals are currently unavailable pending backend disbursement integration.');
  };

  return {
    router,
    user,
    accountType,
    availableCash,
    inspectionEarnings,
    rewardPoints,
    transactions,
    isRefreshing,
    handleRefresh,
    isWithdrawModalVisible,
    setIsWithdrawModalVisible,
    withdrawAmount,
    setWithdrawAmount,
    bankName,
    setBankName,
    accountNumber,
    setAccountNumber,
    accountHolderName,
    setAccountHolderName,
    isSensitiveAuthVisible,
    setIsSensitiveAuthVisible,
    isSubmittingWithdraw,
    handleOpenWithdraw,
    handleInitiateWithdrawal,
    handleSensitiveAuthSuccess,
    isEscrowModalVisible,
    setIsEscrowModalVisible,
    handleProcessEscrowDeposit,
  };
}
