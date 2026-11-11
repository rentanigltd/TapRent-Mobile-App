import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'expo-router';
import { useSelector } from 'react-redux';
import {
  selectAccountType,
  selectIsLegalPractitioner,
  selectUser,
} from '@/features/auth/authSelectors';
import { useGetLegalReviewQueueQuery } from '@/services/legalReviewApi';
import { RootState } from '@/store';
import {
  DocumentVaultPagination,
  VaultDocument,
} from '@/types/documents';
import { LegalReviewQueueParams } from '@/types/legalReview';
import {
  getDocumentStatusLabel,
  getDocumentTypeLabel,
  mergeVaultDocumentPages,
} from '@/utils/documentVault';
import {
  extractLegalReviewErrorMessage,
  getLegalReviewErrorStatus,
} from '@/utils/legalReview';

const DEFAULT_PAGE_SIZE = 20;

const EMPTY_PAGINATION: DocumentVaultPagination = {
  current_page: 1,
  has_next: false,
  has_prev: false,
  per_page: DEFAULT_PAGE_SIZE,
  total_pages: 1,
  total_records: 0,
};

interface ScopedQueueState {
  sessionKey: string;
  selectedDocumentType: string;
  selectedStatus: string;
  jurisdictionFilter: string;
  searchQuery: string;
  page: number;
  priorPagesQueue: VaultDocument[];
}

