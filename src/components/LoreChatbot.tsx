import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Sparkles, BookOpen, Bot, User, RefreshCw, Minimize2, Maximize2, Copy, Check } from 'lucide-react';

export interface ChatContext {
  itemTitle?: string;
  itemType?: 'película' | 'serie' | 'teoría' | 'final alternativo';
  theoryContent?: string;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'model';
  text: string;
  timestamp: string;
}

interface LoreChatbotProps {
  isOpen: boolean;
  onClose: () => void;
  context?: ChatContext | null;
}

const QUICK_PROMPTS = [
  '¿Esto ocurrió alguna vez en los cómics de Marvel?',
  '¿Sería coherente o pasaría esto en el MCU actual?',
  '¿En qué cómic o evento de Marvel está inspirada esta idea?',
  '¿Qué variantes de cómics existen sobre esta historia?',
];

export const LoreChatbot: React.FC<LoreChatbotProps> = ({ isOpen, onClose, context }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      sender: 'model',
      text: '¡Saludos, Agente Multiversal! 👁️📚 Soy el **Archivista de Cómics & El Observador IA**. ¿Tienes dudas sobre si tu teoría o final alternativo **ocurrió en los cómics** o si **pasaría en el MCU**? ¡Hazme cualquier pregunta!',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isMinimized, setIsMinimized] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen, isMinimized]);

  if (!isOpen) return null;

  const handleSend = async (textToSend?: string) => {
    const query = (textToSend || input).trim();
    if (!query || loading) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      // Build history for API
      const historyPayload = messages
        .filter((m) => m.id !== 'welcome-1')
        .map((m) => ({
          role: m.sender,
          text: m.text,
        }));

      const res = await fetch('/api/chat-lore', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          history: historyPayload,
          context: context || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Error al comunicarse con la IA');
      }

      const botMsg: ChatMessage = {
        id: `msg-${Date.now()}-bot`,
        sender: 'model',
        text: data.reply || 'No pude consultar la biblioteca multiversal en este momento.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err: any) {
      console.error('Chat bot error:', err);
      const errorMsg: ChatMessage = {
        id: `msg-${Date.now()}-err`,
        sender: 'model',
        text: `⚠️ **Aviso de la AVT**: Hubo una interferencia temporal (${err.message || 'Error de conexión'}). Por favor reintenta.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Simple Markdown parser for bold and bullet points in messages
  const renderFormattedText = (rawText: string) => {
    const lines = rawText.split('\n');
    return lines.map((line, idx) => {
      // Replace **text** with <strong>text</strong>
      const parts = line.split(/(\*\*.*?\*\*)/g);
      const formattedParts = parts.map((part, pIdx) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={pIdx} className="font-bold text-red-200">{part.slice(2, -2)}</strong>;
        }
        return part;
      });

      if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
        return (
          <li key={idx} className="ml-4 list-disc text-gray-200 my-0.5">
            {formattedParts}
          </li>
        );
      }

      return (
        <p key={idx} className={line.trim() === '' ? 'h-2' : 'my-1 leading-relaxed'}>
          {formattedParts}
        </p>
      );
    });
  };

  return (
    <div
      className={`fixed z-50 transition-all duration-300 ${
        isMinimized
          ? 'bottom-5 right-5 w-80 bg-[#0d0202] border border-red-600/70 rounded-2xl shadow-2xl p-3'
          : 'bottom-4 right-4 sm:bottom-6 sm:right-6 w-[92vw] sm:w-[450px] h-[580px] max-h-[85vh] bg-[#090101] border-2 border-red-600/70 rounded-3xl shadow-[0_0_50px_rgba(220,38,38,0.3)] flex flex-col overflow-hidden backdrop-blur-xl'
      }`}
    >
      {/* Header */}
      <div className="bg-[#140303] border-b border-red-900/60 p-3.5 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-600 to-amber-600 flex items-center justify-center text-white shadow-md shadow-red-900/50">
              <Bot className="w-5 h-5" />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-[#090101] rounded-full animate-pulse" />
          </div>

          <div>
            <h3 className="text-xs font-black text-white font-serif tracking-wide flex items-center gap-1.5">
              <span>Cómics & Lore Bot</span>
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            </h3>
            <p className="text-[10px] text-red-300 font-mono">Asistente de Teorías & Cómics MCU</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsMinimized(!isMinimized)}
            className="p-1.5 text-gray-400 hover:text-white hover:bg-red-950/60 rounded-lg transition-colors cursor-pointer"
            title={isMinimized ? 'Expandir' : 'Minimizar'}
          >
            {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
          </button>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-950/60 rounded-lg transition-colors cursor-pointer"
            title="Cerrar Chatbot"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Minimized Body */}
      {isMinimized ? (
        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="text-xs text-gray-300 truncate">Haz tus preguntas sobre los Cómics</span>
          <button
            onClick={() => setIsMinimized(false)}
            className="bg-red-600 hover:bg-red-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-lg cursor-pointer"
          >
            Abrir
          </button>
        </div>
      ) : (
        <>
          {/* Active Context Banner */}
          {context && (context.itemTitle || context.theoryContent) && (
            <div className="bg-red-950/60 border-b border-red-900/40 px-3.5 py-2 flex items-center gap-2 text-[11px] text-red-200 font-mono shrink-0">
              <BookOpen className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <div className="truncate">
                <span className="text-gray-400">Contexto:</span>{' '}
                <strong className="text-amber-300">{context.itemTitle || 'Teoría activa'}</strong>
                {context.itemType && <span className="text-red-400"> ({context.itemType})</span>}
              </div>
            </div>
          )}

          {/* Quick Suggestions Chips */}
          <div className="bg-[#0e0202] border-b border-red-900/30 p-2 overflow-x-auto custom-scrollbar flex gap-1.5 shrink-0">
            {QUICK_PROMPTS.map((promptText, i) => (
              <button
                key={i}
                onClick={() => handleSend(promptText)}
                disabled={loading}
                className="whitespace-nowrap bg-red-950/50 hover:bg-red-900/70 border border-red-800/50 text-red-200 text-[10px] px-2.5 py-1 rounded-full font-sans transition-all cursor-pointer shrink-0 disabled:opacity-50"
              >
                {promptText}
              </button>
            ))}
          </div>

          {/* Message History */}
          <div className="flex-1 p-3.5 overflow-y-auto space-y-3.5 custom-scrollbar bg-[#060000]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender === 'model' && (
                  <div className="w-7 h-7 rounded-lg bg-red-900/80 border border-red-600/60 flex items-center justify-center text-amber-300 shrink-0 mt-0.5">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`relative max-w-[85%] rounded-2xl p-3 text-xs shadow-md ${
                    msg.sender === 'user'
                      ? 'bg-red-700 text-white rounded-tr-none'
                      : 'bg-[#150404] border border-red-900/60 text-gray-200 rounded-tl-none space-y-1'
                  }`}
                >
                  <div className="text-xs">{renderFormattedText(msg.text)}</div>

                  <div className="flex items-center justify-between gap-2 pt-1 text-[9px] text-gray-400 font-mono">
                    <span>{msg.timestamp}</span>

                    {msg.sender === 'model' && (
                      <button
                        onClick={() => handleCopy(msg.id, msg.text)}
                        className="text-gray-400 hover:text-white transition-colors cursor-pointer"
                        title="Copiar respuesta"
                      >
                        {copiedId === msg.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      </button>
                    )}
                  </div>
                </div>

                {msg.sender === 'user' && (
                  <div className="w-7 h-7 rounded-lg bg-red-950 border border-red-800 flex items-center justify-center text-red-300 shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}

            {/* Loading Spinner */}
            {loading && (
              <div className="flex gap-2.5 justify-start">
                <div className="w-7 h-7 rounded-lg bg-red-900/80 border border-red-600/60 flex items-center justify-center text-amber-300 shrink-0">
                  <Bot className="w-4 h-4 animate-spin" />
                </div>
                <div className="bg-[#150404] border border-red-900/60 rounded-2xl rounded-tl-none p-3 text-xs text-red-300 flex items-center gap-2 font-mono animate-pulse">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-red-500" />
                  <span>Consultando los registros del Multiverso y cómics...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 bg-[#110202] border-t border-red-900/60 flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              placeholder="Ej: ¿Qué pasó con Thanos en los cómics tras el chasquido?"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              className="flex-1 bg-[#1c0505] border border-red-900/60 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-red-500 transition-colors"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 disabled:opacity-50 text-white font-bold p-2.5 rounded-xl transition-all cursor-pointer shrink-0 shadow-md shadow-red-900/40"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </>
      )}
    </div>
  );
};
