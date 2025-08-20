'use client';

import { usePokemonDetail } from '@/hooks/usePokemon';
import { useFavorites } from '@/hooks/useFavorites';
import Link from 'next/link';
import { useParams } from 'next/navigation';

function typeColor(type: string): string {
  const colors: Record<string, string> = {
    normal: 'bg-gray-400',
    fire: 'bg-red-500',
    water: 'bg-blue-500',
    electric: 'bg-yellow-500',
    grass: 'bg-green-500',
    ice: 'bg-blue-300',
    fighting: 'bg-red-700',
    poison: 'bg-purple-500',
    ground: 'bg-yellow-600',
    flying: 'bg-indigo-400',
    psychic: 'bg-pink-500',
    bug: 'bg-green-400',
    rock: 'bg-yellow-800',
    ghost: 'bg-purple-700',
    dragon: 'bg-indigo-700',
    dark: 'bg-gray-800',
    steel: 'bg-gray-500',
    fairy: 'bg-pink-300',
  };
  return colors[type] || 'bg-gray-400';
}

function DetailSkeleton() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 animate-pulse">
      <div className="bg-white rounded-lg shadow-lg p-8">
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex-shrink-0">
            <div className="w-80 h-80 bg-gray-300 rounded-lg mb-4"></div>
            <div className="w-32 h-12 bg-gray-300 rounded mx-auto"></div>
          </div>
          <div className="flex-1">
            <div className="w-64 h-10 bg-gray-300 rounded mb-4"></div>
            <div className="w-24 h-6 bg-gray-300 rounded mb-6"></div>
            <div className="space-y-4">
              <div className="w-full h-20 bg-gray-300 rounded"></div>
              <div className="w-full h-40 bg-gray-300 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PokemonDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const { pokemon, loading, error, retry } = usePokemonDetail(id);
  const { toggleFavorite, isFavorite } = useFavorites();

  if (loading) {
    return <DetailSkeleton />;
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center py-12">
          <div className="text-red-600 text-xl mb-4">
            ⚠️ {error}
          </div>
          <div className="space-x-4">
            <button
              onClick={retry}
              className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              Try Again
            </button>
            <Link
              href="/"
              className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-3 rounded-lg font-medium transition-colors inline-block"
            >
              Back to List
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!pokemon) {
    return null;
  }

  const imageUrl = pokemon.sprites?.other?.['official-artwork']?.front_default || 
                   pokemon.sprites?.front_default || 
                   '/pokemon-placeholder.svg';

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <Link 
          href="/" 
          className="inline-flex items-center text-blue-600 hover:text-blue-800 mb-6 font-medium"
        >
          ← Back to Pokemon List
        </Link>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
          <div className="flex flex-col lg:flex-row gap-8">
            <div className="flex-shrink-0 text-center">
              <img
                src={imageUrl}
                alt={pokemon.name}
                className="w-80 h-80 object-contain mx-auto mb-4"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = '/pokemon-placeholder.svg';
                }}
              />
              <button
                onClick={() => toggleFavorite(pokemon.id)}
                className="bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 px-6 py-3 rounded-lg font-medium transition-colors text-gray-900 dark:text-white"
              >
                {isFavorite(pokemon.id) ? '❤️ Remove from Favorites' : '🤍 Add to Favorites'}
              </button>
            </div>

            <div className="flex-1">
              <div className="mb-6">
                <h1 className="text-4xl font-bold capitalize text-gray-900 dark:text-white mb-2">
                  {pokemon.name}
                </h1>
                <p className="text-xl text-gray-500 dark:text-gray-400">
                  #{pokemon.id.toString().padStart(3, '0')}
                </p>
              </div>

              {pokemon.types && (
                <div className="mb-6">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Types</h2>
                  <div className="flex gap-3">
                    {pokemon.types.map((type) => (
                      <span
                        key={type.type.name}
                        className={`px-4 py-2 rounded-full text-white font-medium ${typeColor(type.type.name)}`}
                      >
                        {type.type.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-3">Physical Stats</h2>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Height:</span>
                      <span className="font-medium">{pokemon.height ? `${pokemon.height / 10} m` : 'Unknown'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Weight:</span>
                      <span className="font-medium">{pokemon.weight ? `${pokemon.weight / 10} kg` : 'Unknown'}</span>
                    </div>
                  </div>
                </div>

                {pokemon.abilities && (
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900 mb-3">Abilities</h2>
                    <div className="space-y-2">
                      {pokemon.abilities.map((ability, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <span className="capitalize font-medium">
                            {ability.ability.name.replace('-', ' ')}
                          </span>
                          {ability.is_hidden && (
                            <span className="bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded">
                              Hidden
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {pokemon.stats && (
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Base Stats</h2>
                  <div className="space-y-4">
                    {pokemon.stats.map((stat) => (
                      <div key={stat.stat.name}>
                        <div className="flex justify-between mb-1">
                          <span className="capitalize text-gray-600">
                            {stat.stat.name.replace('-', ' ')}
                          </span>
                          <span className="font-medium">{stat.base_stat}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-500 h-2 rounded-full transition-all duration-500"
                            style={{ width: `${Math.min((stat.base_stat / 255) * 100, 100)}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}