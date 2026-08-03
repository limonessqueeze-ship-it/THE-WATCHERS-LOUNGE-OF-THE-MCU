import React, { useState } from 'react';
import { Movie } from '../types';
import { MovieCard } from './MovieCard';
import { Film, Filter, Clapperboard } from 'lucide-react';

interface MoviesGridProps {
  moviesList: Movie[];
  onSelectMovie: (movie: Movie) => void;
  searchQuery: string;
}

export const MoviesGrid: React.FC<MoviesGridProps> = ({ moviesList, onSelectMovie, searchQuery }) => {
  const [selectedPhase, setSelectedPhase] = useState<string>('Todas');

  const phases = ['Todas', 'Fase 1', 'Fase 2', 'Fase 3', 'Fase 4', 'Fase 5', 'Fase 6'];

  const filteredMovies = moviesList.filter((m) => {
    const matchesSearch =
      m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.synopsis.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.keyCharacters.some((c) => c.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesPhase = selectedPhase === 'Todas' || m.phase.includes(selectedPhase);

    return matchesSearch && matchesPhase;
  });

  return (
    <div className="space-y-6">
      {/* Filters Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#0a0202] p-4 rounded-2xl border border-red-900/40">
        <div className="flex items-center gap-2">
          <Film className="w-5 h-5 text-red-500" />
          <h2 className="text-lg font-bold text-white font-serif">Catálogo de Películas MCU</h2>
          <span className="text-xs text-red-300 font-mono bg-red-950/80 px-2.5 py-0.5 rounded-full border border-red-800/40">
            {filteredMovies.length} registradas
          </span>
        </div>

        {/* Phase Filter Buttons */}
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          <Filter className="w-4 h-4 text-red-500 shrink-0" />
          {phases.map((phase) => (
            <button
              key={phase}
              onClick={() => setSelectedPhase(phase)}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono transition-all shrink-0 cursor-pointer ${
                selectedPhase === phase
                  ? 'bg-red-600 text-white font-bold shadow-md shadow-red-900/40'
                  : 'bg-[#120404] text-red-200 hover:text-white hover:bg-red-950/50 border border-red-900/30'
              }`}
            >
              {phase}
            </button>
          ))}
        </div>
      </div>

      {/* Grid or Blank Empty State */}
      {filteredMovies.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredMovies.map((m) => (
            <MovieCard key={m.id} movie={m} onSelectMovie={onSelectMovie} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-[#080202] border border-red-900/30 rounded-3xl space-y-3">
          <Clapperboard className="w-12 h-12 text-red-600/40 mx-auto" />
          <p className="text-base font-bold text-white">Espacio de Películas (En Blanco)</p>
          <p className="text-xs text-red-300/70 max-w-md mx-auto">
            No hay películas registradas para {selectedPhase !== 'Todas' ? selectedPhase : 'esta categoría'}. Listo para agregar nuevos títulos.
          </p>
        </div>
      )}
    </div>
  );
};
