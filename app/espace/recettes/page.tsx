import { redirect } from 'next/navigation';

// L'ancienne page des recettes est remplacée par le fil façon TikTok.
export default function RecettesRedirection() {
  redirect('/espace/recettes/videos');
}
