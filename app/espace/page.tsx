import LecteurVideo from '@/components/LecteurVideo';
import Link from 'next/link';
import { session } from '@/lib/session';
import { peutAcceder } from '@/lib/access';
import BandeauAnnonce from '@/components/BandeauAnnonce';

export const dynamic = 'force-dynamic';

export default async function Flux() {
  const { supabase, profil } = await session();
  const acces = peutAcceder(profil);
  const [{ data: vr }, { data: annonceReg }] = await Promise.all([
    supabase.from('settings').select('value').eq('key', 'video_une').maybeSingle(),
    supabase.from('settings').select('value').eq('key', 'annonce_accueil').maybeSingle(),
  ]);
  const video: any = vr?.value || null;
  const annonce: any = annonceReg?.value || null;

  return (
    <div className="fa-home">
      <BandeauAnnonce annonce={annonce} />
      <section className="fa-welcome">
        <div className="fa-welcome-copy">
          <span className="fa-eyebrow"><i /> FLASHACADEMY · APPRENDRE AUTREMENT</span>
          <h1>Développez vos compétences.<br /><span>Construisez vos ambitions.</span></h1>
          <p>Des formations pratiques et des ressources pour apprendre à votre rythme et passer à l’action.</p>
          <Link className="fa-cta" href="/espace/formations">Explorer les formations <span>→</span></Link>
        </div>
        <div className="fa-orbit" aria-hidden="true"><div className="fa-orbit-core">F</div><span className="fa-orbit-label">LE SAVOIR EN ACTION</span></div>
      </section>

      {!acces && (
        <section className="fa-access">
          <div><strong>Découvrez FlashAcademy</strong><p>Débloquez les formations et les fonctionnalités réservées aux membres.</p></div>
          <Link href="/espace/offres">Voir les offres <span>→</span></Link>
        </section>
      )}

      {video?.titre && (
        <section className="fa-feature">
          <div className="fa-section-heading"><div><span>À LA UNE</span><h2>Découvrez FlashAcademy</h2></div></div>
          <div className="fa-feature-card">
            <div className="fa-feature-player"><LecteurVideo url={video.url} poster={video.image} /></div>
            <div className="fa-feature-caption"><strong>{video.titre}</strong><span>Votre espace pour apprendre, créer et progresser.</span></div>
          </div>
        </section>
      )}

      <section className="fa-announcements">
        <div className="fa-section-heading"><div><span>RESTEZ INFORMÉ</span><h2>Actualités & annonces</h2><p>Les nouveautés, offres spéciales et informations de la plateforme.</p></div></div>
        <div className="fa-announcement-empty">
          <div className="fa-announcement-icon">✦</div>
          <div><strong>Les annonces FlashAcademy arrivent ici</strong><p>Retrouvez prochainement les nouveautés, promotions, événements et offres spéciales.</p></div>
        </div>
      </section>

      <style>{`
        .fa-home{width:min(1080px,100%);margin:0 auto;padding:clamp(14px,3vw,30px);color:var(--text,#f7f8fc)}
        .fa-welcome{position:relative;isolation:isolate;overflow:hidden;display:grid;grid-template-columns:minmax(0,1.25fr) minmax(220px,.75fr);align-items:center;gap:26px;padding:clamp(25px,5vw,54px);border:1px solid rgba(255,255,255,.1);border-radius:28px;background:radial-gradient(ellipse at 85% 15%,rgba(113,91,255,.25),transparent 42%),linear-gradient(125deg,#171d35,#111522 72%,#1b1730);box-shadow:0 24px 70px rgba(0,0,0,.22)}
        .fa-eyebrow,.fa-section-heading>div>span{font-size:10px;letter-spacing:.16em;font-weight:800;color:#aabaff}.fa-eyebrow{display:inline-flex;align-items:center;gap:9px;padding:8px 12px;border-radius:99px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1)}.fa-eyebrow i{width:7px;height:7px;border-radius:50%;background:#54dda4;box-shadow:0 0 12px #54dda4}
        .fa-welcome h1{font-size:clamp(32px,5vw,55px);line-height:1.04;letter-spacing:-.055em;margin:22px 0 14px}.fa-welcome h1 span{background:linear-gradient(90deg,#8db6ff,#aa8aff);color:transparent;background-clip:text}.fa-welcome-copy>p{max-width:560px;color:#b7bfd2;line-height:1.7;font-size:15px;margin:0 0 24px}.fa-cta{display:inline-flex;gap:18px;align-items:center;text-decoration:none;color:white;font-size:13px;font-weight:750;padding:13px 18px;border-radius:99px;background:linear-gradient(100deg,#4e8dff,#805df1);box-shadow:0 10px 26px rgba(83,112,255,.25);transition:transform .2s}.fa-cta:hover{transform:translateY(-2px)}
        .fa-orbit{justify-self:center;width:min(245px,100%);aspect-ratio:1;border-radius:50%;display:grid;place-items:center;position:relative;background:radial-gradient(circle,rgba(120,111,255,.18),transparent 68%);border:1px solid rgba(180,190,255,.17);box-shadow:inset 0 0 55px rgba(104,123,255,.12),0 0 70px rgba(92,93,255,.1)}.fa-orbit:before,.fa-orbit:after{content:"";position:absolute;inset:17px;border:1px solid rgba(190,198,255,.17);border-radius:50%}.fa-orbit:after{inset:37px;border-style:dashed;opacity:.5}.fa-orbit-core{width:94px;height:94px;border-radius:30px;display:grid;place-items:center;font-size:42px;font-weight:850;background:linear-gradient(145deg,#73aaff,#7954e9);box-shadow:0 16px 42px rgba(88,103,255,.4)}.fa-orbit-label{position:absolute;bottom:22px;font-size:9px;letter-spacing:.2em;color:#bfc9ff;font-weight:800}
        .fa-access{display:flex;justify-content:space-between;align-items:center;gap:16px;margin:18px 0;padding:17px 20px;border-radius:18px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.09)}.fa-access strong{font-size:14px}.fa-access p{margin:5px 0 0;color:#aab1c4;font-size:12px}.fa-access>a{white-space:nowrap;color:#fff;text-decoration:none;background:rgba(105,126,255,.2);border:1px solid rgba(135,151,255,.3);padding:10px 14px;border-radius:99px;font-size:12px;font-weight:750}
        .fa-feature,.fa-announcements{margin-top:34px}.fa-section-heading{display:flex;justify-content:space-between;align-items:end;margin-bottom:15px}.fa-section-heading h2{font-size:23px;letter-spacing:-.04em;margin:5px 0}.fa-section-heading p{font-size:12px;color:#9fa7bb;margin:5px 0 0}.fa-feature-card{overflow:hidden;border:1px solid rgba(255,255,255,.1);border-radius:22px;background:rgba(255,255,255,.035)}.fa-feature-player{aspect-ratio:16/9;max-height:480px;background:#05060a;overflow:hidden}.fa-feature-player>div,.fa-feature-player video,.fa-feature-player iframe{width:100%;height:100%;max-height:480px;object-fit:contain}.fa-feature-caption{display:flex;justify-content:space-between;gap:12px;padding:14px 17px}.fa-feature-caption strong{font-size:14px}.fa-feature-caption span{font-size:11px;color:#9fa7bb}
        .fa-announcement-empty{display:flex;align-items:center;gap:15px;padding:20px;border:1px solid rgba(255,255,255,.09);border-radius:19px;background:linear-gradient(110deg,rgba(91,119,255,.1),rgba(255,255,255,.025))}.fa-announcement-icon{width:45px;height:45px;flex:0 0 45px;display:grid;place-items:center;border-radius:15px;background:rgba(111,130,255,.17);color:#b9c4ff;font-size:22px}.fa-announcement-empty strong{font-size:14px}.fa-announcement-empty p{font-size:12px;line-height:1.5;color:#a5aec1;margin:5px 0 0}
        @media(max-width:680px){.fa-home{padding:12px}.fa-welcome{grid-template-columns:1fr;padding:25px 21px;border-radius:23px}.fa-welcome h1{font-size:37px}.fa-orbit{width:155px;margin:5px auto 0}.fa-orbit-core{width:65px;height:65px;border-radius:22px;font-size:30px}.fa-orbit-label{bottom:13px;font-size:7px}.fa-access{align-items:flex-start;flex-direction:column}.fa-feature-caption{flex-direction:column;gap:5px}.fa-section-heading h2{font-size:20px}}
      `}</style>
    </div>
  );
}
