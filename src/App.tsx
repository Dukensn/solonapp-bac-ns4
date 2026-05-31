/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState, lazy, Suspense } from 'react';
import { motion, AnimatePresence } from 'motion/react';

import { supabase } from './lib/supabase';
import { syncUserFromSupabase } from './hooks/useSupabaseAuth';
import { useStore } from './store/useStore';
import { useCapacitorInit } from './hooks/useCapacitorInit';

import { SolonLogo } from './components/SolonLogo';

// ── Chargement paresseux des écrans (code splitting) ─────────────────────────
// Seuls OnboardingScreen et AuthScreen sont chargés immédiatement car visibles
// avant la session. Tous les autres écrans se chargent à la demande.
import { OnboardingScreen } from './screens/OnboardingScreen';
import { AuthScreen } from './screens/AuthScreen';

const HomeScreen         = lazy(() => import('./screens/HomeScreen').then(m => ({ default: m.HomeScreen })));
const SubjectDetailScreen= lazy(() => import('./screens/SubjectDetailScreen').then(m => ({ default: m.SubjectDetailScreen })));
const OralTestScreen     = lazy(() => import('./screens/OralTestScreen').then(m => ({ default: m.OralTestScreen })));
const TestResultScreen   = lazy(() => import('./screens/TestResultScreen').then(m => ({ default: m.TestResultScreen })));
const ChatScreen         = lazy(() => import('./screens/ChatScreen').then(m => ({ default: m.ChatScreen })));
const PodcastScreen      = lazy(() => import('./screens/PodcastScreen').then(m => ({ default: m.PodcastScreen })));
const ForecastScreen     = lazy(() => import('./screens/ForecastScreen').then(m => ({ default: m.ForecastScreen })));
const ProfileScreen      = lazy(() => import('./screens/ProfileScreen').then(m => ({ default: m.ProfileScreen })));
const AdminScreen        = lazy(() => import('./screens/AdminScreen').then(m => ({ default: m.AdminScreen })));
const SubscriptionScreen = lazy(() => import('./screens/SubscriptionScreen').then(m => ({ default: m.SubscriptionScreen })));
const PaymentScreen      = lazy(() => import('./screens/PaymentScreen').then(m => ({ default: m.PaymentScreen })));
const LibraryScreen      = lazy(() => import('./screens/LibraryScreen').then(m => ({ default: m.LibraryScreen })));
const PlannerScreen      = lazy(() => import('./screens/PlannerScreen').then(m => ({ default: m.PlannerScreen })));
const FocusSessionScreen = lazy(() => import('./screens/FocusSessionScreen').then(m => ({ default: m.FocusSessionScreen })));

import { MainTabs } from './components/MainTabs';

// ── Types ─────────────────────────────────────────────────────────────────────
type AppStep = 'loading' | 'onboarding' | 'auth' | 'main';

// ── Écran de chargement initial ───────────────────────────────────────────────
const SplashScreen: React.FC = () => (
  <div className="flex-1 flex flex-col items-center justify-center bg-bg-secondary gap-4">
    <motion.div
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
    >
      <SolonLogo size={72} className="shadow-lg rounded-full" />
    </motion.div>
    <motion.p
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.3 }}
      className="text-xs text-text-tertiary"
    >
      Chargement…
    </motion.p>
  </div>
);

