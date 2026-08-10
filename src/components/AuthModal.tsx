import React, { useState, useRef } from 'react';
import { X, Lock, Mail, User, Shield, AlertCircle, ArrowRight, Upload, Camera } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { FanRank } from '../types';
import { resizeAndCompressImage, DEFAULT_AVATAR } from '../lib/authService';

const FAN_RANKS: { rank: FanRank; label: string; desc: string; color: string }[] = [
  { rank: 'Civil', label: 'Civil', desc: 'Espectador', color: 'border-slate-500 text-slate-300' },
  { rank: 'Agente de SHIELD', label: 'Agente de S.H.I.E.L.D.', desc: 'Táctico', color: 'border-red-500 text-red-400' },
  { rank: 'Variante de Loki', label: 'Variante de Loki', desc: 'Multiversal', color: 'border-emerald-500 text-emerald-400' },
  { rank: 'Agente de la AVT', label: 'Agente de la AVT', desc: 'AVT Guardián', color: 'border-amber-500 text-amber-400' },
  { rank: 'Maestro de las Artes Místicas', label: 'Maestro Místico', desc: 'Protector', color: 'border-red-600 text-red-500' },
  { rank: 'The Watcher', label: 'The Watcher', desc: 'Observador', color: 'border-amber-400 text-amber-300' },
  { rank: 'Rey de las Apuestas', label: 'Rey de las Apuestas', desc: 'Apostador Supremo', color: 'border-amber-500 text-amber-400' },
];

