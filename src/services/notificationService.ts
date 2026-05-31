/**
 * notificationService.ts
 * ──────────────────────
 * Service de notifications 100 % natif via Capacitor Local Notifications.
 * Sur Android  → utilise les canaux de notification + alarmes exactes.
 * Sur Web/Dev   → fallback sur l'API Notification du navigateur.
 */

import { Capacitor } from '@capacitor/core';
import {
  LocalNotifications,
  type LocalNotificationSchema,
  type ScheduleOptions,
} from '@capacitor/local-notifications';

// ── ID auto-incrémenté (entier 32 bits, Capacitor l'exige) ──────────────────
let _nextId = Math.floor(Math.random() * 100000) + 1;
const nextId = () => _nextId++;

// ── Détection plateforme ────────────────────────────────────────────────────
const isNative = () => Capacitor.isNativePlatform();

// ════════════════════════════════════════════════════════════════════════════
// 1. DEMANDE DE PERMISSIONS
// ════════════════════════════════════════════════════════════════════════════
/**
 * Demande la permission d'afficher des notifications.
 * Sur Android 13+ (API 33+) → demande POST_NOTIFICATIONS.
 * Sur Android <13            → accordé automatiquement.
 * Sur Web                    → utilise window.Notification.requestPermission.
 *
 * @returns true si la permission est accordée.
 */
export const requestNotificationPermission = async (): Promise<boolean> => {
  if (isNative()) {
    try {
      // Vérifie d'abord le statut actuel
      const current = await LocalNotifications.checkPermissions();
      if (current.display === 'granted') return true;

      // Demande la permission système
      const result = await LocalNotifications.requestPermissions();
      return result.display === 'granted';
    } catch (e) {
      console.error('[Solon] Permission notification native échouée', e);
      return false;
    }
  }

  // ── Fallback Web ──────────────────────────────────────────────────────────
  if (!('Notification' in window)) return false;
  if (Notification.permission === 'granted') return true;
  if (Notification.permission !== 'denied') {
    const perm = await Notification.requestPermission();
    return perm === 'granted';
  }
  return false;
};

// ════════════════════════════════════════════════════════════════════════════
// 2. ENVOI IMMÉDIAT
// ════════════════════════════════════════════════════════════════════════════
/**
 * Affiche une notification immédiatement.
 */
export const sendNotification = async (
  title: string,
  body?: string,
  extra?: Record<string, unknown>,
): Promise<void> => {
  if (isNative()) {
    const notification: LocalNotificationSchema = {
      id: nextId(),
      title,
      body: body ?? '',
      smallIcon: 'ic_notification',
      iconColor: '#6C63FF',
      channelId: 'solon_reminders',
      extra: extra ?? {},
      // Son + vibration système par défaut
      sound: 'default',
    };
    await LocalNotifications.schedule({ notifications: [notification] });
    return;
  }

  // ── Fallback Web ──────────────────────────────────────────────────────────
  if (Notification.permission === 'granted') {
    new Notification(title, { body, icon: '/logo192.png' });
  }
};

// ════════════════════════════════════════════════════════════════════════════
// 3. ALARME PROGRAMMÉE (date/heure exacte)
// ════════════════════════════════════════════════════════════════════════════
/**
 * Programme une notification à un timestamp Unix précis (en ms).
 *
 * Sur Android → utilise SCHEDULE_EXACT_ALARM pour déclencher exactement
 * à l'heure choisie, même si l'app est fermée.
 *
 * @param id          Identifiant unique de l'alarme (string).
 * @param title       Titre de la notification.
 * @param body        Corps du message.
 * @param atMs        Timestamp en millisecondes (Date.getTime()).
 * @param extra       Données supplémentaires transmises au callback.
 * @returns           L'ID numérique Capacitor utilisé (pour annulation).
 */
