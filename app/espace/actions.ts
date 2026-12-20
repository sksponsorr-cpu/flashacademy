'use server';

import { peutCommenterModule } from '@/lib/commentaires-acces';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { session } from '@/lib/session';
import { emailActif, emailDuMembre, envoyerEmailFormationPubliee } from '@/lib/emails';
import { supabaseService } from '@/lib/supabase/service';
import { estAdmin, estPartenaire, lignes } from '@/lib/access';

const txt = (f: FormData, k: string) =>
  String(f.get(k) ?? '').trim();

// Nombre de modules gratuits : entier de 0 à 10, validé côté serveur.
// Champ absent ou vide : 1 (comportement historique : le premier module est gratuit).
const lireModulesGratuits = (f: FormData): number => {
  const brut = txt(f, 'modules_gratuits');
  if (brut === '') return 1;
  const n = Number(brut);
  if (!Number.isInteger(n) || n < 0 || n > 10) {
    throw new Error('Le nombre de modules gratuits doit être compris entre 0 et 10.');
  }
  return n;
};

const aAcces = (p: any) => !!p && (p.sub || p.role === 'admin');

function verifierErreur(error: any, operation: string) {
  if (error) {
    console.error(`[FlashAcademy] ${operation}:`, error);
    throw new Error(`${operation} : ${error.message}`);
  }
}

// ---------- Publications ----------

export async function publierPublication(formData: FormData) {
  const { supabase, user } = await session();
  const contenu = txt(formData, 'contenu');

  if (!contenu) return;

  const { error } = await supabase
    .from('posts')
    .insert({ author_id: user.id, content: contenu });

  verifierErreur(error, 'Publication impossible');
  revalidatePath('/espace');
}

export async function publierRecit(formData: FormData) {
  const { supabase, user } = await session();
  const contenu = txt(formData, 'contenu');

  if (!contenu) return;

  const { error } = await supabase
    .from('stories')
    .insert({ author_id: user.id, content: contenu });

  verifierErreur(error, 'Publication du récit impossible');
  revalidatePath('/espace', 'layout');
}

// ---------- Profil ----------

export async function sauverProfil(formData: FormData) {
  const { supabase, user, profil } = await session();

  let photo = profil?.photo || '';
  const fichier = formData.get('photo') as File | null;

  if (fichier && fichier.size > 0) {
    const chemin = `${user.id}/${Date.now()}-${fichier.name.replace(/[^a-zA-Z0-9.]/g, '_')}`;

    const { error } = await supabase.storage
      .from('photos')
      .upload(chemin, fichier, { upsert: true });

    verifierErreur(error, 'Envoi de la photo impossible');

    photo = supabase.storage
      .from('photos')
      .getPublicUrl(chemin).data.publicUrl;
  }

  const { error } = await supabase
    .from('profiles')
    .update({
      name: txt(formData, 'name') || 'Membre',
      head: txt(formData, 'head'),
      bio: txt(formData, 'bio'),
      link: txt(formData, 'link'),
      photo,
      validated: true,
    })
    .eq('id', user.id);

  verifierErreur(error, 'Modification du profil impossible');

  revalidatePath('/espace', 'layout');
}

// ---------- Messages ----------

export async function envoyerMessage(formData: FormData) {
  const { supabase, user, profil } = await session();

  const avec = txt(formData, 'avec');
  const contenu = txt(formData, 'contenu');

  if (!contenu || !avec) return;

  // Un membre sans abonnement peut écrire à l'administrateur uniquement.
  const { data: dest } = await supabase.from('profiles').select('role').eq('id', avec).maybeSingle();
  if (!aAcces(profil) && dest?.role !== 'admin') redirect('/espace/offres');

  const { error } = await supabase
    .from('messages')
    .insert({
      sender_id: user.id,
      receiver_id: avec,
      content: contenu,
    });

  verifierErreur(error, 'Envoi du message impossible');

  revalidatePath('/espace/messages');
}

// ---------- Recettes ----------

