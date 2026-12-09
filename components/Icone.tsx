// Icônes linéaires sobres, à la place des emojis du menu et de la barre du bas.
// Chaque emoji connu est remplacé par un tracé fin qui suit la couleur du texte.

const TRACES: Record<string, string> = {
  '🏠': 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
  '👥': 'M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 19v-1a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
  '💬': 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z',
  '🎓': 'M2 9l10-5 10 5-10 5zM6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5',
  '👤': 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  '♥': 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z',
  '✨': 'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z',
  '🍲': 'M4 11h16a8 8 0 0 1-16 0zM8 7c0-2 2-2 2-4M12 7c0-2 2-2 2-4',
  '💼': 'M3 7h18v12H3zM9 7V5h6v2',
  '📊': 'M4 20V10M10 20V4M16 20v-6M22 20H2',
  '📋': 'M9 4h6v3H9zM6 6H5v15h14V6h-1M9 12h6M9 16h6',
  '🔎': 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',
  '🚀': 'M12 2c4 3 6 7 6 12l-3 3H9l-3-3c0-5 2-9 6-12zM9 17l-2 4M15 17l2 4M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
  '🛠️': 'M14.7 6.3a4 4 0 0 0 5 5L21 13l-5 5-2-2-6.3 6.3-2.1-2.1L11.8 15l-2-2 5-5z',
  '🤖': 'M5 8h14v11H5zM12 4v4M9 13h.01M15 13h.01M9 17h6',
  '💰': 'M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6',
  '📈': 'M3 17l6-6 4 4 8-8M14 7h7v7',
  '❔': 'M9 9a3 3 0 1 1 4 2.8c-.7.3-1 .9-1 1.7M12 17h.01M12 22a10 10 0 1 1 0-20 10 10 0 0 1 0 20z',
  '🧠': 'M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V4a3 3 0 0 0-3 0zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1V4a3 3 0 0 1 3 0z',
};

export default function Icone({ e }: { e: string }) {
  const d = TRACES[e];
  if (!d) return null;
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
