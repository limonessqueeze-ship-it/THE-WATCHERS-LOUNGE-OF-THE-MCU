import React, { useState } from 'react';
import { X, Shield, Edit3, LogOut, Check, Sparkles, Copy, Coins, Award } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { FanRank } from '../types';
import { PRESET_AVATARS } from '../lib/authService';

const FAN_RANKS: { rank: FanRank; label: string; desc: string }[] = [
  { rank: 'Civil', label: 'Civil', desc: 'Espectador' },
  { rank: 'Agente de SHIELD', label: 'Agente de S.H.I.E.L.D.', desc: 'Táctico' },
  { rank: 'Variante de Loki', label: 'Variante de Loki', desc: 'Multiversal' },
  { rank: 'Agente de la AVT', label: 'Agente de la AVT', desc: 'AVT Guardián' },
  { rank: 'Maestro de las Artes Místicas', label: 'Maestro Místico', desc: 'Protector' },
  { rank: 'The Watcher', label: 'The Watcher', desc: 'Observador' },
  { rank: 'Rey de las Apuestas', label: 'Rey de las Apuestas', desc: 'Apostador Supremo' },
];

export const UserProfileModal: React.FC = () => {
  const { user, profileModalOpen, setProfileModalOpen, logout, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [copiedUid, setCopiedUid] = useState(false);

  // Edit states
  const [username, setUsername] = useState(user?.username || '');
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [fanRank, setFanRank] = useState<FanRank>(user?.fanRank || 'Civil');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || PRESET_AVATARS[0].url);
  const [bio, setBio] = useState(user?.bio || '');
  const [saving, setSaving] = useState(false);

  if (!profileModalOpen || !user) return null;

  const handleCopyUid = () => {
    navigator.clipboard.writeText(user.uid);
    setCopiedUid(true);
    setTimeout(() => setCopiedUid(false), 2000);
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const formattedAlias = username.startsWith('@') ? username : `@${username}`;
      await updateProfile({
        username: formattedAlias,
        displayName: displayName || username,
        fanRank,
        avatarUrl,
        bio,
      });
      setIsEditing(false);
    } catch (err) {
      console.error('Failed to update profile:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-xl bg-[#0d0202] border border-red-800/60 rounded-2xl shadow-[0_0_50px_rgba(220,38,38,0.25)] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Banner */}
        <div className="relative h-28 bg-gradient-to-r from-red-950 via-[#180303] to-black overflow-hidden border-b border-red-900/40">
          <button
            onClick={() => setProfileModalOpen(false)}
            className="absolute top-3 right-3 z-10 text-white/80 hover:text-white p-1.5 rounded-xl bg-black/60 backdrop-blur-md hover:bg-black/80 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Profile Card Main */}
        <div className="relative px-6 pb-6 pt-0 space-y-6 overflow-y-auto custom-scrollbar">
          {/* Avatar & Header Info */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12">
            <div className="flex items-end gap-4">
              <div className="relative w-24 h-24 rounded-2xl border-4 border-[#0d0202] bg-black shadow-xl overflow-hidden shrink-0">
                <img src={isEditing ? avatarUrl : user.avatarUrl} alt={user.displayName} className="w-full h-full object-cover" />
              </div>

              <div>
                <h3 className="text-xl font-extrabold font-serif text-white tracking-wide flex items-center gap-2">
                  <span>{user.displayName}</span>
                </h3>
                <p className="text-xs text-red-400 font-mono font-bold tracking-wider">{user.username}</p>
                <div className="mt-1 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border font-mono shadow-sm border-red-700/60 bg-red-950/80 text-red-300">
                  <Shield className="w-3 h-3 text-red-400" />
                  <span>{user.fanRank}</span>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-2">
              {!isEditing ? (
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-1.5 bg-red-950/60 hover:bg-red-900/80 border border-red-800/50 text-red-200 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5 text-red-400" />
                  <span>Editar Perfil</span>
                </button>
              ) : (
                <button
                  onClick={handleSaveProfile}
                  disabled={saving}
                  className="flex items-center gap-1.5 bg-red-600 hover:bg-red-500 text-white font-bold px-4 py-1.5 rounded-xl text-xs shadow-md transition-all cursor-pointer"
                >
                  {saving ? (
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Guardar</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* User ID Section */}
          <div className="bg-black border border-red-900/40 rounded-xl p-3 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-red-300 overflow-hidden">
              <span className="font-mono text-[10px] uppercase text-red-400/80 shrink-0">ID Usuario:</span>
              <span className="font-mono truncate text-gray-300">{user.uid}</span>
            </div>
            <button
              onClick={handleCopyUid}
              className="flex items-center gap-1 text-[11px] font-mono text-red-300 hover:text-red-400 transition-colors shrink-0 cursor-pointer"
            >
              <Copy className="w-3 h-3" />
              <span>{copiedUid ? '¡Copiado!' : 'Copiar'}</span>
            </button>
          </div>

          {/* Bio / Description */}
          {!isEditing ? (
            <div className="bg-black/60 border border-red-900/30 rounded-xl p-4">
              <p className="text-xs text-red-100/90 leading-relaxed italic">
                "{user.bio || 'Sin biografía registrada.'}"
              </p>
            </div>
          ) : (
            <div className="space-y-4 bg-black p-4 rounded-xl border border-red-800/40">
              <h4 className="text-xs font-bold uppercase tracking-wider text-red-400 font-mono">
                Editar Información
              </h4>

              {/* Username Edit */}
              <div>
                <label className="block text-[11px] font-semibold text-red-200 mb-1">
                  Alias (@alias)
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-[#0a0202] border border-red-800/40 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-red-500"
                />
              </div>

              {/* Display Name Edit */}
              <div>
                <label className="block text-[11px] font-semibold text-red-200 mb-1">
                  Nombre Visible
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full bg-[#0a0202] border border-red-800/40 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-red-500"
                />
              </div>

              {/* Bio Edit */}
              <div>
                <label className="block text-[11px] font-semibold text-red-200 mb-1">
                  Biografía
                </label>
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full bg-[#0a0202] border border-red-800/40 rounded-xl p-2 text-xs text-white focus:outline-none focus:border-red-500 resize-none"
                />
              </div>

              {/* Avatar Preset Select */}
              <div>
                <label className="block text-[11px] font-semibold text-red-200 mb-2">
                  Cambiar Avatar
                </label>
                <div className="grid grid-cols-6 gap-2">
                  {PRESET_AVATARS.map((av) => (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => setAvatarUrl(av.url)}
                      className={`relative rounded-xl overflow-hidden border-2 transition-all p-0.5 cursor-pointer ${
                        avatarUrl === av.url
                          ? 'border-red-500 scale-105'
                          : 'border-red-900/30 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={av.url} alt={av.name} className="w-full h-8 object-cover rounded-lg" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Fan Rank Select */}
              <div>
                <label className="block text-[11px] font-semibold text-red-200 mb-2">
                  Rango
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {FAN_RANKS.map((r) => (
                    <button
                      key={r.rank}
                      type="button"
                      onClick={() => setFanRank(r.rank)}
                      className={`p-2 rounded-xl border text-left text-xs font-semibold transition-all cursor-pointer ${
                        fanRank === r.rank
                          ? 'border-red-500 bg-red-950/60 text-white'
                          : 'border-red-900/30 text-gray-400 hover:border-red-800'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* User Stats Card */}
          <div className="bg-black border border-red-900/30 rounded-xl p-4 flex items-center justify-between font-mono text-xs">
            <div className="flex items-center gap-3">
              <Coins className="w-6 h-6 text-amber-400" />
              <div>
                <span className="text-[10px] text-gray-400 block uppercase">Saldo Monedas Nexus</span>
                <span className="text-lg font-bold text-amber-400">{user.nexusEventPoints || 150} MN</span>
              </div>
            </div>
          </div>

          {/* Logout Button */}
          <div className="pt-2 border-t border-red-900/40 flex justify-end">
            <button
              onClick={logout}
              className="flex items-center gap-2 bg-red-950/60 hover:bg-red-900/80 border border-red-500/40 text-red-300 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Cerrar Sesión</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
