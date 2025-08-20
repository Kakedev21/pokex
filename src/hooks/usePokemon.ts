import { useState, useEffect, useCallback, useMemo } from 'react';
import { Pokemon, PokemonListResponse } from '@/types/pokemon';
import { api } from '@/services/api';

interface UsePokemonListProps {
  searchQuery?: string;
  sortBy?: string;
  typeFilter?: string;
  offset?: number;
  limit?: number;
}

interface UsePokemonListResult {
  pokemon: Pokemon[];
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  totalCount: number;
  loadMore: () => void;
  retry: () => void;
}

export function usePokemonList({
  searchQuery = '',
  sortBy = 'id',
  typeFilter = '',
  offset = 0,
  limit = 20
}: UsePokemonListProps = {}): UsePokemonListResult {
  const [pokemon, setPokemon] = useState<Pokemon[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [currentOffset, setCurrentOffset] = useState(offset);

  const fetchPokemon = useCallback(async (resetList = false) => {
    console.log('📡 Fetching Pokemon...');
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    try {
      const actualOffset = resetList ? 0 : currentOffset;
      const fetchLimit = 150; 
      const response = await api.fetchPokemonList(actualOffset, fetchLimit, controller.signal);
      
      const pokemonDetails = await api.fetchMultiplePokemon(
        response.results.map(p => p.name),
        controller.signal
      );

      setPokemon(prev => resetList ? pokemonDetails : [...prev, ...pokemonDetails]);
      setTotalCount(response.count);
      setHasMore(response.next !== null);
      setCurrentOffset(actualOffset + fetchLimit);
    } catch (err) {
      if (err instanceof Error && err.name !== 'AbortError') {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }

    return () => controller.abort();
  }, [currentOffset, limit]);

  useEffect(() => {
    fetchPokemon(true);
  }, []); 

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      fetchPokemon(false);
    }
  }, [loading, hasMore, fetchPokemon]);

  const retry = useCallback(() => {
    fetchPokemon(true);
  }, [fetchPokemon]);

  const filteredPokemon = useMemo(() => {
    console.log('🎯 Filtering Pokemon:', { searchQuery, totalPokemon: pokemon.length });
    let filtered = pokemon;

    if (searchQuery) {
      console.log('🔍 Applying search filter:', searchQuery);
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
      console.log('✅ Filtered results:', filtered.length);
    }

    if (typeFilter && typeFilter !== 'all') {
      filtered = filtered.filter(p =>
        p.types?.some(t => t.type.name === typeFilter)
      );
    }

    if (sortBy === 'name') {
      filtered.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'id') {
      filtered.sort((a, b) => a.id - b.id);
    }

    return filtered;
  }, [pokemon, searchQuery, typeFilter, sortBy]);

  return {
    pokemon: filteredPokemon,
    loading,
    error,
    hasMore,
    totalCount,
    loadMore,
    retry
  };
}

export function usePokemonDetail(id: string | number) {
  const [pokemon, setPokemon] = useState<Pokemon | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    const controller = new AbortController();
    
    const fetchPokemonDetail = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const data = await api.fetchPokemon(id, controller.signal);
        setPokemon(data);
      } catch (err) {
        if (err instanceof Error && err.name !== 'AbortError') {
          setError(err.message);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchPokemonDetail();

    return () => controller.abort();
  }, [id]);

  const retry = useCallback(() => {
    if (id) {
      const controller = new AbortController();
      
      const fetchPokemonDetail = async () => {
        setLoading(true);
        setError(null);
        
        try {
          const data = await api.fetchPokemon(id, controller.signal);
          setPokemon(data);
        } catch (err) {
          if (err instanceof Error && err.name !== 'AbortError') {
            setError(err.message);
          }
        } finally {
          setLoading(false);
        }
      };

      fetchPokemonDetail();
    }
  }, [id]);

  return { pokemon, loading, error, retry };
}