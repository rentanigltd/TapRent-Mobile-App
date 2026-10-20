import {
  useAddBankAccountMutation,
  useDeleteBankAccountMutation,
  useGetBanksQuery,
  useGetUserBankAccountsQuery,
  useSetDefaultBankAccountMutation,
} from '@/services/bankApi';
import { AddBankAccountPayload, SupportedBank, UserBankAccount } from '@/types/bank';
import { useToast } from '@omnitoast/native';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';

function getBankErrorMessage(error: unknown, fallback: string): string {
  if (typeof error !== 'object' || error === null) return fallback;

  if ('data' in error && typeof error.data === 'object' && error.data !== null) {
    const data = error.data;
    // Postman bank failures return { success: false, error: string }.
    if ('error' in data && typeof data.error === 'string' && data.error.trim()) {
      return data.error;
    }
    if ('message' in data && typeof data.message === 'string' && data.message.trim()) {
      return data.message;
    }
  }

  if ('message' in error && typeof error.message === 'string' && error.message.trim()) {
    return error.message;
  }

  return fallback;
}

export function useBankAccounts() {
  const { toast, modal: toastModal } = useToast();
  const router = useRouter();

  const showBankError = useCallback((message: string) => {
    // The API identifies this error by message; it does not return an error code.
    const requiresVerification = /^account verification required(?:\s*:|$)/i.test(message.trim());

    toastModal.error({
      title: 'Error',
      message,
      onConfirm: requiresVerification
        ? () => {
          // OmniToast dismisses the modal after this callback completes.
          router.push('/(app)/profile');
        }
        : undefined,
    });
  }, [router, toastModal]);

  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [actionTargetId, setActionTargetId] = useState<string | null>(null);

  // Queries
  const {
    data: banksData,
    isLoading: isLoadingBanks,
    isError: isBanksError,
    error: banksError,
    refetch: refetchBanks,
  } = useGetBanksQuery();

  const {
    data: userBanksData,
    isLoading: isLoadingUserBanks,
    isError: isUserBanksError,
    error: userBanksError,
    refetch: refetchUserBanks,
  } = useGetUserBankAccountsQuery();

  const banksErrorMessage = isBanksError
    ? getBankErrorMessage(banksError, 'Failed to load supported banks. Please try again.')
    : null;
  const userBanksErrorMessage = isUserBanksError
    ? getBankErrorMessage(userBanksError, 'Failed to load bank accounts. Please try again.')
    : null;

  useEffect(() => {
    if (banksErrorMessage) showBankError(banksErrorMessage);
  }, [banksErrorMessage, showBankError]);

  useEffect(() => {
    if (userBanksErrorMessage) showBankError(userBanksErrorMessage);
  }, [userBanksErrorMessage, showBankError]);

  // Mutations
  const [addBankAccount, { isLoading: isAddingAccount }] = useAddBankAccountMutation();
  const [setDefaultBankAccount, { isLoading: isSettingDefault }] =
    useSetDefaultBankAccountMutation();
  const [deleteBankAccount, { isLoading: isDeletingAccount }] =
    useDeleteBankAccountMutation();

  const rawBanks = banksData?.data;
  const banks: SupportedBank[] = useMemo(
    () => (Array.isArray(rawBanks) ? rawBanks : []),
    [rawBanks]
  );
  const rawAccounts = userBanksData?.data;
  const accounts: UserBankAccount[] = useMemo(
    () => (Array.isArray(rawAccounts) ? rawAccounts : []),
    [rawAccounts]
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
      const res = await setDefaultBankAccount(account.id).unwrap();
      console.log('setDefaultBankAccount res', res);
      if (res.success) {
        toastModal.success({
          title: 'Success',
          message: res.message || `${account.bank_name} set as default settlement account`,
        });
      } else {
        showBankError(res.error || 'Failed to set default bank account');
      }
    } catch (err: unknown) {
      showBankError(getBankErrorMessage(err, 'Failed to set default bank account'));
      toastModal.error({
        title: 'Error',
        message: getBankErrorMessage(err, 'Failed to set default bank account'),
      })
    } finally {
      setActionTargetId(null);
    }
  };

  const handleDelete = (account: UserBankAccount) => {
    if (isSettingDefault || isDeletingAccount) return;

    toastModal.info({
      title: 'Remove Bank Account',
      message: `Are you sure you want to remove your ${account.bank_name} account (${account.masked_account_number})?`,
      confirmLabel: 'Remove',
      cancelLabel: 'Cancel',
      onConfirm: async () => {
        setActionTargetId(account.id);
        try {
          const res = await deleteBankAccount(account.id).unwrap();
          console.log('deleteBankAccount res', res);
          if (res.success) {
            toastModal.success({
              title: 'Success',
              message: res.message || 'Bank account removed successfully',
            });
          } else {
            showBankError(res.error || 'Failed to remove bank account');
          }
        } catch (err: unknown) {
          console.log('deleteBankAccount err', err);
          showBankError(getBankErrorMessage(err, 'Failed to remove bank account'));
        } finally {
          setActionTargetId(null);
        }
      },
    });
  };

  const handleAddAccount = async (
    payload: AddBankAccountPayload
  ): Promise<UserBankAccount | undefined> => {
    try {
      const res = await addBankAccount(payload).unwrap();
      if (res.success) {
        toastModal.success({
          title: 'Success',
          message: res.message || 'Bank account added and verified successfully!',
        });
      } else {
        showBankError(res.error || 'Failed to add bank account');
      }
      setIsAddModalVisible(false);
      return res.data;
    } catch (err: unknown) {
      showBankError(
        getBankErrorMessage(err, 'Failed to add bank account. Please check details and try again.')
      );
      // Keep the rejection so callers retain the form and can show inline errors.
      throw err;
    }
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
    banksErrorMessage,
    isLoadingUserBanks,
    isUserBanksError,
    userBanksErrorMessage,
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
