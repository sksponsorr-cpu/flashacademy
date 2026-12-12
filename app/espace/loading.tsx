// Affiché instantanément pendant le passage d'une page à l'autre dans l'espace membre.
export default function Chargement() {
  return (
    <div aria-busy="true" aria-live="polite" style={{ display: 'grid', gap: 14, paddingTop: 8 }}>
      <div style={{ height: 34, width: '55%', borderRadius: 12, background: 'var(--line)', animation: 'squelette 1.2s ease-in-out infinite' }} />
      <div style={{ height: 16, width: '80%', borderRadius: 8, background: 'var(--line)', animation: 'squelette 1.2s ease-in-out infinite' }} />
      <div className="card" style={{ height: 120, background: 'var(--line)', border: 0, animation: 'squelette 1.2s ease-in-out infinite' }} />
      <div className="card" style={{ height: 120, background: 'var(--line)', border: 0, animation: 'squelette 1.2s ease-in-out infinite' }} />
      <style>{`@keyframes squelette { 0%,100% { opacity: .5 } 50% { opacity: 1 } }`}</style>
    </div>
  );
}