export async function publierRecette(formData: FormData) {
  const { supabase, user, profil } = await session();

  if (!aAcces(profil)) redirect('/espace/offres');

  const titre = txt(formData, 'titre');
  if (!titre) return;

  const { error } = await supabase
    .from('recipes')
    .insert({
      author_id: user.id,
      title: titre,
      time: txt(formData, 'temps'),
      ingredients: txt(formData, 'ingredients'),
      steps: txt(formData, 'etapes'),
    });

  verifierErreur(error, 'Création de la recette impossible');

  revalidatePath('/espace/recettes');
}

// ---------- Progression des formations ----------

export async function marquerModule(formData: FormData) {
  const { supabase, user, profil } = await session();

  const moduleId = Number(txt(formData, 'module'));
  const courseId = txt(formData, 'cours');

  if (!aAcces(profil)) return;
  if (!moduleId) return;

  // Le module doit réellement appartenir à la formation indiquée (le client n'est pas fiable).
  const { data: module } = await supabase
    .from('modules')
    .select('id')
    .match({ id: moduleId, course_id: Number(courseId) })
    .maybeSingle();

  if (!module) return;

  if (txt(formData, 'fait') === '1') {
    const { error } = await supabase
      .from('progress')
      .delete()
      .match({
        user_id: user.id,
        module_id: moduleId,
      });

    verifierErreur(error, 'Modification de progression impossible');
  } else {
    // Pas de doublon : une seule ligne de progression par utilisateur et module.
    const { data: deja } = await supabase
      .from('progress')
      .select('module_id')
      .match({ user_id: user.id, module_id: moduleId })
      .maybeSingle();

    if (!deja) {
      const { error } = await supabase
        .from('progress')
        .insert({
          user_id: user.id,
          module_id: moduleId,
        });

      verifierErreur(error, 'Enregistrement de progression impossible');
    }
  }

  revalidatePath(`/espace/formations/${courseId}`);
}

// ---------- Activation démo ----------

export async function activerAccesDemo() {
  const { supabase } = await session();

  const { error } = await supabase.rpc('activer_acces_demo');

  verifierErreur(error, 'Activation démo impossible');

  revalidatePath('/espace', 'layout');
  redirect('/espace/offres?ok=1');
}

// ---------- Vérification administrateur ----------

// Formateurs (partenaires) et administrateur peuvent créer catégories et niches.
async function formateurOuAdmin() {
  const s = await session();
  if (!(s.profil?.role === 'partenaire' || estAdmin(s.profil))) {
    throw new Error("Accès réservé aux formateurs et à l'administrateur.");
  }
  return s;
}

async function admin() {
  const s = await session();

  if (!estAdmin(s.profil)) {
    throw new Error("Accès réservé à l'administrateur.");
  }

  return s;
}

// Ressources d'un module : on ne garde que les lignes complètes, avec un type connu.
function normaliserRessources(v: any) {
  if (!Array.isArray(v)) return [];
  const types = ['guide', 'video', 'skill', 'lien'];
  return v
    .filter((r: any) => r && String(r.titre || '').trim() && String(r.url || '').trim())
    .map((r: any) => ({
      titre: String(r.titre).trim(),
      type: types.includes(r.type) ? r.type : 'lien',
      url: String(r.url).trim(),
    }));
}

function parseModules(t: string) {
  try {
    const liste = JSON.parse(t);

    if (Array.isArray(liste)) {
      return liste
        .filter((m: any) => m && String(m.titre || '').trim())
        .map((m: any, i: number) => ({
          position: i + 1,
          title: String(m.titre).trim(),
          duration: String(m.duree || '').trim(),
          video_url: String(m.video || '').trim() || null,
          description: String(m.description || '').trim() || null,
          ressources: normaliserRessources(m.ressources),
        }));
    }
  } catch {}

  return lignes(t).map((l, i) => {
    let [titre, duree, video] = l.split('|').map(x => (x || '').trim());

    if (/^https?:\/\//i.test(titre) && !video) {
      video = titre;
      titre = '';
    }

    return {
      position: i + 1,
      title: titre || `Module ${i + 1}`,
      duration: duree || '',
      video_url: video || null,
    };
  });
}


