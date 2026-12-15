import { NextResponse } from 'next/server';
import { supabaseService } from '@/lib/supabase/service';

// Lien de parrainage : compte le clic, mémorise le lien 30 jours, puis envoie vers l'inscription.
export async function GET(req: Request, { params }: { params: { slug: string } }) {
  const db = supabaseService();
  const { data: lien } = await db.from('affiliation_liens').select('id').eq('slug', params.slug).maybeSingle();
  const adresse = new URL('/connexion?mode=inscription', req.url);
  const reponse = NextResponse.redirect(adresse);
  if (lien) {
    await db.from('affiliation_clics').insert({ lien_id: lien.id });
    reponse.cookies.set('ref', params.slug, { maxAge: 60 * 60 * 24 * 30, path: '/', sameSite: 'lax' });
  }
  return reponse;
}
