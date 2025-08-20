import { Pokemon, PokemonListResponse } from '@/types/pokemon';

const BASE_URL = 'https://pokeapi.co/api/v2';

export class APIError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'APIError';
  }
}

export const api = {
  async fetchPokemonList(
    offset = 0,
    limit = 20,
    signal?: AbortSignal
  ): Promise<PokemonListResponse> {
    const response = await fetch(
      `${BASE_URL}/pokemon?offset=${offset}&limit=${limit}`,
      { signal }
    );
    
    if (!response.ok) {
      throw new APIError(response.status, 'Failed to fetch Pokemon list');
    }
    
    return response.json();
  },

  async fetchPokemon(idOrName: string | number, signal?: AbortSignal): Promise<Pokemon> {
    const response = await fetch(`${BASE_URL}/pokemon/${idOrName}`, { signal });
    
    if (!response.ok) {
      throw new APIError(response.status, `Failed to fetch Pokemon: ${idOrName}`);
    }
    
    const pokemon = await response.json();
    return {
      ...pokemon,
      id: pokemon.id,
      name: pokemon.name,
      url: `${BASE_URL}/pokemon/${pokemon.id}`,
    };
  },

  async fetchMultiplePokemon(
    names: string[],
    signal?: AbortSignal
  ): Promise<Pokemon[]> {
    const promises = names.map(name => this.fetchPokemon(name, signal));
    return Promise.all(promises);
  },

  extractIdFromUrl(url: string): number {
    const matches = url.match(/\/pokemon\/(\d+)\//);
    return matches ? parseInt(matches[1], 10) : 0;
  }
};