// Sauvegarde la durée d'aperçu gratuit (en secondes) d'une formation dans settings ('apercu_formations').
async function sauverApercuFormation(supabase: any, courseId: number | string, formData: FormData) {
  const brut = txt(formData, 'apercu_secondes');
  if (brut === '') return;
  const secondes = Math.max(0, Math.min(3600, Math.round(Number(brut) || 0)));
  const { data: exist } = await supabase
    .from('settings')
    .select('value')
    .eq('key', 'apercu_formations')
    .maybeSingle();
  const carte = exist?.value && typeof exist.value === 'object' ? { ...exist.value } : {};
  carte[String(courseId)] = secondes;
  await supabase.from('settings').upsert({ key: 'apercu_formations', value: carte }, { onConflict: 'key' });
}

// ---------- Enregistrement formation ----------

async function enregistrerFormation(
  formData: FormData,
  partenaireId: string | null
) {
  const { supabase } = await session();

  const titre = txt(formData, 'titre');

  if (!titre) {
    throw new Error('Le titre de la formation est obligatoire.');
  }

  const nicheTexte = txt(formData, 'niche');
  const nicheId = nicheTexte ? Number(nicheTexte) : null;

  if (nicheTexte && (!Number.isInteger(nicheId) || nicheId! <= 0)) {
    throw new Error('La niche sélectionnée est invalide.');
  }

  const { data, error } = await supabase
    .from('courses')
    .insert({
      title: titre,
      level: txt(formData, 'niveau') || 'Débutant',
      thumb: txt(formData, 'miniature') || null,
      partner_id: partenaireId,
      niche_id: nicheId,
      modules_gratuits: lireModulesGratuits(formData),
    })
    .select('id')
    .single();

  verifierErreur(error, 'Création de la formation impossible');

  if (!data) {
    throw new Error('La formation n’a pas été créée.');
  }

  const modules = parseModules(txt(formData, 'modules'))
    .map(m => ({ ...m, course_id: data.id }));

  if (modules.length > 0) {
    const { error: moduleError } = await supabase
      .from('modules')
      .insert(modules);

    verifierErreur(
      moduleError,
      'La formation existe, mais les modules n’ont pas été enregistrés'
    );
  }

  await sauverApercuFormation(supabase, data.id, formData);

  revalidatePath('/espace/formations');
  revalidatePath('/espace/admin');

  return data.id;
}

export async function ajouterFormation(formData: FormData) {
  await admin();

  await enregistrerFormation(formData, null);

  revalidatePath('/espace/admin');
}

// Un formateur ne peut changer le nombre de modules gratuits que de ses propres formations.
export async function modifierModulesGratuitsPartenaire(formData: FormData) {
  const { supabase, profil } = await session();

  if (!estPartenaire(profil)) {
    throw new Error('Non autorisé.');
  }

  const id = Number(txt(formData, 'id'));
  if (!Number.isInteger(id) || id <= 0) throw new Error('Identifiant de formation invalide.');

  const { data: propre } = await supabase
    .from('courses')
    .select('id')
    .match({ id, partner_id: profil.id })
    .maybeSingle();

  if (!propre) throw new Error('Cette formation ne vous appartient pas.');

  const { error } = await supabase
    .from('courses')
    .update({ modules_gratuits: lireModulesGratuits(formData) })
    .match({ id, partner_id: profil.id });

  verifierErreur(error, 'Mise à jour impossible');

  revalidatePath('/espace/partenaire');
  revalidatePath(`/espace/formations/${id}`);
}

export async function creerFormationPartenaire(formData: FormData) {
  const { profil } = await session();

  if (!estPartenaire(profil)) {
    throw new Error('Non autorisé.');
  }

  await enregistrerFormation(formData, profil.id);

  // E-mail au formateur (seulement si l'interrupteur « formation_publiee » est activé).
  try {
    if (await emailActif('formation_publiee')) {
      const adresse = await emailDuMembre(profil.id);
      if (adresse) await envoyerEmailFormationPubliee(adresse, txt(formData, 'titre'));
    }
  } catch (e) {
    console.error('e-mail de publication non envoyé', e);
  }

  revalidatePath('/espace/partenaire');
}

