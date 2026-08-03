import React from 'react';
import { Tv, Film, Lightbulb, Dices, Trophy, Search, LogIn, Coins } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
  activeTab: 'series' | 'movies' | 'theories' | 'casino' | 'ranking';
  setActiveTab: (tab: 'series' | 'movies' | 'theories' | 'casino' | 'ranking') => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  searchQuery,
  setSearchQuery,
}) => {
  const { user, setAuthModalOpen, setProfileModalOpen } = useAuth();

  return (
    <header className="sticky top-0 z-40 bg-black/95 backdrop-blur-md border-b border-red-900/50 px-4 lg:px-8 py-3">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Brand / Logo */}
        <div className="flex items-center justify-between w-full md:w-auto">
          <div 
            onClick={() => setActiveTab('series')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="relative w-10 h-10 rounded-full bg-gradient-to-br from-red-600 via-red-800 to-black p-[2px] shadow-[0_0_15px_rgba(220,38,38,0.5)] group-hover:scale-105 transition-transform">
              <div className="w-full h-full bg-black rounded-full flex items-center justify-center font-serif font-black text-red-500 text-lg">
                W
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-xl tracking-wider text-red-500 font-serif">
                  THE WATCHERS
                </span>
                <span className="font-bold text-xl tracking-wider text-white">
                  LOUNGE
                </span>
              </div>
              <p className="text-[10px] text-red-400 uppercase tracking-widest font-mono">
                MCU Vault & Casino Nexus
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center bg-[#0e0303] border border-red-900/40 rounded-xl p-1 gap-1 overflow-x-auto max-w-full">
          <button
            onClick={() => setActiveTab('series')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'series'
                ? 'bg-red-600 text-white font-bold shadow-md shadow-red-600/30'
                : 'text-gray-300 hover:text-white hover:bg-red-950/40'
            }`}
          >
            <Tv className="w-4 h-4 text-red-400" />
            <span>Series</span>
          </button>

          <button
            onClick={() => setActiveTab('movies')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'movies'
                ? 'bg-red-600 text-white font-bold shadow-md shadow-red-600/30'
                : 'text-gray-300 hover:text-white hover:bg-red-950/40'
            }`}
          >
            <Film className="w-4 h-4 text-red-400" />
            <span>Películas</span>
          </button>

          <button
            onClick={() => setActiveTab('theories')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'theories'
                ? 'bg-red-600 text-white font-bold shadow-md shadow-red-600/30'
                : 'text-gray-300 hover:text-white hover:bg-red-950/40'
            }`}
          >
            <Lightbulb className="w-4 h-4 text-amber-400" />
            <span>Teorías & Votación</span>
          </button>

          <button
            onClick={() => setActiveTab('casino')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'casino'
                ? 'bg-red-600 text-white font-bold shadow-md shadow-red-600/30'
                : 'text-gray-300 hover:text-white hover:bg-red-950/40'
            }`}
          >
            <Dices className="w-4 h-4 text-red-400" />
            <span>Casino</span>
          </button>

          <button
            onClick={() => setActiveTab('ranking')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'ranking'
                ? 'bg-red-600 text-white font-bold shadow-md shadow-red-600/30'
                : 'text-gray-300 hover:text-white hover:bg-red-950/40'
            }`}
          >
            <Trophy className="w-4 h-4 text-amber-400" />
            <span>Ranking</span>
          </button>
        </nav>


        {/* Search Input & User Auth */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-48 lg:w-56">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-red-500" />
            <input
              type="text"
              placeholder="Buscar..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#120404] border border-red-900/50 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-red-300/40 focus:outline-none focus:border-red-500 transition-colors"
            />
          </div>

          {/* User Coins & Profile Badge */}
          {user ? (
            <button
              onClick={() => setProfileModalOpen(true)}
              className="flex items-center gap-2 bg-[#1a0505] hover:bg-[#2b0808] border border-red-800/60 p-1.5 pr-3 rounded-xl transition-all shadow-md group cursor-pointer"
            >
              <img
                src={user.avatarUrl}
                alt={user.displayName}
                className="w-7 h-7 rounded-lg object-cover border border-red-500/50"
              />
              <div className="text-left hidden sm:block">
                <p className="text-xs font-bold text-white leading-tight line-clamp-1">{user.displayName}</p>
                <p className="text-[10px] text-amber-400 font-mono leading-none flex items-center gap-1">
                  <Coins className="w-2.5 h-2.5" /> {user.nexusEventPoints} MN
                </p>
              </div>
            </button>
          ) : (
            <button
              onClick={() => setAuthModalOpen(true)}
              className="flex items-center gap-1.5 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold px-3 py-1.5 rounded-xl text-xs uppercase tracking-wider shadow-md shadow-red-900/40 transition-all shrink-0 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Acceder</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
