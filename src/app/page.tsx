'use client';

import { Suspense } from 'react';
import { SearchFilters } from '@/components/SearchFilters';
import { PokemonList } from '@/components/PokemonList';
import { ThemeToggle } from '@/components/ThemeToggle';

function SearchContent() {
  return (
    <>
      <SearchFilters />
      <PokemonList />
    </>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <header className="text-center mb-8 relative">
          <div className="absolute top-0 right-0">
            <ThemeToggle />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Pokemon Explorer
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Discover and explore your favorite Pokemon
          </p>
        </header>
        
        <Suspense fallback={<div className="flex justify-center items-center py-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div></div>}>
          <SearchContent />
        </Suspense>
      </div>
    </div>
  );
}
