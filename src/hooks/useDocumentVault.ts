import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'expo-router';
import { useSelector } from 'react-redux';
import {
  extractDocumentVaultErrorMessage,
  useListDocumentsQuery,
} from '@/services/documentsApi';
import { RootState } from '@/store';
import {
  DocumentVaultPagination,
  ListDocumentsParams,
  VaultDocument,
} from '@/types/documents';
import {
  getDocumentStatusLabel,
  getDocumentTypeLabel,
  mergeVaultDocumentPages,
} from '@/utils/documentVault';

export interface UseDocumentVaultOptions {
  initialDocumentType?: string;
  initialTenancyId?: string;
  pageSize?: number;
}

const DEFAULT_PAGE_SIZE = 20;

const EMPTY_PAGINATION: DocumentVaultPagination = {
  current_page: 1,
  has_next: false,
  has_prev: false,
  per_page: DEFAULT_PAGE_SIZE,
  total_pages: 1,
  total_records: 0,
};

interface ScopedVaultQueryState {
  sessionKey: string;
  selectedDocumentType: string;
  selectedTenancyId: string;
  searchQuery: string;
  page: number;
  priorPagesDocuments: VaultDocument[];
}

export function useDocumentVault(options?: UseDocumentVaultOptions) {
  const router = useRouter();
  const pageSize = options?.pageSize && options.pageSize > 0 ? options.pageSize : DEFAULT_PAGE_SIZE;
  const initialDocType = options?.initialDocumentType?.trim() || '';
  const initialTenId = options?.initialTenancyId?.trim() || '';

  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
  const token = useSelector((state: RootState) => state.auth.token);
  const user = useSelector((state: RootState) => state.auth.user);

  const accountSessionKey = useMemo(() => {
    if (!isAuthenticated || !token) {
      return 'unauthenticated';
    }
    const userId = user?.id || 'unknown-user';
    const role = user?.activeRole || user?.accountType || 'default-role';
    const tokenSuffix = token.slice(-12);
    return `${userId}:${role}:${tokenSuffix}`;
  }, [isAuthenticated, token, user?.id, user?.activeRole, user?.accountType]);

  const [scopedState, setScopedState] = useState<ScopedVaultQueryState>(() => ({
    sessionKey: accountSessionKey,
    selectedDocumentType: initialDocType,
    selectedTenancyId: initialTenId,
    searchQuery: '',
    page: 1,
    priorPagesDocuments: [],
  }));
  const [isRefreshingManual, setIsRefreshingManual] = useState<boolean>(false);

  const activeSessionKeyRef = useRef<string>(accountSessionKey);

  // Immediately reset scoped query state if account/role/session changes
  useEffect(() => {
    if (activeSessionKeyRef.current !== accountSessionKey) {
      activeSessionKeyRef.current = accountSessionKey;
    }
  }, [accountSessionKey]);

  const effectiveState = useMemo<ScopedVaultQueryState>(() => {
    if (scopedState.sessionKey !== accountSessionKey) {
      return {
        sessionKey: accountSessionKey,
        selectedDocumentType: initialDocType,
        selectedTenancyId: initialTenId,
        searchQuery: '',
        page: 1,
        priorPagesDocuments: [],
      };
    }
    return scopedState;
  }, [scopedState, accountSessionKey, initialDocType, initialTenId]);

  const {
    selectedDocumentType,
    selectedTenancyId,
    searchQuery,
    page,
    priorPagesDocuments,
  } = effectiveState;

  const queryParams = useMemo<ListDocumentsParams>(() => {
    const params: ListDocumentsParams = {
      page,
      limit: pageSize,
    };
    if (selectedDocumentType.trim().length > 0) {
      params.document_type = selectedDocumentType.trim();
    }
    if (selectedTenancyId.trim().length > 0) {
      params.tenancy_id = selectedTenancyId.trim();
    }
    return params;
  }, [page, pageSize, selectedDocumentType, selectedTenancyId]);

  const shouldSkipQuery = !isAuthenticated || !token;

  const {
    data: listResponse,
    error: queryError,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useListDocumentsQuery(queryParams, {
    skip: shouldSkipQuery,
  });

  const mergedDocuments = useMemo<VaultDocument[]>(() => {
    if (shouldSkipQuery) {
      return [];
    }
    const incomingDocs = listResponse?.data?.documents;
    const responsePage = listResponse?.data?.pagination?.current_page ?? page;
    if (!Array.isArray(incomingDocs)) {
      return priorPagesDocuments;
    }
    return mergeVaultDocumentPages(priorPagesDocuments, incomingDocs, responsePage);
  }, [shouldSkipQuery, listResponse, page, priorPagesDocuments]);

  const pagination = useMemo<DocumentVaultPagination>(() => {
    if (shouldSkipQuery || !listResponse?.data?.pagination) {
      return {
        ...EMPTY_PAGINATION,
        per_page: pageSize,
      };
    }
    return listResponse.data.pagination;
  }, [listResponse, pageSize, shouldSkipQuery]);

  const errorMessage = useMemo<string | null>(() => {
    if (!isError || !queryError) {
      return null;
    }
    return extractDocumentVaultErrorMessage(
      queryError,
      'Unable to load your vaulted documents. Please check your connection and try again.'
    );
  }, [isError, queryError]);

  const setSelectedDocumentType = useCallback(
    (nextType: string) => {
      const normalized = typeof nextType === 'string' ? nextType.trim() : '';
      setScopedState((prev) => {
        const current =
          prev.sessionKey === accountSessionKey
            ? prev
            : {
                sessionKey: accountSessionKey,
                selectedDocumentType: initialDocType,
                selectedTenancyId: initialTenId,
                searchQuery: '',
                page: 1,
                priorPagesDocuments: [],
              };
        if (current.selectedDocumentType === normalized) {
          return current;
        }
        return {
          ...current,
          selectedDocumentType: normalized,
          page: 1,
          priorPagesDocuments: [],
        };
      });
    },
    [accountSessionKey, initialDocType, initialTenId]
  );

  const setSelectedTenancyId = useCallback(
    (nextTenancyId: string) => {
      const normalized = typeof nextTenancyId === 'string' ? nextTenancyId.trim() : '';
      setScopedState((prev) => {
        const current =
          prev.sessionKey === accountSessionKey
            ? prev
            : {
                sessionKey: accountSessionKey,
                selectedDocumentType: initialDocType,
                selectedTenancyId: initialTenId,
                searchQuery: '',
                page: 1,
                priorPagesDocuments: [],
              };
        if (current.selectedTenancyId === normalized) {
          return current;
        }
        return {
          ...current,
          selectedTenancyId: normalized,
          page: 1,
          priorPagesDocuments: [],
        };
      });
    },
    [accountSessionKey, initialDocType, initialTenId]
  );

  const setSearchQuery = useCallback(
    (nextSearch: string) => {
      setScopedState((prev) => ({
        ...(prev.sessionKey === accountSessionKey
          ? prev
          : {
              sessionKey: accountSessionKey,
              selectedDocumentType: initialDocType,
              selectedTenancyId: initialTenId,
              searchQuery: '',
              page: 1,
              priorPagesDocuments: [],
            }),
        searchQuery: nextSearch,
      }));
    },
    [accountSessionKey, initialDocType, initialTenId]
  );

  const clearFilters = useCallback(() => {
    setScopedState({
      sessionKey: accountSessionKey,
      selectedDocumentType: '',
      selectedTenancyId: '',
      searchQuery: '',
      page: 1,
      priorPagesDocuments: [],
    });
  }, [accountSessionKey]);

  const loadNextPage = useCallback(() => {
    if (shouldSkipQuery || isFetching || isLoading || !pagination.has_next) {
      return;
    }
    setScopedState((prev) => ({
      ...(prev.sessionKey === accountSessionKey
        ? prev
        : {
            sessionKey: accountSessionKey,
            selectedDocumentType: initialDocType,
            selectedTenancyId: initialTenId,
            searchQuery: '',
            page: 1,
            priorPagesDocuments: [],
          }),
      priorPagesDocuments: mergedDocuments,
      page: page + 1,
    }));
  }, [
    shouldSkipQuery,
    isFetching,
    isLoading,
    pagination.has_next,
    accountSessionKey,
    initialDocType,
    initialTenId,
    mergedDocuments,
    page,
  ]);

  const refreshVault = useCallback(async () => {
    if (shouldSkipQuery) {
      return;
    }
    setIsRefreshingManual(true);
    try {
      setScopedState((prev) => ({
        ...prev,
        sessionKey: accountSessionKey,
        page: 1,
        priorPagesDocuments: [],
      }));
      if (page === 1) {
        await refetch();
      }
    } finally {
      setIsRefreshingManual(false);
    }
  }, [accountSessionKey, page, refetch, shouldSkipQuery]);

  const retryVault = useCallback(() => {
    if (shouldSkipQuery) {
      return;
    }
    refetch();
  }, [refetch, shouldSkipQuery]);

  const openDocumentDetail = useCallback(
    (documentId: string) => {
      const trimmedId = typeof documentId === 'string' ? documentId.trim() : '';
      if (!trimmedId) {
        return;
      }
      router.push(`/(app)/profile/legal-doc/vault/${encodeURIComponent(trimmedId)}` as any);
    },
    [router]
  );

  const filteredDocuments = useMemo<VaultDocument[]>(() => {
    const trimmedSearch = searchQuery.trim().toLowerCase();
    if (!trimmedSearch) {
      return mergedDocuments;
    }
    return mergedDocuments.filter((doc) => {
      const typeLabel = getDocumentTypeLabel(doc.document_type).toLowerCase();
      const statusLabel = getDocumentStatusLabel(doc.status).toLowerCase();
      return (
        doc.title.toLowerCase().includes(trimmedSearch) ||
        doc.document_number.toLowerCase().includes(trimmedSearch) ||
        doc.document_type.toLowerCase().includes(trimmedSearch) ||
        typeLabel.includes(trimmedSearch) ||
        statusLabel.includes(trimmedSearch)
      );
    });
  }, [mergedDocuments, searchQuery]);

  const hasActiveFilters = Boolean(
    selectedDocumentType.trim().length > 0 ||
      selectedTenancyId.trim().length > 0 ||
      searchQuery.trim().length > 0
  );

  return {
    documents: mergedDocuments,
    filteredDocuments,
    pagination,
    page,
    selectedDocumentType,
    setSelectedDocumentType,
    selectedTenancyId,
    setSelectedTenancyId,
    searchQuery,
    setSearchQuery,
    hasActiveFilters,
    clearFilters,
    isLoading: isLoading || (page === 1 && isFetching && mergedDocuments.length === 0),
    isFetching,
    isLoadingMore: page > 1 && isFetching,
    isRefreshing: isRefreshingManual || (page === 1 && isFetching && mergedDocuments.length > 0),
    isError,
    errorMessage,
    loadNextPage,
    refreshVault,
    retryVault,
    openDocumentDetail,
    accountSessionKey,
  };
}
