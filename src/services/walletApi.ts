import { api } from '@/services/api';
import { ApiResponse } from '@/types/authApi';
import {
  LedgerQueryParams,
  LedgerResponse,
  LedgerSummary,
  LedgerTransaction,
  TopUpPayload,
  TopUpResponse,
  UserWalletData,
  VerifyTopUpPayload,
  WalletData,
  WithdrawalPayload,
  WithdrawalPreviewPayload,
  WithdrawalPreviewResponse,
} from '@/types/wallet';

export const walletApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // GET /user/wallet
    getWallet: builder.query<ApiResponse<UserWalletData>, void>({
      query: () => '/user/wallet',
      providesTags: ['Wallet'],
    }),

    // POST /user/wallet/topup
    topupWallet: builder.mutation<ApiResponse<TopUpResponse>, TopUpPayload>({
      query: (body) => ({
        url: '/user/wallet/topup',
        method: 'POST',
        body,
      }),
    }),

    // POST /user/wallet/topup/verify
    verifyTopup: builder.mutation<ApiResponse<WalletData>, VerifyTopUpPayload>({
      query: (body) => ({
        url: '/user/wallet/topup/verify',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Wallet', 'Ledger'],
    }),

    // POST /user/wallet/withdraw/preview
    previewWithdrawal: builder.mutation<
      ApiResponse<WithdrawalPreviewResponse>,
      WithdrawalPreviewPayload
    >({
      query: (body) => ({
        url: '/user/wallet/withdraw/preview',
        method: 'POST',
        body,
      }),
    }),

    // POST /user/wallet/withdraw
    withdraw: builder.mutation<ApiResponse<any>, WithdrawalPayload>({
      query: (body) => ({
        url: '/user/wallet/withdraw',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Wallet', 'Ledger'],
    }),

    // GET /user/ledger
    getLedger: builder.query<ApiResponse<LedgerResponse>, LedgerQueryParams | void>({
      query: (params) => ({
        url: '/user/ledger',
        params: params || undefined,
      }),
      providesTags: ['Ledger'],
    }),

    // GET /user/ledger/summary
    getLedgerSummary: builder.query<ApiResponse<LedgerSummary>, void>({
      query: () => '/user/ledger/summary',
      providesTags: ['Ledger'],
    }),

    // GET /user/ledger/:id
    getLedgerById: builder.query<ApiResponse<LedgerTransaction>, string>({
      query: (id) => `/user/ledger/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Ledger', id }],
    }),
  }),
  overrideExisting: true,
});

export const {
  useGetWalletQuery,
  useTopupWalletMutation,
  useVerifyTopupMutation,
  usePreviewWithdrawalMutation,
  useWithdrawMutation,
  useGetLedgerQuery,
  useGetLedgerSummaryQuery,
  useGetLedgerByIdQuery,
} = walletApi;