// ---------- Suppression formation ----------

export async function supprimerFormation(formData: FormData) {
  const { supabase } = await admin();

  const id = txt(formData, 'id');

  if (!id) throw new Error('Identifiant manquant.');

  const { error } = await supabase
    .from('courses')
    .delete()
    .eq('id', id);

  verifierErreur(error, 'Suppression de la formation impossible');

  revalidatePath('/espace/admin');
  revalidatePath('/espace/formations');
}

// ---------- Offres ----------

// Prix saisi avec espaces ou séparateurs (« 10 000 », « 10.000 ») : converti en nombre.
function parsePrix(v: string): number {
  return Number(v.replace(/[\s\u00a0.,]/g, ''));
}

// Avantages suggérés quand l'administrateur n'en a pas saisi : évite de tout retaper.
const AVANTAGES_PRO = ['Toutes les formations incluses', 'Accompagnement personnalisé', 'Accès aux replays des sessions live', 'Priorité sur les nouvelles formations', 'Badge membre pro'];
const AVANTAGES_ANNUEL = ['Toutes les formations incluses', 'Accès aux sessions live', 'Replays illimités', 'Deux mois offerts par rapport au mensuel', 'Accès à la communauté'];
const AVANTAGES_MENSUEL = ['Accès aux formations', 'Accès à la communauté', 'Sans engagement, résiliable à tout moment'];

function avantagesPourOffre(feat: string[], nom: string, per: string): string[] {
  if (feat.length) return feat;
  const t = `${nom} ${per}`.toLowerCase();
  if (t.includes('pro')) return AVANTAGES_PRO;
  if (t.includes('annuel') || t.includes('an')) return AVANTAGES_ANNUEL;
  return AVANTAGES_MENSUEL;
}

export async function ajouterOffre(formData: FormData) {
  const { supabase } = await admin();

  const best = formData.get('meilleure') === 'on';
  const nom = txt(formData, 'nom');
  const prix = parsePrix(txt(formData, 'prix'));

  if (!nom || !Number.isFinite(prix) || prix <= 0) {
    throw new Error('Nom ou prix invalide.');
  }

  if (best) {
    const { error } = await supabase
      .from('offers')
      .update({ best: false })
      .gt('id', 0);

    verifierErreur(error, 'Modification des offres impossible');
  }

  const { error } = await supabase
    .from('offers')
    .insert({
      name: nom,
      price: prix,
      per: txt(formData, 'periode'),
      feat: avantagesPourOffre(lignes(txt(formData, 'avantages')), nom, txt(formData, 'periode')),
      best,
    });

  verifierErreur(error, 'Ajout de l’offre impossible');

  revalidatePath('/espace/admin');
  revalidatePath('/');
}

export async function supprimerOffre(formData: FormData) {
  const { supabase } = await admin();

  const { error } = await supabase
    .from('offers')
    .delete()
    .eq('id', txt(formData, 'id'));

  verifierErreur(error, 'Suppression de l’offre impossible');

  revalidatePath('/espace/admin');
  revalidatePath('/');
}

// ---------- Gestion des membres ----------

export async function basculerMembre(formData: FormData) {
  const { supabase } = await admin();

  const id = txt(formData, 'id');
  const champ = txt(formData, 'champ');

  const { data: p, error } = await supabase
    .from('profiles')
    .select('role,sub,banned')
    .eq('id', id)
    .maybeSingle();

  verifierErreur(error, 'Lecture du membre impossible');

  if (!p) return;

  let modification: any = null;

  if (champ === 'ban') {
    modification = { banned: !p.banned };
  }

  if (champ === 'sub') {
    modification = { sub: !p.sub };
  }

  if (champ === 'partenaire' && p.role === 'admin') {
    throw new Error('Le rôle administrateur ne peut pas être modifié ici.');
  }

  if (champ === 'partenaire') {
    modification = {
      role: p.role === 'partenaire' ? 'membre' : 'partenaire',
    };
  }

  if (!modification) return;

  const { error: updateError } = await supabase
    .from('profiles')
    .update(modification)
    .eq('id', id);

  verifierErreur(updateError, 'Modification du membre impossible');

  revalidatePath('/espace/admin');
}

