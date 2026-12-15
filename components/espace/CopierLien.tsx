'use client';

import { useState } from 'react';

export default function CopierLien({ url }: { url: string }) {
  const [copie, setCopie] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => { await navigator.clipboard.writeText(url); setCopie(true); setTimeout(() => setCopie(false), 1800); }}
      style={{ border: 0, borderRadius: 999, padding: '10px 16px', background: '#f1f2f6', color: '#111', fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}
    >
      {copie ? 'Copié ✓' : 'Copier'}
    </button>
  );
}
