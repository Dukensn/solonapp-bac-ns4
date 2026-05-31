import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Mail, Lock, User, Eye, EyeOff,
  AlertCircle, Loader2, CheckCircle2,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { upsertProfile } from '../services/supabaseService';
import { useStore } from '../store/useStore';
import { SolonLogo } from '../components/SolonLogo';
import { Button } from '../components/ui/Button';
import { cn } from '../lib/utils';

type Mode = 'login' | 'signup' | 'reset_sent';

// ── Traduction des messages d'erreur Supabase ─────────────────────────────────
function parseAuthError(msg: string): string {
  if (!msg) return 'Erreur inconnue.';
  if (msg.includes('Invalid login credentials') || msg.includes('invalid_credentials'))
    return 'Email ou mot de passe incorrect.';
  if (msg.includes('déjà utilisé') || msg.includes('already') || msg.includes('registered'))
    return 'Cet email est déjà utilisé. Connecte-toi à la place.';
  if (msg.includes('Password should be at least') || msg.includes('6 caractères'))
    return 'Le mot de passe doit contenir au moins 6 caractères.';
  if (msg.includes('Email not confirmed'))
    return 'Email non confirmé. Utilise "Mot de passe oublié" ou contacte le support.';
  if (msg.includes('signup_disabled') || msg.includes('Signups not allowed'))
    return 'Inscriptions temporairement indisponibles. Réessaie dans un moment.';
  if (msg.includes('rate limit') || msg.includes('too many') || msg.includes('over_email'))
    return 'Trop de tentatives. Attends 5 minutes puis réessaie.';
  if (msg.includes('network') || msg.includes('fetch') || msg.includes('Failed to fetch'))
    return 'Pas de connexion internet. Vérifie ta connexion.';
  return msg;
}

