/**
 * useCapacitorInit.ts
 * ───────────────────
 * Hook exécuté une seule fois au montage de l'app.
 * Il orchestre toutes les initialisations natives Capacitor :
 *   - SplashScreen hide (après que React est monté)
 *   - StatusBar style & couleur
 *   - Keyboard resize mode
 *   - Canaux de notification Android
 *   - Listener "bouton retour" Android (ferme l'app proprement)
 *   - Listener notification tappée → navigation vers le sujet concerné
 *   - Synchronisation du widget d'écran d'accueil
 */

import { useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Keyboard } from '@capacitor/keyboard';
import {
  createNotificationChannels,
  onNotificationTapped,
  requestNotificationPermission,
} from '../services/notificationService';
import { syncWidgetData } from '../services/widgetService';
import { useStore } from '../store/useStore';

const isNative = () => Capacitor.isNativePlatform();

export const useCapacitorInit = () => {
  useEffect(() => {
    if (!isNative()) return; // rien à faire en web / dev

    let cleanupBackButton: (() => void) | null = null;
    let cleanupNotifTap: (() => void) | null = null;
    let cleanupStoreSync: (() => void) | null = null;

    const init = async () => {
      // 1. Cacher le splash screen dès que l'UI est prête
      try {
        await SplashScreen.hide({ fadeOutDuration: 500 });
      } catch (e) {
        console.warn('[Solon] SplashScreen.hide', e);
      }

      // 2. Status bar : fond sombre + texte clair (Tailwind bg-[#0F0F23])
      try {
        await StatusBar.setStyle({ style: Style.Dark });
        await StatusBar.setBackgroundColor({ color: '#0F0F23' });
        await StatusBar.setOverlaysWebView({ overlay: false });
        await StatusBar.show();
      } catch (e) {
        console.warn('[Solon] StatusBar', e);
      }

      // 3. Keyboard : redimensionne le body (évite les champs cachés)
      try {
        await Keyboard.setResizeMode({ mode: 'body' as any });
      } catch (e) {
        console.warn('[Solon] Keyboard', e);
      }

      // 4. Créer les canaux Android avant toute notification
      await createNotificationChannels();

      // 5. Demander la permission notifications dès le lancement
      //    (Android 13+ = POST_NOTIFICATIONS requis)
      await requestNotificationPermission();

      // 6. Listener "bouton Retour" Android
      //    Comportement : ferme l'app si on est à la racine
      const backHandler = await CapApp.addListener('backButton', ({ canGoBack }) => {
        if (!canGoBack) {
          CapApp.exitApp();
        }
        // Sinon, le WebView gère lui-même la navigation en arrière
      });
      cleanupBackButton = () => backHandler.remove();

      // 7. Listener notification tappée → navigation vers le sujet ou l'agenda
      cleanupNotifTap = onNotificationTapped((alarmId, extra) => {
        console.log('[Solon] Notification tappée', { alarmId, extra });

        const store = useStore.getState();
        const subjectId = extra.subjectId as string | undefined;

        if (subjectId) {
          // Naviguer directement vers le détail du sujet lié à l'alarme
          store.setSelectedSubject(subjectId);
          store.setCurrentView('subject_detail');
        } else if (alarmId) {
          // Naviguer vers l'agenda (liste des alarmes)
          store.setCurrentView('main');
          store.setActiveTab('agenda');
        } else {
          // Fallback : retour à l'accueil
          store.setCurrentView('main');
          store.setActiveTab('home');
        }
      });

      // 8. Synchronisation initiale du widget d'écran d'accueil
      const { subjects, subjectStatuses, filiere } = useStore.getState();
      await syncWidgetData(subjects, subjectStatuses, filiere);

      // 9. Re-synchroniser le widget à chaque changement de statut de sujet
      //    (zustand subscribe écoute tous les changements du store)
      let previousStatuses = subjectStatuses;
      cleanupStoreSync = useStore.subscribe((state) => {
        if (state.subjectStatuses !== previousStatuses) {
          previousStatuses = state.subjectStatuses;
          syncWidgetData(state.subjects, state.subjectStatuses, state.filiere);
        }
      });
    };

    init();

    return () => {
      cleanupBackButton?.();
      cleanupNotifTap?.();
      cleanupStoreSync?.();
    };
  }, []); // exécution unique au montage
};
