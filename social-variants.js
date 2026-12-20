// ═══════════════════════════════════════════════════════════════════════
// VARIANTES PAR RÉSEAU — 3 légendes DISTINCTES générées depuis la fiche
// ═══════════════════════════════════════════════════════════════════════
// Session « durcissement Composeur Post » : jamais de contenu strictement
// identique sur Instagram + Facebook + Pinterest (anti-doublon Buffer et
// bonne pratique par plateforme). Chaque réseau reçoit un angle différent :
//   - Instagram  : accroche courte + EXACTEMENT 5 hashtags (#ArtMuralMarocain…)
//   - Facebook   : phrase longue (description) + CTA WhatsApp « Contactez-nous : +212… »
//   - Pinterest  : titre SEO + bloc « Mots-clés : tableau mural marocain, … »
//
// SESSION « QUALITÉ RÉDACTIONNELLE » (2026-09-18) — correctifs après les posts
// réels du 17/09 (hashtags dupliqués, « premium » ×3, locution du titre
// répétée en tête de description). Règles appliquées à CHAQUE variante par
// normaliserTexteReseau() / assemblerLegendeInstagram() :
//   (a) un adjectif qualifiant (premium, doré(e), sacré(e), majestueux…) ne
//       peut apparaître qu'UNE seule fois par variante ; au-delà il est
//       remplacé par un synonyme de repli (« bâche premium » → « toile tendue
//       haut de gamme », « finition premium » → « finition soignée ») ;
//   (b) la locution principale du titre n'est JAMAIS répétée mot pour mot en
//       tête de description (Pinterest) → reformulée en « cette création » ;
//   (c) Instagram : UN SEUL bloc de hashtags (Set ordonné, plafond 11) précédé
//       de la ligne CTA « lien en bio » (Instagram ne rend aucun lien
//       cliquable dans une légende). Les lignes « Mots-clés : … » (SEO) et le
//       titre SEO Pinterest restent intacts.
//
// SESSION « ANTI-CORRUPTION » (2026-09-19) — constats des posts réels du 19/09 :
//   (a) remplacements UNIQUEMENT en mots complets (bornes tolérantes aux
//       accents + `_` : jamais de radical remplacé DANS un mot) ;
//   (b) garantirTeteDescription() : la description Pinterest ne commence
//       JAMAIS par la locution du titre (ni une forme corrompue) ;
//   URL canonique UNIQUE : https://energivor63-hub.github.io/Tableaux-Muraux-Site
//       (WEBSITE_URL, fallback, CTA IG affiché sans protocole).
//
// Utilisé par :
//   - site-web/server.js : GET /api/social/variantes (aperçu) et
//     POST /api/social/publish (repli automatique si une copie manque ou
//     si deux réseaux reçoivent le même texte — invariant : 3 textes distincts).
//   - dashboard/dashboard-app.js : remplissage des champs vides du composeur.
//
// fiche = objet fiche produit (contenu.js / getCurrentCatalog()) :
//   { nom, description, categorie, style, environnement, prix,
//     materiauRecommande, montageRecommande, couleurs[], ambiance }
// ═══════════════════════════════════════════════════════════════════════

import crypto from 'crypto';
// LOT-LIEN-01 : formule de lien unique (slug de l'œuvre → URL ancrée + UTM).
import LienOeuvre from '../lien-oeuvre.js';
// TEMPLATES-3-RESEAUX : générateur unique partagé avec le dashboard.
import SocialTemplates from '../social-templates.js';

const WHATSAPP_NUMERO = String(process.env.WHATSAPP_NUMBER || '212648620364');
const WHATSAPP_AFFICHE = '+212 ' + WHATSAPP_NUMERO.replace(/^212/, '').replace(/(\d{3})(\d{3})(\d{3})/, '$1 $2 $3');
const WHATSAPP_LIEN = 'https://wa.me/' + WHATSAPP_NUMERO;
const SITE_PUBLIC = LienOeuvre.BASE_URL + '/index.html';
// Site public de référence (SESSION 2026-09-18 — URL visible dans la légende IG) :
// lu depuis .env (WEBSITE_URL), fallback dur GitHub Pages. Sans protocole pour
// être copiable directement dans une légende Instagram (aucun lien cliquable).
const SITE_URL_BRUT = String(process.env.WEBSITE_URL
  || 'https://energivor63-hub.github.io/Tableaux-Muraux-Site').trim().replace(/\/+$/, '');