// ---------- Paramètres accueil ----------

export async function sauverAccueil(formData: FormData) {
  const { supabase } = await admin();

  const faq = lignes(txt(formData, 'faq')).map(l => {
    const i = l.indexOf('|');

    return i < 0
      ? { q: l, a: '' }
      : {
          q: l.slice(0, i).trim(),
          a: l.slice(i + 1).trim(),
        };
  });

  const value = {
    titre: txt(formData, 'titre'),
    texte: txt(formData, 'texte'),
    video: txt(formData, 'video'),
    fondateur: txt(formData, 'fondateur'),
    fondateur_nom: txt(formData, 'fondateur_nom'),
    fondateur_photo: txt(formData, 'fondateur_photo'),
    faq,
  };

  const { error } = await supabase
    .from('settings')
    .upsert({ key: 'accueil', value });

  verifierErreur(error, 'Enregistrement de l’accueil impossible');

  revalidatePath('/');
  revalidatePath('/espace/admin');
}

// ---------- Catégories et niches ----------

const slugifier = (t: string) =>
  t.normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

export async function ajouterCategorie(formData: FormData) {
  const { supabase } = await formateurOuAdmin();

  const nom = txt(formData, 'nom');

  if (!nom) {
    throw new Error('Le nom de la catégorie est obligatoire.');
  }

  const { error } = await supabase
    .from('categories')
    .insert({
      nom,
      slug: slugifier(nom),
      emoji: txt(formData, 'emoji') || '📘',
      description: txt(formData, 'description'),
      ordre: Number(txt(formData, 'ordre')) || 0,
    });

  verifierErreur(error, 'Ajout de catégorie impossible');

  revalidatePath('/espace', 'layout');
  revalidatePath('/espace/admin');
}

export async function supprimerCategorie(formData: FormData) {
  const { supabase } = await admin();

  const { error } = await supabase
    .from('categories')
    .delete()
    .eq('id', txt(formData, 'id'));

  verifierErreur(error, 'Suppression de catégorie impossible');

  revalidatePath('/espace', 'layout');
  revalidatePath('/espace/admin');
}

export async function ajouterNiche(formData: FormData) {
  const { supabase } = await formateurOuAdmin();

  const nom = txt(formData, 'nom');
  const categorie = Number(txt(formData, 'categorie'));

  if (!nom || !Number.isInteger(categorie) || categorie <= 0) {
    throw new Error('Nom ou catégorie invalide.');
  }

  const { data: cat, error: catError } = await supabase
    .from('categories')
    .select('id')
    .eq('id', categorie)
    .maybeSingle();

  verifierErreur(catError, 'Vérification de la catégorie impossible');

  if (!cat) {
    throw new Error('La catégorie sélectionnée est introuvable.');
  }

  const { error } = await supabase
    .from('niches')
    .insert({
      categorie_id: categorie,
      nom,
      description: txt(formData, 'description'),
      miniature: txt(formData, 'miniature') || null,
      ordre: Number(txt(formData, 'ordre')) || 0,
    });

  verifierErreur(error, 'Ajout de niche impossible');

  revalidatePath('/espace/formations');
  revalidatePath('/espace/admin');
}

export async function supprimerNiche(formData: FormData) {
  const { supabase } = await admin();

  const { error } = await supabase
    .from('niches')
    .delete()
    .eq('id', txt(formData, 'id'));

  verifierErreur(error, 'Suppression de niche impossible');

  revalidatePath('/espace/formations');
  revalidatePath('/espace/admin');
}

// ---------- Vidéo à la une ----------

export async function sauverVideoUne(formData: FormData) {
  const { supabase } = await admin();

  const { error } = await supabase
    .from('settings')
    .upsert({
      key: 'video_une',
      value: {
        titre: txt(formData, 'titre'),
        image: txt(formData, 'image'),
        url: txt(formData, 'url'),
      },
    });

  verifierErreur(error, 'Enregistrement de la vidéo impossible');

  revalidatePath('/espace', 'layout');
  revalidatePath('/espace/admin');
}

