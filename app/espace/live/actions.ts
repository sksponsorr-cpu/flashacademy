'use server';

import { revalidatePath } from 'next/cache';
import { session } from '@/lib/session';
import { estAdmin, estPartenaire } from '@/lib/access';

export type SessionLive = {
  id: string;
  titre: string;
  date_heure: string;
  lien: string;
  description: string;
  hote_id: string;
  hote_nom: string;
  type: 'live' | 'rdv';
  created_at: string;
};

const CLE = 'live_sessions';

export async function lireSessionsLive(supabase: any): Promise<SessionLive[]> {
  const { data } = await supabase.from('settings').select('value').eq('key', CLE).maybeSingle();
  const liste = Array.isArray(data?.value) ? (data.value as SessionLive[]) : [];
  return [...liste].sort((a, b) => new Date(a.date_heure).getTime() - new Date(b.date_heure).getTime());
}

export async function planifierLive(formData: FormData) {
  const { supabase, user, profil } = await session();
  if (!user || (!estAdmin(profil) && !estPartenaire(profil))) {
    throw new Error('Seuls l’administrateur et les formateurs partenaires peuvent planifier un live.');
  }

  const titre = String(formData.get('titre') || '').trim().slice(0, 120);
  const date_heure = String(formData.get('date_heure') || '').trim();
  const lien = String(formData.get('lien') || '').trim();
  const description = String(formData.get('description') || '').trim().slice(0, 600);
  const type = formData.get('type') === 'rdv' ? 'rdv' : 'live';

  if (!titre || !date_heure) {
    throw new Error('Le titre et la date sont obligatoires.');
  }

  const existantes = await lireSessionsLive(supabase);
  const nouvelle: SessionLive = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    titre,
    date_heure,
    lien,
    description,
    hote_id: user.id,
    hote_nom: profil?.name || 'FlashAcademy',
    type,
    created_at: new Date().toISOString(),
  };

  const maj = [...existantes, nouvelle];
  const { error } = await supabase
    .from('settings')
    .upsert({ key: CLE, value: maj }, { onConflict: 'key' });

  if (error) {
    throw new Error(`Impossible d’enregistrer le live : ${error.message}`);
  }

  revalidatePath('/espace/live');
}

export async function supprimerLive(formData: FormData) {
  const { supabase, user, profil } = await session();
  if (!user || (!estAdmin(profil) && !estPartenaire(profil))) {
    throw new Error('Action non autorisée.');
  }

  const id = String(formData.get('id') || '').trim();
  if (!id) return;

  const existantes = await lireSessionsLive(supabase);
  const cible = existantes.find((s) => s.id === id);
  if (!cible) return;
  if (!estAdmin(profil) && cible.hote_id !== user.id) {
    throw new Error('Vous ne pouvez supprimer que vos propres sessions.');
  }

  const maj = existantes.filter((s) => s.id !== id);
  const { error } = await supabase
    .from('settings')
    .upsert({ key: CLE, value: maj }, { onConflict: 'key' });

  if (error) {
    throw new Error(`Suppression impossible : ${error.message}`);
  }

  revalidatePath('/espace/live');
}
