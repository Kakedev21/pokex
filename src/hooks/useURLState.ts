import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';

interface URLState {
  search: string;
  sort: string;
  type: string;
  page: number;
  showFavorites: boolean;
}

export function useURLState() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  
  const [state, setState] = useState<URLState>({
    search: '',
    sort: 'id',
    type: 'all',
    page: 1,
    showFavorites: false,
  });

  useEffect(() => {
    setState({
      search: searchParams.get('q') || '',
      sort: searchParams.get('sort') || 'id',
      type: searchParams.get('type') || 'all',
      page: parseInt(searchParams.get('page') || '1', 10),
      showFavorites: searchParams.get('favorites') === 'true',
    });
  }, [searchParams]);

  const updateURL = useCallback((updates: Partial<URLState>) => {
    const params = new URLSearchParams(searchParams);
    
    Object.entries(updates).forEach(([key, value]) => {
      if (key === 'search') {
        // Always set search parameter, even if empty
        if (value === '') {
          params.set('q', '');
        } else {
          params.set('q', value.toString());
        }
      } else if (value === '' || value === 'all' || value === 1 || value === false) {
        params.delete(key === 'showFavorites' ? 'favorites' : key);
      } else {
        params.set(
          key === 'showFavorites' ? 'favorites' : key,
          value.toString()
        );
      }
    });

    const newURL = `${pathname}?${params.toString()}`;
    router.push(newURL, { scroll: false });
  }, [searchParams, pathname, router]);

  const setSearch = useCallback((search: string) => {
    updateURL({ search, page: 1 });
  }, [updateURL]);

  const setSort = useCallback((sort: string) => {
    updateURL({ sort, page: 1 });
  }, [updateURL]);

  const setType = useCallback((type: string) => {
    updateURL({ type, page: 1 });
  }, [updateURL]);

  const setPage = useCallback((page: number) => {
    updateURL({ page });
  }, [updateURL]);

  const setShowFavorites = useCallback((showFavorites: boolean) => {
    updateURL({ showFavorites, page: 1 });
  }, [updateURL]);

  return {
    state,
    setSearch,
    setSort,
    setType,
    setPage,
    setShowFavorites,
  };
}