export const scheduleAlarm = async (
  id: string,
  title: string,
  body: string,
  atMs: number,
  extra?: Record<string, unknown>,
): Promise<number> => {
  const numId = nextId();
  const at = new Date(atMs);

  if (isNative()) {
    const notification: LocalNotificationSchema = {
      id: numId,
      title,
      body,
      smallIcon: 'ic_notification',
      iconColor: '#6C63FF',
      channelId: 'solon_alarms',
      sound: 'default',
      schedule: {
        at,
        allowWhileIdle: true,   // déclenche même en Doze Mode
      },
      extra: { alarmId: id, ...(extra ?? {}) },
      ongoing: false,
      autoCancel: true,
    };
    await LocalNotifications.schedule({ notifications: [notification] });
    return numId;
  }

  // ── Fallback Web ──────────────────────────────────────────────────────────
  const delayMs = atMs - Date.now();
  if (delayMs <= 0) {
    await sendNotification(title, body, extra);
  } else {
    setTimeout(() => sendNotification(title, body, extra), delayMs);
  }
  return numId;
};

// ════════════════════════════════════════════════════════════════════════════
// 4. ANNULATION
// ════════════════════════════════════════════════════════════════════════════
/**
 * Annule une ou plusieurs notifications programmées par leur ID numérique.
 */
export const cancelNotification = async (...numericIds: number[]): Promise<void> => {
  if (!isNative() || numericIds.length === 0) return;
  try {
    await LocalNotifications.cancel({
      notifications: numericIds.map((id) => ({ id })),
    });
  } catch (e) {
    console.warn('[Solon] Annulation notification échouée', e);
  }
};

// ════════════════════════════════════════════════════════════════════════════
// 5. CANAUX ANDROID (à appeler au démarrage de l'app)
// ════════════════════════════════════════════════════════════════════════════
/**
 * Crée les canaux de notification Android nécessaires.
 * Les canaux sont obligatoires depuis Android 8 (API 26).
 * Cette fonction est idempotente (peut être appelée plusieurs fois).
 */
export const createNotificationChannels = async (): Promise<void> => {
  if (!isNative()) return;
  try {
    await LocalNotifications.createChannel({
      id: 'solon_reminders',
      name: 'Rappels de révision',
      description: 'Rappels pour vos sessions d\'étude',
      importance: 4,         // HIGH
      visibility: 1,         // PUBLIC
      sound: 'default',
      vibration: true,
      lights: true,
      lightColor: '#6C63FF',
    });

    await LocalNotifications.createChannel({
      id: 'solon_alarms',
      name: 'Alarmes Maître Solon',
      description: 'Alarmes programmées pour les révisions importantes',
      importance: 5,         // MAX — bypass DND si possible
      visibility: 1,         // PUBLIC
      sound: 'default',
      vibration: true,
      lights: true,
      lightColor: '#FF6584',
    });
  } catch (e) {
    console.warn('[Solon] Création canaux notification échouée', e);
  }
};

// ════════════════════════════════════════════════════════════════════════════
// 6. LISTENER — action sur notification (tap utilisateur)
// ════════════════════════════════════════════════════════════════════════════
/**
 * Enregistre un callback appelé quand l'utilisateur tape sur une notification.
 * Retourne une fonction de cleanup pour supprimer le listener.
 */
export const onNotificationTapped = (
  callback: (alarmId: string | null, extra: Record<string, unknown>) => void,
): (() => void) => {
  if (!isNative()) return () => {};

  const handle = LocalNotifications.addListener(
    'localNotificationActionPerformed',
    (event) => {
      const extra = (event.notification.extra ?? {}) as Record<string, unknown>;
      const alarmId = (extra.alarmId as string) ?? null;
      callback(alarmId, extra);
    },
  );

  // Retourne le cleanup
  return () => {
    handle.then((h) => h.remove());
  };
};

// ── Rétrocompatibilité avec l'ancien appel scheduleNotification ─────────────
/** @deprecated Utiliser scheduleAlarm() à la place. */
export const scheduleNotification = (
  title: string,
  delayMs: number,
  options?: { body?: string },
): void => {
  const atMs = Date.now() + Math.max(0, delayMs);
  scheduleAlarm(`legacy-${Date.now()}`, title, options?.body ?? '', atMs);
};
