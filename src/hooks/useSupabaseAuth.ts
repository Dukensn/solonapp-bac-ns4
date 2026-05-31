import { supabase } from '../lib/supabase';
import { useStore } from '../store/useStore';
import type { SubjectStatus } from '../store/useStore';
import { getProfile, getSubjectStatuses, upsertProfile } from '../services/supabaseService';

/**
 * Synchronise les données du profil Supabase vers le store Zustand.
 * Appelée une fois après chaque connexion (SIGNED_IN).
 */
export async function syncUserFromSupabase(userId: string, metaName?: string): Promise<void> {
  try {
    const [profile, rawStatuses] = await Promise.all([
      getProfile(userId),
      getSubjectStatuses(userId),
    ]);

    const subjectStatuses = rawStatuses as Record<string, SubjectStatus>;
    const userName = profile?.name || metaName || 'Élève Solon';

    const { data: { user } } = await supabase.auth.getUser();
    const userEmail = user?.email || '';

    // Si le profil en base n'a pas encore de filière mais le store local en a une → sync
    let filiere = profile?.filiere;
    const localFiliere = useStore.getState().filiere;
    if (!filiere && localFiliere) {
      filiere = localFiliere;
      await upsertProfile(userId, { name: userName, filiere } as any);
    }

    useStore.setState({
      isAuthenticated: true,
      isAdmin: profile?.is_admin ?? false,
      user: { name: userName, email: userEmail },
      filiere: (filiere as any) ?? localFiliere,
      examDate: profile?.exam_date ?? '2026-07-13', // Session ordinaire Bac MENFP 2026
      isPremium: profile?.is_premium ?? false,
      subscriptionPlan: (profile?.subscription_plan as any) ?? 'none',
      xp: profile?.xp ?? 0,
      streakCount: profile?.streak_count ?? 0,
      lastStudyDate: profile?.last_study_date ?? null,
      badges: profile?.badges ?? ['Bienvenue'],
      subjectStatuses,
    });
  } catch (err) {
    console.error('[Auth] syncUserFromSupabase error:', err);
    // Même en cas d'erreur, on marque l'utilisateur comme authentifié
    useStore.setState({ isAuthenticated: true });
  }
}