// ---------- Annonces promotionnelles ----------
// Trois créations maximum, affichées en carrousel sur la page d'accueil.
export async function sauverAnnonce(formData: FormData) {
  const { supabase } = await admin();
  const annonces = [0, 1, 2].map((index) => {
    const titre = txt(formData, `titre_${index}`).slice(0, 100);
    const texte = txt(formData, `texte_${index}`).slice(0, 260);
    const debut = txt(formData, `debut_${index}`);
    const fin = txt(formData, `fin_${index}`);
    const item = {
      active: txt(formData, `active_${index}`) === 'on',
      titre,
      texte,
      image: txt(formData, `image_${index}`).slice(0, 1000),
      bouton: txt(formData, `bouton_${index}`).slice(0, 40) || 'Découvrir',
      lien: txt(formData, `lien_${index}`).slice(0, 500) || '/offres',
      debut: debut || null,
      fin: fin || null,
    };
    if (item.active && (!titre || !texte)) {
      throw new Error(`Annonce ${index + 1} : ajoutez un titre et une description avant de l'activer.`);
    }
    if (debut && fin && new Date(fin) < new Date(debut)) {
      throw new Error(`Annonce ${index + 1} : la date de fin doit être postérieure à la date de début.`);
    }
    return item;
  }).filter((item) => item.titre || item.texte || item.image);

  const premiere = annonces.find((item) => item.active) || annonces[0] || null;
  const valeur = {
    active: annonces.some((item) => item.active),
    annonces,
    // Compatibilité avec les anciennes versions du bandeau.
    ...(premiere || {}),
  };
  const { error } = await supabase.from('settings').upsert({ key: 'annonce_accueil', value: valeur });
  verifierErreur(error, 'Enregistrement des annonces impossible');
  revalidatePath('/');
  revalidatePath('/espace', 'layout');
  revalidatePath('/espace/admin');
}

// ---------- Formateurs ----------

export async function sauverFormateurs(formData: FormData) {
  const { supabase } = await admin();

  const courseId = Number(txt(formData, 'course_id'));

  if (!courseId) throw new Error('Formation invalide.');

  const ids = formData.getAll('formateur')
    .map(String)
    .filter(Boolean);

  const { error: deleteError } = await supabase
    .from('cours_formateurs')
    .delete()
    .eq('course_id', courseId);

  verifierErreur(deleteError, 'Suppression des anciens formateurs impossible');

  if (ids.length) {
    const { error } = await supabase
      .from('cours_formateurs')
      .insert(
        ids.map(profile_id => ({
          course_id: courseId,
          profile_id,
        }))
      );

    verifierErreur(error, 'Ajout des formateurs impossible');
  }

  revalidatePath('/espace/admin');
  revalidatePath(`/espace/formations/${courseId}`);
}

// ---------- Certification ----------

export async function sauverCertification(formData: FormData) {
  const { supabase } = await admin();

  const id = txt(formData, 'id');

  const reseaux = {
    site: txt(formData, 'site'),
    instagram: txt(formData, 'instagram'),
    youtube: txt(formData, 'youtube'),
    tiktok: txt(formData, 'tiktok'),
    linkedin: txt(formData, 'linkedin'),
  };

  const { error } = await supabase
    .from('profiles')
    .update({
      certifie: formData.get('certifie') === 'on',
      reseaux,
    })
    .eq('id', id);

  verifierErreur(error, 'Modification de certification impossible');

  revalidatePath('/espace/admin');
}

// ---------- Commentaires modules ----------

