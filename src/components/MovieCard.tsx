import React from 'react';
import { Movie } from '../types';

interface MovieCardProps {
  movie: Movie;
  onSelectMovie: (movie: Movie) => void;
}

export const MovieCard: React.FC<MovieCardProps> = ({ movie, onSelectMovie }) => {
  return (
    <div
      onClick={() => onSelectMovie(movie)}
      className="group bg-[#0d0303] border border-red-900/40 hover:border-red-600 rounded-3xl overflow-hidden shadow-xl transition-all duration-300 hover:-translate-y-2 cursor-pointer flex flex-col justify-between"
    >
      <div className="relative aspect-[2/3] overflow-hidden bg-black">
        <img
          src={movie.posterUrl}
          alt={movie.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80 group-hover:opacity-60 transition-opacity" />

        <div className="absolute top-3 right-3 bg-black/80 border border-red-700/60 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-mono text-amber-300 font-bold">
          {movie.year}
        </div>
      </div>

      <div className="p-4 bg-gradient-to-b from-[#0d0303] to-[#120404]">
        <h3 className="text-base font-extrabold text-white group-hover:text-red-400 transition-colors font-serif text-center leading-snug">
          {movie.title}
        </h3>
      </div>
    </div>
  );
};
