import { supabase, supabaseAdmin, type Profile } from '../lib/supabase';

// ─── PROFIL ───────────────────────────────────────────────────────────────────

export async function getProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (error) {
    console.error('Error fetching profile:', error.message);
    return null;
  }
  return data;
}

export async function upsertProfile(userId: string, profile: Partial<Profile>): Promise<void> {
  const { error } = await supabase
    .from('profiles')
    .upsert({ id: userId, ...profile, updated_at: new Date().toISOString() });

  if (error) {
    console.error('Error upserting profile:', error.message);
  }
}

// ─── SUBJECT STATUSES ─────────────────────────────────────────────────────────

export async function getSubjectStatuses(userId: string): Promise<Record<string, string>> {
  const { data, error } = await supabase
    .from('subject_statuses')
    .select('subject_id, status')
    .eq('user_id', userId);

  if (error) {
    console.error('Error fetching subject statuses:', error.message);
    return {};
  }

  return (data || []).reduce((acc: Record<string, string>, row) => {
    acc[row.subject_id] = row.status;
    return acc;
  }, {});
}

export async function updateSubjectStatus(
  userId: string,
  subjectId: string,
  status: string
): Promise<void> {
  const { error } = await supabase.from('subject_statuses').upsert(
    { user_id: userId, subject_id: subjectId, status, updated_at: new Date().toISOString() },
    { onConflict: 'user_id,subject_id' }
  );

  if (error) {
    console.error('Error updating subject status:', error.message);
  }
}

// ─── PAIEMENTS ────────────────────────────────────────────────────────────────

export async function addPayment(payment: {
  id: string;
  user_id: string;
  user_name: string;
  phone: string;
  transaction_id: string;
  method: string;
  amount: string;
  proof_image?: string;
}): Promise<void> {
  const { error } = await supabase.from('payments').insert({
    ...payment,
    status: 'pending',
    created_at: new Date().toISOString(),
  });

  if (error) {
    console.error('Error adding payment:', error.message);
  }
}

export async function getAllPayments() {
  const { data, error } = await supabase
    .from('payments')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching payments:', error.message);
    return [];
  }
  return data || [];
}

export async function updatePaymentStatus(
  paymentId: string,
  status: 'approved' | 'rejected'
): Promise<void> {
  const { error } = await supabase
    .from('payments')
    .update({ status })
    .eq('id', paymentId);

  if (error) {
    console.error('Error updating payment status:', error.message);
  }
}

// ─── CHAT HISTORY ─────────────────────────────────────────────────────────────

export async function getChatHistory(userId: string) {
  const { data, error } = await supabase
    .from('chat_history')
    .select('*')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false });

  if (error) {
    console.error('Error fetching chat history:', error.message);
    return [];
  }
  return data || [];
}

export async function saveChat(
  userId: string,
  chat: { id: string; title: string; matiere: string | null; messages: any[] }
): Promise<void> {
  const { error } = await supabase.from('chat_history').upsert({
    id: chat.id,
    user_id: userId,
    title: chat.title,
    matiere: chat.matiere,
    messages: chat.messages,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    console.error('Error saving chat:', error.message);
  }
}

export async function deleteChat(chatId: string): Promise<void> {
  const { error } = await supabase.from('chat_history').delete().eq('id', chatId);

  if (error) {
    console.error('Error deleting chat:', error.message);
  }
}

// ─── STOCKAGE DE FICHIERS (SUPABASE STORAGE) ─────────────────────────────────

/**
 * Upload un fichier dans Supabase Storage et retourne son URL publique.
 * @param bucket  Nom du bucket (ex: 'media')
 * @param file    Fichier à uploader
 * @param folder  Sous-dossier (ex: 'podcasts', 'pdfs')
 */
export async function uploadToStorage(
  bucket: string,
  file: File,
  folder: string = ''
): Promise<{ url: string | null; error: string | null }> {
  const timestamp = Date.now();
  const safeName = file.name.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9._-]/g, '');
  const filePath = folder ? `${folder}/${timestamp}_${safeName}` : `${timestamp}_${safeName}`;

  // Utilise supabaseAdmin (service_role) pour bypasser les RLS storage
  const { data, error } = await supabaseAdmin.storage
    .from(bucket)
    .upload(filePath, file, { cacheControl: '3600', upsert: true });

  if (error) {
    console.error('[Storage] Upload error:', error.message);
    return { url: null, error: error.message };
  }

  const { data: urlData } = supabaseAdmin.storage.from(bucket).getPublicUrl(data.path);
  return { url: urlData.publicUrl, error: null };
}

/**
 * Synchronise les paiements depuis Supabase et retourne un tableau normalisé.
 * Retourne null en cas d'erreur (utiliser les données locales en fallback).
 */
