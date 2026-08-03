import React, { useState } from 'react';
import { X, Star, MessageSquare, GitFork, ThumbsUp, Send, Sparkles, User, Film, Bot } from 'lucide-react';
import { Movie, Review, AlternateChange } from '../types';
import { useAuth } from '../context/AuthContext';

interface MovieModalProps {
  movie: Movie;
  onClose: () => void;
  onAddReview: (movieId: string, review: Omit<Review, 'id' | 'date' | 'likes'>) => void;
  onAddAlternateChange: (movieId: string, change: Omit<AlternateChange, 'id' | 'date' | 'upvotes'>) => void;
  onLikeReview: (movieId: string, reviewId: string) => void;
  onAnalyzeAI: (title: string, context: string) => void;
  onOpenLoreChat?: (context?: { itemTitle?: string; itemType?: 'película' | 'serie' | 'teoría' | 'final alternativo'; theoryContent?: string }) => void;
}

export const MovieModal: React.FC<MovieModalProps> = ({
  movie,
  onClose,
  onAddReview,
  onAddAlternateChange,
  onLikeReview,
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

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalAuthor = user ? `${user.displayName} (${user.username})` : (reviewAuthor.trim() || 'Cinéfilo del MCU');
    const finalBadge = user ? user.fanRank : 'Cinéfilo del MCU';

    if (!reviewTitle.trim() || !reviewContent.trim()) return;

    onAddReview(movie.id, {
      author: finalAuthor,
      authorBadge: finalBadge,
      rating: Number(reviewRating),
      title: reviewTitle.trim(),
      content: reviewContent.trim(),
    });

    setReviewTitle('');
    setReviewContent('');
  };

  const handleAlternateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalAuthor = user ? `${user.displayName} (${user.username})` : 'Cronista del Multiverso';

    if (!altTitle.trim() || !altProposalDetails.trim()) return;

    onAddAlternateChange(movie.id, {
      author: finalAuthor,
      title: altTitle.trim(),
      divergencePoint: altDivergencePoint.trim() || 'Desarrollo de la Película',
      proposalDetails: altProposalDetails.trim(),
      multiverseImpact: 'Variación en la línea temporal.',
      nexusLevel: 'Evento Nexus Crítico',
    });

    setAltTitle('');
    setAltDivergencePoint('');
    setAltProposalDetails('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-black/90 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-[#0d0202] border border-red-800/60 rounded-3xl shadow-[0_0_60px_rgba(220,38,38,0.25)] overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Banner */}
        <div className="relative h-48 md:h-64 w-full bg-black overflow-hidden shrink-0">
          <img src={movie.bannerUrl} alt={movie.title} className="w-full h-full object-cover object-center opacity-60" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0d0202] via-[#0d0202]/40 to-transparent" />

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/80 border border-red-800/50 text-white hover:bg-red-950 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Movie Title overlay */}
          <div className="absolute bottom-4 left-6 right-6 flex items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="bg-red-600 text-white font-bold px-2.5 py-0.5 rounded-full text-xs font-mono">
                  {movie.phase}
                </span>
                <span className="text-xs text-red-200 font-mono flex items-center gap-1">
                  <Film className="w-3.5 h-3.5 text-red-400" />
                  {movie.durationMinutes} min • {movie.year}
                </span>
              </div>
              <h1 className="text-2xl md:text-4xl font-black text-white font-serif">{movie.title}</h1>
            </div>

            <button
              onClick={() => onAnalyzeAI(movie.title, movie.synopsis)}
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
            <h3 className="text-xs font-mono uppercase tracking-wider text-red-400 mb-1">Sinopsis de la Película</h3>
            <p className="text-xs md:text-sm text-red-100/90 leading-relaxed">{movie.synopsis}</p>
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
              <span>Reseñas ({movie.reviews?.length || 0})</span>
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
              <span>Trama Alternativa ({movie.alternateChanges?.length || 0})</span>
            </button>
          </div>

          {/* Content */}
          {activeSubTab === 'reviews' && (
            <div className="space-y-4">
              {movie.reviews?.map((rev) => (
                <div key={rev.id} className="bg-[#140404] border border-red-900/40 rounded-2xl p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">{rev.author}</span>
                    <span className="text-xs font-bold text-amber-400">{rev.rating}/10 ★</span>
                  </div>
                  <h4 className="text-sm font-bold text-white font-serif">{rev.title}</h4>
                  <p className="text-xs text-red-100/80">{rev.content}</p>
                </div>
              ))}

              <form onSubmit={handleReviewSubmit} className="bg-[#1a0505] border border-red-800/40 rounded-2xl p-4 space-y-3">
                <input
                  type="text"
                  placeholder="Título de la reseña"
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  className="w-full bg-black border border-red-900/50 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                  required
                />
                <textarea
                  rows={2}
                  placeholder="Escribe tu reseña..."
                  value={reviewContent}
                  onChange={(e) => setReviewContent(e.target.value)}
                  className="w-full bg-black border border-red-900/50 rounded-xl p-3 text-xs text-white focus:outline-none resize-none"
                  required
                />
                <button type="submit" className="bg-red-600 text-white px-4 py-2 rounded-xl text-xs font-bold cursor-pointer">
                  Publicar Reseña
                </button>
              </form>
            </div>
          )}

          {activeSubTab === 'alternate' && (
            <div className="space-y-4">
              {movie.alternateChanges?.map((alt) => (
                <div key={alt.id} className="bg-[#140404] border border-red-900/40 rounded-2xl p-4 space-y-2">
                  <h4 className="text-sm font-bold text-red-400 font-serif">{alt.title}</h4>
                  <p className="text-xs text-red-100/90">{alt.proposalDetails}</p>
                </div>
              ))}

              <form onSubmit={handleAlternateSubmit} className="bg-[#1a0505] border border-red-800/40 rounded-2xl p-4 space-y-3">
                <input
                  type="text"
                  placeholder="Título de la propuesta"
                  value={altTitle}
                  onChange={(e) => setAltTitle(e.target.value)}
                  className="w-full bg-black border border-red-900/50 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                  required
                />
                <textarea
                  rows={2}
                  placeholder="Detalles de la propuesta..."
                  value={altProposalDetails}
                  onChange={(e) => setAltProposalDetails(e.target.value)}
                  className="w-full bg-black border border-red-900/50 rounded-xl p-3 text-xs text-white focus:outline-none resize-none"
                  required
                />
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  {onOpenLoreChat && (
                    <button
                      type="button"
                      onClick={() =>
                        onOpenLoreChat({
                          itemTitle: movie.title,
                          itemType: 'final alternativo',
                          theoryContent: `${altTitle}: ${altProposalDetails}`,
                        })
                      }
                      className="bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 font-bold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer transition-all"
                    >
                      <Bot className="w-3.5 h-3.5 text-amber-400" />
                      <span>¿Pasó en Cómics? Preguntar a IA</span>
                    </button>
                  )}
                  <button type="submit" className="bg-red-600 text-white px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ml-auto">
                    Enviar Propuesta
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