const URL_VISIBLE = SITE_URL_BRUT.replace(/^https?:\/\//i, '');

// ── Règles rédactionnelles (correctifs du 18/09/2026) ────────────────────
/**
 * Instagram ne rend AUCUN lien cliquable dans une légende : le seul chemin
 * vers le catalogue est la ligne « lien en bio », insérée AVANT les hashtags.
 * SESSION 2026-09-18 (URL visible) : Instagram n'offrant aucun lien cliquable
 * en légende, la ligne CTA fusionne le CTA ET l'URL du site EN CLAIR (copiable)
 * — UNE seule ligne, utilisée à la fois pour l'ÉDITEUR (legendeEditeurInstagram)
 * et pour l'ENVOI (assemblerLegendeInstagram / genererVariantes).
 */
const CTA_LIEN_BIO = '👉 Catalogue complet & commandes : lien en bio 🔗 · 🌐 ' + URL_VISIBLE;
/** Plafond dur du nombre de hashtags dans une légende Instagram. */
const MAX_HASHTAGS = 11;
const MOTIF_HASHTAG = /#[\p{L}\p{N}_]+/gu;
const MOTIF_LIGNE_HASHTAGS = /^\s*(?:#[\p{L}\p{N}_]+\s*)+$/u;
/** Ligne « Mots-clés : … » : SEO, jamais réécrite par la règle (a). */
const MOTIF_LIGNE_MOTS_CLES = /^\s*mots[-\s]?cl[ée]s\s*:/i;

/**
 * Prix affiché d'une fiche : champ `prix` de contenu.js TEL QUEL.
 * Miroir de site-web/prix.js (script classique, non importable en ESM) :
 * absent, vide ou contenant « xxxx » → « Prix sur demande ».
 */
function prixFiche(fiche) {
  const brut = fiche && typeof fiche.prix === 'string' ? fiche.prix.trim() : '';
  return (!brut || /xxxx/i.test(brut)) ? 'Prix sur demande' : brut;
}

/**
 * Adjectifs qualifiants surveillés (règle (a)) : chaque famille ne peut
 * apparaître qu'UNE fois par variante. Les replis suivent l'accord
 * (majestueux → imposant, majestueuse → imposante…).
 */
const FAMILLES_ADJECTIFS = [
  { famille: 'premium', formes: ['premium'], replis: ['haut de gamme'] },
  { famille: 'dore', formes: ['doré', 'dorée', 'dorés', 'dorées'], replis: ['au fini lumineux'] },
  { famille: 'sacre', formes: ['sacré', 'sacrée', 'sacrés', 'sacrées'], replis: ['spirituel', 'spirituelle', 'spirituels', 'spirituelles'] },
  { famille: 'majestueux', formes: ['majestueux', 'majestueuse', 'majestueuses'], replis: ['imposant', 'imposante', 'imposantes'] },
  { famille: 'luxueux', formes: ['luxueux', 'luxueuse', 'luxueuses'], replis: ['raffiné', 'raffinée', 'raffinées'] },
  { famille: 'exceptionnel', formes: ['exceptionnel', 'exceptionnelle', 'exceptionnels', 'exceptionnelles'], replis: ['remarquable', 'remarquable', 'remarquables', 'remarquables'] },
  { famille: 'raffine', formes: ['raffiné', 'raffinée', 'raffinés', 'raffinées'], replis: ['soigné', 'soignée', 'soignés', 'soignées'] }
];

/** Expressions figées : repli demandé par la charte rédactionnelle. */
const EXPRESSIONS_REPLI = [
  { formes: ['bâche premium', 'bache premium'], famille: 'premium', repli: 'toile tendue haut de gamme' },
  { formes: ['toile premium'], famille: 'premium', repli: 'toile tendue haut de gamme' },
  { formes: ['impression premium'], famille: 'premium', repli: 'impression haut de gamme' },
  { formes: ['finition premium'], famille: 'premium', repli: 'finition soignée' }
];

/** Minuscules sans accents (clés de comparaison). */
function sansAccents(texte) {
  return String(texte || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

const REPLI_PAR_FORME = new Map();
const FAMILLE_PAR_FORME = new Map();
FAMILLES_ADJECTIFS.forEach(({ famille, formes, replis }) => {
  formes.forEach((forme, i) => {
    REPLI_PAR_FORME.set(sansAccents(forme), replis[Math.min(i, replis.length - 1)]);
    FAMILLE_PAR_FORME.set(sansAccents(forme), famille);
  });
});
const EXPRESSION_PAR_FORME = new Map();
EXPRESSIONS_REPLI.forEach((expression) => {
  expression.formes.forEach((forme) => EXPRESSION_PAR_FORME.set(sansAccents(forme), expression));
});

const echapperRegex = (texte) => String(texte).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/**
 * Alternation triée du plus long au plus court. Les formes gardent leurs
 * accents (c'est le texte réel qui est scanné) ; les tables de repli sont
 * indexées sur les formes SANS accents (sansAccents(mot)).
 */
const FORMES_SURVEILLEES = [
  ...EXPRESSIONS_REPLI.flatMap((expression) => expression.formes),
  ...FAMILLES_ADJECTIFS.flatMap((famille) => famille.formes)
].sort((a, b) => b.length - a.length);
/**
 * Règle (a) — remplacements UNIQUEMENT en mots complets (19/09/2026).
 * Bornes de mot tolérantes aux accents : la forme doit être précédée ET
 * suivie d'un non-mot (lettre accentuée, chiffre et `_` inclus) — JAMAIS de
 * remplacement d'un radical DANS un mot (« dorée » → « au fini lumineux »
 * ne touche ni « adorée » ni « ordonnée » ni « coordonnée »).
 */
const MOTIF_ADJECTIFS = new RegExp(
  '(?<![\\p{L}\\p{N}_])(?:' + FORMES_SURVEILLEES.map(echapperRegex).join('|') + ')(?![\\p{L}\\p{N}_])',
  'giu'
);

// Mots-clés SEO par catégorie (alignés sur dashboard-app.js CONFIG.seoKeywords)
const SEO_PAR_CATEGORIE = {
  calligraphie: 'calligraphie dorée',
  paysages: 'paysage marocain',
  geometrique: 'art géométrique marocain',
  abstrait: 'art abstrait moderne',
  moderne: 'art mural moderne',
  floral: 'art floral',
  autres: 'art mural marocain'
};
const LABELS_ENVIRONNEMENT = {
  salon: 'salon contemporain', chambre: 'chambre', bureau: 'bureau',
  entree: 'entrée', riad: 'riad', cabinet: 'cabinet',
  'ecole-primaire': 'école primaire', autres: 'salon contemporain'
};

/** Tous les hashtags d'un texte, dans l'ordre d'apparition. */
export function extraireHashtags(texte) {
  return String(texte || '').match(MOTIF_HASHTAG) || [];
}

/** Hashtags dédoublonnés (Set conservant l'ordre) avec plafond dur. */
export function dedupliquerHashtags(liste, plafond = MAX_HASHTAGS) {
  const vus = new Set();
  const ordre = [];
  (Array.isArray(liste) ? liste : []).forEach((brut) => {
    const tag = String(brut || '').trim();
    if (!tag.startsWith('#') || tag.length < 2) return;
    const cle = tag.toLowerCase();
    if (vus.has(cle)) return;
    vus.add(cle);
    if (ordre.length < plafond) ordre.push(tag);
  });
  return ordre;
}

/**
 * Règle (a) — un adjectif qualifiant AU PLUS UNE fois par variante.
 * La 1ʳᵉ occurrence est conservée telle quelle ; les suivantes sont remplacées
 * par un synonyme de repli. Zones protégées (jamais réécrites) :
 *   • le nom de l'œuvre entre « … » (nom propre : « Lumière Sacrée en Or ») —
 *     ses adjectifs comptent néanmoins dans le quota de la famille ;
 *   • les lignes « Mots-clés : … » (SEO).
 */
export function limiterAdjectifsQualifiants(texte, options = {}) {
  const protegerSeoCles = options.protegerSeoCles !== false;
  const source = String(texte || '');
  const vus = new Set();
  const transformer = (segment, remplacer) => segment.replace(MOTIF_ADJECTIFS, (mot) => {
    const cle = sansAccents(mot);
    const expression = EXPRESSION_PAR_FORME.get(cle);
    const famille = expression ? expression.famille : FAMILLE_PAR_FORME.get(cle);
    if (!famille) return mot;
    if (!vus.has(famille)) { vus.add(famille); return mot; }
    if (!remplacer) return mot;
    if (expression) {
      // Évite « sur toile tendue haut de gamme (toile tendue) » : si le texte
      // mentionne déjà la toile tendue, on emploie « support haut de gamme ».
      if (expression.repli === 'toile tendue haut de gamme' && /toile tendue/i.test(source)) {
        return 'support haut de gamme';
      }
      return expression.repli;
    }
    return REPLI_PAR_FORME.get(cle) || mot;
  });
  return source.split(/\r?\n/).map((ligne) => {
    if (protegerSeoCles && MOTIF_LIGNE_MOTS_CLES.test(ligne)) return ligne;
    return ligne.split(/(«[^»]*»)/).map((segment, i) => transformer(segment, i % 2 === 0)).join('');
  }).join('\n');
}

/** Jetons normalisés (minuscules sans accents) d'un texte. */
function jetons(texte) {
  return sansAccents(texte).match(/[\p{L}\p{N}]+/gu) || [];
}

/** Plus longue suite de mots commune (≥ minimum), null si trop courte. */
function plusLongueLocutionCommune(a, b, minimum = 2) {
  const A = jetons(a);
  const B = jetons(b);
  let meilleure = [];
  for (let i = 0; i < A.length; i++) {
    for (let j = 0; j < B.length; j++) {
      let k = 0;
      while (i + k < A.length && j + k < B.length && A[i + k] === B[j + k]) k++;
      if (k > meilleure.length) meilleure = A.slice(i, i + k);
    }
  }
  if (meilleure.length < minimum) return null;
  // Évite les faux positifs du type « de la », « en or ».
  if (!meilleure.some((mot) => mot.length >= 4)) return null;
  return meilleure;
}

/** Locution principale du titre : portion SEO, avant le premier séparateur. */
function locutionDuTitre(titre) {
  return String(titre || '').split(/\s*(?:—|–|\||·|:|\s-\s)\s*/)[0].trim();
}

/**
 * Règle (b) — la locution principale du titre n'est pas répétée mot pour mot
 * dans la première phrase de la description : elle devient « cette création »
 * (y compris le « Tableau mural <locution> » d'ouverture).
 */
export function eviterRediteTitre(corps, titre) {
  const texte = String(corps || '');
  if (!texte) return texte;
  const coupe = texte.indexOf('. ');
  const fin = coupe > 10 ? coupe + 1 : Math.min(texte.length, 240);
  const premiere = texte.slice(0, fin);
  const locution = plusLongueLocutionCommune(locutionDuTitre(titre), premiere);
  if (!locution) return texte;
  const positions = [];
  const re = /[\p{L}\p{N}]+/gu;
  let m;
  while ((m = re.exec(premiere)) !== null) {
    positions.push({ mot: sansAccents(m[0]), start: m.index, end: m.index + m[0].length });
  }
  for (let i = 0; i + locution.length <= positions.length; i++) {
    const fenetre = positions.slice(i, i + locution.length).map((p) => p.mot);
    if (fenetre.join(' ') !== locution.join(' ')) continue;
    // « Tableau mural <locution> » : la formule entière devient « cette création ».
    let debut = i;
    const prefixe = positions.slice(Math.max(0, i - 2), i).map((p) => p.mot).join(' ');
    if (i >= 2 && prefixe === 'tableau mural') debut = i - 2;
    const remplacement = positions[debut].start === 0 ? 'Cette création' : 'cette création';
    return (premiere.slice(0, positions[debut].start) + remplacement
      + premiere.slice(positions[i + locution.length - 1].end) + texte.slice(fin));
  }
  return texte;
}

/**
 * Règle (b) — GARANTIE FINALE (19/09/2026) : la description ne commence
 * JAMAIS par la locution du titre (ni une forme corrompue). Si la tête de
 * la description correspond encore à la locution après eviterRediteTitre
 * (cas limites : locution courte, ponctuation intercalée), cette tête est
 * remplacée par « Cette création » + la suite. Seules les deux chaînes
 * littérales « Cette création » / « cette création » sont produites :
 * « Cette création » ne peut jamais devenir « Ce création ».
 */
export function garantirTeteDescription(corps, titre) {
  const texte = String(corps || '');
  if (!texte) return texte;
  const mots = jetons(locutionDuTitre(titre));
  if (!mots.length) return texte;
  // Garde anti-faux-positifs : pas de locution distinctive (« de la »,
  // « en or »), mot unique trop court (jamais de décapitation large).
  if (!mots.some((w) => w.length >= 4)) return texte;
  if (mots.length === 1 && mots[0].length < 5) return texte;
  const re = /[\p{L}\p{N}]+/gu;
  const positions = [];
  let m;
  while ((m = re.exec(texte)) !== null && positions.length < mots.length) {
    positions.push({ mot: sansAccents(m[0]), start: m.index, end: m.index + m[0].length });
  }
  if (positions.length < mots.length) return texte;
  if (positions.map((p) => p.mot).join(' ') !== mots.join(' ')) return texte;
  if (positions[0].start !== 0) return texte; // pas en tête → rien à garantir
  return 'Cette création' + texte.slice(positions[positions.length - 1].end);
}

/**
 * Normalise un texte de réseau : règle (b) d'abord sur Pinterest (la locution
 * du titre SEO disparaît de la tête de description AVANT le comptage des
 * adjectifs, sinon « calligraphie dorée » → « calligraphie au fini lumineux »
 * empêcherait la détection), puis règle (a) sur tout le texte.
 */
export function normaliserTexteReseau(texte, options = {}) {
  const reseau = String(options.reseau || '').toLowerCase();
  const titre = String(options.titre || '');
  let resultat = String(texte || '');
  if (reseau === 'pinterest' && titre.trim()) {
    const coupe = resultat.indexOf('\n');
    if (coupe !== -1) {
      const entete = resultat.slice(0, coupe);
      const corps = resultat.slice(coupe + 1);
      const memeTitre = sansAccents(entete).replace(/\s+/g, ' ').trim()
        === sansAccents(titre).replace(/\s+/g, ' ').trim();
      if (memeTitre) resultat = `${entete}\n${garantirTeteDescription(eviterRediteTitre(corps, titre), titre)}`;
    }
  }
  return limiterAdjectifsQualifiants(resultat);
}

/**
 * Assemble la légende Instagram RÉELLEMENT envoyée : corps → CTA « lien en
 * bio » → UN SEUL bloc de hashtags dédoublonnés (Set ordonné, plafond 11).
 * Corrige le doublon historique « caption + hashtags » du composeur (un hashtag
 * collé dans la légende n'apparaît plus deux fois).
 */
export function assemblerLegendeInstagram(caption, hashtags, options = {}) {
  const bio = SocialTemplates.estBioInstagramActive(options);
  const tags = dedupliquerHashtags(
    [...extraireHashtags(caption), ...extraireHashtags(hashtags)],
    SocialTemplates.MAX_HASHTAGS_INSTAGRAM
  );
  // Légende Instagram SANS http et sans domaine nu. Le flag bio est le SEUL
  // interrupteur de la ligne « lien en bio » ; sinon le CTA DM reste seul.
  const lignes = String(caption || '').split(/\r?\n/)
    .filter((ligne) => !MOTIF_LIGNE_HASHTAGS.test(ligne))
    .map((ligne) => ligne.replace(MOTIF_HASHTAG, ' ')
      .replace(/https?:\/\/\S+/gi, '')
      .replace(/\b(?:www\.)?energivor63-hub\.github\.io\/\S*/gi, '')
      .replace(/[ \t]{2,}/g, ' ').replace(/[ \t]+([.,])/g, '$1').trimEnd());
  if (!bio) {
    for (let i = lignes.length - 1; i >= 0; i--) {
      if (/lien en bio/i.test(lignes[i])) lignes.splice(i, 1);
    }
  }
  let corps = lignes.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  // La légende issue du modèle DM est déjà rédigée et son nom est protégé :
  // ne pas réécrire un adjectif de couleur entre l'aperçu et l'envoi.
  if (!/📩 Pour commander : DM avec le nom/.test(corps)) corps = limiterAdjectifsQualifiants(corps);
  if (bio && !/lien en bio/i.test(corps)) {
    corps += (corps ? '\n\n' : '') + '🔗 lien en bio.';
  }
  return [corps, tags.join(' ')].filter((bloc) => bloc && bloc.trim()).join('\n\n');
}

function premierePhrase(texte, maxChars = 160) {
  const t = String(texte || '').replace(/\s+/g, ' ').trim();
  if (!t) return '';
  const point = t.indexOf('. ');
  const phrase = point > 20 ? t.slice(0, point + 1) : t;
  return phrase.length > maxChars ? phrase.slice(0, maxChars - 1).replace(/[ ,;]\S*$/, '') + '…' : phrase;
}

function sansPointFinal(texte) {
  return String(texte || '').trim().replace(/\.+$/, '');
}

/** 5 hashtags distincts par fiche — #ArtMuralMarocain + catégorie + couleur/style + environnement. */
function hashtagsInstagram(fiche) {
  const slug = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '').slice(0, 22);
  const base = ['#ArtMuralMarocain', '#' + (slug(fiche.categorie) || 'DecoMarrakech'), '#Marrakech'];
  const couleur = Array.isArray(fiche.couleurs) && fiche.couleurs[0] ? '#' + slug(fiche.couleurs[0]) : '';
  const extra = couleur && !base.includes(couleur) ? couleur : '#' + (slug(fiche.style) || 'FaitMain');
  const fin = '#' + (slug(fiche.environnement) === 'salon' ? 'SalonDeco' : slug(fiche.environnement) || 'DecoMaison');
  return [...new Set([base[0], base[1], extra, fin, base[2]])].slice(0, 5);
}

/**
 * genererVariantes(fiche) → { instagram, facebook, pinterest }
 * Retourne 3 textes GARANTIS distincts (angles et gabarits différents).
 */
/**
 * Prépare les options du générateur partagé : liens canoniques par œuvre
 * (lien-oeuvre.js reste l'unique formule, jamais modifié ici), numéro WhatsApp
 * et flag bio lu dans l'environnement sauf override explicite de test.
 */
export function genererTemplatesReseaux(fiche, options = {}) {
  const env = options.env || process.env;
  const slug = fiche && typeof fiche.slug === 'string' ? fiche.slug.trim() : '';
  const lienFb = slug ? LienOeuvre.construireLien(slug, 'facebook') : SITE_PUBLIC;
  const lienPin = slug ? LienOeuvre.construireLien(slug, 'pinterest') : SITE_PUBLIC;
  let bioInstagram;
  if (Object.prototype.hasOwnProperty.call(options, 'bioInstagram')) bioInstagram = options.bioInstagram === true;
  else if (Object.prototype.hasOwnProperty.call(options, 'bioConfiguree')) bioInstagram = options.bioConfiguree === true;
  else bioInstagram = SocialTemplates.estBioInstagramActive({ env });
  const opts = {
    ...options,
    lienSite: options.lienSite || lienFb,
    lienPinterest: options.lienPinterest || lienPin,
    whatsappNumero: options.whatsappNumero || env.WHATSAPP_NUMBER || '212648620364',
    bioInstagram
  };
  return SocialTemplates.genererTemplates(fiche, opts);
}

/**
 * Variantes texte des trois réseaux (contrat historique conservé), dérivées
 * du générateur unique. `options.mode` ∈ {site-first (défaut), whatsapp-first}
 * ne pilote QUE Facebook. `options.bioInstagram` pilote la ligne bio IG.
 */
export function genererVariantes(fiche, options = {}) {
  const templates = genererTemplatesReseaux(fiche, options);
  return {
    instagram: templates.instagram.legende,
    facebook: templates.facebook.texte,
    pinterest: templates.pinterest.texte,
    modeFacebook: templates.facebook.mode,
    titrePinterest: templates.pinterest.titre,
    destinationPinterest: templates.pinterest.destination,
    formatInstagram: templates.instagram.format,
    bioInstagram: templates.instagram.bio
  };
}

/** Générateur Facebook (un seul, paramétré par mode) — texte prêt à publier. */
export function genererFacebook(fiche, options = {}) {
  return genererTemplatesReseaux(fiche, options).facebook.texte;
}

/** Générateur Instagram — légende complète, tags inclus, sans http. */
export function genererInstagram(fiche, options = {}) {
  return genererTemplatesReseaux(fiche, options).instagram.legende;
}

/** Générateur Pinterest — { titre, description, destination, texte }. */
export function genererPinterest(fiche, options = {}) {
  return genererTemplatesReseaux(fiche, options).pinterest;
}

/**
 * SESSION 2026-09-18 (alt text) — légende pour le CHAMP ÉDITEUR Instagram.
 * CTA « lien en bio » garanti DANS la légende de l'éditeur (aperçu = texte
 * envoyé, plus d'écart composeur/mutation) : renvoie { texte, hashtags }.
 */
export function legendeEditeurInstagram(fiche, options = {}) {
  const templates = genererTemplatesReseaux(fiche, options);
  const ig = templates.instagram;
  return { texte: ig.texte, hashtags: ig.hashtags, format: ig.format, bio: ig.bio };
}

/** Titre Pinterest (≤ 100 caractères) : catégorie/style réels + nom. */
export function titrePinterest(fiche, options = {}) {
  return SocialTemplates.construirePinterest(fiche, options).titre;
}

/** Hash court du contenu (garde-fou anti-doublon local). */
export function hashContenu(texte) {
  return crypto.createHash('sha256').update(String(texte || ''), 'utf8').digest('hex').slice(0, 16);
}

// ── GABARITS CONFORMES + BOUTON « ✂️ » (20/09/2026, source de vérité unique) ──
// Les compteurs du dashboard sont des maxes par CHAMP (légende IG 200, texte
// FB 400, titre PIN 100, total PIN titre+description 500, alt 500, hashtags
// dédup ≤ 11 — la plateforme IG autorise 30, notre plafond dur reste 11).
// Ces fonctions pures servent à la FOIS la génération (gabarits conformes
// d'emblée), la route POST /api/social/appliquer-limites (boutons ✂️) et les
// suites de test. Zones protégées, JAMAIS amputées : nom d'œuvre entre
// « … », ligne CTA « lien en bio » (IG, conservée en fin), lignes CTA
// WhatsApp + lien site (FB, conservées en fin) ; ligne « Mots-clés : »
// (Pinterest) sacrifiée en premier (fin de description).
export const MAX_LEGENDE_INSTAGRAM = 200;
export const MAX_TEXTE_FACEBOOK = SocialTemplates.MAX_TEXTE_FACEBOOK;
export const MAX_TITRE_PINTEREST = 100;
export const MAX_TOTAL_PINTEREST = 500;
export const MAX_ALT = 500;
export const MAX_HASHTAGS_INSTAGRAM_TEMPLATES = SocialTemplates.MAX_HASHTAGS_INSTAGRAM;

/**
 * Coupe propre au mot entier : au dernier espace avant `max` (place réservée
 * au « … » final), JAMAIS dans un nom d'œuvre entre « … » (recul avant le
 * « ouvrant si la coupe tomberait dedans), jamais mi-mot.
 */
export function coupePropre(texte, max) {
  const t = String(texte || '');
  if (t.length <= max) return t;
  if (max <= 1) return '…'.slice(0, Math.max(0, max));
  let coupe = t.slice(0, max - 1).replace(/\s+$/, '');
  let espace = coupe.lastIndexOf(' ');
  while (espace > 0
    && (coupe.slice(0, espace).split('«').length - 1) > (coupe.slice(0, espace).split('»').length - 1)) {
    espace = coupe.lastIndexOf(' ', espace - 1);
  }
  if (espace > 0) coupe = coupe.slice(0, espace);
  return coupe + '…';
}

/** Ligne CTA Instagram (« lien en bio ») : conservée intégralement, en fin. */
const estLigneCtaInstagram = (ligne) => /lien en bio|\bDM\b|envoyez-moi un message/i.test(ligne || '');

/** Lignes CTA Facebook : WhatsApp + lien site, conservées intégralement, en fin. */
const estLigneCtaFacebook = (ligne) =>
  /contactez-nous|wa\.me/i.test(ligne || '') || /collection complète|github\.io/i.test(ligne || '');

/**
 * Légende Instagram ≤ 200 : le corps est plafonné, la ligne CTA « lien en
 * bio » est conservée intégralement EN FIN (recollée après coupe).
 */
export function plafonnerLegendeInstagram(legende, max = MAX_LEGENDE_INSTAGRAM) {
  const source = String(legende || '');
  if (source.length <= max) return { texte: source, corrige: false };
  const lignes = source.split(/\r?\n/);
  const idxCta = lignes.findIndex(estLigneCtaInstagram);
  const cta = idxCta === -1 ? [] : lignes.splice(idxCta, 1);
  let corps = lignes.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  const reserve = cta.length ? cta.join('\n').length + 2 : 0; // + \n\n avant CTA
  const budget = max - reserve;
  if (corps.length > budget) corps = coupePropre(corps, Math.max(0, budget));
  const texte = [corps, ...cta].filter(Boolean).join('\n\n');
  return { texte, corrige: true };
}

/**
 * Texte Facebook ≤ 400 : le corps est plafonné, les lignes CTA WhatsApp +
 * lien site sont conservées intégralement EN FIN (recollées après coupe).
 */
export function plafonnerTexteFacebook(texte, max = MAX_TEXTE_FACEBOOK) {
  const source = String(texte || '');
  if (source.length <= max) return { texte: source, corrige: false };
  const lignes = source.split(/\r?\n/);
  const ctas = lignes.filter(estLigneCtaFacebook);
  let corps = lignes.filter((l) => !estLigneCtaFacebook(l)).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  const reserve = ctas.length ? ctas.join('\n').length + 2 : 0; // + \n\n avant CTA
  const budget = max - reserve;
  if (corps.length > budget) corps = coupePropre(corps, Math.max(0, budget));
  const final = [corps, ...ctas].filter(Boolean).join('\n\n');
  return { texte: final, corrige: true };
}

/** Titre Pinterest ≤ 100 (coupe mot-entier, nom d'œuvre protégé). */
export function plafonnerTitrePinterest(titre, max = MAX_TITRE_PINTEREST) {
  const t = String(titre || '').trim();
  if (t.length <= max) return { texte: t, corrige: false };
  return { texte: coupePropre(t, max), corrige: true };
}

/** Texte alternatif ≤ 500 (coupe mot-entier). */
export function plafonnerAlt(alt, max = MAX_ALT) {
  const t = String(alt || '');
  if (t.length <= max) return { texte: t, corrige: false };
  return { texte: coupePropre(t, max), corrige: true };
}

/** Hashtags dédoublonnés, plafond dur 11 (plateforme IG : 30 — notre gabarit reste 11). */
export function plafonnerHashtags(hashtags, plafond = MAX_HASHTAGS) {
  const texte = dedupliquerHashtags(extraireHashtags(hashtags), plafond).join(' ');
  const norme = String(hashtags || '').split(/\s+/).filter(Boolean).join(' ');
  return { texte, corrige: texte !== norme };
}
