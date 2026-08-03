import React from 'react';
import { X, Sparkles, ShieldAlert, Cpu, Quote } from 'lucide-react';

interface AIWatcherModalProps {
  movieTitle: string;
  proposalText: string;
  analysisData: {
    analysis: string;
    divergenceScore: number;
    stabilityRating: string;
    canonicalImpact: string;
    watcherQuote: string;
  } | null;
  loading: boolean;
  error: string | null;
  onClose: () => void;
}

export const AIWatcherModal: React.FC<AIWatcherModalProps> = ({
  movieTitle,
  proposalText,
  analysisData,
  loading,
  error,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-[#0c0202] border-2 border-red-600/60 rounded-3xl p-6 md:p-8 shadow-[0_0_60px_rgba(220,38,38,0.25)] space-y-6">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 bg-black border border-red-800/50 text-red-200 hover:text-white hover:border-red-500 p-2 rounded-full transition-all cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 border-b border-red-800/40 pb-4">
          <div className="w-12 h-12 rounded-2xl bg-red-950/80 border border-red-700/60 flex items-center justify-center text-red-500">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h3 className="text-xl font-extrabold text-white font-serif">
              Análisis de <span className="text-red-500">El Observador</span>
            </h3>
            <p className="text-xs text-red-300 font-mono">
              Evaluación para: <strong className="text-amber-300">{movieTitle}</strong>
            </p>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-12 space-y-4">
            <Cpu className="w-10 h-10 text-red-500 animate-spin mx-auto" />
            <p className="text-sm font-mono text-red-200 animate-pulse">
              Consultando y evaluando la propuesta...
            </p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-950/80 border border-red-500/60 p-4 rounded-2xl text-xs text-red-200 space-y-2">
            <p className="font-bold">Error en la simulación:</p>
            <p>{error}</p>
          </div>
        )}

        {/* Content Result */}
        {!loading && analysisData && (
          <div className="space-y-6">
            {/* Proposal Recap */}
            <div className="bg-[#140404] p-3.5 rounded-2xl border border-red-900/40 text-xs space-y-1">
              <span className="text-[10px] font-mono text-red-400 uppercase">Propuesta Evaluada:</span>
              <p className="text-gray-300 line-clamp-2 italic">"{proposalText}"</p>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-[#140404] p-3 rounded-2xl border border-red-800/40 text-center space-y-1">
                <span className="text-[10px] font-mono text-red-300 block">Desviación</span>
                <span className="text-2xl font-black text-amber-400 font-mono">
                  {analysisData.divergenceScore}%
                </span>
              </div>

              <div className="bg-[#140404] p-3 rounded-2xl border border-red-800/40 text-center space-y-1">
                <span className="text-[10px] font-mono text-red-300 block">Estabilidad</span>
                <span className="text-xs font-bold text-emerald-400 font-mono block truncate">
                  {analysisData.stabilityRating}
                </span>
              </div>

              <div className="bg-[#140404] p-3 rounded-2xl border border-red-800/40 text-center space-y-1">
                <span className="text-[10px] font-mono text-red-300 block">Impacto Canónico</span>
                <span className="text-xs font-bold text-red-300 font-mono block truncate">
                  {analysisData.canonicalImpact}
                </span>
              </div>
            </div>

            {/* Watcher Quote */}
            {analysisData.watcherQuote && (
              <div className="bg-red-950/40 border border-red-800/50 p-4 rounded-2xl relative text-xs text-red-100 font-serif space-y-1">
                <Quote className="w-5 h-5 text-red-500/40 absolute top-2 right-2" />
                <p className="italic">"{analysisData.watcherQuote}"</p>
                <span className="text-[10px] font-mono text-red-400 block text-right">— El Observador</span>
              </div>
            )}

            {/* AI Text Analysis */}
            <div className="bg-[#140404] p-4 rounded-2xl border border-red-900/40 space-y-2">
              <h4 className="text-xs font-bold text-red-400 font-mono uppercase tracking-wider flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-red-500" />
                Dictamen
              </h4>
              <p className="text-xs text-gray-200 leading-relaxed">
                {analysisData.analysis}
              </p>
            </div>
          </div>
        )}

        <div className="flex justify-end pt-2">
          <button
            onClick={onClose}
            className="bg-red-600 hover:bg-red-500 text-white font-bold px-5 py-2 rounded-xl text-xs cursor-pointer transition-all"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
};
