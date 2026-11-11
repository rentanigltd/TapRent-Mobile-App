import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import {
  selectAccountType,
  selectIsLegalPractitioner,
  selectUser,
} from '@/features/auth/authSelectors';
import {
  useGetLegalProfileQuery,
  useUpdateLegalProfileMutation,
} from '@/services/legalProfileApi';
import { RootState } from '@/store';
import {
  LegalPractitionerProfileData,
  LegalProfileFieldErrors,
  LegalProfileFieldKey,
  LegalProfileFormValues,
} from '@/types/legalProfile';
import {
  buildUpdateLegalProfilePayload,
  createEmptyLegalProfileFormValues,
  deriveLegalProfileStatusSummary,
  extractLegalProfileErrorMessage,
  isAccountVerificationRequiredError,
  isDocumentedUncreatedLegalProfileError,
  mapLegalProfileToFormValues,
  validateLegalProfileForm,
} from '@/utils/legalProfileForm';
import { useToast } from '@omnitoast/native';

interface ScopedLegalProfileFormState {
  sessionKey: string;
  values: LegalProfileFormValues;
  fieldErrors: LegalProfileFieldErrors;
  submitError: string | null;
  lastSavedMessage: string | null;
  hasUserEdited: boolean;
  hydratedProfileKey: string | null;
}

