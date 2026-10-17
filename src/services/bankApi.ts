import { api } from '@/services/api';
import { ApiResponse } from '@/types/authApi';
import {
  AddBankAccountPayload,
  SupportedBank,
  UserBankAccount,
} from '@/types/bank';

export const bankApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getBanks: builder.query<ApiResponse<SupportedBank[]>, void>({
      query: () => '/banks',
      providesTags: ['Banks'],
    }),

    getUserBankAccounts: builder.query<ApiResponse<UserBankAccount[]>, void>({
      query: () => '/user/bank-accounts',
      providesTags: ['BankAccounts'],
    }),

    addBankAccount: builder.mutation<ApiResponse<UserBankAccount>, AddBankAccountPayload>({
      query: (body) => ({
        url: '/user/bank-accounts',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['BankAccounts'],
    }),

    setDefaultBankAccount: builder.mutation<ApiResponse<UserBankAccount>, string>({
      query: (id) => ({
        url: `/user/bank-accounts/${id}/default`,
        method: 'PATCH',
      }),
      invalidatesTags: ['BankAccounts'],
    }),

    deleteBankAccount: builder.mutation<ApiResponse<void>, string>({
      query: (id) => ({
        url: `/user/bank-accounts/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['BankAccounts'],
    }),
  }),
  overrideExisting: true,
});

export const {
  useGetBanksQuery,
  useGetUserBankAccountsQuery,
  useAddBankAccountMutation,
  useSetDefaultBankAccountMutation,
  useDeleteBankAccountMutation,
} = bankApi;
