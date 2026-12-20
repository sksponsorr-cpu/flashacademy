import { createClient } from '@supabase/supabase-js';

// Envoi d'e-mails automatiques via Resend (variables : RESEND_API_KEY, EMAIL_FROM).
// Sans clé ou si l'interrupteur est désactivé, rien n'est envoyé. Ne lève jamais d'erreur.

function serviceDb() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false },
  });
}

export async function emailActif(cle: string): Promise<boolean> {
  const { data } = await serviceDb().from('reglages_emails').select('actif').eq('cle', cle).maybeSingle();
  return data?.actif === true;
}

export async function envoyerEmail(a: string, sujet: string, html: string): Promise<boolean> {
  const cle = process.env.RESEND_API_KEY;
  const expediteur = process.env.EMAIL_FROM;
  if (!cle || !expediteur || !a) return false;
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${cle}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: expediteur, to: [a], subject: sujet, html }),
    });
    if (!r.ok) console.error('envoi e-mail échoué', r.status, await r.text());
    return r.ok;
  } catch (e) {
    console.error('envoi e-mail : erreur réseau', e);
    return false;
  }
}

export async function envoyerEmailAchat(userId: string, montant: number, titre: string) {
  if (!(await emailActif('achat'))) return;
  const db = serviceDb();
  const { data } = await db.auth.admin.getUserById(userId);
  const adresse = data?.user?.email;
  if (!adresse) return;
  const html = `<p>Bonjour,</p><p>Ton achat de <strong>${titre}</strong> (${montant.toLocaleString('fr-FR')} FCFA) est confirmé.</p><p>Tu peux accéder à ta formation depuis ton espace membre.</p><p>— Flash Academy</p>`;
  await envoyerEmail(adresse, 'Achat confirmé', html);
}
