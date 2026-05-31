import { Filesystem, Directory } from '@capacitor/filesystem';
import { Capacitor } from '@capacitor/core';
import { toDirectUrl } from './supabaseService';

const PODCAST_DIR = 'podcasts';

/**
 * Demande les permissions de stockage seulement si nécessaire.
 * Sur Android 13+ (API 33+) et iOS, Directory.Data est toujours accessible
 * sans permission externe — on ne demande rien dans ce cas.
 */
async function ensurePermissions(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    const perms = await Filesystem.checkPermissions();
    if (perms.publicStorage === 'prompt' || perms.publicStorage === 'denied') {
      await Filesystem.requestPermissions();
      // Même si refusé, Directory.Data reste accessible sur Android 13+
    }
  } catch {
    // iOS ou Android 13+ — aucune permission externe requise pour Directory.Data
  }
}

/**
 * Télécharge un fichier podcast et le sauvegarde dans le stockage interne de l'app.
 * Utilise un stream ReadableStream pour afficher la progression et éviter les crashs mémoire.
 *
 * @param id         Identifiant unique du podcast
 * @param url        URL distante du fichier audio
 * @param onProgress Callback appelé avec 0-100 (pourcentage)
 */
export async function downloadPodcastFile(
  id: string,
  url: string,
  onProgress?: (percent: number) => void
): Promise<void> {
  await ensurePermissions();

  const directUrl = toDirectUrl(url);
  onProgress?.(0);

  const response = await fetch(directUrl);
  if (!response.ok) {
    throw new Error(`Téléchargement échoué (HTTP ${response.status})`);
  }

  // Lecture du contenu en streaming pour afficher la progression
  const contentLength = response.headers.get('Content-Length');
  const total = contentLength ? parseInt(contentLength, 10) : 0;
  let received = 0;
  const chunks: Uint8Array[] = [];

  const reader = response.body?.getReader();
  if (!reader) {
    // Fallback : pas de streaming → chargement complet sans progression
    const blob = await response.blob();
    const base64 = await blobToBase64(blob);
    await writeFile(id, base64);
    onProgress?.(100);
    return;
  }

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      chunks.push(value);
      received += value.length;
      if (total > 0 && onProgress) {
        // On plafonne à 95% jusqu'à ce que l'écriture disque soit finie
        onProgress(Math.min(95, Math.round((received / total) * 95)));
      }
    }
  }

  // Assemblage des chunks + conversion base64
  const blob = new Blob(chunks, { type: 'audio/mpeg' });
  const base64 = await blobToBase64(blob);

  // Écriture sur disque (stockage interne de l'app, sans permission externe)
  await writeFile(id, base64);
  onProgress?.(100);
}

/** Convertit un Blob en chaîne base64 (sans le préfixe data:...,) */
function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = reader.result as string;
      resolve(dataUrl.split(',')[1]);
    };
    reader.onerror = () => reject(new Error('Conversion base64 échouée'));
    reader.readAsDataURL(blob);
  });
}

/** Écrit le fichier audio dans Directory.Data (toujours accessible, aucune permission) */
async function writeFile(id: string, base64: string): Promise<void> {
  await Filesystem.writeFile({
    path: `${PODCAST_DIR}/${id}.mp3`,
    data: base64,
    directory: Directory.Data,
    recursive: true,
  });
}

/**
 * Retourne l'URL locale d'un podcast téléchargé, lisible par le WebView Capacitor.
 * - Sur mobile natif : convertit le chemin natif en URL capacitor:// lisible dans <audio>
 * - Sur navigateur web (dev) : retourne null → l'URL réseau est utilisée à la place
 */
export async function getOfflinePodcastUrl(id: string): Promise<string | null> {
  try {
    const stat = await Filesystem.stat({
      path: `${PODCAST_DIR}/${id}.mp3`,
      directory: Directory.Data,
    });

    if (Capacitor.isNativePlatform()) {
      // convertFileSrc transforme le chemin natif (file:///...) en URL
      // que le WebView Android/iOS peut charger (https://localhost/_capacitor_file_/...)
      return Capacitor.convertFileSrc(stat.uri);
    }

    // Navigateur web : l'IndexedDB de Filesystem n'est pas streamable via src=
    return null;
  } catch {
    // Fichier inexistant ou autre erreur
    return null;
  }
}

/**
 * Supprime un podcast du stockage local.
 */
export async function deleteOfflinePodcast(id: string): Promise<void> {
  try {
    await Filesystem.deleteFile({
      path: `${PODCAST_DIR}/${id}.mp3`,
      directory: Directory.Data,
    });
  } catch (e) {
    console.warn('[Offline] Suppression échouée :', e);
  }
}

/**
 * Vérifie si un podcast est bien enregistré localement (fichier présent sur disque).
 * Utile pour valider l'état après redémarrage de l'app.
 */
export async function isPodcastDownloaded(id: string): Promise<boolean> {
  try {
    await Filesystem.stat({
      path: `${PODCAST_DIR}/${id}.mp3`,
      directory: Directory.Data,
    });
    return true;
  } catch {
    return false;
  }
}