// ── Écran principal ───────────────────────────────────────────────────────────
export const AuthScreen: React.FC = () => {
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const switchMode = (next: 'login' | 'signup') => {
    setMode(next);
    setError(null);
  };

  // ── Connexion ───────────────────────────────────────────────────────────────
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });
      if (signInError) throw new Error(parseAuthError(signInError.message));
      // Navigation gérée par onAuthStateChange dans App.tsx
    } catch (err: any) {
      setError(err?.message ?? 'Erreur inconnue.');
    } finally {
      setLoading(false);
    }
  };

  // ── Inscription (email autoconfirm activé → session immédiate) ──────────────
  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: { data: { name: name.trim() } },
      });

      if (signUpError) throw new Error(parseAuthError(signUpError.message));

      if (data.session) {
        // ✅ Session immédiate (mailer_autoconfirm activé sur Supabase)
        if (data.user) {
          await upsertProfile(data.user.id, {
            name: name.trim(),
            filiere: useStore.getState().filiere as any,
          });
        }
        // Navigation gérée par onAuthStateChange dans App.tsx
      } else if (data.user && !data.session) {
        // Email déjà utilisé (Supabase retourne user sans session silencieusement)
        const identities = (data.user as any).identities ?? [];
        if (identities.length === 0) {
          setError('Cet email est déjà utilisé. Connecte-toi à la place.');
          setMode('login');
        } else {
          // Ne devrait pas arriver si autoconfirm est activé
          setError('Compte créé ! Connecte-toi maintenant.');
          setMode('login');
        }
      }
    } catch (err: any) {
      setError(err?.message ?? 'Erreur inconnue.');
    } finally {
      setLoading(false);
    }
  };

  // ── Réinitialisation du mot de passe ────────────────────────────────────────
  const handlePasswordReset = async () => {
    if (!email.trim()) {
      setError("Entre ton email d'abord.");
      return;
    }
    setLoading(true);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(
      email.trim().toLowerCase(),
      { redirectTo: 'https://mpilzobkbyogsnuosrwa.supabase.co' },
    );
    setLoading(false);
    if (resetError) {
      setError(parseAuthError(resetError.message));
    } else {
      setError(null);
      setMode('reset_sent');
    }
  };

  // ── Écran "email réinitialisation envoyé" ───────────────────────────────────
  if (mode === 'reset_sent') {
    return (
      <div className="flex flex-col min-h-screen bg-bg-secondary p-6 justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-sm mx-auto text-center space-y-6"
        >
          <div className="w-20 h-20 bg-success/10 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 size={40} className="text-success" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-text-primary">Email envoyé !</h2>
            <p className="text-sm text-text-secondary leading-relaxed">
              Un lien de réinitialisation a été envoyé à <strong>{email}</strong>.
              Vérifie ta boîte mail (et les spams).
            </p>
          </div>
          <Button
            variant="secondary"
            fullWidth
            onClick={() => { setMode('login'); setError(null); }}
          >
            Retour à la connexion
          </Button>
        </motion.div>
      </div>
    );
  }

  // ── Formulaire principal ────────────────────────────────────────────────────
  return (
    <div className="flex flex-col min-h-screen bg-bg-secondary px-5 justify-center">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-sm mx-auto"
      >
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <SolonLogo size={68} className="mb-3 shadow-lg rounded-full" />
          <h2 className="text-xl font-black text-accent tracking-wider">SolonApp</h2>
          <p className="text-xs text-text-tertiary mt-1">Révise smarter. Réussis ton BAC.</p>
        </div>

        {/* Tabs */}
        <div className="flex bg-bg-tertiary rounded-2xl p-1 mb-5">
          <button
            onClick={() => switchMode('login')}
            className={cn(
              'flex-1 py-2.5 text-sm font-semibold rounded-xl transition-all',
              mode === 'login'
                ? 'bg-white shadow text-text-primary'
                : 'text-text-tertiary hover:text-text-secondary',
            )}
          >
            Connexion
          </button>
          <button
            onClick={() => switchMode('signup')}
            className={cn(
              'flex-1 py-2.5 text-sm font-semibold rounded-xl transition-all',
              mode === 'signup'
                ? 'bg-white shadow text-text-primary'
                : 'text-text-tertiary hover:text-text-secondary',
            )}
          >
            Inscription
          </button>
        </div>

        {/* Card */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-border">
          <h1 className="text-lg font-bold text-text-primary mb-5 text-center">
            {mode === 'login' ? 'Bon retour 👋' : 'Créer un compte'}
          </h1>

          <form
            onSubmit={mode === 'login' ? handleLogin : handleSignup}
            className="space-y-4"
          >
            {/* Nom (inscription seulement) */}
            <AnimatePresence initial={false}>
              {mode === 'signup' && (
                <motion.div
                  key="name-field"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  style={{ overflow: 'hidden' }}
                >
                  <label className="text-[11px] font-bold text-text-secondary uppercase tracking-widest block mb-1.5">
                    Nom complet
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" size={17} />
                    <input
                      type="text"
                      required
                      autoComplete="name"
                      placeholder="Prénom et Nom"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      className="w-full h-12 pl-10 pr-4 bg-bg-secondary rounded-xl text-sm focus:ring-2 focus:ring-accent/30 focus:bg-white outline-none transition-all"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Email */}
            <div>
              <label className="text-[11px] font-bold text-text-secondary uppercase tracking-widest block mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" size={17} />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="exemple@email.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full h-12 pl-10 pr-4 bg-bg-secondary rounded-xl text-sm focus:ring-2 focus:ring-accent/30 focus:bg-white outline-none transition-all"
                />
              </div>
            </div>

            {/* Mot de passe */}
            <div>
              <div className="flex items-baseline justify-between mb-1.5">
                <label className="text-[11px] font-bold text-text-secondary uppercase tracking-widest">
                  Mot de passe
                </label>
                {mode === 'signup' && (
                  <span className="text-[10px] text-text-tertiary">6 caractères min.</span>
                )}
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" size={17} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full h-12 pl-10 pr-11 bg-bg-secondary rounded-xl text-sm focus:ring-2 focus:ring-accent/30 focus:bg-white outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-tertiary hover:text-text-secondary transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {/* Message d'erreur ou de succès */}
            <AnimatePresence>
              {error && (
                <motion.div
                  key="error"
                  initial={{ opacity: 0, y: -4, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: 'auto' }}
                  exit={{ opacity: 0, y: -4, height: 0 }}
                  className={cn(
                    'flex items-start gap-2 p-3 rounded-xl text-sm border',
                    error.startsWith('✅')
                      ? 'bg-green-50 border-green-100 text-green-700'
                      : 'bg-red-50 border-red-100 text-red-600',
                  )}
                >
                  <AlertCircle size={15} className="shrink-0 mt-0.5" />
                  <span>{error}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Bouton principal */}
            <Button fullWidth type="submit" disabled={loading} className="h-12 mt-1">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 size={18} className="animate-spin" />
                  {mode === 'login' ? 'Connexion…' : 'Création du compte…'}
                </span>
              ) : mode === 'login' ? (
                'Se connecter'
              ) : (
                'Créer mon compte'
              )}
            </Button>
          </form>

          {/* Mot de passe oublié */}
          {mode === 'login' && (
            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={handlePasswordReset}
                disabled={loading}
                className="text-xs text-text-tertiary hover:text-accent transition-colors disabled:opacity-50"
              >
                Mot de passe oublié ?
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
