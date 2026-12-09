'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { session } from '@/lib/session';
import { estAdmin } from '@/lib/access';
import { supabaseService } from '@/lib/supabase/service';
import { calculerApercu, type Entree } from './calcul';

const entreeDepuis = (f: FormData): Entree => ({
  debut: String(f.get('debut') || ''),
  fin: String(f.get('fin') || ''),
  frais: Number(f.get('frais') || 0),
  remboursements: Number(f.get('remboursements') || 0),
  ajustements: Number(f.get('ajustements') || 0),
});

// Validation : enregistre la période et les montants par formateur. Action définitive.
export async function validerCloture(formData: FormData) {
  const { profil } = await session();
  if (!estAdmin(profil)) throw new Error('Accès réservé à l’administrateur.');

  const e = entreeDepuis(formData);
  if (!e.debut || !e.fin || e.debut > e.fin) throw new Error('Dates de période invalides.');

  const db = supabaseService();
  const { data: existe } = await db
    .from('periodes_commission')
    .select('id')
    .eq('debut', e.debut)
    .eq('fin', e.fin)
    .maybeSingle();
  if (existe) throw new Error('Cette période a déjà été clôturée.');

  const apercu = await calculerApercu(db, e);

  const { data: periode, error } = await db
    .from('periodes_commission')
    .insert({ debut: e.debut, fin: e.fin, cloturee_le: new Date().toISOString() })
    .select('id')
    .single();
  if (error || !periode) throw new Error('Clôture impossible : ' + (error?.message || 'erreur inconnue'));

  const lignes = apercu.resultat.lignes.map((l) => ({
    formateur_id: l.formateurId,
    periode_id: periode.id,
    montant: l.montant,
    score: Math.round(l.score * 1000) / 1000,
  }));
  if (lignes.length) {
    const { error: e2 } = await db.from('lignes_commission').insert(lignes);
    if (e2) throw new Error('Montants non enregistrés : ' + e2.message);
  }

  revalidatePath('/espace/admin/commissions');
  revalidatePath('/espace/partenaire/revenus');
  redirect('/espace/admin/commissions?ok=1');
}
