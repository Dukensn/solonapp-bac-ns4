/**
 * Liste des adresses email ayant accès à l'espace administrateur.
 * Pour ajouter un admin : ajouter son email dans ce tableau.
 */
export const ADMIN_EMAILS: ReadonlySet<string> = new Set([
  'dukensmathieu748@gmail.com',
]);

/** Vérifie si un email a les droits admin */
export function isAdmin(email: string | null | undefined): boolean {
  if (!email) return false;
  return ADMIN_EMAILS.has(email.toLowerCase().trim());
}