// ── App principale ────────────────────────────────────────────────────────────
export default function App() {
  const { filiere, currentView, activeTab, setActiveTab, isAdmin } = useStore();
  const [step, setStep] = useState<AppStep>('loading');

  // Initialisation des APIs natives Capacitor
  useCapacitorInit();

  // ── Auth flow principal ───────────────────────────────────────────────────
  useEffect(() => {
    let mounted = true;

    const initAuth = async () => {
      try {
        // getSession() lit depuis le localStorage → fonctionne SANS internet
        const { data: { session } } = await supabase.auth.getSession();

        if (!mounted) return;

        const hasFiliere = !!useStore.getState().filiere;

        if (!hasFiliere) {
          setStep('onboarding');
          return;
        }

        if (session?.user) {
          // ✅ Ouvrir l'app IMMÉDIATEMENT avec les données de session (pas de "demo")
          const sessionName =
            session.user.user_metadata?.name ||
            session.user.user_metadata?.full_name ||
            session.user.email?.split('@')[0] ||
            '';
          if (mounted) {
            setStep('main');
            useStore.setState({
              isAuthenticated: true,
              user: { name: sessionName, email: session.user.email ?? '' },
            });
          }

          // 🔄 Sync profil complet en arrière-plan (échoue silencieusement hors-ligne)
          syncUserFromSupabase(
            session.user.id,
            session.user.user_metadata?.name,
          ).catch(err => console.warn('[App] Sync arrière-plan échoué (hors-ligne?):', err));

          useStore.getState().syncPublicationsFromDB();
          useStore.getState().syncPodcastsFromDB();
        } else {
          // Aucune session en cache → vérifier si l'utilisateur était connecté avant
          const wasAuthenticated = useStore.getState().isAuthenticated;
          if (mounted) {
            if (wasAuthenticated) {
              // Token expiré mais store persisté → essayer de rafraîchir silencieusement
              const { data: { session: refreshed } } = await supabase.auth.refreshSession();
              if (refreshed?.user && mounted) {
                setStep('main');
                syncUserFromSupabase(refreshed.user.id, refreshed.user.user_metadata?.name)
                  .catch(console.warn);
              } else if (mounted) {
                // Session définitivement expirée → déconnexion propre
                useStore.getState().setAuth(false, null);
                setStep('auth');
              }
            } else {
              setStep('auth');
            }
          }
        }
      } catch (err) {
        console.error('[App] initAuth error:', err);
        if (mounted) {
          const hasFiliere   = !!useStore.getState().filiere;
          // Si l'utilisateur était connecté avant (store persisté) → rester dans l'app
          const wasAuthenticated = useStore.getState().isAuthenticated;
          if (hasFiliere && wasAuthenticated) {
            setStep('main'); // Hors-ligne mais session locale valide
          } else {
            setStep(hasFiliere ? 'auth' : 'onboarding');
          }
        }
      }
    };

    initAuth();

    // Écouter les changements d'état d'auth (connexion, déconnexion, refresh token)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!mounted) return;

        if (event === 'SIGNED_IN' && session?.user) {
          // ✅ Données immédiates depuis la session (pas de "demo" avant le sync)
          const sessionName =
            session.user.user_metadata?.name ||
            session.user.user_metadata?.full_name ||
            session.user.email?.split('@')[0] ||
            '';
          if (mounted) {
            setStep('main');
            useStore.setState({
              isAuthenticated: true,
              user: { name: sessionName, email: session.user.email ?? '' },
            });
          }
          syncUserFromSupabase(
            session.user.id,
            session.user.user_metadata?.name || session.user.user_metadata?.full_name,
          ).catch(console.warn);
          useStore.getState().syncPublicationsFromDB();
          useStore.getState().syncPodcastsFromDB();

        } else if (event === 'SIGNED_OUT') {
          useStore.getState().setAuth(false, null);
          if (mounted) {
            const hasFiliere = !!useStore.getState().filiere;
            setStep(hasFiliere ? 'auth' : 'onboarding');
          }

        } else if (event === 'TOKEN_REFRESHED' && session?.user) {
          // Refresh silencieux — pas de navigation, juste mise à jour du token
          useStore.setState({ isAuthenticated: true });
        }
      },
    );

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []); // Une seule fois au montage

  // Quand la filière est choisie (fin de l'onboarding) → passer à l'auth
  useEffect(() => {
    if (step === 'onboarding' && filiere) {
      setStep('auth');
    }
  }, [filiere, step]);

  // ── Fallback léger pendant le chargement paresseux ─────────────────────────
  const LazyFallback = () => (
    <div className="flex-1 flex items-center justify-center bg-bg-secondary">
      <SolonLogo size={40} className="opacity-40 animate-pulse rounded-full" />
    </div>
  );

  // ── Rendu du contenu principal (écrans intérieurs) ─────────────────────────
  const renderMainContent = () => {
    switch (currentView) {
      case 'subject_detail': return <Suspense fallback={<LazyFallback />}><SubjectDetailScreen /></Suspense>;
      case 'oral_test':      return <Suspense fallback={<LazyFallback />}><OralTestScreen /></Suspense>;
      case 'test_result':    return <Suspense fallback={<LazyFallback />}><TestResultScreen /></Suspense>;
      case 'admin': {
        if (!isAdmin) {
          // Accès non autorisé → retour au profil
          useStore.getState().setCurrentView('main');
          return null;
        }
        return <Suspense fallback={<LazyFallback />}><AdminScreen /></Suspense>;
      }
      case 'subscription':   return <Suspense fallback={<LazyFallback />}><SubscriptionScreen /></Suspense>;
      case 'payment':        return <Suspense fallback={<LazyFallback />}><PaymentScreen /></Suspense>;
      case 'focus_session':  return <Suspense fallback={<LazyFallback />}><FocusSessionScreen /></Suspense>;
      case 'main':
      default:
        return (
          <div className="flex-1 flex flex-col h-full overflow-hidden">
            <Suspense fallback={<LazyFallback />}>
              <div className="flex-1 overflow-y-auto">
                {activeTab === 'home'     && <HomeScreen />}
                {activeTab === 'library'  && <LibraryScreen />}
                {activeTab === 'agenda'   && <PlannerScreen />}
                {activeTab === 'podcast'  && <PodcastScreen />}
                {activeTab === 'chat'     && <ChatScreen />}
                {activeTab === 'forecast' && <ForecastScreen />}
                {activeTab === 'profile'  && <ProfileScreen />}
              </div>
            </Suspense>
            {activeTab !== 'chat' && (
              <MainTabs activeTab={activeTab} onTabChange={setActiveTab} />
            )}
          </div>
        );
    }
  };

  // ── Rendu ──────────────────────────────────────────────────────────────────
  return (
    <div className="max-w-md mx-auto h-screen bg-bg-secondary relative overflow-hidden flex flex-col shadow-2xl">
      <AnimatePresence mode="wait">

        {step === 'loading' && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col"
          >
            <SplashScreen />
          </motion.div>
        )}

        {step === 'onboarding' && (
          <motion.div
            key="onboarding"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, x: -40 }}
            className="flex-1"
          >
            {/* OnboardingScreen appelle setFiliere → useEffect ci-dessus → setStep('auth') */}
            <OnboardingScreen onComplete={() => {}} />
          </motion.div>
        )}

        {step === 'auth' && (
          <motion.div
            key="auth"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            className="flex-1 overflow-y-auto"
          >
            {/* AuthScreen ne prend plus de prop — la navigation est gérée par onAuthStateChange */}
            <AuthScreen />
          </motion.div>
        )}

        {step === 'main' && (
          <motion.div
            key="main"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 h-full flex flex-col"
          >
            {renderMainContent()}
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
