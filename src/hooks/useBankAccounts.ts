import {
  useAddBankAccountMutation,
  useDeleteBankAccountMutation,
  useGetBanksQuery,
  useGetUserBankAccountsQuery,
  useSetDefaultBankAccountMutation,
} from '@/services/bankApi';
import { AddBankAccountPayload, SupportedBank, UserBankAccount } from '@/types/bank';
import { useToast } from '@omnitoast/native';
import { useMemo, useState } from 'react';
import { Alert } from 'react-native';

export function useBankAccounts() {
  const { toast } = useToast();

  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [actionTargetId, setActionTargetId] = useState<string | null>(null);

  // Queries
  const {
    data: banksData,
    isLoading: isLoadingBanks,
    isError: isBanksError,
    refetch: refetchBanks,
  } = useGetBanksQuery();

  const {
    data: userBanksData,
    isLoading: isLoadingUserBanks,
    isError: isUserBanksError,
    refetch: refetchUserBanks,
  } = useGetUserBankAccountsQuery();

  // Mutations
  const [addBankAccount, { isLoading: isAddingAccount }] = useAddBankAccountMutation();
  const [setDefaultBankAccount, { isLoading: isSettingDefault }] =
    useSetDefaultBankAccountMutation();
  const [deleteBankAccount, { isLoading: isDeletingAccount }] =
    useDeleteBankAccountMutation();

  const banks: SupportedBank[] = useMemo(() => banksData?.data || [], [banksData?.data]);
  const accounts: UserBankAccount[] = useMemo(
    () => userBanksData?.data || [],
    [userBanksData?.data]
  );
  const verifiedAccounts: UserBankAccount[] = useMemo(
    () => accounts.filter((b) => b.is_verified),
    [accounts]
  );
  const defaultAccount: UserBankAccount | undefined = useMemo(
    () => verifiedAccounts.find((b) => b.is_default) || verifiedAccounts[0],
    [verifiedAccounts]
  );

  const handleSetDefault = async (account: UserBankAccount) => {
    if (account.is_default || isSettingDefault || isDeletingAccount) return;

    setActionTargetId(account.id);
    try {
      await setDefaultBankAccount(account.id).unwrap();
      toast.success(`${account.bank_name} set as default settlement account`);
    } catch (err: any) {
      const msg =
        err?.data?.error ||
        err?.data?.message ||
        'Failed to set default bank account';
      toast.error(msg);
    } finally {
      setActionTargetId(null);
    }
  };

  const handleDelete = (account: UserBankAccount) => {
    if (isSettingDefault || isDeletingAccount) return;

    Alert.alert(
      'Remove Bank Account',
      `Are you sure you want to remove your ${account.bank_name} account (${account.masked_account_number})?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            setActionTargetId(account.id);
            try {
              await deleteBankAccount(account.id).unwrap();
              toast.success('Bank account removed successfully');
            } catch (err: any) {
              const msg =
                err?.data?.error ||
                err?.data?.message ||
                'Failed to remove bank account';
              toast.error(msg);
            } finally {
              setActionTargetId(null);
            }
          },
        },
      ]
    );
  };

  const handleAddAccount = async (
    payload: AddBankAccountPayload
  ): Promise<UserBankAccount | undefined> => {
    const res = await addBankAccount(payload).unwrap();
    toast.success('Bank account added and verified successfully!');
    setIsAddModalVisible(false);
    return res.data;
  };

  const handleRefresh = async () => {
    await Promise.all([refetchBanks(), refetchUserBanks()]);
  };

  return {
    banks,
    accounts,
    verifiedAccounts,
    defaultAccount,
    isLoadingBanks,
    isBanksError,
    isLoadingUserBanks,
    isUserBanksError,
    isAddingAccount,
    isSettingDefault,
    isDeletingAccount,
    actionTargetId,
    isAddModalVisible,
    setIsAddModalVisible,
    handleSetDefault,
    handleDelete,
    handleAddAccount,
    handleRefresh,
  };
}
