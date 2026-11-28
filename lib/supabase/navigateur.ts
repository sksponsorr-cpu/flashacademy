import { createBrowserClient } from '@supabase/ssr';

// Client Supabase utilisé dans le navigateur (pages client).
export const supabaseNavigateur = () =>
  createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
