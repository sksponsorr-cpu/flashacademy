// Description de la formation ou du module. Les liens sont cliquables.
// « Voir plus » déplie le texte complet, sans JavaScript.
export default function DescriptionLiens({ texte }: { texte?: string | null }) {
  if (!texte || !texte.trim()) return null;

  const morceaux = texte.split(/(https?:\/\/[^\s]+)/g);

  return (
    <details className="desc-liens">
      <style>{`
        .desc-liens{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:14px 16px}
        .desc-liens summary{list-style:none;cursor:pointer;font-weight:600;color:var(--muted);font-size:14px}
        .desc-liens summary::-webkit-details-marker{display:none}
        .desc-liens summary::after{content:' · Voir plus';color:var(--accent)}
        .desc-liens[open] summary::after{content:' · Voir moins'}
        .desc-liens .corps{margin-top:12px;white-space:pre-wrap;line-height:1.6;font-size:15px;word-break:break-word}
        .desc-liens a{color:var(--accent);text-decoration:underline}
      `}</style>
      <summary>Description</summary>
      <div className="corps">
        {morceaux.map((m, i) =>
          /^https?:\/\//.test(m) ? (
            <a key={i} href={m} target="_blank" rel="noopener noreferrer nofollow">{m}</a>
          ) : (
            <span key={i}>{m}</span>
          )
        )}
      </div>
    </details>
  );
}
