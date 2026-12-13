import type { MetadataRoute } from 'next';

// Plan du site : pages publiques uniquement.
export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://flashacademy-rho.vercel.app';
  const pages = ['', '/formations', '/offres', '/aide', '/mentions-legales', '/confidentialite', '/cgu'];
  return pages.map((p) => ({ url: base + p, lastModified: new Date(), changeFrequency: 'weekly', priority: p === '' ? 1 : 0.6 }));
}
