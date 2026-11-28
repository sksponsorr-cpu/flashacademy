import { createClient } from '@supabase/supabase-js';

// Client serveur avec la clé de service : à n'utiliser qu'après vérification des droits dans l'action.
export const supabaseService = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false },
  });
