import { createHash, randomInt } from 'crypto';
import { createClient } from '@supabase/supabase-js';
import { emailDuMembre, envoyerEmail } from '@/lib/emails';

// Code de vérification : envoyé par e-mail, valable 10 minutes, 5 essais maximum.
// Le code n'est jamais stocké en clair : seule une empreinte est conservée.

function db() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false },
  });
}

const empreinte = (code: string, userId: string) =>
  createHash('sha256').update(`${userId}:${code}`).digest('hex');

export async function envoyerCodeVerification(userId: string): Promise<void> {
  const code = String(randomInt(100000, 1000000));
  const expire = new Date(Date.now() + 10 * 60 * 1000).toISOString();
  await db().from('verifications_code').upsert({ user_id: userId, code_hash: empreinte(code, userId), expire, tentatives: 0 });
  await db().from('profiles').upsert({ id: userId, code_verifie: false }, { onConflict: 'id' });
  const adresse = await emailDuMembre(userId);
  if (!adresse) return;
  await envoyerEmail(
    adresse,
    'Ton code de vérification Flash Academy',
    `<p>Bonjour,</p><p>Ton code de vérification est : <strong style="font-size:20px;letter-spacing:3px">${code}</strong></p><p>Il expire dans 10 minutes. Si tu n'es pas à l'origine de cette demande, ignore cet e-mail.</p><p>— Flash Academy</p>`
  );
}

export async function verifierCodeSaisi(userId: string, saisi: string): Promise<'ok' | 'faux' | 'expire' | 'bloque'> {
  const { data } = await db().from('verifications_code').select('code_hash, expire, tentatives').eq('user_id', userId).maybeSingle();
  if (!data) return 'expire';
  if (new Date(data.expire).getTime() < Date.now()) return 'expire';
  if (data.tentatives >= 5) return 'bloque';
  if (empreinte(saisi.trim(), userId) === data.code_hash) {
    await db().from('verifications_code').delete().eq('user_id', userId);
    await db().from('profiles').update({ code_verifie: true }).eq('id', userId);
    return 'ok';
  }
  await db().from('verifications_code').update({ tentatives: data.tentatives + 1 }).eq('user_id', userId);
  return 'faux';
}