export async function publierCommentaire(formData: FormData) {
  const { supabase, user, profil } = await session();
  if (!user) return;

  const moduleId = Number(txt(formData, 'module'));
  const courseId = txt(formData, 'cours');
  const contenu = txt(formData, 'contenu').slice(0, 1000);
  if (!contenu || !moduleId) return;
  if (!(await peutCommenterModule(supabase, moduleId, profil))) return;

  // Insertion avec la session de la personne : les règles de la base (schema.sql) s'appliquent.
  const { error } = await supabase
    .from('commentaires_module')
    .insert({ module_id: moduleId, user_id: user.id, contenu });

  verifierErreur(error, 'Publication du commentaire impossible');

  revalidatePath(`/espace/formations/${courseId}`);
}

// ---------- Modification offre ----------

export async function modifierOffre(formData: FormData) {
  const { supabase } = await admin();

  const id = txt(formData, 'id');
  const best = formData.get('meilleure') === 'on';
  const prix = parsePrix(txt(formData, 'prix'));
  if (!Number.isFinite(prix) || prix <= 0) throw new Error('Prix invalide : saisis un montant, par exemple 10000.');

  if (best) {
    const { error } = await supabase
      .from('offers')
      .update({ best: false })
      .neq('id', id);

    verifierErreur(error, 'Modification des offres impossible');
  }

  const { error } = await supabase
    .from('offers')
    .update({
      name: txt(formData, 'nom'),
      price: prix,
      per: txt(formData, 'periode'),
      feat: avantagesPourOffre(lignes(txt(formData, 'avantages')), txt(formData, 'nom'), txt(formData, 'periode')),
      best,
    })
    .eq('id', id);

  verifierErreur(error, 'Modification de l’offre impossible');

  revalidatePath('/espace/admin');
  revalidatePath('/espace/offres');
  revalidatePath('/');
}

// ---------- Modification formation ----------

export async function modifierFormation(formData: FormData) {
  const { supabase } = await admin();

  const id = Number(txt(formData, 'id'));

  if (!id) {
    throw new Error('Identifiant de formation invalide.');
  }

  const { error: courseError } = await supabase
    .from('courses')
    .update({
      title: txt(formData, 'titre'),
      level: txt(formData, 'niveau') || 'Débutant',
      thumb: txt(formData, 'miniature'),
      niche_id: Number(txt(formData, 'niche')) || null,
      ...(formData.has('modules_gratuits') ? { modules_gratuits: lireModulesGratuits(formData) } : {}),
    })
    .eq('id', id);

  verifierErreur(courseError, 'Modification de la formation impossible');

  let liste: any[] = [];

  try {
    liste = JSON.parse(txt(formData, 'modules'));
  } catch {
    liste = [];
  }

  if (!Array.isArray(liste)) {
    throw new Error('Format des modules invalide.');
  }

  const { data: existants, error: readError } = await supabase
    .from('modules')
    .select('id')
    .eq('course_id', id);

  verifierErreur(readError, 'Lecture des modules impossible');

  const gardes = new Set<number>();
  let position = 0;

  for (const m of liste) {
    if (!String(m?.titre || '').trim()) continue;

    position++;

    const champs = {
      position,
      title: String(m.titre).trim(),
      duration: String(m.duree || '').trim(),
      video_url: String(m.video || '').trim() || null,
      description: String(m.description || '').trim() || null,
      ressources: normaliserRessources(m.ressources),
    };

    if (m.id) {
      const moduleId = Number(m.id);

      gardes.add(moduleId);

      const { error } = await supabase
        .from('modules')
        .update(champs)
        .eq('id', moduleId)
        .eq('course_id', id);

      verifierErreur(error, 'Modification du module impossible');
    } else {
      const { error } = await supabase
        .from('modules')
        .insert({
          ...champs,
          course_id: id,
        });

      verifierErreur(error, 'Ajout du module impossible');
    }
  }

  const aRetirer = (existants || [])
    .map((x: any) => x.id)
    .filter((x: number) => !gardes.has(x));

  if (aRetirer.length) {
    const { error } = await supabase
      .from('modules')
      .delete()
      .in('id', aRetirer)
      .eq('course_id', id);

    verifierErreur(error, 'Suppression des modules impossible');
  }

  revalidatePath('/espace/formations');
  await sauverApercuFormation(supabase, id, formData);
  revalidatePath(`/espace/formations/${id}`);
  revalidatePath('/espace/admin');
      }
