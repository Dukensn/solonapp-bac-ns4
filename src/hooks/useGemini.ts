import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { FunctionsHttpError } from '@supabase/supabase-js';
import { useStore } from '../store/useStore';

/**
 * Hook pour appeler les Edge Functions Gemini sur Supabase.
 * La clé API Gemini est stockée côté serveur (Supabase Secret).
 *
 * Règles d'accès :
 *  - Admin            → aucune restriction
 *  - Essai gratuit    → 3 jours à partir de trialStartDate
 *  - Plan 'basic'     → 10 messages IA au total pour l'abonnement
 *  - Plan 'premium'   → 1 000 messages par mois (reset mensuel automatique)
 *  - Sinon            → accès refusé avec message explicatif
 */
export const useGemini = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /** Extrait un message lisible depuis n'importe quel type d'erreur Supabase */
  const extractError = async (err: any): Promise<string> => {
    if (err instanceof FunctionsHttpError) {
      try {
        const body = await err.context.json();
        if (body?.error) {
          if (body.error.includes('429') || body.error.toLowerCase().includes('quota')) {
            return "Le service IA est temporairement indisponible (quota dépassé). Réessaie dans quelques minutes.";
          }
          if (body.error.includes('GEMINI_API_KEY')) {
            return "Clé API IA non configurée côté serveur. Contacte l'administrateur.";
          }
          return body.error;
        }
      } catch {/* ignore */}
      return "Le service IA a rencontré une erreur. Réessaie plus tard.";
    }
    if (err?.message?.toLowerCase().includes('fetch') ||
        err?.message?.toLowerCase().includes('network')) {
      return "Impossible de joindre le serveur. Vérifie ta connexion internet.";
    }
    return err?.message ?? "Erreur de connexion avec Maître Solon. Réessaie plus tard.";
  };

  /**
   * Vérifie si l'utilisateur a le droit d'utiliser l'IA.
   * Retourne null si autorisé, ou un message d'erreur lisible si bloqué.
   */
  const checkAccess = (): string | null => {
    const {
      isAdmin,
      isPremium,
      subscriptionPlan,
      aiMessagesUsed,
      trialStartDate,
      aiMessagesResetDate,
      resetAiMessages,
      startTrial,
    } = useStore.getState();

    // ─── Admins : accès illimité ────────────────────────────────────────────
    if (isAdmin) return null;

    // ─── Essai gratuit (3 jours) ────────────────────────────────────────────
    if (!isPremium) {
      const today = new Date();
      if (trialStartDate) {
        const start = new Date(trialStartDate);
        const diffDays = Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
        if (diffDays < 3) return null; // encore dans l'essai
        return "Ton essai gratuit de 3 jours est terminé. Abonne-toi pour continuer à utiliser l'IA de Maître Solon.";
      }
      // Premier accès → démarrer l'essai
      startTrial();
      return null;
    }

    // ─── Plan 'basic' : 10 messages totaux ─────────────────────────────────
    if (subscriptionPlan === 'basic') {
      if (aiMessagesUsed >= 10) {
        return "Tu as utilisé tes 10 messages IA inclus dans ton abonnement Essentiel. Passe au plan Complet pour 1 000 messages par mois.";
      }
      return null;
    }

    // ─── Plan 'premium' : 1 000 messages / mois (reset mensuel) ────────────
    if (subscriptionPlan === 'premium') {
      // Vérifier si on doit réinitialiser le compteur (nouveau mois)
      const today = new Date();
      const todayStr = today.toISOString().split('T')[0];
      if (aiMessagesResetDate) {
        const resetDate = new Date(aiMessagesResetDate);
        const sameMonth =
          resetDate.getFullYear() === today.getFullYear() &&
          resetDate.getMonth() === today.getMonth();
        if (!sameMonth) {
          resetAiMessages(); // réinitialise le compteur pour ce mois
          return null;
        }
      } else {
        // Première utilisation premium — initialiser la date de reset
        resetAiMessages();
        return null;
      }

      if (aiMessagesUsed >= 1000) {
        return "Tu as atteint la limite de 1 000 messages IA ce mois-ci. Ton quota se renouvelle le 1er du mois prochain.";
      }
      return null;
    }

    // Abonné mais plan inconnu (ne devrait pas arriver)
    return "Accès IA non disponible. Contacte l'assistance.";
  };

  // ── Chat texte (avec historique + pièces jointes) ─────────────────────────
  const text = async (
    prompt: string,
    history: any[] = [],
    attachments: { data: string; mimeType: string }[] = [],
  ) => {
    // Vérification d'accès
    const accessError = checkAccess();
    if (accessError) {
      setError(accessError);
      return null;
    }

    setLoading(true);
    setError(null);
    try {
      const { data, error: fnError } = await supabase.functions.invoke('gemini-text', {
        body: { prompt, history, attachments },
      });

      if (fnError) throw fnError;

      if (data?.error) throw new Error(data.error);

      // Incrémenter le compteur après un appel réussi
      useStore.getState().incrementAiMessages();

      return data as { text: string; sources: { title: string; uri: string }[] };
    } catch (err: any) {
      const msg = await extractError(err);
      setError(msg);
      return null;
    } finally {
      setLoading(false);
    }
  };

  // ── Évaluation audio orale ────────────────────────────────────────────────
  const audio = async (
    audioBase64: string,
    mimeType: string,
    subjectTitle: string,
  ) => {
    // Vérification d'accès
    const accessError = checkAccess();
    if (accessError) {
      setError(accessError);
      return null;
    }

    setLoading(true);
    setError(null);
    try {
      const { data, error: fnError } = await supabase.functions.invoke('gemini-audio', {
        body: { audioBase64, mimeType, subjectTitle },
      });

      if (fnError) throw fnError;

      if (data?.error) throw new Error(data.error);

      // Incrémenter le compteur après un appel réussi
      useStore.getState().incrementAiMessages();

      return data as {
        score: number;
        feedback: string;
        pointsForts: string[];
        aRevoir: string[];
      };
    } catch (err: any) {
      const msg = await extractError(err);
      setError(msg);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { text, audio, loading, error };
};
