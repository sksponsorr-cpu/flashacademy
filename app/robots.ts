import type { MetadataRoute } from 'next';

// Indique aux moteurs de recherche quelles pages indexer, et où trouver le plan du site.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/espace/', '/auth/', '/connexion/'] }],
    sitemap: 'https://flashacademy-rho.vercel.app/sitemap.xml',
  };
}
