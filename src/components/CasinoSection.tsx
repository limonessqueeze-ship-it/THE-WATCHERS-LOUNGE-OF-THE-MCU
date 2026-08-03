import React, { useState, useEffect } from 'react';
import { Dices, Sparkles, Coins, Gift, Trophy, RefreshCw, Volume2, VolumeX, ShieldAlert, Zap, History, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface SymbolDef {
  id: string;
  emoji: string;
  name: string;
  jackpotMult: number; // 3 matching
  miniMult: number;    // 2 matching
  color: string;
}

const SLOT_SYMBOLS: SymbolDef[] = [
  { id: 'loki', emoji: '👑', name: 'Corona de Loki', jackpotMult: 50, miniMult: 5, color: 'text-amber-400 border-amber-500/50' },
  { id: 'gem', emoji: '💎', name: 'Gema del Infinito', jackpotMult: 25, miniMult: 3, color: 'text-yellow-300 border-yellow-500/50' },
  { id: 'thor', emoji: '⚡', name: 'Mjolnir de Thor', jackpotMult: 15, miniMult: 2, color: 'text-cyan-400 border-cyan-500/50' },
  { id: 'cap', emoji: '🛡️', name: 'Escudo del Cáp', jackpotMult: 10, miniMult: 2, color: 'text-blue-400 border-blue-500/50' },
  { id: 'eye', emoji: '👁️', name: 'Ojo de Agamotto', jackpotMult: 8, miniMult: 2, color: 'text-emerald-400 border-emerald-500/50' },
  { id: 'tva', emoji: '⏳', name: 'Telar Temporal', jackpotMult: 5, miniMult: 1.5, color: 'text-orange-400 border-orange-500/50' },
  { id: 'cherry', emoji: '🍒', name: 'Cereza Cuántica', jackpotMult: 3, miniMult: 1.2, color: 'text-rose-400 border-rose-500/50' },
];

interface SpinRecord {
  id: string;
  reels: string[];
  bet: number;
  payout: number;
  resultType: 'JACKPOT' | 'WIN' | 'LOSS';
  timestamp: string;
}

export const CasinoSection: React.FC = () => {
  const { user, updateUserCoins, claimDailyReward, setAuthModalOpen } = useAuth();

  // Guest Coins State if user is not logged in
  const [guestCoins, setGuestCoins] = useState<number>(() => {
    const saved = localStorage.getItem('watchers_lounge_guest_coins');
    return saved ? parseInt(saved, 10) : 500;
  });

  useEffect(() => {
    if (!user) {
      localStorage.setItem('watchers_lounge_guest_coins', guestCoins.toString());
    }
  }, [guestCoins, user]);

  const currentBalance = user ? user.nexusEventPoints : guestCoins;

  // Bet settings
  const [betAmount, setBetAmount] = useState<number>(25);
  const BET_OPTIONS = [10, 25, 50, 100, 250, 500];

  // Slot Reels State
  const [reel1, setReel1] = useState<SymbolDef>(SLOT_SYMBOLS[0]);
  const [reel2, setReel2] = useState<SymbolDef>(SLOT_SYMBOLS[1]);
  const [reel3, setReel3] = useState<SymbolDef>(SLOT_SYMBOLS[2]);

  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [reel1Spinning, setReel1Spinning] = useState<boolean>(false);
  const [reel2Spinning, setReel2Spinning] = useState<boolean>(false);
  const [reel3Spinning, setReel3Spinning] = useState<boolean>(false);

  // Win Result State
  const [lastWin, setLastWin] = useState<{ amount: number; type: 'JACKPOT' | 'WIN' | 'LOSS'; symbol?: SymbolDef } | null>(null);
  const [spinHistory, setSpinHistory] = useState<SpinRecord[]>([]);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Play Sound Simulation (Web Audio API synthetic beep)
  const playSoundEffect = (type: 'spin' | 'win' | 'jackpot' | 'loss') => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (type === 'spin') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(300, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(150, audioCtx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.1);
      } else if (type === 'win') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, audioCtx.currentTime); // C5
        osc.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.1); // E5
        osc.frequency.setValueAtTime(783.99, audioCtx.currentTime + 0.2); // G5
        gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.35);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.35);
      } else if (type === 'jackpot') {
        osc.type = 'square';
        osc.frequency.setValueAtTime(440, audioCtx.currentTime);
        osc.frequency.setValueAtTime(554.37, audioCtx.currentTime + 0.15);
        osc.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.3);
        osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.45);
        gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.7);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.7);
      } else if (type === 'loss') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(200, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(80, audioCtx.currentTime + 0.25);
        gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.25);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.25);
      }
    } catch (e) {
      // AudioContext fallback
    }
  };

  // Handle Spin Execution
  const handleSpin = async () => {
    if (isSpinning) return;

    if (currentBalance < betAmount) {
      alert(`Saldo insuficiente. Tienes ${currentBalance} MN pero la apuesta es de ${betAmount} MN.`);
      return;
    }

    // Deduct bet
    if (user) {
      await updateUserCoins(-betAmount);
    } else {
      setGuestCoins((prev) => prev - betAmount);
    }

    setIsSpinning(true);
    setReel1Spinning(true);
    setReel2Spinning(true);
    setReel3Spinning(true);
    setLastWin(null);

    // Pick final random symbols
    const final1 = SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)];
    const final2 = SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)];
    const final3 = SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)];

    // Rapid spinning visual effect intervals
    const spinInterval1 = setInterval(() => {
      setReel1(SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)]);
      playSoundEffect('spin');
    }, 80);

    const spinInterval2 = setInterval(() => {
      setReel2(SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)]);
    }, 80);

    const spinInterval3 = setInterval(() => {
      setReel3(SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)]);
    }, 80);

    // Stop Reel 1 after 1.0s
    setTimeout(() => {
      clearInterval(spinInterval1);
      setReel1(final1);
      setReel1Spinning(false);
    }, 1000);

    // Stop Reel 2 after 1.5s
    setTimeout(() => {
      clearInterval(spinInterval2);
      setReel2(final2);
      setReel2Spinning(false);
    }, 1500);

    // Stop Reel 3 after 2.0s and evaluate result
    setTimeout(async () => {
      clearInterval(spinInterval3);
      setReel3(final3);
      setReel3Spinning(false);
      setIsSpinning(false);

      // Evaluate Win / Payout logic
      let payout = 0;
      let resultType: 'JACKPOT' | 'WIN' | 'LOSS' = 'LOSS';
      let winningSymbol: SymbolDef | undefined = undefined;

      if (final1.id === final2.id && final2.id === final3.id) {
        // 3 Match - JACKPOT!
        winningSymbol = final1;
        payout = Math.round(betAmount * final1.jackpotMult);
        resultType = 'JACKPOT';
        playSoundEffect('jackpot');
      } else if (final1.id === final2.id || final1.id === final3.id) {
        // 2 Match with Reel 1
        winningSymbol = final1;
        payout = Math.round(betAmount * final1.miniMult);
        resultType = 'WIN';
        playSoundEffect('win');
      } else if (final2.id === final3.id) {
        // 2 Match Reel 2 & 3
        winningSymbol = final2;
        payout = Math.round(betAmount * final2.miniMult);
        resultType = 'WIN';
        playSoundEffect('win');
      } else {
        // Loss
        resultType = 'LOSS';
        playSoundEffect('loss');
      }

      if (payout > 0) {
        if (user) {
          await updateUserCoins(payout);
        } else {
          setGuestCoins((prev) => prev + payout);
        }
      }

      setLastWin({
        amount: payout,
        type: resultType,
        symbol: winningSymbol,
      });

      // Record to history
      const newRecord: SpinRecord = {
        id: `spin-${Date.now()}`,
        reels: [final1.emoji, final2.emoji, final3.emoji],
        bet: betAmount,
        payout,
        resultType,
        timestamp: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
      };

      setSpinHistory((prev) => [newRecord, ...prev.slice(0, 9)]);
    }, 2000);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Casino Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-[#1c0404] via-[#2f0808] to-black border border-red-700/60 p-6 md:p-10 shadow-2xl space-y-6 relative overflow-hidden">
        <div className="absolute -right-12 -bottom-12 w-64 h-64 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 bg-red-950/80 border border-red-700/50 text-red-300 px-3.5 py-1 rounded-full text-xs font-mono">
              <Dices className="w-4 h-4 text-red-400" />
              <span>Casino Nexus • Tragamonedas del Multiverso</span>
            </div>
            <h2 className="text-3xl md:text-5xl font-extrabold text-white font-serif tracking-wide">
              TRAGAMONEDAS <span className="text-red-500">MULTIVERSAL</span>
            </h2>
            <p className="text-xs md:text-sm text-red-200/80 max-w-2xl leading-relaxed">
              Prueba tu suerte alineando las gemas y reliquias de la Sagrada Línea Temporal. ¡Gana multiplicadores de hasta <strong className="text-amber-400">50x tu apuesta</strong>!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="bg-black/60 border border-red-800/40 hover:border-red-600 p-2.5 rounded-2xl text-red-300 transition-colors cursor-pointer"
              title={soundEnabled ? 'Silenciar sonidos' : 'Activar sonidos'}
            >
              {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </button>

            {user ? (
              <button
                onClick={claimDailyReward}
                className="bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white font-extrabold px-4 py-2.5 rounded-2xl text-xs flex items-center gap-2 shadow-lg shadow-emerald-600/30 cursor-pointer transition-all"
              >
                <Gift className="w-4 h-4" />
                <span>+100 MN Bono Diario</span>
              </button>
            ) : (
              <button
                onClick={() => setAuthModalOpen(true)}
                className="bg-red-600 hover:bg-red-500 text-white font-extrabold px-4 py-2.5 rounded-2xl text-xs flex items-center gap-2 shadow-lg shadow-red-900/40 cursor-pointer transition-all"
              >
                <User className="w-4 h-4" />
                <span>Registrarme para Guardar MN</span>
              </button>
            )}

            <div className="bg-black/80 border border-red-700/60 px-4 py-2 rounded-2xl flex items-center gap-3 shadow-inner">
              <Coins className="w-6 h-6 text-amber-400" />
              <div className="text-left">
                <span className="text-[9px] text-red-400 font-mono uppercase block">Tu Saldo</span>
                <span className="text-base font-bold text-amber-300 font-mono">{currentBalance.toLocaleString()} MN</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Slot Machine Machine Container */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left / Center: The Slot Machine Cabinet */}
        <div className="lg:col-span-2 bg-[#0c0303] border-2 border-red-800/60 rounded-3xl p-6 md:p-8 space-y-6 shadow-2xl relative overflow-hidden">
          {/* Top Decorative Lights Bar */}
          <div className="flex items-center justify-between border-b border-red-900/40 pb-4">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-500 animate-pulse shadow-md shadow-red-500" />
              <span className="w-3 h-3 rounded-full bg-amber-400 animate-pulse shadow-md shadow-amber-400" />
              <span className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse shadow-md shadow-emerald-400" />
              <span className="text-xs font-mono font-bold text-red-300 ml-2">SLOT AVT-9000</span>
            </div>
            <div className="text-xs font-mono text-amber-400/90 font-bold">
              MAX WIN: 50x (👑👑👑)
            </div>
          </div>

          {/* Slot Reels Box */}
          <div className="bg-[#050101] border-4 border-amber-600/70 rounded-3xl p-6 md:p-10 shadow-inner relative">
            {/* Payline central guide line */}
            <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-red-500/80 to-transparent pointer-events-none z-10" />

            <div className="grid grid-cols-3 gap-3 md:gap-6 text-center">
              {/* Reel 1 */}
              <div className={`relative bg-gradient-to-b from-black via-[#1a0505] to-black border-2 ${reel1.color} rounded-2xl py-8 md:py-12 flex flex-col items-center justify-center transition-all ${reel1Spinning ? 'scale-95 opacity-80 blur-[1px]' : 'scale-100'}`}>
                <span className="text-5xl md:text-7xl select-none filter drop-shadow-md transition-transform duration-200 hover:scale-110">
                  {reel1.emoji}
                </span>
                <span className="text-[10px] md:text-xs font-mono font-bold text-red-200 mt-3 truncate max-w-[90%]">
                  {reel1.name}
                </span>
              </div>

              {/* Reel 2 */}
              <div className={`relative bg-gradient-to-b from-black via-[#1a0505] to-black border-2 ${reel2.color} rounded-2xl py-8 md:py-12 flex flex-col items-center justify-center transition-all ${reel2Spinning ? 'scale-95 opacity-80 blur-[1px]' : 'scale-100'}`}>
                <span className="text-5xl md:text-7xl select-none filter drop-shadow-md transition-transform duration-200 hover:scale-110">
                  {reel2.emoji}
                </span>
                <span className="text-[10px] md:text-xs font-mono font-bold text-red-200 mt-3 truncate max-w-[90%]">
                  {reel2.name}
                </span>
              </div>

              {/* Reel 3 */}
              <div className={`relative bg-gradient-to-b from-black via-[#1a0505] to-black border-2 ${reel3.color} rounded-2xl py-8 md:py-12 flex flex-col items-center justify-center transition-all ${reel3Spinning ? 'scale-95 opacity-80 blur-[1px]' : 'scale-100'}`}>
                <span className="text-5xl md:text-7xl select-none filter drop-shadow-md transition-transform duration-200 hover:scale-110">
                  {reel3.emoji}
                </span>
                <span className="text-[10px] md:text-xs font-mono font-bold text-red-200 mt-3 truncate max-w-[90%]">
                  {reel3.name}
                </span>
              </div>
            </div>
          </div>

          {/* Result Announcement Banner */}
          {lastWin && (
            <div
              className={`p-4 rounded-2xl text-center border-2 shadow-lg animate-fadeIn transition-all ${
                lastWin.type === 'JACKPOT'
                  ? 'bg-gradient-to-r from-amber-950 via-amber-900 to-amber-950 border-amber-400 text-amber-200 shadow-amber-500/30'
                  : lastWin.type === 'WIN'
                  ? 'bg-gradient-to-r from-emerald-950 via-emerald-900 to-emerald-950 border-emerald-500 text-emerald-200 shadow-emerald-500/20'
                  : 'bg-gradient-to-r from-red-950 via-red-900 to-red-950 border-red-800 text-red-300'
              }`}
            >
              {lastWin.type === 'JACKPOT' && (
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-2 text-amber-300 font-extrabold text-lg md:text-xl uppercase tracking-wider">
                    <Trophy className="w-6 h-6 text-amber-400 animate-bounce" />
                    <span>¡¡ JACKPOT MULTIVERSAL !!</span>
                    <Trophy className="w-6 h-6 text-amber-400 animate-bounce" />
                  </div>
                  <p className="text-sm font-mono font-bold text-white">
                    ¡Alineación perfecta de {lastWin.symbol?.name}! Ganaste <strong className="text-amber-300 text-base">+{lastWin.amount.toLocaleString()} MN</strong>
                  </p>
                </div>
              )}

              {lastWin.type === 'WIN' && (
                <div className="space-y-1">
                  <span className="text-emerald-300 font-bold text-base uppercase tracking-wide flex items-center justify-center gap-1">
                    <Zap className="w-5 h-5 text-emerald-400" />
                    <span>¡Premio Secundario Obtencion!</span>
                  </span>
                  <p className="text-xs font-mono text-emerald-100">
                    Coincidencia de {lastWin.symbol?.name}. Ganaste <strong className="text-amber-300 text-sm">+{lastWin.amount.toLocaleString()} MN</strong>
                  </p>
                </div>
              )}

              {lastWin.type === 'LOSS' && (
                <div>
                  <span className="text-xs font-mono text-red-200 block">
                    💀 Anomalía en la Sagrada Línea Temporal. Perdiste -{betAmount} MN. ¡Inténtalo de nuevo!
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Bet Controls & Spin Action */}
          <div className="space-y-4 pt-2">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#070101] p-4 rounded-2xl border border-red-900/40">
              <span className="text-xs font-mono font-bold text-red-300 flex items-center gap-1.5">
                <Coins className="w-4 h-4 text-amber-400" />
                Monto de Apuesta (MN):
              </span>

              <div className="flex flex-wrap items-center gap-2">
                {BET_OPTIONS.map((amt) => (
                  <button
                    key={amt}
                    disabled={isSpinning}
                    onClick={() => setBetAmount(amt)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                      betAmount === amt
                        ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/30 border border-amber-400'
                        : 'bg-[#180505] text-red-200 hover:text-white border border-red-900/50'
                    }`}
                  >
                    {amt} MN
                  </button>
                ))}

                <button
                  disabled={isSpinning}
                  onClick={() => setBetAmount(Math.min(currentBalance, 500))}
                  className="px-3 py-1.5 bg-red-950 text-red-300 border border-red-700 hover:bg-red-900 rounded-xl text-xs font-mono font-bold cursor-pointer transition-colors"
                >
                  MAX
                </button>
              </div>
            </div>

            {/* Spin Lever / Button */}
            <button
              disabled={isSpinning || currentBalance < betAmount}
              onClick={handleSpin}
              className={`w-full py-5 rounded-2xl text-base md:text-lg font-extrabold uppercase tracking-widest transition-all cursor-pointer shadow-xl flex items-center justify-center gap-3 ${
                isSpinning
                  ? 'bg-gray-800 text-gray-400 border border-gray-700 cursor-not-allowed'
                  : currentBalance < betAmount
                  ? 'bg-red-950 text-red-500 border border-red-900/50 cursor-not-allowed'
                  : 'bg-gradient-to-r from-red-600 via-red-500 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white border-2 border-amber-400/60 shadow-red-900/50 hover:scale-[1.01]'
              }`}
            >
              {isSpinning ? (
                <>
                  <RefreshCw className="w-6 h-6 animate-spin text-amber-400" />
                  <span>GIRANDO MULTIVERSO...</span>
                </>
              ) : currentBalance < betAmount ? (
                <span>SALDO INSUFICIENTE ({currentBalance} MN)</span>
              ) : (
                <>
                  <Dices className="w-6 h-6 text-amber-300" />
                  <span>GIRAR TRAGAMONEDAS ({betAmount} MN)</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Sidebar: Paytable & History */}
        <div className="space-y-6">
          {/* Paytable Guide */}
          <div className="bg-[#0c0303] border border-red-900/40 rounded-3xl p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-white font-serif flex items-center gap-2 border-b border-red-900/40 pb-3">
              <Sparkles className="w-5 h-5 text-amber-400" />
              Tabla de Pagos Multiversales
            </h3>

            <div className="space-y-2 text-xs font-mono">
              {SLOT_SYMBOLS.map((sym) => (
                <div key={sym.id} className="flex items-center justify-between bg-[#060101] p-2.5 rounded-xl border border-red-900/20">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{sym.emoji}</span>
                    <span className="text-gray-200 font-semibold">{sym.name}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-amber-400 font-bold block">{sym.jackpotMult}x <span className="text-[10px] text-gray-400">(3)</span></span>
                    <span className="text-emerald-400 text-[10px]">{sym.miniMult}x <span className="text-[10px] text-gray-400">(2)</span></span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Spin History Log */}
          <div className="bg-[#0c0303] border border-red-900/40 rounded-3xl p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-white font-serif flex items-center gap-2 border-b border-red-900/40 pb-3">
              <History className="w-5 h-5 text-red-500" />
              Historial de Giros
            </h3>

            {spinHistory.length === 0 ? (
              <p className="text-xs text-red-300/60 font-mono text-center py-4">
                Aún no has realizado giros en esta sesión.
              </p>
            ) : (
              <div className="space-y-2 font-mono text-xs max-h-60 overflow-y-auto pr-1">
                {spinHistory.map((rec) => (
                  <div key={rec.id} className="bg-[#050101] border border-red-900/30 p-2.5 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-sm tracking-widest">{rec.reels.join(' ')}</span>
                      <span className="text-[10px] text-red-400">({rec.bet} MN)</span>
                    </div>

                    <div className="text-right">
                      {rec.payout > 0 ? (
                        <span className="text-emerald-400 font-bold">+{rec.payout} MN</span>
                      ) : (
                        <span className="text-gray-500">-{rec.bet} MN</span>
                      )}
                      <span className="text-[9px] text-gray-500 block">{rec.timestamp}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
