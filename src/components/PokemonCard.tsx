import { Pokemon } from '@/types/pokemon';
import { useFavorites } from '@/hooks/useFavorites';
import Link from 'next/link';

interface PokemonCardProps {
  pokemon: Pokemon;
}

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

export function PokemonCard({ pokemon }: PokemonCardProps) {
  const { toggleFavorite, isFavorite } = useFavorites();
  
  const imageUrl = pokemon.sprites?.other?.['official-artwork']?.front_default || 
                   pokemon.sprites?.front_default || 
                   '/pokemon-placeholder.svg';

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    toggleFavorite(pokemon.id);
  };

  return (
    <Link href={`/pokemon/${pokemon.id}`}>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 relative">
        <button
          onClick={handleFavoriteClick}
          className="absolute top-2 right-2 text-2xl hover:scale-110 transition-transform"
          aria-label={isFavorite(pokemon.id) ? 'Remove from favorites' : 'Add to favorites'}
        >
          {isFavorite(pokemon.id) ? '❤️' : '🤍'}
        </button>
        
        <div className="flex flex-col items-center">
          <div className="w-32 h-32 mb-4 relative">
            <img
              src={imageUrl}
              alt={pokemon.name}
              className="w-full h-full object-contain"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src = '/pokemon-placeholder.svg';
              }}
            />
          </div>
          
          <h3 className="text-xl font-semibold capitalize mb-2 text-gray-900 dark:text-white">
            {pokemon.name}
          </h3>
          
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
            #{pokemon.id.toString().padStart(3, '0')}
          </p>
          
          {pokemon.types && (
            <div className="flex gap-2 flex-wrap justify-center">
              {pokemon.types.map((type) => (
                <span
                  key={type.type.name}
                  className={`px-3 py-1 rounded-full text-white text-sm font-medium ${typeColor(type.type.name)}`}
                >
                  {type.type.name}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}