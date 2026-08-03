import React from 'react';
import { Trophy, Medal, Crown, Coins, Flame, User, Gift, Award, TrendingUp, Users } from 'lucide-react';
import { INITIAL_LEADERBOARD } from '../data/seriesData';
import { useAuth } from '../context/AuthContext';

export const RankingSection: React.FC = () => {
  const { user, claimDailyReward, setAuthModalOpen } = useAuth();

  const leaderboardList = user && INITIAL_LEADERBOARD.length === 0 ? [
    {
      rank: 1,
      username: user.username,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
      fanRank: user.fanRank,
      coinsWon: user.nexusEventPoints,
      totalBets: 1,
      winRatePercentage: 100,
      badge: '👑 Primer Apostador Registrado',
    }
  ] : INITIAL_LEADERBOARD;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-[#1a0303] via-[#240606] to-black border border-red-800/50 p-6 md:p-8 shadow-2xl space-y-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 text-amber-300 px-3.5 py-1 rounded-full text-xs font-mono">
              <Trophy className="w-4 h-4 text-amber-400" />
              <span>Tabla de Clasificación General</span>
            </div>
            <h2 className="text-2xl md:text-4xl font-extrabold text-white font-serif">
              Ranking de <span className="text-red-500">Apuestas Multiversales</span>
            </h2>
            <p className="text-xs md:text-sm text-red-200/80 max-w-2xl leading-relaxed">
              Los mejores estrategas y apostadores reales con mayor cantidad de Monedas Nexus acumuladas.
            </p>
          </div>

          {user ? (
            <button
              onClick={claimDailyReward}
              className="bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-slate-950 font-extrabold px-5 py-3 rounded-2xl text-xs flex items-center gap-2 shadow-lg shadow-emerald-600/30 cursor-pointer transition-all shrink-0"
            >
              <Gift className="w-4 h-4" />
              <span>+100 MN Bono Diario</span>
            </button>
          ) : (
            <button
              onClick={() => setAuthModalOpen(true)}
              className="bg-red-600 hover:bg-red-500 text-white font-extrabold px-5 py-3 rounded-2xl text-xs flex items-center gap-2 shadow-lg shadow-red-900/30 cursor-pointer transition-all shrink-0"
            >
              <User className="w-4 h-4" />
              <span>Registrarme para Ranking</span>
            </button>
          )}
        </div>
      </div>

      {/* Podium or Empty State */}
      {leaderboardList.length === 0 ? (
        <div className="bg-[#0b0202] border border-red-900/40 rounded-3xl p-12 text-center space-y-4 shadow-xl">
          <div className="w-16 h-16 bg-red-950/60 border border-red-800/60 rounded-2xl flex items-center justify-center mx-auto text-amber-400 shadow-lg shadow-red-900/20">
            <Trophy className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-white font-serif">Aún no hay apostadores en el ranking</h3>
          <p className="text-xs text-red-300/70 max-w-md mx-auto leading-relaxed">
            Se han eliminado los usuarios simulados. Inicia sesión, reclama tu bono diario de Monedas Nexus y realiza tu primera apuesta en la sección de Teorías para aparecer en la cima de la clasificación.
          </p>
          {!user && (
            <button
              onClick={() => setAuthModalOpen(true)}
              className="mt-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold px-6 py-2.5 rounded-xl text-xs shadow-md shadow-red-900/40 transition-all cursor-pointer inline-flex items-center gap-2"
            >
              <User className="w-4 h-4" />
              <span>Crear Perfil y Entrar al Ranking</span>
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Top 3 Podium Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {leaderboardList.slice(0, 3).map((item) => {
              const isFirst = item.rank === 1;
              const isSecond = item.rank === 2;
              const isThird = item.rank === 3;

              return (
                <div
                  key={item.username}
                  className={`relative bg-[#0d0303] border rounded-3xl p-6 text-center space-y-4 shadow-xl transition-all duration-300 hover:-translate-y-1 ${
                    isFirst
                      ? 'border-amber-500/80 bg-gradient-to-b from-[#221200] via-[#0d0303] to-black shadow-amber-500/10'
                      : isSecond
                      ? 'border-slate-400/60 bg-gradient-to-b from-[#15171e] via-[#0d0303] to-black'
                      : 'border-amber-700/60 bg-gradient-to-b from-[#1f0f08] via-[#0d0303] to-black'
                  }`}
                >
                  {/* Crown / Rank Icon Badge */}
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    {isFirst && (
                      <div className="bg-amber-500 text-slate-950 p-2.5 rounded-full shadow-lg shadow-amber-500/40">
                        <Crown className="w-6 h-6" />
                      </div>
                    )}
                    {isSecond && (
                      <div className="bg-slate-300 text-slate-950 p-2 rounded-full shadow-md">
                        <Medal className="w-5 h-5" />
                      </div>
                    )}
                    {isThird && (
                      <div className="bg-amber-700 text-white p-2 rounded-full shadow-md">
                        <Medal className="w-5 h-5" />
                      </div>
                    )}
                  </div>

                  <div className="pt-2">
                    <img
                      src={item.avatarUrl}
                      alt={item.displayName}
                      className="w-16 h-16 rounded-2xl object-cover mx-auto border-2 border-red-500/50 shadow-md"
                    />
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-white font-serif">{item.displayName}</h3>
                    <p className="text-xs text-red-400 font-mono">{item.username}</p>
                    <span className="inline-block mt-2 text-[10px] bg-red-950/80 border border-red-800/40 text-red-300 px-2.5 py-0.5 rounded-full font-mono">
                      {item.badge}
                    </span>
                  </div>

                  <div className="bg-black/60 border border-red-900/30 rounded-2xl p-3 flex items-center justify-around font-mono text-xs">
                    <div>
                      <span className="text-[10px] text-gray-400 block">Monedas</span>
                      <span className="text-amber-400 font-bold flex items-center justify-center gap-1">
                        <Coins className="w-3.5 h-3.5" />
                        {item.coinsWon.toLocaleString()}
                      </span>
                    </div>
                    <div className="border-r border-red-900/30 h-6" />
                    <div>
                      <span className="text-[10px] text-gray-400 block">Efectividad</span>
                      <span className="text-emerald-400 font-bold">{item.winRatePercentage}%</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Full Leaderboard Table */}
          <div className="bg-[#0b0202] border border-red-900/40 rounded-3xl p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-red-900/40 pb-4">
              <h3 className="text-lg font-bold text-white font-serif flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-red-500" />
                Tabla Completa de Líderes
              </h3>
              <span className="text-xs font-mono text-red-400">{leaderboardList.length} Jugadores Activos</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="text-red-400/80 border-b border-red-900/30 uppercase text-[10px]">
                    <th className="py-3 px-4">Posición</th>
                    <th className="py-3 px-4">Apostador</th>
                    <th className="py-3 px-4">Rango</th>
                    <th className="py-3 px-4 text-right">Apuestas Totales</th>
                    <th className="py-3 px-4 text-right">Efectividad</th>
                    <th className="py-3 px-4 text-right">Ganancias Totales</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-red-900/20">
                  {leaderboardList.map((bettor) => (
                    <tr key={bettor.username} className="hover:bg-red-950/20 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-white">
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-red-950/80 border border-red-800/40 text-red-300">
                          #{bettor.rank}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <img src={bettor.avatarUrl} alt={bettor.displayName} className="w-8 h-8 rounded-lg object-cover" />
                          <div>
                            <p className="font-bold text-white text-xs">{bettor.displayName}</p>
                            <p className="text-[10px] text-red-400">{bettor.username}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-gray-300">{bettor.fanRank}</td>
                      <td className="py-3.5 px-4 text-right text-gray-300">{bettor.totalBets}</td>
                      <td className="py-3.5 px-4 text-right text-emerald-400 font-bold">{bettor.winRatePercentage}%</td>
                      <td className="py-3.5 px-4 text-right text-amber-400 font-bold">
                        {bettor.coinsWon.toLocaleString()} MN
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

