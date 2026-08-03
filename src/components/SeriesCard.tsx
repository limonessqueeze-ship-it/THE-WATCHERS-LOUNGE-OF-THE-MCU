import React from 'react';
import { Series } from '../types';
import { Tv, Star, Clock } from 'lucide-react';

interface SeriesCardProps {
  series: Series;
  onSelectSeries: (series: Series) => void;
}

export const SeriesCard: React.FC<SeriesCardProps> = ({ series, onSelectSeries }) => {
  return (
    <div
      onClick={() => onSelectSeries(series)}
      className="group bg-[#0d0303] border border-red-900/40 hover:border-red-600 rounded-3xl overflow-hidden shadow-xl transition-all duration-300 hover:-translate-y-1.5 cursor-pointer flex flex-col justify-between"
    >
      <div className="relative aspect-[2/3] overflow-hidden bg-black">
        <img
          src={series.posterUrl}
          alt={series.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d0303] via-transparent to-transparent opacity-90" />

        <div className="absolute top-3 left-3 bg-red-950/90 border border-red-700/60 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-mono text-red-300">
          {series.phase}
        </div>

        <div className="absolute top-3 right-3 bg-black/80 border border-amber-500/50 backdrop-blur-md px-2 py-1 rounded-full text-[10px] font-mono text-amber-400 font-bold flex items-center gap-1">
          <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
          <span>{series.rating}</span>
        </div>
      </div>

      <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-base font-bold text-white group-hover:text-red-400 transition-colors font-serif leading-snug">
            {series.title}
          </h3>
          <p className="text-[11px] text-red-300/70 font-mono mt-0.5">{series.year} • {series.platform}</p>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-red-900/30 text-[11px] text-gray-400 font-mono">
          <span className="flex items-center gap-1">
            <Tv className="w-3 h-3 text-red-400" />
            {series.seasons} Temp ({series.episodesCount} Ep)
          </span>
          <span className="text-red-400 font-semibold">{series.saga}</span>
        </div>
      </div>
    </div>
  );
};
