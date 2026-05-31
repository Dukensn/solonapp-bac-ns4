import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.maitre.solon',
  appName: 'SolonApp',
  webDir: 'dist',
  // Désactiver le serveur embarqué en production (utilise le build statique)
  server: {
    androidScheme: 'https',
  },
  plugins: {
    // ── Notifications Locales (Alarmes & Rappels) ─────────────────────────
    LocalNotifications: {
      smallIcon: 'ic_notification',
      iconColor: '#6C63FF',
      sound: 'default',
    },
    // ── Écran de démarrage ────────────────────────────────────────────────
    SplashScreen: {
      launchShowDuration: 2500,
      launchAutoHide: true,
      launchFadeOutDuration: 500,
      backgroundColor: '#0F0F23',
      androidSplashResourceName: 'splash',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
      splashFullScreen: true,
      splashImmersive: true,
    },
    // ── Barre de statut ───────────────────────────────────────────────────
    StatusBar: {
      style: 'DARK',           // texte clair sur fond sombre
      backgroundColor: '#0F0F23',
      overlaysWebView: false,
    },
    // ── Keyboard ──────────────────────────────────────────────────────────
    Keyboard: {
      resize: 'body' as any,   // KeyboardResize enum
      resizeOnFullScreen: true,
    },
    // ── Push Notifications ────────────────────────────────────────────────
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert'],
    },
  },
  // Options Android spécifiques
  android: {
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false, // mettre true en dev seulement
  },
};

export default config;
