import { createClient } from '@supabase/supabase-js';
import { genererPdf } from '@/lib/pdf';

// Envoi d'e-mails automatiques via Brevo (variables : BREVO_API_KEY, EMAIL_FROM).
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

export async function envoyerEmail(a: string, sujet: string, html: string, pieces?: { nom: string; contenu: Uint8Array }[]): Promise<boolean> {
  const cle = process.env.BREVO_API_KEY;
  const expediteur = process.env.EMAIL_FROM; // ex. no-reply@flasshpay.my (domaine déjà vérifié chez Brevo)
  if (!cle || !expediteur || !a) return false;
  try {
    const r = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': cle, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        sender: { email: expediteur, name: 'Flash Academy' },
        to: [{ email: a }],
        subject: sujet,
        htmlContent: html,
        ...(pieces && pieces.length ? { attachment: pieces.map((p) => ({ name: p.nom, content: Buffer.from(p.contenu).toString('base64') })) } : {}),
      }),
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
  const date = new Date().toLocaleDateString('fr-FR');
  const pdf = genererPdf([
    'Flash Academy - Recu d\'achat',
    '',
    `Date : ${date}`,
    `Client : ${adresse}`,
    `Produit : ${titre}`,
    `Montant : ${montant.toLocaleString('fr-FR')} FCFA`,
    '',
    'Merci pour votre confiance.',
  ]);
  await envoyerEmail(adresse, 'Achat confirmé', html, [{ nom: 'recu-flash-academy.pdf', contenu: pdf }]);
}

export async function emailDuMembre(userId: string): Promise<string | null> {
  const { data } = await serviceDb().auth.admin.getUserById(userId);
  return data?.user?.email || null;
}

export async function envoyerEmailInvitation(adresse: string) {
  const site = process.env.NEXT_PUBLIC_SITE_URL || '';
  const html = `<p>Bonjour,</p><p>Tu es invité(e) à rejoindre le programme partenaire de Flash Academy : publie tes formations et partage tes connaissances.</p><p><a href="${site}/espace/devenir-partenaire">Découvrir le partenariat</a></p><p>— Flash Academy</p>`;
  return envoyerEmail(adresse, 'Invitation au programme partenaire Flash Academy', html);
}

export async function envoyerEmailFormationPubliee(adresse: string, titre: string) {
  const html = `<p>Bonjour,</p><p>Ta formation <strong>${titre}</strong> est publiée sur Flash Academy.</p><p>Tu peux la retrouver dans ton espace formateur.</p><p>— Flash Academy</p>`;
  return envoyerEmail(adresse, 'Ta formation est publiée', html);
}