export function useLegalReviewQueue() {
  const router = useRouter();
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

  const [scopedState, setScopedState] = useState<ScopedQueueState>(() => ({
    sessionKey: accountSessionKey,
    selectedDocumentType: '',
    selectedStatus: '',
    jurisdictionFilter: '',
    searchQuery: '',
    page: 1,
    priorPagesQueue: [],
  }));
  const [isRefreshingManual, setIsRefreshingManual] = useState(false);

  const effectiveState = useMemo<ScopedQueueState>(() => {
    if (scopedState.sessionKey !== accountSessionKey) {
      return {
        sessionKey: accountSessionKey,
        selectedDocumentType: '',
        selectedStatus: '',
        jurisdictionFilter: '',
        searchQuery: '',
        page: 1,
        priorPagesQueue: [],
      };
    }
    return scopedState;
  }, [scopedState, accountSessionKey]);

  const canAccessLegalReview = Boolean(
    isAuthenticated && token && isLegalPractitioner
  );

  const queryParams = useMemo<LegalReviewQueueParams>(() => {
    const params: LegalReviewQueueParams = {
      page: effectiveState.page,
      limit: DEFAULT_PAGE_SIZE,
    };
    const trimmedType = effectiveState.selectedDocumentType.trim();
    if (trimmedType) {
      params.document_type = trimmedType;
    }
    const trimmedStatus = effectiveState.selectedStatus.trim();
    if (trimmedStatus) {
      params.status = trimmedStatus;
    }
    const trimmedJurisdiction = effectiveState.jurisdictionFilter.trim();
    if (trimmedJurisdiction) {
      params.jurisdiction = trimmedJurisdiction;
    }
    return params;
  }, [
    effectiveState.page,
    effectiveState.selectedDocumentType,
    effectiveState.selectedStatus,
    effectiveState.jurisdictionFilter,
  ]);

  const {
    data: queueResponse,
    error: queryError,
    isLoading: isInitialQueryLoading,
    isFetching: isFetchingQueue,
    isError: isQueryError,
    refetch,
  } = useGetLegalReviewQueueQuery(queryParams, {
    skip: !canAccessLegalReview,
  });

  const currentPageItems = useMemo<VaultDocument[]>(() => {
    if (!canAccessLegalReview) {
      return [];
    }
    const rawQueue = queueResponse?.data?.queue;
    return Array.isArray(rawQueue) ? rawQueue : [];
  }, [canAccessLegalReview, queueResponse?.data?.queue]);

  const pagination = useMemo<DocumentVaultPagination>(() => {
    if (!canAccessLegalReview) {
      return EMPTY_PAGINATION;
    }
    return queueResponse?.data?.pagination || EMPTY_PAGINATION;
  }, [canAccessLegalReview, queueResponse?.data?.pagination]);

  const mergedQueue = useMemo<VaultDocument[]>(() => {
    if (!canAccessLegalReview) {
      return [];
    }
    if (effectiveState.page <= 1) {
      return currentPageItems;
    }
    if (isQueryError) {
      return effectiveState.priorPagesQueue;
    }
    return mergeVaultDocumentPages(
      effectiveState.priorPagesQueue,
      currentPageItems,
      effectiveState.page
    );
  }, [
    canAccessLegalReview,
    effectiveState.page,
    effectiveState.priorPagesQueue,
    currentPageItems,
    isQueryError,
  ]);

  const filteredQueue = useMemo<VaultDocument[]>(() => {
    const q = effectiveState.searchQuery.trim().toLowerCase();
    if (!q) {
      return mergedQueue;
    }
    return mergedQueue.filter((doc) => {
      const title = (doc.title || '').toLowerCase();
      const docNum = (doc.document_number || '').toLowerCase();
      const typeLabel = getDocumentTypeLabel(doc.document_type).toLowerCase();
      const statusLabel = getDocumentStatusLabel(doc.status).toLowerCase();
      const content =
        doc.content && typeof doc.content === 'object'
          ? (doc.content as Record<string, unknown>)
          : {};
      const tenantName =
        typeof content.tenant_name === 'string'
          ? content.tenant_name.toLowerCase()
          : '';
      const landlordName =
        typeof content.landlord_name === 'string'
          ? content.landlord_name.toLowerCase()
          : '';
      const propertyAddr =
        typeof content.property_address === 'string'
          ? content.property_address.toLowerCase()
          : '';

      return (
        title.includes(q) ||
        docNum.includes(q) ||
        typeLabel.includes(q) ||
        statusLabel.includes(q) ||
        tenantName.includes(q) ||
        landlordName.includes(q) ||
        propertyAddr.includes(q)
      );
    });
  }, [mergedQueue, effectiveState.searchQuery]);

  const queryErrorStatus = useMemo(
    () => getLegalReviewErrorStatus(queryError),
    [queryError]
  );

  const errorMessage = useMemo<string | null>(() => {
    if (!isQueryError || !queryError) {
      return null;
    }
    return extractLegalReviewErrorMessage(
      queryError,
      'Unable to load the Legal Review Queue. Please check your connection and retry.'
    );
  }, [isQueryError, queryError]);

  const setDocumentTypeFilter = useCallback(
    (docType: string) => {
      const trimmed = docType.trim();
      setScopedState((prev) => ({
        ...(prev.sessionKey === accountSessionKey ? prev : effectiveState),
        sessionKey: accountSessionKey,
        selectedDocumentType: trimmed,
        page: 1,
        priorPagesQueue: [],
      }));
    },
    [accountSessionKey, effectiveState]
  );

  const setStatusFilter = useCallback(
    (status: string) => {
      const trimmed = status.trim();
      setScopedState((prev) => ({
        ...(prev.sessionKey === accountSessionKey ? prev : effectiveState),
        sessionKey: accountSessionKey,
        selectedStatus: trimmed,
        page: 1,
        priorPagesQueue: [],
      }));
    },
    [accountSessionKey, effectiveState]
  );

  const setJurisdictionFilter = useCallback(
    (jurisdiction: string) => {
      setScopedState((prev) => ({
        ...(prev.sessionKey === accountSessionKey ? prev : effectiveState),
        sessionKey: accountSessionKey,
        jurisdictionFilter: jurisdiction,
        page: 1,
        priorPagesQueue: [],
      }));
    },
    [accountSessionKey, effectiveState]
  );

  const setSearchQuery = useCallback(
    (query: string) => {
      setScopedState((prev) => ({
        ...(prev.sessionKey === accountSessionKey ? prev : effectiveState),
        sessionKey: accountSessionKey,
        searchQuery: query,
      }));
    },
    [accountSessionKey, effectiveState]
  );

  const clearAllFilters = useCallback(() => {
    setScopedState({
      sessionKey: accountSessionKey,
      selectedDocumentType: '',
      selectedStatus: '',
      jurisdictionFilter: '',
      searchQuery: '',
      page: 1,
      priorPagesQueue: [],
    });
  }, [accountSessionKey]);

  const refreshQueue = useCallback(async () => {
    if (!canAccessLegalReview) {
      return;
    }
    const reqSession = accountSessionKey;
    setIsRefreshingManual(true);
    try {
      if (effectiveState.page !== 1) {
        setScopedState((prev) => ({
          ...(prev.sessionKey === reqSession ? prev : effectiveState),
          sessionKey: reqSession,
          page: 1,
          priorPagesQueue: [],
        }));
      } else {
        await refetch();
      }
    } finally {
      if (activeSessionKeyRef.current === reqSession) {
        setIsRefreshingManual(false);
      }
    }
  }, [canAccessLegalReview, accountSessionKey, effectiveState, refetch]);

  const retryQueue = useCallback(async () => {
    if (!canAccessLegalReview) {
      return;
    }
    await refetch();
  }, [canAccessLegalReview, refetch]);

  const loadNextPage = useCallback(() => {
    if (
      !canAccessLegalReview ||
      isFetchingQueue ||
      !pagination.has_next
    ) {
      return;
    }
    const nextPage = (pagination.current_page || effectiveState.page) + 1;
    setScopedState((prev) => {
      const current = prev.sessionKey === accountSessionKey ? prev : effectiveState;
      return {
        ...current,
        sessionKey: accountSessionKey,
        page: nextPage,
        priorPagesQueue: mergedQueue,
      };
    });
  }, [
    canAccessLegalReview,
    isFetchingQueue,
    pagination.has_next,
    pagination.current_page,
    effectiveState,
    accountSessionKey,
    mergedQueue,
  ]);

  const openReviewDetail = useCallback(
    (doc: VaultDocument) => {
      if (!canAccessLegalReview || !doc?.id) {
        return;
      }
      router.push({
        pathname: '/(app)/profile/legal/review/[id]',
        params: { id: doc.id },
      } as any);
    },
    [canAccessLegalReview, router]
  );

  const hasActiveFilters = Boolean(
    effectiveState.selectedDocumentType ||
      effectiveState.selectedStatus ||
      effectiveState.jurisdictionFilter.trim() ||
      effectiveState.searchQuery.trim()
  );

  const isLoadingInitial =
    canAccessLegalReview &&
    isInitialQueryLoading &&
    mergedQueue.length === 0;

  const isLoadingMore =
    canAccessLegalReview &&
    isFetchingQueue &&
    effectiveState.page > 1;

  const isLoadMoreError =
    canAccessLegalReview &&
    isQueryError &&
    effectiveState.page > 1 &&
    effectiveState.priorPagesQueue.length > 0;

  return {
    accountSessionKey,
    isLegalPractitioner,
    canAccessLegalReview,
    queueItems: filteredQueue,
    totalLoadedCount: mergedQueue.length,
    pagination,
    selectedDocumentType: effectiveState.selectedDocumentType,
    selectedStatus: effectiveState.selectedStatus,
    jurisdictionFilter: effectiveState.jurisdictionFilter,
    searchQuery: effectiveState.searchQuery,
    hasActiveFilters,
    isLoadingInitial,
    isRefreshing: isRefreshingManual || (isFetchingQueue && effectiveState.page === 1),
    isLoadingMore,
    isError: isQueryError && !isLoadMoreError,
    isLoadMoreError,
    isForbiddenError: queryErrorStatus === 403 || queryErrorStatus === 401,
    errorMessage,
    setDocumentTypeFilter,
    setStatusFilter,
    setJurisdictionFilter,
    setSearchQuery,
    clearAllFilters,
    refreshQueue,
    retryQueue,
    loadNextPage,
    openReviewDetail,
  };
}
