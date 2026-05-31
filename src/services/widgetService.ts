/**
 * widgetService.ts
 * ─────────────────
 * Synchronise les sujets à réviser vers le widget d'écran d'accueil Android.
 *
 * Fonctionnement :
 *   1. Sérialise les sujets non validés en JSON
 *   2. Appelle le plugin natif WidgetPlugin (Java) qui :
 *      a. Sauvegarde les données dans SharedPreferences
 *      b. Envoie un broadcast Android pour rafraîchir le widget
 *
 * Sur Web/Dev : ne fait rien (plateforme non native).
 */

import { Capacitor, registerPlugin } from '@capacitor/core';
import type { Subject, SubjectStatus, Filiere } from '../store/useStore';

// ── Interface du plugin natif ────────────────────────────────────────────────
interface WidgetPluginInterface {
  updateData(options: { json: string }): Promise<void>;
}

// Enregistrement du pont JS → Java (le plugin est déclaré dans WidgetPlugin.java)
const WidgetPlugin = registerPlugin<WidgetPluginInterface>('WidgetPlugin');

// ── Types de données widget ─────────────────────────────────────────────────
export interface WidgetSubject {
  matiere: string;
  title: string;
  statut: SubjectStatus; // 'aider' | 'en-cours' (les 'valide' sont filtrés)
}

export interface WidgetData {
  subjects: WidgetSubject[];    // Sujets à maîtriser (max 8)
  updatedAt: number;            // Timestamp Unix (ms)
}

// ── Couleurs par matière (utilisées dans le widget natif) ───────────────────
export const MATIERE_COLORS: Record<string, string> = {
  SVT:        '#4CAF50',
  Maths:      '#2196F3',
  Physique:   '#FF9800',
  Chimie:     '#9C27B0',
  Français:   '#E91E63',
  Philo:      '#795548',
  Histoire:   '#FF5722',
  Géographie: '#009688',
  Anglais:    '#03A9F4',
  Économie:   '#FFC107',
  Sociologie: '#673AB7',
  default:    '#6C63FF',
};

// ── Fonction principale ─────────────────────────────────────────────────────
/**
 * Envoie les sujets à réviser vers le widget Android.
 * N'est actif que sur plateforme native (Android).
 *
 * @param subjects        Tous les sujets du store
 * @param subjectStatuses Statuts personnalisés (override par rapport au défaut)
 * @param filiere         Filière active de l'utilisateur (filtre les sujets)
 */
export async function syncWidgetData(
  subjects: Subject[],
  subjectStatuses: Record<string, SubjectStatus>,
  filiere: Filiere | null,
): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;

  try {
    // Filtre : sujets de la bonne filière, non encore validés
    const todo = subjects
      .filter((s) => {
        // Filtre filière
        if (filiere && s.filiere.length > 0 && !s.filiere.includes(filiere)) {
          return false;
        }
        // Statut effectif (override store > valeur par défaut du sujet)
        const status: SubjectStatus = subjectStatuses[s.id] ?? s.statut;
        return status !== 'valide';
      })
      // Trier : 'aider' en premier (priorité haute), puis 'en-cours'
      .sort((a, b) => {
        const sa = subjectStatuses[a.id] ?? a.statut;
        const sb = subjectStatuses[b.id] ?? b.statut;
        if (sa === 'aider' && sb !== 'aider') return -1;
        if (sb === 'aider' && sa !== 'aider') return 1;
        return 0;
      })
      .slice(0, 8) // Le widget affiche max 8 sujets
      .map((s): WidgetSubject => ({
        matiere: s.matiere,
        title: s.title,
        statut: (subjectStatuses[s.id] ?? s.statut) as SubjectStatus,
      }));

    const data: WidgetData = {
      subjects: todo,
      updatedAt: Date.now(),
    };

    await WidgetPlugin.updateData({ json: JSON.stringify(data) });
    console.log('[Solon Widget] Données synchronisées :', todo.length, 'sujets');
  } catch (e) {
    // Le widget est optionnel : une erreur ici ne doit pas bloquer l'app
    console.warn('[Solon Widget] Sync échouée :', e);
  }
}
