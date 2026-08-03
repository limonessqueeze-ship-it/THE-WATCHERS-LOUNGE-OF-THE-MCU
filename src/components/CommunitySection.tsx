import React from 'react';
import { Users, Trophy, ExternalLink, Sparkles, Disc as DiscordIcon, Shield, Coins, MessageSquare, Plus, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const CommunitySection: React.FC = () => {
  const { user, setAuthModalOpen, setProfileModalOpen } = useAuth();

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Discord & Community Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-[#5865F2]/20 via-[#1c133a] to-[#0d0722] border border-[#5865F2]/40 p-6 md:p-10 shadow-[0_0_40px_rgba(88,101,242,0.2)]">
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 bg-[#5865F2]/30 border border-[#5865F2]/50 text-indigo-200 px-3.5 py-1 rounded-full text-xs font-mono">
            <DiscordIcon className="w-4 h-4 text-[#5865F2]" />
            <span>Comunidad Real de Fans del Multiverso</span>
          </div>

          <h2 className="text-3xl md:text-5xl font-extrabold text-white font-serif">
            Bienvenido a <span className="text-gold-gradient">The Watcher's Lounge</span>
          </h2>

          <p className="text-sm md:text-base text-purple-200/90 leading-relaxed">
            Un espacio exclusivo para verdaderos exploradores de las series del MCU. Sin bots ni cuentas automáticas: solo usuarios reales debatiendo teorías, proponiendo guiones alternativos y apostando Monedas Nexus.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <a
              href="https://discord.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#5865F2] hover:bg-[#4752C4] text-white font-bold px-6 py-3 rounded-2xl text-sm shadow-xl transition-all cursor-pointer"
            >
              <DiscordIcon className="w-5 h-5" />
              <span>Unirse al Servidor en Discord</span>
              <ExternalLink className="w-4 h-4 ml-1" />
            </a>

            {!user && (
              <button
                onClick={() => setAuthModalOpen(true)}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold px-6 py-3 rounded-2xl text-sm shadow-xl transition-all"
              >
                <Sparkles className="w-5 h-5" />
                <span>Registrarme con mi Alias (@)</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* User Status & Active Profile Hub */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* User Card */}
        <div className="bg-[#120e28] border border-purple-900/40 rounded-3xl p-6 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between border-b border-purple-900/40 pb-3 mb-4">
              <h3 className="text-sm font-bold text-amber-300 font-mono uppercase tracking-wider flex items-center gap-2">
                <Shield className="w-4 h-4 text-amber-400" />
                <span>Tu Expediente Activo</span>
              </h3>
              <span className="text-[10px] text-purple-400 font-mono">AVT Verification</span>
            </div>

            {user ? (
              <div className="flex items-center gap-4">
                <img
                  src={user.avatarUrl}
                  alt={user.displayName}
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-amber-500/60 shadow-lg shrink-0"
                />
                <div className="overflow-hidden">
                  <h4 className="text-base font-bold text-white truncate">{user.displayName}</h4>
                  <p className="text-xs font-mono text-amber-400 font-bold">{user.username}</p>
                  <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-950 border border-purple-700/50 text-purple-300">
                    {user.fanRank}
                  </span>
                </div>
              </div>
            ) : (
              <div className="text-center py-4 space-y-3">
                <p className="text-xs text-purple-300">No te has identificado en el multiverso.</p>
                <button
                  onClick={() => setAuthModalOpen(true)}
                  className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-2 rounded-xl text-xs"
                >
                  Identificarme ahora
                </button>
              </div>
            )}
          </div>

          {user && (
            <button
              onClick={() => setProfileModalOpen(true)}
              className="w-full mt-4 bg-purple-900/40 hover:bg-purple-800/60 border border-purple-700/50 text-purple-200 py-2 rounded-xl text-xs font-semibold transition-all"
            >
              Ver / Editar mi Expediente
            </button>
          )}
        </div>

        {/* Monedas Nexus Balance */}
        <div className="bg-[#120e28] border border-purple-900/40 rounded-3xl p-6 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between border-b border-purple-900/40 pb-3 mb-4">
              <h3 className="text-sm font-bold text-emerald-400 font-mono uppercase tracking-wider flex items-center gap-2">
                <Coins className="w-4 h-4 text-emerald-400" />
                <span>Billetera de Monedas Nexus</span>
              </h3>
              <span className="text-[10px] text-emerald-400 font-mono">Bolsa de Apuestas</span>
            </div>

            <div className="text-center py-2 space-y-1">
              <p className="text-4xl font-black text-white font-mono tracking-tight">
                {user ? user.nexusEventPoints : 0} <span className="text-amber-400 text-lg">MN</span>
              </p>
              <p className="text-xs text-purple-300">Monedas Nexus disponibles para apostar en Teorías</p>
            </div>
          </div>

          <div className="bg-[#181236] p-3 rounded-2xl border border-purple-800/30 text-[11px] text-purple-200/80 leading-relaxed">
            💡 <strong className="text-amber-300">Regla de Apuestas:</strong> Cuanto menor sea el porcentaje de votos que tenga una opción (SÍ / NO), ¡mayor será el multiplicador de tu ganancia al acertar!
          </div>
        </div>

        {/* Rules & Integrity */}
        <div className="bg-[#120e28] border border-purple-900/40 rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-purple-900/40 pb-3">
            <h3 className="text-sm font-bold text-purple-200 font-mono uppercase tracking-wider flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              <span>Código de Ética de la AVT</span>
            </h3>
          </div>

          <ul className="space-y-2 text-xs text-purple-300/90 font-mono">
            <li className="flex items-start gap-2">
              <span className="text-amber-400 font-bold">•</span>
              <span>Cero bots o spam automatizado.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-amber-400 font-bold">•</span>
              <span>Respeto absoluto a todas las teorías y ramificaciones.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-amber-400 font-bold">•</span>
              <span>Apuestas transparentes con cálculo en vivo de cuotas.</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
