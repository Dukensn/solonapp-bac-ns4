import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],

  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },

  // ── Serveur de développement ─────────────────────────────────────────────
  server: {
    port: 5173,
    hmr: true,
    // Forcer la résolution des dépendances au démarrage (évite les lenteurs à chaud)
    warmup: {
      clientFiles: ['./src/App.tsx', './src/screens/*.tsx'],
    },
  },

  // ── Build → dist/ (répertoire lu par Capacitor webDir) ──────────────────
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor:   ['react', 'react-dom'],
          motion:   ['motion/react'],
          markdown: ['react-markdown', 'remark-math', 'rehype-katex', 'katex'],
          capacitor: [
            '@capacitor/core',
            '@capacitor/local-notifications',
            '@capacitor/push-notifications',
            '@capacitor/splash-screen',
            '@capacitor/status-bar',
            '@capacitor/app',
            '@capacitor/haptics',
            '@capacitor/keyboard',
          ],
        },
      },
    },
  },

  // ── Pré-bundler uniquement les libs vraiment utilisées dans le navigateur ─
  // Les plugins Capacitor sont des wrappers natifs → inutile de les pré-bundler en dev web
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'zustand',
      'lucide-react',
      'motion/react',
      'react-markdown',
      'remark-math',
      'rehype-katex',
      'katex',
      'clsx',
      'tailwind-merge',
      '@supabase/supabase-js',
    ],
    exclude: [
      // Plugins Capacitor → wrappers natifs, inutiles en web dev
      '@capacitor/core',
      '@capacitor/local-notifications',
      '@capacitor/push-notifications',
      '@capacitor/splash-screen',
      '@capacitor/status-bar',
      '@capacitor/app',
      '@capacitor/haptics',
      '@capacitor/keyboard',
      // Google AI → utilisé uniquement dans server.ts (Node), pas dans le client
      '@google/genai',
      '@google/generative-ai',
    ],
  },
});
