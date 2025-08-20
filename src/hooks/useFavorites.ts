import { useState, useEffect, useCallback } from 'react';

const FAVORITES_KEY = 'pokemon-favorites';

export function useFavorites() {
  const [favorites, setFavorites] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(FAVORITES_KEY);
      if (stored) {
        setFavorites(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Failed to load favorites from localStorage:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const saveFavorites = useCallback((newFavorites: number[]) => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(newFavorites));
      setFavorites(newFavorites);
    } catch (error) {
      console.error('Failed to save favorites to localStorage:', error);
    }
  }, []);

  const addFavorite = useCallback((pokemonId: number) => {
    setFavorites(prev => {
      const newFavorites = [...prev, pokemonId];
      saveFavorites(newFavorites);
      return newFavorites;
    });
  }, [saveFavorites]);

  const removeFavorite = useCallback((pokemonId: number) => {
    setFavorites(prev => {
      const newFavorites = prev.filter(id => id !== pokemonId);
      saveFavorites(newFavorites);
      return newFavorites;
    });
  }, [saveFavorites]);

  const toggleFavorite = useCallback((pokemonId: number) => {
    setFavorites(prev => {
      const isFavorite = prev.includes(pokemonId);
      const newFavorites = isFavorite
        ? prev.filter(id => id !== pokemonId)
        : [...prev, pokemonId];
      
      setTimeout(() => {
        try {
          localStorage.setItem(FAVORITES_KEY, JSON.stringify(newFavorites));
        } catch (error) {
          console.error('Failed to save favorites to localStorage:', error);
          // Revert on error
          setFavorites(prev);
        }
      }, 0);
      
      return newFavorites;
    });
  }, []);

  const isFavorite = useCallback((pokemonId: number) => {
    return favorites.includes(pokemonId);
  }, [favorites]);

  return {
    favorites,
    loading,
    addFavorite,
    removeFavorite,
    toggleFavorite,
    isFavorite
  };
}