'use server';

import { revalidatePath } from 'next/cache';
import { session } from '@/lib/session';
import { estPartenaire } from '@/lib/access';
import { supabaseService } from '@/lib/supabase/service';
import { RETRAIT, PAYS_RETRAIT, operateursDe, calculerRetrait, numeroValide } from '@/lib/retraits/config';

// Demande de retrait par mobile money. Tous les contrôles sont refaits ici, côté serveur.
export async function demanderRetrait(formData: FormData): Promise<{ ok: boolean; message?: string }> {
  const { supabase, user, profil } = await session();
  if (!user || !estPartenaire(profil)) return { ok: false, message: 'Réservé aux formateurs.' };

  const montant = Math.round(Number(formData.get('montant') || 0) * 100) / 100;
  const pays = String(formData.get('pays') || '');
  const operateur = String(formData.get('operateur') || '');
  const nomCompte = String(formData.get('nom_compte') || '').trim().slice(0, 100);
  const numero = String(formData.get('numero') || '').trim();

  if (!Number.isFinite(montant) || montant < RETRAIT.min) return { ok: false, message: `Le retrait minimum est de ${RETRAIT.min} $.` };
  if (montant > RETRAIT.max) return { ok: false, message: `Le retrait maximum est de ${RETRAIT.max} $.` };
  if (!PAYS_RETRAIT.some((p) => p.nom === pays)) return { ok: false, message: 'Choisis un pays accepté.' };
  if (!operateursDe(pays).includes(operateur)) return { ok: false, message: 'Choisis un opérateur disponible dans ce pays.' };
  if (nomCompte.length < 3) return { ok: false, message: 'Indique le nom du compte mobile money.' };
  if (!numeroValide(numero)) return { ok: false, message: 'Numéro invalide : 8 à 15 chiffres.' };

  // Solde disponible = revenus des périodes clôturées − retraits déjà demandés ou payés.
  const db = supabaseService();
  const { data: lignes } = await db
    .from('lignes_commission')
    .select('montant, periodes_commission(cloturee_le)')
    .eq('formateur_id', user.id);
  const gagne = (lignes || [])
    .filter((l: any) => l.periodes_commission?.cloturee_le)
    .reduce((s: number, l: any) => s + Number(l.montant || 0), 0);
  const { data: deja } = await db
    .from('demandes_retrait')
    .select('montant_usd')
    .eq('partenaire_id', user.id)
    .in('statut', ['attente', 'paye']);
  const retire = (deja || []).reduce((s: number, d: any) => s + Number(d.montant_usd || 0), 0);
  const solde = Math.round((gagne - retire) * 100) / 100;
  if (montant > solde) return { ok: false, message: `Solde disponible insuffisant (${solde.toLocaleString('fr-FR')} $).` };

  const { frais, net } = calculerRetrait(montant);

  const { error } = await supabase.from('demandes_retrait').insert({
    partenaire_id: user.id,
    montant_usd: montant,
    frais_usd: frais,
    net_usd: net,
    pays,
    devise: 'USD',
    mode_paiement: RETRAIT.mode,
    operateur,
    nom_compte: nomCompte,
    numero_mobile: numero.replace(/[\s.-]/g, ''),
    coordonnees: `${nomCompte} · ${operateur} · ${numero.replace(/[\s.-]/g, '')}`,
  });
  if (error) {
    if (error.message.includes('demandes_retrait_une_attente')) return { ok: false, message: 'Tu as déjà une demande en attente.' };
    return { ok: false, message: 'Demande impossible.' };
  }

  revalidatePath('/espace/partenaire/retraits');
  return { ok: true };
}