export const AuthModal: React.FC = () => {
  const { authModalOpen, setAuthModalOpen, login, register, loginGoogle, loginGuest } = useAuth();
  const [isRegister, setIsRegister] = useState(false);

  // Form States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [fanRank, setFanRank] = useState<FanRank>('Civil');
  const [selectedAvatar, setSelectedAvatar] = useState(DEFAULT_AVATAR);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!authModalOpen) return null;

  const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setUploadingAvatar(true);
    try {
      const dataUrl = await resizeAndCompressImage(file);
      setSelectedAvatar(dataUrl);
    } catch (err: any) {
      console.error('Error loading avatar image:', err);
      setError(err.message || 'No se pudo procesar la imagen seleccionada.');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleAuthError = (err: any) => {
    console.error('Auth Error:', err);
    let msg = 'Ocurrió un error al autenticar.';
    if (err.code === 'auth/operation-not-allowed' || String(err.message).includes('operation-not-allowed')) {
      msg = '⚠️ El método de autenticación (Correo/Contraseña o Google) no está activado en Firebase Console > Authentication > Sign-in method. Puedes usar el botón "⚡ Acceso Invitado / Demo" de abajo para ingresar de inmediato.';
    } else if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
      msg = 'Credenciales incorrectas. Verifica tu correo y contraseña.';
    } else if (err.code === 'auth/email-already-in-use') {
      msg = 'Este correo ya está registrado. Intenta iniciar sesión.';
    } else if (err.code === 'auth/weak-password') {
      msg = 'La contraseña debe tener al menos 6 caracteres.';
    } else if (err.code === 'auth/invalid-email') {
      msg = 'Formato de correo electrónico inválido.';
    } else if (err.message) {
      msg = err.message;
    }
    setError(msg);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isRegister) {
        if (!username) {
          setError('Por favor ingresa un nombre de usuario (@alias).');
          setLoading(false);
          return;
        }
        await register(
          email,
          password,
          username,
          displayName || username,
          fanRank,
          selectedAvatar
        );
      } else {
        await login(email, password);
      }
    } catch (err: any) {
      handleAuthError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setError(null);
    setLoading(true);
    try {
      await loginGoogle();
    } catch (err: any) {
      handleAuthError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGuestAuth = async () => {
    setError(null);
    setLoading(true);
    try {
      await loginGuest(
        displayName || (username ? username : 'Agente Multiversal'),
        username || '@agente_nexus',
        fanRank || 'Variante de Loki'
      );
    } catch (err: any) {
      console.error('Guest Auth Error:', err);
      setError('Error al ingresar como invitado.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg bg-[#0d0202] border border-red-800/60 rounded-2xl shadow-[0_0_50px_rgba(220,38,38,0.25)] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="relative p-6 border-b border-red-900/40 bg-gradient-to-r from-red-950/80 via-[#120303] to-black">
          <button
            onClick={() => setAuthModalOpen(false)}
            className="absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded-lg hover:bg-red-950/40 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-600 to-red-800 p-[2px] shadow-lg shadow-red-900/40">
              <div className="w-full h-full bg-black rounded-[10px] flex items-center justify-center font-serif font-black text-red-500">
                W
              </div>
            </div>
            <div>
              <h2 className="text-xl font-bold font-serif text-white tracking-wide">
                {isRegister ? 'Registro de Usuario' : 'Acceso a The Watchers Lounge'}
              </h2>
              <p className="text-xs text-red-300/70 font-mono">
                {isRegister ? 'Crea tu perfil y accede a las apuestas' : 'Identifícate para interactuar'}
              </p>
            </div>
          </div>

          {/* Toggle Tabs */}
          <div className="flex bg-black p-1 rounded-xl border border-red-900/40 mt-4">
            <button
              onClick={() => { setIsRegister(false); setError(null); }}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                !isRegister
                  ? 'bg-red-600 text-white shadow-md shadow-red-900/40 font-bold'
                  : 'text-red-200 hover:text-white'
              }`}
            >
              Iniciar Sesión
            </button>
            <button
              onClick={() => { setIsRegister(true); setError(null); }}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                isRegister
                  ? 'bg-red-600 text-white shadow-md shadow-red-900/40 font-bold'
                  : 'text-red-200 hover:text-white'
              }`}
            >
              Crear Cuenta
            </button>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-6 overflow-y-auto space-y-5 custom-scrollbar">
          {error && (
            <div className="flex items-center gap-3 bg-red-950/80 border border-red-500/60 text-red-200 text-xs p-3 rounded-xl animate-fade-in">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          {/* Auth Options Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleGoogleAuth}
              disabled={loading}
              className="flex items-center justify-center gap-2 bg-[#180404] hover:bg-[#280606] border border-red-800/40 text-slate-200 py-2.5 px-3 rounded-xl text-xs font-semibold transition-all shadow-md group disabled:opacity-50 cursor-pointer"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Google</span>
            </button>

            <button
              type="button"
              onClick={handleGuestAuth}
              disabled={loading}
              className="flex items-center justify-center gap-2 bg-gradient-to-r from-amber-600/30 via-red-950 to-amber-600/30 hover:from-amber-600/50 hover:to-amber-600/50 border border-amber-500/50 text-amber-200 py-2.5 px-3 rounded-xl text-xs font-bold transition-all shadow-md group disabled:opacity-50 cursor-pointer"
            >
              <span>⚡ Acceso Invitado</span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="h-px bg-red-900/40 flex-1" />
            <span className="text-[11px] text-red-400 uppercase tracking-wider font-mono">o correo</span>
            <div className="h-px bg-red-900/40 flex-1" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-red-200 mb-1">
                Correo Electrónico
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-red-400" />
                <input
                  type="email"
                  required
                  placeholder="usuario@correo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-black border border-red-900/50 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-red-400/30 focus:outline-none focus:border-red-500 transition-colors"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold text-red-200 mb-1">
                Contraseña
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-red-400" />
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-black border border-red-900/50 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-red-400/30 focus:outline-none focus:border-red-500 transition-colors"
                />
              </div>
            </div>

            {/* Registration Extra Fields */}
            {isRegister && (
              <>
                {/* Username (@alias) */}
                <div>
                  <label className="block text-xs font-semibold text-red-200 mb-1">
                    Alias (@alias)
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-red-400" />
                    <input
                      type="text"
                      required
                      placeholder="@usuario_01"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full bg-black border border-red-900/50 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-red-400/30 focus:outline-none focus:border-red-500 transition-colors"
                    />
                  </div>
                </div>

                {/* Display Name */}
                <div>
                  <label className="block text-xs font-semibold text-red-200 mb-1">
                    Nombre Visible
                  </label>
                  <input
                    type="text"
                    placeholder="Nombre"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full bg-black border border-red-900/50 rounded-xl px-3 py-2 text-xs text-white placeholder-red-400/30 focus:outline-none focus:border-red-500 transition-colors"
                  />
                </div>

                {/* Avatar Selection from Computer */}
                <div>
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    className="hidden"
                    onChange={handleAvatarFileChange}
                  />
                  <label className="block text-xs font-semibold text-red-200 mb-2">
                    Foto de Perfil (Subir desde tu equipo)
                  </label>
                  <div className="bg-red-950/30 border border-red-900/50 rounded-xl p-3 flex items-center gap-3">
                    <img
                      src={selectedAvatar}
                      alt="Avatar seleccionado"
                      className="w-12 h-12 rounded-xl object-cover border border-red-800/60 bg-black shrink-0"
                    />
                    <div className="flex-1 space-y-1">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploadingAvatar}
                        className="w-full flex items-center justify-center gap-2 bg-red-950/80 hover:bg-red-900 border border-red-700/60 text-red-200 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer"
                      >
                        {uploadingAvatar ? (
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <>
                            <Upload className="w-4 h-4 text-red-400" />
                            <span>Seleccionar Imagen de tu Computadora</span>
                          </>
                        )}
                      </button>
                      <p className="text-[10px] text-gray-400 text-center">
                        Archivos JPG, PNG, WEBP de tu biblioteca local
                      </p>
                    </div>
                  </div>
                </div>

                {/* Fan Rank Selection */}
                <div>
                  <label className="block text-xs font-semibold text-red-200 mb-2 flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-red-400" />
                    <span>Selecciona tu Rango</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {FAN_RANKS.map((item) => (
                      <button
                        key={item.rank}
                        type="button"
                        onClick={() => setFanRank(item.rank)}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          fanRank === item.rank
                            ? `${item.color} bg-red-950/60 shadow-sm`
                            : 'border-red-900/30 bg-black text-gray-400 hover:border-red-800'
                        }`}
                      >
                        <p className="text-xs font-bold">{item.label}</p>
                        <p className="text-[10px] text-gray-400 line-clamp-1">{item.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold py-3 px-4 rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-red-900/40 transition-all disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>{isRegister ? 'Crear Perfil' : 'Iniciar Sesión'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
