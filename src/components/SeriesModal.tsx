import React, { useState } from 'react';
import { X, Star, MessageSquare, GitFork, ThumbsUp, Send, Sparkles, User, Tv, Bot } from 'lucide-react';
import { Series, Review, AlternateChange } from '../types';
import { useAuth } from '../context/AuthContext';

interface SeriesModalProps {
  series: Series;
  onClose: () => void;
  onAddReview: (seriesId: string, review: Omit<Review, 'id' | 'date' | 'likes'>) => void;
  onAddAlternateChange: (seriesId: string, change: Omit<AlternateChange, 'id' | 'date' | 'upvotes'>) => void;
  onLikeReview: (seriesId: string, reviewId: string) => void;
  onUpvoteChange: (seriesId: string, changeId: string) => void;
  onAnalyzeAI: (title: string, context: string) => void;
  onOpenLoreChat?: (context?: { itemTitle?: string; itemType?: 'película' | 'serie' | 'teoría' | 'final alternativo'; theoryContent?: string }) => void;
}

export const SeriesModal: React.FC<SeriesModalProps> = ({
  series,
  onClose,
  onAddReview,
  onAddAlternateChange,
  onLikeReview,
  onUpvoteChange,
  onAnalyzeAI,
  onOpenLoreChat,
}) => {
  const { user } = useAuth();
  const [activeSubTab, setActiveSubTab] = useState<'reviews' | 'alternate'>('reviews');

  // Review Form
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewContent, setReviewContent] = useState('');
  const [reviewRating, setReviewRating] = useState('10');
  const [reviewAuthor, setReviewAuthor] = useState('');

  // Alternate Change Form
  const [altTitle, setAltTitle] = useState('');
  const [altDivergencePoint, setAltDivergencePoint] = useState('');
  const [altProposalDetails, setAltProposalDetails] = useState('');
  const [altMultiverseImpact, setAltMultiverseImpact] = useState('');
  const [altNexusLevel, setAltNexusLevel] = useState<AlternateChange['nexusLevel']>('Evento Nexus Crítico');
  const [altAuthor, setAltAuthor] = useState('');

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalAuthor = user ? `${user.displayName} (${user.username})` : (reviewAuthor.trim() || 'Agente de la AVT');
    const finalBadge = user ? user.fanRank : 'Agente de la AVT';
    const finalAvatar = user ? user.avatarUrl : undefined;

    if (!reviewTitle.trim() || !reviewContent.trim()) return;

    onAddReview(series.id, {
      author: finalAuthor,
      authorBadge: finalBadge,
      authorAvatar: finalAvatar,
      rating: Number(reviewRating),
      title: reviewTitle.trim(),
      content: reviewContent.trim(),
    });

    setReviewTitle('');
    setReviewContent('');
  };

  const handleAlternateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalAuthor = user ? `${user.displayName} (${user.username})` : (altAuthor.trim() || 'Cronista Multiversal');
    const finalBadge = user ? user.fanRank : 'Cronista Multiversal';

    if (!altTitle.trim() || !altProposalDetails.trim()) return;

    onAddAlternateChange(series.id, {
      author: finalAuthor,
      authorBadge: finalBadge,
      title: altTitle.trim(),
      divergencePoint: altDivergencePoint.trim() || 'Desarrollo de la Serie',
      proposalDetails: altProposalDetails.trim(),
      multiverseImpact: altMultiverseImpact.trim() || 'Desestabilización leve.',
      nexusLevel: altNexusLevel,
    });

    setAltTitle('');
    setAltDivergencePoint('');
    setAltProposalDetails('');
    setAltMultiverseImpact('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-black/90 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-[#0d0202] border border-red-800/60 rounded-3xl shadow-[0_0_60px_rgba(220,38,38,0.25)] overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Banner */}
        <div className="relative h-48 md:h-64 w-full bg-black overflow-hidden shrink-0">
          <img src={series.bannerUrl} alt={series.title} className="w-full h-full object-cover object-center opacity-60" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0d0202] via-[#0d0202]/40 to-transparent" />

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/80 border border-red-800/50 text-white hover:bg-red-950 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Series Title overlay */}
          <div className="absolute bottom-4 left-6 right-6 flex items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="bg-red-600 text-white font-bold px-2.5 py-0.5 rounded-full text-xs font-mono">
                  {series.phase}
                </span>
                <span className="text-xs text-red-200 font-mono flex items-center gap-1">
                  <Tv className="w-3.5 h-3.5 text-red-400" />
                  {series.seasons} Temp ({series.episodesCount} Ep)
                </span>
              </div>
              <h1 className="text-2xl md:text-4xl font-black text-white font-serif">{series.title}</h1>
            </div>

            <button
              onClick={() => onAnalyzeAI(series.title, series.synopsis)}
              className="bg-gradient-to-r from-red-600 to-red-800 hover:from-red-500 hover:to-red-700 text-white px-4 py-2 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-red-900/40 transition-all cursor-pointer shrink-0"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Análisis con IA</span>
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6 overflow-y-auto custom-scrollbar flex-1">
          {/* Synopsis */}
          <div className="bg-[#140404] border border-red-900/40 rounded-2xl p-4">
            <h3 className="text-xs font-mono uppercase tracking-wider text-red-400 mb-1">Sinopsis de la Serie</h3>
            <p className="text-xs md:text-sm text-red-100/90 leading-relaxed">{series.synopsis}</p>
          </div>

          {/* Sub-tabs */}
          <div className="flex bg-[#140404] p-1 rounded-2xl border border-red-900/40">
            <button
              onClick={() => setActiveSubTab('reviews')}
              className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
                activeSubTab === 'reviews'
                  ? 'bg-red-600 text-white shadow-md shadow-red-900/30'
                  : 'text-red-200 hover:text-white'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              <span>Reseñas de la Comunidad ({series.reviews.length})</span>
            </button>

            <button
              onClick={() => setActiveSubTab('alternate')}
              className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
                activeSubTab === 'alternate'
                  ? 'bg-red-600 text-white shadow-md shadow-red-900/30'
                  : 'text-red-200 hover:text-white'
              }`}
            >
              <GitFork className="w-4 h-4" />
              <span>Trama Alternativa ({series.alternateChanges.length})</span>
            </button>
          </div>

          {/* Reviews Content */}
          {activeSubTab === 'reviews' && (
            <div className="space-y-6">
              <div className="space-y-4">
                {series.reviews.map((rev) => (
                  <div key={rev.id} className="bg-[#140404] border border-red-900/40 rounded-2xl p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {rev.authorAvatar ? (
                          <img src={rev.authorAvatar} alt={rev.author} className="w-7 h-7 rounded-lg object-cover" />
                        ) : (
                          <User className="w-4 h-4 text-red-400" />
                        )}
                        <div>
                          <p className="text-xs font-bold text-white">{rev.author}</p>
                          <span className="text-[10px] text-red-400 font-mono">{rev.authorBadge}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded-lg text-amber-400 font-bold text-xs">
                        <Star className="w-3.5 h-3.5 fill-amber-400" />
                        <span>{rev.rating}/10</span>
                      </div>
                    </div>

                    <h4 className="text-sm font-bold text-white font-serif">{rev.title}</h4>
                    <p className="text-xs text-red-100/80 leading-relaxed">{rev.content}</p>

                    <div className="pt-2 flex items-center justify-between text-xs text-red-400 border-t border-red-900/30">
                      <span>{rev.date}</span>
                      <button
                        onClick={() => onLikeReview(series.id, rev.id)}
                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                          rev.userLiked ? 'text-amber-400 bg-amber-500/10 font-bold' : 'hover:text-amber-300'
                        }`}
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        <span>{rev.likes}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Review Form */}
              <form onSubmit={handleReviewSubmit} className="bg-[#1a0505] border border-red-800/40 rounded-2xl p-5 space-y-4">
                <h4 className="text-xs font-bold font-mono text-red-400 uppercase tracking-wider">Escribir una Reseña</h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {!user && (
                    <div>
                      <label className="block text-xs font-mono text-red-300 mb-1">Tu Nombre</label>
                      <input
                        type="text"
                        placeholder="Ej. Agente_Chronos"
                        value={reviewAuthor}
                        onChange={(e) => setReviewAuthor(e.target.value)}
                        className="w-full bg-black border border-red-900/50 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-mono text-red-300 mb-1">Calificación (1 al 10)</label>
                    <select
                      value={reviewRating}
                      onChange={(e) => setReviewRating(e.target.value)}
                      className="w-full bg-black border border-red-900/50 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
                    >
                      {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((num) => (
                        <option key={num} value={num}>
                          {num} - {num >= 9 ? 'Excelente' : num >= 7 ? 'Buena' : 'Regular'}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono text-red-300 mb-1">Título de la Reseña</label>
                  <input
                    type="text"
                    required
                    placeholder="Frase resumen"
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    className="w-full bg-black border border-red-900/50 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-red-300 mb-1">Opinión Detallada</label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Escribe tu análisis..."
                    value={reviewContent}
                    onChange={(e) => setReviewContent(e.target.value)}
                    className="w-full bg-black border border-red-900/50 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-red-500 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="bg-red-600 hover:bg-red-500 text-white font-bold px-5 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-md shadow-red-900/30 transition-all cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Publicar Reseña</span>
                </button>
              </form>
            </div>
          )}

          {/* Alternate Content */}
          {activeSubTab === 'alternate' && (
            <div className="space-y-6">
              <div className="space-y-4">
                {series.alternateChanges.map((alt) => (
                  <div key={alt.id} className="bg-[#140404] border border-red-900/40 rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">{alt.author}</span>
                      <span className="text-[10px] bg-red-950 text-red-300 px-2 py-0.5 rounded-full border border-red-800/40 font-mono">
                        {alt.nexusLevel}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-red-400 font-serif">{alt.title}</h4>
                    <p className="text-xs text-red-100/90 leading-relaxed">{alt.proposalDetails}</p>

                    <div className="bg-black p-2.5 rounded-xl text-[11px] text-red-300 font-mono border border-red-900/30">
                      <span className="text-amber-400 font-bold">Punto de Divergencia:</span> {alt.divergencePoint}
                    </div>
                  </div>
                ))}
              </div>

              {/* Form */}
              <form onSubmit={handleAlternateSubmit} className="bg-[#1a0505] border border-red-800/40 rounded-2xl p-5 space-y-4">
                <h4 className="text-xs font-bold font-mono text-red-400 uppercase tracking-wider">Proponer Cambios de Trama</h4>

                <div>
                  <label className="block text-xs font-mono text-red-300 mb-1">Título de la Modificación</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Trama alternativa"
                    value={altTitle}
                    onChange={(e) => setAltTitle(e.target.value)}
                    className="w-full bg-black border border-red-900/50 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-red-300 mb-1">Detalles</label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Describe los cambios..."
                    value={altProposalDetails}
                    onChange={(e) => setAltProposalDetails(e.target.value)}
                    className="w-full bg-black border border-red-900/50 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-red-500 resize-none"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  {onOpenLoreChat && (
                    <button
                      type="button"
                      onClick={() =>
                        onOpenLoreChat({
                          itemTitle: series.title,
                          itemType: 'final alternativo',
                          theoryContent: `${altTitle}: ${altProposalDetails}`,
                        })
                      }
                      className="bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer transition-all"
                    >
                      <Bot className="w-3.5 h-3.5 text-amber-400" />
                      <span>¿Pasó en los Cómics? Preguntar a IA</span>
                    </button>
                  )}

                  <button
                    type="submit"
                    className="bg-red-600 hover:bg-red-500 text-white font-bold px-5 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-md shadow-red-900/30 transition-all cursor-pointer ml-auto"
                  >
                    <GitFork className="w-3.5 h-3.5" />
                    <span>Enviar Trama</span>
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
