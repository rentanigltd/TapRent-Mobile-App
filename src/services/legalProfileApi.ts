import { api } from '@/services/api';
import { ApiResponse } from '@/types/authApi';
import {
  LegalPractitionerProfileData,
  UpdateLegalPractitionerProfilePayload,
} from '@/types/legalProfile';

export const legalProfileApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getLegalProfile: builder.query<
      ApiResponse<LegalPractitionerProfileData>,
      void
    >({
      query: () => '/legal/profile',
      providesTags: ['LegalProfile', 'User'],
    }),

    updateLegalProfile: builder.mutation<
      ApiResponse<LegalPractitionerProfileData>,
      UpdateLegalPractitionerProfilePayload
    >({
      query: (payload) => ({
        url: '/legal/profile',
        method: 'PUT',
        body: payload,
      }),
      invalidatesTags: ['LegalProfile', 'User'],
    }),
  }),
  overrideExisting: true,
});

export const {
  useGetLegalProfileQuery,
  useLazyGetLegalProfileQuery,
  useUpdateLegalProfileMutation,
} = legalProfileApi;
