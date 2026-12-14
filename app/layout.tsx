import './globals.css';
import ReactiviteFormulaires from '@/components/ReactiviteFormulaires';
import BandeauCookies from '@/components/BandeauCookies';
import EnTeteAccueil from '@/components/EnTeteAccueil';
import './apple-motion.css';

export const metadata = {
  metadataBase: new URL('https://flashacademy-rho.vercel.app'),
  title: {
    default: 'Flash Academy · Formations pour créer et monétiser en ligne',
    template: '%s · Flash Academy',
  },
  description:
    'Formations pas à pas pour créer des contenus, monétiser sur TikTok et YouTube, vendre en ligne et lancer votre activité. Modules courts, communauté active et accompagnement.',
  keywords: ['formation en ligne', 'monétisation TikTok', 'montage vidéo', 'vente en ligne', 'SaaS', 'Flash Academy'],
  openGraph: {
    title: 'Flash Academy · Lancez votre activité en ligne, pas à pas',
    description: 'Formations claires, modules à votre rythme et une communauté qui avance avec vous.',
    siteName: 'Flash Academy',
    images: [{ url: '/logo-512.png', width: 512, height: 512, alt: 'Flash Academy' }],
    locale: 'fr_FR',
    type: 'website',
  },
};
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };

// Applique le thème enregistré avant l'affichage, pour éviter un flash.
const script = "try{var t=localStorage.getItem('theme');if(t)document.documentElement.dataset.theme=t;}catch(e){}";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: script }} />
      </head>
      <body>
        <ReactiviteFormulaires />
        <BandeauCookies />
        <EnTeteAccueil />{children}</body>
    </html>
  );
}
