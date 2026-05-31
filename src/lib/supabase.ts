import { createClient } from '@supabase/supabase-js';

const supabaseUrl     = 'https://mpilzobkbyogsnuosrwa.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1waWx6b2JrYnlvZ3NudW9zcndhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk2NTQxMjIsImV4cCI6MjA5NTIzMDEyMn0.ZBfd29TdpBBvhBRvu7cIPdbykPmjxkA5Mc-jN4wK3zc';

// Clé service_role — utilisée UNIQUEMENT pour les opérations admin (publications, storage).
// Ne jamais utiliser pour les opérations utilisateur.
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1waWx6b2JrYnlvZ3NudW9zcndhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3OTY1NDEyMiwiZXhwIjoyMDk1MjMwMTIyfQ.4iDvw65zncf5uCFIGQx27gIWsThtzNyDlYb43TjQ0WQ';

/** Client normal — sessions utilisateurs, lecture des données publiques */
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

/** Client admin — publications CRUD + storage uploads (bypass RLS) */
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

export type Profile = {
  id: string;
  name: string | null;
  filiere: string | null;
  exam_date: string | null;
  is_premium: boolean;
  subscription_plan: string;
  xp: number;
  streak_count: number;
  last_study_date: string | null;
  badges: string[];
  is_admin: boolean;
  created_at: string;
  updated_at: string;
};
