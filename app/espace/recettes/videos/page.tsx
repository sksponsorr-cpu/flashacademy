export const metadata = { title: 'Recettes bientôt disponibles | FlashAcademy' };

export default function RecettesBientotDisponibles() {
  return (
    <main className="fa-recipes-soon">
      <div className="fa-recipes-glow" />
      <div className="fa-recipes-symbol">✦</div>
      <span className="fa-recipes-kicker">FLASHACADEMY · EN PRÉPARATION</span>
      <h1>Une nouvelle expérience<br /><span>se prépare en cuisine.</span></h1>
      <p>La rubrique Recettes revient bientôt avec une expérience plus complète. Nous finalisons les fonctionnalités pour vous proposer un espace fiable et agréable.</p>
      <a href="/espace">Retour à l’accueil <span>→</span></a>
      <style>{`
        .fa-recipes-soon{min-height:68vh;max-width:760px;margin:24px auto;padding:55px 25px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;position:relative;isolation:isolate;overflow:hidden;border:1px solid rgba(255,255,255,.1);border-radius:30px;background:linear-gradient(145deg,#171c32,#10131e 70%,#201831);color:#f7f8fc}
        .fa-recipes-glow{position:absolute;z-index:-1;width:340px;height:340px;border-radius:50%;top:-170px;background:rgba(113,96,255,.2);filter:blur(35px)}
        .fa-recipes-symbol{width:70px;height:70px;display:grid;place-items:center;border-radius:23px;background:linear-gradient(145deg,#76a9ff,#7956ed);font-size:32px;box-shadow:0 16px 45px rgba(91,104,255,.35);margin-bottom:25px}
        .fa-recipes-kicker{font-size:10px;letter-spacing:.19em;font-weight:800;color:#b5c2ff}
        .fa-recipes-soon h1{font-size:clamp(31px,5vw,48px);line-height:1.08;letter-spacing:-.055em;margin:18px 0}.fa-recipes-soon h1 span{background:linear-gradient(90deg,#8db7ff,#b18aff);background-clip:text;color:transparent}
        .fa-recipes-soon p{max-width:490px;color:#aeb6ca;line-height:1.75;font-size:14px;margin:0 0 27px}
        .fa-recipes-soon a{display:inline-flex;gap:16px;align-items:center;padding:13px 19px;border-radius:99px;background:linear-gradient(100deg,#4e8dff,#805df1);color:white;text-decoration:none;font-size:13px;font-weight:750;box-shadow:0 10px 28px rgba(83,112,255,.25)}
        @media(max-width:600px){.fa-recipes-soon{min-height:62vh;margin:12px;padding:35px 20px;border-radius:24px}}
      `}</style>
    </main>
  );
}
