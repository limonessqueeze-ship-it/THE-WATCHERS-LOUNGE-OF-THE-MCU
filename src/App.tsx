import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AuthModal } from './components/AuthModal';
import { UserProfileModal } from './components/UserProfileModal';
import { Navbar } from './components/Navbar';
import { SeriesGrid } from './components/SeriesGrid';
import { SeriesModal } from './components/SeriesModal';
import { MoviesGrid } from './components/MoviesGrid';
import { MovieModal } from './components/MovieModal';
import { TheoriesSection } from './components/TheoriesSection';
import { CasinoSection } from './components/CasinoSection';
import { RankingSection } from './components/RankingSection';
import { AIWatcherModal } from './components/AIWatcherModal';
import { LoreChatbot, ChatContext } from './components/LoreChatbot';
import { Bot, Sparkles } from 'lucide-react';
import { INITIAL_SERIES, INITIAL_MOVIES, INITIAL_THEORIES } from './data/seriesData';
import { Series, Movie, Review, AlternateChange, Theory, TheoryComment } from './types';

function MainAppContent() {
  const { user, setUser } = useAuth();
  const [activeTab, setActiveTab] = useState<'series' | 'movies' | 'theories' | 'casino' | 'ranking'>('series');
  const [searchQuery, setSearchQuery] = useState('');

  // Lore AI Chatbot State
  const [loreChatOpen, setLoreChatOpen] = useState(false);
  const [loreChatContext, setLoreChatContext] = useState<ChatContext | null>(null);

  const handleOpenLoreChat = (context?: ChatContext) => {
    if (context) {
      setLoreChatContext(context);
    }
    setLoreChatOpen(true);
  };

  // Load Series
  const [seriesList, setSeriesList] = useState<Series[]>(() => {
    const saved = localStorage.getItem('watchers_lounge_series_v5');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length >= INITIAL_SERIES.length) {
          // Merge updated poster/banner URLs from INITIAL_SERIES
          return parsed.map((s: Series) => {
            const initial = INITIAL_SERIES.find((i) => i.id === s.id);
            if (initial) {
              return { ...s, posterUrl: initial.posterUrl, bannerUrl: initial.bannerUrl };
            }
            return s;
          });
        }
      } catch (e) {
        console.error('Failed to parse saved series', e);
      }
    }
    return INITIAL_SERIES;
  });

  // Load Movies
  const [moviesList, setMoviesList] = useState<Movie[]>(() => {
    const saved = localStorage.getItem('watchers_lounge_movies_v11');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length >= INITIAL_MOVIES.length) {
          return parsed;
        }
      } catch (e) {
        console.error('Failed to parse saved movies', e);
      }
    }
    return INITIAL_MOVIES;
  });

  // Load Theories
  const [theoriesList, setTheoriesList] = useState<Theory[]>(() => {
    const saved = localStorage.getItem('watchers_lounge_theories_v3');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch (e) {
        console.error('Failed to parse saved theories', e);
      }
    }
    return INITIAL_THEORIES;
  });

  // Selected Detail Modals
  const [selectedSeries, setSelectedSeries] = useState<Series | null>(null);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

  // AI Watcher Modal State
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiTitle, setAiTitle] = useState('');
  const [aiProposalText, setAiProposalText] = useState('');
  const [aiAnalysisData, setAiAnalysisData] = useState<any>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // LocalStorage sync
  useEffect(() => {
    localStorage.setItem('watchers_lounge_series_v5', JSON.stringify(seriesList));
  }, [seriesList]);

  useEffect(() => {
    localStorage.setItem('watchers_lounge_movies_v11', JSON.stringify(moviesList));
  }, [moviesList]);

  useEffect(() => {
    localStorage.setItem('watchers_lounge_theories_v3', JSON.stringify(theoriesList));
  }, [theoriesList]);

  // Handlers for Theories
  const handleAddTheory = (theoryData: Omit<Theory, 'id' | 'upvotes' | 'commentsCount' | 'date' | 'yesCoins' | 'noCoins'>) => {
    const newTheory: Theory = {
      ...theoryData,
      id: `th-${Date.now()}`,
      upvotes: 1,
      userUpvoted: true,
      commentsCount: 0,
      date: new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }),
      yesCoins: 100,
      noCoins: 100,
    };
    setTheoriesList((prev) => [newTheory, ...prev]);
  };

  const handleUpvoteTheory = (theoryId: string) => {
    setTheoriesList((prev) =>
      prev.map((t) => {
        if (t.id === theoryId) {
          const userUpvoted = !t.userUpvoted;
          return {
            ...t,
            upvotes: userUpvoted ? t.upvotes + 1 : t.upvotes - 1,
            userUpvoted,
          };
        }
        return t;
      })
    );
  };

  const handlePlaceBet = (theoryId: string, option: 'YES' | 'NO', amount: number) => {
    if (user) {
      setUser({
        ...user,
        nexusEventPoints: Math.max(0, user.nexusEventPoints - amount),
      });
    }

    setTheoriesList((prev) =>
      prev.map((t) => {
        if (t.id === theoryId) {
          return {
            ...t,
            yesCoins: option === 'YES' ? t.yesCoins + amount : t.yesCoins,
            noCoins: option === 'NO' ? t.noCoins + amount : t.noCoins,
          };
        }
        return t;
      })
    );
  };

  const handleAddTheoryComment = (theoryId: string, commentContent: string) => {
    const finalAuthor = user ? user.displayName : 'Agente Anónimo';
    const finalAvatar = user ? user.avatarUrl : undefined;
    const finalBadge = user ? user.fanRank : 'Investigador Multiversal';

    const newComment: TheoryComment = {
      id: `tc-${Date.now()}`,
      author: finalAuthor,
      authorAvatar: finalAvatar,
      authorBadge: finalBadge,
      content: commentContent,
      date: new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }),
      likes: 0,
    };

    setTheoriesList((prev) =>
      prev.map((t) => {
        if (t.id === theoryId) {
          const updatedComments = [newComment, ...(t.comments || [])];
          return {
            ...t,
            comments: updatedComments,
            commentsCount: updatedComments.length,
          };
        }
        return t;
      })
    );
  };

  const handleLikeTheoryComment = (theoryId: string, commentId: string) => {
    setTheoriesList((prev) =>
      prev.map((t) => {
        if (t.id === theoryId && t.comments) {
          return {
            ...t,
            comments: t.comments.map((c) => {
              if (c.id === commentId) {
                const userLiked = !c.userLiked;
                return {
                  ...c,
                  userLiked,
                  likes: userLiked ? c.likes + 1 : c.likes - 1,
                };
              }
              return c;
            }),
          };
        }
        return t;
      })
    );
  };


  // Handlers for Series Reviews
  const handleAddSeriesReview = (seriesId: string, reviewData: Omit<Review, 'id' | 'likes' | 'date'>) => {
    const newReview: Review = {
      ...reviewData,
      id: `rev-${Date.now()}`,
      likes: 0,
      date: new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }),
    };

    setSeriesList((prev) =>
      prev.map((s) => {
        if (s.id === seriesId) {
          const newReviews = [newReview, ...s.reviews];
          const newAvgRating =
            newReviews.reduce((acc, curr) => acc + curr.rating, 0) / newReviews.length;
          return {
            ...s,
            reviews: newReviews,
            rating: Number(newAvgRating.toFixed(1)),
            reviewCount: s.reviewCount + 1,
          };
        }
        return s;
      })
    );
  };

  const handleLikeSeriesReview = (seriesId: string, reviewId: string) => {
    setSeriesList((prev) =>
      prev.map((s) => {
        if (s.id === seriesId) {
          return {
            ...s,
            reviews: s.reviews.map((r) => {
              if (r.id === reviewId) {
                const userLiked = !r.userLiked;
                return {
                  ...r,
                  likes: userLiked ? r.likes + 1 : r.likes - 1,
                  userLiked,
                };
              }
              return r;
            }),
          };
        }
        return s;
      })
    );
  };

  const handleAddSeriesAlternateChange = (
    seriesId: string,
    changeData: Omit<AlternateChange, 'id' | 'upvotes' | 'date'>
  ) => {
    const newChange: AlternateChange = {
      ...changeData,
      id: `alt-${Date.now()}`,
      upvotes: 1,
      userUpvoted: true,
      date: new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }),
    };

    setSeriesList((prev) =>
      prev.map((s) => {
        if (s.id === seriesId) {
          return {
            ...s,
            alternateChanges: [newChange, ...s.alternateChanges],
            alternateCount: s.alternateCount + 1,
          };
        }
        return s;
      })
    );
  };

  const handleUpvoteSeriesChange = (seriesId: string, changeId: string) => {
    setSeriesList((prev) =>
      prev.map((s) => {
        if (s.id === seriesId) {
          return {
            ...s,
            alternateChanges: s.alternateChanges.map((c) => {
              if (c.id === changeId) {
                const userUpvoted = !c.userUpvoted;
                return {
                  ...c,
                  upvotes: userUpvoted ? c.upvotes + 1 : c.upvotes - 1,
                  userUpvoted,
                };
              }
              return c;
            }),
          };
        }
        return s;
      })
    );
  };

  // Handlers for Movies Reviews
  const handleAddMovieReview = (movieId: string, reviewData: Omit<Review, 'id' | 'likes' | 'date'>) => {
    const newReview: Review = {
      ...reviewData,
      id: `m-rev-${Date.now()}`,
      likes: 0,
      date: new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }),
    };

    setMoviesList((prev) =>
      prev.map((m) => {
        if (m.id === movieId) {
          const newReviews = [newReview, ...(m.reviews || [])];
          const newAvgRating =
            newReviews.reduce((acc, curr) => acc + curr.rating, 0) / newReviews.length;
          return {
            ...m,
            reviews: newReviews,
            rating: Number(newAvgRating.toFixed(1)),
            reviewCount: (m.reviewCount || 0) + 1,
          };
        }
        return m;
      })
    );
  };

  const handleAddMovieAlternateChange = (
    movieId: string,
    changeData: Omit<AlternateChange, 'id' | 'upvotes' | 'date'>
  ) => {
    const newChange: AlternateChange = {
      ...changeData,
      id: `m-alt-${Date.now()}`,
      upvotes: 1,
      userUpvoted: true,
      date: new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }),
    };

    setMoviesList((prev) =>
      prev.map((m) => {
        if (m.id === movieId) {
          return {
            ...m,
            alternateChanges: [newChange, ...(m.alternateChanges || [])],
            alternateCount: (m.alternateCount || 0) + 1,
          };
        }
        return m;
      })
    );
  };

  // AI Watcher Handler
  const handleAnalyzeAI = async (title: string, proposal: string) => {
    setAiTitle(title);
    setAiProposalText(proposal);
    setAiModalOpen(true);
    setAiLoading(true);
    setAiError(null);
    setAiAnalysisData(null);

    try {
      const response = await fetch('/api/analyze-theory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          movieTitle: title,
          alternateProposal: proposal,
          authorName: user ? user.displayName : 'Apostador',
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setAiAnalysisData(data);
    } catch (err: any) {
      console.error('Error fetching AI analysis:', err);
      setAiError('Mostrando dictamen local.');
      setAiAnalysisData({
        analysis: `[Dictamen Temporal]: La reescritura para "${title}" alteraría el flujo narrativo de la franquicia.`,
        divergenceScore: 82,
        stabilityRating: 'Desviación Rápida',
        canonicalImpact: 'Alto - Reescritura Significativa',
        watcherQuote: 'Observo los universos que divergen con cada nueva elección.',
      });
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-slate-100 flex flex-col font-sans selection:bg-red-600 selection:text-white">
      {/* Navigation Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-8 py-8">
        {activeTab === 'series' && (
          <SeriesGrid
            seriesList={seriesList}
            onSelectSeries={(series) => setSelectedSeries(series)}
            searchQuery={searchQuery}
          />
        )}

        {activeTab === 'movies' && (
          <MoviesGrid
            moviesList={moviesList}
            onSelectMovie={(movie) => setSelectedMovie(movie)}
            searchQuery={searchQuery}
          />
        )}

        {activeTab === 'theories' && (
          <TheoriesSection
            theories={theoriesList}
            onAddTheory={handleAddTheory}
            onUpvoteTheory={handleUpvoteTheory}
            onPlaceBet={handlePlaceBet}
            onAddComment={handleAddTheoryComment}
            onLikeComment={handleLikeTheoryComment}
            onOpenLoreChat={handleOpenLoreChat}
          />
        )}

        {activeTab === 'casino' && <CasinoSection />}

        {activeTab === 'ranking' && <RankingSection />}
      </main>

      {/* Series Detail Modal */}
      {selectedSeries && (
        <SeriesModal
          series={selectedSeries}
          onClose={() => setSelectedSeries(null)}
          onAddReview={handleAddSeriesReview}
          onAddAlternateChange={handleAddSeriesAlternateChange}
          onLikeReview={handleLikeSeriesReview}
          onUpvoteChange={(changeId) => handleUpvoteSeriesChange(selectedSeries.id, changeId)}
          onAnalyzeAI={handleAnalyzeAI}
          onOpenLoreChat={handleOpenLoreChat}
        />
      )}

      {/* Movie Detail Modal */}
      {selectedMovie && (
        <MovieModal
          movie={selectedMovie}
          onClose={() => setSelectedMovie(null)}
          onAddReview={handleAddMovieReview}
          onAddAlternateChange={handleAddMovieAlternateChange}
          onLikeReview={() => {}}
          onAnalyzeAI={handleAnalyzeAI}
          onOpenLoreChat={handleOpenLoreChat}
        />
      )}

      {/* AI Watcher Modal */}
      {aiModalOpen && (
        <AIWatcherModal
          movieTitle={aiTitle}
          proposalText={aiProposalText}
          analysisData={aiAnalysisData}
          loading={aiLoading}
          error={aiError}
          onClose={() => setAiModalOpen(false)}
        />
      )}

      {/* Lore AI Chatbot */}
      <LoreChatbot
        isOpen={loreChatOpen}
        onClose={() => setLoreChatOpen(false)}
        context={loreChatContext}
      />

      {/* Floating Launcher Button for Cómics & Lore Chatbot */}
      {!loreChatOpen && (
        <button
          onClick={() => handleOpenLoreChat()}
          className="fixed bottom-6 right-6 z-40 bg-gradient-to-r from-red-600 via-amber-600 to-red-600 hover:scale-105 active:scale-95 text-white p-3.5 sm:px-5 sm:py-3.5 rounded-full shadow-[0_0_30px_rgba(220,38,38,0.5)] border-2 border-amber-400/80 flex items-center gap-2.5 transition-all cursor-pointer group"
          title="Abrir Chatbot de Cómics & MCU Lore"
        >
          <div className="relative">
            <Bot className="w-5 h-5 text-amber-300 group-hover:rotate-12 transition-transform" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full animate-ping" />
          </div>
          <span className="hidden sm:inline text-xs font-black font-serif tracking-wide text-white">
            IA Cómics & Lore
          </span>
          <Sparkles className="w-4 h-4 text-amber-300 hidden sm:inline" />
        </button>
      )}

      {/* Auth Modals */}
      <AuthModal />
      <UserProfileModal />

      {/* Footer */}
      <footer className="border-t border-red-950/60 bg-[#050101] py-8 px-4 text-center text-xs text-red-300/60 font-mono">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 The Watcher's Lounge • Películas, Series & Ranking de Apuestas</p>
          <div className="flex items-center gap-4">
            <span className="text-red-500 font-bold">The Watcher's Lounge</span>
            <span>•</span>
            <span className="text-red-300">NEXUS</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainAppContent />
    </AuthProvider>
  );
}