export function useLegalProfile() {
  const { toast } = useToast();
  const isAuthenticated = useSelector(
    (state: RootState) => state.auth.isAuthenticated
  );
  const token = useSelector((state: RootState) => state.auth.token);
  const user = useSelector(selectUser);
  const accountType = useSelector(selectAccountType);
  const isLegalPractitioner = useSelector(selectIsLegalPractitioner);

  const accountSessionKey = useMemo(() => {
    if (!isAuthenticated || !token) {
      return 'unauthenticated';
    }
    const userId = user?.id || 'unknown-user';
    const role = user?.activeRole || user?.accountType || accountType || 'default-role';
    const tokenSuffix = token.slice(-12);
    return `${userId}:${role}:${tokenSuffix}`;
  }, [isAuthenticated, token, user?.id, user?.activeRole, user?.accountType, accountType]);

  const activeSessionKeyRef = useRef<string>(accountSessionKey);
  useEffect(() => {
    activeSessionKeyRef.current = accountSessionKey;
  }, [accountSessionKey]);

  const canQueryLegalProfile = Boolean(
    isAuthenticated && token && isLegalPractitioner
  );

  const {
    data: profileResponse,
    error: queryError,
    isLoading: isInitialLoading,
    isFetching: isFetchingProfile,
    refetch: refetchLegalProfile,
  } = useGetLegalProfileQuery(undefined, {
    skip: !canQueryLegalProfile,
  });

  const [updateLegalProfile, { isLoading: isMutationSaving }] =
    useUpdateLegalProfileMutation();
  const isSubmittingRef = useRef<boolean>(false);

  const rawProfileData = profileResponse?.data ?? null;

  // Verify the returned profile belongs to the current user session if user.id is present
  const existingProfile = useMemo<LegalPractitionerProfileData | null>(() => {
    if (!canQueryLegalProfile || !rawProfileData) {
      return null;
    }
    if (
      user?.id &&
      rawProfileData.user_id &&
      rawProfileData.user_id !== user.id
    ) {
      return null;
    }
    return rawProfileData;
  }, [canQueryLegalProfile, rawProfileData, user?.id]);

  const isOnboardingMode = useMemo(() => {
    if (!canQueryLegalProfile) {
      return false;
    }
    if (existingProfile) {
      return false;
    }
    if (queryError && isDocumentedUncreatedLegalProfileError(queryError)) {
      return true;
    }
    return false;
  }, [canQueryLegalProfile, existingProfile, queryError]);

  const isHardQueryError = useMemo(() => {
    if (!canQueryLegalProfile || !queryError) {
      return false;
    }
    return !isDocumentedUncreatedLegalProfileError(queryError);
  }, [canQueryLegalProfile, queryError]);

  const queryErrorMessage = useMemo(() => {
    if (!isHardQueryError || !queryError) {
      return null;
    }
    return extractLegalProfileErrorMessage(
      queryError,
      'Failed to load your Legal Practitioner profile. Please check your connection and try again.'
    );
  }, [isHardQueryError, queryError]);

  const isForbiddenError = useMemo(() => {
    if (!queryError || typeof queryError !== 'object') {
      return false;
    }
    return (queryError as { status?: number }).status === 403;
  }, [queryError]);

  const isAccountVerificationError = useMemo(() => {
    return isAccountVerificationRequiredError(queryError);
  }, [queryError]);

  const accountFallbackDefaults = useMemo(
    () => ({
      full_name: user?.name ?? '',
      phone_number: user?.phone ?? '',
    }),
    [user?.name, user?.phone]
  );

  const hydratedProfileKey = useMemo(() => {
    if (!existingProfile) {
      return null;
    }
    return `${existingProfile.id}:${existingProfile.updated_at || ''}`;
  }, [existingProfile]);

  const [scopedState, setScopedState] = useState<ScopedLegalProfileFormState>(() => ({
    sessionKey: accountSessionKey,
    values: mapLegalProfileToFormValues(existingProfile, accountFallbackDefaults),
    fieldErrors: {},
    submitError: null,
    lastSavedMessage: null,
    hasUserEdited: false,
    hydratedProfileKey,
  }));

  const effectiveState = useMemo<ScopedLegalProfileFormState>(() => {
    if (scopedState.sessionKey !== accountSessionKey) {
      return {
        sessionKey: accountSessionKey,
        values: mapLegalProfileToFormValues(existingProfile, accountFallbackDefaults),
        fieldErrors: {},
        submitError: null,
        lastSavedMessage: null,
        hasUserEdited: false,
        hydratedProfileKey,
      };
    }

    if (
      !scopedState.hasUserEdited &&
      hydratedProfileKey &&
      scopedState.hydratedProfileKey !== hydratedProfileKey
    ) {
      return {
        ...scopedState,
        values: mapLegalProfileToFormValues(existingProfile, accountFallbackDefaults),
        hydratedProfileKey,
      };
    }

    return scopedState;
  }, [
    scopedState,
    accountSessionKey,
    existingProfile,
    accountFallbackDefaults,
    hydratedProfileKey,
  ]);

  const updateField = useCallback(
    (field: LegalProfileFieldKey, value: string) => {
      setScopedState((prev) => {
        const base =
          prev.sessionKey === accountSessionKey
            ? prev
            : {
                sessionKey: accountSessionKey,
                values: mapLegalProfileToFormValues(
                  existingProfile,
                  accountFallbackDefaults
                ),
                fieldErrors: {},
                submitError: null,
                lastSavedMessage: null,
                hasUserEdited: false,
                hydratedProfileKey,
              };

        const nextFieldErrors = { ...base.fieldErrors };
        delete nextFieldErrors[field];

        return {
          ...base,
          values: {
            ...base.values,
            [field]: value,
          },
          fieldErrors: nextFieldErrors,
          submitError: null,
          lastSavedMessage: null,
          hasUserEdited: true,
        };
      });
    },
    [accountSessionKey, existingProfile, accountFallbackDefaults, hydratedProfileKey]
  );

  const resetFormToSavedProfile = useCallback(() => {
    setScopedState({
      sessionKey: accountSessionKey,
      values: mapLegalProfileToFormValues(existingProfile, accountFallbackDefaults),
      fieldErrors: {},
      submitError: null,
      lastSavedMessage: null,
      hasUserEdited: false,
      hydratedProfileKey,
    });
  }, [accountSessionKey, existingProfile, accountFallbackDefaults, hydratedProfileKey]);

  const retryLoadProfile = useCallback(async () => {
    if (!canQueryLegalProfile) {
      return;
    }
    await refetchLegalProfile();
  }, [canQueryLegalProfile, refetchLegalProfile]);

  const handleSaveLegalProfile = useCallback(async (): Promise<boolean> => {
    if (!canQueryLegalProfile || !isLegalPractitioner) {
      return false;
    }

    if (isSubmittingRef.current || isMutationSaving) {
      return false;
    }

    const requestSessionKey = accountSessionKey;
    const currentValues = effectiveState.values;
    const validation = validateLegalProfileForm(currentValues);

    if (!validation.isValid) {
      setScopedState((prev) => ({
        ...(prev.sessionKey === requestSessionKey ? prev : effectiveState),
        sessionKey: requestSessionKey,
        fieldErrors: validation.errors,
        submitError: 'Please fix the highlighted fields before saving.',
        lastSavedMessage: null,
      }));
      return false;
    }

    const payload = buildUpdateLegalProfilePayload(currentValues, existingProfile);

    isSubmittingRef.current = true;
    setScopedState((prev) => ({
      ...(prev.sessionKey === requestSessionKey ? prev : effectiveState),
      sessionKey: requestSessionKey,
      fieldErrors: {},
      submitError: null,
      lastSavedMessage: null,
    }));

    try {
      const response = await updateLegalProfile(payload).unwrap();

      // Guard against stale in-flight response if account/session changed while saving
      if (activeSessionKeyRef.current !== requestSessionKey) {
        return false;
      }

      if (!response?.success || !response?.data?.id) {
        const fallbackError =
          response?.error ||
          response?.message ||
          'Backend did not confirm legal profile save.';
        setScopedState((prev) => {
          if (prev.sessionKey !== requestSessionKey) {
            return prev;
          }
          return {
            ...prev,
            submitError: fallbackError,
            lastSavedMessage: null,
          };
        });
        toast.error(fallbackError);
        return false;
      }

      const savedProfile = response.data;
      const nextHydratedKey = `${savedProfile.id}:${savedProfile.updated_at || ''}`;
      const neutralSaveMessage = 'Professional profile saved.';

      setScopedState((prev) => {
        if (prev.sessionKey !== requestSessionKey) {
          return prev;
        }
        return {
          sessionKey: requestSessionKey,
          values: mapLegalProfileToFormValues(savedProfile, accountFallbackDefaults),
          fieldErrors: {},
          submitError: null,
          lastSavedMessage: neutralSaveMessage,
          hasUserEdited: false,
          hydratedProfileKey: nextHydratedKey,
        };
      });

      toast.success(neutralSaveMessage);
      return true;
    } catch (err: unknown) {
      if (activeSessionKeyRef.current !== requestSessionKey) {
        return false;
      }

      const errorMessage = extractLegalProfileErrorMessage(
        err,
        'Failed to save your Legal Practitioner profile. Your entered information has been preserved.'
      );

      setScopedState((prev) => {
        if (prev.sessionKey !== requestSessionKey) {
          return prev;
        }
        return {
          ...prev,
          submitError: errorMessage,
          lastSavedMessage: null,
        };
      });

      toast.error(errorMessage);
      return false;
    } finally {
      isSubmittingRef.current = false;
    }
  }, [
    canQueryLegalProfile,
    isLegalPractitioner,
    isMutationSaving,
    accountSessionKey,
    effectiveState,
    existingProfile,
    updateLegalProfile,
    accountFallbackDefaults,
    toast,
  ]);

  const statusSummary = useMemo(
    () => deriveLegalProfileStatusSummary(existingProfile),
    [existingProfile]
  );

  return {
    accountSessionKey,
    accountType,
    isLegalPractitioner,
    canQueryLegalProfile,
    existingProfile,
    isOnboardingMode,
    isInitialLoading: canQueryLegalProfile && isInitialLoading,
    isFetchingProfile: canQueryLegalProfile && isFetchingProfile,
    isHardQueryError,
    queryErrorMessage,
    isForbiddenError,
    isAccountVerificationError,
    isSaving: isMutationSaving,
    formValues: effectiveState.values,
    fieldErrors: effectiveState.fieldErrors,
    submitError: effectiveState.submitError,
    lastSavedMessage: effectiveState.lastSavedMessage,
    hasUserEdited: effectiveState.hasUserEdited,
    statusSummary,
    updateField,
    resetFormToSavedProfile,
    retryLoadProfile,
    handleSaveLegalProfile,
  };
}
