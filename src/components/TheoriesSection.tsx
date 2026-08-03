import React, { useState } from 'react';
import { Lightbulb, ThumbsUp, Send, Sparkles, Filter, ShieldCheck, User, Coins, TrendingUp, HelpCircle, CheckCircle2, XCircle, Gift, Flame, MessageSquare, Bot, BookOpen } from 'lucide-react';
import { Theory } from '../types';
import { useAuth } from '../context/AuthContext';

interface TheoriesSectionProps {
  theories: Theory[];
  onAddTheory: (theory: Omit<Theory, 'id' | 'upvotes' | 'commentsCount' | 'date' | 'yesCoins' | 'noCoins'>) => void;
  onUpvoteTheory: (theoryId: string) => void;
  onPlaceBet: (theoryId: string, option: 'YES' | 'NO', amount: number) => void;
  onAddComment: (theoryId: string, commentContent: string) => void;
  onLikeComment: (theoryId: string, commentId: string) => void;
  onOpenLoreChat?: (context?: { itemTitle?: string; itemType?: 'teoría' | 'final alternativo'; theoryContent?: string }) => void;
}

export const TheoriesSection: React.FC<TheoriesSectionProps> = ({
  theories,
  onAddTheory,
  onUpvoteTheory,
  onPlaceBet,
  onAddComment,
  onLikeComment,
  onOpenLoreChat,
}) => {
  const { user, setAuthModalOpen, claimDailyReward } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');
  const [showForm, setShowForm] = useState(false);
  const [selectedCoinAmount, setSelectedCoinAmount] = useState<number>(50);
  const [betFeedback, setBetFeedback] = useState<string | null>(null);

  // Comments state
  const [expandedComments, setExpandedComments] = useState<Record<string, boolean>>({});
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});

  const toggleComments = (theoryId: string) => {
    setExpandedComments((prev) => ({
      ...prev,
      [theoryId]: !prev[theoryId],
    }));
  };

  // Form State
  const [author, setAuthor] = useState('');
  const [title, setTitle] = useState('');
  const [seriesTitle, setSeriesTitle] = useState('');
  const [category, setCategory] = useState<Theory['category']>('Spider-Man: Brand New Day');
  const [content, setContent] = useState('');
  const [evidenceInput, setEvidenceInput] = useState('');

  const categories = ['Todas', 'Spider-Man: Brand New Day', 'Secret Wars', 'Doomsday', 'X-Men', 'Vision Quest'];

  const filteredTheories = theories.filter(
    (t) => selectedCategory === 'Todas' || t.category === selectedCategory
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalAuthor = user ? `${user.displayName} (${user.username})` : (author.trim() || 'Agente Anónimo');
    const finalBadge = user ? user.fanRank : 'Investigador Multiversal';

    if (!title.trim() || !content.trim()) return;

    const evidenceArray = evidenceInput
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    onAddTheory({
      author: finalAuthor,
      authorBadge: finalBadge,
      title: title.trim(),
      seriesTitle: seriesTitle.trim() || 'Multiverso MCU',
      category,
      content: content.trim(),
      evidence: evidenceArray.length > 0 ? evidenceArray : ['Conexiones lógicas con el canon de las series.'],
      credibilityScore: Math.floor(Math.random() * 20) + 78,
    });

    setTitle('');
    setContent('');
    setSeriesTitle('');
    setEvidenceInput('');
    setShowForm(false);
  };

  const handleBetClick = (theory: Theory, option: 'YES' | 'NO') => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }

    if (user.nexusEventPoints < selectedCoinAmount) {
      setBetFeedback(`¡No tienes suficientes Monedas Nexus! Necesitas ${selectedCoinAmount} MN. Reclama tu bono diario de +100 MN.`);
      setTimeout(() => setBetFeedback(null), 4000);
      return;
    }

    onPlaceBet(theory.id, option, selectedCoinAmount);

    const optionText = option === 'YES' ? 'SÍ CREO' : 'NO CREO';
    setBetFeedback(`¡Apuesta realizada! Has apostado ${selectedCoinAmount} MN a "${optionText}" en la teoría "${theory.title.slice(0, 30)}..."`);
    setTimeout(() => setBetFeedback(null), 4000);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-[#1c0404] via-[#2d0808] to-black border border-red-800/50 p-6 md:p-8 shadow-2xl space-y-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 text-amber-300 px-3.5 py-1 rounded-full text-xs font-mono">
              <Coins className="w-4 h-4 text-amber-400" />
              <span>Mercado de Apuestas con Monedas Nexus</span>
            </div>
            <h2 className="text-2xl md:text-4xl font-extrabold text-white font-serif">
              Arena de Votación y <span className="text-red-500">Predicciones de Teorías</span>
            </h2>
            <p className="text-xs md:text-sm text-red-200/80 max-w-2xl leading-relaxed">
              Vota <strong className="text-emerald-400">SÍ CREO</strong> o <strong className="text-rose-400">NO CREO</strong> apostando tus Monedas Nexus. <span className="text-amber-300 font-bold">¡A menor porcentaje de la opción, mayor es la ganancia por multiplicador!</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {user && (
              <button
                onClick={claimDailyReward}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold px-4 py-3 rounded-2xl text-xs flex items-center gap-2 shadow-lg shadow-emerald-600/30 cursor-pointer transition-all"
              >
                <Gift className="w-4 h-4" />
                <span>+100 MN Bono Diario</span>
              </button>
            )}

            <button
              onClick={() => setShowForm(!showForm)}
              className="bg-red-600 hover:bg-red-500 text-white font-extrabold px-5 py-3 rounded-2xl text-xs flex items-center gap-2 shadow-lg shadow-red-900/40 cursor-pointer transition-all shrink-0"
            >
              <Sparkles className="w-4 h-4" />
              <span>{showForm ? 'Cerrar Formulario' : 'Publicar Nueva Teoría'}</span>
            </button>
          </div>
        </div>

        {/* Amount Selector Pills Bar */}
        <div className="pt-4 border-t border-red-900/40 flex flex-wrap items-center justify-between gap-4 bg-[#120303]/80 p-4 rounded-2xl">
          <div className="flex items-center gap-2">
            <Coins className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-mono font-bold text-amber-300">Seleccionar Monto de Apuesta:</span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto">
            {[10, 50, 100, 250, 500].map((amt) => (
              <button
                key={amt}
                onClick={() => setSelectedCoinAmount(amt)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                  selectedCoinAmount === amt
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/30'
                    : 'bg-[#1c0606] text-red-200 hover:text-white border border-red-900/40'
                }`}
              >
                {amt} MN
              </button>
            ))}
          </div>
        </div>

        {/* Global Feedback notification */}
        {betFeedback && (
          <div className="bg-amber-500/20 border border-amber-500/50 text-amber-200 p-3.5 rounded-2xl text-xs font-mono animate-fadeIn flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{betFeedback}</span>
          </div>
        )}
      </div>

      {/* New Theory Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-[#0d0303] border-2 border-red-600/50 rounded-3xl p-6 space-y-4 shadow-2xl animate-fadeIn">
          <h3 className="text-base font-bold text-red-400 font-serif flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-amber-400" />
            Registrar Nueva Teoría en la Arena
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-mono text-red-300 mb-1">Autor / Variante AVT</label>
              {user ? (
                <div className="flex items-center gap-2 bg-[#180505] border border-red-800/40 rounded-xl px-3 py-2 text-xs">
                  <img src={user.avatarUrl} alt={user.displayName} className="w-6 h-6 rounded-lg object-cover" />
                  <div className="overflow-hidden">
                    <p className="font-bold text-white text-xs truncate">{user.displayName}</p>
                    <p className="text-[10px] text-red-400 font-mono truncate">{user.username} • {user.fanRank}</p>
                  </div>
                </div>
              ) : (
                <input
                  type="text"
                  placeholder="Ej. Agente_Chronos (@alias)"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  required
                  className="w-full bg-[#180505] border border-red-900/40 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-red-500"
                />
              )}
            </div>

            <div>
              <label className="block text-xs font-mono text-red-300 mb-1">Serie Relacionada</label>
              <input
                type="text"
                placeholder="Ej. Loki / X-Men '97 / Agatha"
                value={seriesTitle}
                onChange={(e) => setSeriesTitle(e.target.value)}
                className="w-full bg-[#180505] border border-red-900/40 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-red-300 mb-1">Categoría</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full bg-[#180505] border border-red-900/40 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
              >
                <option value="Spider-Man: Brand New Day">Spider-Man: Brand New Day</option>
                <option value="Secret Wars">Secret Wars</option>
                <option value="Doomsday">Doomsday</option>
                <option value="X-Men">X-Men</option>
                <option value="Vision Quest">Vision Quest</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-red-300 mb-1">Título de la Teoría</label>
            <input
              type="text"
              placeholder="Ej. Loki usará el Árbol del Tiempo para unir las series animadas y live-action..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full bg-[#180505] border border-red-900/40 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-red-500"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-red-300 mb-1">Explicación de la Teoría</label>
            <textarea
              placeholder="Desarrolla tu teoría con argumentos sólidos y evidencias de las series..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={4}
              required
              className="w-full bg-[#180505] border border-red-900/40 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-red-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-red-300 mb-1">Pistas y Evidencias (Una por línea)</label>
            <textarea
              placeholder="Escribe cada pista en una línea separada..."
              value={evidenceInput}
              onChange={(e) => setEvidenceInput(e.target.value)}
              rows={2}
              className="w-full bg-[#180505] border border-red-900/40 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-red-500 resize-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            {onOpenLoreChat && (
              <button
                type="button"
                onClick={() =>
                  onOpenLoreChat({
                    itemTitle: title || seriesTitle || 'Teoría en borrador',
                    itemType: 'teoría',
                    theoryContent: `${title}: ${content}`,
                  })
                }
                className="bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 cursor-pointer transition-all"
              >
                <Bot className="w-4 h-4 text-amber-400" />
                <span>¿Pasó en los Cómics? Preguntar a IA</span>
              </button>
            )}

            <button
              type="submit"
              className="bg-red-600 hover:bg-red-500 text-white font-bold px-6 py-2.5 rounded-xl text-xs flex items-center gap-2 cursor-pointer shadow-md shadow-red-900/40 ml-auto"
            >
              <Send className="w-4 h-4" />
              <span>Publicar Teoría para Apuestas</span>
            </button>
          </div>
        </form>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        <Filter className="w-4 h-4 text-red-400 shrink-0" />
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              selectedCategory === cat
                ? 'bg-red-600 text-white font-bold shadow-md shadow-red-900/40'
                : 'bg-[#180505] text-red-200 hover:bg-red-950/40'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Theory Cards with Betting Arena */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {filteredTheories.map((theory) => {
          const yesCoins = theory.yesCoins || 100;
          const noCoins = theory.noCoins || 100;
          const totalPool = yesCoins + noCoins;

          const pctYes = totalPool > 0 ? (yesCoins / totalPool) * 100 : 50;
          const pctNo = totalPool > 0 ? (noCoins / totalPool) * 100 : 50;

          const multYes = pctYes > 0 ? 100 / pctYes : 10;
          const multNo = pctNo > 0 ? 100 / pctNo : 10;

          return (
            <div
              key={theory.id}
              className="bg-[#0d0303] border border-red-900/40 rounded-3xl p-6 space-y-5 card-hover-border flex flex-col justify-between shadow-xl"
            >
              {/* Header */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="bg-red-950 border border-red-800/40 text-red-200 text-[10px] font-mono px-2.5 py-1 rounded-full">
                    {theory.category}
                  </span>

                  <div className="flex items-center gap-1.5 text-xs text-amber-400 font-mono bg-amber-950/40 border border-amber-500/30 px-2.5 py-0.5 rounded-full">
                    <Coins className="w-3.5 h-3.5" />
                    <span>Bolsa Total: {totalPool.toLocaleString()} MN</span>
                  </div>
                </div>

                <div>
                  <span className="text-[11px] text-red-400/90 font-mono">📺 {theory.seriesTitle}</span>
                  <h3 className="text-lg font-bold text-white font-serif mt-1 leading-snug">
                    {theory.title}
                  </h3>
                </div>

                <p className="text-xs text-gray-300 leading-relaxed">
                  {theory.content}
                </p>

                {theory.evidence.length > 0 && (
                  <div className="bg-[#050101] p-3 rounded-2xl border border-red-900/30 space-y-1">
                    <span className="text-[10px] font-mono text-amber-400 uppercase tracking-wider block">
                      Evidencias en la Serie:
                    </span>
                    <ul className="list-disc list-inside text-[11px] text-red-200/90 space-y-0.5">
                      {theory.evidence.map((ev, idx) => (
                        <li key={idx} className="line-clamp-1">{ev}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Prediction Arena & Odds */}
              <div className="bg-[#150505] border border-red-800/40 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-amber-300 font-bold flex items-center gap-1">
                    <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
                    <span>Cuotas de Apuesta en Vivo:</span>
                  </span>
                  <span className="text-red-300/80 text-[11px]">
                    Apostando: <strong className="text-amber-400">{selectedCoinAmount} MN</strong>
                  </span>
                </div>

                {/* Progress Bar (% YES vs % NO) */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-mono font-bold">
                    <span className="text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      SÍ CREO: {pctYes.toFixed(1)}% ({multYes.toFixed(2)}x)
                    </span>
                    <span className="text-rose-400 flex items-center gap-1">
                      NO CREO: {pctNo.toFixed(1)}% ({multNo.toFixed(2)}x)
                      <XCircle className="w-3 h-3" />
                    </span>
                  </div>

                  <div className="w-full h-3 bg-black rounded-full overflow-hidden flex border border-red-900/50">
                    <div
                      style={{ width: `${pctYes}%` }}
                      className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all duration-500"
                    />
                    <div
                      style={{ width: `${pctNo}%` }}
                      className="h-full bg-gradient-to-r from-rose-500 to-rose-600 transition-all duration-500"
                    />
                  </div>
                </div>

                {/* Underdog bonus callout */}
                <div className="flex items-center justify-between bg-amber-500/10 border border-amber-500/30 px-3 py-1.5 rounded-xl text-[10px] font-mono">
                  <span className="text-amber-300 flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-amber-400" />
                    <span>Ganancia Mayor: Opción de menor porcentaje paga hasta <strong>{Math.max(multYes, multNo).toFixed(2)}x</strong></span>
                  </span>
                </div>

                {/* Action Voting Buttons */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <button
                    onClick={() => handleBetClick(theory, 'YES')}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>SÍ CREO ({multYes.toFixed(2)}x)</span>
                  </button>

                  <button
                    onClick={() => handleBetClick(theory, 'NO')}
                    className="bg-rose-600 hover:bg-rose-500 text-white font-bold py-2.5 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md shadow-rose-600/20 transition-all cursor-pointer"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>NO CREO ({multNo.toFixed(2)}x)</span>
                  </button>
                </div>
              </div>

              {/* Author Footer & Comments Toggle */}
              <div className="pt-2 border-t border-red-900/30 flex items-center justify-between text-xs text-red-300">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-white">{theory.author}</span>
                  <span className="text-[10px] font-mono text-red-400 font-bold">({theory.date})</span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {onOpenLoreChat && (
                    <button
                      type="button"
                      onClick={() =>
                        onOpenLoreChat({
                          itemTitle: theory.title,
                          itemType: 'teoría',
                          theoryContent: `${theory.title}: ${theory.content}`,
                        })
                      }
                      className="flex items-center gap-1.5 bg-red-950/80 hover:bg-red-900/80 border border-red-700/50 text-amber-300 px-2.5 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer"
                      title="Consultar si esta teoría ocurrió en los cómics de Marvel"
                    >
                      <Bot className="w-3.5 h-3.5 text-amber-400" />
                      <span>¿Pasó en Cómics?</span>
                    </button>
                  )}

                  <button
                    onClick={() => toggleComments(theory.id)}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      expandedComments[theory.id]
                        ? 'bg-red-600 text-white shadow-md shadow-red-900/40'
                        : 'bg-red-950/60 hover:bg-red-900/60 border border-red-800/40 text-red-200'
                    }`}
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Comentarios ({theory.comments?.length || theory.commentsCount || 0})</span>
                  </button>

                  <button
                    onClick={() => onUpvoteTheory(theory.id)}
                    className="flex items-center gap-1.5 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer"
                  >
                    <ThumbsUp className="w-3 h-3" />
                    <span>Aprobar ({theory.upvotes})</span>
                  </button>
                </div>
              </div>

              {/* Collapsible Comments Box */}
              {expandedComments[theory.id] && (
                <div className="bg-[#070101] border border-red-900/50 rounded-2xl p-4 space-y-4 animate-fadeIn mt-2">
                  <h4 className="text-xs font-mono font-bold text-red-300 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-red-400" />
                    <span>Debate Multiversal y Opiniones ({theory.comments?.length || 0})</span>
                  </h4>

                  {/* Formulario para agregar comentario */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const text = commentInputs[theory.id]?.trim();
                      if (!text) return;
                      onAddComment(theory.id, text);
                      setCommentInputs((prev) => ({ ...prev, [theory.id]: '' }));
                    }}
                    className="flex items-center gap-2"
                  >
                    {user ? (
                      <img src={user.avatarUrl} alt={user.displayName} className="w-7 h-7 rounded-lg object-cover shrink-0 border border-red-800/60" />
                    ) : (
                      <User className="w-5 h-5 text-red-400 shrink-0" />
                    )}
                    <input
                      type="text"
                      placeholder={user ? "Escribe tu comentario sobre esta teoría..." : "Escribe tu comentario..."}
                      value={commentInputs[theory.id] || ''}
                      onChange={(e) => setCommentInputs((prev) => ({ ...prev, [theory.id]: e.target.value }))}
                      className="flex-1 bg-[#140404] border border-red-900/60 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-red-500"
                    />
                    <button
                      type="submit"
                      disabled={!commentInputs[theory.id]?.trim()}
                      className="bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-bold p-2 rounded-xl transition-all cursor-pointer shrink-0"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>

                  {/* Lista de Comentarios */}
                  <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar pr-1">
                    {theory.comments && theory.comments.length > 0 ? (
                      theory.comments.map((comment) => (
                        <div key={comment.id} className="bg-[#120303] border border-red-950 rounded-xl p-3 space-y-1">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              {comment.authorAvatar ? (
                                <img src={comment.authorAvatar} alt={comment.author} className="w-5 h-5 rounded-md object-cover" />
                              ) : (
                                <User className="w-3.5 h-3.5 text-red-400" />
                              )}
                              <span className="text-xs font-bold text-white">{comment.author}</span>
                              {comment.authorBadge && (
                                <span className="text-[9px] bg-red-950 border border-red-800/40 text-red-300 font-mono px-1.5 py-0.2 rounded-md">
                                  {comment.authorBadge}
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] text-gray-400 font-mono">{comment.date}</span>
                          </div>

                          <p className="text-xs text-gray-200 leading-normal pl-7">{comment.content}</p>

                          <div className="flex justify-end pt-1">
                            <button
                              type="button"
                              onClick={() => onLikeComment(theory.id, comment.id)}
                              className={`flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-lg transition-colors cursor-pointer ${
                                comment.userLiked ? 'text-amber-400 bg-amber-500/10 font-bold' : 'text-gray-400 hover:text-amber-300'
                              }`}
                            >
                              <ThumbsUp className="w-3 h-3" />
                              <span>{comment.likes || 0}</span>
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-gray-500 text-center py-3 italic">
                        Aún no hay comentarios en esta teoría. ¡Sé el primero en opinar!
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
