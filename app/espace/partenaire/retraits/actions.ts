'use server';

import { revalidatePath } from 'next/cache';
import { session } from '@/lib/session';
import { estPartenaire } from '@/lib/access';

const PAYS = ['Côte d’Ivoire', 'Sénégal', 'Cameroun', 'RD Congo', 'Bénin', 'Togo', 'Burkina Faso', 'Mali', 'Niger', 'Guinée', 'Gabon', 'Congo', 'Autre'];
const MODES = ['Mobile money', 'Virement bancaire', 'Carte'];
const DEVISES = ['USD', 'EUR', 'XOF', 'XAF', 'GNF', 'CDF'];

// Demande de retrait : enregistrée pour traitement manuel par l'administrateur.
export async function demanderRetrait(formData: FormData): Promise<{ ok: boolean; message?: string }> {
  const { supabase, user, profil } = await session();
  if (!user || !estPartenaire(profil)) return { ok: false, message: 'Réservé aux partenaires.' };

  const montant = Number(formData.get('montant') || 0);
  const pays = String(formData.get('pays') || '');
  const devise = String(formData.get('devise') || '');
  const mode = String(formData.get('mode') || '');
  const coordonnees = String(formData.get('coordonnees') || '').trim();

  if (!(montant >= 5)) return { ok: false, message: 'Le retrait minimum est de 5 $.' };
  if (!PAYS.includes(pays)) return { ok: false, message: 'Choisis ton pays.' };
  if (!DEVISES.includes(devise)) return { ok: false, message: 'Choisis ta monnaie.' };
  if (!MODES.includes(mode)) return { ok: false, message: 'Choisis ton mode de paiement.' };
  if (coordonnees.length < 3) return { ok: false, message: 'Indique tes coordonnées de paiement.' };

  const { data: attente } = await supabase.from('demandes_retrait').select('id').eq('partenaire_id', user.id).eq('statut', 'attente').maybeSingle();
  if (attente) return { ok: false, message: 'Tu as déjà une demande en attente.' };

  const { error } = await supabase.from('demandes_retrait').insert({ partenaire_id: user.id, montant_usd: montant, pays, devise, mode_paiement: mode, coordonnees });
  if (error) return { ok: false, message: 'Demande impossible : ' + error.message };
  revalidatePath('/espace/partenaire/retraits');
  return { ok: true };
}
