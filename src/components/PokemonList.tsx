import { useEffect, useMemo } from 'react';
import { usePokemonList } from '@/hooks/usePokemon';
import { useFavorites } from '@/hooks/useFavorites';
import { useURLState } from '@/hooks/useURLState';
import { PokemonCard } from './PokemonCard';
import { Pokemon } from '@/types/pokemon';
import { api } from '@/services/api';
import { useState } from 'react';

function PokemonSkeleton() {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 animate-pulse">
      <div className="flex flex-col items-center">
        <div className="w-32 h-32 bg-gray-300 dark:bg-gray-600 rounded mb-4"></div>
        <div className="w-24 h-6 bg-gray-300 dark:bg-gray-600 rounded mb-2"></div>
        <div className="w-16 h-4 bg-gray-300 dark:bg-gray-600 rounded mb-3"></div>
        <div className="flex gap-2">
          <div className="w-16 h-6 bg-gray-300 dark:bg-gray-600 rounded"></div>
          <div className="w-16 h-6 bg-gray-300 dark:bg-gray-600 rounded"></div>
        </div>
      </div>
    </div>
  );
}

function ErrorMessage({ error, onRetry }: { error: string; onRetry: () => void }) {
  return (
    <div className="text-center py-12">
      <div className="text-red-600 text-lg mb-4">
        ⚠️ {error}
      </div>
      <button
        onClick={onRetry}
        className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg font-medium transition-colors"
      >
        Try Again
      </button>
    </div>
  );
}

function EmptyState({ showFavorites, hasFilters }: { showFavorites: boolean; hasFilters: boolean }) {
  if (showFavorites) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">💔</div>
        <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
          No favorites yet
        </h3>
        <p className="text-gray-500 dark:text-gray-400">
          Start exploring and click the heart icon to save your favorite Pokemon!
        </p>
      </div>
    );
  }

  if (hasFilters) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">🔍</div>
        <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
          No Pokemon found
        </h3>
        <p className="text-gray-500 dark:text-gray-400">
          Try adjusting your search or filters
        </p>
      </div>
    );
  }

  return null;
}

export function PokemonList() {
  const { state } = useURLState();
  console.log('📋 PokemonList state:', state);
  const { favorites } = useFavorites();
  const [favoritesPokemon, setFavoritesPokemon] = useState<Pokemon[]>([]);
  const [loadingFavorites, setLoadingFavorites] = useState(false);

  const {
    pokemon,
    loading,
    error,
    hasMore,
    loadMore,
    retry
  } = usePokemonList({
    searchQuery: state.search,
    sortBy: state.sort,
    typeFilter: state.type === 'all' ? '' : state.type,
    offset: (state.page - 1) * 20,
    limit: 20
  });

  useEffect(() => {
    if (state.showFavorites && favorites.length > 0) {
      setLoadingFavorites(true);
      const controller = new AbortController();
      
      Promise.all(
        favorites.map(id => api.fetchPokemon(id, controller.signal))
      )
        .then(setFavoritesPokemon)
        .catch(console.error)
        .finally(() => setLoadingFavorites(false));

      return () => controller.abort();
    } else {
      setFavoritesPokemon([]);
    }
  }, [state.showFavorites, favorites]);

  const filteredPokemon = useMemo(() => {
    if (state.showFavorites) {
      let filtered = favoritesPokemon;
      
      if (state.search) {
        filtered = filtered.filter(p =>
          p.name.toLowerCase().includes(state.search.toLowerCase())
        );
      }
      
      if (state.type !== 'all') {
        filtered = filtered.filter(p =>
          p.types?.some(t => t.type.name === state.type)
        );
      }

      if (state.sort === 'name') {
        filtered.sort((a, b) => a.name.localeCompare(b.name));
      } else {
        filtered.sort((a, b) => a.id - b.id);
      }
      
      return filtered;
    }
    
    return pokemon;
  }, [state.showFavorites, favoritesPokemon, pokemon, state.search, state.type, state.sort]);

  const isLoading = state.showFavorites ? loadingFavorites : loading;
  const hasFilters = Boolean(state.search) || state.type !== 'all';

  if (error) {
    return <ErrorMessage error={error} onRetry={retry} />;
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        {filteredPokemon.map((pokemon) => (
          <PokemonCard key={pokemon.id} pokemon={pokemon} />
        ))}
        
        {isLoading && (
          Array.from({ length: 8 }, (_, i) => (
            <PokemonSkeleton key={`skeleton-${i}`} />
          ))
        )}
      </div>

      {filteredPokemon.length === 0 && !isLoading && (
        <EmptyState 
          showFavorites={state.showFavorites} 
          hasFilters={hasFilters}
        />
      )}

      {!state.showFavorites && hasMore && filteredPokemon.length > 0 && (
        <div className="text-center mt-8">
          <button
            onClick={loadMore}
            disabled={loading}
            className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white px-8 py-3 rounded-lg font-medium transition-colors"
          >
            {loading ? 'Loading...' : 'Load More Pokemon'}
          </button>
        </div>
      )}
    </>
  );
}