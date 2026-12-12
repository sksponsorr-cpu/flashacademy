'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { session } from '@/lib/session';
import { supabaseService } from '@/lib/supabase/service';
import { estAdmin } from '@/lib/access';

const NICHES = ['Monétisation', 'Formation en ligne', 'Vente en ligne', 'Marketing digital', 'Montage vidéo', 'Autre'];
const PLATEFORMES = ['TikTok', 'YouTube', 'Instagram', 'Facebook'];
const REVENUS = ['1 000 000 à 2 000 000 FCFA', '2 000 000 à 5 000 000 FCFA', 'Plus de 5 000 000 FCFA'];
const LIMITE_JOURS = 90;

const txt = (f: FormData, k: string) => String(f.get(k) ?? '').trim();
const liste = (f: FormData, k: string) => f.getAll(k).map(String).filter(Boolean);

// Envoi d'une demande : tout est revérifié côté serveur, jamais seulement dans le navigateur.
export async function enregistrerDemande(formData: FormData): Promise<{ ok: boolean; message?: string }> {
  try {
    return await enregistrerDemandeInterne(formData);
  } catch (e: any) {
    return { ok: false, message: e?.message || 'Une erreur est survenue.' };
  }
}

async function enregistrerDemandeInterne(formData: FormData): Promise<{ ok: boolean; message?: string }> {
  const { supabase, user } = await session();
  if (!user) redirect('/connexion');

  const niche = txt(formData, 'niche');
  const types = liste(formData, 'types');
  const naissance = txt(formData, 'naissance');
  const plateformes = liste(formData, 'plateformes');
  const revenus = txt(formData, 'revenus');
  const videoCamera = txt(formData, 'video_camera');
  const videoEcran = txt(formData, 'video_ecran');
  const datePreuve = txt(formData, 'date_preuve');

  if (!NICHES.includes(niche)) throw new Error('Niche invalide.');
  if (types.length === 0) throw new Error('Choisis au moins un type.');
  if (plateformes.some((p) => !PLATEFORMES.includes(p)) || plateformes.length === 0) throw new Error('Plateforme invalide.');
  if (!REVENUS.includes(revenus)) throw new Error('Tranche de revenus invalide.');

  const ageAns = (Date.now() - new Date(naissance).getTime()) / (365.25 * 24 * 3600 * 1000);
  if (!naissance || Number.isNaN(ageAns) || ageAns < 18) throw new Error('Il faut avoir 18 ans ou plus.');

  const jours = (Date.now() - new Date(datePreuve).getTime()) / (24 * 3600 * 1000);
  if (!datePreuve || Number.isNaN(jours) || jours > LIMITE_JOURS || jours < -1) {
    throw new Error('La date de la preuve doit dater de moins de 3 mois.');
  }

  // Les vidéos doivent être dans le dossier de la personne connectée.
  const dossier = `${user.id}/`;
  if (!videoCamera.startsWith(dossier) || !videoEcran.startsWith(dossier)) {
    throw new Error('Chemin de vidéo invalide.');
  }

  const { data: enCours } = await supabase
    .from('demandes_partenaire')
    .select('id')
    .eq('user_id', user.id)
    .eq('statut', 'attente')
    .maybeSingle();
  if (enCours) throw new Error('Tu as déjà une demande en attente.');

  const { error } = await supabase.from('demandes_partenaire').insert({
    user_id: user.id,
    niche,
    types,
    naissance,
    plateformes,
    revenus,
    video_camera: videoCamera,
    video_ecran: videoEcran,
    date_preuve: datePreuve,
  });
  if (error) throw new Error('Envoi impossible : ' + error.message);
  return { ok: true };

}

// Décision de l'administrateur. Une validation donne le rôle partenaire.
export async function decider(formData: FormData) {
  const { supabase, profil } = await session();
  if (!estAdmin(profil)) throw new Error('Accès réservé à l’administrateur.');

  const id = txt(formData, 'id');
  const decision = txt(formData, 'decision');
  const motif = txt(formData, 'motif');
  if (decision !== 'ok' && decision !== 'ko') throw new Error('Décision invalide.');
  if (decision === 'ko' && !motif) throw new Error('Indique un motif de refus.');

  // La décision passe par la session de l'administrateur : les règles de sécurité
  // (estAdmin) autorisent la lecture et la mise à jour, sans dépendre d'une clé serveur.
  const db = supabase;
  const { data: demande, error: e1 } = await db
    .from('demandes_partenaire')
    .select('user_id, statut')
    .eq('id', id)
    .maybeSingle();
  if (e1) throw new Error('Lecture de la demande impossible : ' + e1.message);
  if (!demande) throw new Error('Demande introuvable.');
  if (demande.statut !== 'attente') throw new Error('Cette demande a déjà été traitée.');

  const { error: e2 } = await db
    .from('demandes_partenaire')
    .update({ statut: decision, motif: decision === 'ko' ? motif : null, decide_at: new Date().toISOString() })
    .eq('id', id);
  if (e2) throw new Error('Mise à jour impossible : ' + e2.message);

  if (decision === 'ok') {
    const { error: e3 } = await db.from('profiles').update({ role: 'partenaire' }).eq('id', demande.user_id);
    if (e3) throw new Error('Rôle non attribué : ' + e3.message);
  }

  revalidatePath('/espace/admin/partenaires');
}
