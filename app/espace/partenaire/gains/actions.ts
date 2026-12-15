'use server';

import { revalidatePath } from 'next/cache';
import { session } from '@/lib/session';
import { estPartenaire } from '@/lib/access';

// Crée un lien de parrainage pour le formateur connecté.
export async function creerLienAffilie(formData: FormData) {
  const { supabase, user, profil } = await session();
  if (!user || !estPartenaire(profil)) return { ok: false, message: 'Réservé aux formateurs partenaires.' };
  const nom = String(formData.get('nom') || '').trim().slice(0, 80);
  if (!nom) return { ok: false, message: 'Donne un nom à ce lien.' };
  const base = nom.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'lien';
  const slug = `${base}-${Math.random().toString(36).slice(2, 6)}`.slice(0, 60);
  const { error } = await supabase.from('affiliation_liens').insert({ formateur_id: user.id, nom, slug });
  if (error) return { ok: false, message: 'Création impossible : ' + error.message };
  revalidatePath('/espace/partenaire/gains');
  return { ok: true };
}