export async function syncPaymentsFromDB(): Promise<Array<{
  id: string; userId: string; userName: string; phone: string;
  transactionId: string; method: 'moncash' | 'natcash';
  amount: string; status: 'pending' | 'approved' | 'rejected';
  proofImage?: string; date: number;
}> | null> {
  const { data, error } = await supabase
    .from('payments')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[Supabase] Payments sync error:', error.message);
    return null;
  }

  return (data || []).map((p: any) => ({
    id: p.id,
    userId: p.user_id || '',
    userName: p.user_name || '',
    phone: p.phone || '',
    transactionId: p.transaction_id || '',
    method: p.method as 'moncash' | 'natcash',
    amount: p.amount || '',
    status: p.status as 'pending' | 'approved' | 'rejected',
    proofImage: p.proof_image,
    date: new Date(p.created_at).getTime(),
  }));
}

// ─── PUBLICATIONS ─────────────────────────────────────────────────────────────

/**
 * Convertit n'importe quel lien Dropbox en URL de streaming direct.
 * Gère les deux formats Dropbox (ancien /s/xxx et nouveau /scl/fi/xxx?rlkey=xxx).
 */
export function toDirectUrl(url: string): string {
  if (!url) return url;
  if (url.includes('dropbox.com')) {
    // Supprimer dl=0 et raw=0 s'ils sont présents
    let u = url.replace(/([?&])dl=0(&|$)/, '$1').replace(/([?&])raw=0(&|$)/, '$1');
    // Nettoyer les ? ou & orphelins en fin de chaîne
    u = u.replace(/[?&]+$/, '');
    // Ajouter raw=1
    u += (u.includes('?') ? '&' : '?') + 'raw=1';
    return u;
  }
  return url;
}

export interface SupabasePublication {
  id: string;
  title: string;
  content: string;
  type: string;
  author: string;
  cover_image?: string;
  filieres: string[];
  is_pinned: boolean;
  created_at: string;
  media_type?: string;
  media_url?: string;
  media_label?: string;
}

/** Récupère toutes les publications (lecture publique) */
export async function fetchPublications(): Promise<SupabasePublication[]> {
  const { data, error } = await supabase
    .from('publications')
    .select('*')
    .order('is_pinned', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[Publications] fetch error:', error.message);
    return [];
  }
  return data || [];
}

/** Sauvegarde (upsert) une publication — utilise supabaseAdmin pour bypasser RLS */
export async function upsertPublication(pub: SupabasePublication): Promise<boolean> {
  const { error } = await supabaseAdmin
    .from('publications')
    .upsert({
      id:          pub.id,
      title:       pub.title,
      content:     pub.content ?? '',
      type:        pub.type,
      author:      pub.author,
      cover_image: pub.cover_image  || null,
      filieres:    pub.filieres,
      is_pinned:   pub.is_pinned,
      created_at:  pub.created_at,
      media_type:  pub.media_type  || 'none',
      media_url:   pub.media_url   ? toDirectUrl(pub.media_url) : null,
      media_label: pub.media_label || null,
    });

  if (error) {
    console.error('[Publications] upsert error:', error.message);
    return false;
  }
  return true;
}

/** Supprime une publication — utilise supabaseAdmin pour bypasser RLS */
export async function deletePublication(id: string): Promise<boolean> {
  const { error } = await supabaseAdmin.from('publications').delete().eq('id', id);
  if (error) {
    console.error('[Publications] delete error:', error.message);
    return false;
  }
  return true;
}

// ─── PODCASTS ──────────────────────────────────────────────────────────────────

export interface SupabasePodcast {
  id: string;
  title: string;
  matiere: string;
  auteur: string;
  duree: string;
  image?: string;
  audio_url?: string;
  source_type?: string;
  created_at?: string;
}

/** Récupère tous les podcasts (lecture publique) */
export async function fetchPodcasts(): Promise<SupabasePodcast[]> {
  const { data, error } = await supabase
    .from('podcasts')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[Podcasts] fetch error:', error.message);
    return [];
  }
  return data || [];
}

/** Sauvegarde (upsert) un podcast — utilise supabaseAdmin pour bypasser RLS */
export async function upsertPodcast(podcast: SupabasePodcast): Promise<boolean> {
  const { error } = await supabaseAdmin
    .from('podcasts')
    .upsert({
      id:          podcast.id,
      title:       podcast.title,
      matiere:     podcast.matiere,
      auteur:      podcast.auteur,
      duree:       podcast.duree,
      image:       podcast.image       || null,
      audio_url:   podcast.audio_url   ? toDirectUrl(podcast.audio_url) : null,
      source_type: podcast.source_type || 'link',
    });

  if (error) {
    console.error('[Podcasts] upsert error:', error.message);
    return false;
  }
  return true;
}

/** Supprime un podcast — utilise supabaseAdmin pour bypasser RLS */
export async function deletePodcast(id: string): Promise<boolean> {
  const { error } = await supabaseAdmin.from('podcasts').delete().eq('id', id);
  if (error) {
    console.error('[Podcasts] delete error:', error.message);
    return false;
  }
  return true;
}

