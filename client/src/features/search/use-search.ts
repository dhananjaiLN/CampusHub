import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { searchGlobal } from './api';
import type {
  PaginatedSearchResponse,
  PublicSearchResultAnnouncement,
  PublicSearchResultClub,
  PublicSearchResultEvent,
  SearchAllResponse,
  SearchParams,
  SearchType,
} from './types';

export function useSearch() {
  const [searchParams, setSearchParams] = useSearchParams();

  const queryFromUrl = searchParams.get('q') || '';
  const typeFromUrl = (searchParams.get('type') as SearchType) || 'ALL';
  const categoryFromUrl = searchParams.get('category') || '';
  const pageFromUrl = parseInt(searchParams.get('page') || '1', 10);

  const [searchTerm, setSearchTerm] = useState<string>(queryFromUrl);
  const [debouncedQuery, setDebouncedQuery] = useState<string>(queryFromUrl);
  const [activeType, setActiveType] = useState<SearchType>(typeFromUrl);
  const [selectedCategory, setSelectedCategory] = useState<string>(categoryFromUrl);
  const [currentPage, setCurrentPage] = useState<number>(pageFromUrl);

  const [data, setData] = useState<
    | SearchAllResponse
    | PaginatedSearchResponse<PublicSearchResultClub>
    | PaginatedSearchResponse<PublicSearchResultEvent>
    | PaginatedSearchResponse<PublicSearchResultAnnouncement>
    | null
  >(null);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const activeQueryRef = useRef<string>(queryFromUrl);

  // Sync internal state when URL search parameters change (browser back/forward navigation)
  useEffect(() => {
    setSearchTerm(queryFromUrl);
    setDebouncedQuery(queryFromUrl);
    setActiveType(typeFromUrl);
    setSelectedCategory(categoryFromUrl);
    setCurrentPage(pageFromUrl);
  }, [queryFromUrl, typeFromUrl, categoryFromUrl, pageFromUrl]);

  // Debounce user input typing (300ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchTerm);
      updateUrl(searchTerm, activeType, selectedCategory, currentPage);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  const updateUrl = (q: string, type: SearchType, category: string, page: number) => {
    const newParams: Record<string, string> = {};
    const trimmed = q.trim();
    if (trimmed.length >= 2) {
      newParams.q = trimmed;
    }
    if (type && type !== 'ALL') newParams.type = type;
    if (category && category !== 'ALL') newParams.category = category;
    if (page > 1) newParams.page = page.toString();

    setSearchParams(newParams, { replace: true });
  };

  const handleTypeChange = (newType: SearchType) => {
    setActiveType(newType);
    setCurrentPage(1);
    updateUrl(searchTerm, newType, selectedCategory, 1);
  };

  const handleCategoryChange = (newCat: string) => {
    setSelectedCategory(newCat);
    setCurrentPage(1);
    updateUrl(searchTerm, activeType, newCat, 1);
  };

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    updateUrl(searchTerm, activeType, selectedCategory, newPage);
  };

  // Determine query mode based on trimmed user input length
  const normalizedSearchTerm = searchTerm.trim();
  const queryMode: 'EMPTY' | 'MIN_GUIDANCE' | 'SEARCH' =
    normalizedSearchTerm.length === 0
      ? 'EMPTY'
      : normalizedSearchTerm.length === 1
      ? 'MIN_GUIDANCE'
      : 'SEARCH';

  // Execute search query ONLY when normalized query length is >= 2
  useEffect(() => {
    let isSubscribed = true;
    const normalizedQuery = debouncedQuery.trim();
    activeQueryRef.current = normalizedQuery;

    // Do NOT call search API if query length is less than 2 characters
    if (normalizedQuery.length < 2) {
      setData(null);
      setIsLoading(false);
      setError(null);
      return;
    }

    async function executeSearch() {
      try {
        setIsLoading(true);
        setError(null);

        const params: SearchParams = {
          q: normalizedQuery,
          type: activeType,
          category: selectedCategory && selectedCategory !== 'ALL' ? selectedCategory : undefined,
          page: currentPage,
          limit: 20,
        };

        const result = await searchGlobal(params);

        if (isSubscribed) {
          setData(result);
        }
      } catch (err: any) {
        if (err?.name === 'CanceledError' || err?.message === 'canceled') {
          return; // Ignore aborted requests
        }
        if (isSubscribed) {
          setError(err?.response?.data?.message || 'Failed to complete search query.');
        }
      } finally {
        if (isSubscribed) {
          setIsLoading(false);
        }
      }
    }

    executeSearch();

    return () => {
      isSubscribed = false;
    };
  }, [debouncedQuery, activeType, selectedCategory, currentPage]);

  return {
    searchTerm,
    setSearchTerm,
    activeType,
    selectedCategory,
    currentPage,
    queryMode,
    data,
    isLoading,
    error,
    handleTypeChange,
    handleCategoryChange,
    handlePageChange,
  };
}
