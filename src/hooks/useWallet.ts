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

const INITIAL_TRANSACTIONS: WalletTransaction[] = [
  {
    id: 'tx_01',
    type: 'credit',
    title: 'Inspection Payout — 3-Bed Duplex Lekki',
    category: 'inspection_payout',
    amount: 10000,
    feeDeducted: 500, // 5% Renta service fee per booking (document 5.4)
    netAmount: 9500,
    status: 'completed',
    date: 'Yesterday, 3:45 PM',
    reference: 'RENT-INSP-9921',
  },
  {
    id: 'tx_02',
    type: 'credit',
    title: 'Referral Reward Verification Bonus',
    category: 'referral_bonus',
    amount: 5000,
    feeDeducted: 0,
    netAmount: 5000,
    status: 'completed',
    date: 'Sep 28, 2026',
    reference: 'RENT-REF-4412',
  },
  {
    id: 'tx_03',
    type: 'debit',
    title: 'Bank Withdrawal to GTBank (***4812)',
    category: 'withdrawal',
    amount: 15000,
    feeDeducted: 150, // Processing fee per withdrawal (document 5.4)
    netAmount: 15150,
    status: 'completed',
    date: 'Sep 24, 2026',
    reference: 'RENT-WTH-8831',
  },
  {
    id: 'tx_04',
    type: 'credit',
    title: 'Inspection Payout — 2-Bed Flat Ikeja',
    category: 'inspection_payout',
    amount: 10000,
    feeDeducted: 500, // 5% Renta service fee
    netAmount: 9500,
    status: 'completed',
    date: 'Sep 20, 2026',
    reference: 'RENT-INSP-7714',
  },
];

export function useWallet() {
  const router = useRouter();
  const { toast } = useToast();
  const user = useSelector(selectUser);
  const accountType = useSelector(selectAccountType);

  const [availableCash, setAvailableCash] = useState<number>(34000);
  const [inspectionEarnings, setInspectionEarnings] = useState<number>(19000);
  const [rewardPoints, setRewardPoints] = useState<number>(2400);
  const [transactions, setTransactions] = useState<WalletTransaction[]>(INITIAL_TRANSACTIONS);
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

  const handleProcessEscrowDeposit = async (amount: number, bookingTitle?: string) => {
    const depositAmount = amount || 5000;
    const newCash = Math.max(0, availableCash - depositAmount);

    const newTx: WalletTransaction = {
      id: `tx_escrow_${Date.now()}`,
      type: 'debit',
      title: bookingTitle || 'Inspection Escrow Deposit',
      category: 'subscription',
      amount: depositAmount,
      feeDeducted: 0,
      netAmount: depositAmount,
      status: 'completed',
      date: 'Just now',
      reference: `RENT-ESCROW-${Math.floor(1000 + Math.random() * 9000)}`,
    };

    const updatedTxs = [newTx, ...transactions];
    setAvailableCash(newCash);
    setTransactions(updatedTxs);
    await saveWalletState(newCash, inspectionEarnings, rewardPoints, updatedTxs);

    setIsEscrowModalVisible(false);
    toast.success('Inspection Fee (₦5,000) deposited into Escrow successfully!');
    router.push('/(app)/profile/calendar');
  };

  const loadSavedWallet = async () => {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.availableCash !== undefined) setAvailableCash(parsed.availableCash);
        if (parsed.inspectionEarnings !== undefined) setInspectionEarnings(parsed.inspectionEarnings);
        if (parsed.rewardPoints !== undefined) setRewardPoints(parsed.rewardPoints);
        if (parsed.transactions) setTransactions(parsed.transactions);
      }
    } catch (e) {
      console.warn('Failed to load wallet data:', e);
    }
  };

  const saveWalletState = async (
    cash: number,
    earnings: number,
    points: number,
    txs: WalletTransaction[],
  ) => {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          availableCash: cash,
          inspectionEarnings: earnings,
          rewardPoints: points,
          transactions: txs,
        }),
      );
    } catch (e) {
      console.warn('Failed to save wallet data:', e);
    }
  };

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await new Promise((resolve) => setTimeout(resolve, 800));
    await loadSavedWallet();
    setIsRefreshing(false);
  }, []);

  const handleOpenWithdraw = () => {
    if (availableCash < 2000) {
      toast.error('Minimum withdrawal balance is ₦2,000');
      return;
    }
    setWithdrawAmount('');
    setBankName('');
    setAccountNumber('');
    setAccountHolderName(user?.name || '');
    setIsWithdrawModalVisible(true);
  };

  const handleInitiateWithdrawal = () => {
    const amt = parseFloat(withdrawAmount);
    if (!amt || amt < 2000) {
      toast.error('Please enter a valid amount (Minimum ₦2,000)');
      return;
    }
    if (amt > availableCash) {
      toast.error('Withdrawal amount exceeds available balance');
      return;
    }
    if (!bankName.trim() || !accountNumber.trim()) {
      toast.error('Please enter your complete bank details');
      return;
    }

    // Step 2: Sensitive action password authorization
    setIsWithdrawModalVisible(false);
    setIsSensitiveAuthVisible(true);
  };

  const handleSensitiveAuthSuccess = async () => {
    setIsSensitiveAuthVisible(false);
    setIsSubmittingWithdraw(true);

    const amt = parseFloat(withdrawAmount);
    const processingFee = 150; // Processing fee on withdrawal (remark 5.4)
    const newCash = Math.max(0, availableCash - amt);

    const newTx: WalletTransaction = {
      id: `tx_${Date.now()}`,
      type: 'debit',
      title: `Bank Withdrawal to ${bankName} (***${accountNumber.slice(-4)})`,
      category: 'withdrawal',
      amount: amt,
      feeDeducted: processingFee,
      netAmount: amt - processingFee,
      status: 'completed',
      date: 'Just now',
      reference: `RENT-WTH-${Math.floor(1000 + Math.random() * 9000)}`,
    };

    const updatedTxs = [newTx, ...transactions];
    setAvailableCash(newCash);
    setTransactions(updatedTxs);
    await saveWalletState(newCash, inspectionEarnings, rewardPoints, updatedTxs);

    setIsSubmittingWithdraw(false);
    toast.success(`Withdrawal of ₦${amt.toLocaleString()} initiated successfully!`);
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
