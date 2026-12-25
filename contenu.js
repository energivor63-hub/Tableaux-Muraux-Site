// ═══════════════════════════════════════════════════════════════
//  📝 FICHIER DE CONTENU - Tableaux Muraux
// ═══════════════════════════════════════════════════════════════
//  ✏️  MODIFIEZ CE FICHIER pour mettre à jour votre site web
//  📚 Consultez GUIDE_MODIFICATION.md pour les instructions
//  🔄 Après modification, commit + push sur GitHub (déploiement automatique)
// ═══════════════════════════════════════════════════════════════

const CONTENU_SITE = {

  // ─────────────────────────────────────────────────────────────
  // 🎯 IDENTITÉ DE LA MARQUE
  // ─────────────────────────────────────────────────────────────
  marque: {
    nom: "Tableaux",
    extension: "Muraux",
    slogan: "L'art mural nouvelle génération, fabriqué à Marrakech",
    description: "Art mural artisanal, co-créé par IA et fabriqué à la main à Marrakech. Des œuvres uniques pour sublimer votre intérieur."
  },

  // ─────────────────────────────────────────────────────────────
  // 🖼️ IMAGES DES SECTIONS (modifiables ici)
  // ─────────────────────────────────────────────────────────────
  // ✏️ Modifiez les chemins ci-dessous pour changer les images
  // 📁 Placez vos images dans le dossier "images/"
  // ─────────────────────────────────────────────────────────────
  images: {
    hero: "images/hero-marrakech.jpg",
    materiaux: "images/Imprimante_ local1.jpg",
    finitions: "images/detail_texture.jpg",
    commander: "images/Atelier_ menuiserie1.jpg"
  },

  // ─────────────────────────────────────────────────────────────
  // 💬 WHATSAPP (numéro MASQUÉ sur le site)
  // ─────────────────────────────────────────────────────────────
  // Le numéro n'est NULLE PART affiché en texte sur le site.
  // Tous les messages envoyés portent le marqueur "🌐 SITE WEB"
  // pour que vous reconnaissiez immédiatement les clients venus du site.
  whatsapp: {
    numero: "212648620364",                    // Format international sans le +
    indicateurSite: "🌐 [SITE WEB]",           // Préfixe ajouté automatiquement
    messageDefaut: "Bonjour Tableaux Muraux ! Je suis intéressé(e) par vos tableaux muraux.",
  },

  // ─────────────────────────────────────────────────────────────
  // 🏠 SECTION HÉRO (en-tête de la page)
  // ─────────────────────────────────────────────────────────────
  hero: {
    image: "images/hero-marrakech.jpg",
    badges: ["🤖 Co-création IA", "🇲🇦 Made in Marrakech", "✨ Premium"],
    titreAvant: "L'art mural",
    titreItalique: "réinventé",
    titreApres: "à Marrakech",
    sousTitre: "Des tableaux uniques, co-créés par l'intelligence artificielle et fabriqués à la main par nos artisans. Impression premium sur bâche haute définition et toile canvas, encadrement artisanal en bois.",
    boutonPrincipal: "Découvrir la collection →",
    boutonSecondaire: "Notre processus"
  },

  // ─────────────────────────────────────────────────────────────
  // ⚙️ PROCESSUS CRÉATIF (étapes affichées)
  // Pour ajouter une étape, copiez un objet { ... } ci-dessous
  // Pour supprimer une étape, supprimez l'objet { ... } entier
  // ─────────────────────────────────────────────────────────────
  processus: [
    {
      numero: 1,
      icone: "🤖",
      titre: "Co-Conception IA",
      description: "Nos artistes guident des modèles d'IA avancés pour créer des compositions originales, inspirées par la richesse visuelle du Maroc et les tendances contemporaines.",
      lien: "#contact"
    },
    {
      numero: 2,
      icone: "🖨️",
      titre: "Impression Premium",
      description: "Chaque œuvre est imprimée sur bâche brillante haute définition (qualité muséale) ou sur toile canvas artistique, pour des couleurs éclatantes et durables.",
      lien: "#materials"
    },
    {
      numero: 3,
      icone: "🪵",
      titre: "Fabrication Artisanale",
      description: "Nos artisans de Marrakech réalisent à la main les cadres en bois massif, avec des finitions soignées et un montage expert pour une qualité exceptionnelle.",
      lien: "#contact"
    }
    // ❌ Étape "Traitement protecteur" supprimée (ne pas réajouter)
  ],

  // ─────────────────────────────────────────────────────────────
  // 🛠️ NOTRE MÉTIER 3D (11 étapes : création PC → accrochage mur)
  // Source de vérité de la section #process (index.html).
  // Textes modifiables sans toucher au code. Images locales
  // site-web/images/metier/metier-01..11.jpg (≤ 500 Ko).
  // ─────────────────────────────────────────────────────────────
  metier: [
    { n: 1, titre: "Création sur PC", desc: "Nos artistes conçoivent la composition sur ordinateur, guidés par la richesse visuelle du Maroc et les tendances contemporaines.", image: "images/metier/metier-01.jpg", alt: "Création de l'œuvre sur PC" },
    { n: 2, titre: "Châssis en bois", desc: "Découpe et assemblage du châssis en bois massif par nos menuisiers de Marrakech.", image: "images/metier/metier-02.jpg", alt: "Fabrication du châssis en bois" },
    { n: 3, titre: "Cadre posé", desc: "Le cadre est posé et ajusté avec précision avant d'accueillir la toile imprimée.", image: "images/metier/metier-03.jpg", alt: "Cadre en bois posé" },
    { n: 4, titre: "Tension de la toile", desc: "La toile haute définition est tendue uniformément pour une surface parfaitement plane.", image: "images/metier/metier-04.jpg", alt: "Tension de la toile sur cadre" },
    { n: 5, titre: "Agrafage au dos", desc: "Agrafage soigné au dos du cadre : finition nette, toile fermement maintenue.", image: "images/metier/metier-05.jpg", alt: "Agrafage de la toile au dos" },
    { n: 6, titre: "Toile tendue", desc: "La toile tendue révèle des couleurs éclatantes et une netteté de qualité muséale.", image: "images/metier/metier-06.jpg", alt: "Toile tendue terminée" },
    { n: 7, titre: "Cadre américain", desc: "Option cadre américain : la toile flotte dans un cadre en bois pour un rendu galerie.", image: "images/metier/metier-07.jpg", alt: "Cadre américain flottant" },
    { n: 8, titre: "Montage final", desc: "Montage expert et vérification des assemblages pour une solidité durable.", image: "images/metier/metier-08.jpg", alt: "Montage final du tableau" },
    { n: 9, titre: "Contrôle qualité", desc: "Chaque œuvre est inspectée : couleurs, tension, finitions — zéro défaut avant livraison.", image: "images/metier/metier-09.jpg", alt: "Contrôle qualité de l'œuvre" },
    { n: 10, titre: "Accrochage au mur", desc: "Accrochage soigné chez vous : mise en valeur immédiate de votre intérieur.", image: "images/metier/metier-10.jpg", alt: "Accrochage du tableau au mur" },
    { n: 11, titre: "Rendu final en ambiance", desc: "Le tableau sublimé dans votre salon, riad ou bureau — l'émotion d'une œuvre unique.", image: "images/metier/metier-11.jpg", alt: "Rendu final du tableau en ambiance" }
  ],

  // ─────────────────────────────────────────────────────────────
  // 🧱 MATÉRIAUX PREMIUM
  // ─────────────────────────────────────────────────────────────
  materiaux: [
    {
      icone: "✨",
      titre: "bâche premium",
      description: "Impression sur bâche brillante de qualité muséale, offrant des couleurs vibrantes et une netteté exceptionnelle. Idéale pour les pièces modernes et contemporaines.",
      features: [
        "Couleurs éclatantes et durables",
        "Résistance",
        "Finition brillante premium",
        "Qualité muséale",
        "Tendue sur cadre ou Cadre américain"
      ]
    },
    {
      icone: "🎨",
      titre: "Toile Canvas",
      description: "Toile canvas artistique de haute qualité, offrant une texture traditionnelle et un rendu authentique. Parfaite pour les intérieurs classiques et bohèmes.",
      features: [
        "Texture naturelle du tissu",
        "Rendu artistique authentique",
        "Résistance au temps",
        "Aspect galerie d'art",
        "Tendue sur cadre ou Cadre américain"
      ]
    },
    {
      icone: "🪵",
      titre: "Cadres en Bois",
      description: "Cadres réalisés à la main par nos artisans de Marrakech, en bois massif de qualité. Disponibles en multiples formes et finitions pour s'adapter à tous les intérieurs.",
      features: [
        "Bois massif sélectionné",
        "Fabrication artisanale",
        "Multiples formes disponibles",
        "Finitions soignées",
        "Sur mesure possible"
      ]
    }
  ],

  // ─────────────────────────────────────────────────────────────
  // 🖼️ OPTIONS DE MONTAGE & FINITION
  // ─────────────────────────────────────────────────────────────
  montage: {
    titre: "Options de Montage & Finition",
    sousTitre: "Chaque œuvre est réalisée selon vos préférences avec des dimensions sur mesure",
    options: [
      {
        icone: "📐",
        titre: "Toile ou Bâche Tendue sur Cadre",
        description: "La toile canvas ou Bâche est tendue et agrafée sur un châssis en bois massif, prête à être accrochée. Aspect traditionnel et élégant, style galerie d'art.",
        avantages: [
          "Prêt à accrocher",
          "Aspect traditionnel galerie",
          "Légèreté et rigidité",
          "Idéal pour haute définition et canvas"
        ]
      },
      {
        icone: "🖼️",
        titre: "Cadre Américain (Flottant)",
        description: "Encadrement moderne avec espace entre l'œuvre et le cadre, créant un effet de lévitation. Finition haut de gamme qui met en valeur votre tableau.",
        avantages: [
          "Design contemporain",
          "Effet flottant élégant",
          "Protection de l'œuvre",
          "Idéal pour haute définition et canvas"
        ]
      }
    ],
    dimensions: {
      titre: "Dimensions sur Mesure",
      description: "Toutes nos œuvres sont disponibles dans les dimensions de votre choix. Nos artisans s'adaptent à vos besoins pour un rendu parfait dans votre espace.",
      exemples: [
        "Petit format : 30×40 cm, 40×50 cm",
        "Format standard : 50×70 cm, 60×80 cm",
        "Grand format : 80×120 cm, 100×150 cm",
        "Format panoramique : sur demande",
        "Dimensions personnalisées : nous consulter"
      ]
    }
  },

  // ─────────────────────────────────────────────────────────────
  // 🏷️ OPTIONS CONFIGURABLES (filtres & catégories)
  // ─────────────────────────────────────────────────────────────
  // ✏️ Modifiez ces listes pour les adapter aux demandes de vos clients.
  // 💡 Chaque option possède un "id" (utilisé dans les produits) et un "label" (affiché).
  // 🔄 Après modification, redéployez le site via commit + push GitHub.
  // ─────────────────────────────────────────────────────────────
  options: {

    // 🎨 CATÉGORIES DE TABLEAUX
    // Utilisez l'id exact (minuscules, sans accents) dans le champ "categorie" des produits
    categories: [
      { id: "tous", label: "Tous" },
      { id: "abstrait", label: "Abstrait" },
      { id: "paysages", label: "Paysages" },
      { id: "calligraphie", label: "Calligraphie" },
      { id: "moderne", label: "Moderne" },
      { id: "geometrique", label: "Géométrique" },
      { id: "floral", label: "Floral" },
      { id: "autres", label: "Autres" }
    ],

    // 🖌️ STYLES ARTISTIQUES
    // Utilisez l'id exact (minuscules, tirets) dans le champ "style" des produits
    styles: [
      { id: "tous", label: "Tous" },
      { id: "contemporain", label: "Contemporain" },
      { id: "traditionnel", label: "Traditionnel" },
      { id: "minimaliste", label: "Minimaliste" },
      { id: "boheme", label: "Bohème" },
      { id: "art-deco", label: "Art Déco" },
      { id: "autres", label: "Autres" }
    ],

    // 🏠 ENVIRONNEMENTS / PIÈCES
    // Utilisez l'id exact (minuscules, tirets) dans le champ "environnement" des produits
    environnements: [
      { id: "tous", label: "Tous" },
      { id: "salon", label: "Salon" },
      { id: "chambre", label: "Chambre" },
      { id: "bureau", label: "Bureau" },
      { id: "entree", label: "Entrée" },
      { id: "riad", label: "Riad" },
      { id: "cabinet", label: "Cabinet" },
      { id: "ecole-primaire", label: "École primaire" },
      { id: "autres", label: "Autres" }
    ]
  },

  // ─────────────────────────────────────────────────────────────
  // 🖼️ PRODUITS / GALERIE
  // ─────────────────────────────────────────────────────────────
  // 📸 Pour remplacer une image :
  //   1. Placez votre photo dans le dossier "images/"
  //   2. Modifiez le champ "image" ci-dessous
  //   Exemple : "image": "images/mon-tableau.jpg"
  //
  // 💰 Prix : utilisez "xxxx" pour masquer, ou mettez le prix réel
  //   Exemple : "prix": "À partir de xxxx MAD" (masqué)
  //   Exemple : "prix": "À partir de 850 MAD" (réel)
  //
  // 🏷️ Catégories disponibles : abstrait, paysages, calligraphie, moderne, geometrique, floral, autres
  // 🎨 Styles disponibles : contemporain, traditionnel, minimaliste, boheme, art-deco, autres
  // 🏠 Environnements : salon, chambre, bureau, entree, riad, cabinet, ecole-primaire, autres
  // ─────────────────────────────────────────────────────────────
  produits: [
    {
      nom: "Danse des Feuilles d'Or",
      description: "Composition abstraite et dynamique où des formes organiques ondulantes se tissent dans une explosion de couleurs vives. La matière épaisse de l'impasto et les éclats de feuille d'or créent un relief texturé et lumineux.",
      categorie: "abstrait",
      type: "abstrait",
      style: "contemporain",
      environnement: "salon",
      image: "images/produit-1.jpg",
      imageFallback: "🎨",
      prix: "À partir de 70 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Toile Tendue",
      orientation: "paysage",
      panneaux: 1,
      triptyque: false,
      metaIncertaine: false,
      couleurs: ["Doré","Vert Émeraude","Bleu Azur","Rouge Vif"],
      ambiance: "Vibrante, luxueuse et énergique"
    },
    {
      nom: "Danse des Couleurs",
      description: "Composition abstraite et vibrante où des formes fluides et des confettis colorés s'entremêlent dans un mouvement dynamique. La texture épaisse de la peinture crée un relief riche et une lumière éclatante.",
      categorie: "abstrait",
      type: "abstrait",
      style: "contemporain",
      environnement: "salon",
      image: "images/produit-2.jpg",
      imageFallback: "🎨",
      prix: "À partir de 70 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Toile Tendue",
      orientation: "paysage",
      panneaux: 1,
      triptyque: false,
      metaIncertaine: false,
      couleurs: ["Rouge", "Vert Émeraude", "Jaune Doré", "Magenta"],
      ambiance: "Énergique, festive et créative",
    },
    {
      nom: "Duo d'Âmes en Éclats Dorés",
      description: "Deux profils féminins en miroir se dissolvent en volutes de peinture expressive, opposant l'obscurité profonde à une lumière dorée éclatante. La matière épaisse et les éclats de couleurs dynamiques créent un contraste visuel puissant et spirituel.",
      categorie: "abstrait",
      type: "portrait",
      style: "contemporain",
      environnement: "salon",
      image: "images/produit-3.jpg",
      imageFallback: "🎨",
      prix: "À partir de 70 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Toile Tendue",
      orientation: "portrait",
      panneaux: 1,
      triptyque: false,
      metaIncertaine: false,
      couleurs: ["Bleu Nuit", "Doré", "Blanc", "Rose Poudré"],
      ambiance: "Dramatique, lumineuse et introspective",
    },
    {
      nom: "Coucher de soleil sur la côte méditerranéenne",
      description: "Une vue imprenable sur un village côtier baigné par la lumière dorée du crépuscule, encadrée par un mur de pierre et un grand pot de bougainvilliers écarlates. La texture épaisse de la peinture à l'huile met en relief les détails du paysage et la chaleur de l'atmosphère.",
      categorie: "paysages",
      type: "paysages",
      style: "traditionnel",
      environnement: "salon",
      image: "images/produit-4.jpg",
      imageFallback: "🎨",
      prix: "À partir de 70 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Châssis Bois",
      orientation: "paysage",
      panneaux: 1,
      triptyque: false,
      metaIncertaine: false,
      couleurs: ["Or", "Bleu Ciel", "Blanc", "Rose Magenta"],
      ambiance: "Méditerranéenne, chaleureuse et paisible",
    },
    {
      nom: "Rosace Céleste du Palais",
      description: "Une structure architecturale en spirale ornée de zelliges bleus et de motifs géométriques dorés se dresse au centre d'une cour pavée. L'arrière-plan révèle des arcades en terre cuite et des palmiers sous un ciel d'un bleu limpide.",
      categorie: "paysages",
      type: "paysages",
      style: "traditionnel",
      environnement: "riad",
      image: "images/produit-5.jpg",
      imageFallback: "🎨",
      prix: "À partir de 70 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Châssis Bois",
      orientation: "portrait",
      panneaux: 1,
      triptyque: false,
      metaIncertaine: false,
      couleurs: ["Bleu Ciel", "Bleu Majorelle", "Beige", "Blanc"],
      ambiance: "Majestueuse, lumineuse et architecturale",
    },
    {
      nom: "Patio Majestueux du Riad",
      description: "Vue d'un patio marocain orné de zelliges multicolores et d'une fontaine centrale sous un ciel bleu. L'architecture traditionnelle est mise en valeur par la lumière chaude des lanternes et les palmiers environnants.",
      categorie: "paysages",
      type: "paysages",
      style: "traditionnel",
      environnement: "riad",
      image: "images/produit-6.jpg",
      imageFallback: "🎨",
      prix: "À partir de 70 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Toile Tendue",
      orientation: "paysage",
      panneaux: 1,
      triptyque: false,
      metaIncertaine: false,
      couleurs: ["Bleu Ciel", "Bleu Majorelle", "Beige", "Vert Émeraude"],
      ambiance: "Sereine, lumineuse et authentique",
    },
    {
      nom: "Splendeur du Riad et Rosace Majestueuse",
      description: "Cette composition met en valeur la façade d'un palais marocain, dominée par une rosace de stuc sculpté et des zelliges bleus. La lumière dorée du soir illumine les arcades et la fontaine centrale, créant une atmosphère de sérénité absolue.",
      categorie: "paysages",
      type: "paysages",
      style: "traditionnel",
      environnement: "riad",
      image: "images/produit-7.jpg",
      imageFallback: "🎨",
      prix: "À partir de 70 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Toile Tendue",
      orientation: "paysage",
      panneaux: 1,
      triptyque: false,
      metaIncertaine: false,
      couleurs: ["Bleu Majorelle", "Ocre", "Vert Émeraude", "Beige"],
      ambiance: "Majestueuse, spirituelle et baignée de lumière dorée",
    },
    {
      nom: "Fontaine Majestueuse du Riad",
      description: "Cette composition met en scène une fontaine centrale encadrée d'arcades et de zelliges géométriques complexes. La palette de bleu Majorelle et de doré crée un éclat royal sur un fond de mosaïque blanche et bleue.",
      categorie: "paysages",
      type: "riad",
      style: "traditionnel",
      environnement: "salon",
      image: "images/produit-8.jpg",
      imageFallback: "🎨",
      prix: "À partir de 70 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Châssis Bois",
      orientation: "paysage",
      panneaux: 1,
      triptyque: false,
      metaIncertaine: false,
      couleurs: ["Bleu Majorelle", "Doré", "Blanc", "Turquoise"],
      ambiance: "Royale, lumineuse et authentique",
    },
    {
      nom: "Rosace Majorelle et Arcs Dorés",
      description: "Composition géométrique marocaine structurée autour d'une rosace centrale et d'arcs en fer à cheval. La texture épaisse et craquelée du support contraste avec les aplats de bleu profond et les reliefs dorés.",
      categorie: "geometrique",
      type: "geometrique",
      style: "traditionnel",
      environnement: "salon",
      image: "images/produit-9.jpg",
      imageFallback: "🎨",
      prix: "À partir de 70 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Châssis Bois",
      orientation: "paysage",
      panneaux: 1,
      triptyque: false,
      metaIncertaine: false,
      couleurs: ["Bleu Majorelle", "Doré", "Blanc", "Turquoise"],
      ambiance: "Majestueuse, lumineuse et spirituelle",
    },
    {
      nom: "Harmonie Géométrique en Bleu Majorelle",
      description: "Composition abstraite en relief épais mêlant cercles concentriques et formes angulaires. La texture picturale mate contraste avec la profondeur des aplats de bleu intense et de blanc cassé.",
      categorie: "abstrait",
      type: "abstrait",
      style: "contemporain",
      environnement: "salon",
      image: "images/produit-10.jpg",
      imageFallback: "🎨",
      prix: "À partir de 70 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Châssis Bois",
      orientation: "paysage",
      panneaux: 1,
      triptyque: false,
      metaIncertaine: false,
      couleurs: ["Bleu Majorelle", "Bleu Ciel", "Blanc", "Bleu Nuit"],
      ambiance: "Dynamique, moderne et apaisante",
    },
    {
      nom: "Harmonie Géométrique Dorée",
      description: "Composition abstraite structurée par des cercles et des arcs aux textures granuleuses et reliefées. L'alternance de tons terreux, de noirs profonds et de touches dorées crée un rythme visuel riche et contemporain.",
      categorie: "abstrait",
      type: "abstrait",
      style: "contemporain",
      environnement: "salon",
      image: "images/produit-11.jpg",
      imageFallback: "🎨",
      prix: "À partir de 70 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Toile Tendue",
      orientation: "paysage",
      panneaux: 1,
      triptyque: false,
      metaIncertaine: false,
      couleurs: ["Doré", "Terracotta", "Beige", "Noir"],
      ambiance: "Chaleureuse, sophistiquée et lumineuse",
    },
    {
      nom: "Épanouissement Doré",
      description: "Une composition florale monumentale sculptée par des empâtements de peinture épaisse. L'alternance de crèmes satinés et de feuilles d'or crée un relief luxueux et une profondeur lumineuse.",
      categorie: "floral",
      type: "floral",
      style: "contemporain",
      environnement: "salon",
      image: "images/produit-12.jpg",
      imageFallback: "🎨",
      prix: "À partir de 70 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Toile Tendue",
      orientation: "paysage",
      panneaux: 1,
      triptyque: false,
      metaIncertaine: false,
      couleurs: ["Crème", "Beige", "Doré", "Blanc"],
      ambiance: "Lumineuse, opulente et raffinée",
    },
    {
      nom: "L'Âme de Marrakech et les Cimes du Sud",
      description: "Une composition monumentale mêlant l'architecture ocre de la ville ocre, des palmiers dorés et des montagnes enneigées. La texture épaisse de la toile met en relief une rosace géométrique et des hibiscus rouges éclatants sur un fond bleu majorelle profond.",
      categorie: "paysages",
      type: "paysages",
      style: "traditionnel",
      environnement: "salon",
      image: "images/produit-13.jpg",
      imageFallback: "🕌",
      prix: "À partir de 140 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Cadre Américain",
      orientation: "paysage",
      panneaux: 1,
      triptyque: false,
      metaIncertaine: false,
      couleurs: ["Bleu Majorelle","Ocre","Doré","Rouge Vif"],
      ambiance: "Majestueuse, exotique et spirituelle"
    },
    {
      nom: "La Koutoubia et les Palmiers d'Or",
      description: "Ce triptyque majestueux met en scène la Koutoubia de Marrakech, encadrée par des palmiers et des montagnes enneigées. Des motifs de zellige bleu et des touches d'or texturé traversent la composition, créant un dialogue entre tradition et modernité.",
      categorie: "paysages",
      type: "paysages",
      style: "traditionnel",
      environnement: "salon",
      image: "images/produit-14.jpg",
      imageFallback: "🎨",
      prix: "À partir de 140 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Châssis Bois",
      orientation: "paysage",
      panneaux: 3,
      triptyque: true,
      metaIncertaine: false,
      couleurs: ["Or", "Bleu Majorelle", "Terracotta", "Crème"],
      ambiance: "Majestueuse, solaire et profondément marocaine",
    },
    {
      nom: "L'Âme de Marrakech : Héritage et Éternité",
      description: "Composition narrative mêlant un savant en turban, la Koutoubia au crépuscule et des symboles de savoir comme l'astrolabe et les livres. La lumière dorée du soleil couchant illumine les textures riches de la soie, du bois et des zelliges.",
      categorie: "paysages",
      type: "paysages",
      style: "traditionnel",
      environnement: "salon",
      image: "images/produit-15.jpg",
      imageFallback: "🎨",
      prix: "À partir de 140 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Cadre Américain",
      panneaux: 1,
      orientation: "portrait",
      triptyque: false,
      metaIncertaine: false,
      couleurs: ["Or", "Terracotta", "Crème", "Bleu Ciel"],
      ambiance: "Majestueuse, historique et chaleureuse",
    },
    {
      nom: "L'Étreinte des Âges",
      description: "Danse mystique entre une figure humaine aux drapés ocre et une entité cybernétique aux circuits bleus, unies par des volutes de matière dorée. La composition allie la chaleur organique à la froideur technologique dans un équilibre lumineux saisissant.",
      categorie: "moderne",
      style: "contemporain",
      environnement: "salon",
      image: "images/produit-16.jpg",
      imageFallback: "🎨",
      prix: "À partir de 140 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Cadre Américain",
      couleurs: ["Ocre", "Bleu Électrique", "Doré", "Beige"],
      ambiance: "Poétique, futuriste et harmonieuse",
      panneaux: 1,
      orientation: "paysage",
    },
    {
      nom: "Ascension Dorée et Fleur Éternelle",
      description: "Une composition onirique où une fleur de lys majestueuse en or se déploie au-dessus d'un escalier sinueux menant vers un soleil rayonnant. Les textures épaisses contrastent le bleu turquoise profond, les chaînes brisées et les montagnes célestes dans une lumière divine.",
      categorie: "floral",
      style: "contemporain",
      environnement: "salon",
      image: "images/produit-17.jpg",
      imageFallback: "🎨",
      prix: "À partir de 70 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Châssis Bois",
      couleurs: ["Or", "Turquoise", "Beige", "Noir"],
      ambiance: "Mystique, lumineuse et triomphale",
      panneaux: 1,
      orientation: "portrait",
    },
    {
      nom: "Danse de l'Âme et de la Machine",
      description: "Fusion poétique entre une silhouette féminine organique et une entité cybernétique, unies par des courbes fluides. L'or métallique et le bleu électrique créent un contraste lumineux sur un fond texturé de sable.",
      categorie: "abstrait",
      style: "contemporain",
      environnement: "salon",
      image: "images/produit-18.jpg",
      imageFallback: "🎨",
      prix: "À partir de 70 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Châssis Bois",
      couleurs: ["Or", "Bleu Électrique", "Beige", "Noir"],
      ambiance: "Éthérée, futuriste et harmonieuse",
      panneaux: 1,
      orientation: "paysage",
    },
    {
      nom: "L'Ascension de la Volonté",
      description: "Une composition monumentale où une main de pierre soutient un pont de bois reliant deux mondes, sous un ciel doré au coucher du soleil. Les inscriptions gravées contrastent la discipline terrestre et la liberté céleste dans une lumière chaude et spirituelle.",
      categorie: "abstrait",
      style: "contemporain",
      environnement: "bureau",
      image: "images/produit-19.jpg",
      imageFallback: "🎨",
      prix: "À partir de 70 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Châssis Bois",
      couleurs: ["Doré", "Brun", "Noir", "Beige"],
      ambiance: "Méditative, inspirante et puissante",
      panneaux: 1,
      orientation: "portrait",
    },
    {
      nom: "L'Âme de Marrakech",
      description: "Une composition majestueuse mêlant un savant en profil, des ouvrages de savoir et l'architecture emblématique de la Koutoubia au coucher du soleil. L'or des détails et la lumière chaude créent une atmosphère de patrimoine intemporel et de noblesse historique.",
      categorie: "paysages",
      style: "traditionnel",
      environnement: "salon",
      image: "images/produit-20.jpg",
      imageFallback: "🎨",
      prix: "À partir de 70 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Châssis Bois",
      couleurs: ["Ocre", "Doré", "Bleu Ciel", "Rouge Écarlate"],
      ambiance: "Majestueuse, historique et chaleureuse",
      panneaux: 1,
      orientation: "portrait",
    },
    {
      nom: "L'Érudit Aquatique et le Félin Observateur",
      description: "Une composition surréaliste et narrative mêlant un anthropomorphe poisson en costume et un chat dans un aquarium, au sein d'une bibliothèque victorienne. La lumière naturelle et les textures de bois ancien créent une atmosphère d'intellectualisme féerique et mystérieux.",
      categorie: "autres",
      style: "contemporain",
      environnement: "bureau",
      image: "images/produit-21.jpg",
      imageFallback: "📚",
      prix: "À partir de 70 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Châssis Bois",
      panneaux: 1,
      orientation: "paysage",
      couleurs: ["Brun","Vert","Orange","Beige"],
      ambiance: "Intellectuelle, surréaliste et chaleureuse"
    },
    {
      nom: "L'Équilibre du Castor",
      description: "Un castor au pelage finement détaillé repose sur une surface mince, équilibrant un verre de vin rouge sur son dos. Le fond vert émeraude texturé contraste avec la teinte beige de l'animal, créant une scène surréaliste et élégante.",
      categorie: "abstrait",
      style: "contemporain",
      environnement: "salon",
      image: "images/produit-22.jpg",
      imageFallback: "🎨",
      prix: "À partir de 70 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Châssis Bois",
      couleurs: ["Vert Émeraude", "Beige", "Rouge", "Blanc"],
      ambiance: "Surréaliste, luxueuse et intrigante",
      panneaux: 1,
      orientation: "paysage",
    },
    {
      nom: "Le Salon des Animaux d'Or",
      description: "Triptyque surréaliste représentant un lion, un aigle et un flamant rose en tenues de cocktail, assis sur des fauteuils en velours vert. L'ambiance art déco luxueuse est rehaussée par des détails dorés et un fond de marbre texturé.",
      categorie: "autres",
      style: "art-deco",
      environnement: "salon",
      image: "images/produit-23.jpg",
      imageFallback: "🎨",
      prix: "À partir de 280 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Cadre Américain",
      couleurs: ["Vert Émeraude", "Doré", "Beige", "Noir"],
      ambiance: "Opulente, surréaliste et luxueuse",
      panneaux: 3,
      orientation: "paysage",
    },
    {
      nom: "Lumière Sacrée de la Gloire Divine",
      description: "Calligraphie arabe majestueuse inscrite sur un fond bleu profond, encadrée de volutes ornementales en relief. Des plumes de paon stylisées et des fleurs dorées encadrent le texte sacré sur une toile texturée.",
      categorie: "calligraphie",
      style: "traditionnel",
      environnement: "salon",
      image: "images/produit-24.jpg",
      imageFallback: "🎨",
      prix: "À partir de 90 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Châssis Bois",
      couleurs: ["Bleu Royal", "Doré", "Argent", "Beige"],
      ambiance: "Sacrée, opulente et spirituelle",
      panneaux: 1,
      orientation: "carre",
    },
    {
      nom: "Lumière Sacrée de l'Or",
      description: "Calligraphie arabe dorée en relief sur un fond de fourrure texturée beige. Des arabesques ornementales encadrent le texte sacré dans une composition luxueuse et spirituelle.",
      categorie: "calligraphie",
      style: "traditionnel",
      environnement: "salon",
      image: "images/produit-25.jpg",
      imageFallback: "🎨",
      prix: "À partir de 70 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Châssis Bois",
      couleurs: ["Beige", "Crème", "Doré", "Blanc"],
      ambiance: "Noble, spirituelle et luxueuse",
      panneaux: 1,
      orientation: "portrait",
    },
    {
      nom: "Calligraphie Sacrée Dorée",
      description: "Calligraphie arabe en relief doré sur fond texturé crème, encadrée d'arabesques florales et de perles. La lumière met en valeur la profondeur sculpturale et la noblesse des traits.",
      categorie: "calligraphie",
      style: "traditionnel",
      environnement: "salon",
      image: "images/produit-26.jpg",
      imageFallback: "🎨",
      prix: "À partir de 70 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Châssis Bois",
      couleurs: ["Doré", "Crème", "Beige", "Blanc"],
      ambiance: "Spirituelle, luxueuse et chaleureuse",
      panneaux: 1,
      orientation: "portrait",
    },
    {
      nom: "L'Aigle et le Poisson d'Or",
      description: "Une composition dynamique et sculpturale représentant un aigle majestueux plongeant sur un poisson, sublimée par des touches de feuille d'or. La matière épaisse et texturée crée un relief saisissant qui capture l'énergie du mouvement dans les vagues stylisées.",
      categorie: "abstrait",
      style: "contemporain",
      environnement: "salon",
      image: "images/produit-27.jpg",
      imageFallback: "🎨",
      prix: "À partir de 140 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Cadre Américain",
      couleurs: ["Blanc", "Noir", "Doré", "Gris"],
      ambiance: "Dramatique, luxueuse et majestueuse",
      panneaux: 1,
      orientation: "paysage",
    },
    {
      nom: "Le Pin Doré et le Soleil de Jade",
      description: "Un pin majestueux aux branches dorées domine un paysage de rochers marbrés et d'une cascade cristalline. Le tout est baigné par la lumière d'un soleil doré et des nuages sculptés en relief.",
      categorie: "paysages",
      style: "traditionnel",
      environnement: "salon",
      image: "images/produit-28.jpg",
      imageFallback: "🎨",
      prix: "À partir de 140 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Cadre Américain",
      couleurs: ["Doré", "Vert Émeraude", "Beige", "Blanc"],
      ambiance: "Harmonieuse, luxueuse et apaisante",
      panneaux: 1,
      orientation: "paysage",
    },
    {
      nom: "Marrakech Halloween Mystique",
      description: "Une scène féerique de la place Jemaa el-Fna transformée pour Halloween, où des enfants déguisés se promènent sous une pleine lune éclatante. L'ambiance est enrichie par des lanternes marocaines, des palmiers et des citrouilles sculptées illuminant la nuit.",
      categorie: "paysages",
      style: "contemporain",
      environnement: "salon",
      image: "images/produit-29.jpg",
      imageFallback: "🎨",
      prix: "À partir de 140 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Cadre Américain",
      couleurs: ["Bleu Nuit", "Orange", "Doré", "Blanc"],
      ambiance: "Magique, festive et envoûtante",
      panneaux: 1,
      orientation: "paysage",
    },
    {
      nom: "Éclat Doré et Fleurs de Saphir",
      description: "Une composition florale luxuriante où des pétales de crème et de bleu profond s'entrelacent avec des veines de marbre et des touches de feuille d'or. La texture mate et granuleuse de la toile sublime la lumière chaude et l'élégance intemporelle de l'œuvre.",
      categorie: "floral",
      style: "contemporain",
      environnement: "salon",
      image: "images/produit-30.jpg",
      imageFallback: "🎨",
      prix: "À partir de 70 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Châssis Bois",
      couleurs: ["Bleu Majorelle", "Crème", "Doré", "Beige"],
      ambiance: "Lumineuse, opulente et raffinée",
      panneaux: 1,
      orientation: "portrait",
    },
    {
      nom: "Hydrangeas d'Or et d'Azur",
      description: "Composition florale luxuriante d'hydrangeas en bleu, blanc et violet rehaussée de touches de feuille d'or. L'application épaisse de la matière crée un relief sculptural sur un fond texturé aux tons chauds.",
      categorie: "floral",
      style: "contemporain",
      environnement: "salon",
      image: "images/produit-31.jpg",
      imageFallback: "🎨",
      prix: "À partir de 70 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Châssis Bois",
      couleurs: ["Bleu", "Blanc", "Violet", "Or"],
      ambiance: "Lumineuse, luxuriante et élégante",
      panneaux: 1,
      orientation: "portrait",
    },
    {
      nom: "Éclat Doré des Fleurs de Marrakech",
      description: "Composition florale luxuriante où des pétales de bleu majorelle et de magenta se détachent sur un fond de stries dorées et texturées. La matière épaisse et les touches métallisées créent un relief sculptural baigné d'une lumière chaude et précieuse.",
      categorie: "floral",
      style: "contemporain",
      environnement: "salon",
      image: "images/produit-32.jpg",
      imageFallback: "🎨",
      prix: "À partir de 70 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Châssis Bois",
      couleurs: ["Doré", "Bleu Majorelle", "Magenta", "Crème"],
      ambiance: "Opulente, lumineuse et vibrante",
      panneaux: 1,
      orientation: "paysage",
    },
    {
      nom: "Lumière Sacrée de la Foi",
      description: "Calligraphie arabe dorée en relief dominant un fond de fourrure naturelle et de tapis persan. La composition intègre un Coran et une lanterne pour une atmosphère de recueillement profond.",
      categorie: "calligraphie",
      style: "traditionnel",
      environnement: "salon",
      image: "images/produit-33.jpg",
      imageFallback: "🎨",
      prix: "À partir de 70 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Châssis Bois",
      couleurs: ["Doré", "Beige", "Brun", "Vert Émeraude"],
      ambiance: "Spirituelle, chaleureuse et noble",
      panneaux: 1,
      orientation: "paysage",
    },
    {
      nom: "Lumière Sacrée de la Gloire Divine en Crème",
      description: "Calligraphie arabe en relief aux accents dorés sur un fond de texture veloutée crème. La composition orne l'espace d'une spiritualité noble et d'une lumière chaleureuse.",
      categorie: "calligraphie",
      type: "calligraphie",
      style: "traditionnel",
      environnement: "salon",
      image: "images/produit-34.jpg",
      imageFallback: "🎨",
      prix: "À partir de 70 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Châssis Bois",
      panneaux: 1,
      orientation: "portrait",
      triptyque: false,
      metaIncertaine: false,
      couleurs: ["Crème", "Beige", "Noir", "Doré"],
      ambiance: "Spirituelle, noble et chaleureuse",
    },
    {
      nom: "Calligraphie Sacrée du Coran en Or",
      description: "Calligraphie arabe dorée en relief sur un fond de fourrure beige texturée, encadrée de motifs zelliges bleu nuit et or. La composition intègre une lanterne marocaine et un chapelet pour une atmosphère spirituelle et noble.",
      categorie: "calligraphie",
      style: "traditionnel",
      environnement: "salon",
      image: "images/produit-35.jpg",
      imageFallback: "🎨",
      prix: "À partir de 70 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Châssis Bois",
      couleurs: ["Beige", "Doré", "Bleu Nuit", "Marron"],
      ambiance: "Spirituelle, sacrée et chaleureuse",
      panneaux: 1,
      orientation: "portrait",
    },
    {
      nom: "Lumière Sacrée des Versets Éternels",
      description: "Calligraphie arabe majestueuse en relief doré et argenté sur un fond de velours bleu profond. La composition quadrillée met en valeur des versets sacrés encadrés d'arabesques fines et de motifs géométriques scintillants.",
      categorie: "calligraphie",
      style: "traditionnel",
      environnement: "salon",
      image: "images/produit-36.jpg",
      videoUrl: "https://archive.org/download/produit-1-20261017/Produit-1-20261017.mp4",
      imageFallback: "🎨",
      prix: "À partir de 90 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Châssis Bois",
      couleurs: ["Bleu Royal", "Or", "Argent", "Noir"],
      ambiance: "Sacrée, royale et apaisante",
      panneaux: 1,
      orientation: "carre",
    },
    {
      nom: "Calligraphie Céleste en Marbre Doré",
      description: "Calligraphie arabe en relief aux accents cuivrés et dorés, posée sur un fond de marbre bleu et beige veiné. La composition marie la fluidité des lettres à la texture minérale pour une profondeur lumineuse et sacrée.",
      categorie: "calligraphie",
      style: "traditionnel",
      environnement: "salon",
      image: "images/produit-37.jpg",
      videoUrl: "https://archive.org/download/produit-2-20261017/Produit-2-20261017.mp4",
      imageFallback: "🎨",
      prix: "À partir de 90 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Châssis Bois",
      couleurs: ["Bleu Ciel", "Beige", "Cuivré", "Blanc"],
      ambiance: "Sereine, spirituelle et luxueuse",
      panneaux: 1,
      orientation: "carre",
    },
    {
      nom: "Lumière Sacrée de l'Alliance",
      description: "Calligraphie islamique en relief associant le nom divin doré et des invocations en bleu profond sur un fond crème texturé. La composition circulaire rayonnante évoque la spiritualité et l'harmonie divine.",
      categorie: "calligraphie",
      style: "traditionnel",
      environnement: "salon",
      image: "images/produit-38.jpg",
      videoUrl: "https://archive.org/download/produit-3-20261017/Produit-3-20261017.mp4",
      imageFallback: "🎨",
      prix: "À partir de 70 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Châssis Bois",
      couleurs: ["Crème", "Doré", "Bleu Profond"],
      ambiance: "Sereine, sacrée et lumineuse",
      panneaux: 1,
      orientation: "portrait",
    },
    {
      nom: "Lumière Sacrée de la Grâce",
      description: "Calligraphie arabe dorée aux traits fluides et majestueux, posée sur un fond texturé aux nuances de marbre crème. La lumière chaude met en valeur le relief des lettres et la finesse de la bordure géométrique.",
      categorie: "calligraphie",
      style: "traditionnel",
      environnement: "salon",
      image: "images/produit-39.jpg",
      imageFallback: "🎨",
      prix: "À partir de 70 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Châssis Bois",
      couleurs: ["Doré", "Crème", "Beige", "Blanc"],
      ambiance: "Sereine, spirituelle et luxueuse",
      panneaux: 1,
      orientation: "portrait",
    },
    {
      nom: "Lumière Sacrée de l'Éden",
      description: "Triptyque — Calligraphie arabe noire d'une fluidité majestueuse posée sur un fond de feuilles d'or et de reliefs de crème. La texture épaisse et brillante capture la lumière pour une profondeur spirituelle et luxueuse.",
      categorie: "calligraphie",
      style: "traditionnel",
      environnement: "salon",
      image: "images/produit-40.jpg",
      imageFallback: "🎨",
      prix: "À partir de 140 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Toile Tendue",
      couleurs: ["Or", "Crème", "Noir", "Beige"],
      ambiance: "Sacrée, luxueuse et rayonnante",
      panneaux: 3,
      orientation: "paysage",
    },
    {
      nom: "Lumière Sacrée de l'Alléluia",
      description: "Triptyque — Calligraphie arabe noire en style thuluth majestueux sur un fond de marbre crème texturé. Des éclats de feuille d'or véritable créent un halo lumineux et spirituel autour des mots sacrés.",
      categorie: "calligraphie",
      style: "traditionnel",
      environnement: "salon",
      image: "images/produit-41.jpg",
      imageFallback: "🎨",
      prix: "À partir de 140 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Toile Tendue",
      couleurs: ["Noir", "Crème", "Doré", "Beige"],
      ambiance: "Divine, luxueuse et apaisante",
      panneaux: 3,
      orientation: "paysage",
    },
    {
      nom: "L'Éclat de la Révélation",
      description: "Calligraphie arabe en relief doré sur fond de toile texturée beige, encadrée d'une bordure d'arabesques géométriques. La lumière met en valeur la profondeur des lettres et la noblesse du support artisanal.",
      categorie: "calligraphie",
      style: "traditionnel",
      environnement: "salon",
      image: "images/produit-42.jpg",
      imageFallback: "🎨",
      prix: "À partir de 70 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Châssis Bois",
      couleurs: ["Beige", "Crème", "Doré", "Noir"],
      ambiance: "Sacrée, majestueuse et apaisante",
      panneaux: 1,
      orientation: "portrait",
    },
    {
      nom: "Glorification Divine en Or et Beige",
      description: "Calligraphie arabe sacrée en encre noire profonde sur un fond texturé aux éclats de feuille d'or. La matière épaisse de la toile crée un jeu de lumière noble et spirituel.",
      categorie: "calligraphie",
      style: "traditionnel",
      environnement: "salon",
      image: "images/produit-43.jpg",
      imageFallback: "🎨",
      prix: "À partir de 90 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Châssis Bois",
      couleurs: ["Beige", "Crème", "Doré", "Noir"],
      ambiance: "Spirituelle, noble et chaleureuse",
      panneaux: 1,
      orientation: "carre",
    },
    {
      nom: "Lumière Sacrée en Or",
      description: "Calligraphie arabe majestueuse en relief doré sur un fond de bleu nuit profond et texturé. La composition triptyque contraste la noblesse de l'or avec une base de sable minéral, créant une profondeur spirituelle et luxueuse.",
      categorie: "calligraphie",
      style: "traditionnel",
      environnement: "salon",
      image: "images/produit-44.jpg",
      videoUrl: "https://archive.org/download/produit-1/Produit-1.mp4",
      panneaux: 3,
      orientation: "paysage",
      imageFallback: "🎨",
      prix: "À partir de 140 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Toile Tendue",
      couleurs: ["Bleu Nuit", "Or", "Sable", "Beige"],
      ambiance: "Spirituale, majestueuse et chaleureuse",
    },
    {
      nom: "Calligraphie Sacrée en Relief Doré",
      description: "Calligraphie arabe sculptée en relief aux reflets bronze et vert-de-gris, posée sur un fond texturé beige craquelé. Bordures latérales ornées de motifs géométriques traditionnels encadrant la composition.",
      categorie: "calligraphie",
      style: "traditionnel",
      environnement: "salon",
      image: "images/produit-45.jpg",
      imageFallback: "📜",
      prix: "À partir de 70 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Toile Tendue",
      panneaux: 1,
      orientation: "portrait",
      couleurs: ["Beige", "Bronze", "Vert-de-gris", "Crème"],
      ambiance: "Spirituelle, noble et chaleureuse",
    },
    {
      nom: "Arc de Lumière et Calligraphie Sacrée",
      description: "Calligraphie arabe métallique en relief encadrée par un arche en marbre veiné de vert émeraude. Fond texturé beige évoquant la pierre naturelle, sublimé par des motifs géométriques zellige aux angles.",
      categorie: "calligraphie",
      style: "traditionnel",
      environnement: "salon",
      image: "images/produit-46.jpg",
      imageFallback: "📜",
      prix: "À partir de 70 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Toile Tendue",
      panneaux: 1,
      orientation: "portrait",
      couleurs: ["Beige", "Argent", "Vert Émeraude", "Blanc"],
      ambiance: "Sereine, spirituelle et élégante",
    },
    {
      nom: "Arc Doré de la Calligraphie Sacrée",
      description: "Calligraphie arabe fluide en relief doré encadrée par une arche monumentale aux accents de zellige. Le fond texturé crème met en valeur la profondeur sculpturale et la lumière métallique des arabesques.",
      categorie: "calligraphie",
      style: "traditionnel",
      environnement: "salon",
      image: "images/produit-47.jpg",
      imageFallback: "📜",
      prix: "À partir de 70 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Toile Tendue",
      panneaux: 1,
      orientation: "portrait",
      couleurs: ["Crème", "Doré", "Vert Patiné", "Beige"],
      ambiance: "Spirituelle, majestueuse et lumineuse",
    },
    {
      nom: "Calligraphie Sacrée Argentée",
      description: "Calligraphie arabe en relief aux reflets argentés sur un fond minéral texturé de gris clair. Bordures latérales ornées de motifs géométriques traditionnels encadrant la composition.",
      categorie: "calligraphie",
      style: "traditionnel",
      environnement: "salon",
      image: "images/produit-48.jpg",
      imageFallback: "📜",
      prix: "À partir de 140 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Cadre Américain",
      panneaux: 1,
      orientation: "portrait",
      couleurs: ["Gris", "Argent", "Blanc", "Bois Naturel"],
      ambiance: "Sereine, spirituelle et élégante",
    },
    {
      nom: "Ondes de Terre et Ocre",
      description: "Composition abstraite de dunes ondulantes aux textures épaisses et granuleuses. Des veines de bleu profond et de doré traversent les couches de terre cuite et d'ocre.",
      categorie: "abstrait",
      style: "contemporain",
      environnement: "salon",
      image: "images/produit-49.jpg",
      imageFallback: "🎨",
      prix: "À partir de 70 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Toile Tendue",
      panneaux: 1,
      orientation: "paysage",
      couleurs: ["Terre cuite", "Ocre", "Bleu Nuit", "Doré"],
      ambiance: "Minérale, organique et chaleureuse",
    },
    {
      nom: "Arcades de Riad au Soleil",
      description: "Triptyque baigné de lumière dorée représentant une galerie de colonnes et d'arches en stuc ocre. Le sol en zellige et les ombres végétales créent une profondeur architecturale et une atmosphère de sérénité marocaine.",
      categorie: "paysages",
      style: "traditionnel",
      environnement: "riad",
      image: "images/produit-50.jpg",
      imageFallback: "🕌",
      prix: "À partir de 140 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Toile Tendue",
      panneaux: 3,
      orientation: "paysage",
      couleurs: ["Ocre", "Crème", "Terracotta", "Noir"],
      ambiance: "Sereine, ensoleillée et architecturale",
    },
    {
      nom: "Calligraphie Sacrée en Or et Patine",
      description: "Calligraphie arabe sculpturale aux traits dorés et patinés de vert, posée sur un fond texturé crème. La composition verticale est encadrée de bordures géométriques fines, créant un relief noble et spirituel.",
      categorie: "calligraphie",
      style: "traditionnel",
      environnement: "salon",
      image: "images/produit-51.jpg",
      imageFallback: "📜",
      prix: "À partir de 140 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Cadre Américain",
      panneaux: 1,
      orientation: "portrait",
      couleurs: ["Doré", "Crème", "Vert Patiné", "Bois"],
      ambiance: "Sacrée, luxueuse et intemporelle",
    },
    {
      nom: "L'Âge d'Or de Marrakech",
      description: "Triptyque vibrant célébrant l'âme marocaine à travers des silhouettes de foule, des palmiers et des montagnes baignées d'un soleil doré. La composition est rythmée par des motifs zelliges géométriques et des bandes ondulantes aux teintes chaudes.",
      categorie: "paysages",
      style: "contemporain",
      environnement: "salon",
      image: "images/produit-52.jpg",
      imageFallback: "🎨",
      prix: "À partir de 140 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Toile Tendue",
      couleurs: ["Ocre", "Bleu Nuit", "Doré", "Terracotta"],
      ambiance: "Festive, solaire et authentique",
      panneaux: 3,
      orientation: "paysage",
    },
    {
      nom: "Veines d'Azur et d'Or",
      description: "Composition abstraite minérale aux textures profondes et reliefs sculpturaux. Des veines de feuille d'or traversent un fond bleu intense, créant un contraste lumineux et précieux.",
      categorie: "abstrait",
      style: "contemporain",
      environnement: "salon",
      image: "images/produit-53.jpg",
      imageFallback: "✨",
      prix: "À partir de 140 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Cadre Américain",
      panneaux: 1,
      orientation: "paysage",
      couleurs: ["Bleu Nuit", "Doré", "Bleu Azur"],
      ambiance: "Luxe, mystérieuse et sophistiquée",
    },
    {
      nom: "Symphonie de Pivoines et Anémones",
      description: "Composition florale luxuriante où des pivoines crème et dorées s'entrelacent avec des anémones bleu profond et des roses bordeaux. Le fond texturé gris-beige est rehaussé de touches de feuille d'or et de feuillages verts, créant un relief sculptural et une lumière chaleureuse.",
      categorie: "floral",
      style: "traditionnel",
      environnement: "salon",
      image: "images/produit-54.jpg",
      imageFallback: "🌸",
      prix: "À partir de 140 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Cadre Américain",
      panneaux: 1,
      orientation: "portrait",
      couleurs: ["Crème", "Bleu Profond", "Bordeaux", "Doré"],
      ambiance: "Luxe, organique et raffinée",
    },
    {
      nom: "Arc Doré et Calligraphie Sacrée",
      description: "Calligraphie arabe en relief doré encadrée par une arche majestueuse aux accents de zellige vert. Fond texturé crème évoquant la noblesse des murs de terre ocre.",
      categorie: "calligraphie",
      style: "traditionnel",
      environnement: "salon",
      image: "images/produit-55.jpg",
      imageFallback: "📜",
      prix: "À partir de 140 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Cadre Américain",
      panneaux: 1,
      orientation: "portrait",
      couleurs: ["Crème", "Doré", "Vert Émeraude", "Bois"],
      ambiance: "Spirituelle, luxueuse et intemporelle",
    },
    {
      nom: "Lumière Sacrée et Arcs Célestes",
      description: "Triptyque monumental où la calligraphie arabe dorée irradie au centre, encadrée par des arcs de zellige vert émeraude et des rayons sculptés. La texture granuleuse du fond beige et les reliefs métalliques créent une profondeur spirituelle et luxueuse.",
      categorie: "calligraphie",
      style: "traditionnel",
      environnement: "salon",
      image: "images/produit-56.jpg",
      imageFallback: "🎨",
      prix: "À partir de 280 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Cadre Américain",
      panneaux: 3,
      orientation: "paysage",
      couleurs: ["Beige", "Doré", "Vert Émeraude", "Cuivré"],
      ambiance: "Sacrée, majestueuse et chaleureuse",
    },
    {
      nom: "Calligraphie Dorée et Zellige Majestueux",
      description: "Ce triptyche sublime allie la grâce de la calligraphie arabe dorée à la complexité des motifs géométriques traditionnels. Le relief sculpté sur un fond texturé beige et ocre crée une profondeur visuelle captivante, évoquant l'artisanat marocain d'exception.",
      categorie: "calligraphie",
      style: "traditionnel",
      environnement: "salon",
      image: "images/produit-57.jpg",
      imageFallback: "📜",
      prix: "À partir de 140 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Toile Tendue",
      panneaux: 3,
      orientation: "paysage",
      couleurs: ["Or", "Beige", "Crème", "Ocre"],
      ambiance: "Spirituelle, noble et chaleureuse",
    },
    {
      nom: "Lumière de l'Alliance Divine",
      description: "Calligraphie arabe dorée en relief sur fond de bleu nuit profond et texturé. Bande inférieure en parchemin beige ornée d'inscriptions sacrées et bordures géométriques.",
      categorie: "calligraphie",
      style: "traditionnel",
      environnement: "salon",
      image: "images/produit-58.jpg",
      imageFallback: "🎨",
      prix: "À partir de 140 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Cadre Américain",
      couleurs: ["Bleu Nuit", "Doré", "Beige", "Noir"],
      ambiance: "Sacrée, majestueuse et intemporelle",
      panneaux: 1,
      orientation: "portrait",
    },
    {
      nom: "Arcades Majestueuses de Marrakech",
      description: "Composition architecturale symétrique mettant en scène des arches mauresques et des motifs géométriques dorés sur fond bleu nuit. La texture granuleuse de la matière et les reflets métalliques créent une profondeur lumineuse et sophistiquée.",
      categorie: "geometrique",
      style: "traditionnel",
      environnement: "salon",
      image: "images/produit-59.jpg",
      imageFallback: "🎨",
      prix: "À partir de 140 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Cadre Américain",
      panneaux: 1,
      orientation: "paysage",
      couleurs: ["Bleu Nuit", "Doré", "Beige", "Noir"],
      ambiance: "Royale, architecturale et lumineuse",
    },
    {
      nom: "Triptyque Patrimoine Marocain et Astrolabe",
      description: "Triptyque d'art marocain : coin thé traditionnel avec zelliges et lanterne, astrolabe ancien sur parchemin, et patio de riad avec fontaine ouvrant sur l'Atlas",
      categorie: "autres",
      style: "traditionnel",
      environnement: "riad",
      image: "images/produit-60.jpg",
      imageFallback: "🏺",
      prix: "À partir de 140 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Toile Tendue",
      panneaux: 3,
      orientation: "paysage",
      couleurs: ["Ocre", "Bleu", "Marron", "Doré"],
      ambiance: "Chaleureuse et authentique",
    },
    {
      nom: "Patio Traditionnel à l'Olivier",
      description: "Scène de patio méditerranéen/marocain peinte à l'aquarelle, mettant en valeur un grand olivier en pot, une porte en bois bleue surmontée de bougainvilliers en fleurs, et un tapis traditionnel aux motifs délicats.",
      categorie: "autres",
      style: "autres",
      environnement: "riad",
      image: "images/produit-61.jpg",
      imageFallback: "🎨",
      prix: "À partir de 140 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Cadre Américain",
      panneaux: 1,
      orientation: "paysage",
      couleurs: ["Beige", "Bleu", "Rose", "Vert"],
      ambiance: "Authentique et apaisante",
    },
    {
      nom: "Éclosion Florale de Marrakech",
      description: "Composition florale monumentale aux pétales crème, rouges et bleus, sculptée en relief sur un fond lumineux. Une œuvre éclatante qui apporte fraîcheur et élégance à un salon ou une entrée.",
      categorie: "floral",
      style: "contemporain",
      environnement: "salon",
      image: "images/produit-62.jpg",
      imageFallback: "🌸",
      prix: "À partir de 70 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Toile Tendue",
      panneaux: 1,
      orientation: "portrait",
      couleurs: ["Crème", "Rouge", "Bleu", "Doré"],
      ambiance: "Éclatante et raffinée",
    },
    {
      nom: "Cour Riad Andalou",
      description: "Une cour de riad somptueuse aux arches sculptées, mosaïques raffinées et lumière dorée, capturée dans une composition chaleureuse et élégante.",
      categorie: "paysages",
      style: "traditionnel",
      environnement: "riad",
      image: "images/produit-63.jpg",
      imageFallback: "🎨",
      prix: "À partir de 140 MAD",
      badge: null,
      materiauRecommande: "bâche premium",
      montageRecommande: "Cadre Américain",
      panneaux: 1,
      orientation: "portrait",
      couleurs: ["Terracotta", "Beige", "Brun", "Bleu", "Doré"],
      ambiance: "Chaleureuse, raffinée"
    },
    {
      nom: "Patio aux Mille Couleurs",
      description: "Cette œuvre sublime l'essence de l'architecture marocaine à travers un patio baigné de lumière naturelle. Les zelliges bleus et dorés contrastent harmonieusement avec les tons chauds des coussins, des lanternes et des plantes, créant une atmosphère de sérénité et de tradition.",
      categorie: "paysages",
      style: "traditionnel",
      environnement: "riad",
      image: "images/produit-64.jpg",
      imageFallback: "🎨",
      prix: "À partir de 140 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Cadre Américain",
      panneaux: 1,
      orientation: "paysage",
      couleurs: ["Beige", "Bleu Majorelle", "Doré", "Terracotta", "Vert"],
      ambiance: "Sérène, traditionnelle et chaleureuse",
    },
    {
      nom: "Jardin de Minuit",
      description: "Nature morte florale aux tons profonds : violet, fuchsia et or sur fond obscur. Une pièce dramatique et feutrée pour une chambre ou un salon intime.",
      categorie: "floral",
      style: "boheme",
      environnement: "chambre",
      image: "images/produit-65.jpg",
      imageFallback: "🌺",
      prix: "À partir de 140 MAD",
      badge: null,
      materiauRecommande: "bâche premium",
      montageRecommande: "Cadre Américain",
      panneaux: 1,
      orientation: "paysage",
      couleurs: ["Violet", "Fuchsia", "Or", "Noir"],
      ambiance: "Feutrée et dramatique",
    },
    {
      nom: "Triptyque Horizons Minéraux",
      description: "Triptyque abstrait aux veines minérales brunes, cuivrées et crème, évoquant des strates de terre et de lumière. Une pièce panoramique qui structure un salon contemporain.",
      categorie: "abstrait",
      style: "contemporain",
      environnement: "salon",
      image: "images/produit-66.jpg?v=240925",
      imageFallback: "🌅",
      prix: "À partir de 140 MAD",
      badge: "Élégance Terre",
      materiauRecommande: "bâche premium",
      montageRecommande: "Toile Tendue",
      panneaux: 3,
      orientation: "paysage",
      couleurs: ["Brun", "Cuivre", "Crème", "Ocre"],
      ambiance: "Chaleureuse et enveloppante",
    },
    {
      nom: "Cour Intérieure Marocaine",
      description: "Une scène de cour intérieure marocaine baignée de lumière, avec arches sculptées, porte verte, zelliges traditionnels, palmiers et poteries en terre cuite. Une œuvre chaleureuse qui associe l'architecture traditionnelle marocaine à une esthétique contemporaine et raffinée.",
      categorie: "paysages",
      style: "contemporain",
      environnement: "salon",
      image: "images/produit-67.jpg",
      videoUrl: "https://archive.org/download/produit-24/produit-24.mp4",
      imageFallback: "🏡",
      prix: "À partir de 70 MAD",
      badge: "Nouveau",
      materiauRecommande: "bâche premium",
      montageRecommande: "Toile Tendue",
      panneaux: 1,
      orientation: "paysage",
      couleurs: ["Ocre", "Terracotta", "Vert olive", "Crème"],
      ambiance: "Chaleureuse, lumineuse et méditerranéenne"
    },
    {
      nom: "Ondes Sculpturales",
      description: "Triptyque abstrait aux lignes organiques et reliefs subtils, dans des tons naturels. Une composition élégante qui apporte lumière, douceur et modernité au salon.",
      categorie: "abstrait",
      style: "minimaliste",
      environnement: "salon",
      image: "images/produit-68.jpg?v=240925",
      videoUrl: "https://archive.org/download/produit-25/produit-25.mp4",
      imageFallback: "🎨",
      prix: "À partir de 140 MAD",
      badge: null,
      materiauRecommande: "bâche premium",
      montageRecommande: "Toile Tendue",
      panneaux: 3,
      orientation: "paysage",
      couleurs: ["Ivoire", "Beige", "Taupe", "Grège"],
      ambiance: "Calme, lumineuse",
    },
    // 📝 Champs modifiables : nom, description, categorie, style, environnement,
    //                        image, videoUrl (URL publique Archive, liée à la FICHE —
    //                        jamais calculée depuis le rang), prix, badge,
    //                        materiauRecommande, montageRecommande,
    //                        panneaux (1 = panneau unique, 3 = triptyque), couleurs, ambiance
  ],
  // ✏️ Pour ajouter un produit : utilisez la Tour de Contrôle (zone INSERTION produit-0),
  // ou copiez manuellement un bloc produit ci-dessus — les rangs se décalent alors de N+1.

  // ─────────────────────────────────────────────────────────────
  // ⭐ TÉMOIGNAGES CLIENTS
  // ─────────────────────────────────────────────────────────────
  // ⚠️ VIDÉ VOLONTAIREMENT le 22/11/2026 : les 4 témoignages précédents
  //    n'étaient pas vérifiables (aucun client identifié, aucune date).
  //    Règle : n'ajouter ici QUE des avis réels, avec l'accord du client,
  //    de préférence accompagnés d'une photo du tableau installé.
  //    Tant que la liste est vide, index.html affiche un message de lancement
  //    honnête à la place de la grille d'avis.
  temoignages: [],

  // ─────────────────────────────────────────────────────────────
  // 📱 RÉSEAUX SOCIAUX
  // ─────────────────────────────────────────────────────────────
  reseaux: {
    instagram: "https://instagram.com/ideawoven.marrakech",
    facebook: "https://www.facebook.com/people/Ideawoven-Marrakech/61585944101181/",
    pinterest: "https://pinterest.com/ideawovenartmural/",
    siteWeb: "https://energivor63-hub.github.io/Tableaux-Muraux-Site"
  },

  // ─────────────────────────────────────────────────────────────
  // 📞 SECTION CONTACT (textes modifiables ici)
  // ─────────────────────────────────────────────────────────────
  // ✏️ Modifiez ces textes pour personnaliser la section contact.
  //    Les valeurs ci-dessous sont injectées dans index.html via
  //    les attributs data-contenu="contact.*" (moteur injection-contenu.js).
  // ─────────────────────────────────────────────────────────────
  contact: {
    sectionTag: "Contact",
    sectionTitle: "Commandez votre tableau",
    sectionDesc: "Contactez-nous directement via WhatsApp pour une réponse rapide",
    infoTitle: "Parlons de votre projet",
    infoDesc: "Que vous ayez une idée précise ou besoin de conseils, nous sommes là pour vous accompagner dans la création de votre tableau idéal. Réponse garantie en moins de 24 heures !",
    visualTitle: "🎨 Commandez maintenant",
    visualDesc: "Obtenez votre tableau personnalisé en quelques jours seulement",
    btnWhatsapp: "Commander sur WhatsApp"
  },

  // ─────────────────────────────────────────────────────────────
  // 🎨 LOGO WHATSAPP OFFICIEL (SVG path)
  // NE PAS MODIFIER sauf si vous savez ce que vous faites
  // ─────────────────────────────────────────────────────────────
  whatsappLogoSVG: `M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z`,

  // ─────────────────────────────────────────────────────────────
  // 📄 CONTENU DÉTAILLÉ DES PAGES INTERNES (ÉDITABLE ICI)
  // ─────────────────────────────────────────────────────────────
  // Pilote automatiquement materials.html, process.html et privacy.html
  // ─────────────────────────────────────────────────────────────
  pages: {

    // ═══════════════════════════════════════════════════════════
    // 1. PAGE MATÉRIAUX (materials.html)
    // ═══════════════════════════════════════════════════════════
    materials: {
      meta: {
        title: "Nos Matériaux Premium | Tableaux Muraux",
        description: "Des matériaux de qualité professionnelle pour des tableaux qui durent toute une vie : bâche premium brillante et Toile Canvas artistique sur cadres bois de Marrakech."
      },
      nav: {
        brandName: "Tableaux",
        brandExtension: " Muraux",
        linkProcess: "Notre Processus",
        linkGallery: "Galerie",
        linkReviews: "Avis",
        btnOrder: "Commander"
      },
      hero: {
        title: "Nos Matériaux Premium",
        subtitle: "Des matériaux de qualité professionnelle pour des tableaux qui durent toute une vie",
        breadcrumbHome: "Accueil",
        breadcrumbCurrent: "Nos Matériaux"
      },
      premium: {
        visual: "images/bache-premium.jpg",
        title: "bâche premium Brillante",
        subtitle: "La référence en matière d'impression grand format. <strong>Bâche premium</strong> de qualité professionnelle, reconnue mondialement pour la qualité exceptionnelle de ses supports d'impression numérique.",
        features: [
          {
            title: "Couleurs vibrantes et éclatantes",
            desc: "La finition brillante fait ressortir les couleurs avec une intensité exceptionnelle, idéale pour des visuels percutants."
          },
          {
            title: "Résistance",
            desc: "Protection contre le fading pour une durabilité exceptionnelle, adaptée à une exposition prolongée."
          },
          {
            title: "Qualité professionnelle",
            desc: "Support privilégié par les imprimeurs et les professionnels de la communication visuelle pour des impressions haut de gamme."
          },
          {
            title: "Facile à nettoyer",
            desc: "Surface lisse en PVC qui se nettoie d'un simple coup de chiffon humide, sans altération de l'impression."
          },
          {
            title: "Idéal pour les pièces modernes",
            desc: "Parfait pour les intérieurs contemporains, les bureaux, les commerces et les espaces d'exposition."
          }
        ]
      },
      canvas: {
        visual: "images/toile-canvas.jpg",
        title: "Toile Canvas Artistique",
        subtitle: "La toile canvas offre un rendu authentique et traditionnel, rappelant les grandes œuvres classiques. Parfaite pour créer une atmosphère chaleureuse et artistique.",
        features: [
          {
            title: "Texture naturelle du tissu",
            desc: "Toucher authentique qui rappelle les peintures traditionnelles"
          },
          {
            title: "Rendu artistique authentique",
            desc: "Aspect galerie d'art avec profondeur et relief"
          },
          {
            title: "Résistance au temps",
            desc: "Matériau noble qui se bonifie avec les années"
          },
          {
            title: "Montage sur châssis bois",
            desc: "Structure solide et stable pour une présentation parfaite"
          },
          {
            title: "Idéal pour les intérieurs classiques",
            desc: "Parfait pour les décors bohèmes, rustiques et traditionnels"
          }
        ]
      },
      comparison: {
        title: "Comparaison détaillée",
        subtitle: "Choisissez le matériau idéal pour votre projet",
        thFeature: "Caractéristique",
        thpremium: "Bâche premium brillante",
        thCanvas: "Canvas Artistique",
        row1: { name: "Finition", premium: "Brillante", canvas: "Mate texturée" },
        row2: { name: "Intensité des couleurs", premiumRating: "★★★★★", canvasRating: "★★★★☆" },
        row3: { name: "Résistance UV", premiumCheck: "✓", canvasCheck: "✓" },
        row4: { name: "Facilité d'entretien", premiumRating: "★★★★★", canvasRating: "★★★☆☆" },
        row5: { name: "Aspect traditionnel", premiumRating: "★★★☆☆", canvasRating: "★★★★★" },
        row6: { name: "Style moderne", premiumRating: "★★★★★", canvasRating: "★★★☆☆" },
        row7: { name: "Prix (taille standard)", premium: "À partir de 70 MAD", canvas: "À partir de 120 MAD" }
      },
      useCases: {
        title: "Quel matériau pour quelle pièce ?",
        subtitle: "Nos recommandations selon l'ambiance souhaitée",
        cardpremium: {
          visual: "images/hero-marrakech.jpg",
          icon: "✨",
          title: "Bâche premium brillante",
          desc: "Idéale pour les espaces modernes qui ont besoin d'éclat et de luminosité. La finition brillante capte la lumière et dynamise la pièce.",
          rooms: ["🛋️ Salon moderne", "🏢 Bureau", "🍽️ Salle à manger", "🏪 Commerce"]
        },
        cardCanvas: {
          visual: "images/detail_texture.jpg",
          icon: "🎨",
          title: "Canvas Artistique",
          desc: "Parfaite pour créer une atmosphère chaleureuse et authentique. La texture naturelle du canvas apporte du caractère et de l'élégance.",
          rooms: ["🛏️ Chambre", "📚 Bibliothèque", "🏡 Riad", "☕ Café"]
        }
      },
      frames: {
        title: "Nos Cadres en Bois",
        subtitle: "Fabriqués à la main par nos artisans de Marrakech",
        item1: { icon: "⬜", title: "Rectangulaire", desc: "Format classique et élégant" },
        item2: { icon: "⬛", title: "Carré", desc: "Moderne et équilibré" },
        item3: { icon: "📏", title: "Panoramique", desc: "Format large et impactant" },
        item4: { icon: "🎯", title: "Sur Mesure", desc: "Dimensions personnalisées" },
        item5: { icon: "🪵", title: "Bois Naturel", desc: "Finition brute authentique" },
        item6: { icon: "⚫", title: "Bois Noir", desc: "Élégance contemporaine" }
      },
      quality: {
        title: "Notre Garantie Qualité",
        subtitle: "Nous nous engageons sur la qualité de chaque tableau",
        item1: { icon: "🏆", title: "Matériaux Premium", desc: "Uniquement des matériaux de marques reconnues mondialement" },
        item2: { icon: "🔨", title: "Artisanat Local", desc: "Cadres fabriqués à la main par des artisans de Marrakech" },
        item3: { icon: "✅", title: "Contrôle Rigoureux", desc: "Chaque tableau inspecté avant expédition" },
        item4: { icon: "💯", title: "Satisfaction Garantie", desc: "Si vous n'êtes pas satisfait, nous trouvons une solution" }
      },
      cta: {
        title: "Choisissez votre matériau idéal",
        subtitle: "Contactez-nous pour discuter de votre projet et obtenir des conseils personnalisés",
        btnWhatsapp: "Demander conseil",
        btnGallery: "Voir la galerie →",
        whatsappMessage: "Bonjour Tableaux Muraux ! Je souhaite des conseils sur le choix du matériau pour mon tableau."
      },
      footer: {
        brandName: "Tableaux",
        brandExtension: " Muraux",
        desc: "Art mural artisanal, co-créé par IA et fabriqué à la main à Marrakech",
        copyright: "© 2026 Tableaux Muraux. Tous droits réservés."
      }
    },

    // ═══════════════════════════════════════════════════════════
    // 2. PAGE PROCESSUS (process.html)
    // ═══════════════════════════════════════════════════════════
    process: {
      meta: {
        title: "Notre Processus Créatif | Tableaux Muraux",
        description: "Découvrez notre processus créatif unique : co-création IA + artisanat marocain. De l'idée à l'œuvre d'art murale."
      },
      nav: {
        brandName: "Tableaux",
        brandExtension: " Muraux",
        linkProcess: "Notre Processus",
        linkMaterials: "Matériaux",
        linkGallery: "Galerie",
        btnOrder: "Commander"
      },
      hero: {
        title: "Notre Processus Créatif",
        subtitle: "De l'idée à l'œuvre d'art : comment nous créons des tableaux uniques alliant technologie de pointe et savoir-faire artisanal marocain",
        breadcrumbHome: "Accueil",
        breadcrumbCurrent: "Notre Processus"
      },
      step1: {
        number: "1",
        visual: "images/Co-Conception.jpg",
        title: "Co-Conception Numérique avec IA",
        desc: "Chaque œuvre commence par une collaboration unique entre l'intelligence créative humaine et les technologies de pointe en génération artistique. Nos artistes guident des modèles d'IA avancés pour créer des compositions originales.",
        features: [
          { icon: "🎨", title: "Direction artistique humaine", desc: "Nos artistes définissent le concept, le style et la palette de couleurs" },
          { icon: "🤖", title: "Génération par IA avancée", desc: "Utilisation de modèles de dernière génération (DALL-E, Midjourney, Stable Diffusion)" },
          { icon: "✨", title: "Itérations et raffinement", desc: "Plusieurs versions sont créées et affinées jusqu'à obtenir l'œuvre parfaite" },
          { icon: "🇲🇦", title: "Inspirations marocaines", desc: "Motifs, couleurs et thèmes inspirés de la richesse culturelle du Maroc" }
        ]
      },
      step2: {
        number: "2",
        visual: "images/Imprimante_ local1.jpg",
        title: "Impression Premium",
        desc: "Une fois l'œuvre validée, elle est imprimée sur des supports de qualité professionnelle. Nous utilisons exclusivement des matériaux haut de gamme pour garantir des couleurs éclatantes et une durabilité exceptionnelle.",
        features: [
          { icon: "✨", title: "bâche premium brillante", desc: "Qualité professionnelle avec couleurs vibrantes et résistance aux UV" },
          { icon: "🎨", title: "Toile canvas artistique", desc: "Texture traditionnelle pour un rendu authentique de galerie d'art" },
          { icon: "🖨️", title: "Impression haute résolution", desc: "Technologie d'impression de dernière génération pour une netteté parfaite" }
        ]
      },
      step3: {
        number: "3",
        visual: "images/Atelier_ menuiserie1.jpg",
        title: "Fabrication Artisanale",
        desc: "La touche finale est apportée par nos artisans de Marrakech. Chaque cadre est réalisé à la main avec un savoir-faire traditionnel, garantissant une qualité exceptionnelle et une attention aux détails incomparable.",
        features: [
          { icon: "🪵", title: "Bois massif sélectionné", desc: "Choix minutieux des meilleures essences de bois pour chaque cadre" },
          { icon: "🔨", title: "Fabrication à la main", desc: "Chaque cadre est assemblé et fini manuellement par nos artisans" },
          { icon: "📐", title: "Multiples formes disponibles", desc: "Rectangulaire, carré, panoramique ou sur mesure selon vos besoins" },
          { icon: "✅", title: "Contrôle qualité rigoureux", desc: "Chaque tableau est inspecté avant expédition pour garantir la perfection" }
        ]
      },
      transparency: {
        title: "Notre Engagement de Transparence",
        subtitle: "Nous croyons en l'honnêteté envers nos clients. Voici ce qui nous distingue.",
        goodTitle: "✅ Notre approche transparente",
        goodItems: [
          "Nous informons clairement que nos œuvres sont co-créées avec l'IA",
          "Nous expliquons en détail notre processus créatif",
          "Nous valorisons le travail artisanal humain (cadres, finitions)",
          "Nous utilisons des matériaux premium de marques reconnues",
          "Nous offrons un service client réactif et personnalisé",
          "Nous garantissons la qualité et la satisfaction client"
        ],
        badTitle: "❌ Ce que nous ne faisons PAS",
        badItems: [
          "Nous ne prétendons pas que nos œuvres sont 100% faites à la main",
          "Nous ne cachons pas l'utilisation de l'IA dans le processus créatif",
          "Nous ne vendons pas de simples impressions digitales sans valeur ajoutée",
          "Nous n'utilisons pas de matériaux de qualité inférieure",
          "Nous ne faisons pas de promesses que nous ne pouvons pas tenir",
          "Nous ne négligeons pas le service après-vente"
        ]
      },
      // ⚠️ Aucun compteur saisi à la main : stat1 (nombre d'œuvres) est dérivé
      //    de produits.length juste après la définition de CONTENU_SITE (fin de
      //    fichier). Les autres entrées sont des faits qualitatifs, pas des
      //    compteurs susceptibles de devenir faux à la prochaine insertion.
      stats: {
        stat1: { value: "", label: "Œuvres au catalogue" },
        stat2: { value: "Bâche & canvas", label: "Deux supports au choix" },
        stat3: { value: "Fait main", label: "Cadres bois fabriqués à l'atelier" },
        stat4: { value: "Marrakech", label: "Atelier et livraison locale" }
      },
      cta: {
        title: "Prêt à créer votre tableau unique ?",
        subtitle: "Contactez-nous sur WhatsApp pour discuter de votre projet et obtenir un devis personnalisé",
        btnWhatsapp: "Discuter sur WhatsApp",
        btnGallery: "Voir la galerie →",
        whatsappMessage: "Bonjour Tableaux Muraux ! Je souhaite discuter d'un projet de tableau personnalisé."
      },
      footer: {
        brandName: "Tableaux",
        brandExtension: " Muraux",
        desc: "Art mural artisanal, co-créé par IA et fabriqué à la main à Marrakech",
        copyright: "© 2026 Tableaux Muraux. Tous droits réservés."
      }
    },

    // ═══════════════════════════════════════════════════════════
    // 3. PAGE CONFIDENTIALITÉ (privacy.html)
    // ═══════════════════════════════════════════════════════════
    privacy: {
      meta: {
        title: "Politique de Confidentialité - Tableaux Muraux",
        description: "Politique de confidentialité de Tableaux Muraux - Art mural artisanal co-créé par IA et fabriqué à Marrakech"
      },
      nav: {
        brandName: "Tableaux Muraux Marrakech",
        linkHome: "Accueil",
        linkProcess: "Notre Processus",
        linkMaterials: "Matériaux",
        linkGallery: "Galerie",
        linkPrivacy: "Confidentialité"
      },
      header: {
        title: "Politique de Confidentialité",
        updateDate: "Dernière mise à jour : 19 août 2026"
      },
      intro: {
        title: "Introduction",
        text: "Chez <strong>Tableaux Muraux Marrakech</strong>, nous respectons votre vie privée et nous engageons à protéger vos données personnelles. Cette politique explique comment nous collectons, utilisons et protégeons vos informations lorsque vous visitez notre site, passez commande ou interagissez avec nous via WhatsApp et nos réseaux sociaux."
      },
      section1: {
        title: "1. Collecte des données",
        introText: "Tableaux Muraux Marrakech collecte les données personnelles que vous nous fournissez directement, notamment via WhatsApp, nos formulaires ou nos réseaux sociaux :",
        items: [
          "Nom et prénom",
          "Numéro de téléphone (WhatsApp)",
          "Adresse email (si fournie)",
          "Adresse de livraison (pour les commandes)",
          "Préférences et demandes spécifiques concernant vos tableaux",
          "Historique de nos échanges pour assurer un suivi personnalisé"
        ],
        paymentNote: "💳 Informations de paiement :",
        paymentText: "Nous ne stockons <strong>jamais</strong> vos informations bancaires. Les paiements sont traités de manière sécurisée par nos processeurs de paiement certifiés (virement bancaire, paiement à la livraison, ou plateformes sécurisées)."
      },
      section2: {
        title: "2. Utilisation des données",
        introText: "Vos données sont utilisées pour :",
        items: [
          "Traiter et expédier vos commandes de tableaux muraux",
          "Communiquer avec vous concernant vos commandes (suivi, livraison)",
          "Personnaliser vos créations selon vos préférences (dimensions, couleurs, style)",
          "Améliorer nos services et votre expérience client",
          "Vous envoyer des informations sur nos nouvelles collections (avec votre consentement)",
          "Répondre à vos questions via WhatsApp, email ou réseaux sociaux"
        ]
      },
      section3: {
        title: "3. Partage des données",
        introText: "<strong>Nous ne vendons jamais vos données personnelles.</strong> Nous pouvons les partager uniquement avec :",
        items: [
          "<strong>Nos prestataires de livraison</strong> (pour acheminer vos tableaux)",
          "<strong>Nos processeurs de paiement</strong> (uniquement pour finaliser les transactions)",
          "<strong>Les autorités compétentes</strong> si la loi l'exige"
        ]
      },
      section4: {
        title: "4. Transparence sur l'utilisation de l'IA",
        boxTitle: "🤖 Co-création artistique",
        boxIntro: "Chez Tableaux Muraux, nos œuvres sont le fruit d'une <strong>co-création entre intelligence artificielle et artisanat humain</strong> :",
        boxItems: [
          "<strong>Conception numérique :</strong> Nos artistes guident des modèles d'IA pour créer des compositions originales",
          "<strong>Impression premium :</strong> Sur bâche haute définition brillante ou toile canvas",
          "<strong>Fabrication artisanale :</strong> Cadres en bois réalisés à la main par nos artisans de Marrakech"
        ],
        boxNote: "Les données que vous nous fournissez pour personnaliser vos œuvres (thèmes, couleurs, dimensions) sont utilisées <strong>uniquement</strong> pour guider ce processus créatif et ne sont jamais partagées avec des tiers à des fins d'entraînement d'IA."
      },
      section5: {
        title: "5. Vos droits (RGPD)",
        introText: "Conformément au Règlement Général sur la Protection des Données (RGPD), vous disposez des droits suivants :",
        items: [
          "<strong>Droit d'accès</strong> à vos données personnelles",
          "<strong>Droit de rectification</strong> des données inexactes",
          "<strong>Droit à l'effacement</strong> (\"droit à l'oubli\")",
          "<strong>Droit à la portabilité</strong> de vos données",
          "<strong>Droit d'opposition</strong> au traitement de vos données",
          "<strong>Droit de retirer votre consentement</strong> à tout moment"
        ],
        contactNote: "Pour exercer ces droits, contactez-nous simplement via WhatsApp. Nous répondrons dans un délai de 30 jours maximum."
      },
      section6: {
        title: "6. Conservation des données",
        introText: "Nous conservons vos données personnelles :",
        items: [
          "<strong>Données de commande :</strong> 3 ans (obligation comptable)",
          "<strong>Échanges WhatsApp :</strong> Aussi longtemps que nécessaire pour le suivi client",
          "<strong>Inscriptions marketing :</strong> Jusqu'à votre désinscription"
        ]
      },
      section7: {
        title: "7. Cookies et traceurs",
        text: "Notre site utilise uniquement des cookies essentiels au fonctionnement (préférences de langue, filtres). Nous n'utilisons pas de cookies publicitaires ni de traceurs tiers sans votre consentement explicite."
      },
      section8: {
        title: "8. Sécurité des données",
        introText: "Nous mettons en œuvre des mesures techniques et organisationnelles appropriées pour protéger vos données :",
        items: [
          "Communication HTTPS sécurisée",
          "Accès restreint aux données sensibles",
          "Formation de notre équipe sur la protection des données"
        ]
      },
      section9: {
        title: "9. Modifications de cette politique",
        text: "Nous nous réservons le droit de mettre à jour cette politique. Toute modification sera publiée sur cette page avec une nouvelle date de mise à jour. Nous vous encourageons à la consulter régulièrement."
      },
      contactBox: {
        title: "📞 Nous contacter",
        text: "Pour toute question concernant cette politique de confidentialité ou vos données personnelles :",
        whatsappLabel: "WhatsApp",
        instagramLabel: "Instagram",
        facebookLabel: "Facebook",
        pinterestLabel: "Pinterest",
        address: "📍 Adresse : Marrakech, Maroc",
        whatsappMessage: "Bonjour Tableaux Muraux ! J'ai une question concernant la politique de confidentialité."
      },
      cta: {
        btnGallery: "Voir la galerie →"
      },
      footer: {
        copyright: "© 2026 Tableaux Muraux - Art mural artisanal co-créé par IA",
        tagline: "Conçu et fabriqué avec ❤️ à Marrakech"
      }
    },
  }
};

// Export universel pour garantir l'accès direct et via window
if (typeof window !== 'undefined') {
  window.CONTENU_SITE = CONTENU_SITE;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CONTENU_SITE;
}

// ─────────────────────────────────────────────────────────────
// 📊 STATISTIQUES DÉRIVÉES — jamais saisies à la main
// Le nombre d'œuvres suit le catalogue : il ne peut pas devenir faux
// à la 54ᵉ insertion. Toute stat chiffrée doit passer par ici.
// ─────────────────────────────────────────────────────────────
if (typeof CONTENU_SITE !== 'undefined' && CONTENU_SITE.pages &&
    CONTENU_SITE.pages.process && CONTENU_SITE.pages.process.stats) {
  var statsProcess = CONTENU_SITE.pages.process.stats;
  if (statsProcess.stat1) statsProcess.stat1.value = String(CONTENU_SITE.produits.length);
}
