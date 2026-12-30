// Contenu éditorial enrichi pour les fiches de figures (biographie,
// chronologie, liens). Contrairement à data/figures.ts (métadonnées pour
// les 100+ figures), ce fichier n'est rempli qu'au fur et à mesure —
// seules les figures ayant une entrée ici affichent les sections
// Biographie / Chronologie / Que dit l'Église / Figures liées.
//
// Règle éditoriale : toujours distinguer les trois niveaux de vérité.
// - Fait biblique : porte son renvoi de verset (`ref`).
// - Tradition chrétienne : attribuée (« selon la tradition », « Eusèbe rapporte »).
// - Hypothèse historique : formulée comme telle (« sans doute », « les historiens datent »).

export interface Repere {
  label: string;
  value: string;
}

export type BiographySegment =
  | { type: 'text'; text: string }
  | { type: 'ref'; ref: ScriptureRef };

export interface ScriptureRef {
  bookId: string;
  chapter: number;
  verseStart: number;
  verseEnd?: number;
  display: string;
}

export interface TimelineEntry {
  dateLabel: string;
  text: string;
  /** Lieu de l'étape (id dans `places`), pour le retrouver dans la section Lieux. */
  placeId?: string;
}

/** Lieu de vie d'une figure, dans l'ordre de son parcours. */
export interface FigurePlace {
  id: string;
  name: string;
  region: string;
  /** Moment de la vie lié au lieu : « Naissance », « Ministère »… */
  role: string;
  lat: number;
  lng: number;
}

export interface RelatedFigure {
  figureId: string;
  relation: string;
}

export interface ChurchTeaching {
  text: string;
  // ids référençant data/councils.ts
  councilIds: string[];
}

/** Source ayant servi à rédiger la section Vie, en plus du texte biblique. */
export interface FigureSource {
  title: string;
  url?: string;
  /** Ce que la source a apporté (ex. « traditions »). */
  note?: string;
}

export interface FigureDetail {
  alternateNames?: string;
  reperes?: Repere[];
  biography?: BiographySegment[][];
  sources?: FigureSource[];
  timeline?: TimelineEntry[];
  regionLabel?: string;
  locationsSummary?: string;
  places?: FigurePlace[];
  churchTeaching?: ChurchTeaching;
  relatedFigures?: RelatedFigure[];
}

function text(t: string): BiographySegment {
  return { type: 'text', text: t };
}

function ref(display: string, bookId: string, chapter: number, verseStart: number, verseEnd?: number): BiographySegment {
  return { type: 'ref', ref: { display, bookId, chapter, verseStart, verseEnd } };
}

export const figureDetails: Record<string, FigureDetail> = {
  jesus: {
    alternateNames: 'Yeshua bar Yosef · Ἰησοῦς Χριστός · Iesus Christus',
    reperes: [
      { label: 'Période', value: '1er siècle, Palestine romaine' },
      { label: 'Naissance', value: 'Bethléem, entre 7 et 4 av. J.-C.' },
      { label: 'Mort', value: "Jérusalem, vers l'an 30 ou 33" },
      { label: 'Tribu', value: 'Juda, lignée de David' },
      { label: 'Fête liturgique', value: 'Noël · Pâques' },
      {
        label: 'Prononciation',
        value: 'je-zü kri (français) · yeh-SHOO-ah (hébreu reconstitué)'
      },
      {
        label: 'Nom',
        value: "Jésus, du grec Iēsous, transcription de l'hébreu Yeshua, « YHWH sauve »"
      },
      {
        label: 'Titre',
        value: "Christ, du grec Christos, « l'Oint », traduction du messie hébreu Mashiach"
      },
      { label: 'Occurrences', value: '1200+ versets liés' }
    ],
    biography: [
      [
        text(
          "Jésus naît à Bethléem, en Judée, d'une mère vierge, Marie, épouse de Joseph le charpentier. Son enfance se déroule à Nazareth, en Galilée, dans une famille juive pratiquante."
        )
      ],
      [
        text(
          "Vers l'âge de trente ans, il reçoit le baptême de Jean au Jourdain, puis commence une prédication publique, dont la durée, déduite de l'évangile de Jean, est estimée à trois ans environ "
        ),
        ref('Lc 3, 21-23', 'lc', 3, 21, 23),
        text(
          '. Il enseigne dans les synagogues, rassemble douze apôtres, et accomplit des guérisons et des miracles rapportés dans les quatre Évangiles.'
        )
      ],
      [
        text(
          'Arrêté à Jérusalem après la Cène, il est condamné et crucifié sous le préfet romain Ponce Pilate '
        ),
        ref('Mt 27, 11-26', 'mt', 27, 11, 26),
        text('. Les Évangiles rapportent sa résurrection le troisième jour, puis son ascension quarante jours plus tard '),
        ref('Ac 1, 9-11', 'ac', 1, 9, 11),
        text('.')
      ]
    ],
    timeline: [
      {
        dateLabel: 'Entre 7 et 4 av. J.-C.',
        text: "Naissance à Bethléem sous le règne d'Hérode le Grand.",
        placeId: 'bethleem'
      },
      {
        dateLabel: "Vers l'an 12",
        text: 'Jésus au Temple de Jérusalem parmi les docteurs de la Loi.',
        placeId: 'jerusalem'
      },
      {
        dateLabel: "Vers l'an 28",
        text: 'Baptême au Jourdain par Jean-Baptiste ; début de la vie publique.',
        placeId: 'jourdain'
      },
      {
        dateLabel: '28 – 30',
        text: 'Prédication en Galilée, appel des douze apôtres, guérisons et miracles.',
        placeId: 'galilee'
      },
      { dateLabel: "An 30 ou 33", text: 'Passion, crucifixion et résurrection à Jérusalem.', placeId: 'jerusalem' }
    ],
    regionLabel: 'Galilée & Judée',
    locationsSummary:
      'Naissance à Bethléem, enfance à Nazareth, ministère public autour du lac de Galilée, mort et résurrection à Jérusalem.',
    places: [
      { id: 'bethleem', name: 'Bethléem', region: 'Judée', role: 'Naissance', lat: 31.7054, lng: 35.2024 },
      { id: 'nazareth', name: 'Nazareth', region: 'Galilée', role: 'Enfance', lat: 32.7021, lng: 35.2978 },
      { id: 'galilee', name: 'Lac de Galilée', region: 'Galilée', role: 'Ministère', lat: 32.8, lng: 35.59 },
      { id: 'jourdain', name: 'Jourdain', region: 'Judée', role: 'Baptême', lat: 31.837, lng: 35.547 },
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Passion', lat: 31.7683, lng: 35.2137 }
    ],
    churchTeaching: {
      text: "Le concile de Nicée (325) puis celui de Chalcédoine (451) confessent le Christ vrai Dieu et vrai homme, une seule personne en deux natures. Cette formulation demeure la référence commune des Églises catholique, orthodoxe et protestantes.",
      councilIds: ['nicee-325', 'chalcedoine-451']
    },
    relatedFigures: [
      { figureId: 'mary', relation: 'Mère' },
      { figureId: 'joseph-epoux-marie', relation: 'Père légal' },
      { figureId: 'david', relation: 'Ancêtre royal' },
      { figureId: 'jean-baptiste', relation: 'Précurseur' }
    ]
  },

  mary: {
    alternateNames: 'Μαρία / Μαριάμ (Maria/Mariam) · hébreu Miryam · Theotokos, « Mère de Dieu », dans la tradition conciliaire',
    reperes: [
      { label: 'Période', value: '1er siècle av. J.-C. – 1er siècle apr. J.-C.' },
      { label: 'Origine', value: 'Nazareth, Galilée, tribu de Juda, lignée de David' },
      { label: 'Parents', value: 'Anne et Joachim, selon la tradition (non bibliques)' },
      { label: 'Époux', value: 'Joseph, charpentier de Nazareth' },
      { label: 'Fils', value: 'Jésus' },
      {
        label: 'Fêtes liturgiques',
        value: 'Annonciation (25 mars) · Assomption (15 août) · Immaculée Conception (8 déc.)'
      },
      { label: 'Nom', value: "hébreu Miryam, sens discuté (« bien-aimée » ou « celle qui élève »)" },
      { label: 'Occurrences', value: '51 versets liés' }
    ],
    biography: [
      [
        text(
          "Jeune fille de Nazareth, en Galilée, fiancée à Joseph, Marie reçoit la visite de l'ange Gabriel qui lui annonce qu'elle concevra un fils par l'action de l'Esprit Saint et qu'il sera appelé Fils du Très-Haut "
        ),
        ref('Lc 1, 26-38', 'lc', 1, 26, 38),
        text('. Elle répond par son assentiment : « Qu\'il me soit fait selon ta parole. »')
      ],
      [
        text('Elle rend visite à sa parente Élisabeth, elle-même enceinte de Jean-Baptiste, et prononce le cantique du Magnificat '),
        ref('Lc 1, 39-56', 'lc', 1, 39, 56),
        text('. Elle met au monde Jésus à Bethléem, où elle et Joseph se sont rendus pour un recensement '),
        ref('Lc 2, 1-7', 'lc', 2, 1, 7),
        text('.')
      ],
      [
        text(
          "Les Évangiles la montrent encore présentant l'enfant au Temple, fuyant en Égypte pour échapper à Hérode, présente aux noces de Cana, puis debout au pied de la croix, où Jésus mourant la confie au disciple Jean "
        ),
        ref('Jn 19, 25-27', 'jn', 19, 25, 27),
        text(". Elle est enfin mentionnée priant avec les apôtres à Jérusalem dans l'attente de la Pentecôte "),
        ref('Ac 1, 14', 'ac', 1, 14),
        text('.')
      ],
      [
        text(
          'La Bible ne dit rien de la fin de sa vie. Une tradition largement répandue au début du Ve siècle situe sa mort à Jérusalem et sa sépulture à Gethsémani : en 451, l\'évêque Juvénal de Jérusalem atteste la présence de son tombeau et invoque une tradition ancienne selon laquelle son corps a été élevé au ciel. Une autre tradition, moins solidement appuyée, place sa mort à Éphèse.'
        )
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « The Blessed Virgin Mary »',
        url: 'https://www.newadvent.org/cathen/15464b.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: '1er siècle av. J.-C.', text: 'Naissance à Nazareth (tradition liturgique : 8 septembre).', placeId: 'nazareth' },
      { dateLabel: 'Fiançailles', text: "Annonciation de l'ange Gabriel, conception virginale de Jésus.", placeId: 'nazareth' },
      { dateLabel: 'Visitation', text: 'Rencontre avec Élisabeth, chant du Magnificat.', placeId: 'ain-karim' },
      { dateLabel: 'Entre 7 et 4 av. J.-C.', text: 'Naissance de Jésus à Bethléem.', placeId: 'bethleem' },
      { dateLabel: 'Vie publique de Jésus', text: 'Présente aux noces de Cana.', placeId: 'cana' },
      { dateLabel: "An 30 ou 33", text: 'Présente au pied de la croix, confiée au disciple Jean.', placeId: 'jerusalem' },
      { dateLabel: "Après l'Ascension", text: 'Prie avec les apôtres à Jérusalem avant la Pentecôte.', placeId: 'jerusalem' }
    ],
    regionLabel: 'Nazareth, Bethléem, Jérusalem',
    locationsSummary:
      "Vit à Nazareth en Galilée, se rend à Bethléem pour la naissance de Jésus, puis à Jérusalem où elle l'accompagne jusqu'à la croix.",
    places: [
      { id: 'nazareth', name: 'Nazareth', region: 'Galilée', role: 'Annonciation', lat: 32.7021, lng: 35.2978 },
      { id: 'ain-karim', name: 'Aïn Karim', region: 'Judée', role: 'Visitation', lat: 31.7656, lng: 35.1623 },
      { id: 'bethleem', name: 'Bethléem', region: 'Judée', role: 'Nativité', lat: 31.7054, lng: 35.2024 },
      { id: 'cana', name: 'Cana', region: 'Galilée', role: 'Noces', lat: 32.7468, lng: 35.3394 },
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Passion', lat: 31.7683, lng: 35.2137 }
    ],
    churchTeaching: {
      text: "Le concile d'Éphèse (431) a défini que Marie est véritablement Theotokos, « Mère de Dieu », puisqu'elle a enfanté celui qui est vrai Dieu et vrai homme dès sa conception. L'Église catholique lui reconnaît en outre les dogmes de l'Immaculée Conception (1854) et de l'Assomption (1950), et la vénère comme modèle de foi (Catéchisme § 963-975).",
      councilIds: ['ephese-431']
    },
    relatedFigures: [
      { figureId: 'jesus', relation: 'Fils' },
      { figureId: 'joseph-epoux-marie', relation: 'Époux' },
      { figureId: 'jean-apotre', relation: 'A reçu sa garde' },
      { figureId: 'elizabeth', relation: 'Cousine' }
    ]
  },

  pierre: {
    alternateNames: 'Σίμων Πέτρος (Simon Pierre) · hébreu Shimon · surnommé Képhas puis Pierre, « rocher » (Jn 1, 42)',
    reperes: [
      { label: 'Période', value: '1er siècle, Galilée puis Rome' },
      { label: 'Origine', value: 'Bethsaïde puis Capharnaüm, pêcheur sur le lac de Galilée' },
      { label: 'Frère', value: 'André' },
      { label: 'Rôle', value: 'Chef des Douze apôtres, premier évêque de Rome selon la tradition' },
      { label: 'Mort', value: 'Martyrisé à Rome sous Néron, vers 64-67' },
      { label: 'Fête liturgique', value: '29 juin (avec saint Paul)' },
      { label: 'Nom', value: "Képhas (araméen, « pierre ») traduit en grec par Pétros" },
      { label: 'Occurrences', value: '195 versets liés' }
    ],
    biography: [
      [
        text(
          "Pêcheur du lac de Galilée, Simon est appelé par Jésus avec son frère André et reçoit de lui le surnom de Képhas, « pierre » "
        ),
        ref('Jn 1, 42', 'jn', 1, 42),
        text(
          '. À Césarée de Philippe, lorsqu\'il confesse Jésus comme « le Christ, le Fils du Dieu vivant », Jésus lui répond qu\'il bâtira son Église sur cette pierre et lui donnera les clés du royaume des cieux '
        ),
        ref('Mt 16, 16-19', 'mt', 16, 16, 19),
        text('.')
      ],
      [
        text(
          "Figure impulsive et parfois défaillante, il renie trois fois Jésus la nuit de son arrestation avant de pleurer amèrement "
        ),
        ref('Lc 22, 54-62', 'lc', 22, 54, 62),
        text(". Il est néanmoins celui à qui Jésus ressuscité confie par trois fois le soin de « paître ses brebis » "),
        ref('Jn 21, 15-17', 'jn', 21, 15, 17),
        text('.')
      ],
      [
        text(
          "Après la Pentecôte, il devient le porte-parole des apôtres et le chef de la première communauté chrétienne de Jérusalem, prononçant le premier discours public de l'Église naissante "
        ),
        ref('Ac 2, 14-41', 'ac', 2, 14, 41),
        text(
          ". Selon la tradition chrétienne ancienne, il finit sa vie à Rome, où il est martyrisé sous l'empereur Néron, crucifié la tête en bas à sa propre demande."
        )
      ],
      [
        text(
          'Fils de Jona, Simon est marié et vit à Capharnaüm, où Jésus guérit sa belle-mère '
        ),
        ref('Mt 8, 14-15', 'mt', 8, 14, 15),
        text('. Sous Hérode Agrippa Ier, il est emprisonné à Jérusalem puis délivré '),
        ref('Ac 12, 3-17', 'ac', 12, 3, 17),
        text(', et il prend la parole au concile des apôtres '),
        ref('Ac 15, 7-11', 'ac', 15, 7, 11),
        text(
          '. Selon la tradition, il travaille longuement à Antioche, et Marc met par écrit à Rome ce qu\'il y a prêché, d\'après le témoignage de Papias et de Clément d\'Alexandrie. Clément d\'Alexandrie rapporte aussi que sa femme mourut martyre.'
        )
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « St. Peter, Prince of the Apostles »',
        url: 'https://www.newadvent.org/cathen/11744a.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: "Vers l'an 28", text: 'Appel au bord du lac de Galilée, avec André.', placeId: 'lac-galilee' },
      { dateLabel: 'Vie publique', text: 'Confession de foi à Césarée de Philippe, promesse des clés du royaume.', placeId: 'cesaree-philippe' },
      { dateLabel: "An 30 ou 33", text: 'Triple reniement de Jésus la nuit de son arrestation.', placeId: 'jerusalem' },
      { dateLabel: 'Pâques', text: 'Triple mission de « paître les brebis » du Christ ressuscité.', placeId: 'lac-galilee' },
      { dateLabel: "An 30 ou 33", text: 'Discours de la Pentecôte, environ trois mille personnes baptisées.', placeId: 'jerusalem' },
      { dateLabel: '64 – 67', text: 'Martyre à Rome sous Néron, selon la tradition ancienne.', placeId: 'rome' }
    ],
    regionLabel: 'Galilée, Jérusalem, Rome',
    locationsSummary:
      "Pêcheur à Capharnaüm, il devient chef de la communauté de Jérusalem puis, selon la tradition, évêque de Rome, où il est martyrisé.",
    places: [
      { id: 'lac-galilee', name: 'Lac de Galilée', region: 'Galilée', role: 'Appel', lat: 32.8, lng: 35.59 },
      { id: 'cesaree-philippe', name: 'Césarée de Philippe', region: 'Gaulanitide', role: 'Confession', lat: 33.2486, lng: 35.6943 },
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Pentecôte', lat: 31.7683, lng: 35.2137 },
      { id: 'rome', name: 'Rome', region: 'Italie', role: 'Martyre', lat: 41.8925, lng: 12.4853 }
    ],
    churchTeaching: {
      text: "L'Église catholique voit en Pierre le premier des apôtres et le premier évêque de Rome, fondement visible de l'unité de l'Église, dont les papes se succèdent comme successeurs (Catéchisme § 880-882). Le concile Vatican I (1870) a défini la primauté et l'infaillibilité du successeur de Pierre dans l'exercice de sa charge de pasteur suprême.",
      councilIds: ['vatican-1-1870']
    },
    relatedFigures: [
      { figureId: 'jesus', relation: 'Maître' },
      { figureId: 'andre', relation: 'Frère' },
      { figureId: 'paul', relation: 'Co-apôtre à Rome' },
      { figureId: 'jean-apotre', relation: 'Compagnon apôtre' }
    ]
  },

  paul: {
    alternateNames: 'Σαῦλος / Παῦλος (Saul / Paulus) · hébreu Shaoul · nom romain Paulus adopté après sa conversion',
    reperes: [
      { label: 'Période', value: '1er siècle, Méditerranée orientale' },
      { label: 'Origine', value: 'Tarse de Cilicie, citoyen romain de naissance' },
      { label: 'Formation', value: 'Pharisien, formé auprès du rabbin Gamaliel à Jérusalem' },
      { label: 'Métier', value: 'Fabricant de tentes' },
      { label: 'Ministère', value: 'Trois grands voyages missionnaires autour de la Méditerranée' },
      { label: 'Mort', value: 'Décapité à Rome sous Néron, selon la tradition' },
      { label: 'Fête liturgique', value: '29 juin (avec saint Pierre) · Conversion, 25 janvier' },
      { label: 'Occurrences', value: '235 versets liés · auteur de treize épîtres' }
    ],
    biography: [
      [
        text(
          "Né à Tarse de Cilicie, citoyen romain et juif pharisien formé à Jérusalem, Saul persécute d'abord activement les premiers chrétiens, assistant notamment à la lapidation d'Étienne "
        ),
        ref('Ac 7, 58', 'ac', 7, 58),
        text('. Sur la route de Damas, il est terrassé par une lumière et entend la voix du Christ ressuscité '),
        ref('Ac 9, 1-9', 'ac', 9, 1, 9),
        text('.')
      ],
      [
        text(
          "Baptisé par Ananias à Damas, il devient l'un des plus ardents prédicateurs de l'Évangile, entreprenant, avec Barnabas puis Silas et Timothée, trois grands voyages missionnaires qui le mènent à travers l'Asie Mineure, la Grèce et jusqu'à Rome "
        ),
        ref('Ac 13, 1-3', 'ac', 13, 1, 3),
        text(', fondant de nombreuses communautés.')
      ],
      [
        text(
          "Ses lettres aux Églises qu'il a fondées ou visitées développent la théologie du salut par la foi au Christ "
        ),
        ref('Rm 3, 21-26', 'rm', 3, 21, 26),
        text(
          ". Arrêté à Jérusalem puis transféré à Rome après avoir fait appel à César, il y est, selon la tradition, décapité sous l'empereur Néron."
        )
      ],
      [
        text('Il hérite la citoyenneté romaine de son père '),
        ref('Ac 22, 28', 'ac', 22, 28),
        text(' et projette de se rendre en Espagne '),
        ref('Rm 15, 24', 'rm', 15, 24),
        text(
          ', voyage que Clément de Rome et le Canon de Muratori rendent probable. La tradition ancienne situe son martyre aux Eaux Salviennes, aujourd\'hui Tre Fontane, près de Rome, et sa sépulture sur la voie d\'Ostie, à l\'emplacement de la basilique Saint-Paul-hors-les-Murs.'
        )
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « St. Paul »',
        url: 'https://www.newadvent.org/cathen/11567b.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: 'Jeunesse', text: 'Formation pharisienne à Jérusalem auprès de Gamaliel.', placeId: 'jerusalem' },
      { dateLabel: '34 – 36', text: 'Persécution des chrétiens, puis conversion sur le chemin de Damas.', placeId: 'damas' },
      { dateLabel: '46 – 48', text: 'Premier voyage missionnaire, avec Barnabas, à Chypre et en Asie Mineure.', placeId: 'chypre' },
      { dateLabel: '49', text: "Concile de Jérusalem sur l'admission des non-Juifs dans l'Église.", placeId: 'jerusalem' },
      { dateLabel: '49 – 52', text: 'Deuxième voyage missionnaire, jusqu\'en Grèce (Corinthe, Athènes).', placeId: 'corinthe' },
      { dateLabel: '53 – 57', text: 'Troisième voyage, séjour prolongé à Éphèse.', placeId: 'ephese' },
      { dateLabel: '60 – 62', text: 'Arrêté à Jérusalem, transféré à Rome après avoir fait appel à César.', placeId: 'jerusalem' },
      { dateLabel: '64 – 67', text: 'Martyre à Rome sous Néron, selon la tradition ancienne.', placeId: 'rome' }
    ],
    regionLabel: 'Tarse, Jérusalem, Asie Mineure, Grèce, Rome',
    locationsSummary:
      "Né à Tarse de Cilicie, formé à Jérusalem, il parcourt l'Asie Mineure et la Grèce lors de trois voyages missionnaires avant d'être martyrisé à Rome.",
    places: [
      { id: 'tarse', name: 'Tarse', region: 'Cilicie', role: 'Naissance', lat: 36.9177, lng: 34.8928 },
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Formation', lat: 31.7683, lng: 35.2137 },
      { id: 'damas', name: 'Damas', region: 'Syrie', role: 'Conversion', lat: 33.5138, lng: 36.2765 },
      { id: 'chypre', name: 'Salamine', region: 'Chypre', role: 'Mission', lat: 35.1847, lng: 33.9006 },
      { id: 'athenes', name: 'Athènes', region: 'Achaïe', role: 'Aréopage', lat: 37.9715, lng: 23.7257 },
      { id: 'corinthe', name: 'Corinthe', region: 'Achaïe', role: 'Mission', lat: 37.9056, lng: 22.8789 },
      { id: 'ephese', name: 'Éphèse', region: 'Asie', role: 'Mission', lat: 37.9411, lng: 27.3419 },
      { id: 'rome', name: 'Rome', region: 'Italie', role: 'Martyre', lat: 41.8925, lng: 12.4853 }
    ],
    churchTeaching: {
      text: "L'Église honore en Paul l'« apôtre des nations », dont la théologie de la justification par la foi structure une grande partie de l'enseignement du Nouveau Testament (Catéchisme § 1987-1995). Il est fêté conjointement avec Pierre le 29 juin, les deux étant regardés comme les fondateurs, par leur prédication et leur martyre, de l'Église de Rome.",
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'pierre', relation: 'Co-apôtre à Rome' },
      { figureId: 'barnabas', relation: 'Compagnon de mission' },
      { figureId: 'etienne', relation: 'Témoin de son martyre avant sa conversion' },
      { figureId: 'timothee', relation: 'Disciple et collaborateur' }
    ]
  },

  'jean-baptiste': {
    alternateNames: "Ἰωάννης (Iōannēs), du hébreu Yohanan, « YHWH fait grâce »",
    reperes: [
      { label: 'Période', value: '1er siècle av. J.-C. – 1er siècle apr. J.-C.' },
      { label: 'Parents', value: 'Zacharie, prêtre, et Élisabeth, parente de Marie' },
      { label: 'Naissance', value: "Annoncée par l'ange Gabriel" },
      { label: 'Ministère', value: 'Prédication et baptême près du Jourdain' },
      { label: 'Mort', value: "Décapité sur ordre d'Hérode Antipas" },
      { label: 'Fête liturgique', value: 'Nativité, 24 juin · Martyre, 29 août' },
      { label: 'Occurrences', value: '93 versets liés' }
    ],
    biography: [
      [
        text(
          "Fils de Zacharie, prêtre du Temple, et d'Élisabeth, sa naissance est annoncée par l'ange Gabriel ; elle survient six mois avant celle de Jésus, et Marie, parente d'Élisabeth, vient alors lui rendre visite "
        ),
        ref('Lc 1, 39-45', 'lc', 1, 39, 45),
        text('.')
      ],
      [
        text(
          "Devenu adulte, Jean mène une vie austère dans le désert de Judée et prêche la conversion en annonçant la venue imminente du Messie "
        ),
        ref('Mt 3, 1-6', 'mt', 3, 1, 6),
        text(". Il baptise dans le Jourdain, y compris Jésus lui-même "),
        ref('Mt 3, 13-17', 'mt', 3, 13, 17),
        text('.')
      ],
      [
        text(
          "Sa dénonciation publique du mariage illégitime d'Hérode Antipas avec Hérodiade lui vaut d'être emprisonné puis décapité "
        ),
        ref('Mc 6, 17-29', 'mc', 6, 17, 29),
        text(
          '. Jésus dira de lui qu\'« il n\'y a pas de plus grand que Jean parmi les enfants des femmes » '
        ),
        ref('Lc 7, 28', 'lc', 7, 28),
        text('.')
      ],
      [
        text('Son père appartient à la classe sacerdotale d\'Abia '),
        ref('Lc 1, 5', 'lc', 1, 5),
        text(
          ', et une tradition attestée avant les croisades situe sa naissance à Aïn Karim, à quelques kilomètres de Jérusalem. L\'historien juif Flavius Josèphe confirme sa popularité, situe sa mort dans la forteresse de Machéronte et donne le nom de Salomé à la fille d\'Hérodiade. Il rapporte aussi que les Juifs virent dans la défaite d\'Hérode face à Arétas, le père de sa première épouse répudiée, un châtiment divin de cette exécution. Après sa mort, ses disciples viennent prendre son corps et le déposent dans un tombeau '
        ),
        ref('Mc 6, 29', 'mc', 6, 29),
        text('.')
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « St. John the Baptist »',
        url: 'https://www.newadvent.org/cathen/08486b.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: 'Vers 6 av. J.-C.', text: 'Naissance à Zacharie et Élisabeth, six mois avant Jésus.', placeId: 'ain-karim' },
      { dateLabel: 'Vie publique', text: 'Prédication et baptême de conversion dans le désert de Judée.', placeId: 'desert-judee' },
      { dateLabel: "Vers l'an 28", text: 'Baptême de Jésus au Jourdain.', placeId: 'jourdain' },
      { dateLabel: 'Emprisonnement', text: "Arrêté pour avoir dénoncé le mariage d'Hérode Antipas.", placeId: 'macheronte' },
      { dateLabel: '29 – 30', text: "Décapité lors d'un banquet d'Hérode.", placeId: 'macheronte' }
    ],
    regionLabel: 'Désert de Judée, vallée du Jourdain',
    locationsSummary:
      "Naît près de Jérusalem, prêche et baptise dans le désert de Judée et la vallée du Jourdain ; emprisonné puis exécuté à la forteresse de Machéronte.",
    places: [
      { id: 'ain-karim', name: 'Aïn Karim', region: 'Judée', role: 'Naissance', lat: 31.7656, lng: 35.1623 },
      { id: 'desert-judee', name: 'Désert de Judée', region: 'Judée', role: 'Prédication', lat: 31.62, lng: 35.32 },
      { id: 'jourdain', name: 'Jourdain', region: 'Vallée du Jourdain', role: 'Baptême', lat: 31.837, lng: 35.547 },
      { id: 'macheronte', name: 'Machéronte', region: 'Pérée', role: 'Martyre', lat: 31.5603, lng: 35.6253 }
    ],
    churchTeaching: {
      text: "L'Église reconnaît en Jean-Baptiste le dernier des prophètes de l'Ancienne Alliance et le précurseur direct du Christ, appelé à « préparer le chemin du Seigneur » (Catéchisme § 523). Sa naissance et son martyre sont célébrés comme deux fêtes liturgiques distinctes.",
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'jesus', relation: 'A baptisé' },
      { figureId: 'elizabeth', relation: 'Mère' },
      { figureId: 'mary', relation: 'Cousine de sa mère' },
      { figureId: 'elijah', relation: 'Figure annoncée par sa venue' }
    ]
  },

  'jean-apotre': {
    alternateNames:
      "Ἰωάννης (Iōannēs) · fils de Zébédée, frère de Jacques · surnommé « le disciple que Jésus aimait » (Jn 13, 23)",
    reperes: [
      { label: 'Période', value: '1er siècle, Galilée puis Éphèse' },
      { label: 'Origine', value: 'Pêcheur du lac de Galilée, fils de Zébédée' },
      { label: 'Frère', value: "Jacques (fils de Zébédée), surnommés « fils du tonnerre »" },
      { label: 'Rôle', value: 'Un des Douze, cercle restreint avec Pierre et Jacques' },
      { label: 'Œuvres attribuées', value: "Le quatrième Évangile, trois épîtres, l'Apocalypse" },
      { label: 'Fête liturgique', value: '27 décembre' },
      { label: 'Occurrences', value: '137 versets liés' }
    ],
    biography: [
      [
        text(
          "Pêcheur sur le lac de Galilée avec son frère Jacques, Jean est appelé par Jésus alors qu'il répare ses filets "
        ),
        ref('Mc 1, 19-20', 'mc', 1, 19, 20),
        text('. Avec Pierre et Jacques, il forme le cercle restreint des apôtres présents à la Transfiguration.')
      ],
      [
        text(
          "La tradition l'identifie au « disciple que Jésus aimait », que l'évangile de Jean ne nomme jamais : présent à la Cène et au pied de la croix, ce disciple reçoit de Jésus mourant la garde de sa mère Marie "
        ),
        ref('Jn 19, 26-27', 'jn', 19, 26, 27),
        text('. Ce même disciple court avec Pierre au tombeau vide, le matin de Pâques, et y arrive le premier '),
        ref('Jn 20, 2-8', 'jn', 20, 2, 8),
        text('.')
      ],
      [
        text(
          "Dans les Actes, il apparaît aux côtés de Pierre dans les premiers temps de l'Église à Jérusalem "
        ),
        ref('Ac 3, 1', 'ac', 3, 1),
        text(
          ". La tradition chrétienne lui attribue le quatrième Évangile, trois épîtres et l'Apocalypse, écrite selon lui alors qu'il était exilé sur l'île de Patmos, et le dit mort de vieillesse à Éphèse, seul apôtre à ne pas avoir subi le martyre."
        )
      ],
      [
        text(
          'Fils de Zébédée, il a pour mère une femme que le rapprochement des Évangiles identifie à Salomé. Il a probablement été d\'abord disciple de Jean-Baptiste '
        ),
        ref('Jn 1, 35-40', 'jn', 1, 35, 40),
        text(', et Paul le nomme parmi les « colonnes » de l\'Église de Jérusalem '),
        ref('Ga 2, 9', 'ga', 2, 9),
        text(
          '. La tradition place son exil à Patmos sous l\'empereur Domitien. Tertullien rapporte qu\'il fut auparavant plongé à Rome dans l\'huile bouillante, devant la porte Latine, sans en souffrir. Selon Irénée, il écrit son Évangile à Éphèse et y vit jusque sous le règne de Trajan ; la tradition y place sa mort vers la fin du Ier siècle.'
        )
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « St. John the Evangelist »',
        url: 'https://www.newadvent.org/cathen/08492a.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: "Vers l'an 28", text: 'Appel au bord du lac de Galilée, avec Jacques son frère.', placeId: 'lac-galilee' },
      { dateLabel: 'Vie publique', text: 'Témoin privilégié de la Transfiguration et de Gethsémani.' },
      { dateLabel: "An 30 ou 33", text: 'Présent au pied de la croix, reçoit la garde de Marie.', placeId: 'jerusalem' },
      { dateLabel: 'Pâques', text: 'Court au tombeau vide avec Pierre.', placeId: 'jerusalem' },
      { dateLabel: 'Église primitive', text: 'Ministère à Jérusalem aux côtés de Pierre.', placeId: 'jerusalem' },
      { dateLabel: 'Tradition', text: "Exil sur l'île de Patmos, puis mort à Éphèse.", placeId: 'patmos' }
    ],
    regionLabel: 'Galilée, Jérusalem, Éphèse, Patmos',
    locationsSummary:
      "Pêcheur en Galilée, présent à Jérusalem durant la vie de Jésus et les débuts de l'Église, associé par la tradition à Éphèse et à l'île de Patmos.",
    places: [
      { id: 'lac-galilee', name: 'Lac de Galilée', region: 'Galilée', role: 'Appel', lat: 32.8, lng: 35.59 },
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Croix', lat: 31.7683, lng: 35.2137 },
      { id: 'patmos', name: 'Patmos', region: 'Mer Égée', role: 'Exil', lat: 37.3225, lng: 26.5449 },
      { id: 'ephese', name: 'Éphèse', region: 'Asie', role: 'Mort', lat: 37.9411, lng: 27.3419 }
    ],
    churchTeaching: {
      text: "La tradition patristique reconnaît en Jean l'auteur du quatrième Évangile, dont le prologue proclame la divinité du Verbe fait chair (Jn 1, 1.14), texte central de la christologie affirmée aux conciles de Nicée et de Chalcédoine.",
      councilIds: ['nicee-325', 'chalcedoine-451']
    },
    relatedFigures: [
      { figureId: 'jesus', relation: 'Maître' },
      { figureId: 'jacques-zebedee', relation: 'Frère' },
      { figureId: 'pierre', relation: 'Compagnon apôtre' },
      { figureId: 'mary', relation: 'A reçu sa garde' }
    ]
  },

  etienne: {
    alternateNames: 'Στέφανος (Stephanos), « couronne »',
    reperes: [
      { label: 'Période', value: 'Église primitive, vers 35 apr. J.-C.' },
      { label: 'Rôle', value: 'Un des sept premiers diacres institués par les apôtres' },
      { label: 'Mort', value: 'Lapidé à Jérusalem' },
      { label: 'Titre', value: 'Premier martyr chrétien, « protomartyr »' },
      { label: 'Fête liturgique', value: '26 décembre' },
      { label: 'Occurrences', value: '7 versets liés (Actes 6-8)' }
    ],
    biography: [
      [
        text(
          "Étienne est l'un des sept hommes « remplis d'Esprit et de sagesse » choisis par la communauté de Jérusalem pour assurer le service des tables, rôle considéré comme l'origine du diaconat "
        ),
        ref('Ac 6, 1-6', 'ac', 6, 1, 6),
        text('.')
      ],
      [
        text(
          "Accusé faussement de blasphème, il est traîné devant le Sanhédrin. Son discours retrace l'histoire du salut depuis Abraham jusqu'au Christ "
        ),
        ref('Ac 7, 2-53', 'ac', 7, 2, 53),
        text('.')
      ],
      [
        text(
          "Furieux, ses accusateurs le lapident hors de la ville, tandis qu'un jeune homme nommé Saul, futur Paul, garde leurs vêtements "
        ),
        ref('Ac 7, 58', 'ac', 7, 58),
        text(
          '. Étienne meurt en priant, à l\'image du Christ sur la croix, pour le pardon de ses bourreaux : « Seigneur, ne leur compte pas ce péché » '
        ),
        ref('Ac 7, 60', 'ac', 7, 60),
        text('.')
      ],
      [
        text(
          'Son nom grec laisse penser qu\'il était un Juif hellénisé, et sa prédication rencontre surtout l\'opposition des synagogues de ces Juifs de langue grecque '
        ),
        ref('Ac 6, 9', 'ac', 6, 9),
        text(
          '. Hors de la Bible, la tradition rapporte que son tombeau, longtemps oublié, fut retrouvé en 415 à Caphar Gamala, au nord de Jérusalem, après une révélation reçue par le prêtre Lucien, et que ses reliques furent portées à l\'église du mont Sion puis, en 460, à la basilique élevée par l\'impératrice Eudocie près de la porte de Damas, à l\'endroit où la tradition place sa lapidation.'
        )
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « St. Stephen »',
        url: 'https://www.newadvent.org/cathen/14286b.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: 'Vers 34', text: 'Institué diacre par les apôtres à Jérusalem.', placeId: 'jerusalem' },
      { dateLabel: 'Ministère', text: 'Débats avec les membres des synagogues, accusations de blasphème.', placeId: 'jerusalem' },
      { dateLabel: 'Procès', text: "Discours devant le Sanhédrin retraçant l'histoire du salut.", placeId: 'jerusalem' },
      { dateLabel: 'Vers 35', text: 'Lapidation hors de Jérusalem, sous les yeux de Saul.', placeId: 'jerusalem' }
    ],
    regionLabel: 'Jérusalem',
    locationsSummary: "Sert la communauté chrétienne de Jérusalem et y est lapidé, hors des murs de la ville, vers l'an 35.",
    places: [
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Martyre', lat: 31.7683, lng: 35.2137 }
    ],
    churchTeaching: {
      text: "L'Église reconnaît en Étienne le premier martyr chrétien, le « protomartyr », dont la mort en pardonnant à ses bourreaux devient le modèle du martyre chrétien (Catéchisme § 2473). Sa fête suit immédiatement celle de Noël, le 26 décembre.",
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'paul', relation: 'Témoin de son martyre, alors persécuteur' },
      { figureId: 'pierre', relation: 'Apôtre de la communauté de Jérusalem' }
    ]
  },

  'marie-madeleine': {
    alternateNames: 'Μαρία ἡ Μαγδαληνή (Maria hē Magdalēnē), « Marie de Magdala »',
    reperes: [
      { label: 'Période', value: '1er siècle, Galilée puis Jérusalem' },
      { label: 'Origine', value: 'Magdala, village de pêcheurs au bord du lac de Galilée' },
      { label: 'Guérison', value: 'Délivrée de sept démons par Jésus (Lc 8, 2)' },
      { label: 'Rôle', value: 'Disciple, témoin de la crucifixion et de la résurrection' },
      { label: 'Titre', value: '« Apôtre des apôtres », selon une tradition ancienne' },
      { label: 'Fête liturgique', value: '22 juillet' },
      { label: 'Occurrences', value: '14 versets liés' }
    ],
    biography: [
      [
        text(
          "Son surnom la rattache sans doute à Magdala, village des rives du lac de Galilée. Marie est guérie par Jésus, qui la délivre de sept démons "
        ),
        ref('Lc 8, 1-3', 'lc', 8, 1, 3),
        text('. Elle rejoint dès lors le groupe de femmes qui accompagnent Jésus et les Douze.')
      ],
      [
        text(
          "Les quatre Évangiles s'accordent à la nommer parmi les femmes présentes au pied de la croix lors de la crucifixion "
        ),
        ref('Jn 19, 25', 'jn', 19, 25),
        text(', alors que la plupart des apôtres se sont enfuis.')
      ],
      [
        text(
          "Selon l'évangile de Jean, elle est la première personne à qui Jésus ressuscité apparaît, avant d'être envoyée annoncer la nouvelle aux apôtres "
        ),
        ref('Jn 20, 11-18', 'jn', 20, 11, 18),
        text(
          ", ce qui lui vaut, dans la tradition, le titre d'« apôtre des apôtres ». Bien qu'elle ait longtemps été confondue en Occident avec la pécheresse anonyme de Luc 7 et avec Marie de Béthanie, l'Église catholique a officiellement distingué ces figures depuis la réforme liturgique de 1969."
        )
      ],
      [
        text(
          'La suite de sa vie n\'est connue que par des traditions tardives et divergentes. L\'Église grecque rapporte qu\'elle se retira à Éphèse avec la Vierge Marie et y mourut, ses reliques étant transférées à Constantinople en 886. Une tradition française la fait au contraire aborder à Marseille avec Lazare et ses compagnons pour évangéliser la Provence, et rattache ses reliques à Vézelay.'
        )
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « St. Mary Magdalen »',
        url: 'https://www.newadvent.org/cathen/09761a.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: 'Avant sa rencontre avec Jésus', text: 'Vie à Magdala, décrite comme tourmentée par « sept démons ».', placeId: 'magdala' },
      { dateLabel: 'Vie publique de Jésus', text: 'Guérie par Jésus, elle le suit avec d\'autres femmes disciples.' },
      { dateLabel: "An 30 ou 33", text: 'Présente au pied de la croix lors de la crucifixion.', placeId: 'jerusalem' },
      { dateLabel: 'Matin de Pâques', text: 'Se rend au tombeau vide, puis reçoit la première apparition du Christ ressuscité.', placeId: 'jerusalem' },
      { dateLabel: 'Après Pâques', text: 'Envoyée annoncer la résurrection aux apôtres.', placeId: 'jerusalem' }
    ],
    regionLabel: 'Magdala, Galilée · Jérusalem',
    locationsSummary:
      "Originaire de Magdala, sur le lac de Galilée, elle suit Jésus jusqu'à Jérusalem, où elle est témoin de la crucifixion et de la résurrection.",
    places: [
      { id: 'magdala', name: 'Magdala', region: 'Galilée', role: 'Origine', lat: 32.8247, lng: 35.5155 },
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Résurrection', lat: 31.7683, lng: 35.2137 }
    ],
    churchTeaching: {
      text: "En 2016, le pape François a élevé sa mémoire liturgique du 22 juillet au rang de fête, au même titre que celle des apôtres, en raison de sa mission de première témoin de la résurrection. L'Église la reconnaît comme « apôtre des apôtres », titre déjà employé par des Pères de l'Église comme saint Thomas d'Aquin.",
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'jesus', relation: 'Maître, Seigneur ressuscité' },
      { figureId: 'marie-bethanie', relation: 'Longtemps confondue avec elle' },
      { figureId: 'marthe', relation: 'Amie' },
      { figureId: 'pierre', relation: 'Reçoit son témoignage' }
    ]
  },

  adam: {
    alternateNames: "אָדָם (Adam) · « homme, tiré de la terre (adamah) »",
    reperes: [
      { label: 'Époque', value: 'Origines, avant l\'histoire écrite' },
      { label: 'Origine', value: 'Créé à partir de la poussière du sol (Gn 2, 7)' },
      { label: 'Épouse', value: "Ève, « tirée de sa côte » (Gn 2, 21-22)" },
      { label: 'Fils', value: 'Caïn, Abel, Seth' },
      { label: 'Âge à la mort', value: '930 ans (Gn 5, 5)' },
      { label: 'Nom', value: "hébreu adam, « homme », apparenté à adamah, « terre, sol »" },
      { label: 'Occurrences', value: '29 versets liés' }
    ],
    biography: [
      [
        text(
          "Selon la Genèse, Dieu forme Adam à partir de la poussière du sol et lui insuffle l'haleine de vie "
        ),
        ref('Gn 2, 7', 'gn', 2, 7),
        text('. Il est placé dans le jardin d\'Éden, chargé de le cultiver et de le garder.')
      ],
      [
        text('Dieu lui donne pour compagne Ève, tirée d\'une de ses côtes '),
        ref('Gn 2, 21-22', 'gn', 2, 21, 22),
        text(
          '. Le récit dit qu\'ils vivaient sans en avoir honte, jusqu\'à ce qu\'ils transgressent l\'unique interdit posé par Dieu '
        ),
        ref('Gn 3, 6', 'gn', 3, 6),
        text(", épisode que la tradition chrétienne appelle le péché originel.")
      ],
      [
        text('Chassés du jardin, Adam et Ève engendrent Caïn, Abel puis Seth '),
        ref('Gn 4, 1-25', 'gn', 4, 1, 25),
        text('. Adam meurt à l\'âge de 930 ans '),
        ref('Gn 5, 5', 'gn', 5, 5),
        text(
          '. Dans le Nouveau Testament, Paul le présente comme la figure inversée du Christ, « nouvel Adam ».'
        )
      ],
      [
        text(
          'Après la naissance de Seth, la Genèse lui attribue encore d\'autres fils et filles '
        ),
        ref('Gn 5, 4', 'gn', 5, 4),
        text(
          '. Le rapprochement de son nom avec le mot hébreu désignant le sol souligne que l\'homme est tiré de la terre.'
        )
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Adam »',
        url: 'https://www.newadvent.org/cathen/01129a.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: 'Origines', text: 'Création à partir de la poussière, souffle de vie reçu de Dieu.' },
      { dateLabel: 'Origines', text: "Union avec Ève au jardin d'Éden." },
      { dateLabel: 'Origines', text: 'Transgression du commandement divin et expulsion du jardin.' },
      { dateLabel: 'Origines', text: 'Naissance de Caïn, Abel puis Seth.' },
      { dateLabel: 'Origines', text: 'Mort à l\'âge de 930 ans.' }
    ],
    regionLabel: "Jardin d'Éden (Mésopotamie biblique)",
    locationsSummary:
      "Créé et établi dans le jardin d'Éden, situé par la Genèse entre les fleuves Tigre et Euphrate, avant d'en être chassé.",
    churchTeaching: {
      text: "Le Catéchisme lit dans le récit d'Adam une vérité sur l'origine de l'homme et sur le péché originel transmis à toute l'humanité, sans en faire un récit historique au sens moderne (§ 385-412). Adam est aussi compris comme une figure du Christ, « nouvel Adam » selon saint Paul (Rm 5, 12-19 ; 1 Co 15, 22).",
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'eve', relation: 'Épouse' },
      { figureId: 'jesus', relation: '« Nouvel Adam », selon saint Paul' }
    ]
  },

  noe: {
    alternateNames: "נֹחַ (Noach) · « repos, consolation »",
    reperes: [
      { label: 'Époque', value: 'Origines, dix générations après Adam' },
      { label: 'Lignée', value: 'Descendant de Seth, fils de Lémek (Gn 5, 28-29)' },
      { label: 'Fils', value: 'Sem, Cham, Japhet' },
      { label: 'Âge à la mort', value: '950 ans (Gn 9, 29)' },
      { label: 'Nom', value: "hébreu noaḥ, « repos », associé au verbe « consoler » en Gn 5, 29" },
      { label: 'Occurrences', value: '45 versets liés' }
    ],
    biography: [
      [
        text(
          'Dans un monde que la Genèse décrit comme corrompu par la violence, Noé est présenté comme « un homme juste, intègre parmi ses contemporains » qui « marchait avec Dieu » '
        ),
        ref('Gn 6, 9', 'gn', 6, 9),
        text('. Dieu lui ordonne de construire une arche pour échapper au déluge annoncé.')
      ],
      [
        text('Noé, sa femme, ses trois fils et leurs épouses entrent dans l\'arche avec des couples d\'animaux de chaque espèce '),
        ref('Gn 7, 7-9', 'gn', 7, 7, 9),
        text('. Le déluge dure quarante jours ; les eaux couvrent la terre pendant plus d\'un an avant de se retirer.')
      ],
      [
        text(
          "À la sortie de l'arche, Dieu conclut avec Noé une alliance, scellée par le signe de l'arc-en-ciel, promettant de ne plus jamais détruire la terre par un déluge "
        ),
        ref('Gn 9, 8-17', 'gn', 9, 8, 17),
        text('. Le Nouveau Testament fait de Noé un modèle de foi '),
        ref('He 11, 7', 'he', 11, 7),
        text('.')
      ],
      [
        text('Fils de Lémek et petit-fils de Mathusalem '),
        ref('Gn 5, 25-29', 'gn', 5, 25, 29),
        text(
          ', il devient après le déluge le premier cultivateur de la vigne. Lorsqu\'il s\'enivre, Cham voit sa nudité et le rapporte à ses frères, tandis que Sem et Japhet le couvrent d\'un manteau '
        ),
        ref('Gn 9, 20-27', 'gn', 9, 20, 27),
        text('. Il meurt à 950 ans '),
        ref('Gn 9, 29', 'gn', 9, 29),
        text(
          '. Les Pères de l\'Église voient en lui une figure du Sauveur, par qui le genre humain est sauvé et réconcilié avec Dieu.'
        )
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Noah »',
        url: 'https://www.newadvent.org/cathen/11088a.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: 'Avant le déluge', text: 'Décrit comme juste et marchant avec Dieu, reçoit l\'ordre de construire l\'arche.' },
      { dateLabel: '40 jours et 40 nuits', text: 'Le déluge submerge la terre ; Noé, sa famille et les animaux sont préservés.' },
      { dateLabel: "Après plus d'un an", text: "Les eaux se retirent ; l'arche s'échoue sur les monts d'Ararat.", placeId: 'ararat' },
      { dateLabel: "À la sortie de l'arche", text: "Alliance de Dieu avec Noé, scellée par l'arc-en-ciel.", placeId: 'ararat' },
      { dateLabel: 'Fin de vie', text: 'Mort de Noé à 950 ans.' }
    ],
    regionLabel: "Mésopotamie biblique · monts d'Ararat",
    locationsSummary:
      "L'arche s'échoue traditionnellement sur les « monts d'Ararat » (Gn 8, 4), une région montagneuse souvent située en Arménie actuelle.",
    places: [
      { id: 'ararat', name: 'Monts d\'Ararat', region: 'Arménie', role: 'Arche', lat: 39.7016, lng: 44.2983 }
    ],
    churchTeaching: {
      text: "Le Catéchisme voit dans l'alliance avec Noé la première étape des alliances divines avec l'humanité, valable « aussi longtemps que durera le monde » (§ 56-58). L'Église lit l'arche comme une figure de l'Église et le déluge comme une préfiguration du baptême (§ 1219).",
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'adam', relation: 'Ancêtre' }
    ]
  },

  abraham: {
    alternateNames: "אַבְרָם puis אַבְרָהָם (Abraham) · « père d'une multitude »",
    reperes: [
      { label: 'Époque', value: 'Patriarches' },
      { label: 'Naissance', value: 'Ur en Chaldée, Mésopotamie' },
      { label: 'Épouses', value: 'Sara, puis Agar et Qetoura' },
      { label: 'Fils', value: 'Ismaël (par Agar), Isaac (par Sara)' },
      { label: 'Âge à la mort', value: '175 ans (Gn 25, 7)' },
      { label: 'Nom', value: "d'abord Abram « père élevé », renommé Abraham « père d'une multitude » (Gn 17, 5)" },
      { label: 'Occurrences', value: '230 versets liés' }
    ],
    biography: [
      [
        text(
          "Abram naît à Ur, en Chaldée. Dieu l'appelle à quitter son pays pour un pays qu'il lui montrera, avec la promesse de faire de lui « une grande nation » "
        ),
        ref('Gn 12, 1-3', 'gn', 12, 1, 3),
        text('. Il s\'installe à Canaan avec sa femme Sara et son neveu Lot.')
      ],
      [
        text(
          "Dieu conclut avec lui une alliance, scellée par la circoncision, et lui promet une descendance aussi nombreuse que les étoiles "
        ),
        ref('Gn 17, 1-14', 'gn', 17, 1, 14),
        text('. Sara lui donne finalement un fils dans sa vieillesse, Isaac '),
        ref('Gn 21, 1-5', 'gn', 21, 1, 5),
        text('.')
      ],
      [
        text(
          "L'épisode le plus marquant du cycle d'Abraham est l'épreuve du sacrifice demandé sur le mont Moriah : Dieu ordonne à Abraham d'offrir Isaac, puis retient son geste au dernier moment "
        ),
        ref('Gn 22, 1-13', 'gn', 22, 1, 13),
        text('. Abraham meurt à 175 ans et est enterré dans la grotte de Makpéla, à Hébron '),
        ref('Gn 25, 7-10', 'gn', 25, 7, 10),
        text('.')
      ],
      [
        text('Fils de Térah, il quitte d\'abord Ur avec lui pour Harân, où Térah meurt '),
        ref('Gn 11, 31-32', 'gn', 11, 31, 32),
        text(
          '. Une famine le conduit ensuite en Égypte, où il fait passer Sara pour sa sœur par crainte d\'être tué '
        ),
        ref('Gn 12, 10-20', 'gn', 12, 10, 20),
        text(', et il renouvelle ce stratagème à Guérar auprès du roi Abimélek '),
        ref('Gn 20, 1-18', 'gn', 20, 1, 18),
        text('. Avant sa mort, il fait chercher en Mésopotamie Rébecca pour épouse d\'Isaac '),
        ref('Gn 24, 1-4', 'gn', 24, 1, 4),
        text('. Isaac et Ismaël l\'ensevelissent ensemble '),
        ref('Gn 25, 9', 'gn', 25, 9),
        text('.')
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Abraham »',
        url: 'https://www.newadvent.org/cathen/01051a.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: '1900 av. J.-C.', text: "Appel de Dieu à Ur puis à Harân ; départ pour Canaan.", placeId: 'haran' },
      { dateLabel: '1900 av. J.-C.', text: 'Alliance avec Dieu, promesse d\'une descendance, changement de nom en Abraham.' },
      { dateLabel: '1890 av. J.-C.', text: "Naissance d'Ismaël, fils d'Agar." },
      { dateLabel: '1875 av. J.-C.', text: 'Naissance d\'Isaac, fils promis, né de Sara.' },
      { dateLabel: '1850 av. J.-C.', text: "Épreuve du sacrifice d'Isaac sur le mont Moriah.", placeId: 'moriah' },
      { dateLabel: '175 ans', text: 'Mort, enterré à Makpéla, près d\'Hébron.', placeId: 'hebron' }
    ],
    regionLabel: 'Ur, Harân, Canaan (Israël actuel)',
    locationsSummary: "Né à Ur en Chaldée, passé par Harân, installé à Canaan ; enterré dans la grotte de Makpéla, à Hébron.",
    places: [
      { id: 'ur', name: 'Ur', region: 'Chaldée', role: 'Origine', lat: 30.9627, lng: 46.1031 },
      { id: 'haran', name: 'Harân', region: 'Mésopotamie', role: 'Appel', lat: 36.865, lng: 39.0317 },
      { id: 'moriah', name: 'Mont Moriah', region: 'Canaan', role: 'Sacrifice', lat: 31.7781, lng: 35.2354 },
      { id: 'hebron', name: 'Hébron', region: 'Canaan', role: 'Sépulture', lat: 31.5246, lng: 35.1107 }
    ],
    churchTeaching: {
      text: "L'Église reconnaît en Abraham le « père de tous les croyants » (Rm 4, 11), modèle de la foi qui se fie à la promesse de Dieu sans en voir l'accomplissement (Catéchisme § 145-147). Juifs, chrétiens et musulmans se reconnaissent tous trois comme héritiers de sa foi (§ 841).",
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'sarah', relation: 'Épouse' },
      { figureId: 'isaac', relation: 'Fils' },
      { figureId: 'lot', relation: 'Neveu' },
      { figureId: 'jacob', relation: 'Petit-fils' }
    ]
  },

  isaac: {
    alternateNames: "יִצְחָק (Yitzhak) · « il rira, il a ri »",
    reperes: [
      { label: 'Époque', value: 'Patriarches' },
      { label: 'Parents', value: 'Abraham et Sara' },
      { label: 'Épouse', value: 'Rébecca' },
      { label: 'Fils', value: 'Ésaü et Jacob (jumeaux)' },
      { label: 'Âge à la mort', value: '180 ans (Gn 35, 28)' },
      { label: 'Nom', value: "hébreu yitsḥaq, « il rira », en écho au rire de Sara (Gn 18, 12 ; 21, 6)" },
      { label: 'Occurrences', value: '80 versets liés' }
    ],
    biography: [
      [
        text('Isaac naît à Abraham et Sara dans leur vieillesse, accomplissement de la promesse divine '),
        ref('Gn 21, 1-5', 'gn', 21, 1, 5),
        text('. Enfant, il est conduit par son père sur le mont Moriah pour y être offert en sacrifice '),
        ref('Gn 22, 1-13', 'gn', 22, 1, 13),
        text('.')
      ],
      [
        text(
          "À l'âge adulte, un serviteur d'Abraham ramène de la parenté du patriarche Rébecca, choisie au puits "
        ),
        ref('Gn 24, 1-67', 'gn', 24, 1, 67),
        text('. Le couple reste longtemps sans enfant avant la naissance des jumeaux Ésaü et Jacob '),
        ref('Gn 25, 21-26', 'gn', 25, 21, 26),
        text('.')
      ],
      [
        text('Devenu âgé et presque aveugle, Isaac est trompé par Jacob, aidé de Rébecca, et lui donne la bénédiction destinée à l\'aîné Ésaü '),
        ref('Gn 27, 1-29', 'gn', 27, 1, 29),
        text('. Il meurt à 180 ans et est enterré par ses deux fils à Hébron '),
        ref('Gn 35, 28-29', 'gn', 35, 28, 29),
        text('.')
      ],
      [
        text('Circoncis le huitième jour '),
        ref('Gn 21, 4', 'gn', 21, 4),
        text(
          ', il grandit auprès de son père, établi à Bersabée. Il a une préférence pour Ésaü, tandis que Rébecca préfère Jacob '
        ),
        ref('Gn 25, 28', 'gn', 25, 28),
        text(
          '. La tradition chrétienne voit dans son obéissance sur le mont Moriah une préfiguration du sacrifice du Christ. Il repose dans la grotte de Makpéla '
        ),
        ref('Gn 49, 31', 'gn', 49, 31),
        text('.')
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Isaac »',
        url: 'https://www.newadvent.org/cathen/08175a.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: '1850 av. J.-C.', text: 'Naissance à Abraham et Sara, accomplissement de la promesse.' },
      { dateLabel: 'Enfance', text: 'Épreuve du sacrifice sur le mont Moriah.', placeId: 'moriah' },
      { dateLabel: '1810 av. J.-C.', text: 'Mariage avec Rébecca, choisie au puits de Nahor.' },
      { dateLabel: '1800 av. J.-C.', text: 'Naissance des jumeaux Ésaü et Jacob, après vingt ans sans enfant.' },
      { dateLabel: 'Vieillesse', text: 'Bénédiction donnée à Jacob à la place d\'Ésaü.' },
      { dateLabel: '180 ans', text: 'Mort, enterré à Hébron par ses fils.', placeId: 'hebron' }
    ],
    regionLabel: 'Canaan (Beer-Sheva, Hébron, Guérar)',
    locationsSummary: "Vit dans le Néguev et le sud de Canaan, entre Beer-Sheva, Guérar et Hébron, où il est enterré.",
    places: [
      { id: 'moriah', name: 'Mont Moriah', region: 'Canaan', role: 'Sacrifice', lat: 31.7781, lng: 35.2354 },
      { id: 'guerar', name: 'Guérar', region: 'Néguev', role: 'Séjour', lat: 31.382, lng: 34.606 },
      { id: 'beer-sheva', name: 'Beer-Sheva', region: 'Néguev', role: 'Puits', lat: 31.2447, lng: 34.8407 },
      { id: 'hebron', name: 'Hébron', region: 'Canaan', role: 'Sépulture', lat: 31.5246, lng: 35.1107 }
    ],
    churchTeaching: {
      text: "Le Catéchisme relie l'épreuve du sacrifice d'Isaac à la foi d'Abraham et y voit une préfiguration du sacrifice du Fils unique par le Père (§ 2572). Isaac est compté, avec Abraham et Jacob, parmi les patriarches dont Dieu se déclare le Dieu (Ex 3, 6 ; Mt 22, 32).",
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'abraham', relation: 'Père' },
      { figureId: 'rebekah', relation: 'Épouse' },
      { figureId: 'jacob', relation: 'Fils' }
    ]
  },

  jacob: {
    alternateNames: "יַעֲקֹב (Yaakov) puis יִשְׂרָאֵל (Israël) · « il talonne » puis « il lutte avec Dieu »",
    reperes: [
      { label: 'Époque', value: 'Patriarches' },
      { label: 'Parents', value: 'Isaac et Rébecca' },
      { label: 'Épouses', value: 'Léa et Rachel (et leurs servantes Bilha et Zilpa)' },
      { label: 'Fils', value: 'Douze fils, ancêtres des douze tribus d\'Israël' },
      { label: 'Âge à la mort', value: '147 ans (Gn 47, 28)' },
      { label: 'Nom', value: "renommé Israël, « il a lutté avec Dieu et les hommes » (Gn 32, 29)" },
      { label: 'Occurrences', value: '170 versets liés' }
    ],
    biography: [
      [
        text(
          "Second des jumeaux nés d'Isaac et Rébecca, Jacob obtient le droit d'aînesse d'Ésaü contre un plat de lentilles, puis reçoit par ruse la bénédiction paternelle "
        ),
        ref('Gn 27, 1-29', 'gn', 27, 1, 29),
        text('. Il fuit la colère d\'Ésaü vers Harân, chez son oncle Laban.')
      ],
      [
        text('Chez Laban, il travaille quatorze ans pour épouser Rachel, mais se retrouve d\'abord marié à Léa par tromperie '),
        ref('Gn 29, 15-30', 'gn', 29, 15, 30),
        text('. De ses deux épouses et de leurs servantes naissent douze fils '),
        ref('Gn 35, 22-26', 'gn', 35, 22, 26),
        text('.')
      ],
      [
        text(
          "En rentrant à Canaan, Jacob lutte de nuit avec un mystérieux personnage au gué du Yabboq et en ressort renommé Israël "
        ),
        ref('Gn 32, 23-29', 'gn', 32, 23, 29),
        text('. Il s\'installe finalement en Égypte, où son fils Joseph l\'a fait venir, et y meurt à 147 ans '),
        ref('Gn 47, 28', 'gn', 47, 28),
        text('.')
      ],
      [
        text(
          'Son nom, compris comme « celui qui supplante », rappelle sa naissance, le talon d\'Ésaü dans la main '
        ),
        ref('Gn 25, 25-26', 'gn', 25, 25, 26),
        text('. Sur le chemin du retour, il se réconcilie avec son frère '),
        ref('Gn 33, 1-16', 'gn', 33, 1, 16),
        text(
          ', puis ensevelit Rachel, morte en donnant naissance à Benjamin, sur la route d\'Éphrata '
        ),
        ref('Gn 35, 16-20', 'gn', 35, 16, 20),
        text('. Avant de mourir, il annonce à ses fils le destin de leurs descendants '),
        ref('Gn 49, 1-28', 'gn', 49, 1, 28),
        text(' ; selon sa volonté, il est enterré au pays de Canaan '),
        ref('Gn 50, 12-13', 'gn', 50, 12, 13),
        text('.')
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Jacob »',
        url: 'https://www.newadvent.org/cathen/08261a.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: '1800 av. J.-C.', text: "Naissance, jumeau cadet d'Ésaü." },
      { dateLabel: 'Jeunesse', text: "Achat du droit d'aînesse, puis bénédiction obtenue par ruse." },
      { dateLabel: '1790 av. J.-C.', text: 'Fuite à Harân, quatorze ans de service chez Laban pour Léa et Rachel.', placeId: 'haran' },
      { dateLabel: '1770 av. J.-C.', text: "Lutte avec l'ange au gué du Yabboq, changement de nom en Israël.", placeId: 'penuel' },
      { dateLabel: 'Retour', text: 'Réconciliation avec Ésaü, installation à Canaan.', placeId: 'sichem' },
      { dateLabel: '147 ans', text: 'Mort en Égypte, où Joseph l\'avait fait venir.', placeId: 'goshen' }
    ],
    regionLabel: 'Canaan, Harân (Mésopotamie), Égypte',
    locationsSummary: "Né à Canaan, passe une longue période à Harân chez Laban, puis termine sa vie en Égypte auprès de Joseph.",
    places: [
      { id: 'beer-sheva', name: 'Beer-Sheva', region: 'Néguev', role: 'Départ', lat: 31.2447, lng: 34.8407 },
      { id: 'bethel', name: 'Béthel', region: 'Canaan', role: 'Songe', lat: 31.93, lng: 35.221 },
      { id: 'haran', name: 'Harân', region: 'Mésopotamie', role: 'Exil', lat: 36.865, lng: 39.0317 },
      { id: 'penuel', name: 'Penuel', region: 'Galaad', role: 'Lutte', lat: 32.183, lng: 35.69 },
      { id: 'sichem', name: 'Sichem', region: 'Canaan', role: 'Retour', lat: 32.2137, lng: 35.2817 },
      { id: 'goshen', name: 'Goshen', region: 'Égypte', role: 'Mort', lat: 30.55, lng: 31.95 }
    ],
    churchTeaching: {
      text: "Le nom donné à Jacob, Israël, devient celui du peuple élu tout entier (Catéchisme § 205). L'Église voit dans sa lutte avec l'ange une image de la prière comme combat spirituel avec Dieu (§ 2573).",
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'isaac', relation: 'Père' },
      { figureId: 'rachel', relation: 'Épouse' },
      { figureId: 'joseph-fils-jacob', relation: 'Fils' }
    ]
  },

  'joseph-fils-jacob': {
    alternateNames: "יוֹסֵף (Yosef), « il ajoutera » · appelé Tsophnath-Panéach en Égypte (Gn 41, 45)",
    reperes: [
      { label: 'Époque', value: 'Patriarches' },
      { label: 'Parents', value: 'Jacob et Rachel' },
      { label: 'Épouse', value: "Asnath, fille d'un prêtre égyptien" },
      { label: 'Fils', value: 'Manassé et Éphraïm' },
      { label: 'Âge à la mort', value: '110 ans (Gn 50, 26)' },
      { label: 'Fonction', value: "Vizir d'Égypte sous Pharaon" },
      { label: 'Occurrences', value: '210 versets liés' }
    ],
    biography: [
      [
        text(
          "Onzième fils de Jacob et premier né de Rachel, Joseph est le préféré de son père, ce qui attise la jalousie de ses frères, qui le vendent à des marchands en route pour l'Égypte "
        ),
        ref('Gn 37, 3-28', 'gn', 37, 3, 28),
        text('.')
      ],
      [
        text(
          "Accusé injustement par la femme de son maître Potiphar, il est emprisonné, mais sa capacité à interpréter les rêves le fait remarquer jusqu'à Pharaon, qui en fait le gouverneur de toute l'Égypte "
        ),
        ref('Gn 41, 14-41', 'gn', 41, 14, 41),
        text('.')
      ],
      [
        text(
          "Lorsque la famine pousse ses frères à venir acheter du blé en Égypte, Joseph se fait reconnaître et leur pardonne : « Vous aviez pensé du mal contre moi ; Dieu l'a pensé en bien » "
        ),
        ref('Gn 50, 20', 'gn', 50, 20),
        text('. Toute la famille de Jacob s\'installe alors en Égypte ; Joseph meurt à 110 ans '),
        ref('Gn 50, 22-26', 'gn', 50, 22, 26),
        text('.')
      ],
      [
        text(
          'Né à Harân, il reçoit de Pharaon le nom égyptien de Çafnath-Panéah et épouse Asnath, fille du prêtre d\'On, l\'antique Héliopolis '
        ),
        ref('Gn 41, 45', 'gn', 41, 45),
        text('. Il fait installer sa famille au pays de Goshen '),
        ref('Gn 47, 1-6', 'gn', 47, 1, 6),
        text(' et fait embaumer son père '),
        ref('Gn 50, 2', 'gn', 50, 2),
        text(
          '. Le récit biblique ne nomme jamais le pharaon qu\'il sert, ce qui empêche de dater précisément sa carrière.'
        )
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Joseph »',
        url: 'https://www.newadvent.org/cathen/08506a.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: '1750 av. J.-C.', text: 'Vendu par ses frères, emmené en Égypte comme esclave.', placeId: 'dothan' },
      { dateLabel: 'Égypte, jeunesse', text: 'Emprisonné après une fausse accusation dans la maison de Potiphar.', placeId: 'egypte' },
      { dateLabel: '1730 av. J.-C.', text: "Interprète les songes de Pharaon, nommé gouverneur d'Égypte.", placeId: 'egypte' },
      { dateLabel: 'Sept années de famine', text: 'Retrouvailles avec ses frères venus acheter du blé, réconciliation.', placeId: 'egypte' },
      { dateLabel: 'Fin de vie', text: 'Installation de toute la famille de Jacob en Égypte, dans la région de Goshen.', placeId: 'goshen' },
      { dateLabel: '110 ans', text: 'Mort en Égypte.', placeId: 'egypte' }
    ],
    regionLabel: 'Canaan puis Égypte',
    locationsSummary: "Né à Harân, grandit à Canaan (Hébron), vendu et établi en Égypte où il devient gouverneur.",
    places: [
      { id: 'hebron', name: 'Hébron', region: 'Canaan', role: 'Jeunesse', lat: 31.5246, lng: 35.1107 },
      { id: 'dothan', name: 'Dothan', region: 'Canaan', role: 'Vendu', lat: 32.4167, lng: 35.2333 },
      { id: 'egypte', name: 'Égypte', region: 'Delta du Nil', role: 'Gouverneur', lat: 30.8, lng: 31.8 },
      { id: 'goshen', name: 'Goshen', region: 'Égypte', role: 'Famille', lat: 30.55, lng: 31.95 }
    ],
    churchTeaching: {
      text: "Le Catéchisme cite Joseph comme l'un des exemples bibliques où Dieu tire le bien du mal commis par les hommes, selon sa propre parole : « Dieu l'a pensé en bien » (§ 312). La tradition chrétienne y voit aussi une préfiguration du Christ trahi par les siens puis devenu source de salut pour eux.",
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'jacob', relation: 'Père' },
      { figureId: 'rachel', relation: 'Mère' },
      { figureId: 'isaac', relation: 'Grand-père' }
    ]
  },

  moise: {
    alternateNames:
      "מֹשֶׁה (Moshe) · égyptien mesu, « fils, né de » · étymologie populaire liée à l'hébreu mashah, « tiré des eaux » (Ex 2, 10)",
    reperes: [
      { label: 'Époque', value: 'Exode' },
      { label: 'Naissance', value: 'Égypte, tribu de Lévi' },
      { label: 'Parents', value: 'Amram et Jokébed' },
      { label: 'Frère et sœur', value: 'Aaron et Miriam' },
      { label: 'Épouse', value: 'Séphora, fille de Jéthro' },
      { label: 'Âge à la mort', value: '120 ans (Dt 34, 7)' },
      { label: 'Occurrences', value: '340 versets liés' }
    ],
    biography: [
      [
        text(
          "Né dans une famille lévite en Égypte à une époque où Pharaon ordonne la mort des nouveau-nés hébreux, Moïse est sauvé des eaux du Nil par la fille de Pharaon "
        ),
        ref('Ex 2, 1-10', 'ex', 2, 1, 10),
        text('. Devenu adulte, il tue un Égyptien et doit fuir au pays de Madiân.')
      ],
      [
        text(
          "Alors qu'il garde les troupeaux de son beau-père Jéthro, Dieu lui apparaît dans un buisson ardent et l'envoie délivrer le peuple hébreu, révélant son nom, YHWH "
        ),
        ref('Ex 3, 1-14', 'ex', 3, 1, 14),
        text('. Après dix plaies infligées à l\'Égypte, Moïse conduit la traversée de la mer Rouge '),
        ref('Ex 14, 21-31', 'ex', 14, 21, 31),
        text('.')
      ],
      [
        text('Au mont Sinaï, Moïse reçoit de Dieu les dix commandements et la Loi qui scelle l\'alliance '),
        ref('Ex 20, 1-17', 'ex', 20, 1, 17),
        text(
          '. Pendant quarante ans, il guide le peuple à travers le désert et meurt à 120 ans sur le mont Nébo, en vue de la terre promise '
        ),
        ref('Dt 34, 1-7', 'dt', 34, 1, 7),
        text('.')
      ],
      [
        text('Du mariage avec Séphora naît son premier fils, Gersom '),
        ref('Ex 2, 22', 'ex', 2, 22),
        text('. Durant la marche au désert, Aaron et Miriam murmurent contre lui '),
        ref('Nb 12, 1-15', 'nb', 12, 1, 15),
        text(' et, lors de l\'épreuve des serpents brûlants, il dresse le serpent d\'airain '),
        ref('Nb 21, 4-9', 'nb', 21, 4, 9),
        text(
          '. Il adresse au peuple ses derniers discours, rapportés dans le Deutéronome. Il est enterré au pays de Moab, sans que personne ne connaisse son tombeau '
        ),
        ref('Dt 34, 6', 'dt', 34, 6),
        text('.')
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Moses »',
        url: 'https://www.newadvent.org/cathen/10596a.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: '1250 av. J.-C.', text: 'Naissance en Égypte, sauvé des eaux par la fille de Pharaon.', placeId: 'egypte' },
      { dateLabel: 'Jeunesse', text: 'Fuite à Madiân après avoir tué un Égyptien.', placeId: 'madian' },
      { dateLabel: '1250 av. J.-C.', text: "Appel de Dieu au buisson ardent près de l'Horeb.", placeId: 'sinai' },
      { dateLabel: 'Exode', text: "Dix plaies d'Égypte, sortie du peuple hébreu, traversée de la mer Rouge.", placeId: 'mer-rouge' },
      { dateLabel: 'Mont Sinaï', text: 'Réception des dix commandements et de la Loi.', placeId: 'sinai' },
      { dateLabel: '40 ans', text: "Traversée du désert jusqu'aux frontières de Canaan.", placeId: 'cades' },
      { dateLabel: '120 ans', text: 'Mort sur le mont Nébo, en vue de la terre promise.', placeId: 'nebo' }
    ],
    regionLabel: 'Égypte, Sinaï, désert du Néguev',
    locationsSummary:
      "Né en Égypte, exilé à Madiân, il conduit le peuple hébreu d'Égypte au mont Sinaï puis à travers le désert jusqu'au mont Nébo.",
    places: [
      { id: 'egypte', name: 'Égypte', region: 'Delta du Nil', role: 'Naissance', lat: 30.8, lng: 31.8 },
      { id: 'madian', name: 'Madiân', region: 'Arabie', role: 'Exil', lat: 28.48, lng: 35 },
      { id: 'sinai', name: 'Mont Sinaï', region: 'Sinaï', role: 'Loi', lat: 28.5394, lng: 33.975 },
      { id: 'mer-rouge', name: 'Mer Rouge', region: 'Égypte', role: 'Traversée', lat: 29.95, lng: 32.55 },
      { id: 'cades', name: 'Cadès', region: 'Désert de Cîn', role: 'Désert', lat: 30.6167, lng: 34.4167 },
      { id: 'nebo', name: 'Mont Nébo', region: 'Moab', role: 'Mort', lat: 31.768, lng: 35.7256 }
    ],
    churchTeaching: {
      text: "Le Catéchisme présente Moïse comme le médiateur de l'Alliance du Sinaï et le premier grand intercesseur biblique (§ 2574-2577), et voit dans l'Exode une préfiguration de la libération opérée par le Christ (§ 1094).",
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'aaron', relation: 'Frère' },
      { figureId: 'miriam', relation: 'Sœur' },
      { figureId: 'joshua', relation: 'Successeur' }
    ]
  },

  david: {
    alternateNames: "דָּוִד (David) · « bien-aimé »",
    reperes: [
      { label: 'Époque', value: 'Royaume' },
      { label: 'Naissance', value: 'Bethléem, tribu de Juda' },
      { label: 'Père', value: 'Jessé' },
      { label: 'Épouses', value: 'Mikal, Abigaïl, Bethsabée, entre autres' },
      { label: 'Fils notables', value: 'Salomon, Absalom, Amnon' },
      { label: 'Règne', value: 'Vers 1010-970 av. J.-C., à Hébron puis Jérusalem' },
      { label: 'Occurrences', value: '1000 versets liés (1-2 Samuel, 1 Rois, Psaumes)' }
    ],
    biography: [
      [
        text('Plus jeune fils de Jessé, berger à Bethléem, David est oint en secret par le prophète Samuel alors que Saül règne encore '),
        ref('1S 16, 1-13', '1s', 16, 1, 13),
        text('. Il se fait connaître en tuant le géant philistin Goliath '),
        ref('1S 17, 1-51', '1s', 17, 1, 51),
        text('.')
      ],
      [
        text(
          "Après la mort de Saül, David est sacré roi, d'abord sur Juda à Hébron, puis sur tout Israël ; il conquiert Jérusalem et en fait sa capitale "
        ),
        ref('2S 5, 3-10', '2s', 5, 3, 10),
        text('. Dieu lui promet par le prophète Nathan une dynastie éternelle '),
        ref('2S 7, 12-16', '2s', 7, 12, 16),
        text('.')
      ],
      [
        text(
          "Son règne est aussi marqué par une faute grave : il fait tuer Urie le Hittite après avoir séduit sa femme Bethsabée, péché que le prophète Nathan lui reproche et dont il se repent "
        ),
        ref('2S 11, 1-27', '2s', 11, 1, 27),
        text('. La tradition lui attribue une grande partie des Psaumes. Il meurt après avoir désigné Salomon pour lui succéder '),
        ref('1R 2, 10-11', '1r', 2, 10, 11),
        text('.')
      ],
      [
        text('Arrière-petit-fils de Booz et de Ruth, il gagne l\'amitié de Jonathan '),
        ref('1S 18, 1-4', '1s', 18, 1, 4),
        text(' et épouse Mikal, fille de Saül '),
        ref('1S 18, 27', '1s', 18, 27),
        text(
          '. Pourchassé par le roi, il vit en proscrit et échappe à la mort chez Akish, roi de Gat, en simulant la folie '
        ),
        ref('1S 21, 11-16', '1s', 21, 11, 16),
        text('. Il pleure Saül et Jonathan dans une élégie '),
        ref('2S 1, 17-27', '2s', 1, 17, 27),
        text(', règne sept ans et demi à Hébron puis trente-trois ans à Jérusalem '),
        ref('2S 5, 5', '2s', 5, 5),
        text(', et affronte la révolte de son fils Absalom '),
        ref('2S 15, 1-12', '2s', 15, 1, 12),
        text(
          '. Enseveli dans la cité de David, il a encore un tombeau connu au temps de Pierre '
        ),
        ref('Ac 2, 29', 'ac', 2, 29),
        text(
          '. Le Martyrologe romain le mentionne le 29 décembre, et les Pères voient dans sa vie une préfiguration de celle du Christ.'
        )
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « King David »',
        url: 'https://www.newadvent.org/cathen/04642b.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: '1040 av. J.-C.', text: 'Naissance à Bethléem, plus jeune fils de Jessé.', placeId: 'bethleem' },
      { dateLabel: '1025 av. J.-C.', text: 'Onction secrète par le prophète Samuel.', placeId: 'bethleem' },
      { dateLabel: 'Jeunesse', text: 'Victoire sur Goliath.', placeId: 'ela' },
      { dateLabel: '1010 av. J.-C.', text: 'Sacré roi sur Juda à Hébron après la mort de Saül.', placeId: 'hebron' },
      { dateLabel: '1003 av. J.-C.', text: 'Sacré roi sur tout Israël ; prise de Jérusalem, nouvelle capitale.', placeId: 'jerusalem' },
      { dateLabel: '1000 av. J.-C.', text: "Promesse d'une dynastie éternelle par l'oracle de Nathan.", placeId: 'jerusalem' },
      { dateLabel: '970 av. J.-C.', text: 'Mort, succession de Salomon.', placeId: 'jerusalem' }
    ],
    regionLabel: 'Bethléem, Hébron, Jérusalem',
    locationsSummary:
      "Né à Bethléem, chef de guerre dans le désert de Judée, roi d'abord à Hébron puis à Jérusalem, qu'il fait capitale du royaume.",
    places: [
      { id: 'bethleem', name: 'Bethléem', region: 'Judée', role: 'Naissance', lat: 31.7054, lng: 35.2024 },
      { id: 'ela', name: 'Vallée d\'Éla', region: 'Juda', role: 'Goliath', lat: 31.696, lng: 34.963 },
      { id: 'hebron', name: 'Hébron', region: 'Canaan', role: 'Roi de Juda', lat: 31.5246, lng: 35.1107 },
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Capitale', lat: 31.7683, lng: 35.2137 }
    ],
    churchTeaching: {
      text: "La promesse d'une dynastie davidique éternelle est lue par l'Église comme s'accomplissant dans le Christ, appelé « fils de David » dans les Évangiles (Mt 1, 1 ; 21, 9). Le Catéchisme rattache l'espérance messianique à cette lignée royale (§ 709).",
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'solomon', relation: 'Fils et successeur' },
      { figureId: 'bathsheba', relation: 'Épouse' },
      { figureId: 'jesus', relation: 'Descendant, « fils de David »' }
    ]
  },

  solomon: {
    alternateNames: "שְׁלֹמֹה (Shlomo), « paisible » · aussi appelé Yedidya, « bien-aimé de YHWH » (2S 12, 25)",
    reperes: [
      { label: 'Époque', value: 'Royaume' },
      { label: 'Parents', value: 'David et Bethsabée' },
      { label: 'Règne', value: 'Vers 970-931 av. J.-C.' },
      { label: 'Œuvre majeure', value: 'Construction du premier Temple de Jérusalem' },
      { label: 'Réputation', value: 'Sagesse proverbiale' },
      { label: 'Occurrences', value: '293 versets liés' }
    ],
    biography: [
      [
        text(
          "Fils de David et de Bethsabée, Salomon accède au trône dans des circonstances disputées, préféré à son demi-frère aîné Adonias "
        ),
        ref('1R 1, 28-40', '1r', 1, 28, 40),
        text(
          '. Au début de son règne, Dieu lui offre en songe à Gabaon de lui accorder ce qu\'il demandera ; Salomon choisit la sagesse '
        ),
        ref('1R 3, 5-14', '1r', 3, 5, 14),
        text('.')
      ],
      [
        text(
          "Sa sagesse devient légendaire, illustrée par le jugement où il départage deux femmes se disputant un enfant "
        ),
        ref('1R 3, 16-28', '1r', 3, 16, 28),
        text('. Il fait construire le premier Temple de Jérusalem '),
        ref('1R 6, 1-38', '1r', 6, 1, 38),
        text('.')
      ],
      [
        text(
          "Son règne connaît pourtant un déclin : ses nombreuses épouses étrangères l'entraînent à tolérer le culte de divinités étrangères, ce qui prépare la division du royaume après sa mort "
        ),
        ref('1R 11, 1-13', '1r', 11, 1, 13),
        text('. La tradition lui attribue les Proverbes, l\'Ecclésiaste et le Cantique des Cantiques.')
      ],
      [
        text('Il porte aussi le nom de Yedidya, « aimé du Seigneur » '),
        ref('2S 12, 25', '2s', 12, 25),
        text(', et règne quarante ans '),
        ref('1R 11, 42', '1r', 11, 42),
        text(
          '. Sa politique extérieure est faite d\'alliances et de paix : il épouse une fille de Pharaon, qui reçoit Guézer en dot '
        ),
        ref('1R 9, 16', '1r', 9, 16),
        text(', et conclut un traité avec Hiram de Tyr, qui lui fournit bois et artisans '),
        ref('1R 5, 15-26', '1r', 5, 15, 26),
        text('. Il finance aussi ses grandes constructions par la corvée.')
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Solomon »',
        url: 'https://www.newadvent.org/cathen/14135b.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: '970 av. J.-C.', text: 'Accession au trône après David, préféré à Adonias.', placeId: 'jerusalem' },
      { dateLabel: 'Début du règne', text: 'Songe à Gabaon, demande de la sagesse.', placeId: 'gabaon' },
      { dateLabel: '966-959 av. J.-C.', text: 'Construction du premier Temple de Jérusalem.', placeId: 'jerusalem' },
      { dateLabel: 'Règne', text: 'Visite de la reine de Saba.', placeId: 'jerusalem' },
      { dateLabel: 'Fin de règne', text: 'Dérive idolâtre liée à ses épouses étrangères.', placeId: 'jerusalem' },
      { dateLabel: '931 av. J.-C.', text: 'Mort ; division du royaume sous son fils Roboam.', placeId: 'jerusalem' }
    ],
    regionLabel: 'Jérusalem',
    locationsSummary:
      "Règne depuis Jérusalem, où il fait bâtir le premier Temple ; reçoit la visite de la reine de Saba, venue d'Arabie.",
    places: [
      { id: 'gabaon', name: 'Gabaon', region: 'Benjamin', role: 'Songe', lat: 31.8467, lng: 35.1856 },
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Temple', lat: 31.7683, lng: 35.2137 }
    ],
    churchTeaching: {
      text: "Le Catéchisme voit dans la sagesse demandée par Salomon un modèle de prière juste, qui cherche d'abord le règne et la justice de Dieu (§ 2578). Le Temple qu'il édifie annonce, pour la tradition chrétienne, le corps du Christ comme nouveau Temple (Jn 2, 19-21).",
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'david', relation: 'Père' },
      { figureId: 'bathsheba', relation: 'Mère' }
    ]
  },

  isaiah: {
    alternateNames: "יְשַׁעְיָהוּ (Yeshayahu), « YHWH sauve »",
    reperes: [
      { label: 'Époque', value: 'Prophètes' },
      { label: 'Ministère', value: 'Vers 740-700 av. J.-C., à Jérusalem' },
      { label: 'Père', value: 'Amots' },
      { label: 'Contexte', value: 'Sous les rois Ozias, Yotam, Achaz et Ézéchias de Juda' },
      { label: 'Œuvre', value: 'Le livre d\'Isaïe, 66 chapitres' },
      { label: 'Occurrences', value: '60 versets liés' }
    ],
    biography: [
      [
        text(
          "Isaïe exerce son ministère prophétique à Jérusalem sous quatre rois de Juda. Sa vocation est marquée par une vision du Seigneur siégeant sur un trône, l'année de la mort du roi Ozias "
        ),
        ref('Is 6, 1-8', 'is', 6, 1, 8),
        text('.')
      ],
      [
        text('Il conseille les rois de Juda, notamment Achaz, à qui il annonce le signe de l\'Emmanuel, « Dieu avec nous » '),
        ref('Is 7, 14', 'is', 7, 14),
        text(', puis Ézéchias, qu\'il soutient lors du siège de Jérusalem par les Assyriens.')
      ],
      [
        text(
          "Le livre qui porte son nom contient les fameux « chants du Serviteur souffrant », lus par les chrétiens comme annonçant la passion du Christ, en particulier "
        ),
        ref('Is 53, 1-12', 'is', 53, 1, 12),
        text('.')
      ],
      [
        text(
          'Son nom signifie « le Seigneur est salut ». Fils d\'Amots, sans doute issu d\'une grande famille de Jérusalem, il est marié à une femme qu\'il appelle « la prophétesse » '
        ),
        ref('Is 8, 3', 'is', 8, 3),
        text(' et a au moins deux fils aux noms symboliques '),
        ref('Is 7, 3', 'is', 7, 3),
        text(
          '. Une tradition ancienne, reprise par le Talmud, Justin et de nombreux Pères, rapporte qu\'il survécut à Ézéchias et mourut scié en deux sous Manassé, ce que beaucoup lisent en filigrane de '
        ),
        ref('He 11, 37', 'he', 11, 37),
        text(
          '. Son tombeau passait pour être à Panéas, d\'où ses reliques auraient été portées à Constantinople en 442 ; le Martyrologe romain le commémore le 6 juillet.'
        )
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Isaias »',
        url: 'https://www.newadvent.org/cathen/08179b.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: '740 av. J.-C.', text: "Vision inaugurale au Temple, année de la mort d'Ozias, appel prophétique.", placeId: 'jerusalem' },
      { dateLabel: 'Sous Achaz', text: "Annonce du signe de l'Emmanuel.", placeId: 'jerusalem' },
      { dateLabel: '701 av. J.-C.', text: 'Soutien au roi Ézéchias lors du siège assyrien de Jérusalem.', placeId: 'jerusalem' },
      { dateLabel: 'Oracles', text: 'Annonce des chants du Serviteur souffrant.', placeId: 'jerusalem' }
    ],
    regionLabel: 'Jérusalem, royaume de Juda',
    locationsSummary: "Exerce son ministère à Jérusalem, dans le royaume de Juda, sous la menace de l'empire assyrien.",
    places: [
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Ministère', lat: 31.7683, lng: 35.2137 }
    ],
    churchTeaching: {
      text: "Le Catéchisme cite abondamment Isaïe parmi les prophètes dont les oracles préparent la venue du Messie, en particulier l'annonce de l'Emmanuel (§ 712) et les chants du Serviteur souffrant, relus à la lumière de la passion du Christ (§ 713).",
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'hezekiah', relation: "Roi qu'il conseille" },
      { figureId: 'jesus', relation: 'Annoncé par ses oracles messianiques' }
    ]
  },

  elijah: {
    alternateNames: "אֵלִיָּהוּ (Eliyahu), « mon Dieu est YHWH »",
    reperes: [
      { label: 'Époque', value: 'Prophètes' },
      { label: 'Ministère', value: "Vers 870-850 av. J.-C., royaume d'Israël (Nord)" },
      { label: 'Origine', value: 'Tishbé, en Galaad' },
      { label: 'Contexte', value: 'Opposition au roi Achab, à la reine Jézabel et au culte de Baal' },
      { label: 'Fin de vie', value: 'Enlevé au ciel dans un char de feu (2R 2, 11)' },
      { label: 'Occurrences', value: '105 versets liés' }
    ],
    biography: [
      [
        text('Originaire de Tishbé, en Galaad, Élie annonce au roi Achab une sécheresse en punition de l\'idolâtrie du royaume '),
        ref('1R 17, 1', '1r', 17, 1),
        text('. Durant la famine, il est hébergé par une veuve de Sarepta dont il multiplie la farine et l\'huile '),
        ref('1R 17, 8-24', '1r', 17, 8, 24),
        text('.')
      ],
      [
        text('Son affrontement le plus célèbre a lieu au mont Carmel, où il défie les prophètes de Baal : seul son sacrifice est consumé par le feu du ciel '),
        ref('1R 18, 20-40', '1r', 18, 20, 40),
        text('. Poursuivi par la reine Jézabel, il fuit jusqu\'au mont Horeb, où Dieu se manifeste à lui dans « le murmure d\'une brise légère » '),
        ref('1R 19, 11-13', '1r', 19, 11, 13),
        text('.')
      ],
      [
        text(
          "Il désigne Élisée comme son successeur et, à la fin de sa vie, est enlevé au ciel dans un char de feu "
        ),
        ref('2R 2, 11', '2r', 2, 11),
        text('. Sa figure apparaît aux côtés de Moïse lors de la Transfiguration de Jésus '),
        ref('Mt 17, 1-8', 'mt', 17, 1, 8),
        text('.')
      ],
      [
        text(
          'Son nom signifie « le Seigneur est Dieu ». Vêtu de peaux, une ceinture de cuir autour des reins '
        ),
        ref('2R 1, 8', '2r', 1, 8),
        text(
          ', il mène une vie de nomade, entre torrents et grottes. Le livre des Chroniques lui attribue encore une lettre avertissant Joram, roi de Juda '
        ),
        ref('2Ch 21, 12-15', '2ch', 21, 12, 15),
        text(
          '. Sur le mont Carmel, plusieurs lieux restent vénérés en son souvenir par les chrétiens comme par les musulmans.'
        )
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Elijah »',
        url: 'https://www.newadvent.org/cathen/05381b.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: '870 av. J.-C.', text: 'Annonce d\'une sécheresse au roi Achab.', placeId: 'samarie' },
      { dateLabel: 'Famine', text: 'Miracles chez la veuve de Sarepta.', placeId: 'sarepta' },
      { dateLabel: '860 av. J.-C.', text: 'Défi des prophètes de Baal au mont Carmel.', placeId: 'carmel' },
      { dateLabel: 'Fuite', text: 'Rencontre de Dieu dans le murmure au mont Horeb.', placeId: 'sinai' },
      { dateLabel: 'Fin de ministère', text: 'Désignation d\'Élisée comme successeur.' },
      { dateLabel: '850 av. J.-C.', text: 'Enlèvement au ciel dans un char de feu.', placeId: 'jourdain' }
    ],
    regionLabel: "Royaume d'Israël (Nord), mont Carmel, mont Horeb",
    locationsSummary:
      "Ministère dans le royaume du Nord, entre Sarepta (Phénicie), le mont Carmel et le désert jusqu'au mont Horeb (Sinaï).",
    places: [
      { id: 'samarie', name: 'Samarie', region: 'Royaume d\'Israël', role: 'Annonce', lat: 32.276, lng: 35.195 },
      { id: 'sarepta', name: 'Sarepta', region: 'Phénicie', role: 'Veuve', lat: 33.46, lng: 35.295 },
      { id: 'carmel', name: 'Mont Carmel', region: 'Israël', role: 'Défi', lat: 32.729, lng: 35.049 },
      { id: 'sinai', name: 'Mont Sinaï', region: 'Sinaï', role: 'Murmure', lat: 28.5394, lng: 33.975 },
      { id: 'jourdain', name: 'Jourdain', region: 'Vallée du Jourdain', role: 'Enlèvement', lat: 31.837, lng: 35.547 }
    ],
    churchTeaching: {
      text: "Le Catéchisme présente Élie comme le père des prophètes et un modèle d'intercession, à l'origine de la spiritualité de l'ordre du Carmel (§ 2583). Sa présence aux côtés de Moïse lors de la Transfiguration signifie que la Loi et les Prophètes témoignent du Christ (§ 554).",
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'elisha', relation: 'Successeur' },
      { figureId: 'jean-baptiste', relation: 'Figure annoncée comme son retour' }
    ]
  },

  daniel: {
    alternateNames: "דָּנִיֵּאל (Daniyel), « Dieu est mon juge » · nom babylonien Beltshatsar (Dn 1, 7)",
    reperes: [
      { label: 'Époque', value: 'Exil et retour' },
      { label: 'Origine', value: 'Jérusalem, tribu de Juda, déporté à Babylone' },
      { label: 'Contexte', value: 'Cour de Nabuchodonosor puis des rois babyloniens et perses' },
      { label: 'Épisode célèbre', value: 'Fosse aux lions sous le roi Darius (Dn 6)' },
      { label: 'Œuvre', value: 'Le livre de Daniel' },
      { label: 'Occurrences', value: '74 versets liés' }
    ],
    biography: [
      [
        text(
          "Jeune noble de Juda déporté à Babylone après la première prise de Jérusalem, Daniel est formé à la cour royale avec trois compagnons, et se distingue par sa fidélité "
        ),
        ref('Dn 1, 3-20', 'dn', 1, 3, 20),
        text('.')
      ],
      [
        text('Il se distingue par sa capacité à interpréter les rêves, notamment la statue aux pieds d\'argile de Nabuchodonosor '),
        ref('Dn 2, 1-45', 'dn', 2, 1, 45),
        text(', puis, sous le roi Balthazar, l\'inscription mystérieuse annonçant la chute de Babylone '),
        ref('Dn 5, 1-30', 'dn', 5, 1, 30),
        text('.')
      ],
      [
        text(
          "Sous le roi Darius, ses adversaires le font jeter dans la fosse aux lions pour avoir continué de prier son Dieu malgré un édit l'interdisant ; il en ressort indemne "
        ),
        ref('Dn 6, 1-28', 'dn', 6, 1, 28),
        text('. Le livre contient aussi la vision du « Fils d\'homme » venant sur les nuées du ciel '),
        ref('Dn 7, 13-14', 'dn', 7, 13, 14),
        text(', reprise par Jésus pour se désigner lui-même.')
      ],
      [
        text(
          'Son nom signifie « Dieu est mon juge ». Encore jeune, il est déporté par Nabuchodonosor sous le roi Joaqim, vers 605 av. J.-C. selon la chronologie habituelle '
        ),
        ref('Dn 1, 1-6', 'dn', 1, 1, 6),
        text(
          '. Après la mort de Nabuchodonosor, le texte laisse entendre qu\'il vit longtemps retiré, jusqu\'à ce que le festin de Balthazar le ramène sur le devant de la scène, déjà très âgé ; il reste en faveur sous Darius et sous Cyrus '
        ),
        ref('Dn 6, 29', 'dn', 6, 29),
        text(
          '. Une tradition médiévale place son tombeau à Suse, et le Martyrologe romain le commémore le 21 juillet.'
        )
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Daniel »',
        url: 'https://www.newadvent.org/cathen/04620a.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: '605 av. J.-C.', text: 'Déportation à Babylone après la première prise de Jérusalem.', placeId: 'babylone' },
      { dateLabel: 'Cour de Babylone', text: 'Interprétation du songe de la statue aux pieds d\'argile.', placeId: 'babylone' },
      { dateLabel: 'Sous Balthazar', text: 'Lecture de l\'inscription annonçant la chute de Babylone.', placeId: 'babylone' },
      { dateLabel: 'Sous Darius le Mède', text: 'Épisode de la fosse aux lions.', placeId: 'babylone' },
      { dateLabel: 'Visions', text: 'Vision du « Fils d\'homme » venant sur les nuées.', placeId: 'babylone' }
    ],
    regionLabel: 'Babylone (Mésopotamie)',
    locationsSummary: "Déporté de Jérusalem à Babylone, où il sert à la cour des rois babyloniens puis perses pendant tout l'Exil.",
    places: [
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Origine', lat: 31.7683, lng: 35.2137 },
      { id: 'babylone', name: 'Babylone', region: 'Mésopotamie', role: 'Exil', lat: 32.5363, lng: 44.4209 }
    ],
    churchTeaching: {
      text: "Le Catéchisme s'appuie sur la vision du « Fils d'homme » en Dn 7 pour éclairer le titre que Jésus se donne dans les Évangiles (§ 664).",
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'nebuchadnezzar', relation: 'Roi à la cour duquel il sert' },
      { figureId: 'ezekiel', relation: 'Prophète contemporain en exil' }
    ]
  }
,

  eve: {
    alternateNames: 'חַוָּה (Ḥawwah) · « vivante », « mère de tous les vivants » (Gn 3, 20)',
    reperes: [
      { label: 'Époque', value: 'Origines' },
      { label: 'Origine', value: 'Créée à partir d\'une côte d\'Adam (Gn 2, 21-22)' },
      { label: 'Époux', value: 'Adam' },
      { label: 'Enfants', value: 'Caïn, Abel, Seth' },
      { label: 'Nom', value: 'hébreu ḥawwah, « vivante », apparenté au verbe « vivre »' },
      { label: 'Occurrences', value: '18 versets liés' },
    ],
    biography: [
      [
        text('Selon la Genèse, Dieu forme la femme à partir d\'une côte tirée d\'Adam endormi ; celui-ci s\'écrie en la voyant : « Voici l\'os de mes os et la chair de ma chair » '),
        ref('Gn 2, 21-23', 'gn', 2, 21, 23),
        text('. Elle vit avec Adam au jardin d\'Éden, où le couple ne connaît pas la honte.'),
      ],
      [
        text('Trompée par le serpent, le plus rusé des animaux des champs, elle mange du fruit de l\'arbre défendu et en donne à Adam '),
        ref('Gn 3, 1-6', 'gn', 3, 1, 6),
        text('. Après la faute, Dieu prononce des sentences sur le serpent, la femme et l\'homme, avant qu\'Adam ne donne à sa femme le nom d\'Ève, « car elle est la mère de tous les vivants » '),
        ref('Gn 3, 16-20', 'gn', 3, 16, 20),
        text('.'),
      ],
      [
        text('Chassée du jardin avec Adam, elle donne naissance à Caïn puis à Abel '),
        ref('Gn 4, 1-2', 'gn', 4, 1, 2),
        text(', et, après le meurtre d\'Abel, à Seth, qu\'elle reçoit comme une descendance donnée par Dieu à la place de son fils disparu '),
        ref('Gn 4, 25', 'gn', 4, 25),
        text('. Dans le Nouveau Testament, Paul rappelle aux Corinthiens comment le serpent a séduit Ève « par sa ruse », mise en garde contre toute altération de la foi '),
        ref('2Co 11, 3', '2co', 11, 3),
        text('.'),
      ],
      [
        text(
          'Son nom n\'apparaît que cinq fois dans la Bible, et presque tout ce qui la concerne se trouve dans les chapitres 2 à 4 de la Genèse. La parole de Dieu au serpent annonce une inimitié entre lui et la femme, entre sa descendance et celle de la femme '
        ),
        ref('Gn 3, 15', 'gn', 3, 15),
        text(', que la tradition catholique lit comme la promesse d\'un Rédempteur.')
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Eve »',
        url: 'https://www.newadvent.org/cathen/05646b.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: 'Origines', text: 'Création à partir d\'une côte d\'Adam.' },
      { dateLabel: 'Origines', text: 'Vit avec Adam au jardin d\'Éden.' },
      { dateLabel: 'Origines', text: 'Trompée par le serpent, mange du fruit défendu et en donne à Adam.' },
      { dateLabel: 'Origines', text: 'Reçoit d\'Adam le nom d\'Ève ; expulsion du jardin.' },
      { dateLabel: 'Origines', text: 'Naissance de Caïn puis d\'Abel.' },
      { dateLabel: 'Origines', text: 'Naissance de Seth après le meurtre d\'Abel.' },
    ],
    regionLabel: 'Jardin d\'Éden (Mésopotamie biblique)',
    locationsSummary: 'Vit avec Adam dans le jardin d\'Éden, situé par la Genèse entre les fleuves Tigre et Euphrate, avant d\'en être chassée avec lui.',
    churchTeaching: {
      text: 'Le Catéchisme lit dans la désobéissance d\'Adam et Ève l\'origine du péché originel transmis à toute l\'humanité, sans y voir un récit historique au sens moderne (§ 399-401). Dès saint Irénée, la tradition patristique appelle Marie « nouvelle Ève », dont l\'obéissance à l\'ange répare la désobéissance de la première femme (§ 411).',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'adam', relation: 'Époux' },
      { figureId: 'mary', relation: '« Nouvelle Ève », selon la tradition patristique' },
      { figureId: 'jesus', relation: 'Descendance promise (Gn 3, 15)' },
    ]
  },

  sarah: {
    alternateNames: 'שָׂרַי puis שָׂרָה (Saraï puis Sara) · « princesse »',
    reperes: [
      { label: 'Époque', value: 'Patriarches' },
      { label: 'Naissance', value: 'Ur en Chaldée, demi-sœur d\'Abraham (Gn 20, 12)' },
      { label: 'Époux', value: 'Abraham' },
      { label: 'Fils', value: 'Isaac' },
      { label: 'Âge à la mort', value: '127 ans (Gn 23, 1)' },
      { label: 'Nom', value: 'd\'abord Saraï, renommée Sara, « princesse » (Gn 17, 15)' },
      { label: 'Occurrences', value: '56 versets liés' },
    ],
    biography: [
      [
        text('Femme d\'Abram, elle le suit depuis Ur puis Harân jusqu\'à Canaan. Belle femme, elle est présentée par son mari comme sa sœur pour le protéger lors d\'un séjour en Égypte, où elle est prise dans le harem de Pharaon avant d\'en être renvoyée '),
        ref('Gn 12, 10-20', 'gn', 12, 10, 20),
        text('.'),
      ],
      [
        text('Restée longtemps stérile, elle donne à Abraham sa servante égyptienne Agar afin d\'obtenir par elle une descendance, geste conforme aux coutumes de l\'époque mais source de tensions durables '),
        ref('Gn 16, 1-6', 'gn', 16, 1, 6),
        text('. Lorsque Dieu scelle son alliance avec Abraham, il change le nom de Saraï en Sara et lui promet un fils '),
        ref('Gn 17, 15-16', 'gn', 17, 15, 16),
        text('.'),
      ],
      [
        text('Elle met au monde Isaac dans sa vieillesse, comme il le lui avait été annoncé '),
        ref('Gn 21, 1-7', 'gn', 21, 1, 7),
        text('. L\'épître aux Hébreux la présente comme un modèle de foi, capable de concevoir malgré son âge « parce qu\'elle jugea fidèle celui qui avait promis » '),
        ref('He 11, 11', 'he', 11, 11),
        text('. Elle meurt à cent vingt-sept ans à Hébron '),
        ref('Gn 23, 1-2', 'gn', 23, 1, 2),
        text('.'),
      ],
      [
        text('Le même épisode se reproduit à Guérar, auprès du roi Abimélek '),
        ref('Gn 20, 1-18', 'gn', 20, 1, 18),
        text(
          '. Jalouse d\'Agar, elle la maltraite puis obtient d\'Abraham qu\'il la chasse avec Ismaël '
        ),
        ref('Gn 21, 9-14', 'gn', 21, 9, 14),
        text('. Elle est enterrée dans la grotte de Makpéla '),
        ref('Gn 23, 19', 'gn', 23, 19),
        text(', et le prophète Isaïe la présente comme la mère du peuple élu '),
        ref('Is 51, 2', 'is', 51, 2),
        text('.')
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Sara »',
        url: 'https://www.newadvent.org/cathen/13468a.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: '1900 av. J.-C.', text: 'Quitte Ur puis Harân avec Abram, en direction de Canaan.', placeId: 'haran' },
      { dateLabel: 'Égypte', text: 'Présentée comme sœur d\'Abram, prise puis rendue par Pharaon.', placeId: 'egypte' },
      { dateLabel: '1900 av. J.-C.', text: 'Donne sa servante Agar à Abraham pour obtenir une descendance.' },
      { dateLabel: '1900 av. J.-C.', text: 'Alliance de Dieu avec Abraham ; son nom devient Sara.' },
      { dateLabel: '1875 av. J.-C.', text: 'Naissance d\'Isaac dans sa vieillesse.' },
      { dateLabel: '127 ans', text: 'Mort à Hébron ; enterrée dans la grotte de Makpéla.', placeId: 'hebron' },
    ],
    regionLabel: 'Ur, Harân, Canaan (Égypte, Guérar)',
    locationsSummary: 'Quitte Ur puis Harân avec Abraham, séjourne en Égypte, s\'installe à Canaan ; meurt et est enterrée à Hébron.',
    places: [
      { id: 'ur', name: 'Ur', region: 'Chaldée', role: 'Origine', lat: 30.9627, lng: 46.1031 },
      { id: 'haran', name: 'Harân', region: 'Mésopotamie', role: 'Départ', lat: 36.865, lng: 39.0317 },
      { id: 'egypte', name: 'Égypte', region: 'Delta du Nil', role: 'Séjour', lat: 30.8, lng: 31.8 },
      { id: 'hebron', name: 'Hébron', region: 'Canaan', role: 'Sépulture', lat: 31.5246, lng: 35.1107 }
    ],
    churchTeaching: {
      text: 'Le Catéchisme cite Sara parmi les femmes stériles de l\'Ancien Testament par lesquelles Dieu suscite une maternité contraire à toute attente, préparant la mission de Marie (§ 489). L\'épître aux Hébreux la propose en modèle de foi, capable de concevoir alors qu\'elle était hors d\'âge.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'abraham', relation: 'Époux' },
      { figureId: 'isaac', relation: 'Fils' },
      { figureId: 'hagar', relation: 'Servante' },
    ]
  },

  hagar: {
    alternateNames: 'הָגָר (Hagar) · sens discuté, peut-être apparenté à une racine signifiant « fuir »',
    reperes: [
      { label: 'Époque', value: 'Patriarches' },
      { label: 'Origine', value: 'Égyptienne, servante de Sara' },
      { label: 'Statut', value: 'Épouse secondaire d\'Abraham (selon le vocabulaire de l\'époque)' },
      { label: 'Fils', value: 'Ismaël' },
      { label: 'Lieu marquant', value: 'Puits de Lahaï-Roï, désert de Chour' },
      { label: 'Nom', value: 'hébreu Hagar, sens discuté, peut-être apparenté à la racine « fuir »' },
      { label: 'Occurrences', value: '15 versets liés' },
    ],
    biography: [
      [
        text('Servante égyptienne de Sara, elle est donnée par celle-ci à Abraham pour lui obtenir une descendance ; une fois enceinte, elle méprise sa maîtresse, qui la maltraite en retour, si bien qu\'Agar s\'enfuit au désert '),
        ref('Gn 16, 1-6', 'gn', 16, 1, 6),
        text('. Un ange de YHWH la retrouve près d\'une source et lui annonce qu\'elle aura une nombreuse descendance par son fils Ismaël '),
        ref('Gn 16, 7-13', 'gn', 16, 7, 13),
        text('.'),
      ],
      [
        text('Après la naissance d\'Isaac, Sara obtient qu\'Abraham renvoie Agar et Ismaël au désert ; à bout de forces, Agar y est secourue par Dieu, qui lui ouvre les yeux sur un puits d\'eau '),
        ref('Gn 21, 14-19', 'gn', 21, 14, 19),
        text('.'),
      ],
      [
        text('Dans l\'épître aux Galates, saint Paul relit l\'histoire d\'Agar et de Sara comme une allégorie de deux alliances, l\'esclave figurant la Loi et la femme libre la promesse reçue par la foi '),
        ref('Ga 4, 21-31', 'ga', 4, 21, 31),
        text('.'),
      ],
    ],
    timeline: [
      { dateLabel: '1890 av. J.-C.', text: 'Servante égyptienne donnée par Sara à Abraham comme épouse secondaire.' },
      { dateLabel: '1890 av. J.-C.', text: 'Conçoit Ismaël ; fuit au désert après les tensions avec Sara.', placeId: 'chour' },
      { dateLabel: '1890 av. J.-C.', text: 'Rencontre l\'ange de YHWH près d\'une source.', placeId: 'chour' },
      { dateLabel: '1889 av. J.-C.', text: 'Naissance d\'Ismaël.' },
      { dateLabel: 'Après la naissance d\'Isaac', text: 'Chassée avec Ismaël dans le désert de Beer-Sheva.', placeId: 'beer-sheva' },
      { dateLabel: 'Désert de Parân', text: 'S\'installe avec Ismaël, secouru par Dieu près d\'un puits.', placeId: 'paran' },
    ],
    regionLabel: 'Égypte, désert de Chour, Beer-Sheva, désert de Parân',
    locationsSummary: 'Servante égyptienne d\'Abraham et Sara, elle fuit dans le désert de Chour puis s\'installe avec Ismaël dans le désert de Parân, au sud de Canaan.',
    places: [
      { id: 'chour', name: 'Désert de Chour', region: 'Sinaï', role: 'Source', lat: 30.85, lng: 33.3 },
      { id: 'beer-sheva', name: 'Beer-Sheva', region: 'Néguev', role: 'Exil', lat: 31.2447, lng: 34.8407 },
      { id: 'paran', name: 'Désert de Parân', region: 'Sinaï', role: 'Installation', lat: 30.3, lng: 34.6 }
    ],
    churchTeaching: {
      text: 'Dans l\'épître aux Galates, saint Paul relit l\'histoire d\'Agar et de Sara comme une allégorie des deux alliances, l\'esclave figurant l\'ancienne alliance selon la chair et Sara la liberté promise par la foi (Ga 4, 21-31). Le récit garde aussi la mémoire d\'un Dieu qui entend la détresse de la mère et de l\'enfant abandonnés au désert.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'abraham', relation: 'Compagnon' },
      { figureId: 'sarah', relation: 'Maîtresse' },
      { figureId: 'isaac', relation: 'Demi-frère de son fils Ismaël' },
    ]
  },

  lot: {
    alternateNames: 'לוֹט (Lot) · sens incertain, peut-être « voile, enveloppement »',
    reperes: [
      { label: 'Époque', value: 'Patriarches' },
      { label: 'Origine', value: 'Ur en Chaldée, puis Harân' },
      { label: 'Parenté', value: 'Neveu d\'Abraham, fils de Harân' },
      { label: 'Épouse', value: 'Non nommée par le texte, changée en statue de sel' },
      { label: 'Filles', value: 'Deux filles, non nommées' },
      { label: 'Nom', value: 'hébreu Lot, sens incertain, peut-être « voile, enveloppement »' },
      { label: 'Occurrences', value: '33 versets liés' },
    ],
    biography: [
      [
        text('Neveu d\'Abram qu\'il accompagne depuis Ur puis Harân, Lot se sépare de lui lorsque leurs troupeaux deviennent trop nombreux pour vivre ensemble ; il choisit la plaine fertile du Jourdain et s\'installe près de Sodome '),
        ref('Gn 13, 5-13', 'gn', 13, 5, 13),
        text('.'),
      ],
      [
        text('Capturé lors d\'une razzia de rois coalisés contre Sodome, il est délivré par Abram et ses hommes '),
        ref('Gn 14, 12-16', 'gn', 14, 12, 16),
        text('. Lorsque Dieu décide de détruire Sodome, deux anges avertissent Lot et sa famille de fuir sans se retourner ; sa femme désobéit et est changée en statue de sel '),
        ref('Gn 19, 15-26', 'gn', 19, 15, 26),
        text('.'),
      ],
      [
        text('Réfugié avec ses deux filles dans une grotte des montagnes, il en a, selon le récit, deux fils devenus les ancêtres de Moab et d\'Ammon '),
        ref('Gn 19, 30-38', 'gn', 19, 30, 38),
        text('. La seconde épître de Pierre le qualifie de « juste », affligé par la conduite dissolue de ses voisins '),
        ref('2P 2, 7-9', '2p', 2, 7, 9),
        text('.'),
      ],
      [
        text(
          'Il suit probablement Abraham en Égypte, puisqu\'il remonte avec lui vers le Néguev '
        ),
        ref('Gn 13, 1', 'gn', 13, 1),
        text(
          '. À Sodome, il accueille les deux anges et, pour protéger ses hôtes, va jusqu\'à offrir ses filles à la foule '
        ),
        ref('Gn 19, 1-8', 'gn', 19, 1, 8),
        text('. Jésus rappelle le sort de sa femme '),
        ref('Lc 17, 32', 'lc', 17, 32),
        text(
          ' ; Flavius Josèphe, Clément de Rome et Irénée rapportent que la colonne de sel resta longtemps visible.'
        )
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Lot »',
        url: 'https://www.newadvent.org/cathen/09366a.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: '1900 av. J.-C.', text: 'Quitte Ur puis Harân avec son oncle Abram.', placeId: 'haran' },
      { dateLabel: 'Canaan', text: 'Se sépare d\'Abram, choisit la plaine fertile du Jourdain, s\'installe près de Sodome.', placeId: 'bethel' },
      { dateLabel: 'Guerre des rois', text: 'Capturé lors d\'un raid, délivré par Abram.' },
      { dateLabel: 'Destruction de Sodome', text: 'Averti par deux anges, fuit avec sa famille ; sa femme est changée en statue de sel.' },
      { dateLabel: 'Après la destruction', text: 'Se réfugie dans une grotte avec ses deux filles.' },
    ],
    regionLabel: 'Plaine du Jourdain, Sodome, région de la mer Morte',
    locationsSummary: 'S\'installe près de Sodome, dans la plaine fertile du Jourdain, avant de fuir vers les collines surplombant la mer Morte lors de la destruction de la ville.',
    places: [
      { id: 'ur', name: 'Ur', region: 'Chaldée', role: 'Origine', lat: 30.9627, lng: 46.1031 },
      { id: 'haran', name: 'Harân', region: 'Mésopotamie', role: 'Départ', lat: 36.865, lng: 39.0317 },
      { id: 'bethel', name: 'Béthel', region: 'Canaan', role: 'Séparation', lat: 31.93, lng: 35.221 }
    ],
    churchTeaching: {
      text: 'La deuxième épître de Pierre présente Lot comme un « juste », affligé par la conduite dissolue des habitants de Sodome, exemple que Dieu sait délivrer les siens de l\'épreuve (2 P 2, 7-9). L\'épisode de sa femme changée en statue de sel devient dans l\'Évangile un avertissement à ne pas se retourner vers ce que l\'on quitte (Lc 17, 32).',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'abraham', relation: 'Oncle' },
      { figureId: 'sarah', relation: 'Tante par alliance' },
    ]
  },

  rebekah: {
    alternateNames: 'רִבְקָה (Rivka) · étymologie incertaine',
    reperes: [
      { label: 'Époque', value: 'Patriarches' },
      { label: 'Origine', value: 'Harân, petite-fille de Nahor, frère d\'Abraham' },
      { label: 'Frère', value: 'Laban, resté à Harân' },
      { label: 'Époux', value: 'Isaac' },
      { label: 'Fils', value: 'Ésaü et Jacob (jumeaux)' },
      { label: 'Nom', value: 'hébreu Rivka, étymologie incertaine' },
      { label: 'Occurrences', value: '30 versets liés' },
    ],
    biography: [
      [
        text('Envoyé par Abraham chercher une épouse pour Isaac parmi sa parenté restée à Harân, un serviteur rencontre Rébecca au puits ; elle donne à boire à lui et à ses chameaux, accomplissant le signe qu\'il avait demandé à Dieu '),
        ref('Gn 24, 15-20', 'gn', 24, 15, 20),
        text('. Elle accepte de partir avec lui et épouse Isaac à Canaan '),
        ref('Gn 24, 58-67', 'gn', 24, 58, 67),
        text('.'),
      ],
      [
        text('Restée vingt ans sans enfant, elle conçoit après qu\'Isaac a intercédé pour elle ; les jumeaux se heurtent en son sein et le Seigneur lui annonce que deux nations sont dans ses entrailles, « l\'aîné servira le cadet » '),
        ref('Gn 25, 21-23', 'gn', 25, 21, 23),
        text('.'),
      ],
      [
        text('Devenue âgée, elle organise avec Jacob, son fils préféré, la ruse par laquelle celui-ci obtient d\'Isaac, devenu presque aveugle, la bénédiction destinée à Ésaü '),
        ref('Gn 27, 5-17', 'gn', 27, 5, 17),
        text('. Saint Paul cite l\'oracle reçu avant la naissance des jumeaux comme signe que l\'élection de Dieu ne dépend pas des œuvres mais de son appel '),
        ref('Rm 9, 10-13', 'rm', 9, 10, 13),
        text('.'),
      ],
    ],
    timeline: [
      { dateLabel: '1850 av. J.-C.', text: 'Rencontre au puits le serviteur d\'Abraham venu chercher une épouse pour Isaac.', placeId: 'haran' },
      { dateLabel: '1850 av. J.-C.', text: 'Épouse Isaac à Canaan.' },
      { dateLabel: 'Vingt ans de stérilité', text: 'Isaac intercède pour elle ; elle conçoit des jumeaux.' },
      { dateLabel: '1800 av. J.-C.', text: 'Naissance d\'Ésaü puis de Jacob.' },
      { dateLabel: 'Vieillesse d\'Isaac', text: 'Aide Jacob à obtenir par ruse la bénédiction destinée à Ésaü.', placeId: 'beer-sheva' },
    ],
    regionLabel: 'Harân (Mésopotamie), Canaan',
    locationsSummary: 'Originaire de Harân, en Mésopotamie, elle rejoint Canaan pour épouser Isaac et y vit le reste de sa vie, entre Beer-Lahaï-Roï et Hébron.',
    places: [
      { id: 'haran', name: 'Harân', region: 'Mésopotamie', role: 'Origine', lat: 36.865, lng: 39.0317 },
      { id: 'beer-sheva', name: 'Beer-Sheva', region: 'Néguev', role: 'Bénédiction', lat: 31.2447, lng: 34.8407 },
      { id: 'hebron', name: 'Hébron', region: 'Canaan', role: 'Sépulture', lat: 31.5246, lng: 35.1107 }
    ],
    churchTeaching: {
      text: 'Saint Paul cite l\'oracle reçu par Rébecca avant la naissance de ses fils — « l\'aîné servira le cadet » — comme signe que l\'élection divine ne dépend pas des œuvres mais de l\'appel de Dieu (Rm 9, 10-13). Le Catéchisme range Rébecca, avec Sara et Rachel, parmi les femmes stériles de l\'Ancien Testament qui préparent la maternité de Marie (§ 489).',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'isaac', relation: 'Époux' },
      { figureId: 'jacob', relation: 'Fils' },
      { figureId: 'rachel', relation: 'Belle-fille' },
    ]
  },

  leah: {
    alternateNames: 'לֵאָה (Leah) · sens discuté (« vache sauvage » ou « lassée »)',
    reperes: [
      { label: 'Époque', value: 'Patriarches' },
      { label: 'Origine', value: 'Harân, fille aînée de Laban' },
      { label: 'Sœur', value: 'Rachel' },
      { label: 'Époux', value: 'Jacob' },
      { label: 'Enfants', value: 'Ruben, Siméon, Lévi, Juda, Issachar, Zabulon et Dina' },
      { label: 'Nom', value: 'hébreu Leah, sens discuté (« vache sauvage » ou « lassée »)' },
      { label: 'Occurrences', value: '22 versets liés' },
    ],
    biography: [
      [
        text('Fille aînée de Laban, Léa est substituée par son père à sa sœur Rachel lors de la nuit de noces de Jacob, qui découvre la tromperie au matin et devra travailler sept années supplémentaires pour épouser Rachel '),
        ref('Gn 29, 21-30', 'gn', 29, 21, 30),
        text('.'),
      ],
      [
        text('Moins aimée que sa sœur, elle donne cependant à Jacob ses quatre premiers fils, Ruben, Siméon, Lévi et Juda, en des noms qui expriment son espoir d\'être enfin regardée par son mari '),
        ref('Gn 29, 31-35', 'gn', 29, 31, 35),
        text('.'),
      ],
      [
        text('Dans la rivalité qui l\'oppose à Rachel pour la fécondité, elle donne encore naissance à Issachar, Zabulon et à une fille, Dina '),
        ref('Gn 30, 14-21', 'gn', 30, 14, 21),
        text('. Elle meurt avant Jacob et est enterrée dans la grotte de Makpéla, à Hébron, aux côtés d\'Abraham, de Sara, d\'Isaac et de Rébecca '),
        ref('Gn 49, 31', 'gn', 49, 31),
        text('. Le livre de Ruth rappelle plus tard qu\'elle et Rachel « ont bâti ensemble la maison d\'Israël » '),
        ref('Rt 4, 11', 'rt', 4, 11),
        text('.'),
      ],
    ],
    timeline: [
      { dateLabel: '1800 av. J.-C.', text: 'Fille aînée de Laban, substituée à sa sœur Rachel lors de la nuit de noces de Jacob.', placeId: 'haran' },
      { dateLabel: '1800 av. J.-C.', text: 'Épouse Jacob, qui devra encore servir sept ans pour Rachel.', placeId: 'haran' },
      { dateLabel: 'Après son mariage', text: 'Donne naissance à Ruben, Siméon, Lévi et Juda.', placeId: 'haran' },
      { dateLabel: 'Plus tard', text: 'Donne naissance à Issachar, Zabulon et à une fille, Dina.', placeId: 'haran' },
      { dateLabel: 'Fin de vie', text: 'Meurt avant Jacob et est enterrée dans la grotte de Makpéla, à Hébron.', placeId: 'hebron' },
    ],
    regionLabel: 'Harân (Mésopotamie), Canaan',
    locationsSummary: 'Originaire de Harân, elle s\'installe à Canaan avec Jacob et est enterrée dans la grotte de Makpéla, à Hébron.',
    places: [
      { id: 'haran', name: 'Harân', region: 'Mésopotamie', role: 'Mariage', lat: 36.865, lng: 39.0317 },
      { id: 'hebron', name: 'Hébron', region: 'Canaan', role: 'Sépulture', lat: 31.5246, lng: 35.1107 }
    ],
    churchTeaching: {
      text: 'Le livre de Ruth évoque Léa et Rachel comme les deux femmes qui, ensemble, « ont bâti la maison d\'Israël » (Rt 4, 11), reconnaissant leur rôle commun de mères des douze tribus. Par son fils Lévi naît la tribu sacerdotale, et par Juda la lignée royale et messianique dont le Christ descend selon la chair.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'jacob', relation: 'Époux' },
      { figureId: 'rachel', relation: 'Sœur et rivale' },
      { figureId: 'rebekah', relation: 'Belle-mère' },
    ]
  },

  rachel: {
    alternateNames: 'רָחֵל (Raḥel) · « brebis »',
    reperes: [
      { label: 'Époque', value: 'Patriarches' },
      { label: 'Origine', value: 'Harân, fille cadette de Laban' },
      { label: 'Sœur', value: 'Léa' },
      { label: 'Époux', value: 'Jacob' },
      { label: 'Fils', value: 'Joseph et Benjamin' },
      { label: 'Nom', value: 'hébreu raḥel, « brebis »' },
      { label: 'Occurrences', value: '28 versets liés' },
    ],
    biography: [
      [
        text('Rachel rencontre Jacob au puits, près de Harân, et Jacob accepte de servir sept ans son oncle Laban pour l\'épouser '),
        ref('Gn 29, 15-20', 'gn', 29, 15, 20),
        text(', mais Laban lui substitue d\'abord Léa, et Jacob doit servir sept années de plus pour Rachel.'),
      ],
      [
        text('Longtemps stérile et jalouse de sa sœur, elle conçoit enfin lorsque « Dieu se souvint d\'elle » et met au monde Joseph '),
        ref('Gn 30, 22-24', 'gn', 30, 22, 24),
        text('.'),
      ],
      [
        text('En chemin vers Canaan, alors que la famille approche de Bethléem, Rachel meurt en donnant naissance à Benjamin ; Jacob dresse une stèle sur sa tombe '),
        ref('Gn 35, 16-20', 'gn', 35, 16, 20),
        text('. L\'évangile de Matthieu applique à sa douleur maternelle l\'oracle de Jérémie sur « Rachel qui pleure ses enfants », en écho au massacre des saints Innocents '),
        ref('Mt 2, 17-18', 'mt', 2, 17, 18),
        text('.'),
      ],
    ],
    timeline: [
      { dateLabel: '1790 av. J.-C.', text: 'Rencontre Jacob au puits, près de Harân.', placeId: 'haran' },
      { dateLabel: '1790-1776 av. J.-C.', text: 'Jacob travaille quatorze ans pour l\'épouser, après avoir d\'abord reçu Léa par tromperie.', placeId: 'haran' },
      { dateLabel: 'Après une longue stérilité', text: 'Donne naissance à Joseph.', placeId: 'haran' },
      { dateLabel: '1770 av. J.-C.', text: 'Quitte Harân avec Jacob pour retourner à Canaan.', placeId: 'haran' },
      { dateLabel: 'Route de Bethléem', text: 'Meurt en donnant naissance à Benjamin.', placeId: 'tombe-rachel' },
    ],
    regionLabel: 'Harân (Mésopotamie), route de Bethléem',
    locationsSummary: 'Originaire de Harân, elle rejoint Canaan avec Jacob et meurt en chemin, près de Bethléem, où sa tombe est encore signalée par la tradition.',
    places: [
      { id: 'haran', name: 'Harân', region: 'Mésopotamie', role: 'Rencontre', lat: 36.865, lng: 39.0317 },
      { id: 'tombe-rachel', name: 'Tombeau de Rachel', region: 'Route de Bethléem', role: 'Mort', lat: 31.7193, lng: 35.2023 }
    ],
    churchTeaching: {
      text: 'L\'évangile de Matthieu applique à Rachel l\'oracle de Jérémie sur « Rachel qui pleure ses enfants » pour évoquer le massacre des saints Innocents ordonné par Hérode (Mt 2, 17-18), faisant de sa douleur de mère une figure de la souffrance devant l\'innocence persécutée.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'jacob', relation: 'Époux' },
      { figureId: 'leah', relation: 'Sœur et rivale' },
      { figureId: 'joseph-fils-jacob', relation: 'Fils' },
    ]
  },

  job: {
    alternateNames: 'אִיּוֹב (Iyov) · étymologie discutée',
    reperes: [
      { label: 'Époque', value: 'Présenté comme contemporain des patriarches ; rattachement historique incertain' },
      { label: 'Origine', value: 'Pays de Outs, à l\'est de Canaan (Jb 1, 1)' },
      { label: 'Famille', value: 'Sept fils et trois filles, remariés après l\'épreuve' },
      { label: 'Réputation', value: '« Le plus grand de tous les fils de l\'Orient » (Jb 1, 3)' },
      { label: 'Nom', value: 'hébreu Iyov, étymologie discutée' },
      { label: 'Œuvre', value: 'Le livre de Job, texte sapiential dont la datation reste débattue par les exégètes' },
      { label: 'Occurrences', value: '58 versets liés' },
    ],
    biography: [
      [
        text('Le livre de Job présente son personnage comme un homme intègre et craignant Dieu, habitant au pays de Outs, comblé de biens et d\'une nombreuse famille ; un « Adversaire » propose à Dieu de mettre à l\'épreuve la solidité de sa piété '),
        ref('Jb 1, 1-12', 'jb', 1, 1, 12),
        text(', et Job perd en un jour ses troupeaux, ses serviteurs et ses dix enfants.'),
      ],
      [
        text('Une seconde épreuve atteint sa propre chair, couverte d\'un ulcère douloureux ; sa femme l\'exhorte à maudire Dieu et à mourir, mais il refuse '),
        ref('Jb 2, 7-10', 'jb', 2, 7, 10),
        text('. Trois amis viennent le consoler, mais leurs longs discours l\'accusent d\'une faute cachée, tandis que Job proteste de son innocence et interroge Dieu sur le sens de sa souffrance.'),
      ],
      [
        text('Dieu répond enfin à Job depuis la tempête en l\'interrogeant sur les mystères de la création, et Job s\'incline devant une sagesse qui le dépasse '),
        ref('Jb 42, 1-6', 'jb', 42, 1, 6),
        text(', avant que Dieu ne lui rende, au double, tout ce qu\'il avait perdu '),
        ref('Jb 42, 10-17', 'jb', 42, 10, 17),
        text('. L\'épître de Jacques invite les chrétiens à se souvenir de « la persévérance de Job » '),
        ref('Jc 5, 11', 'jc', 5, 11),
        text('.'),
      ],
      [
        text(
          'Les Pères de l\'Église le tiennent pour une personne historique. Une tradition ancienne situe sa demeure dans le Hauran, d\'autres en Idumée, et le fait qu\'il offre lui-même les sacrifices '
        ),
        ref('Jb 1, 5', 'jb', 1, 5),
        text(
          ' a conduit à le placer bien avant Moïse. Le Martyrologe latin le mentionne le 10 mai, le grec le 6 mai.'
        )
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Job »',
        url: 'https://www.newadvent.org/cathen/08413a.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: 'Présenté comme contemporain des patriarches', text: 'Vit au pays de Outs, homme intègre et craignant Dieu.' },
      { dateLabel: 'Première épreuve', text: 'Perd en un jour ses troupeaux, ses serviteurs et ses dix enfants.' },
      { dateLabel: 'Seconde épreuve', text: 'Frappé d\'un ulcère douloureux, refuse de maudire Dieu.' },
      { dateLabel: 'Dialogues', text: 'Débat avec trois amis, puis avec un quatrième, Élihou, sur le sens de sa souffrance.' },
      { dateLabel: 'Théophanie', text: 'Dieu lui répond depuis la tempête et l\'interroge sur les mystères de la création.' },
      { dateLabel: 'Épilogue', text: 'Dieu restaure sa fortune au double et lui redonne sept fils et trois filles.' },
    ],
    regionLabel: 'Pays de Outs (à l\'est de Canaan)',
    locationsSummary: 'Le livre le situe au pays de Outs, région à l\'est de Canaan traditionnellement associée à Édom ; sa localisation précise reste discutée par les exégètes.',
    churchTeaching: {
      text: 'La tradition chrétienne retient de Job la figure du juste éprouvé qui refuse de renoncer à sa confiance en Dieu malgré la souffrance et l\'incompréhension de ses proches. L\'épître de Jacques invite les croyants à se souvenir de « la persévérance de Job » et de la façon dont « le Seigneur a conduit les choses », signe de sa tendresse et de sa miséricorde (Jc 5, 11).',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'jesus', relation: 'Préfiguration du juste souffrant, selon la lecture chrétienne' },
      { figureId: 'isaiah', relation: 'Thème biblique proche : la souffrance du juste' },
    ]
  },

  tamar: {
    alternateNames: 'תָּמָר (Tamar) · « palmier-dattier »',
    reperes: [
      { label: 'Époque', value: 'Patriarches' },
      { label: 'Origine', value: 'Cananéenne probable, intégrée à la famille de Juda' },
      { label: 'Époux', value: 'Er puis Onân, fils de Juda (par la loi du lévirat)' },
      { label: 'Fils', value: 'Pérès et Zérah (jumeaux)' },
      { label: 'Nom', value: 'hébreu tamar, « palmier-dattier »' },
      { label: 'Rôle', value: 'Ancêtre de la lignée de Juda, citée dans la généalogie de Jésus (Mt 1, 3)' },
      { label: 'Occurrences', value: '9 versets liés' },
    ],
    biography: [
      [
        text('Mariée à Er, fils aîné de Juda, qui meurt sans descendance à cause de sa méchanceté, Tamar est alors donnée par la loi du lévirat à son frère Onân, qui meurt à son tour ; craignant de perdre un troisième fils, Juda tarde à lui donner Shéla, le cadet '),
        ref('Gn 38, 6-11', 'gn', 38, 6, 11),
        text('.'),
      ],
      [
        text('Déguisée, elle se fait rencontrer par Juda lui-même sur la route de Timna et obtient de lui, comme gage, son sceau, son cordon et son bâton '),
        ref('Gn 38, 13-19', 'gn', 38, 13, 19),
        text('. Accusée d\'inconduite lorsque sa grossesse devient visible, elle produit ces objets pour prouver qui est le père ; Juda reconnaît alors : « Elle est plus juste que moi » '),
        ref('Gn 38, 24-26', 'gn', 38, 24, 26),
        text('.'),
      ],
      [
        text('Elle met au monde des jumeaux, Pérès et Zérah '),
        ref('Gn 38, 27-30', 'gn', 38, 27, 30),
        text('. Pérès devient l\'un des ancêtres de la lignée de David, mentionné dans la généalogie de Jésus selon Matthieu '),
        ref('Mt 1, 3', 'mt', 1, 3),
        text('.'),
      ],
    ],
    timeline: [
      { dateLabel: '1700 av. J.-C.', text: 'Épouse Er, fils aîné de Juda, qui meurt sans postérité.', placeId: 'adoullam' },
      { dateLabel: '1700 av. J.-C.', text: 'Épouse ensuite Onân, frère d\'Er, par la loi du lévirat ; il meurt à son tour.', placeId: 'adoullam' },
      { dateLabel: 'Attente', text: 'Juda tarde à lui donner son plus jeune fils Shéla.' },
      { dateLabel: 'Ruse', text: 'Déguisée, elle se fait engager par Juda lui-même sur le chemin de Timna.' },
      { dateLabel: 'Naissance', text: 'Met au monde des jumeaux, Pérès et Zérah.' },
      { dateLabel: 'Postérité', text: 'Pérès devient un ancêtre de la lignée de David, cité dans la généalogie de Jésus.' },
    ],
    regionLabel: 'Canaan, région de Timna et Kezib',
    locationsSummary: 'Vit dans la famille de Juda, dans le sud de Canaan, entre Adoullam, Timna et Kezib.',
    places: [
      { id: 'adoullam', name: 'Adoullam', region: 'Juda', role: 'Famille de Juda', lat: 31.655, lng: 34.96 }
    ],
    churchTeaching: {
      text: 'Tamar figure, avec Rahab, Ruth et Bethsabée, parmi les rares femmes de l\'Ancien Testament expressément nommées dans la généalogie de Jésus selon Matthieu (Mt 1, 3), signe que l\'histoire du salut inclut des parcours humains marqués par l\'irrégularité et que Dieu conduit son dessein par des voies inattendues.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'rahab', relation: 'Autre femme citée dans la généalogie de Jésus' },
      { figureId: 'ruth', relation: 'Descendante par alliance, dans la lignée de Pérès' },
      { figureId: 'jesus', relation: 'Ancêtre, par Pérès' },
    ]
  },

  aaron: {
    alternateNames: 'אַהֲרֹן (Aharon) · étymologie incertaine',
    reperes: [
      { label: 'Époque', value: 'Exode' },
      { label: 'Naissance', value: 'Égypte, tribu de Lévi' },
      { label: 'Parents', value: 'Amram et Jokébed' },
      { label: 'Frère et sœur', value: 'Moïse et Miriam' },
      { label: 'Épouse', value: 'Élishéba' },
      { label: 'Fils', value: 'Nadab, Abihou, Éléazar, Itamar' },
      { label: 'Fonction', value: 'Premier grand prêtre d\'Israël' },
      { label: 'Âge à la mort', value: '123 ans (Nb 33, 39)' },
      { label: 'Occurrences', value: '340 versets liés' },
    ],
    biography: [
      [
        text('Frère aîné de Moïse, Aaron devient son porte-parole devant Pharaon, car Moïse se dit « à la parole lourde » ; il accomplit avec lui les signes destinés à convaincre Pharaon de libérer le peuple hébreu '),
        ref('Ex 4, 14-16', 'ex', 4, 14, 16),
        text('.'),
      ],
      [
        text('Alors que Moïse reçoit la Loi sur le mont Sinaï, Aaron cède à la pression du peuple impatient et fabrique un veau d\'or que l\'on se met à adorer '),
        ref('Ex 32, 1-6', 'ex', 32, 1, 6),
        text('. Il est pourtant consacré, avec ses fils, premier grand prêtre d\'Israël, selon le rituel prescrit par la Loi '),
        ref('Lv 8, 1-13', 'lv', 8, 1, 13),
        text('.'),
      ],
      [
        text('Avec Miriam, il conteste un temps l\'autorité de Moïse à propos de son épouse couchite, avant que Miriam ne soit seule frappée d\'une maladie de peau et guérie sur l\'intercession de Moïse '),
        ref('Nb 12, 1-15', 'nb', 12, 1, 15),
        text('. Aaron meurt sur le mont Hor, où ses vêtements sacerdotaux sont transférés à son fils Éléazar '),
        ref('Nb 20, 22-29', 'nb', 20, 22, 29),
        text('.'),
      ],
      [
        text(
          'Arrière-petit-fils de Lévi, il a quatre-vingt-trois ans lors de la mission auprès de Pharaon '
        ),
        ref('Ex 7, 7', 'ex', 7, 7),
        text(' et épouse Élishéba, sœur de Nahshon, qui lui donne quatre fils '),
        ref('Ex 6, 23', 'ex', 6, 23),
        text('. Son sacerdoce est contesté par Coré et ses partisans, puis confirmé par Dieu '),
        ref('Nb 16, 1-35', 'nb', 16, 1, 35),
        text('.')
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Aaron »',
        url: 'https://www.newadvent.org/cathen/01003a.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: '1250 av. J.-C.', text: 'Porte-parole de Moïse devant Pharaon, accomplit des signes avec son bâton.', placeId: 'egypte' },
      { dateLabel: 'Exode', text: 'Traverse la mer Rouge et le désert avec le peuple hébreu.', placeId: 'mer-rouge' },
      { dateLabel: 'Mont Sinaï', text: 'Cède à la pression du peuple et fabrique le veau d\'or en l\'absence de Moïse.', placeId: 'sinai' },
      { dateLabel: 'Mont Sinaï', text: 'Consacré premier grand prêtre d\'Israël avec ses fils.', placeId: 'sinai' },
      { dateLabel: 'Désert', text: 'Conteste un temps l\'autorité de Moïse aux côtés de Miriam.' },
      { dateLabel: '123 ans', text: 'Meurt sur le mont Hor ; sa charge sacerdotale passe à son fils Éléazar.', placeId: 'hor' },
    ],
    regionLabel: 'Égypte, mont Sinaï, désert, mont Hor',
    locationsSummary: 'Né en Égypte, accompagne Moïse à travers le désert jusqu\'au Sinaï, où il devient grand prêtre ; meurt sur le mont Hor, aux confins d\'Édom.',
    places: [
      { id: 'egypte', name: 'Égypte', region: 'Delta du Nil', role: 'Porte-parole', lat: 30.8, lng: 31.8 },
      { id: 'mer-rouge', name: 'Mer Rouge', region: 'Égypte', role: 'Traversée', lat: 29.95, lng: 32.55 },
      { id: 'sinai', name: 'Mont Sinaï', region: 'Sinaï', role: 'Grand prêtre', lat: 28.5394, lng: 33.975 },
      { id: 'hor', name: 'Mont Hor', region: 'Édom', role: 'Mort', lat: 30.3167, lng: 35.4069 }
    ],
    churchTeaching: {
      text: 'Le Catéchisme voit dans le sacerdoce lévitique institué avec Aaron une préfiguration imparfaite et provisoire du sacerdoce unique du Christ, seul grand prêtre selon l\'ordre nouveau annoncé par l\'épître aux Hébreux (§ 1541, 1544). L\'épisode du veau d\'or rappelle aussi la fragilité du meilleur des hommes face à la pression du nombre.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'moise', relation: 'Frère' },
      { figureId: 'miriam', relation: 'Sœur' },
      { figureId: 'zipporah', relation: 'Belle-sœur' },
    ]
  },

  miriam: {
    alternateNames: 'מִרְיָם (Miryam) · sens discuté (« bien-aimée » ou « amertume »)',
    reperes: [
      { label: 'Époque', value: 'Exode' },
      { label: 'Naissance', value: 'Égypte, tribu de Lévi' },
      { label: 'Parents', value: 'Amram et Jokébed' },
      { label: 'Frères', value: 'Moïse et Aaron' },
      { label: 'Titre', value: 'Prophétesse (Ex 15, 20)' },
      { label: 'Occurrences', value: '14 versets liés' },
    ],
    biography: [
      [
        text('Jeune fille, elle veille sur son petit frère Moïse déposé dans un panier sur le Nil, et propose habilement à la fille de Pharaon que leur propre mère devienne sa nourrice '),
        ref('Ex 2, 4-8', 'ex', 2, 4, 8),
        text('.'),
      ],
      [
        text('Après la traversée de la mer Rouge, Miriam, appelée « la prophétesse », entraîne les femmes dans un chant et une danse célébrant la victoire de Dieu sur l\'armée égyptienne '),
        ref('Ex 15, 20-21', 'ex', 15, 20, 21),
        text('.'),
      ],
      [
        text('Plus tard, avec Aaron, elle conteste l\'autorité de Moïse et revendique une égale part dans le don prophétique ; elle est seule frappée d\'une maladie de peau pendant sept jours, avant d\'être guérie sur l\'intercession de Moïse '),
        ref('Nb 12, 1-15', 'nb', 12, 1, 15),
        text('. Elle meurt et est enterrée à Cadès, dans le désert de Cîn '),
        ref('Nb 20, 1', 'nb', 20, 1),
        text('.'),
      ],
    ],
    timeline: [
      { dateLabel: '1250 av. J.-C.', text: 'Veille sur son frère Moïse enfant, déposé dans un panier sur le Nil.', placeId: 'egypte' },
      { dateLabel: 'Traversée de la mer Rouge', text: 'Conduit les femmes dans un chant et une danse de victoire, en tant que prophétesse.', placeId: 'mer-rouge' },
      { dateLabel: 'Désert', text: 'Conteste avec Aaron l\'autorité de Moïse ; frappée d\'une maladie de peau puis guérie.' },
      { dateLabel: '1250 av. J.-C.', text: 'Meurt à Cadès, dans le désert de Cîn.', placeId: 'cades' },
    ],
    regionLabel: 'Égypte, mer Rouge, désert de Cîn (Cadès)',
    locationsSummary: 'Née en Égypte, traverse la mer Rouge avec le peuple hébreu et meurt à Cadès, dans le désert de Cîn, où elle est enterrée.',
    places: [
      { id: 'egypte', name: 'Égypte', region: 'Delta du Nil', role: 'Nil', lat: 30.8, lng: 31.8 },
      { id: 'mer-rouge', name: 'Mer Rouge', region: 'Égypte', role: 'Cantique', lat: 29.95, lng: 32.55 },
      { id: 'cades', name: 'Cadès', region: 'Désert de Cîn', role: 'Mort', lat: 30.6167, lng: 34.4167 }
    ],
    churchTeaching: {
      text: 'Miriam est la première femme de la Bible à recevoir le titre de prophétesse (Ex 15, 20) ; son chant après la traversée de la mer Rouge, l\'un des plus anciens fragments poétiques bibliques, annonce le cantique de Moïse. La tradition retient d\'elle à la fois ce rôle de conductrice de la louange et l\'épisode de sa contestation, invitation à l\'humilité devant l\'autorité que Dieu établit.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'moise', relation: 'Frère' },
      { figureId: 'aaron', relation: 'Frère' },
      { figureId: 'zipporah', relation: 'Belle-sœur' },
    ]
  },

  zipporah: {
    alternateNames: 'צִפֹּרָה (Tsippora) · « petit oiseau »',
    reperes: [
      { label: 'Époque', value: 'Exode' },
      { label: 'Origine', value: 'Madiân, fille de Jéthro (Réouel), prêtre de Madiân' },
      { label: 'Époux', value: 'Moïse' },
      { label: 'Fils', value: 'Guershom et Éliézer' },
      { label: 'Nom', value: 'hébreu Tsippora, « petit oiseau »' },
      { label: 'Occurrences', value: '6 versets liés' },
    ],
    biography: [
      [
        text('Moïse, en fuite d\'Égypte, aide les sept filles du prêtre de Madiân à abreuver leur troupeau au puits ; leur père Jéthro lui donne en mariage l\'une d\'elles, Séphora '),
        ref('Ex 2, 16-22', 'ex', 2, 16, 22),
        text('.'),
      ],
      [
        text('Sur le chemin du retour vers l\'Égypte survient un épisode nocturne obscur où Dieu menace la vie de Moïse ; Séphora circoncit alors leur fils et touche les pieds de Moïse avec le prépuce, l\'appelant « époux de sang », détournant ainsi le danger '),
        ref('Ex 4, 24-26', 'ex', 4, 24, 26),
        text('.'),
      ],
      [
        text('Plus tard, alors que Moïse conduit le peuple au désert, Jéthro lui ramène Séphora et leurs deux fils, Guershom et Éliézer, près de la montagne de Dieu '),
        ref('Ex 18, 1-6', 'ex', 18, 1, 6),
        text('.'),
      ],
    ],
    timeline: [
      { dateLabel: 'Madiân', text: 'Rencontre Moïse en fuite d\'Égypte, au puits.', placeId: 'madian' },
      { dateLabel: 'Madiân', text: 'Épouse Moïse, donnée en mariage par son père Jéthro.', placeId: 'madian' },
      { dateLabel: 'Retour vers l\'Égypte', text: 'Circoncit leur fils et touche les pieds de Moïse, évitant un danger mortel.' },
      { dateLabel: 'Désert du Sinaï', text: 'Ramenée à Moïse par Jéthro avec leurs deux fils.', placeId: 'sinai' },
    ],
    regionLabel: 'Madiân, désert du Sinaï',
    locationsSummary: 'Originaire de Madiân, à l\'est du golfe d\'Aqaba, elle rejoint Moïse en Égypte puis le retrouve au désert, près de la montagne de Dieu.',
    places: [
      { id: 'madian', name: 'Madiân', region: 'Arabie', role: 'Rencontre', lat: 28.48, lng: 35 },
      { id: 'sinai', name: 'Mont Sinaï', region: 'Sinaï', role: 'Retrouvailles', lat: 28.5394, lng: 33.975 }
    ],
    churchTeaching: {
      text: 'L\'épisode où Séphora circoncit son fils pour détourner un danger mortel pesant sur Moïse (Ex 4, 24-26) reste l\'un des passages les plus discutés du Pentateuque ; la tradition juive et chrétienne y lit généralement un rappel de l\'exigence absolue de l\'alliance et du signe de la circoncision, que Moïse lui-même, pourtant appelé par Dieu, ne pouvait négliger.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'moise', relation: 'Époux' },
      { figureId: 'aaron', relation: 'Beau-frère' },
      { figureId: 'miriam', relation: 'Belle-sœur' },
    ]
  },

  joshua: {
    alternateNames: 'יְהוֹשֻׁעַ (Yehoshua), « YHWH sauve » · appelé d\'abord Hoshéa (Nb 13, 16)',
    reperes: [
      { label: 'Époque', value: 'Exode' },
      { label: 'Origine', value: 'Tribu d\'Éphraïm, fils de Noun' },
      { label: 'Fonction', value: 'Assistant de Moïse puis son successeur à la tête d\'Israël' },
      { label: 'Âge à la mort', value: '110 ans (Jos 24, 29)' },
      { label: 'Nom', value: 'renommé Josué par Moïse, « YHWH sauve » (Nb 13, 16)' },
      { label: 'Occurrences', value: '218 versets liés' },
    ],
    biography: [
      [
        text('Envoyé avec Caleb et dix autres chefs explorer Canaan, Josué est l\'un des deux seuls, avec Caleb, à rapporter un avis favorable et à exhorter le peuple à faire confiance à Dieu '),
        ref('Nb 14, 6-9', 'nb', 14, 6, 9),
        text('.'),
      ],
      [
        text('Moïse le désigne comme son successeur, sur l\'ordre de Dieu, et lui impose les mains devant le grand prêtre Éléazar et toute la communauté '),
        ref('Nb 27, 18-23', 'nb', 27, 18, 23),
        text('.'),
      ],
      [
        text('Après la mort de Moïse, Josué fait traverser le Jourdain à sec au peuple d\'Israël '),
        ref('Jos 3, 14-17', 'jos', 3, 14, 17),
        text(' et dirige la conquête de Canaan, dont la prise de Jéricho '),
        ref('Jos 6, 1-20', 'jos', 6, 1, 20),
        text('. Avant de mourir, il réunit le peuple à Sichem et l\'appelle à renouveler l\'alliance : « Quant à moi et ma maison, nous servirons le Seigneur » '),
        ref('Jos 24, 14-15', 'jos', 24, 14, 15),
        text('.'),
      ],
      [
        text(
          'Après la mort de Moïse, il est « rempli de l\'esprit de sagesse » et le peuple lui obéit '
        ),
        ref('Dt 34, 9', 'dt', 34, 9),
        text(
          '. Son nom étant le même que celui de Jésus, plusieurs Pères, à la suite d\'Origène, voient en lui une figure du Sauveur.'
        )
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Josue (Joshua) »',
        url: 'https://www.newadvent.org/cathen/08524a.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: '1250 av. J.-C.', text: 'L\'un des douze espions envoyés reconnaître Canaan ; avec Caleb, seul à rapporter un avis favorable.', placeId: 'cades' },
      { dateLabel: 'Désert', text: 'Désigné par Moïse comme son successeur, rempli de l\'esprit par l\'imposition des mains.' },
      { dateLabel: 'Mort de Moïse', text: 'Prend la tête du peuple d\'Israël.' },
      { dateLabel: 'Passage du Jourdain', text: 'Fait traverser le fleuve à sec au peuple, en vue de Jéricho.', placeId: 'jourdain' },
      { dateLabel: 'Conquête de Canaan', text: 'Dirige la prise de Jéricho et la campagne de conquête du pays.', placeId: 'jericho' },
      { dateLabel: '110 ans', text: 'Réunit le peuple à Sichem pour renouveler l\'alliance avant de mourir.', placeId: 'sichem' },
    ],
    regionLabel: 'Désert du Sinaï, Jourdain, Canaan (Jéricho, Sichem)',
    locationsSummary: 'Traverse le désert avec Moïse, franchit le Jourdain à la tête d\'Israël et conduit la conquête de Canaan, de Jéricho à Sichem.',
    places: [
      { id: 'cades', name: 'Cadès', region: 'Désert de Cîn', role: 'Espions', lat: 30.6167, lng: 34.4167 },
      { id: 'jourdain', name: 'Jourdain', region: 'Vallée du Jourdain', role: 'Passage', lat: 31.837, lng: 35.547 },
      { id: 'jericho', name: 'Jéricho', region: 'Vallée du Jourdain', role: 'Conquête', lat: 31.871, lng: 35.444 },
      { id: 'sichem', name: 'Sichem', region: 'Canaan', role: 'Alliance', lat: 32.2137, lng: 35.2817 }
    ],
    churchTeaching: {
      text: 'Le nom de Josué, identique en hébreu à celui de Jésus (Yehoshua, « YHWH sauve »), a été lu par la tradition chrétienne comme une préfiguration : de même que Josué fait entrer le peuple dans la terre promise, le Christ conduit les croyants dans le repos définitif de Dieu (cf. He 4, 8-10).',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'moise', relation: 'Successeur de' },
      { figureId: 'caleb', relation: 'Compagnon fidèle' },
      { figureId: 'rahab', relation: 'Épargnée lors de la prise de Jéricho' },
    ]
  },

  caleb: {
    alternateNames: 'כָּלֵב (Kalev) · « chien », ou, selon une autre lecture, « tout cœur » (kol-lev)',
    reperes: [
      { label: 'Époque', value: 'Exode' },
      { label: 'Origine', value: 'Tribu de Juda, fils de Yefounné, du clan des Qenizites' },
      { label: 'Fonction', value: 'L\'un des douze espions envoyés en Canaan, puis chef de la tribu de Juda' },
      { label: 'Fille', value: 'Akhsa' },
      { label: 'Nom', value: 'hébreu Kalev, « chien », ou « tout cœur » (kol-lev)' },
      { label: 'Âge lors de la conquête', value: '85 ans (Jos 14, 10)' },
      { label: 'Occurrences', value: '32 versets liés' },
    ],
    biography: [
      [
        text('Envoyé avec Josué et dix autres chefs explorer Canaan, Caleb fait taire seul devant le peuple les craintes suscitées par le rapport des autres espions : « Montons, emparons-nous du pays, car nous en sommes capables » '),
        ref('Nb 13, 30', 'nb', 13, 30),
        text('.'),
      ],
      [
        text('En récompense de sa fidélité, Dieu promet que lui seul, avec Josué, de toute la génération sortie d\'Égypte, entrera dans le pays promis, car « il a suivi le Seigneur pleinement » '),
        ref('Nb 14, 22-24', 'nb', 14, 22, 24),
        text('.'),
      ],
      [
        text('Quarante-cinq ans plus tard, à quatre-vingt-cinq ans, Caleb réclame et conquiert la région montagneuse d\'Hébron, promise par Moïse '),
        ref('Jos 14, 10-14', 'jos', 14, 10, 14),
        text(', puis donne sa fille Akhsa en mariage à Otniel, vainqueur de Kiryat-Séfer, à qui elle demande et obtient des sources d\'eau '),
        ref('Jos 15, 16-19', 'jos', 15, 16, 19),
        text('.'),
      ],
      [
        text('Moïse le désigne parmi les commissaires chargés de partager le pays '),
        ref('Nb 34, 19', 'nb', 34, 19),
        text(
          '. Le district d\'Hébron lui revient, mais la ville elle-même est attribuée aux prêtres '
        ),
        ref('Jos 21, 11-13', 'jos', 21, 11, 13),
        text(
          '. Son titre de Qenizite laisse penser qu\'il n\'était pas israélite de naissance, mais adopté dans la tribu de Juda. Il est loué dans le Siracide '
        ),
        ref('Si 46, 9', 'si', 46, 9),
        text(' et dans le premier livre des Maccabées '),
        ref('1M 2, 56', '1m', 2, 56),
        text('.')
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Caleb »',
        url: 'https://www.newadvent.org/cathen/03157a.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: '1250 av. J.-C.', text: 'Envoyé espionner Canaan avec Josué et dix autres chefs.', placeId: 'cades' },
      { dateLabel: 'Désert', text: 'Seul avec Josué à exhorter le peuple à la confiance, contre l\'avis de la majorité.', placeId: 'cades' },
      { dateLabel: 'Promesse divine', text: 'Reçoit l\'assurance d\'entrer dans la terre promise, seul avec Josué de sa génération.', placeId: 'cades' },
      { dateLabel: '85 ans', text: 'Reçoit en partage et conquiert la région d\'Hébron.', placeId: 'hebron' },
      { dateLabel: 'Après la conquête', text: 'Donne sa fille Akhsa en mariage à Otniel, vainqueur de Kiryat-Séfer.' },
    ],
    regionLabel: 'Désert du Sinaï, région d\'Hébron (Canaan)',
    locationsSummary: 'Traverse le désert avec Israël puis reçoit en héritage la région montagneuse d\'Hébron, dans le sud de Canaan, qu\'il conquiert à 85 ans.',
    places: [
      { id: 'cades', name: 'Cadès', region: 'Désert de Cîn', role: 'Espions', lat: 30.6167, lng: 34.4167 },
      { id: 'hebron', name: 'Hébron', region: 'Canaan', role: 'Héritage', lat: 31.5246, lng: 35.1107 }
    ],
    churchTeaching: {
      text: 'Caleb, avec Josué, incarne dans la tradition biblique la fidélité de ceux qui, contre l\'avis du plus grand nombre, gardent confiance dans la promesse de Dieu ; le texte souligne à plusieurs reprises qu\'il « suivit pleinement le Seigneur » (Nb 14, 24 ; Jos 14, 8-9), formule reprise comme modèle de persévérance dans la foi.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'joshua', relation: 'Compagnon fidèle' },
      { figureId: 'achsah', relation: 'Fille' },
      { figureId: 'moise', relation: 'Chef sous l\'autorité duquel il sert' },
    ]
  },

  eli: {
    alternateNames: 'עֵלִי (Eli), sens discuté, peut-être « élevé » (racine ‘alah)',
    reperes: [
      { label: 'Époque', value: 'Juges, fin de la période (avant l\'instauration de la royauté)' },
      { label: 'Fonction', value: 'Grand prêtre et juge d\'Israël, au sanctuaire de Silo' },
      { label: 'Fils', value: 'Hophni et Phinéas, prêtres indignes' },
      { label: 'Disciple', value: 'Samuel, confié à lui dès l\'enfance par Anne' },
      { label: 'Durée du jugement', value: 'Quarante ans (1S 4, 18)' },
      { label: 'Mort', value: 'Silo, à l\'annonce de la prise de l\'arche par les Philistins' },
      { label: 'Occurrences', value: '34 versets liés' },
    ],
    biography: [
      [
        text('Prêtre et juge au sanctuaire de Silo, où repose l\'arche d\'alliance, Éli accueille Anne venue prier avec ferveur pour obtenir un enfant ; la prenant d\'abord pour une femme ivre, il finit par bénir sa demande '),
        ref('1S 1, 12-18', '1s', 1, 12, 18),
        text('.'),
      ],
      [
        text('Si sa piété personnelle n\'est pas mise en cause, ses fils Hophni et Phinéas, prêtres à Silo, s\'approprient indûment les offrandes du peuple, sans qu\'Éli parvienne à les corriger '),
        ref('1S 2, 12-17', '1s', 2, 12, 17),
        text('. C\'est pourtant lui qui recueille Samuel, l\'enfant qu\'Anne lui a consacré, et qui l\'aide à reconnaître la voix de Dieu qui l\'appelle de nuit dans le sanctuaire '),
        ref('1S 3, 1-10', '1s', 3, 1, 10),
        text('.'),
      ],
      [
        text('Lorsque les Philistins s\'emparent de l\'arche et tuent Hophni et Phinéas au combat, un messager vient annoncer la nouvelle à Éli, assis en sentinelle près de la porte : à l\'évocation de l\'arche perdue, le vieillard tombe à la renverse de son siège, se brise la nuque et meurt, à quatre-vingt-dix-huit ans, après quarante ans de jugement sur Israël '),
        ref('1S 4, 12-18', '1s', 4, 12, 18),
        text('.'),
      ],
      [
        text(
          'Descendant d\'Aaron par Itamar, il reçoit un avertissement divin : le sacerdoce sera retiré à sa maison '
        ),
        ref('1S 2, 27-36', '1s', 2, 27, 36),
        text(
          '. La parole s\'accomplit plus d\'un siècle plus tard, quand Salomon écarte son descendant Abiatar '
        ),
        ref('1R 2, 27', '1r', 2, 27),
        text('. Samuel lui succède comme juge '),
        ref('1S 7, 15', '1s', 7, 15),
        text('.')
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Heli (Eli) »',
        url: 'https://www.newadvent.org/cathen/07204b.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: 'Vers 1140 av. J.-C.', text: 'Prêtre et juge établi au sanctuaire de Silo.', placeId: 'silo' },
      { dateLabel: 'Vers 1100 av. J.-C.', text: 'Accueille la prière d\'Anne et bénit sa demande d\'un fils.', placeId: 'silo' },
      { dateLabel: 'Enfance de Samuel', text: 'Forme Samuel au service du sanctuaire, l\'aide à reconnaître l\'appel de Dieu.', placeId: 'silo' },
      { dateLabel: 'Fin de vie', text: 'Corruption persistante de ses fils Hophni et Phinéas malgré ses remontrances.', placeId: 'silo' },
      { dateLabel: '1100 av. J.-C.', text: 'Mort à Silo à l\'annonce de la prise de l\'arche et de la mort de ses fils.', placeId: 'silo' },
    ],
    regionLabel: 'Silo, en Éphraïm',
    locationsSummary: 'Exerce toute sa vie au sanctuaire de Silo, en Éphraïm, où est conservée l\'arche d\'alliance avant sa capture par les Philistins.',
    places: [
      { id: 'silo', name: 'Silo', region: 'Éphraïm', role: 'Sanctuaire', lat: 32.0553, lng: 35.2896 }
    ],
    churchTeaching: {
      text: 'La figure d\'Éli, prêtre pieux mais père incapable de corriger ses fils, est traditionnellement lue comme un avertissement sur la responsabilité de la transmission de la foi : la piété personnelle ne dispense pas de l\'exigence éducative envers ceux dont on a la charge.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'samuel', relation: 'Disciple qu\'il forme et confie à Dieu' },
      { figureId: 'hannah', relation: 'Mère de Samuel, qu\'il bénit' },
      { figureId: 'saul', relation: 'Premier roi, oint après la fin de son jugement' },
    ]
  },

  hannah: {
    alternateNames: 'חַנָּה (Channah), « grâce, faveur »',
    reperes: [
      { label: 'Époque', value: 'Juges, fin de la période' },
      { label: 'Origine', value: 'Rama (Ramataïm-Çophim), en Éphraïm' },
      { label: 'Époux', value: 'Elqana, qui a deux épouses, Anne et Peninna' },
      { label: 'Fils', value: 'Samuel, puis trois autres fils et deux filles (1S 2, 21)' },
      { label: 'Vœu', value: 'Consacre Samuel comme naziréen au service de Dieu à Silo' },
      { label: 'Occurrences', value: '13 versets liés' },
    ],
    biography: [
      [
        text('Épouse d\'Elqana mais stérile, Anne est en butte aux moqueries de Peninna, la seconde femme de son mari, féconde. Un jour de pèlerinage à Silo, elle prie longuement, en silence, le cœur amer, et fait le vœu de consacrer à Dieu le fils qu\'elle demande '),
        ref('1S 1, 9-11', '1s', 1, 9, 11),
        text('.'),
      ],
      [
        text('Dieu se souvient d\'elle : elle met au monde Samuel puis, une fois l\'enfant sevré, le conduit elle-même à Silo pour le remettre au service du prêtre Éli, comme elle l\'avait promis '),
        ref('1S 1, 24-28', '1s', 1, 24, 28),
        text('.'),
      ],
      [
        text('Elle chante alors un cantique de louange exaltant le Dieu qui « relève le pauvre de la poussière », texte que la tradition chrétienne met en parallèle avec le Magnificat de Marie '),
        ref('1S 2, 1-10', '1s', 2, 1, 10),
        text('. Elle aura ensuite trois autres fils et deux filles '),
        ref('1S 2, 21', '1s', 2, 21, 21),
        text('.'),
      ],
    ],
    timeline: [
      { dateLabel: 'Vers 1090 av. J.-C.', text: 'Prière et vœu au sanctuaire de Silo, en présence du prêtre Éli.', placeId: 'silo' },
      { dateLabel: 'Vers 1085 av. J.-C.', text: 'Naissance de Samuel, réponse à sa prière.', placeId: 'rama' },
      { dateLabel: 'Après le sevrage', text: 'Consacre Samuel au service de Dieu à Silo.', placeId: 'silo' },
      { dateLabel: 'Même occasion', text: 'Chante le cantique de louange (1S 2).', placeId: 'silo' },
      { dateLabel: 'Suite de sa vie', text: 'Donne naissance à trois autres fils et deux filles.', placeId: 'rama' },
    ],
    regionLabel: 'Rama, en Éphraïm',
    locationsSummary: 'Vit à Rama, en Éphraïm, et se rend en pèlerinage annuel au sanctuaire de Silo où elle prie, puis consacre son fils Samuel.',
    places: [
      { id: 'rama', name: 'Rama', region: 'Benjamin', role: 'Foyer', lat: 31.8506, lng: 35.2306 },
      { id: 'silo', name: 'Silo', region: 'Éphraïm', role: 'Prière', lat: 32.0553, lng: 35.2896 }
    ],
    churchTeaching: {
      text: 'L\'Église voit traditionnellement dans le cantique d\'Anne une préfiguration du Magnificat de Marie (Lc 1, 46-55), et en elle un modèle de prière confiante, persévérante et féconde malgré l\'épreuve de la stérilité.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'eli', relation: 'Prêtre qui reçoit sa prière et son fils' },
      { figureId: 'samuel', relation: 'Fils' },
      { figureId: 'mary', relation: 'Son cantique annonce le Magnificat' },
    ]
  },

  gideon: {
    alternateNames: 'גִּדְעוֹן (Gidon), « celui qui abat, qui taille » · surnommé Yerouba\'al, « que Baal plaide contre lui » (Jg 6, 32)',
    reperes: [
      { label: 'Époque', value: 'Juges' },
      { label: 'Tribu', value: 'Manassé, clan d\'Abiézer' },
      { label: 'Père', value: 'Joas' },
      { label: 'Rôle', value: 'Cinquième juge d\'Israël, libérateur face aux Madianites' },
      { label: 'Épisode célèbre', value: 'Victoire sur les Madianites avec trois cents hommes' },
      { label: 'Fils', value: 'Soixante-dix fils, dont Abimélek' },
      { label: 'Occurrences', value: '39 versets liés' },
    ],
    biography: [
      [
        text('Alors qu\'il bat discrètement son blé pour le soustraire aux razzias madianites, Gédéon reçoit la visite de l\'ange du Seigneur, qui le salue « vaillant héros » et l\'envoie délivrer Israël '),
        ref('Jg 6, 11-16', 'jg', 6, 11, 16),
        text('. Sur ordre de Dieu, il détruit de nuit l\'autel de Baal de son père, ce qui lui vaut le surnom de Yerouba\'al '),
        ref('Jg 6, 25-32', 'jg', 6, 25, 32),
        text('.'),
      ],
      [
        text('Avant de partir au combat, il demande par deux fois à Dieu un signe sur la toison de laine '),
        ref('Jg 6, 36-40', 'jg', 6, 36, 40),
        text('. Puis Dieu réduit son armée de trente-deux mille à trois cents hommes, afin que la victoire ne soit attribuée qu\'à lui seul '),
        ref('Jg 7, 1-8', 'jg', 7, 1, 8),
        text(', et l\'attaque nocturne, aux trompettes et aux torches, met en déroute le camp madianite '),
        ref('Jg 7, 16-22', 'jg', 7, 16, 22),
        text('.'),
      ],
      [
        text('Après la victoire, le peuple lui propose la royauté héréditaire ; Gédéon la refuse en affirmant que seul le Seigneur doit régner sur Israël '),
        ref('Jg 8, 22-23', 'jg', 8, 22, 23),
        text(', avant de se laisser aller lui-même à confectionner un éphod d\'or qui devient un objet de culte idolâtre '),
        ref('Jg 8, 24-27', 'jg', 8, 24, 27),
        text('.'),
      ],
      [
        text(
          'Son nom signifie « celui qui abat ». Il vit à Ophra et bâtit un autel après l\'apparition de l\'ange '
        ),
        ref('Jg 6, 24', 'jg', 6, 24),
        text(
          '. Avant l\'attaque, il se glisse de nuit dans le camp ennemi et y entend raconter un songe qui le rassure '
        ),
        ref('Jg 7, 9-15', 'jg', 7, 9, 15),
        text(
          '. Il poursuit ensuite Zébah et Çalmunna, les capture et les met à mort, et punit au passage Soukkot et Penouël '
        ),
        ref('Jg 8, 10-21', 'jg', 8, 10, 21),
        text(
          '. Il meurt dans une heureuse vieillesse et est enterré dans le tombeau de son père '
        ),
        ref('Jg 8, 32', 'jg', 8, 32),
        text('.')
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Gideon »',
        url: 'https://www.newadvent.org/cathen/06402c.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: 'Vers 1150 av. J.-C.', text: 'Appel de l\'ange du Seigneur, alors qu\'il bat le blé en cachette.' },
      { dateLabel: 'Même période', text: 'Destruction de l\'autel de Baal de son père, surnommé Yerouba\'al.' },
      { dateLabel: 'Avant la bataille', text: 'Double signe de la toison demandé et accordé.' },
      { dateLabel: 'Vers 1150 av. J.-C.', text: 'Réduction de l\'armée à trois cents hommes ; déroute du camp madianite.', placeId: 'harod' },
      { dateLabel: 'Après la victoire', text: 'Refuse la royauté héréditaire offerte par le peuple.' },
      { dateLabel: 'Fin de vie', text: 'Fabrique un éphod d\'or qui devient objet d\'idolâtrie pour Israël.' },
    ],
    regionLabel: 'Ophra, terre de Manassé',
    locationsSummary: 'Originaire d\'Ophra, en territoire de Manassé, il combat les Madianites dans la vallée de Yizréel avant de rentrer dans sa ville natale.',
    places: [
      { id: 'harod', name: 'Source de Harod', region: 'Yizréel', role: 'Bataille', lat: 32.55, lng: 35.357 }
    ],
    churchTeaching: {
      text: 'L\'épître aux Hébreux cite Gédéon parmi les témoins de la foi (He 11, 32) : sa victoire remportée par une poignée d\'hommes est lue comme un exemple biblique où la force de Dieu se manifeste dans la faiblesse humaine plutôt que dans la puissance du nombre.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'deborah', relation: 'Autre juge libérateur d\'Israël' },
      { figureId: 'samson', relation: 'Autre juge libérateur d\'Israël' },
      { figureId: 'joshua', relation: 'Figure antérieure de la conquête de Canaan' },
    ]
  },

  deborah: {
    alternateNames: 'דְּבוֹרָה (Devorah), « abeille »',
    reperes: [
      { label: 'Époque', value: 'Juges' },
      { label: 'Rôle', value: 'Prophétesse et juge d\'Israël' },
      { label: 'Siège', value: 'Sous le palmier de Débora, entre Rama et Béthel' },
      { label: 'Époux', value: 'Lappidoth (Jg 4, 4)' },
      { label: 'Allié militaire', value: 'Baraq, fils d\'Abinoam' },
      { label: 'Œuvre', value: 'Cantique de Débora (Jg 5), tenu pour l\'un des plus anciens textes bibliques' },
      { label: 'Occurrences', value: '20 versets liés' },
    ],
    biography: [
      [
        text('Prophétesse, Débora juge Israël assise sous un palmier entre Rama et Béthel, en territoire d\'Éphraïm '),
        ref('Jg 4, 4-5', 'jg', 4, 4, 5),
        text('. Elle convoque Baraq et lui ordonne, au nom du Seigneur, de rassembler des hommes pour affronter Sisera, chef de l\'armée du roi cananéen Yabîn '),
        ref('Jg 4, 6-9', 'jg', 4, 6, 9),
        text(', Baraq n\'acceptant de partir qu\'à la condition qu\'elle l\'accompagne.'),
      ],
      [
        text('Sur son ordre, l\'armée israélite met en déroute les troupes de Sisera au mont Tabor '),
        ref('Jg 4, 14-16', 'jg', 4, 14, 16),
        text('. Sisera, en fuite, est finalement tué par Yaël, qui lui enfonce un piquet de tente dans la tempe pendant son sommeil '),
        ref('Jg 4, 17-21', 'jg', 4, 17, 21),
        text('.'),
      ],
      [
        text('Débora et Baraq célèbrent la victoire par un chant, tenu par les exégètes pour l\'un des textes poétiques les plus anciens de la Bible, exaltant l\'intervention de Dieu pour son peuple '),
        ref('Jg 5, 1-3', 'jg', 5, 1, 3),
        text('.'),
      ],
      [
        text(
          'Elle est juge au sens propre : les Israélites viennent lui soumettre leurs litiges '
        ),
        ref('Jg 4, 5', 'jg', 4, 5),
        text(
          ', alors que le titre désigne surtout des libérateurs et des chefs militaires pour les autres personnages du livre. Son chant la présente comme « une mère en Israël » '
        ),
        ref('Jg 5, 7', 'jg', 5, 7),
        text('.')
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Debbora »',
        url: 'https://www.newadvent.org/cathen/04663a.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: 'Vers 1150 av. J.-C.', text: 'Juge et prophétesse d\'Israël, siégeant entre Rama et Béthel.', placeId: 'rama' },
      { dateLabel: 'Même période', text: 'Convocation de Baraq pour affronter l\'armée cananéenne de Sisera.' },
      { dateLabel: 'Bataille du Tabor', text: 'Déroute de l\'armée de Sisera face aux troupes israélites.', placeId: 'thabor' },
      { dateLabel: 'Après la bataille', text: 'Mort de Sisera, tué par Yaël sous sa tente.' },
      { dateLabel: 'Vers 1150 av. J.-C.', text: 'Chant du cantique de Débora célébrant la victoire.' },
    ],
    regionLabel: 'Mont Éphraïm, mont Tabor',
    locationsSummary: 'Juge Israël dans le mont Éphraïm, entre Rama et Béthel, et conduit la bataille contre l\'armée cananéenne près du mont Tabor.',
    places: [
      { id: 'rama', name: 'Rama', region: 'Benjamin', role: 'Juge', lat: 31.8506, lng: 35.2306 },
      { id: 'thabor', name: 'Mont Thabor', region: 'Galilée', role: 'Bataille', lat: 32.6869, lng: 35.3906 }
    ],
    churchTeaching: {
      text: 'Figure rare de femme investie d\'une autorité à la fois prophétique, judiciaire et militaire, Débora est traditionnellement présentée comme un exemple de la manière dont Dieu suscite, en des temps de crise, des instruments inattendus pour sauver son peuple.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'gideon', relation: 'Autre juge libérateur d\'Israël' },
      { figureId: 'samson', relation: 'Autre juge libérateur d\'Israël' },
      { figureId: 'huldah', relation: 'Autre prophétesse d\'Israël' },
    ]
  },

  samson: {
    alternateNames: 'שִׁמְשׁוֹן (Shimshon), apparenté à shemesh, « soleil »',
    reperes: [
      { label: 'Époque', value: 'Juges' },
      { label: 'Tribu', value: 'Dan' },
      { label: 'Parents', value: 'Manoah et sa femme (non nommée)' },
      { label: 'Vœu', value: 'Naziréen dès le sein maternel (Jg 13, 5)' },
      { label: 'Liaison', value: 'Delila, de la vallée de Sorek' },
      { label: 'Mort', value: 'Gaza, temple du dieu Dagon' },
      { label: 'Occurrences', value: '38 versets liés' },
    ],
    biography: [
      [
        text('Sa naissance est annoncée par l\'ange du Seigneur à la femme de Manoah, jusque-là stérile : l\'enfant devra être naziréen dès sa naissance, appelé à commencer à délivrer Israël des Philistins '),
        ref('Jg 13, 3-5', 'jg', 13, 3, 5),
        text('. Devenu jeune homme, saisi par l\'Esprit du Seigneur, il déchire de ses mains nues un jeune lion '),
        ref('Jg 14, 5-6', 'jg', 14, 5, 6),
        text('.'),
      ],
      [
        text('Éprise de femmes philistines, sa vie se trouve à plusieurs reprises mêlée à ses ennemis, notamment lors de son mariage à Timna où il propose une énigme lors du banquet des noces '),
        ref('Jg 14, 12-18', 'jg', 14, 12, 18),
        text('. Plus tard, épris de Delila, il finit, malgré ses réponses trompeuses répétées, par lui révéler que sa force réside dans ses cheveux jamais coupés ; elle les fait couper pendant son sommeil et le livre aux Philistins, qui le capturent et lui crèvent les yeux '),
        ref('Jg 16, 4-21', 'jg', 16, 4, 21),
        text('.'),
      ],
      [
        text('Emprisonné à Gaza, ses cheveux repoussent. Amené au temple de Dagon pour divertir la foule, il prie une dernière fois pour retrouver sa force et fait s\'écrouler les colonnes de l\'édifice, périssant avec un grand nombre de Philistins '),
        ref('Jg 16, 23-30', 'jg', 16, 23, 30),
        text('. L\'épître aux Hébreux le compte parmi les témoins de la foi '),
        ref('He 11, 32', 'he', 11, 32, 32),
        text('.'),
      ],
      [
        text(
          'Son nom est rapproché du mot hébreu désignant le soleil. L\'ange revient auprès de ses parents et disparaît dans la flamme de leur holocauste '
        ),
        ref('Jg 13, 9-20', 'jg', 13, 9, 20),
        text(
          '. Après la trahison de l\'énigme, sa femme est donnée à un compagnon de noces. Samson se venge, les Philistins la brûlent avec son père, puis il se retire dans le rocher d\'Étam '
        ),
        ref('Jg 15, 1-8', 'jg', 15, 1, 8),
        text('.')
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Samson »',
        url: 'https://www.newadvent.org/cathen/13423a.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: 'Vers 1120 av. J.-C.', text: 'Naissance annoncée par l\'ange, consécration naziréenne.', placeId: 'tsorea' },
      { dateLabel: 'Jeunesse', text: 'Force donnée par l\'Esprit du Seigneur ; combat contre un lion à mains nues.' },
      { dateLabel: 'Mariage à Timna', text: 'Énigme posée au banquet, tensions avec les Philistins.', placeId: 'timna' },
      { dateLabel: 'Vers 1100 av. J.-C.', text: 'Liaison avec Delila, trahison, cheveux coupés, capture et cécité.', placeId: 'sorek' },
      { dateLabel: 'Emprisonnement', text: 'Repousse des cheveux à Gaza.', placeId: 'gaza' },
      { dateLabel: 'Fin de vie', text: 'Mort au temple de Dagon en abattant les colonnes de l\'édifice.', placeId: 'gaza' },
    ],
    regionLabel: 'Sorée, Timna, Gaza (frontière israélo-philistine)',
    locationsSummary: 'Né près de Çoréa, en territoire de Dan, il vit et combat à la frontière avec les Philistins, entre Timna, la vallée de Sorek et Gaza, où il meurt.',
    places: [
      { id: 'tsorea', name: 'Çoréa', region: 'Dan', role: 'Naissance', lat: 31.775, lng: 34.989 },
      { id: 'timna', name: 'Timna', region: 'Philistie', role: 'Mariage', lat: 31.7847, lng: 34.9122 },
      { id: 'sorek', name: 'Vallée de Sorek', region: 'Dan', role: 'Delila', lat: 31.76, lng: 34.96 },
      { id: 'gaza', name: 'Gaza', region: 'Philistie', role: 'Mort', lat: 31.5017, lng: 34.4668 }
    ],
    churchTeaching: {
      text: 'Juge marqué par des faiblesses personnelles, Samson est néanmoins compté par l\'épître aux Hébreux parmi les témoins de la foi (He 11, 32), illustration du thème biblique selon lequel Dieu accomplit ses desseins de délivrance à travers des instruments imparfaits.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'delilah', relation: 'Liaison, cause de sa chute' },
      { figureId: 'gideon', relation: 'Autre juge libérateur d\'Israël' },
      { figureId: 'deborah', relation: 'Autre juge libérateur d\'Israël' },
    ]
  },

  delilah: {
    alternateNames: 'דְּלִילָה (Delila), sens discuté, peut-être « celle qui languit » ou « la séductrice »',
    reperes: [
      { label: 'Époque', value: 'Juges' },
      { label: 'Origine', value: 'Vallée de Sorek, à la frontière israélo-philistine' },
      { label: 'Liaison', value: 'Samson' },
      { label: 'Rétribution', value: 'Onze cents pièces d\'argent promises par chaque chef philistin (Jg 16, 5)' },
      { label: 'Occurrences', value: '10 versets liés' },
    ],
    biography: [
      [
        text('Établie dans la vallée de Sorek, Delila est aimée de Samson. Les chefs philistins l\'approchent et lui promettent une forte somme d\'argent si elle découvre le secret de sa force extraordinaire '),
        ref('Jg 16, 4-5', 'jg', 16, 4, 5),
        text('.'),
      ],
      [
        text('Par trois fois, Samson lui donne une fausse réponse, qu\'elle vérifie chaque fois en appelant des Philistins cachés à le saisir ; usé par son insistance quotidienne, il finit par lui révéler que sa force tient à ses cheveux jamais coupés, en signe de son vœu de naziréat '),
        ref('Jg 16, 6-17', 'jg', 16, 6, 17),
        text('.'),
      ],
      [
        text('Elle l\'endort sur ses genoux, fait couper ses cheveux et le livre aux Philistins, qui s\'emparent de lui, lui crèvent les yeux et l\'emmènent enchaîné à Gaza '),
        ref('Jg 16, 18-21', 'jg', 16, 18, 21),
        text('.'),
      ],
    ],
    timeline: [
      { dateLabel: 'Vers 1100 av. J.-C.', text: 'Liaison avec Samson dans la vallée de Sorek.', placeId: 'sorek' },
      { dateLabel: 'Même période', text: 'Approchée par les chefs philistins, qui lui promettent de l\'argent.', placeId: 'sorek' },
      { dateLabel: 'Trois tentatives', text: 'Samson lui donne trois fausses réponses sur l\'origine de sa force.', placeId: 'sorek' },
      { dateLabel: 'Vers 1100 av. J.-C.', text: 'Révélation du secret, cheveux coupés, capture de Samson.', placeId: 'sorek' },
    ],
    regionLabel: 'Vallée de Sorek',
    locationsSummary: 'Vit dans la vallée de Sorek, zone frontalière entre le territoire de Dan et la Philistie, où se noue et se dénoue sa liaison avec Samson.',
    places: [
      { id: 'sorek', name: 'Vallée de Sorek', region: 'Dan', role: 'Trahison', lat: 31.76, lng: 34.96 }
    ],
    churchTeaching: {
      text: 'La tradition retient de Delila la figure d\'une trahison consommée pour de l\'argent, et voit dans son récit un avertissement classique sur le risque de compromettre, par faiblesse ou complaisance, une vocation ou un engagement consacré à Dieu.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'samson', relation: 'Liaison, dont elle cause la chute' },
      { figureId: 'rahab', relation: 'Autre figure féminine étrangère de la même époque, au destin contrasté' },
    ]
  },

  achsah: {
    alternateNames: 'עַכְסָה (Akhsah), « anneau de cheville »',
    reperes: [
      { label: 'Époque', value: 'Juges, au début de la période (conquête de Canaan)' },
      { label: 'Père', value: 'Caleb' },
      { label: 'Époux', value: 'Otniel, fils de Qenaz, futur premier juge d\'Israël' },
      { label: 'Dot', value: 'Terre du Néguev, puis sources d\'eau supérieures et inférieures' },
      { label: 'Occurrences', value: '4 versets liés' },
    ],
    biography: [
      [
        text('Caleb promet sa fille Aksa en mariage à qui s\'emparera de Qiryath-Sépher (Debir) ; c\'est Otniel, son parent, qui prend la ville et obtient ainsi sa main '),
        ref('Jos 15, 16-17', 'jos', 15, 16, 17),
        text('.'),
      ],
      [
        text('Le jour de ses noces, Aksa pousse Otniel à demander un champ à son père, puis se rend elle-même auprès de Caleb pour réclamer, en plus de la terre aride du Néguev déjà reçue, des sources d\'eau ; Caleb lui accorde les sources supérieures et les sources inférieures '),
        ref('Jos 15, 18-19', 'jos', 15, 18, 19),
        text('.'),
      ],
    ],
    timeline: [
      { dateLabel: 'Vers 1200 av. J.-C.', text: 'Promise par Caleb à celui qui prendrait Qiryath-Sépher.' },
      { dateLabel: 'Même période', text: 'Otniel s\'empare de la ville et l\'épouse.' },
      { dateLabel: 'Jour des noces', text: 'Demande et obtient de son père des sources d\'eau pour sa terre du Néguev.' },
    ],
    regionLabel: 'Néguev, région de Debir',
    locationsSummary: 'Établie dans la région aride du Néguev, autour de la ville de Debir (Qiryath-Sépher), conquise par son futur époux Otniel.',
    churchTeaching: {
      text: 'Le geste d\'Aksa, qui obtient de son père des sources d\'eau pour rendre féconde une terre aride, est traditionnellement lu comme un exemple de détermination et de la légitimité, dans le récit biblique, de demander ouvertement ce dont on a besoin pour vivre.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'caleb', relation: 'Père' },
      { figureId: 'joshua', relation: 'Chef d\'Israël au moment de la conquête' },
    ]
  },

  ruth: {
    alternateNames: 'רוּת (Rut), sens discuté, peut-être « compagne, amie » (de rea\'ut)',
    reperes: [
      { label: 'Époque', value: 'Juges' },
      { label: 'Origine', value: 'Moab' },
      { label: 'Belle-mère', value: 'Noémi' },
      { label: 'Premier époux', value: 'Mahlôn, fils de Noémi, mort à Moab' },
      { label: 'Second époux', value: 'Booz' },
      { label: 'Fils', value: 'Obed' },
      { label: 'Descendance', value: 'Arrière-grand-mère du roi David' },
      { label: 'Occurrences', value: '12 versets liés' },
    ],
    biography: [
      [
        text('Moabite, Ruth épouse Mahlôn, fils de Noémi et Elimélek, des Israélites exilés à Moab par la famine. Veuve après la mort de son mari et de son beau-père, elle choisit de rester auprès de Noémi et de retourner avec elle à Bethléem, prononçant les paroles célèbres : « Où tu iras j\'irai... ton peuple sera mon peuple, et ton Dieu sera mon Dieu » '),
        ref('Rt 1, 16-17', 'rt', 1, 16, 17),
        text('.'),
      ],
      [
        text('Pauvre et étrangère à Bethléem, elle glane les épis laissés par les moissonneurs pour subvenir aux besoins de Noémi et des siens, et se rend sans le savoir dans le champ de Booz, parent d\'Elimélek, qui la traite avec bienveillance '),
        ref('Rt 2, 8-12', 'rt', 2, 8, 12),
        text('.'),
      ],
      [
        text('Sur les conseils de Noémi, elle se présente de nuit à Booz sur l\'aire de battage pour lui rappeler son devoir de rédempteur familial '),
        ref('Rt 3, 7-11', 'rt', 3, 7, 11),
        text('. Booz l\'épouse après qu\'un parent plus proche a renoncé à son droit, et leur fils Obed devient le père de Jessé, et donc le grand-père de David '),
        ref('Rt 4, 13-17', 'rt', 4, 13, 17),
        text(', lignée que l\'évangile de Matthieu inscrit dans la généalogie de Jésus '),
        ref('Mt 1, 5', 'mt', 1, 5, 5),
        text('.'),
      ],
      [
        text(
          'Son histoire a d\'autant plus de relief qu\'elle est moabite, un peuple que la Loi exclut de l\'assemblée du Seigneur '
        ),
        ref('Dt 23, 4', 'dt', 23, 4),
        text(
          '. Elle devient pourtant l\'aïeule du fondateur de la monarchie hébraïque, et la généalogie finale du livre relie David à Pérès, fils de Juda '
        ),
        ref('Rt 4, 18-22', 'rt', 4, 18, 22),
        text('.')
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Book of Ruth »',
        url: 'https://www.newadvent.org/cathen/13276a.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: 'Vers 1100 av. J.-C.', text: 'Mariage à Mahlôn, fils de Noémi, exilés israélites à Moab.', placeId: 'moab' },
      { dateLabel: 'Veuvage', text: 'Choisit de suivre Noémi à Bethléem plutôt que de rester à Moab.', placeId: 'moab' },
      { dateLabel: 'Retour à Bethléem', text: 'Glane dans les champs de Booz, parent d\'Elimélek.', placeId: 'bethleem' },
      { dateLabel: 'Aire de battage', text: 'Se présente à Booz comme parente à racheter.', placeId: 'bethleem' },
      { dateLabel: 'Mariage', text: 'Épouse Booz ; naissance d\'Obed.', placeId: 'bethleem' },
      { dateLabel: 'Postérité', text: 'Devient l\'arrière-grand-mère de David, ancêtre du Christ.' },
    ],
    regionLabel: 'Moab puis Bethléem de Juda',
    locationsSummary: 'Originaire de Moab, elle s\'installe à Bethléem de Juda avec sa belle-mère Noémi, où elle glane puis se marie avec Booz.',
    places: [
      { id: 'moab', name: 'Moab', region: 'Moab', role: 'Origine', lat: 31.45, lng: 35.8 },
      { id: 'bethleem', name: 'Bethléem', region: 'Judée', role: 'Glanage', lat: 31.7054, lng: 35.2024 }
    ],
    churchTeaching: {
      text: 'Ruth, femme étrangère intégrée au peuple d\'Israël et devenue ancêtre de David puis du Christ, est une figure patristique classique de l\'universalité du salut : l\'Évangile de Matthieu la compte, avec Rahab, Tamar et Bethsabée, parmi les femmes de la généalogie de Jésus, préfigurant l\'appel des nations.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'naomi', relation: 'Belle-mère' },
      { figureId: 'boaz', relation: 'Époux' },
      { figureId: 'david', relation: 'Descendant' },
      { figureId: 'jesus', relation: 'Descendant' },
    ]
  },

  naomi: {
    alternateNames: 'נָעֳמִי (Noomi), « ma douceur » · se renomme elle-même Mara, « amère » (Rt 1, 20)',
    reperes: [
      { label: 'Époque', value: 'Juges' },
      { label: 'Origine', value: 'Bethléem de Juda, exilée à Moab' },
      { label: 'Époux', value: 'Elimélek' },
      { label: 'Fils', value: 'Mahlôn et Kilyôn' },
      { label: 'Belle-fille', value: 'Ruth' },
      { label: 'Occurrences', value: '21 versets liés' },
    ],
    biography: [
      [
        text('Fuyant une famine à Bethléem, Noémi s\'exile à Moab avec son époux Elimélek et leurs deux fils, qui y épousent des femmes moabites, Ruth et Orpa ; mais Elimélek et ses deux fils meurent, laissant Noémi et ses belles-filles veuves '),
        ref('Rt 1, 3-5', 'rt', 1, 3, 5),
        text('.'),
      ],
      [
        text('Apprenant que la famine a cessé à Bethléem, elle décide d\'y retourner et presse ses belles-filles de rester à Moab ; Orpa cède, mais Ruth insiste pour l\'accompagner '),
        ref('Rt 1, 8-17', 'rt', 1, 8, 17),
        text('. De retour, accablée par le deuil, elle demande qu\'on l\'appelle désormais Mara, « amère » '),
        ref('Rt 1, 19-21', 'rt', 1, 19, 21),
        text('.'),
      ],
      [
        text('C\'est elle qui conseille à Ruth de glaner chez Booz, son parent, puis qui organise sa démarche nocturne sur l\'aire de battage '),
        ref('Rt 3, 1-4', 'rt', 3, 1, 4),
        text('. Elle finit par porter dans ses bras Obed, le fils né de Ruth et Booz, ancêtre du roi David '),
        ref('Rt 4, 14-17', 'rt', 4, 14, 17),
        text('.'),
      ],
    ],
    timeline: [
      { dateLabel: 'Vers 1110 av. J.-C.', text: 'Exil à Moab avec Elimélek et leurs deux fils, fuyant la famine.', placeId: 'moab' },
      { dateLabel: 'À Moab', text: 'Mort d\'Elimélek et de ses deux fils ; Noémi reste seule avec ses belles-filles.', placeId: 'moab' },
      { dateLabel: 'Retour à Bethléem', text: 'Presse Ruth et Orpa de rester à Moab ; Ruth choisit de la suivre.' },
      { dateLabel: 'Vers 1100 av. J.-C.', text: 'Se fait appeler Mara, « amère », en signe de son deuil.', placeId: 'bethleem' },
      { dateLabel: 'À Bethléem', text: 'Organise le mariage de Ruth avec Booz.', placeId: 'bethleem' },
      { dateLabel: 'Suite de sa vie', text: 'Nourrice d\'Obed, futur grand-père de David.', placeId: 'bethleem' },
    ],
    regionLabel: 'Moab puis Bethléem de Juda',
    locationsSummary: 'Exilée à Moab avec sa famille, elle revient veuve à Bethléem de Juda, accompagnée de sa belle-fille Ruth.',
    places: [
      { id: 'moab', name: 'Moab', region: 'Moab', role: 'Exil', lat: 31.45, lng: 35.8 },
      { id: 'bethleem', name: 'Bethléem', region: 'Judée', role: 'Retour', lat: 31.7054, lng: 35.2024 }
    ],
    churchTeaching: {
      text: 'Le parcours de Noémi, marqué par le deuil puis la restauration de l\'espérance grâce à la fidélité de Ruth, illustre la providence divine agissant à travers la loyauté familiale ordinaire, thème classique de la lecture chrétienne du livre de Ruth.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'ruth', relation: 'Belle-fille' },
      { figureId: 'boaz', relation: 'Parent, dont elle favorise le mariage avec Ruth' },
      { figureId: 'david', relation: 'Descendant' },
    ]
  },

  boaz: {
    alternateNames: 'בֹּעַז (Boaz), sens discuté, peut-être « en lui est la force »',
    reperes: [
      { label: 'Époque', value: 'Juges' },
      { label: 'Origine', value: 'Bethléem de Juda, parent d\'Elimélek' },
      { label: 'Épouse', value: 'Ruth' },
      { label: 'Fils', value: 'Obed' },
      { label: 'Descendance', value: 'Grand-père de Jessé, arrière-grand-père de David' },
      { label: 'Occurrences', value: '24 versets liés' },
    ],
    biography: [
      [
        text('Propriétaire terrien fortuné de Bethléem et parent d\'Elimélek, le défunt mari de Noémi, Booz remarque Ruth qui glane dans ses champs et, apprenant sa fidélité envers sa belle-mère, ordonne à ses moissonneurs de la laisser glaner librement et de lui laisser volontairement des épis '),
        ref('Rt 2, 8-16', 'rt', 2, 8, 16),
        text('.'),
      ],
      [
        text('Lorsque Ruth se présente à lui de nuit sur l\'aire de battage, suivant le conseil de Noémi, Booz reconnaît son devoir de parent rédempteur, tout en précisant qu\'un parent plus proche que lui doit d\'abord se prononcer '),
        ref('Rt 3, 9-13', 'rt', 3, 9, 13),
        text('. À la porte de la ville, devant les anciens, il rachète formellement le bien d\'Elimélek et prend Ruth pour épouse '),
        ref('Rt 4, 9-10', 'rt', 4, 9, 10),
        text('.'),
      ],
      [
        text('De leur union naît Obed, père de Jessé et grand-père de David '),
        ref('Rt 4, 17', 'rt', 4, 17, 17),
        text(', lignée que l\'évangile de Matthieu place dans la généalogie de Jésus '),
        ref('Mt 1, 5', 'mt', 1, 5, 5),
        text('.'),
      ],
    ],
    timeline: [
      { dateLabel: 'Vers 1100 av. J.-C.', text: 'Rencontre Ruth glanant dans ses champs à Bethléem.', placeId: 'bethleem' },
      { dateLabel: 'Même période', text: 'Fait preuve de bienveillance envers elle malgré son statut d\'étrangère.', placeId: 'bethleem' },
      { dateLabel: 'Aire de battage', text: 'Accueille la démarche de Ruth et évoque son devoir de rédempteur.', placeId: 'bethleem' },
      { dateLabel: 'Porte de la ville', text: 'Rachat formel du bien d\'Elimélek devant les anciens, mariage avec Ruth.', placeId: 'bethleem' },
      { dateLabel: 'Naissance d\'Obed', text: 'Devient l\'ancêtre du roi David, puis, selon Matthieu, du Christ.', placeId: 'bethleem' },
    ],
    regionLabel: 'Bethléem de Juda',
    locationsSummary: 'Propriétaire terrien établi à Bethléem de Juda, où se déroule toute son histoire avec Ruth et Noémi.',
    places: [
      { id: 'bethleem', name: 'Bethléem', region: 'Judée', role: 'Rachat', lat: 31.7054, lng: 35.2024 }
    ],
    churchTeaching: {
      text: 'Booz, qui exerce le rôle du « goël », le parent rédempteur chargé de racheter la terre et la descendance d\'un proche défunt, est lu par la tradition chrétienne comme une figure annonçant le Christ rédempteur, qui prend sur lui la condition de l\'humanité pour la racheter.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'ruth', relation: 'Épouse' },
      { figureId: 'naomi', relation: 'Parente par alliance' },
      { figureId: 'david', relation: 'Descendant' },
      { figureId: 'jesus', relation: 'Descendant' },
    ]
  },

  rahab: {
    alternateNames: 'רָחָב (Rachav), « large, spacieuse »',
    reperes: [
      { label: 'Époque', value: 'Juges (période de la conquête de Canaan, sous Josué)' },
      { label: 'Origine', value: 'Jéricho' },
      { label: 'Condition', value: 'Tenancière à Jéricho' },
      { label: 'Fils', value: 'Salmon puis Booz, selon la généalogie de Matthieu' },
      { label: 'Occurrences', value: '11 versets liés' },
    ],
    biography: [
      [
        text('Habitante de Jéricho, Rahab cache sur son toit deux espions envoyés par Josué, trompant les hommes du roi lancés à leur recherche, en échange de la promesse d\'être épargnée avec sa famille lors de la prise de la ville '),
        ref('Jos 2, 1-14', 'jos', 2, 1, 14),
        text(', les espions fixant pour signe convenu un cordon écarlate à sa fenêtre '),
        ref('Jos 2, 17-21', 'jos', 2, 17, 21),
        text('.'),
      ],
      [
        text('Lorsque Jéricho tombe après que les Israélites en ont fait le tour pendant sept jours, les hommes de Josué font sortir Rahab et sa famille, conformément au serment des espions, et elle s\'établit parmi le peuple d\'Israël '),
        ref('Jos 6, 22-25', 'jos', 6, 22, 25),
        text('.'),
      ],
      [
        text('Le Nouveau Testament la mentionne deux fois : l\'épître aux Hébreux loue sa foi '),
        ref('He 11, 31', 'he', 11, 31, 31),
        text(', et l\'épître de Jacques la cite comme exemple d\'une foi prouvée par les œuvres '),
        ref('Jc 2, 25', 'jc', 2, 25, 25),
        text('. La généalogie de Matthieu la compte parmi les ancêtres du Christ, épouse de Salmon et mère de Booz '),
        ref('Mt 1, 5', 'mt', 1, 5, 5),
        text('.'),
      ],
    ],
    timeline: [
      { dateLabel: 'Vers 1250 av. J.-C.', text: 'Cache les espions de Josué à Jéricho, convient d\'un signe de reconnaissance.', placeId: 'jericho' },
      { dateLabel: 'Chute de Jéricho', text: 'Épargnée avec sa famille lors de la prise de la ville.', placeId: 'jericho' },
      { dateLabel: 'Après la conquête', text: 'S\'établit parmi le peuple d\'Israël.' },
      { dateLabel: 'Postérité', text: 'Devient, selon Matthieu, l\'ancêtre de Booz, de David et du Christ.' },
    ],
    regionLabel: 'Jéricho',
    locationsSummary: 'Vit à Jéricho, ville cananéenne conquise par Josué au début de l\'installation d\'Israël en Canaan.',
    places: [
      { id: 'jericho', name: 'Jéricho', region: 'Vallée du Jourdain', role: 'Espions', lat: 31.871, lng: 35.444 }
    ],
    churchTeaching: {
      text: 'Femme étrangère de condition modeste intégrée au peuple d\'Israël et devenue ancêtre du Christ, Rahab est une figure patristique du salut offert au-delà des frontières ethniques et d\'une foi vérifiée par des actes concrets, comme le souligne l\'épître de Jacques.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'joshua', relation: 'Chef d\'Israël qu\'elle protège' },
      { figureId: 'boaz', relation: 'Fils, selon la généalogie de Matthieu' },
      { figureId: 'ruth', relation: 'Belle-fille, selon la même généalogie' },
      { figureId: 'jesus', relation: 'Ancêtre' },
    ]
  },

  samuel: {
    alternateNames: 'שְׁמוּאֵל (Shemuel), « Dieu entend » ou « nom de Dieu »',
    reperes: [
      { label: 'Époque', value: 'Royaume, transition entre les Juges et la monarchie' },
      { label: 'Parents', value: 'Elqana et Anne' },
      { label: 'Formation', value: 'Consacré à Dieu dès l\'enfance, élevé à Silo sous le prêtre Éli' },
      { label: 'Rôle', value: 'Dernier juge et prophète, a oint Saül puis David comme rois' },
      { label: 'Mort', value: 'Rama, pleuré par tout Israël' },
      { label: 'Occurrences', value: '140 versets liés' },
    ],
    biography: [
      [
        text('Donné à Dieu par sa mère Anne selon son vœu, Samuel sert dès l\'enfance au sanctuaire de Silo auprès du prêtre Éli. Une nuit, Dieu l\'appelle directement par son nom, inaugurant sa vocation prophétique : « Parle, Seigneur, ton serviteur écoute » '),
        ref('1S 3, 1-10', '1s', 3, 1, 10),
        text('.'),
      ],
      [
        text('Devenu adulte, il juge Israël ; lorsque le peuple, voulant être « comme toutes les nations », réclame un roi, Dieu, par sa bouche, les avertit de ce que cela leur coûtera tout en accédant à leur demande '),
        ref('1S 8, 4-22', '1s', 8, 4, 22),
        text('. Samuel oint alors Saül comme premier roi d\'Israël '),
        ref('1S 10, 1', '1s', 10, 1, 1),
        text('.'),
      ],
      [
        text('Après la désobéissance de Saül lors de la guerre contre Amalec, Samuel lui annonce le rejet de sa royauté par Dieu '),
        ref('1S 15, 22-23', '1s', 15, 22, 23),
        text(', puis va oindre en secret David, le plus jeune fils de Jessé, à Bethléem '),
        ref('1S 16, 1-13', '1s', 16, 1, 13),
        text('. À sa mort, tout Israël se rassemble pour le pleurer et l\'ensevelit à Rama '),
        ref('1S 25, 1', '1s', 25, 1, 1),
        text('.'),
      ],
      [
        text(
          'Il juge Israël tous les jours de sa vie, parcourant chaque année Béthel, Guilgal et Mitspa, avant de revenir à Rama '
        ),
        ref('1S 7, 15-17', '1s', 7, 15, 17),
        text('.')
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « First and Second Samuel »',
        url: 'https://www.newadvent.org/cathen/08647b.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: 'Vers 1080 av. J.-C.', text: 'Consacré à Dieu par Anne, élevé au sanctuaire de Silo.', placeId: 'silo' },
      { dateLabel: 'Enfance', text: 'Appel nocturne de Dieu, inauguration de sa vocation prophétique.', placeId: 'silo' },
      { dateLabel: 'Vers 1050 av. J.-C.', text: 'Juge Israël ; le peuple réclame un roi.', placeId: 'rama' },
      { dateLabel: 'Vers 1050 av. J.-C.', text: 'Onction de Saül comme premier roi d\'Israël.' },
      { dateLabel: 'Après la faute de Saül', text: 'Annonce du rejet de la royauté de Saül ; onction secrète de David.', placeId: 'bethleem' },
      { dateLabel: 'Fin de vie', text: 'Mort à Rama, pleuré par tout Israël.', placeId: 'rama' },
    ],
    regionLabel: 'Silo, Rama, Guilgal',
    locationsSummary: 'Formé à Silo, il exerce son ministère de juge et de prophète à travers le pays, entre Rama, Béthel, Guilgal et Mitspa.',
    places: [
      { id: 'silo', name: 'Silo', region: 'Éphraïm', role: 'Enfance', lat: 32.0553, lng: 35.2896 },
      { id: 'rama', name: 'Rama', region: 'Benjamin', role: 'Juge', lat: 31.8506, lng: 35.2306 },
      { id: 'bethleem', name: 'Bethléem', region: 'Judée', role: 'Onction de David', lat: 31.7054, lng: 35.2024 }
    ],
    churchTeaching: {
      text: 'La réponse de Samuel à l\'appel nocturne de Dieu, « Parle, Seigneur, ton serviteur écoute » (1S 3, 9), est un modèle classique de docilité à la vocation divine ; sa figure marque la transition, voulue par Dieu à contrecœur, entre les juges charismatiques et la monarchie d\'Israël.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'eli', relation: 'Prêtre qui l\'a formé' },
      { figureId: 'hannah', relation: 'Mère' },
      { figureId: 'saul', relation: 'Premier roi, qu\'il oint puis rejette' },
      { figureId: 'david', relation: 'Second roi, qu\'il oint en secret' },
    ]
  },

  saul: {
    alternateNames: 'שָׁאוּל (Shaul), « demandé (à Dieu) »',
    reperes: [
      { label: 'Époque', value: 'Royaume' },
      { label: 'Tribu', value: 'Benjamin' },
      { label: 'Père', value: 'Qish' },
      { label: 'Enfants', value: 'Jonathan, Mérab, Mikal, Ishbaal, entre autres' },
      { label: 'Règne', value: 'Vers 1050-1010 av. J.-C., premier roi d\'Israël' },
      { label: 'Mort', value: 'Mont Guilboa, par son épée, après la défaite face aux Philistins' },
      { label: 'Occurrences', value: '400 versets liés' },
    ],
    biography: [
      [
        text('Benjaminite de haute stature, Saül est désigné par Dieu alors qu\'il cherche les ânesses perdues de son père. Samuel l\'oint en secret, puis le désigne publiquement par tirage au sort à Mitspa '),
        ref('1S 10, 20-24', '1s', 10, 20, 24),
        text('. Il confirme sa royauté en délivrant la ville de Yabesh de Galaad, assiégée par les Ammonites '),
        ref('1S 11, 1-11', '1s', 11, 1, 11),
        text('.'),
      ],
      [
        text('Sa royauté se trouve compromise par deux désobéissances graves : il offre lui-même un sacrifice sans attendre Samuel avant une bataille '),
        ref('1S 13, 8-14', '1s', 13, 8, 14),
        text(', puis épargne le roi amalécite Agag et le meilleur du bétail contre l\'ordre formel de Dieu '),
        ref('1S 15, 7-9', '1s', 15, 7, 9),
        text(', ce qui vaut à Saül l\'annonce de son rejet par Samuel.'),
      ],
      [
        text('Tourmenté ensuite par un esprit mauvais, il devient jaloux de David dont la popularité éclipse la sienne, et cherche à plusieurs reprises à le tuer '),
        ref('1S 18, 10-11', '1s', 18, 10, 11),
        text('. À la veille de sa dernière bataille contre les Philistins, désespéré de tout signe divin, il consulte une nécromancienne à Endor '),
        ref('1S 28, 7-19', '1s', 28, 7, 19),
        text(', puis meurt le lendemain, sur le mont Guilboa, en se jetant sur sa propre épée après la mort de ses fils au combat '),
        ref('1S 31, 1-6', '1s', 31, 1, 6),
        text('.'),
      ],
      [
        text('Son épouse se nomme Ahinoam '),
        ref('1S 14, 50', '1s', 14, 50),
        text(
          '. Après sa mort, les Philistins lui coupent la tête et exposent son corps sur les murs de Beth-Shân ; les habitants de Yabesh de Galaad viennent de nuit le reprendre, avec ceux de ses fils, pour leur donner sépulture '
        ),
        ref('1S 31, 8-13', '1s', 31, 8, 13),
        text(
          '. Trois de ses fils périssent avec lui, et Ishbaal, qui tente de maintenir sa dynastie, est assassiné par deux de ses chefs '
        ),
        ref('2S 4, 5-8', '2s', 4, 5, 8),
        text('.')
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Saul »',
        url: 'https://www.newadvent.org/cathen/13486d.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: 'Vers 1050 av. J.-C.', text: 'Onction secrète par Samuel, puis désignation publique à Mitspa.', placeId: 'mitspa' },
      { dateLabel: 'Début du règne', text: 'Délivrance de Yabesh de Galaad, confirmation de la royauté.' },
      { dateLabel: 'Désobéissances', text: 'Sacrifice illégitime, puis désobéissance lors de la guerre contre Amalec.', placeId: 'gilgal' },
      { dateLabel: 'Rejet', text: 'Samuel lui annonce le rejet de sa royauté par Dieu.' },
      { dateLabel: 'Fin de règne', text: 'Jalousie et persécution de David, tourments intérieurs.', placeId: 'guibea' },
      { dateLabel: '1010 av. J.-C.', text: 'Défaite et mort face aux Philistins sur le mont Guilboa.', placeId: 'guilboa' },
    ],
    regionLabel: 'Guibéa de Benjamin, mont Guilboa',
    locationsSummary: 'Règne depuis Guibéa, en territoire de Benjamin, et meurt sur le mont Guilboa, en Galilée, après une défaite contre les Philistins.',
    places: [
      { id: 'mitspa', name: 'Mitspa', region: 'Benjamin', role: 'Désignation', lat: 31.8853, lng: 35.2167 },
      { id: 'guibea', name: 'Guibéa', region: 'Benjamin', role: 'Capitale', lat: 31.8236, lng: 35.2311 },
      { id: 'gilgal', name: 'Guilgal', region: 'Vallée du Jourdain', role: 'Désobéissance', lat: 31.862, lng: 35.495 },
      { id: 'guilboa', name: 'Mont Guilboa', region: 'Yizréel', role: 'Mort', lat: 32.4567, lng: 35.4103 }
    ],
    churchTeaching: {
      text: 'Saül est souvent lu comme une figure de la liberté humaine confrontée à la grâce : élu et doué, il perd sa royauté non par une force extérieure mais par sa propre désobéissance et sa jalousie, illustration biblique de ce que la fidélité, et non la seule élection, soutient une vocation.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'samuel', relation: 'L\'a oint, puis annoncé son rejet' },
      { figureId: 'jonathan', relation: 'Fils' },
      { figureId: 'david', relation: 'Gendre et rival' },
    ]
  },

  jonathan: {
    alternateNames: 'יְהוֹנָתָן (Yehonatan), « YHWH a donné »',
    reperes: [
      { label: 'Époque', value: 'Royaume' },
      { label: 'Père', value: 'Saül' },
      { label: 'Rôle', value: 'Chef militaire, prince héritier du royaume' },
      { label: 'Alliance', value: 'Pacte d\'amitié avec David (1S 18, 3)' },
      { label: 'Fils', value: 'Mephiboshet, resté boiteux après sa mort' },
      { label: 'Mort', value: 'Mont Guilboa, aux côtés de son père' },
      { label: 'Occurrences', value: '41 versets liés' },
    ],
    biography: [
      [
        text('Fils aîné de Saül, guerrier vaillant, Jonathan mène avec son seul porteur d\'armes une attaque audacieuse contre une garnison philistine, confiant que Dieu peut sauver « par beaucoup ou par peu » '),
        ref('1S 14, 6-14', '1s', 14, 6, 14),
        text('.'),
      ],
      [
        text('Après la victoire de David sur Goliath, son âme s\'attache à celle de David ; il conclut avec lui une alliance et lui donne son manteau, son armure, son épée et son arc '),
        ref('1S 18, 1-4', '1s', 18, 1, 4),
        text('. Lorsque Saül, jaloux, cherche à tuer David, Jonathan intervient à plusieurs reprises pour le protéger et plaide sa cause auprès de son père '),
        ref('1S 20, 1-17', '1s', 20, 1, 17),
        text('.'),
      ],
      [
        text('Les deux amis se séparent après un serment solennel de fidélité envers leurs descendances respectives '),
        ref('1S 20, 42', '1s', 20, 42, 42),
        text('. Jonathan meurt aux côtés de son père lors de la bataille du mont Guilboa contre les Philistins '),
        ref('1S 31, 2', '1s', 31, 2, 2),
        text(', ce qui inspire à David une lamentation célèbre : « ton amitié pour moi était merveilleuse, surpassant l\'amour des femmes » '),
        ref('2S 1, 25-26', '2s', 1, 25, 26),
        text('.'),
      ],
    ],
    timeline: [
      { dateLabel: 'Vers 1030 av. J.-C.', text: 'Attaque audacieuse contre une garnison philistine avec son écuyer.', placeId: 'guibea' },
      { dateLabel: 'Après le combat contre Goliath', text: 'Alliance d\'amitié avec David, don de ses armes.' },
      { dateLabel: 'Persécution de David', text: 'Protège David à plusieurs reprises face à la jalousie de Saül.', placeId: 'guibea' },
      { dateLabel: 'Séparation', text: 'Serment de fidélité envers leurs descendances respectives.' },
      { dateLabel: '1010 av. J.-C.', text: 'Mort aux côtés de son père au mont Guilboa.', placeId: 'guilboa' },
    ],
    regionLabel: 'Guibéa de Benjamin, mont Guilboa',
    locationsSummary: 'Combat aux côtés de son père Saül à Guibéa de Benjamin et meurt avec lui sur le mont Guilboa, en Galilée.',
    places: [
      { id: 'guibea', name: 'Guibéa', region: 'Benjamin', role: 'Combats', lat: 31.8236, lng: 35.2311 },
      { id: 'guilboa', name: 'Mont Guilboa', region: 'Yizréel', role: 'Mort', lat: 32.4567, lng: 35.4103 }
    ],
    churchTeaching: {
      text: 'L\'alliance de Jonathan et David est traditionnellement lue comme un modèle biblique d\'amitié fidèle et désintéressée : héritier légitime du trône, Jonathan renonce à sa propre prétention par loyauté envers le choix de Dieu porté sur David.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'saul', relation: 'Père' },
      { figureId: 'david', relation: 'Ami par alliance' },
      { figureId: 'samuel', relation: 'A oint son père puis David' },
    ]
  },

  abigail: {
    alternateNames: 'אֲבִיגַיִל (Avigayil), « mon père est joie »',
    reperes: [
      { label: 'Époque', value: 'Royaume, avant l\'onction royale de David' },
      { label: 'Premier époux', value: 'Nabal, riche éleveur de Maon et Carmel, « dur et méchant »' },
      { label: 'Second époux', value: 'David' },
      { label: 'Fils', value: 'Kiléab, aussi appelé Daniel (1Ch 3, 1)' },
      { label: 'Occurrences', value: '17 versets liés' },
    ],
    biography: [
      [
        text('Épouse de Nabal, riche mais dur et méchant propriétaire de troupeaux au Carmel de Juda, Abigaïl est décrite comme intelligente et belle '),
        ref('1S 25, 3', '1s', 25, 3, 3),
        text('. Lorsque Nabal insulte les hommes de David, venus lui demander des provisions après avoir protégé ses troupeaux, David part en colère avec ses hommes pour se venger '),
        ref('1S 25, 10-13', '1s', 25, 10, 13),
        text('.'),
      ],
      [
        text('Alertée par un serviteur, Abigaïl rassemble rapidement des vivres et se porte à la rencontre de David ; elle s\'incline devant lui et le persuade, avec sagesse et humilité, de renoncer à la vengeance et à l\'effusion de sang '),
        ref('1S 25, 23-31', '1s', 25, 23, 31),
        text('.'),
      ],
      [
        text('Lorsqu\'elle raconte à Nabal, le lendemain, ce qu\'elle a fait, son cœur s\'effondre de saisissement, et il meurt dix jours plus tard, frappé par Dieu '),
        ref('1S 25, 36-38', '1s', 25, 36, 38),
        text('. David envoie alors la demander en mariage '),
        ref('1S 25, 39-42', '1s', 25, 39, 42),
        text(', et elle devient la mère de son fils Kiléab, né à Hébron '),
        ref('2S 3, 3', '2s', 3, 3, 3),
        text('.'),
      ],
    ],
    timeline: [
      { dateLabel: 'Vers 1010 av. J.-C.', text: 'Mariée à Nabal, riche propriétaire du Carmel de Juda.', placeId: 'carmel-juda' },
      { dateLabel: 'Même période', text: 'Insulte de Nabal aux hommes de David, colère de David.', placeId: 'carmel-juda' },
      { dateLabel: 'Vers 1010 av. J.-C.', text: 'Intercession auprès de David, apaisement de sa colère.' },
      { dateLabel: 'Dix jours plus tard', text: 'Mort de Nabal.', placeId: 'carmel-juda' },
      { dateLabel: 'Après le veuvage', text: 'Mariage avec David ; naissance de leur fils Kiléab à Hébron.', placeId: 'hebron' },
    ],
    regionLabel: 'Carmel et Maon, désert de Juda',
    locationsSummary: 'Vit d\'abord au Carmel de Juda, dans le désert au sud d\'Hébron, puis rejoint David lors de sa fuite face à Saül.',
    places: [
      { id: 'carmel-juda', name: 'Carmel de Juda', region: 'Désert de Juda', role: 'Foyer', lat: 31.425, lng: 35.133 },
      { id: 'hebron', name: 'Hébron', region: 'Canaan', role: 'Mariage', lat: 31.5246, lng: 35.1107 }
    ],
    churchTeaching: {
      text: 'Abigaïl est traditionnellement retenue comme un modèle de prudence et d\'art de la paix : par son humilité et son discernement, elle évite un bain de sang et détourne David d\'un acte de vengeance qu\'il aurait pu regretter.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'david', relation: 'Second époux' },
      { figureId: 'bathsheba', relation: 'Autre épouse de David' },
      { figureId: 'saul', relation: 'Roi contemporain, dont David fuyait la persécution' },
    ]
  },

  bathsheba: {
    alternateNames: 'בַּת־שֶׁבַע (Bat-Sheva), « fille du serment » ou « fille de l\'abondance »',
    reperes: [
      { label: 'Époque', value: 'Royaume' },
      { label: 'Premier époux', value: 'Urie le Hittite, guerrier de David' },
      { label: 'Second époux', value: 'David' },
      { label: 'Père', value: 'Éliam' },
      { label: 'Fils', value: 'Salomon, et un premier enfant mort en bas âge' },
      { label: 'Occurrences', value: '17 versets liés' },
    ],
    biography: [
      [
        text('Épouse d\'Urie le Hittite, un des guerriers de David, Bethsabée est aperçue se baignant depuis le toit du palais royal par David, resté à Jérusalem pendant que son armée combat au loin ; il la fait venir et elle devient enceinte '),
        ref('2S 11, 2-5', '2s', 11, 2, 5),
        text('.'),
      ],
      [
        text('Pour dissimuler sa faute, David fait placer Urie au front le plus exposé de la bataille afin qu\'il y soit tué, puis prend Bethsabée pour épouse '),
        ref('2S 11, 14-27', '2s', 11, 14, 27),
        text('. Le prophète Nathan confronte alors David par une parabole qui dévoile son péché ; David se repent, mais l\'enfant né de cette union meurt '),
        ref('2S 12, 1-14', '2s', 12, 1, 14),
        text('.'),
      ],
      [
        text('Bethsabée met ensuite au monde Salomon '),
        ref('2S 12, 24', '2s', 12, 24, 24),
        text('. Vers la fin de la vie de David, elle intervient de façon décisive, avec le prophète Nathan, pour assurer la succession de Salomon face à la tentative d\'usurpation d\'Adonias '),
        ref('1R 1, 15-21', '1r', 1, 15, 21),
        text('.'),
      ],
    ],
    timeline: [
      { dateLabel: 'Vers 1000 av. J.-C.', text: 'Vue par David depuis le toit du palais ; union et grossesse.', placeId: 'jerusalem' },
      { dateLabel: 'Même période', text: 'Mort d\'Urie organisée par David, puis mariage.', placeId: 'jerusalem' },
      { dateLabel: 'Après la naissance', text: 'Dénonciation par le prophète Nathan, repentir de David, mort du premier enfant.', placeId: 'jerusalem' },
      { dateLabel: 'Vers 990 av. J.-C.', text: 'Naissance de Salomon.', placeId: 'jerusalem' },
      { dateLabel: 'Fin du règne de David', text: 'Intervention décisive pour assurer la succession de Salomon.', placeId: 'jerusalem' },
    ],
    regionLabel: 'Jérusalem',
    locationsSummary: 'Vit à Jérusalem, où se noue son union avec David puis, plus tard, son intervention en faveur de l\'accession de Salomon au trône.',
    places: [
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Cour royale', lat: 31.7683, lng: 35.2137 }
    ],
    churchTeaching: {
      text: 'L\'histoire de Bethsabée, marquée par la faute de David et la dénonciation prophétique de Nathan, est lue par la tradition comme un exemple de la dénonciation biblique de l\'abus de pouvoir et du repentir qui s\'ensuit ; l\'évangile de Matthieu la mentionne, comme « la femme d\'Urie », parmi les ancêtres de Jésus.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'david', relation: 'Second époux' },
      { figureId: 'solomon', relation: 'Fils' },
      { figureId: 'abigail', relation: 'Autre épouse de David' },
    ]
  },

  jehoshaphat: {
    alternateNames: 'יְהוֹשָׁפָט (Yehoshafat), « YHWH juge »',
    reperes: [
      { label: 'Époque', value: 'Royaume, royaume de Juda' },
      { label: 'Père', value: 'Asa' },
      { label: 'Règne', value: 'Vers 870-848 av. J.-C., à Jérusalem' },
      { label: 'Réforme', value: 'Envoi de lévites enseigner la Loi dans les villes de Juda' },
      { label: 'Alliance', value: 'Mariage de son fils Joram avec Athalie, fille d\'Achab' },
      { label: 'Occurrences', value: '84 versets liés' },
    ],
    biography: [
      [
        text('Succédant à son père Asa sur le trône de Juda, Josaphat entreprend une réforme religieuse : il envoie des officiers, des prêtres et des lévites à travers les villes de Juda pour y enseigner au peuple la Loi du Seigneur '),
        ref('2Ch 17, 7-9', '2ch', 17, 7, 9),
        text('.'),
      ],
      [
        text('Recherchant l\'alliance avec le royaume voisin d\'Israël, il se lie par mariage à la maison d\'Achab, et manque de périr avec lui lors d\'une bataille contre les Araméens à Ramoth de Galaad, vêtu de ses habits royaux tandis qu\'Achab s\'était déguisé '),
        ref('1R 22, 29-33', '1r', 22, 29, 33),
        text('.'),
      ],
      [
        text('Face à l\'invasion d\'une coalition de Moabites, d\'Ammonites et d\'autres peuples, Josaphat proclame un jeûne et prie publiquement devant toute l\'assemblée de Juda ; les armées ennemies se détruisent alors elles-mêmes sans qu\'un combat soit nécessaire '),
        ref('2Ch 20, 1-23', '2ch', 20, 1, 23),
        text('.'),
      ],
    ],
    timeline: [
      { dateLabel: '870 av. J.-C.', text: 'Accession au trône de Juda après son père Asa.', placeId: 'jerusalem' },
      { dateLabel: 'Début du règne', text: 'Envoi de lévites enseigner la Loi dans les villes de Juda.' },
      { dateLabel: 'Vers 853 av. J.-C.', text: 'Alliance avec Achab, bataille de Ramoth de Galaad.' },
      { dateLabel: 'Vers 850 av. J.-C.', text: 'Prière publique face à la coalition moabite et ammonite.', placeId: 'jerusalem' },
      { dateLabel: '848 av. J.-C.', text: 'Mort ; succession de son fils Joram.', placeId: 'jerusalem' },
    ],
    regionLabel: 'Jérusalem, royaume de Juda',
    locationsSummary: 'Règne depuis Jérusalem sur le royaume de Juda, dont il réforme le culte et qu\'il défend face aux coalitions ennemies venues de l\'est du Jourdain.',
    places: [
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Règne', lat: 31.7683, lng: 35.2137 }
    ],
    churchTeaching: {
      text: 'La prière publique de Josaphat face à une coalition ennemie écrasante, « nous ne savons que faire, mais nos yeux sont tournés vers toi » (2Ch 20, 12), est un modèle biblique classique de prière d\'abandon confiant devant l\'impuissance humaine.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'hezekiah', relation: 'Autre roi réformateur de Juda' },
      { figureId: 'josiah', relation: 'Autre roi réformateur de Juda' },
      { figureId: 'david', relation: 'Ancêtre dynastique' },
    ]
  },

  hezekiah: {
    alternateNames: 'חִזְקִיָּהוּ (Chizqiyahu), « YHWH fortifie »',
    reperes: [
      { label: 'Époque', value: 'Royaume, royaume de Juda' },
      { label: 'Père', value: 'Achaz' },
      { label: 'Règne', value: 'Vers 715-686 av. J.-C., à Jérusalem' },
      { label: 'Réforme', value: 'Suppression des hauts lieux, destruction du serpent d\'airain de Moïse' },
      { label: 'Conseiller', value: 'Le prophète Isaïe' },
      { label: 'Occurrences', value: '130 versets liés' },
    ],
    biography: [
      [
        text('Succédant à son père Achaz, qui avait toléré l\'idolâtrie, Ézéchias entreprend une profonde réforme religieuse : il purifie et rouvre le Temple, et va jusqu\'à détruire le serpent d\'airain fabriqué par Moïse, devenu objet d\'un culte idolâtre '),
        ref('2R 18, 3-4', '2r', 18, 3, 4),
        text('.'),
      ],
      [
        text('Lorsque le roi assyrien Sennachérib envahit Juda et assiège Jérusalem, menaçant sa chute, Ézéchias, conseillé par le prophète Isaïe, prie dans le Temple et reçoit l\'assurance que la ville sera épargnée ; l\'armée assyrienne est alors frappée et se retire '),
        ref('2R 19, 14-19', '2r', 19, 14, 19),
        text(' '),
        ref('2R 19, 35-36', '2r', 19, 35, 36),
        text('.'),
      ],
      [
        text('Frappé plus tard d\'une maladie mortelle, il prie et pleure, et Isaïe lui annonce que Dieu lui accorde quinze années de vie supplémentaires, confirmées par un signe sur l\'ombre du cadran solaire '),
        ref('2R 20, 1-11', '2r', 20, 1, 11),
        text('. Pour assurer l\'approvisionnement en eau de Jérusalem en cas de siège, il fait creuser un tunnel dans le roc afin de canaliser la source de Guihôn jusque dans la ville '),
        ref('2R 20, 20', '2r', 20, 20, 20),
        text('.'),
      ],
      [
        text(
          'Son nom signifie « le Seigneur fortifie ». Monté sur le trône à vingt-cinq ans, il règne vingt-neuf ans ; sa mère se nomme Abi '
        ),
        ref('2R 18, 2', '2r', 18, 2),
        text('. Il rétablit la célébration de la Pâque '),
        ref('2Ch 30, 1-5', '2ch', 30, 1, 5),
        text(' et secoue le joug assyrien que son père avait accepté '),
        ref('2R 18, 7', '2r', 18, 7),
        text('. Il reçoit aussi une ambassade de Mérodak-Baladan, roi de Babylone '),
        ref('2R 20, 12-13', '2r', 20, 12, 13),
        text(
          '. Il est enseveli avec honneur dans les tombeaux des fils de David '
        ),
        ref('2Ch 32, 33', '2ch', 32, 33),
        text('.')
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Ezechias »',
        url: 'https://www.newadvent.org/cathen/05737a.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: '715 av. J.-C.', text: 'Accession au trône de Juda après son père Achaz.', placeId: 'jerusalem' },
      { dateLabel: 'Début du règne', text: 'Réforme religieuse, purification du Temple, destruction du serpent d\'airain.', placeId: 'jerusalem' },
      { dateLabel: '701 av. J.-C.', text: 'Siège assyrien de Jérusalem par Sennachérib, prière et délivrance.', placeId: 'jerusalem' },
      { dateLabel: 'Vers 701 av. J.-C.', text: 'Maladie grave, prière et quinze années de vie supplémentaires accordées.', placeId: 'jerusalem' },
      { dateLabel: 'Règne', text: 'Construction du tunnel amenant l\'eau de la source de Guihôn dans la ville.', placeId: 'jerusalem' },
      { dateLabel: '686 av. J.-C.', text: 'Mort ; succession de son fils Manassé.', placeId: 'jerusalem' },
    ],
    regionLabel: 'Jérusalem, royaume de Juda',
    locationsSummary: 'Règne depuis Jérusalem, qu\'il fortifie et approvisionne en eau face à la menace assyrienne dominant tout le Proche-Orient.',
    places: [
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Règne', lat: 31.7683, lng: 35.2137 }
    ],
    churchTeaching: {
      text: 'Ézéchias, aux côtés de Josias, demeure pour la tradition catholique le modèle du roi réformateur qui purifie le culte et ramène le peuple à la fidélité de l\'alliance ; sa prière lors de la maladie (2R 20) est citée comme exemple de supplication humble exaucée par Dieu.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'isaiah', relation: 'Prophète conseiller' },
      { figureId: 'josiah', relation: 'Autre roi réformateur de Juda' },
      { figureId: 'jehoshaphat', relation: 'Autre roi réformateur de Juda' },
    ]
  },

  josiah: {
    alternateNames: 'יֹאשִׁיָּהוּ (Yoshiyahu), « YHWH soutient »',
    reperes: [
      { label: 'Époque', value: 'Royaume, royaume de Juda' },
      { label: 'Père', value: 'Amon' },
      { label: 'Règne', value: 'Vers 640-609 av. J.-C., à Jérusalem, dès l\'âge de huit ans' },
      { label: 'Découverte', value: 'Le livre de la Loi retrouvé au Temple (2R 22, 8)' },
      { label: 'Prophétesse consultée', value: 'Houlda' },
      { label: 'Mort', value: 'Tué à Meguiddo face à Pharaon Nékao' },
      { label: 'Occurrences', value: '52 versets liés' },
    ],
    biography: [
      [
        text('Devenu roi de Juda à huit ans seulement, après l\'assassinat de son père Amon, Josias entreprend, dans la dix-huitième année de son règne, la restauration du Temple ; au cours des travaux, le grand prêtre Hilqiya découvre un rouleau du livre de la Loi '),
        ref('2R 22, 8', '2r', 22, 8, 8),
        text('.'),
      ],
      [
        text('Bouleversé par la lecture du texte, Josias envoie consulter la prophétesse Houlda, qui confirme le jugement à venir sur l\'infidélité de Juda tout en promettant qu\'il en sera lui-même épargné '),
        ref('2R 22, 14-20', '2r', 22, 14, 20),
        text('. Il rassemble alors le peuple et renouvelle solennellement l\'alliance avec le Seigneur '),
        ref('2R 23, 1-3', '2r', 23, 1, 3),
        text('.'),
      ],
      [
        text('Il conduit ensuite une vaste réforme, purgeant le Temple et le pays des cultes idolâtres et des hauts lieux, et célèbre une Pâque « comme il n\'y en avait pas eu depuis le temps des juges » '),
        ref('2R 23, 21-23', '2r', 23, 21, 23),
        text('. Il meurt au combat contre le pharaon Nékao d\'Égypte, à Meguiddo '),
        ref('2R 23, 29-30', '2r', 23, 29, 30),
        text('.'),
      ],
      [
        text(
          'Son nom signifie « le Seigneur soutient ». Petit-fils de Manassé, il a pour mère Yedida '
        ),
        ref('2R 22, 1', '2r', 22, 1),
        text(
          ' et règne trente et un ans. Les treize années qui suivent sa réforme ne sont pas racontées par le livre des Rois, qui retient surtout sa piété. Le récit parallèle des Chroniques, très proche, le montre lui aussi tué à Meguiddo '
        ),
        ref('2Ch 35, 20-24', '2ch', 35, 20, 24),
        text('.')
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Josias »',
        url: 'https://www.newadvent.org/cathen/08523a.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: '640 av. J.-C.', text: 'Accession au trône de Juda à l\'âge de huit ans.', placeId: 'jerusalem' },
      { dateLabel: '622 av. J.-C.', text: 'Découverte du livre de la Loi lors de la restauration du Temple.', placeId: 'jerusalem' },
      { dateLabel: 'Même année', text: 'Consultation de la prophétesse Houlda, renouvellement de l\'alliance.', placeId: 'jerusalem' },
      { dateLabel: '622 av. J.-C.', text: 'Vaste réforme religieuse, célébration d\'une Pâque exceptionnelle.', placeId: 'jerusalem' },
      { dateLabel: '609 av. J.-C.', text: 'Mort au combat contre le pharaon Nékao à Meguiddo.', placeId: 'meguiddo' },
    ],
    regionLabel: 'Jérusalem, royaume de Juda',
    locationsSummary: 'Règne depuis Jérusalem sur le royaume de Juda et meurt à Meguiddo, dans la plaine de Yizréel, en affrontant l\'armée égyptienne.',
    places: [
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Règne', lat: 31.7683, lng: 35.2137 },
      { id: 'meguiddo', name: 'Meguiddo', region: 'Yizréel', role: 'Mort', lat: 32.5847, lng: 35.1847 }
    ],
    churchTeaching: {
      text: 'Josias incarne pour la tradition catholique le roi converti par la redécouverte de la Parole de Dieu, dont la réforme religieuse naît directement de l\'écoute et de l\'accueil des Écritures, souvent cité aux côtés d\'Ézéchias comme modèle de fidélité réformatrice.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'hezekiah', relation: 'Autre roi réformateur de Juda' },
      { figureId: 'jehoshaphat', relation: 'Autre roi réformateur de Juda' },
    ]
  },

  elisha: {
    alternateNames: 'אֱלִישָׁע (Elisha), « Dieu sauve »',
    reperes: [
      { label: 'Époque', value: 'Prophètes' },
      { label: 'Ministère', value: 'Vers 850-800 av. J.-C., royaume d\'Israël (Nord)' },
      { label: 'Origine', value: 'Abel-Mehola, fils de Shafath, laboureur' },
      { label: 'Contexte', value: 'Successeur d\'Élie, conseiller des rois d\'Israël' },
      { label: 'Épisode célèbre', value: 'Guérison du général syrien Naaman (2R 5)' },
      { label: 'Occurrences', value: '58 versets liés' },
    ],
    biography: [
      [
        text('Laboureur à Abel-Mehola, Élisée reçoit l\'appel d\'Élie, qui jette son manteau sur lui en passant '),
        ref('1R 19, 19-21', '1r', 19, 19, 21),
        text('. Il quitte aussitôt ses bœufs pour devenir le serviteur puis le disciple du prophète.'),
      ],
      [
        text('Témoin de l\'enlèvement d\'Élie au ciel dans un char de feu, il recueille son manteau et reçoit, comme demandé, une double part de son esprit, aussitôt manifestée en partageant à son tour les eaux du Jourdain '),
        ref('2R 2, 9-14', '2r', 2, 9, 14),
        text('.'),
      ],
      [
        text('Son ministère est marqué par de nombreux miracles en faveur des petits : il ressuscite le fils de la Sunamite '),
        ref('2R 4, 32-37', '2r', 4, 32, 37),
        text(' et guérit de la lèpre le général syrien Naaman, qui vient se laver sept fois dans le Jourdain sur son conseil '),
        ref('2R 5, 1-14', '2r', 5, 1, 14),
        text('.'),
      ],
      [
        text(
          'Son nom signifie « Dieu est salut ». Avant de suivre Élie, il tue ses bœufs, les fait cuire avec le bois de sa charrue et partage ce repas d\'adieu '
        ),
        ref('1R 19, 21', '1r', 19, 21),
        text('. Il assainit un potage empoisonné '),
        ref('2R 4, 38-41', '2r', 4, 38, 41),
        text(', punit la cupidité de son serviteur Guéhazi '),
        ref('2R 5, 20-27', '2r', 5, 20, 27),
        text(', et fait envoyer un fils de prophète oindre Jéhu roi d\'Israël '),
        ref('2R 9, 1-10', '2r', 9, 1, 10),
        text('. Il meurt après avoir annoncé au roi Joas ses victoires sur les Syriens '),
        ref('2R 13, 14-20', '2r', 13, 14, 20),
        text(
          ', et le Siracide célèbre les prodiges accomplis durant sa vie et jusque dans sa mort '
        ),
        ref('Si 48, 14', 'si', 48, 14),
        text('.')
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Eliseus (Elisha) »',
        url: 'https://www.newadvent.org/cathen/05386c.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: 'Vers 850 av. J.-C.', text: 'Appelé par Élie, qui lui jette son manteau à Abel-Mehola.' },
      { dateLabel: 'Fin du ministère d\'Élie', text: 'Reçoit une double part de l\'esprit d\'Élie au bord du Jourdain.', placeId: 'jourdain' },
      { dateLabel: 'Ministère', text: 'Multiplie l\'huile d\'une veuve, héberge la Sunamite et ressuscite son fils.', placeId: 'shunem' },
      { dateLabel: 'Ministère', text: 'Guérit de la lèpre le général syrien Naaman.', placeId: 'jourdain' },
      { dateLabel: 'Vers 841 av. J.-C.', text: 'Fait oindre en secret Jéhu comme roi d\'Israël.' },
      { dateLabel: 'Vers 800 av. J.-C.', text: 'Mort ; un mort ramené à la vie au contact de ses ossements (2R 13, 21).' },
    ],
    regionLabel: 'Royaume d\'Israël (Nord), vallée du Jourdain',
    locationsSummary: 'Ministère itinérant dans le royaume du Nord, entre le Jourdain, le mont Carmel, Samarie et jusqu\'à Damas.',
    places: [
      { id: 'jourdain', name: 'Jourdain', region: 'Vallée du Jourdain', role: 'Double part', lat: 31.837, lng: 35.547 },
      { id: 'shunem', name: 'Shunem', region: 'Yizréel', role: 'Sunamite', lat: 32.6061, lng: 35.3328 }
    ],
    churchTeaching: {
      text: 'La tradition chrétienne lit les miracles d\'Élisée, notamment la guérison de Naaman rappelée par Jésus lui-même (Lc 4, 27), comme une annonce de la miséricorde de Dieu offerte au-delà des seules frontières d\'Israël, et comme préfigurant les guérisons accomplies par le Christ.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'elijah', relation: 'Maître et prédécesseur' },
      { figureId: 'shunammite', relation: 'Bénéficiaire de ses miracles' },
      { figureId: 'jehoshaphat', relation: 'Roi qu\'il conseille lors de la campagne contre Moab' },
    ]
  },

  shunammite: {
    alternateNames: 'הַשּׁוּנַמִּית (ha-Shunammit), « la femme de Shunem »',
    reperes: [
      { label: 'Époque', value: 'Prophètes' },
      { label: 'Date', value: 'Vers 850 av. J.-C.' },
      { label: 'Origine', value: 'Shunem, en Issachar' },
      { label: 'Statut', value: 'Femme riche, mariée, sans enfant' },
      { label: 'Rôle', value: 'Héberge et protège le prophète Élisée' },
      { label: 'Livre associé', value: '2 Rois, chapitres 4 et 8' },
      { label: 'Occurrences', value: '8 versets liés' },
    ],
    biography: [
      [
        text('Femme aisée de Shunem, elle presse Élisée d\'accepter à manger chaque fois qu\'il passe dans la région, puis fait aménager pour lui une petite chambre haute sur le toit de sa maison '),
        ref('2R 4, 8-10', '2r', 4, 8, 10),
        text(', sans rien demander en retour.'),
      ],
      [
        text('En reconnaissance, Élisée lui annonce, malgré l\'âge avancé de son mari, qu\'elle tiendra un fils dans ses bras l\'année suivante, promesse qui s\'accomplit. Plusieurs années après, l\'enfant meurt subitement dans les champs ; elle se rend aussitôt à cheval auprès d\'Élisée au mont Carmel, qui vient le ramener à la vie '),
        ref('2R 4, 32-37', '2r', 4, 32, 37),
        text('.'),
      ],
      [
        text('Prévenue par Élisée d\'une famine de sept ans, elle s\'exile avec sa famille au pays des Philistins avant de revenir réclamer sa maison et ses terres ; le roi d\'Israël, informé de son histoire par le serviteur d\'Élisée, les lui fait restituer '),
        ref('2R 8, 1-6', '2r', 8, 1, 6),
        text('.'),
      ],
    ],
    timeline: [
      { dateLabel: 'Vers 850 av. J.-C.', text: 'Accueille et loge régulièrement le prophète Élisée à Shunem.', placeId: 'shunem' },
      { dateLabel: 'Récompense', text: 'Annonce de la naissance d\'un fils, malgré l\'âge avancé de son mari.', placeId: 'shunem' },
      { dateLabel: 'Quelques années plus tard', text: 'Mort subite de l\'enfant ; elle se rend en hâte au mont Carmel auprès d\'Élisée.', placeId: 'carmel' },
      { dateLabel: 'Miracle', text: 'L\'enfant est ramené à la vie par le prophète.', placeId: 'shunem' },
      { dateLabel: 'Sept années de famine', text: 'Exil chez les Philistins sur l\'avis d\'Élisée, puis retour à Shunem.' },
      { dateLabel: 'Retour', text: 'Restitution de sa maison et de ses terres par le roi d\'Israël.', placeId: 'shunem' },
    ],
    regionLabel: 'Shunem, en Issachar (vallée de Jizréel)',
    locationsSummary: 'Vit à Shunem, dans la plaine de Jizréel ; se déplace jusqu\'au mont Carmel pour trouver Élisée, puis s\'exile temporairement au pays des Philistins.',
    places: [
      { id: 'shunem', name: 'Shunem', region: 'Yizréel', role: 'Foyer', lat: 32.6061, lng: 35.3328 },
      { id: 'carmel', name: 'Mont Carmel', region: 'Israël', role: 'Supplication', lat: 32.729, lng: 35.049 }
    ],
    churchTeaching: {
      text: 'Le texte ne lui donne pas de nom propre, mais retient son hospitalité désintéressée envers l\'homme de Dieu. La tradition chrétienne rapproche le rappel à la vie de son fils des résurrections opérées plus tard par le Christ, comme celle de la fille de Jaïre.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'elisha', relation: 'Prophète qu\'elle héberge, qui ressuscite son fils' },
      { figureId: 'elijah', relation: 'Prophète de la génération précédente, dont Élisée est le successeur' },
    ]
  },

  jonah: {
    alternateNames: 'יוֹנָה (Yonah), « colombe » · fils d\'Amittaï',
    reperes: [
      { label: 'Époque', value: 'Prophètes' },
      { label: 'Ministère', value: 'Vers 780 av. J.-C., sous Jéroboam II' },
      { label: 'Origine', value: 'Gath-Hépher, en Galilée (2R 14, 25)' },
      { label: 'Mission', value: 'Envoyé prêcher à Ninive, capitale assyrienne' },
      { label: 'Épisode célèbre', value: 'Englouti trois jours par un grand poisson' },
      { label: 'Œuvre', value: 'Le livre de Jonas, 4 chapitres' },
      { label: 'Occurrences', value: '19 versets liés' },
    ],
    biography: [
      [
        text('Dieu ordonne à Jonas, fils d\'Amittaï, d\'aller prêcher contre Ninive, la grande capitale assyrienne ; mais le prophète fuit dans la direction opposée et s\'embarque à Jaffa pour Tarsis '),
        ref('Jon 1, 1-3', 'jon', 1, 1, 3),
        text('. Une violente tempête se lève ; sur sa propre demande, les marins le jettent à la mer.'),
      ],
      [
        text('Englouti par un grand poisson envoyé par Dieu, il y demeure trois jours et trois nuits, priant depuis les profondeurs, avant d\'être rejeté vivant sur le rivage '),
        ref('Jon 2, 1-11', 'jon', 2, 1, 11),
        text('.'),
      ],
      [
        text('Il obéit alors et proclame à Ninive l\'imminence de son châtiment ; la ville entière, du roi jusqu\'aux bêtes, se convertit et jeûne, si bien que Dieu renonce au malheur annoncé '),
        ref('Jon 3, 1-10', 'jon', 3, 1, 10),
        text('. Jonas s\'en irrite, et Dieu lui donne, par l\'image d\'une plante éphémère, une leçon sur sa propre miséricorde envers les nations '),
        ref('Jon 4, 1-11', 'jon', 4, 1, 11),
        text('.'),
      ],
      [
        text(
          'Son nom est d\'ordinaire compris comme « colombe ». Hors de son livre, l\'Ancien Testament ne le cite qu\'une fois '
        ),
        ref('2R 14, 25', '2r', 14, 25),
        text(
          '. Saint Jérôme signale qu\'on montrait encore son tombeau à Gath-Hépher, et rapporte aussi une tradition ancienne qui fait de lui le fils de la veuve de Sarepta ressuscité par Élie, tradition sans autre fondement qu\'une ressemblance de mots. Jésus reprend ses trois jours dans le poisson comme signe de sa propre résurrection '
        ),
        ref('Mt 12, 39-40', 'mt', 12, 39, 40),
        text('.')
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Jonah »',
        url: 'https://www.newadvent.org/cathen/08497b.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: 'Appel', text: 'Envoyé prêcher à Ninive, il fuit à Tarsis par bateau.', placeId: 'jaffa' },
      { dateLabel: 'En mer', text: 'Tempête, il est jeté à la mer et englouti par un grand poisson.' },
      { dateLabel: 'Trois jours', text: 'Prière depuis les entrailles du poisson, puis rejeté sur le rivage.' },
      { dateLabel: 'À Ninive', text: 'Proclamation du châtiment ; conversion et jeûne de toute la ville.', placeId: 'ninive' },
      { dateLabel: 'Épilogue', text: 'Colère de Jonas devant la miséricorde de Dieu envers Ninive.', placeId: 'ninive' },
    ],
    regionLabel: 'Galilée, Jaffa, Ninive (Mésopotamie)',
    locationsSummary: 'Originaire de Galilée, il fuit par mer depuis le port de Jaffa avant d\'accomplir sa mission dans la lointaine Ninive, en Assyrie.',
    places: [
      { id: 'gath-hepher', name: 'Gath-Hépher', region: 'Galilée', role: 'Origine', lat: 32.74, lng: 35.326 },
      { id: 'jaffa', name: 'Jaffa', region: 'Côte de Saron', role: 'Fuite', lat: 32.0543, lng: 34.752 },
      { id: 'ninive', name: 'Ninive', region: 'Assyrie', role: 'Mission', lat: 36.3593, lng: 43.1529 }
    ],
    churchTeaching: {
      text: 'Jésus reprend l\'épisode du grand poisson comme « signe de Jonas » : de même que Jonas est resté trois jours dans le poisson, le Fils de l\'homme restera trois jours dans la terre avant sa résurrection (Mt 12, 39-41). Le Catéchisme lit ce signe comme une annonce de la Pâque du Christ.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'jesus', relation: 'Cite le « signe de Jonas » pour annoncer sa résurrection' },
      { figureId: 'amos', relation: 'Prophète contemporain du royaume du Nord' },
    ]
  },

  amos: {
    alternateNames: 'עָמוֹס (Amos), « qui porte, chargé »',
    reperes: [
      { label: 'Époque', value: 'Prophètes' },
      { label: 'Ministère', value: 'Vers 760 av. J.-C., sous Ozias de Juda et Jéroboam II d\'Israël' },
      { label: 'Origine', value: 'Teqoa, en Juda, berger et cultivateur de sycomores' },
      { label: 'Mission', value: 'Prophétise contre le royaume du Nord au sanctuaire de Béthel' },
      { label: 'Thème central', value: 'Dénonciation des injustices sociales' },
      { label: 'Œuvre', value: 'Le livre d\'Amos, 9 chapitres' },
      { label: 'Occurrences', value: '8 versets liés' },
    ],
    biography: [
      [
        text('Berger et cultivateur de sycomores à Teqoa, en Juda, Amos est appelé par Dieu à prophétiser dans le royaume du Nord, alors même qu\'il ne se réclame d\'aucune lignée prophétique : « Je n\'étais pas prophète, ni fils de prophète » '),
        ref('Am 7, 14-15', 'am', 7, 14, 15),
        text('.'),
      ],
      [
        text('Il dénonce sans ménagement l\'injustice des riches envers les pauvres et l\'hypocrisie d\'un culte extérieur sans conversion du cœur : « Je hais, je méprise vos fêtes... que le droit coule comme les eaux » '),
        ref('Am 5, 21-24', 'am', 5, 21, 24),
        text('.'),
      ],
      [
        text('Au sanctuaire royal de Béthel, le prêtre Amatsia le chasse et lui interdit de prophétiser sur cette terre '),
        ref('Am 7, 10-13', 'am', 7, 10, 13),
        text('. Le livre s\'achève pourtant sur une promesse de relèvement de la dynastie de David, lue par les chrétiens comme une annonce messianique '),
        ref('Am 9, 11-15', 'am', 9, 11, 15),
        text('.'),
      ],
      [
        text(
          'Son village de Teqoa, à une vingtaine de kilomètres au sud de Jérusalem, est un bourg de bergers, et les images de son livre, tirées de la vie rurale, en gardent la marque. Son nom ne doit pas être confondu avec celui du père d\'Isaïe, malgré la ressemblance en grec et en latin. On ignore comment son ministère prend fin : seules des légendes tardives et peu sûres évoquent son martyre sous les coups d\'Amatsia et de son fils.'
        )
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Amos »',
        url: 'https://www.newadvent.org/cathen/01435a.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: 'Vers 760 av. J.-C.', text: 'Appel divin alors qu\'il est berger à Teqoa, en Juda.', placeId: 'teqoa' },
      { dateLabel: 'Ministère', text: 'Prédication au sanctuaire royal de Béthel, dans le royaume du Nord.', placeId: 'bethel' },
      { dateLabel: 'Ministère', text: 'Dénonciation des injustices sociales et du culte hypocrite.', placeId: 'bethel' },
      { dateLabel: 'Confrontation', text: 'Expulsé de Béthel par le prêtre Amatsia.', placeId: 'bethel' },
      { dateLabel: 'Oracle final', text: 'Annonce du relèvement futur de la « hutte de David ».' },
    ],
    regionLabel: 'Teqoa (Juda) et Béthel (royaume du Nord)',
    locationsSummary: 'Originaire de Teqoa, dans le sud de Juda, il exerce son ministère plus au nord, au sanctuaire royal de Béthel, dans le royaume d\'Israël.',
    places: [
      { id: 'teqoa', name: 'Teqoa', region: 'Juda', role: 'Berger', lat: 31.635, lng: 35.215 },
      { id: 'bethel', name: 'Béthel', region: 'Canaan', role: 'Prédication', lat: 31.93, lng: 35.221 }
    ],
    churchTeaching: {
      text: 'L\'Église voit dans les oracles d\'Amos un appel permanent à la justice envers les pauvres et à l\'authenticité du culte, thème que reprend l\'enseignement social de l\'Église sur la destination universelle des biens.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'hosea', relation: 'Prophète contemporain du royaume du Nord' },
      { figureId: 'isaiah', relation: 'Prophète contemporain, à Jérusalem' },
      { figureId: 'jonah', relation: 'Prophète contemporain, sous Jéroboam II' },
    ]
  },

  hosea: {
    alternateNames: 'הוֹשֵׁעַ (Hoshea), « il sauve, salut »',
    reperes: [
      { label: 'Époque', value: 'Prophètes' },
      { label: 'Ministère', value: 'Vers 750-725 av. J.-C., royaume d\'Israël (Nord)' },
      { label: 'Épouse', value: 'Gomer, épousée sur ordre divin (Os 1, 2)' },
      { label: 'Contexte', value: 'Dernières décennies avant la chute de Samarie (722 av. J.-C.)' },
      { label: 'Thème central', value: 'Le mariage brisé comme image de l\'alliance' },
      { label: 'Œuvre', value: 'Le livre d\'Osée, 14 chapitres' },
      { label: 'Occurrences', value: '6 versets liés' },
    ],
    biography: [
      [
        text('Dieu ordonne à Osée d\'épouser Gomer, une « femme de prostitution », et de donner à leurs enfants des noms symboliques annonçant le jugement d\'Israël '),
        ref('Os 1, 2-9', 'os', 1, 2, 9),
        text('.'),
      ],
      [
        text('Après la rupture, Osée reçoit l\'ordre de racheter et d\'aimer de nouveau cette femme infidèle, geste qui devient l\'image vivante de l\'amour de Dieu pour un Israël idolâtre mais jamais abandonné '),
        ref('Os 3, 1-5', 'os', 3, 1, 5),
        text('.'),
      ],
      [
        text('Au-delà du jugement contre l\'idolâtrie, le livre culmine dans des accents d\'une tendresse inattendue, où Dieu se souvient avoir aimé Israël comme un père son enfant : « Quand Israël était enfant, je l\'ai aimé » '),
        ref('Os 11, 1-4', 'os', 11, 1, 4),
        text('.'),
      ],
      [
        text('Fils de Beéri '),
        ref('Os 1, 1', 'os', 1, 1),
        text(
          ', il semble appartenir au royaume du Nord, dont il connaît bien les lieux et qu\'il appelle « le pays », parlant rarement de Juda et jamais nommément de Jérusalem. Il vit la période troublée qui suit la prospérité de Jéroboam II, faite d\'assassinats et de révolutions de palais. Les commentateurs discutent depuis l\'Antiquité la nature exacte de son mariage avec Gomer.'
        )
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Osee »',
        url: 'https://www.newadvent.org/cathen/11337a.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: 'Vers 750 av. J.-C.', text: 'Appel divin, mariage avec Gomer, naissance d\'enfants aux noms symboliques.' },
      { dateLabel: 'Rupture', text: 'Infidélité de Gomer, séparation du couple.' },
      { dateLabel: 'Ministère', text: 'Ordre de racheter Gomer, image de la fidélité de Dieu.' },
      { dateLabel: 'Prédication', text: 'Dénonciation de l\'idolâtrie et des alliances politiques du royaume du Nord.' },
      { dateLabel: '722 av. J.-C.', text: 'Chute de Samarie, peu après la fin de son ministère.', placeId: 'samarie' },
    ],
    regionLabel: 'Royaume d\'Israël (Nord)',
    locationsSummary: 'Exerce l\'ensemble de son ministère dans le royaume du Nord, dans les décennies précédant sa chute face à l\'Assyrie en 722 av. J.-C.',
    places: [
      { id: 'samarie', name: 'Samarie', region: 'Royaume d\'Israël', role: 'Royaume du Nord', lat: 32.276, lng: 35.195 }
    ],
    churchTeaching: {
      text: 'Le Catéchisme cite Osée pour illustrer un amour de Dieu pour son peuple plus fort que l\'infidélité, semblable à celui d\'un époux ou d\'un père (§ 219). L\'union brisée puis restaurée d\'Osée et de Gomer préfigure, dans la lecture chrétienne, l\'alliance nuptiale entre le Christ et l\'Église.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'amos', relation: 'Prophète contemporain du royaume du Nord' },
      { figureId: 'isaiah', relation: 'Prophète contemporain, à Jérusalem' },
    ]
  },

  huldah: {
    alternateNames: 'חֻלְדָּה (Huldah), « belette »',
    reperes: [
      { label: 'Époque', value: 'Prophètes' },
      { label: 'Date', value: 'Vers 640-609 av. J.-C., sous le roi Josias' },
      { label: 'Fonction', value: 'Prophétesse, épouse de Shalloum, gardien des vêtements' },
      { label: 'Résidence', value: 'Le « Deuxième Quartier » de Jérusalem' },
      { label: 'Contexte', value: 'Authentifie le livre de la Loi retrouvé au Temple' },
      { label: 'Livre associé', value: '2 Rois 22 (parallèle en 2 Chroniques 34)' },
      { label: 'Occurrences', value: '5 versets liés' },
    ],
    biography: [
      [
        text('Lorsque le grand prêtre Hilqiya retrouve le livre de la Loi dans le Temple pendant des travaux ordonnés par le roi Josias, celui-ci envoie une délégation consulter la prophétesse Houlda, qui réside à Jérusalem '),
        ref('2R 22, 8-14', '2r', 22, 8, 14),
        text('.'),
      ],
      [
        text('Houlda confirme l\'authenticité du livre et annonce le malheur qui s\'abattra sur Jérusalem en punition de l\'idolâtrie du peuple, mais promet à Josias que, en raison de son cœur contrit, il ne verra pas ce malheur de son vivant '),
        ref('2R 22, 15-20', '2r', 22, 15, 20),
        text('.'),
      ],
      [
        text('Cette parole prophétique pousse Josias à réunir le peuple pour renouveler solennellement l\'alliance avec Dieu et engager une vaste réforme religieuse '),
        ref('2R 23, 1-3', '2r', 23, 1, 3),
        text('.'),
      ],
    ],
    timeline: [
      { dateLabel: 'Vers 622 av. J.-C.', text: 'Découverte du livre de la Loi dans le Temple sous Josias.', placeId: 'jerusalem' },
      { dateLabel: 'Consultation', text: 'La délégation royale s\'adresse à la prophétesse Houlda à Jérusalem.', placeId: 'jerusalem' },
      { dateLabel: 'Oracle', text: 'Authentification du livre et annonce du jugement, atténué pour Josias.', placeId: 'jerusalem' },
      { dateLabel: 'Réforme', text: 'Renouvellement de l\'alliance et purification du culte par Josias.', placeId: 'jerusalem' },
    ],
    regionLabel: 'Jérusalem',
    locationsSummary: 'Vit et exerce son ministère prophétique à Jérusalem, dans le « Deuxième Quartier » de la ville, sous le règne de Josias.',
    places: [
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Oracle', lat: 31.7683, lng: 35.2137 }
    ],
    churchTeaching: {
      text: 'La tradition biblique retient en Houlda l\'une des rares femmes explicitement désignées comme prophétesses de l\'Ancienne Alliance, dont la parole fait autorité pour authentifier la Loi retrouvée et orienter la réforme religieuse du roi Josias.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'josiah', relation: 'Roi qu\'elle conseille' },
      { figureId: 'jeremiah', relation: 'Prophète contemporain, à Jérusalem' },
    ]
  },

  jeremiah: {
    alternateNames: 'יִרְמְיָהוּ (Yirmeyahu), « YHWH élève » ou « YHWH établit »',
    reperes: [
      { label: 'Époque', value: 'Prophètes' },
      { label: 'Ministère', value: 'Vers 627-580 av. J.-C., à Jérusalem' },
      { label: 'Origine', value: 'Anatoth, famille sacerdotale, fils de Hilqiya' },
      { label: 'Contexte', value: 'Derniers rois de Juda, jusqu\'à la chute de Jérusalem (587 av. J.-C.)' },
      { label: 'Surnom', value: 'Le « prophète pleureur »' },
      { label: 'Œuvre', value: 'Le livre de Jérémie et les Lamentations' },
      { label: 'Occurrences', value: '147 versets liés' },
    ],
    biography: [
      [
        text('Fils d\'un prêtre d\'Anatoth, Jérémie est appelé très jeune par Dieu, qui lui déclare l\'avoir connu et consacré comme prophète dès le sein maternel '),
        ref('Jr 1, 4-10', 'jr', 1, 4, 10),
        text('.'),
      ],
      [
        text('Pendant plus de quarante ans, sous plusieurs rois de Juda, il annonce sans relâche le châtiment de Jérusalem pour son infidélité, ce qui lui vaut d\'être persécuté, battu et jeté dans une citerne boueuse où il manque périr '),
        ref('Jr 38, 1-13', 'jr', 38, 1, 13),
        text('.'),
      ],
      [
        text('Témoin de la prise de Jérusalem et de la destruction du Temple en 587 av. J.-C., la tradition lui attribue les Lamentations, chant funèbre sur la ville détruite '),
        ref('Lm 1, 1-2', 'lm', 1, 1, 2),
        text('. Il annonce pourtant, au cœur même du malheur, une « nouvelle alliance » que Dieu écrira désormais dans les cœurs '),
        ref('Jr 31, 31-34', 'jr', 31, 31, 34),
        text('.'),
      ],
      [
        text('Il tente d\'abord de se dérober à sa vocation '),
        ref('Jr 1, 6', 'jr', 1, 6),
        text(
          ' et, à cause de sa prédication sur le Temple, il manque d\'être mis à mort par la foule '
        ),
        ref('Jr 26, 1-16', 'jr', 26, 1, 16),
        text(
          '. Après la chute de Jérusalem, il n\'est pas emmené à Babylone mais reste à Mitspa '
        ),
        ref('Jr 40, 6', 'jr', 40, 6),
        text(', avant d\'être entraîné en Égypte par les Judéens qui s\'y réfugient '),
        ref('Jr 43, 6-7', 'jr', 43, 6, 7),
        text(
          '. Selon une tradition mentionnée d\'abord par Tertullien, il y meurt lapidé par ses propres compatriotes.'
        )
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Jeremias »',
        url: 'https://www.newadvent.org/cathen/08334a.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: '627 av. J.-C.', text: 'Appel prophétique sous le roi Josias.' },
      { dateLabel: 'Sous Joaquim', text: 'Dénonciations répétées, persécutions, dictée de ses oracles au scribe Baruch.', placeId: 'jerusalem' },
      { dateLabel: 'Sous Sédécias', text: 'Emprisonné et jeté dans une citerne pour avoir prêché la soumission à Babylone.', placeId: 'jerusalem' },
      { dateLabel: '587 av. J.-C.', text: 'Chute de Jérusalem et destruction du Temple par Nabuchodonosor.', placeId: 'jerusalem' },
      { dateLabel: 'Après 587', text: 'Emmené de force en Égypte par des fugitifs judéens.', placeId: 'taphnes' },
      { dateLabel: 'Vers 580 av. J.-C.', text: 'Mort en Égypte, selon la tradition.', placeId: 'taphnes' },
    ],
    regionLabel: 'Anatoth, Jérusalem, puis Égypte',
    locationsSummary: 'Né à Anatoth près de Jérusalem, exerce son ministère dans la ville jusqu\'à sa chute, avant d\'être emmené contre son gré en Égypte.',
    places: [
      { id: 'anatoth', name: 'Anatoth', region: 'Benjamin', role: 'Origine', lat: 31.813, lng: 35.262 },
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Ministère', lat: 31.7683, lng: 35.2137 },
      { id: 'taphnes', name: 'Taphnès', region: 'Égypte', role: 'Exil', lat: 30.8617, lng: 32.1708 }
    ],
    churchTeaching: {
      text: 'Le Catéchisme voit dans l\'annonce de la « nouvelle alliance » de Jérémie (31, 31-34) une prophétie qui s\'accomplit dans le Christ et dans le don de l\'Esprit inscrivant la loi de Dieu au cœur des croyants (§ 715, § 1965).',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'josiah', relation: 'Roi sous lequel commence son ministère' },
      { figureId: 'huldah', relation: 'Prophétesse contemporaine, à Jérusalem' },
      { figureId: 'nebuchadnezzar', relation: 'Roi conquérant contemporain de la chute de Jérusalem' },
      { figureId: 'ezekiel', relation: 'Prophète contemporain, déporté à Babylone' },
    ]
  },

  nebuchadnezzar: {
    alternateNames: 'נְבוּכַדְנֶאצַּר (Nevukhadnetsar) · babylonien Nabû-kudurri-uṣur, « (le dieu) Nabû protège la descendance »',
    reperes: [
      { label: 'Époque', value: 'Exil et retour' },
      { label: 'Règne', value: '605-562 av. J.-C., empire néo-babylonien' },
      { label: 'Capitale', value: 'Babylone' },
      { label: 'Contexte', value: 'Prend Jérusalem à plusieurs reprises, détruit le Temple en 587' },
      { label: 'Épisode célèbre', value: 'Songe de la statue et folie temporaire (Daniel 2 et 4)' },
      { label: 'Occurrences', value: '91 versets liés' },
    ],
    biography: [
      [
        text('Roi de Babylone, Nabuchodonosor soumet le royaume de Juda et le déporte par vagues successives : après une première prise de Jérusalem en 605 av. J.-C., il déporte en 597 le roi Joïakîn, sa cour et une partie de l\'élite du pays, emportant aussi les trésors du Temple '),
        ref('2R 24, 10-17', '2r', 24, 10, 17),
        text('.'),
      ],
      [
        text('Face à la révolte du roi Sédécias, il assiège de nouveau Jérusalem, prend la ville, détruit le Temple de Salomon et déporte l\'essentiel de la population à Babylone en 587 av. J.-C. '),
        ref('2R 25, 1-21', '2r', 25, 1, 21),
        text('.'),
      ],
      [
        text('Le livre de Daniel le présente aussi comme un roi confronté à la souveraineté du Dieu d\'Israël : troublé par un songe qu\'il interprète comme l\'annonce de la succession des empires, il voit Daniel en révéler le sens '),
        ref('Dn 2, 31-45', 'dn', 2, 31, 45),
        text(', puis, frappé de folie pendant sept ans en punition de son orgueil, il recouvre finalement la raison et reconnaît la royauté du « Dieu du Ciel » '),
        ref('Dn 4, 28-34', 'dn', 4, 28, 34),
        text('.'),
      ],
      [
        text(
          'Hors de la Bible, les sources anciennes le disent fils aîné de Nabopolassar, marié à une princesse mède pour garantir la paix, et lui donnent quarante-trois ans de règne. Dans la Bible, il traite Jérémie avec égard '
        ),
        ref('Jr 39, 11-14', 'jr', 39, 11, 14),
        text(' et confie le gouvernement du pays à Godolias, ami du prophète '),
        ref('Jr 40, 5', 'jr', 40, 5),
        text(
          '. Une tradition babylonienne, rapportée par Eusèbe, veut qu\'il ait annoncé à la fin de sa vie la ruine prochaine de l\'empire chaldéen.'
        )
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Nabuchodonosor »',
        url: 'https://www.newadvent.org/cathen/10666c.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: '605 av. J.-C.', text: 'Première prise de Jérusalem ; déportation de jeunes nobles, dont Daniel.', placeId: 'jerusalem' },
      { dateLabel: '597 av. J.-C.', text: 'Seconde déportation, du roi Joïakîn et de son entourage.', placeId: 'jerusalem' },
      { dateLabel: '587 av. J.-C.', text: 'Prise finale de Jérusalem, destruction du Temple, déportation massive.', placeId: 'jerusalem' },
      { dateLabel: 'Cour de Babylone', text: 'Songe de la statue aux pieds d\'argile, interprété par Daniel.', placeId: 'babylone' },
      { dateLabel: 'Selon Daniel 4', text: 'Sept années de folie en punition de son orgueil, puis rétablissement.', placeId: 'babylone' },
      { dateLabel: '562 av. J.-C.', text: 'Mort à Babylone après un règne de plus de quarante ans.', placeId: 'babylone' },
    ],
    regionLabel: 'Babylone (Mésopotamie)',
    locationsSummary: 'Règne depuis Babylone, d\'où il mène plusieurs campagnes contre Jérusalem et le royaume de Juda, aboutissant à la destruction du Temple et à l\'Exil.',
    places: [
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Conquête', lat: 31.7683, lng: 35.2137 },
      { id: 'babylone', name: 'Babylone', region: 'Mésopotamie', role: 'Capitale', lat: 32.5363, lng: 44.4209 }
    ],
    churchTeaching: {
      text: 'Roi païen, Nabuchodonosor est néanmoins présenté par les prophètes comme un instrument que Dieu utilise pour châtier l\'infidélité de son peuple (Jr 25, 9). Sa folie et son rétablissement en Daniel 4 illustrent, pour la tradition chrétienne, la souveraineté de Dieu sur les puissants de ce monde, thème repris dans le Magnificat (Lc 1, 52).',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'daniel', relation: 'Sert à sa cour comme interprète des songes' },
      { figureId: 'ezekiel', relation: 'Prophète contemporain, déporté par lui à Babylone' },
      { figureId: 'jeremiah', relation: 'Prophète contemporain, témoin de la chute de Jérusalem' },
    ]
  },

  ezekiel: {
    alternateNames: 'יְחֶזְקֵאל (Yechezqel), « Dieu fortifie »',
    reperes: [
      { label: 'Époque', value: 'Exil et retour' },
      { label: 'Ministère', value: '593-571 av. J.-C. environ, parmi les exilés à Babylone' },
      { label: 'Origine', value: 'Prêtre, fils de Buzi, déporté en 597 av. J.-C.' },
      { label: 'Contexte', value: 'Exerce au bord du fleuve Kebar, en Babylonie' },
      { label: 'Vision célèbre', value: 'La vallée des ossements desséchés (Ez 37)' },
      { label: 'Œuvre', value: 'Le livre d\'Ézéchiel, 48 chapitres' },
      { label: 'Occurrences', value: '30 versets liés' },
    ],
    biography: [
      [
        text('Prêtre déporté à Babylone lors de la seconde vague d\'exil, en 597 av. J.-C., Ézéchiel reçoit sa vocation prophétique au bord du fleuve Kebar par une vision inaugurale du char divin, porté par quatre vivants aux visages multiples '),
        ref('Éz 1, 4-28', 'ez', 1, 4, 28),
        text('.'),
      ],
      [
        text('Avant la chute de Jérusalem, il accomplit devant les exilés des gestes symboliques annonçant le siège de la ville, comme rester couché sur le côté durant de longues journées et se nourrir d\'une ration mesurée '),
        ref('Éz 4, 1-17', 'ez', 4, 1, 17),
        text('.'),
      ],
      [
        text('Après la nouvelle de la destruction de Jérusalem, son message se tourne vers l\'espérance : sa vision la plus célèbre montre une vallée d\'ossements desséchés auxquels Dieu redonne souffle et vie, symbole du relèvement futur d\'Israël '),
        ref('Éz 37, 1-14', 'ez', 37, 1, 14),
        text('.'),
      ],
      [
        text(
          'Son nom signifie « Dieu est fort » ou « celui que Dieu rend fort ». Il s\'installe avec les exilés à Tel-Aviv, près du Kebar '
        ),
        ref('Éz 3, 15', 'ez', 3, 15),
        text(
          ', et semble y passer le reste de sa vie. Lorsque sa femme meurt, Dieu lui interdit d\'en porter le deuil, signe adressé aux exilés '
        ),
        ref('Éz 24, 15-18', 'ez', 24, 15, 18),
        text('. Son ministère s\'étend sur au moins vingt-deux ans '),
        ref('Éz 29, 17', 'ez', 29, 17),
        text('.')
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Ezekiel »',
        url: 'https://www.newadvent.org/cathen/05737b.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: '597 av. J.-C.', text: 'Déporté à Babylone avec le roi Joïakîn.', placeId: 'kebar' },
      { dateLabel: '593 av. J.-C.', text: 'Vision inaugurale du char divin au bord du fleuve Kebar, début du ministère.', placeId: 'kebar' },
      { dateLabel: 'Avant 587', text: 'Gestes symboliques annonçant le siège et la chute de Jérusalem.', placeId: 'kebar' },
      { dateLabel: '587 av. J.-C.', text: 'Nouvelle de la destruction de Jérusalem et du Temple.', placeId: 'kebar' },
      { dateLabel: 'Après 587', text: 'Vision de la vallée des ossements desséchés, message d\'espérance.', placeId: 'kebar' },
      { dateLabel: '571 av. J.-C. environ', text: 'Dernières visions datées, dont le nouveau Temple (Éz 40-48).', placeId: 'kebar' },
    ],
    regionLabel: 'Babylonie, bord du fleuve Kebar',
    locationsSummary: 'Exerce tout son ministère parmi les exilés judéens installés le long du fleuve Kebar, en Babylonie.',
    places: [
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Origine', lat: 31.7683, lng: 35.2137 },
      { id: 'kebar', name: 'Fleuve Kebar', region: 'Babylonie', role: 'Exil', lat: 32.127, lng: 45.231 }
    ],
    churchTeaching: {
      text: 'Le Catéchisme s\'appuie sur l\'annonce d\'Ézéchiel d\'un « cœur nouveau » et d\'un « esprit nouveau » donnés par Dieu (Éz 36, 26-27) pour éclairer la grâce baptismale qui transforme intérieurement le croyant (§ 715).',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'nebuchadnezzar', relation: 'Roi sous lequel il est déporté à Babylone' },
      { figureId: 'daniel', relation: 'Prophète contemporain, également en exil à Babylone' },
      { figureId: 'jeremiah', relation: 'Prophète contemporain, resté à Jérusalem' },
    ]
  },

  cyrus: {
    alternateNames: 'כּוֹרֶשׁ (Koresh) · vieux-perse Kuruš · « Cyrus le Grand »',
    reperes: [
      { label: 'Époque', value: 'Exil et retour' },
      { label: 'Règne', value: '559-530 av. J.-C., empire perse achéménide' },
      { label: 'Fait marquant', value: 'Prend Babylone en 539 av. J.-C.' },
      { label: 'Édit', value: 'Autorise le retour des Juifs et la reconstruction du Temple (538 av. J.-C.)' },
      { label: 'Titre biblique', value: 'Désigné comme « l\'oint » (mashiach) du Seigneur (Is 45, 1)' },
      { label: 'Occurrences', value: '23 versets liés' },
    ],
    biography: [
      [
        text('Roi de Perse, Cyrus s\'empare de Babylone en 539 av. J.-C., mettant fin à l\'empire néo-babylonien qui retenait en exil le peuple juif depuis plusieurs décennies.'),
        text(' Le livre d\'Isaïe le désigne, de façon inattendue pour un roi étranger, comme « l\'oint » du Seigneur, suscité pour délivrer son peuple '),
        ref('Is 45, 1-4', 'is', 45, 1, 4),
        text('.'),
      ],
      [
        text('Dès la première année de son règne sur Babylone, Cyrus publie un édit autorisant les Juifs à retourner à Jérusalem pour y reconstruire le Temple du Seigneur, et fait restituer les objets sacrés que Nabuchodonosor avait emportés '),
        ref('Esd 1, 1-11', 'esd', 1, 1, 11),
        text('.'),
      ],
      [
        text('Ce même édit clôt le livre des Chroniques, dernier livre de la Bible hébraïque, sur la promesse du retour et de la reconstruction '),
        ref('2Ch 36, 22-23', '2ch', 36, 22, 23),
        text('.'),
      ],
    ],
    timeline: [
      { dateLabel: '559 av. J.-C.', text: 'Accède au trône de Perse.', placeId: 'pasargades' },
      { dateLabel: '539 av. J.-C.', text: 'Prend Babylone, met fin à l\'empire néo-babylonien.', placeId: 'babylone' },
      { dateLabel: '538 av. J.-C.', text: 'Édit autorisant le retour des Juifs et la reconstruction du Temple.' },
      { dateLabel: 'Suite de l\'édit', text: 'Restitution des objets sacrés du Temple emportés par Nabuchodonosor.' },
      { dateLabel: '530 av. J.-C.', text: 'Mort de Cyrus, dont l\'empire se poursuit sous ses successeurs.' },
    ],
    regionLabel: 'Empire perse achéménide, Babylone',
    locationsSummary: 'Règne depuis la Perse, s\'empare de Babylone puis autorise, par édit, le retour des exilés juifs à Jérusalem.',
    places: [
      { id: 'pasargades', name: 'Pasargades', region: 'Perse', role: 'Capitale', lat: 30.194, lng: 53.167 },
      { id: 'babylone', name: 'Babylone', region: 'Mésopotamie', role: 'Conquête', lat: 32.5363, lng: 44.4209 }
    ],
    churchTeaching: {
      text: 'La tradition chrétienne voit en Cyrus, roi païen agissant sans le savoir comme instrument de la providence divine (Is 45, 1.4), un signe que Dieu conduit l\'histoire des nations, même par des dirigeants qui ne le connaissent pas, au service de son dessein de salut.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'daniel', relation: 'Sert encore à sa cour selon la tradition biblique' },
      { figureId: 'nebuchadnezzar', relation: 'Met fin à l\'empire fondé par lui' },
      { figureId: 'zechariah', relation: 'Prophète qui poursuit l\'œuvre de reconstruction permise par son édit' },
    ]
  },

  zechariah: {
    alternateNames: 'זְכַרְיָה (Zekharyah), « YHWH se souvient »',
    reperes: [
      { label: 'Époque', value: 'Exil et retour' },
      { label: 'Ministère', value: 'À partir de 520 av. J.-C., à Jérusalem' },
      { label: 'Origine', value: 'Prêtre, petit-fils du prêtre Iddo (Za 1, 1)' },
      { label: 'Contexte', value: 'Encourage, avec Aggée, la reconstruction du second Temple sous Darius Ier' },
      { label: 'Oracle célèbre', value: 'Le roi humble entrant à Jérusalem monté sur un âne (Za 9, 9)' },
      { label: 'Œuvre', value: 'Le livre de Zacharie, 14 chapitres' },
      { label: 'Occurrences', value: '13 versets liés' },
    ],
    biography: [
      [
        text('Prophète et prêtre, petit-fils d\'Iddo, Zacharie commence son ministère la deuxième année du règne de Darius Ier, appelant les Juifs revenus d\'exil à se tourner vers Dieu, à la différence de leurs pères '),
        ref('Za 1, 1-6', 'za', 1, 1, 6),
        text('.'),
      ],
      [
        text('Il reçoit une série de visions nocturnes qui encouragent la reconstruction du Temple, notamment celle du chandelier d\'or entouré de deux oliviers, symbolisant le grand prêtre Josué et le gouverneur Zorobabel '),
        ref('Za 4, 1-14', 'za', 4, 1, 14),
        text('.'),
      ],
      [
        text('Ses oracles annoncent un roi humble, entrant à Jérusalem monté sur un âne '),
        ref('Za 9, 9-10', 'za', 9, 9, 10),
        text(', texte que les évangélistes appliquent à l\'entrée de Jésus à Jérusalem, ainsi que l\'évocation des trente pièces d\'argent '),
        ref('Za 11, 12-13', 'za', 11, 12, 13),
        text('.'),
      ],
      [
        text(
          'Son nom signifie « le Seigneur se souvient ». Son aïeul Iddo est l\'un des chefs des prêtres revenus d\'exil avec Zorobabel '
        ),
        ref('Né 12, 4', 'ne', 12, 4),
        text(', et lui-même est sans doute le Zacharie cité comme chef de cette famille '),
        ref('Né 12, 16', 'ne', 12, 16),
        text('. Il commence à prophétiser deux mois après Aggée '),
        ref('Ag 1, 1', 'ag', 1, 1),
        text(' et, ensemble, ils poussent à la reconstruction du Temple '),
        ref('Esd 5, 1-2', 'esd', 5, 1, 2),
        text(
          '. Il ne faut pas le confondre avec le Zacharie, fils de Yehoyada, assassiné dans le Temple '
        ),
        ref('2Ch 24, 20-22', '2ch', 24, 20, 22),
        text('.')
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Zacharias »',
        url: 'https://www.newadvent.org/cathen/15741b.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: '520 av. J.-C.', text: 'Début du ministère, la deuxième année de Darius Ier.', placeId: 'jerusalem' },
      { dateLabel: '520 av. J.-C.', text: 'Série de huit visions nocturnes encourageant la reconstruction du Temple.', placeId: 'jerusalem' },
      { dateLabel: '516 av. J.-C.', text: 'Achèvement du second Temple, auquel il a œuvré avec Aggée.', placeId: 'jerusalem' },
      { dateLabel: 'Oracles finaux', text: 'Annonce d\'un roi humble entrant à Jérusalem monté sur un âne.', placeId: 'jerusalem' },
      { dateLabel: 'Oracles finaux', text: 'Évocation des trente pièces d\'argent et d\'un berger transpercé.', placeId: 'jerusalem' },
    ],
    regionLabel: 'Jérusalem, sous domination perse',
    locationsSummary: 'Exerce son ministère à Jérusalem, parmi la communauté juive revenue d\'exil et engagée dans la reconstruction du Temple.',
    places: [
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Ministère', lat: 31.7683, lng: 35.2137 }
    ],
    churchTeaching: {
      text: 'Le Catéchisme cite l\'entrée du roi humble annoncée par Zacharie (9, 9) comme l\'une des prophéties accomplies lors de l\'entrée de Jésus à Jérusalem le dimanche des Rameaux (§ 559).',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'cyrus', relation: 'Édit à l\'origine du retour dont il poursuit l\'œuvre' },
      { figureId: 'jesus', relation: 'Prophéties messianiques appliquées à son entrée à Jérusalem' },
      { figureId: 'nehemiah', relation: 'Figure de la même période de restauration de Jérusalem' },
    ]
  },

  vashti: {
    alternateNames: 'וַשְׁתִּי (Vashti), étymologie incertaine, peut-être persane, « la désirée »',
    reperes: [
      { label: 'Époque', value: 'Exil et retour' },
      { label: 'Date', value: 'Vers 483 av. J.-C.' },
      { label: 'Rôle', value: 'Première reine du roi Assuérus (Xerxès Ier) de Perse' },
      { label: 'Contexte', value: 'Répudiée pour avoir refusé de paraître devant le roi lors d\'un banquet' },
      { label: 'Livre associé', value: 'Esther, chapitre 1' },
      { label: 'Occurrences', value: '9 versets liés' },
    ],
    biography: [
      [
        text('Reine du roi Assuérus à Suse, Vasthi donne elle-même un banquet pour les femmes du palais, tandis que le roi festoie durant plusieurs jours avec ses dignitaires et fonctionnaires.'),
        text(' Au septième jour, ivre de vin, le roi ordonne qu\'on la fasse venir couronnée devant l\'assemblée pour montrer sa beauté aux invités ; la reine refuse de se soumettre à cet ordre '),
        ref('Est 1, 10-12', 'est', 1, 10, 12),
        text('.'),
      ],
      [
        text('Ce refus met le roi dans une grande colère. Sur avis de ses conseillers, qui craignent que l\'exemple de Vasthi ne pousse les femmes du royaume à mépriser leurs maris, il la répudie officiellement et fait publier un édit pour chercher une nouvelle reine, ouvrant ainsi la voie à l\'élévation d\'Esther '),
        ref('Est 1, 15-22', 'est', 1, 15, 22),
        text('.'),
      ],
    ],
    timeline: [
      { dateLabel: 'Vers 483 av. J.-C.', text: 'Banquet donné par le roi Assuérus à Suse, capitale perse.', placeId: 'suse' },
      { dateLabel: 'Septième jour', text: 'Refus de Vasthi de paraître devant l\'assemblée royale.', placeId: 'suse' },
      { dateLabel: 'Conseil royal', text: 'Décision de la répudier, sur avis des conseillers du roi.', placeId: 'suse' },
      { dateLabel: 'Suite', text: 'Édit royal lançant la recherche d\'une nouvelle reine.', placeId: 'suse' },
    ],
    regionLabel: 'Suse, capitale de l\'empire perse',
    locationsSummary: 'Reine à la cour perse de Suse, elle disparaît du récit après sa répudiation, laissant place à Esther.',
    places: [
      { id: 'suse', name: 'Suse', region: 'Perse', role: 'Cour royale', lat: 32.1894, lng: 48.2575 }
    ],
    churchTeaching: {
      text: 'Le texte biblique ne juge pas explicitement le geste de Vasthi ; certains commentateurs, juifs comme chrétiens, y ont vu un acte de dignité refusant d\'être exhibée, quand d\'autres l\'ont lu simplement comme le ressort narratif introduisant l\'élévation d\'Esther.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'esther', relation: 'Lui succède comme reine' },
      { figureId: 'cyrus', relation: 'A régné sur le même empire perse, quelques décennies plus tôt' },
    ]
  },

  esther: {
    alternateNames: 'אֶסְתֵּר (Esther), peut-être du persan star, « étoile » · hébreu Hadassa, « myrte » (Est 2, 7)',
    reperes: [
      { label: 'Époque', value: 'Exil et retour' },
      { label: 'Date', value: 'Vers 479-473 av. J.-C.' },
      { label: 'Origine', value: 'Juive de la tribu de Benjamin, orpheline élevée par son cousin Mardochée' },
      { label: 'Rôle', value: 'Reine de Perse, épouse d\'Assuérus (Xerxès Ier)' },
      { label: 'Fait marquant', value: 'Sauve le peuple juif d\'un massacre planifié par Aman' },
      { label: 'Œuvre', value: 'Le livre d\'Esther, 10 chapitres' },
      { label: 'Occurrences', value: '55 versets liés' },
    ],
    biography: [
      [
        text('Juive de Suse, orpheline élevée par son cousin Mardochée, Esther est choisie parmi les jeunes filles du royaume pour devenir la nouvelle reine d\'Assuérus après la répudiation de Vasthi, sans révéler son origine juive '),
        ref('Est 2, 15-17', 'est', 2, 15, 17),
        text('.'),
      ],
      [
        text('Lorsque le ministre Aman obtient du roi un décret ordonnant l\'extermination de tous les Juifs de l\'empire, Mardochée presse Esther d\'intervenir malgré le danger ; elle demande au peuple de jeûner trois jours avec elle avant de se présenter devant le roi sans y avoir été appelée : « Si je dois périr, je périrai » '),
        ref('Est 4, 15-17', 'est', 4, 15, 17),
        text('.'),
      ],
      [
        text('Lors d\'un banquet, elle dénonce devant le roi le complot d\'Aman, qui est démasqué et exécuté '),
        ref('Est 7, 1-10', 'est', 7, 1, 10),
        text('. Un nouvel édit permet aux Juifs de se défendre, et la fête de Pourim est instituée en mémoire de cette délivrance '),
        ref('Est 9, 20-22', 'est', 9, 20, 22),
        text('.'),
      ],
      [
        text('Fille d\'Abihaïl, elle porte aussi le nom hébreu d\'Édissa (Hadassa), « myrte » '),
        ref('Est 2, 7', 'est', 2, 7),
        text(
          ', tandis qu\'Esther est rapproché du mot « étoile ». Sa famille avait été déportée de Jérusalem au temps du roi Jékonias. Des traditions juives placent son tombeau à Hamadan, l\'antique Ecbatane, et les Pères de l\'Église voient en elle une figure de la Vierge Marie.'
        )
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Esther »',
        url: 'https://www.newadvent.org/cathen/05549a.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: 'Vers 479 av. J.-C.', text: 'Choisie comme nouvelle reine par Assuérus, sans révéler son origine juive.', placeId: 'suse' },
      { dateLabel: 'Vers 474 av. J.-C.', text: 'Aman obtient un décret d\'extermination des Juifs de l\'empire.', placeId: 'suse' },
      { dateLabel: 'Intervention', text: 'Jeûne du peuple, puis Esther se présente devant le roi sans y être appelée.', placeId: 'suse' },
      { dateLabel: 'Banquet', text: 'Dénonciation du complot d\'Aman, qui est exécuté.', placeId: 'suse' },
      { dateLabel: 'Suite', text: 'Nouvel édit permettant aux Juifs de se défendre.', placeId: 'suse' },
      { dateLabel: 'Institution', text: 'Établissement de la fête de Pourim en mémoire de la délivrance.', placeId: 'suse' },
    ],
    regionLabel: 'Suse, capitale de l\'empire perse',
    locationsSummary: 'Vit à la cour royale de Suse, capitale de l\'empire perse, où elle devient reine et intervient pour sauver son peuple.',
    places: [
      { id: 'suse', name: 'Suse', region: 'Perse', role: 'Cour royale', lat: 32.1894, lng: 48.2575 }
    ],
    churchTeaching: {
      text: 'La tradition chrétienne voit en Esther, comme en Judith, une figure de femme priante qui intercède au péril de sa vie pour le salut de son peuple, un type d\'intercession que l\'Église relit à la lumière du rôle de Marie dans l\'histoire du salut.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'vashti', relation: 'Reine précédente, dont la répudiation ouvre la voie à son élévation' },
      { figureId: 'nehemiah', relation: 'Figure contemporaine de la diaspora juive en Perse' },
    ]
  },

  nehemiah: {
    alternateNames: 'נְחֶמְיָה (Nechemyah), « YHWH console »',
    reperes: [
      { label: 'Époque', value: 'Exil et retour' },
      { label: 'Date', value: 'À partir de 445 av. J.-C.' },
      { label: 'Fonction', value: 'Échanson du roi Artaxerxès Ier, puis gouverneur de Juda' },
      { label: 'Contexte', value: 'Reconstruit les murailles de Jérusalem en cinquante-deux jours' },
      { label: 'Collaborateur', value: 'Le prêtre-scribe Esdras, pour la réforme religieuse' },
      { label: 'Œuvre', value: 'Le livre de Néhémie, 13 chapitres' },
      { label: 'Occurrences', value: '46 versets liés' },
    ],
    biography: [
      [
        text('Échanson du roi perse Artaxerxès à Suse, Néhémie apprend que les murailles de Jérusalem sont encore en ruines depuis leur destruction par Nabuchodonosor et obtient du roi la permission de s\'y rendre pour les reconstruire '),
        ref('Né 2, 1-8', 'ne', 2, 1, 8),
        text('.'),
      ],
      [
        text('Malgré les moqueries et les menaces de voisins hostiles, il organise le chantier en répartissant le travail par familles, faisant même bâtir une partie des ouvriers l\'arme au poing '),
        ref('Né 4, 1-9', 'ne', 4, 1, 9),
        text(', et achève la muraille en seulement cinquante-deux jours '),
        ref('Né 6, 15-16', 'ne', 6, 15, 16),
        text('.'),
      ],
      [
        text('Nommé gouverneur de Juda, il associe le prêtre-scribe Esdras à une réforme religieuse : celui-ci fait lecture publique de la Loi devant tout le peuple rassemblé, moment de renouvellement de l\'alliance '),
        ref('Né 8, 1-12', 'ne', 8, 1, 12),
        text('.'),
      ],
      [
        text('Fils de Hakalia '),
        ref('Né 1, 1', 'ne', 1, 1),
        text(
          ', il se heurte à l\'opposition de Sanballat et de Tobie, inquiets de voir Jérusalem se relever '
        ),
        ref('Né 6, 1-14', 'ne', 6, 1, 14),
        text('. Après la lecture de la Loi, le peuple célèbre la fête des Tentes '),
        ref('Né 8, 13-18', 'ne', 8, 13, 18),
        text('. Revenu pour une seconde mission '),
        ref('Né 13, 6-7', 'ne', 13, 6, 7),
        text(
          ', il sévit contre les mariages avec des étrangères et chasse un petit-fils du grand prêtre Éliashib, gendre de Sanballat '
        ),
        ref('Né 13, 23-28', 'ne', 13, 23, 28),
        text('.')
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Book of Nehemiah »',
        url: 'https://www.newadvent.org/cathen/10737c.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: '445 av. J.-C.', text: 'Obtient d\'Artaxerxès la permission de se rendre à Jérusalem.', placeId: 'suse' },
      { dateLabel: '445 av. J.-C.', text: 'Inspection nocturne des murailles en ruines, lancement du chantier.', placeId: 'jerusalem' },
      { dateLabel: 'Chantier', text: 'Reconstruction organisée par familles, malgré l\'opposition de voisins hostiles.', placeId: 'jerusalem' },
      { dateLabel: '445 av. J.-C.', text: 'Achèvement de la muraille en cinquante-deux jours.', placeId: 'jerusalem' },
      { dateLabel: 'Gouvernorat', text: 'Lecture publique de la Loi par Esdras, renouvellement de l\'alliance.', placeId: 'jerusalem' },
      { dateLabel: 'Fin de mission', text: 'Réformes sociales et religieuses comme gouverneur de Juda.', placeId: 'jerusalem' },
    ],
    regionLabel: 'Jérusalem, sous domination perse',
    locationsSummary: 'Quitte la cour perse de Suse pour Jérusalem, où il dirige la reconstruction des murailles avant d\'y exercer la charge de gouverneur.',
    places: [
      { id: 'suse', name: 'Suse', region: 'Perse', role: 'Cour perse', lat: 32.1894, lng: 48.2575 },
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Murailles', lat: 31.7683, lng: 35.2137 }
    ],
    churchTeaching: {
      text: 'La tradition chrétienne lit dans l\'œuvre de Néhémie, reconstructeur des murs de la cité sainte, une figure du rassemblement et de la restauration du peuple de Dieu, complémentaire de la restauration religieuse conduite par Esdras.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'cyrus', relation: 'Édit à l\'origine du retour d\'exil qu\'il complète' },
      { figureId: 'esther', relation: 'Figure contemporaine de la diaspora juive en Perse' },
      { figureId: 'zechariah', relation: 'Prophète de la même période de restauration de Jérusalem' },
    ]
  },

  'joseph-epoux-marie': {
    alternateNames: 'Ἰωσήφ (Iōsēph) · hébreu Yosef, « il ajoutera » · appelé « le juste » (Mt 1, 19)',
    reperes: [
      { label: 'Époque', value: '1er siècle av. J.-C., Palestine romaine' },
      { label: 'Origine', value: 'Nazareth, Galilée ; descendant du roi David par la lignée royale' },
      { label: 'Métier', value: '« Charpentier » (Mt 13, 55) ; le grec tektōn désigne un artisan, sens exact discuté' },
      { label: 'Épouse', value: 'Marie' },
      { label: 'Fils (légal)', value: 'Jésus' },
      { label: 'Dernière mention biblique', value: 'Jésus retrouvé au Temple à douze ans (Lc 2, 41-51)' },
      { label: 'Fête liturgique', value: '19 mars · Saint Joseph travailleur, 1er mai' },
      { label: 'Occurrences', value: '15 versets liés' },
    ],
    biography: [
      [
        text('Descendant du roi David, Joseph est un artisan établi à Nazareth, fiancé à Marie. Lorsqu\'il découvre qu\'elle attend un enfant avant qu\'ils n\'aient vécu ensemble, il envisage de rompre discrètement leurs fiançailles pour ne pas l\'exposer publiquement, jusqu\'à ce qu\'un ange lui apparaisse en songe pour lui révéler l\'origine divine de cet enfant '),
        ref('Mt 1, 18-25', 'mt', 1, 18, 25),
        text('. Il prend Marie chez lui et donne à l\'enfant le nom de Jésus.'),
      ],
      [
        text('C\'est avec Joseph que Marie se rend à Bethléem pour le recensement ordonné par Rome, lui qui est « de la maison et de la lignée de David » '),
        ref('Lc 2, 1-7', 'lc', 2, 1, 7),
        text('. Averti en songe du danger que fait courir Hérode à l\'enfant, il fuit ensuite en Égypte avec sa famille '),
        ref('Mt 2, 13-15', 'mt', 2, 13, 15),
        text(', avant d\'en revenir s\'installer à Nazareth.'),
      ],
      [
        text('Le seul épisode biblique où Joseph apparaît aux côtés de Jésus déjà grand est celui du pèlerinage à Jérusalem, lorsque l\'enfant de douze ans reste au Temple parmi les docteurs de la Loi sans que ses parents ne le sachent '),
        ref('Lc 2, 41-51', 'lc', 2, 41, 51),
        text('. Il n\'est plus mentionné par la suite : son absence lors du ministère public de Jésus conduit la tradition à considérer qu\'il est mort avant que celui-ci ne commence, sans que les Évangiles ne le précisent explicitement.'),
      ],
      [
        text('Les généalogies lui donnent pour père Jacob chez Matthieu '),
        ref('Mt 1, 16', 'mt', 1, 16),
        text(' et Éli chez Luc '),
        ref('Lc 3, 23', 'lc', 3, 23),
        text(
          ', divergence que les auteurs anciens ont tenté d\'expliquer. Bethléem, la ville de David, est sans doute son lieu de naissance, et ses contemporains appellent Jésus « le fils du charpentier » '
        ),
        ref('Mt 13, 55', 'mt', 13, 55),
        text(
          '. Le mot grec employé, tektōn, désigne un artisan, sans qu\'on sache exactement quel était son métier ni sa condition sociale. L\'idée d\'un Joseph veuf et âgé lors de ses fiançailles vient de la tradition et d\'écrits apocryphes, comme l\'Histoire de Joseph le charpentier ; la Bible n\'en dit rien. Elle ne rapporte pas non plus sa mort, sur laquelle les traditions divergent. Pie IX le déclare patron de l\'Église catholique en 1870.'
        )
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « St. Joseph »',
        url: 'https://www.newadvent.org/cathen/08504a.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: 'Fiançailles', text: 'Songe de l\'ange révélant l\'origine divine de l\'enfant que porte Marie.', placeId: 'nazareth' },
      { dateLabel: 'Recensement', text: 'Voyage à Bethléem avec Marie ; naissance de Jésus.', placeId: 'bethleem' },
      { dateLabel: 'Peu après la naissance', text: 'Présentation de l\'enfant au Temple de Jérusalem.', placeId: 'jerusalem' },
      { dateLabel: 'Menace d\'Hérode', text: 'Fuite en Égypte avertie par un songe, puis retour à Nazareth.', placeId: 'egypte' },
      { dateLabel: 'Vers l\'an 12', text: 'Dernière mention biblique : Jésus retrouvé au Temple parmi les docteurs.', placeId: 'jerusalem' },
      { dateLabel: 'Tradition', text: 'Mort présumée avant le début du ministère public de Jésus, non racontée dans les Évangiles.' },
    ],
    regionLabel: 'Nazareth, Bethléem, Égypte',
    locationsSummary: 'Artisan établi à Nazareth, il se rend à Bethléem pour le recensement, fuit en Égypte pour protéger l\'enfant Jésus, puis revient s\'installer en Galilée.',
    places: [
      { id: 'nazareth', name: 'Nazareth', region: 'Galilée', role: 'Foyer', lat: 32.7021, lng: 35.2978 },
      { id: 'bethleem', name: 'Bethléem', region: 'Judée', role: 'Nativité', lat: 31.7054, lng: 35.2024 },
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Présentation', lat: 31.7683, lng: 35.2137 },
      { id: 'egypte', name: 'Égypte', region: 'Delta du Nil', role: 'Fuite', lat: 30.8, lng: 31.8 }
    ],
    churchTeaching: {
      text: 'L\'Évangile de Matthieu qualifie Joseph d\'« homme juste » (Mt 1, 19). L\'Église catholique le vénère comme protecteur de la Sainte Famille et, depuis 1870, patron de l\'Église universelle ; le pape François lui a consacré une année spéciale en 2020-2021 (lettre Patris corde).',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'jesus', relation: 'Fils légal' },
      { figureId: 'mary', relation: 'Épouse' },
      { figureId: 'david', relation: 'Ancêtre royal' },
      { figureId: 'elizabeth', relation: 'Parente par alliance' },
    ]
  },

  elizabeth: {
    alternateNames: 'Ἐλισάβετ (Elisabet) · hébreu Elisheva, « mon Dieu a juré »',
    reperes: [
      { label: 'Époque', value: '1er siècle av. J.-C., Judée' },
      { label: 'Origine', value: 'Descendante d\'Aaron, « fille d\'Aaron » (Lc 1, 5)' },
      { label: 'Époux', value: 'Zacharie, prêtre du Temple de Jérusalem' },
      { label: 'Fils', value: 'Jean-Baptiste' },
      { label: 'Parenté', value: 'Parente de Marie, mère de Jésus (Lc 1, 36)' },
      { label: 'Trait notable', value: 'Restée stérile jusqu\'à un âge avancé' },
      { label: 'Occurrences', value: '9 versets liés' },
    ],
    biography: [
      [
        text('Épouse du prêtre Zacharie et elle-même descendante d\'Aaron, Élisabeth est décrite comme juste devant Dieu, mais demeurée stérile jusqu\'à un âge avancé. Alors que Zacharie officie au Temple, l\'ange Gabriel lui annonce qu\'Élisabeth concevra un fils qui sera rempli de l\'Esprit Saint dès le sein maternel '),
        ref('Lc 1, 5-25', 'lc', 1, 5, 25),
        text('.'),
      ],
      [
        text('Six mois plus tard, elle reçoit la visite de sa parente Marie, elle-même enceinte de Jésus. Au moment de leur rencontre, l\'enfant tressaille dans son sein, et Élisabeth, « remplie de l\'Esprit Saint », salue Marie comme la mère de son Seigneur '),
        ref('Lc 1, 39-45', 'lc', 1, 39, 45),
        text(', provoquant en retour le chant du Magnificat.'),
      ],
      [
        text('Devenue mère dans sa vieillesse, elle met au monde Jean ; au huitième jour, contre l\'usage qui voudrait qu\'on lui donne le nom de son père, elle insiste pour qu\'il s\'appelle Jean, confirmant ainsi la parole de l\'ange, tandis que Zacharie retrouve aussitôt l\'usage de la parole '),
        ref('Lc 1, 57-66', 'lc', 1, 57, 66),
        text('.'),
      ],
      [
        text(
          'Le texte ne précise pas sa parenté exacte avec Marie ; une tradition rapportée tardivement fait de leurs mères deux sœurs, sans qu\'on puisse le vérifier. Les Évangiles ne la mentionnent plus après la naissance et la circoncision de Jean. L\'Église latine la fête le 5 novembre, les Grecs le 8 septembre.'
        )
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Elizabeth »',
        url: 'https://www.newadvent.org/cathen/05387b.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: 'Avant l\'annonce', text: 'Épouse de Zacharie, décrite comme juste, mais stérile jusqu\'à un âge avancé.', placeId: 'ain-karim' },
      { dateLabel: 'Annonce à Zacharie', text: 'L\'ange Gabriel annonce au Temple la naissance d\'un fils, Jean.', placeId: 'jerusalem' },
      { dateLabel: 'Sixième mois de grossesse', text: 'Visite de Marie ; l\'enfant tressaille en elle, elle chante la foi de Marie.', placeId: 'ain-karim' },
      { dateLabel: 'Naissance', text: 'Mise au monde de Jean ; insiste pour lui donner ce nom malgré l\'usage.', placeId: 'ain-karim' },
      { dateLabel: 'Après la naissance', text: 'Zacharie retrouve la parole et entonne à son tour un cantique de louange (Benedictus).', placeId: 'ain-karim' },
    ],
    regionLabel: 'Région montagneuse de Judée',
    locationsSummary: 'Vit avec Zacharie dans « une ville de la montagne de Juda » (Lc 1, 39), où elle accueille la visite de Marie et met au monde Jean.',
    places: [
      { id: 'ain-karim', name: 'Aïn Karim', region: 'Judée', role: 'Foyer', lat: 31.7656, lng: 35.1623 },
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Annonce', lat: 31.7683, lng: 35.2137 }
    ],
    churchTeaching: {
      text: 'L\'Église voit en Élisabeth un modèle de foi : la première, avant même sa naissance, à reconnaître par l\'Esprit Saint la présence du Sauveur porté par Marie (Catéchisme § 717, 523). Sa salutation à Marie, « Tu es bénie entre toutes les femmes », est reprise dans la prière du Je vous salue Marie.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'jean-baptiste', relation: 'Fils' },
      { figureId: 'mary', relation: 'Parente, visitée par elle' },
      { figureId: 'aaron', relation: 'Ascendance sacerdotale' },
      { figureId: 'jesus', relation: 'Reconnaît en lui le Seigneur' },
    ]
  },

  'anne-prophetesse': {
    alternateNames: 'Ἄννα (Hanna) · hébreu Hannah, « grâce »',
    reperes: [
      { label: 'Époque', value: '1er siècle av. J.-C., Jérusalem' },
      { label: 'Origine', value: 'Tribu d\'Aser, fille de Phanuel' },
      { label: 'Vie conjugale', value: 'Mariée sept ans avant de devenir veuve' },
      { label: 'Âge', value: 'Quatre-vingt-quatre ans au moment du récit (Lc 2, 37)' },
      { label: 'Rôle', value: 'Prophétesse ; ne quittait pas le Temple' },
      { label: 'Lieu de vie', value: 'Le Temple de Jérusalem, servant Dieu nuit et jour dans le jeûne et la prière' },
      { label: 'Occurrences', value: '3 versets liés' },
    ],
    biography: [
      [
        text('Quarante jours après la naissance de Jésus, Marie et Joseph le présentent au Temple de Jérusalem selon la Loi de Moïse et y rencontrent le vieillard Siméon '),
        ref('Lc 2, 22-24', 'lc', 2, 22, 24),
        text(', puis une femme âgée, Anne.'),
      ],
      [
        text('Luc la présente comme prophétesse, fille de Phanuel, de la tribu d\'Aser, mariée sept ans avant de devenir veuve, et demeurée depuis lors, à quatre-vingt-quatre ans, dans l\'enceinte du Temple, servant Dieu nuit et jour dans le jeûne et la prière. Survenant à l\'instant même de la présentation, elle rend grâce à Dieu et parle de l\'enfant « à tous ceux qui attendaient la délivrance de Jérusalem » '),
        ref('Lc 2, 36-38', 'lc', 2, 36, 38),
        text('.'),
      ],
      [
        text(
          'Une légende postérieure, étrangère au texte biblique, lui confie l\'éducation de la jeune Marie au Temple.'
        )
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Anna »',
        url: 'https://www.newadvent.org/cathen/01530c.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: 'Jeunesse', text: 'Mariage, puis veuvage après sept années de vie conjugale.', placeId: 'jerusalem' },
      { dateLabel: 'Longue viduité', text: 'Reste attachée au Temple de Jérusalem, dans le jeûne et la prière, jusqu\'à quatre-vingt-quatre ans.', placeId: 'jerusalem' },
      { dateLabel: 'Présentation de Jésus au Temple', text: 'Survient au moment où Marie et Joseph présentent l\'enfant ; rend grâce à Dieu.', placeId: 'jerusalem' },
      { dateLabel: 'Après la rencontre', text: 'Parle de l\'enfant à tous ceux qui attendent la délivrance de Jérusalem.', placeId: 'jerusalem' },
    ],
    regionLabel: 'Jérusalem (Temple)',
    locationsSummary: 'Vit dans l\'enceinte du Temple de Jérusalem, où elle rencontre l\'enfant Jésus lors de sa présentation.',
    places: [
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Temple', lat: 31.7683, lng: 35.2137 }
    ],
    churchTeaching: {
      text: 'Avec le vieillard Siméon, Anne représente le « reste fidèle » d\'Israël qui attend et reconnaît le Messie dès sa présentation au Temple (Catéchisme § 711, 672). Elle est un modèle de prière assidue et de vie consacrée dans l\'attente de Dieu.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'jesus', relation: 'Reconnaît en lui le Messie' },
      { figureId: 'mary', relation: 'Mère de l\'enfant présenté' },
      { figureId: 'joseph-epoux-marie', relation: 'Père légal présent' },
    ]
  },

  andre: {
    alternateNames: 'Ἀνδρέας (Andreas), nom grec, « viril, courageux » · surnommé « protoclite », le premier appelé, dans la tradition',
    reperes: [
      { label: 'Époque', value: '1er siècle, Galilée' },
      { label: 'Origine', value: 'Bethsaïde, pêcheur sur le lac de Galilée' },
      { label: 'Frère', value: 'Simon-Pierre' },
      { label: 'Avant Jésus', value: 'Disciple de Jean-Baptiste' },
      { label: 'Rôle', value: 'Un des Douze' },
      { label: 'Mort', value: 'Selon la tradition, martyrisé en Achaïe (Grèce)' },
      { label: 'Fête liturgique', value: '30 novembre' },
      { label: 'Occurrences', value: '13 versets liés' },
    ],
    biography: [
      [
        text('Disciple de Jean-Baptiste, André est l\'un des deux premiers à suivre Jésus lorsque le Baptiste le désigne comme « l\'Agneau de Dieu » ; il va aussitôt chercher son frère Simon pour lui annoncer : « Nous avons trouvé le Messie » '),
        ref('Jn 1, 35-42', 'jn', 1, 35, 42),
        text('.'),
      ],
      [
        text('Il est ensuite appelé plus formellement avec Simon alors qu\'ils jettent leurs filets sur le lac de Galilée '),
        ref('Mt 4, 18-20', 'mt', 4, 18, 20),
        text('. Lors de la multiplication des pains, c\'est André qui signale à Jésus la présence d\'un jeune garçon disposant de cinq pains d\'orge et de deux poissons '),
        ref('Jn 6, 8-9', 'jn', 6, 8, 9),
        text('.'),
      ],
      [
        text('Lorsque des Grecs montés à Jérusalem pour la fête désirent voir Jésus, c\'est vers Philippe puis André qu\'ils se tournent '),
        ref('Jn 12, 20-22', 'jn', 12, 20, 22),
        text('. Selon une tradition ancienne rapportée par les Pères de l\'Église, André porte ensuite l\'Évangile en Asie Mineure et en Grèce, où il meurt martyr à Patras, crucifié sur une croix en forme de X que l\'on appelle depuis « croix de saint André ».'),
      ],
      [
        text(
          'Son nom vient du mot grec évoquant la virilité et le courage. Fils de Jonas, il partage à Capharnaüm la maison de Pierre '
        ),
        ref('Mc 1, 29', 'mc', 1, 29),
        text(
          '. Les auteurs anciens divergent sur ses missions : Eusèbe, s\'appuyant semble-t-il sur Origène, lui assigne la Scythie ; d\'autres récits le font passer par la Cappadoce, la Bithynie, Byzance, la Thrace et la Macédoine. Sa fête est célébrée le 30 novembre en Orient comme en Occident. La tradition rapporte que ses reliques furent transférées de Patras à Constantinople, puis à Amalfi au début du XIIIe siècle.'
        )
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « St. Andrew »',
        url: 'https://www.newadvent.org/cathen/01471a.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: 'Avant sa rencontre avec Jésus', text: 'Disciple de Jean-Baptiste au bord du Jourdain.', placeId: 'jourdain' },
      { dateLabel: 'Vers l\'an 28', text: 'Premier appelé, selon Jean ; conduit son frère Simon à Jésus.', placeId: 'jourdain' },
      { dateLabel: 'Vie publique', text: 'Appel formel au bord du lac de Galilée, avec Pierre.', placeId: 'lac-galilee' },
      { dateLabel: 'Multiplication des pains', text: 'Signale à Jésus le jeune garçon aux cinq pains et deux poissons.' },
      { dateLabel: 'Fin du ministère de Jésus', text: 'Sert d\'intermédiaire à des Grecs voulant rencontrer Jésus.', placeId: 'jerusalem' },
      { dateLabel: 'Tradition', text: 'Mission en Asie Mineure et en Grèce ; martyre à Patras.', placeId: 'patras' },
    ],
    regionLabel: 'Bethsaïde, Galilée · tradition : Grèce (Achaïe)',
    locationsSummary: 'Pêcheur à Bethsaïde puis sur le lac de Galilée ; selon la tradition ancienne, il prêche en Asie Mineure et en Grèce, où il meurt martyr à Patras.',
    places: [
      { id: 'bethsaide', name: 'Bethsaïde', region: 'Galilée', role: 'Origine', lat: 32.91, lng: 35.631 },
      { id: 'jourdain', name: 'Jourdain', region: 'Vallée du Jourdain', role: 'Disciple de Jean', lat: 31.837, lng: 35.547 },
      { id: 'lac-galilee', name: 'Lac de Galilée', region: 'Galilée', role: 'Appel', lat: 32.8, lng: 35.59 },
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Ministère', lat: 31.7683, lng: 35.2137 },
      { id: 'patras', name: 'Patras', region: 'Achaïe', role: 'Martyre', lat: 38.2466, lng: 21.7346 }
    ],
    churchTeaching: {
      text: 'La tradition patristique surnomme André le « protoclite », premier appelé des apôtres, en écho au récit de Jean. Il est le saint patron de plusieurs Églises et nations, notamment en lien avec son tombeau traditionnel de Patras.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'pierre', relation: 'Frère' },
      { figureId: 'jean-baptiste', relation: 'Ancien maître' },
      { figureId: 'jesus', relation: 'Maître' },
      { figureId: 'philippe', relation: 'Compagnon apôtre' },
    ]
  },

  'jacques-zebedee': {
    alternateNames: 'Ἰάκωβος (Iakōbos) · fils de Zébédée · surnommé avec son frère Jean « Boanergès, fils du tonnerre » (Mc 3, 17) · dit « Jacques le Majeur »',
    reperes: [
      { label: 'Époque', value: '1er siècle, Galilée puis Jérusalem' },
      { label: 'Origine', value: 'Pêcheur sur le lac de Galilée, fils de Zébédée' },
      { label: 'Frère', value: 'Jean, l\'apôtre et évangéliste' },
      { label: 'Surnom', value: 'Avec Jean, « Boanergès, fils du tonnerre »' },
      { label: 'Rôle', value: 'Un des Douze, cercle restreint avec Pierre et Jean' },
      { label: 'Mort', value: 'Décapité sur ordre d\'Hérode Agrippa Ier, vers 44' },
      { label: 'Fête liturgique', value: '25 juillet' },
      { label: 'Occurrences', value: '42 versets liés' },
    ],
    biography: [
      [
        text('Fils de Zébédée, pêcheur sur le lac de Galilée, Jacques est appelé par Jésus avec son frère Jean alors qu\'ils réparent leurs filets dans la barque de leur père '),
        ref('Mt 4, 21-22', 'mt', 4, 21, 22),
        text('. Il fait partie, avec Pierre et Jean, du cercle le plus proche des Douze.'),
      ],
      [
        text('C\'est l\'un des trois seuls apôtres témoins de la Transfiguration de Jésus sur la montagne '),
        ref('Mt 17, 1-8', 'mt', 17, 1, 8),
        text('. Leur mère demande un jour à Jésus que ses deux fils siègent à sa droite et à sa gauche dans son royaume, occasion pour Jésus d\'enseigner que la grandeur, chez ses disciples, se mesure au service '),
        ref('Mt 20, 20-28', 'mt', 20, 20, 28),
        text('.'),
      ],
      [
        text('Après la Pentecôte, Jacques devient le premier des Douze à subir le martyre : le roi Hérode Agrippa Ier le fait exécuter par l\'épée pour persécuter l\'Église naissante '),
        ref('Ac 12, 1-2', 'ac', 12, 1, 2),
        text('. Une tradition médiévale, bien postérieure au Nouveau Testament, situe ses reliques à Compostelle, en Espagne, où son tombeau présumé est depuis devenu un grand lieu de pèlerinage.'),
      ],
      [
        text('Sa mère, Salomé, fait partie des femmes qui assistent Jésus de leurs biens '),
        ref('Mc 15, 40-41', 'mc', 15, 40, 41),
        text(', et plusieurs auteurs l\'identifient à la sœur de Marie citée en '),
        ref('Jn 19, 25', 'jn', 19, 25),
        text(
          ', ce qui ferait de Jacques et de Jean des cousins de Jésus. Clément d\'Alexandrie, cité par Eusèbe, rapporte que son accusateur, ému par son témoignage, se convertit et fut décapité avec lui. Il est appelé « le Majeur » pour le distinguer de l\'autre apôtre du nom de Jacques.'
        )
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « St. James the Greater »',
        url: 'https://www.newadvent.org/cathen/08279b.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: 'Vers l\'an 28', text: 'Appel au bord du lac de Galilée, avec son frère Jean.', placeId: 'lac-galilee' },
      { dateLabel: 'Vie publique', text: 'Témoin, avec Pierre et Jean, de la Transfiguration de Jésus.' },
      { dateLabel: 'Vie publique', text: 'Sa mère demande pour lui et son frère les premières places dans le royaume.' },
      { dateLabel: 'Vers 44', text: 'Décapité sur ordre d\'Hérode Agrippa Ier, premier apôtre martyr.', placeId: 'jerusalem' },
      { dateLabel: 'Tradition médiévale', text: 'Ses reliques auraient été transférées à Compostelle, en Espagne.', placeId: 'compostelle' },
    ],
    regionLabel: 'Galilée, Jérusalem · tradition : Compostelle',
    locationsSummary: 'Pêcheur en Galilée, témoin privilégié du ministère de Jésus, martyrisé à Jérusalem ; une tradition médiévale situe ses reliques à Compostelle, en Espagne.',
    places: [
      { id: 'lac-galilee', name: 'Lac de Galilée', region: 'Galilée', role: 'Appel', lat: 32.8, lng: 35.59 },
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Martyre', lat: 31.7683, lng: 35.2137 },
      { id: 'compostelle', name: 'Compostelle', region: 'Galice', role: 'Reliques', lat: 42.8806, lng: -8.5446 }
    ],
    churchTeaching: {
      text: 'Les Actes des Apôtres rapportent explicitement le martyre de Jacques (Ac 12, 1-2), fait unique parmi les Douze à être narré dans le Nouveau Testament lui-même. Son tombeau présumé de Compostelle est, depuis le Moyen Âge, l\'un des plus grands lieux de pèlerinage de la chrétienté.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'jean-apotre', relation: 'Frère' },
      { figureId: 'pierre', relation: 'Compagnon du cercle restreint' },
      { figureId: 'jesus', relation: 'Maître' },
      { figureId: 'andre', relation: 'Co-apôtre' },
    ]
  },

  philippe: {
    alternateNames: 'Φίλιππος (Philippos), nom grec, « qui aime les chevaux »',
    reperes: [
      { label: 'Époque', value: '1er siècle, Galilée' },
      { label: 'Origine', value: 'Bethsaïde, comme Pierre et André' },
      { label: 'Rôle', value: 'Un des Douze' },
      { label: 'Trait notable', value: 'Sert d\'intermédiaire aux Grecs voulant voir Jésus (Jn 12)' },
      { label: 'Mort', value: 'Selon la tradition, martyrisé à Hiérapolis, en Phrygie' },
      { label: 'Fête liturgique', value: '3 mai' },
      { label: 'Occurrences', value: '15 versets liés' },
    ],
    biography: [
      [
        text('Originaire de Bethsaïde, comme Pierre et André, Philippe est directement appelé par Jésus, puis va trouver Nathanaël pour lui annoncer qu\'il a trouvé celui dont Moïse et les prophètes ont parlé ; devant le scepticisme de son ami, il l\'invite simplement : « Viens, et vois » '),
        ref('Jn 1, 43-46', 'jn', 1, 43, 46),
        text('.'),
      ],
      [
        text('Avant la multiplication des pains, Jésus met Philippe à l\'épreuve en lui demandant où acheter du pain pour nourrir la foule, « pour voir ce qu\'il allait faire » '),
        ref('Jn 6, 5-7', 'jn', 6, 5, 7),
        text('.'),
      ],
      [
        text('Lorsque des Grecs montés à Jérusalem pour la fête veulent voir Jésus, c\'est à Philippe qu\'ils s\'adressent d\'abord '),
        ref('Jn 12, 20-22', 'jn', 12, 20, 22),
        text('. Lors de la dernière Cène, c\'est encore lui qui demande à Jésus : « Montre-nous le Père », suscitant la réponse : « Qui m\'a vu a vu le Père » '),
        ref('Jn 14, 8-9', 'jn', 14, 8, 9),
        text('. Selon la tradition patristique, il prêche ensuite en Asie Mineure et meurt martyr à Hiérapolis, en Phrygie.'),
      ],
      [
        text(
          'Il faisait partie de l\'entourage de Jean-Baptiste lorsque celui-ci désigna Jésus comme l\'Agneau de Dieu, et son nom occupe la cinquième place dans les listes des Douze '
        ),
        ref('Mt 10, 2-4', 'mt', 10, 2, 4),
        text(
          '. Vers 190, l\'évêque Polycrate d\'Éphèse atteste qu\'il est enterré à Hiérapolis avec deux de ses filles, une troisième reposant à Éphèse. La tradition tend cependant à le confondre avec le diacre Philippe, père de quatre filles prophétesses '
        ),
        ref('Ac 21, 8-9', 'ac', 21, 8, 9),
        text('.')
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « St. Philip the Apostle »',
        url: 'https://www.newadvent.org/cathen/11799a.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: 'Vers l\'an 28', text: 'Appel direct par Jésus ; conduit Nathanaël jusqu\'à lui.', placeId: 'bethsaide' },
      { dateLabel: 'Multiplication des pains', text: 'Mis à l\'épreuve par Jésus sur la question de nourrir la foule.' },
      { dateLabel: 'Fin du ministère de Jésus', text: 'Sert d\'intermédiaire à des Grecs voulant rencontrer Jésus.', placeId: 'jerusalem' },
      { dateLabel: 'Dernière Cène', text: 'Demande à Jésus de montrer le Père.', placeId: 'jerusalem' },
      { dateLabel: 'Tradition', text: 'Mission en Asie Mineure ; martyre à Hiérapolis, en Phrygie.', placeId: 'hierapolis' },
    ],
    regionLabel: 'Bethsaïde, Galilée · tradition : Phrygie (Hiérapolis)',
    locationsSummary: 'Originaire de Bethsaïde comme Pierre et André ; selon la tradition ancienne, il prêche puis meurt martyr à Hiérapolis, en Asie Mineure.',
    places: [
      { id: 'bethsaide', name: 'Bethsaïde', region: 'Galilée', role: 'Origine', lat: 32.91, lng: 35.631 },
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Cène', lat: 31.7683, lng: 35.2137 },
      { id: 'hierapolis', name: 'Hiérapolis', region: 'Phrygie', role: 'Martyre', lat: 37.9258, lng: 29.1258 }
    ],
    churchTeaching: {
      text: 'La demande de Philippe à la Cène, « Montre-nous le Père », et la réponse de Jésus sont citées par le Catéchisme pour exposer la révélation du Père par le Fils (§ 516).',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'barthelemy', relation: 'Le conduit à Jésus' },
      { figureId: 'andre', relation: 'Compagnon originaire de Bethsaïde' },
      { figureId: 'jesus', relation: 'Maître' },
      { figureId: 'pierre', relation: 'Co-apôtre' },
    ]
  },

  barthelemy: {
    alternateNames: 'Βαρθολομαῖος (Bartholomaios), araméen bar-Tolmaï, « fils de Tolmaï » · généralement identifié à Nathanaël (Ναθαναήλ), hébreu Netanel, « Dieu a donné »',
    reperes: [
      { label: 'Époque', value: '1er siècle, Galilée' },
      { label: 'Origine', value: 'Cana de Galilée' },
      { label: 'Identification', value: 'Généralement identifié au Nathanaël de l\'évangile de Jean' },
      { label: 'Rôle', value: 'Un des Douze' },
      { label: 'Mort', value: 'Selon la tradition, martyrisé en Arménie' },
      { label: 'Fête liturgique', value: '24 août' },
      { label: 'Occurrences', value: '5 versets liés' },
    ],
    biography: [
      [
        text('Philippe conduit à Jésus son ami Nathanaël, originaire de Cana en Galilée, en lui disant avoir trouvé celui dont ont parlé Moïse et les prophètes ; Nathanaël se montre d\'abord sceptique : « De Nazareth peut-il sortir quelque chose de bon ? » '),
        ref('Jn 1, 45-51', 'jn', 1, 45, 51),
        text('. Jésus le voit venir et déclare : « Voici vraiment un Israélite, en qui il n\'y a pas de ruse », révélant l\'avoir vu sous le figuier avant même leur rencontre ; Nathanaël confesse alors : « Rabbi, tu es le Fils de Dieu, tu es le roi d\'Israël. »'),
      ],
      [
        text('Les évangiles synoptiques et les Actes le nomment Barthélemy, toujours associé à Philippe dans la liste des Douze, tandis que l\'évangile de Jean, qui ne mentionne jamais ce nom, parle de Nathanaël : la tradition ancienne identifie les deux comme un seul et même apôtre. Il réapparaît, sous le nom de Nathanaël, parmi les disciples témoins d\'une apparition du Christ ressuscité au bord du lac de Tibériade '),
        ref('Jn 21, 2', 'jn', 21, 2),
        text('.'),
      ],
      [
        text('Les Évangiles ne rapportent aucun autre épisode qui lui soit propre. Selon une tradition patristique ancienne, relayée par des récits apocryphes tardifs, Barthélemy aurait porté l\'Évangile jusqu\'en Arménie, où il serait mort martyr, écorché vif — élément qui appartient à la tradition et non au texte biblique.'),
      ],
      [
        text(
          'Son nom signifie « fils de Talmaï » et n\'est peut-être qu\'un patronyme, ce qui rend possible son identification avec Nathanaël. D\'après Eusèbe, le maître d\'Origène, Pantène, apprend en Inde que Barthélemy y a prêché et laissé l\'Évangile de Matthieu. D\'autres traditions citent la Mésopotamie, la Perse, l\'Égypte, la Lycaonie, la Phrygie et les rives de la mer Noire. Sa mort, située à Albanopolis en Arménie, reste incertaine : il aurait été soit décapité, soit écorché vif et crucifié la tête en bas sur ordre d\'Astyage.'
        )
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « St. Bartholomew »',
        url: 'https://www.newadvent.org/cathen/02313c.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: 'Vers l\'an 28', text: 'Conduit par Philippe à Jésus, d\'abord sceptique.' },
      { dateLabel: 'Vers l\'an 28', text: 'Confession de foi : « Tu es le Fils de Dieu, tu es le roi d\'Israël. »' },
      { dateLabel: 'Vie publique', text: 'Nommé Barthélemy dans les listes des Douze, toujours aux côtés de Philippe.' },
      { dateLabel: 'Après la résurrection', text: 'Témoin, sous le nom de Nathanaël, d\'une apparition du Christ ressuscité au bord du lac.', placeId: 'lac-galilee' },
      { dateLabel: 'Tradition', text: 'Mission en Arménie et martyre, selon des sources tardives.' },
    ],
    regionLabel: 'Cana de Galilée · tradition : Arménie',
    locationsSummary: 'Originaire de Cana, en Galilée ; selon une tradition ancienne, non attestée par les Évangiles, il porte l\'Évangile jusqu\'en Arménie, où il meurt martyr.',
    places: [
      { id: 'cana', name: 'Cana', region: 'Galilée', role: 'Origine', lat: 32.7468, lng: 35.3394 },
      { id: 'lac-galilee', name: 'Lac de Galilée', region: 'Galilée', role: 'Apparition', lat: 32.8, lng: 35.59 }
    ],
    churchTeaching: {
      text: 'La confession de Nathanaël, « Tu es le Fils de Dieu, tu es le roi d\'Israël », est l\'une des premières reconnaissances explicites de la messianité de Jésus dans l\'évangile de Jean.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'philippe', relation: 'L\'a conduit à Jésus' },
      { figureId: 'jesus', relation: 'Maître' },
      { figureId: 'jean-apotre', relation: 'Co-témoin au bord du lac (Jn 21)' },
    ]
  },

  matthieu: {
    alternateNames: 'Μαθθαῖος (Maththaios), hébreu Mattai, « don de Dieu » · appelé Lévi, fils d\'Alphée, dans Marc et Luc',
    reperes: [
      { label: 'Époque', value: '1er siècle, Galilée' },
      { label: 'Origine', value: 'Capharnaüm' },
      { label: 'Métier avant l\'appel', value: 'Collecteur d\'impôts (publicain) au service de Rome' },
      { label: 'Autre nom', value: 'Lévi, fils d\'Alphée (Mc 2, 14)' },
      { label: 'Rôle', value: 'Un des Douze' },
      { label: 'Œuvre attribuée', value: 'Le premier Évangile, selon une attribution traditionnelle' },
      { label: 'Fête liturgique', value: '21 septembre' },
      { label: 'Occurrences', value: '9 versets liés' },
    ],
    biography: [
      [
        text('Assis à son bureau de collecteur d\'impôts à Capharnaüm, poste méprisé des Juifs pieux car au service de l\'occupant romain, Matthieu (appelé Lévi dans Marc et Luc) est appelé par Jésus d\'un simple « Suis-moi » ; il se lève aussitôt et le suit, laissant tout derrière lui '),
        ref('Mt 9, 9', 'mt', 9, 9),
        text('.'),
      ],
      [
        text('Il offre un banquet où Jésus se retrouve à table avec de nombreux publicains et pécheurs, provoquant les critiques des pharisiens ; Jésus leur répond que ce ne sont pas les bien portants qui ont besoin de médecin, mais les malades, et qu\'il est venu appeler non les justes mais les pécheurs '),
        ref('Mt 9, 10-13', 'mt', 9, 10, 13),
        text('.'),
      ],
      [
        text('Il figure parmi les Douze sous le nom de « Matthieu le publicain » '),
        ref('Mt 10, 3', 'mt', 10, 3),
        text('. La tradition chrétienne ancienne, attestée dès le IIe siècle par des auteurs comme Papias et Irénée de Lyon, lui attribue la rédaction du premier Évangile canonique, destiné à l\'origine à des chrétiens issus du judaïsme ; cette attribution reste toutefois discutée par l\'exégèse historico-critique moderne, qui situe sa rédaction finale après sa mort.'),
      ],
      [
        text(
          'Sans doute galiléen, bien qu\'Eusèbe le dise syrien, il est présent à l\'Ascension puis prie avec les Onze et Marie à la chambre haute '
        ),
        ref('Ac 1, 13-14', 'ac', 1, 13, 14),
        text(
          '. La suite de sa vie n\'est connue que par des données imprécises ou légendaires. Selon Irénée, il prêche aux Hébreux, quinze ans d\'après Clément d\'Alexandrie, et Eusèbe précise qu\'il leur laisse son Évangile avant de partir vers d\'autres pays. Le Martyrologe romain situe son martyre en Éthiopie, sans qu\'on sache comment il meurt ; Héracléon, cité par Clément, nie même ce martyre, contre le reste des témoignages anciens.'
        )
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « St. Matthew »',
        url: 'https://www.newadvent.org/cathen/10056b.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: 'Avant son appel', text: 'Collecteur d\'impôts (publicain) à Capharnaüm, au service de Rome.', placeId: 'capharnaum' },
      { dateLabel: 'Vers l\'an 28', text: 'Appelé par Jésus : « Suis-moi ».', placeId: 'capharnaum' },
      { dateLabel: 'Après son appel', text: 'Offre un banquet réunissant Jésus, publicains et pécheurs.', placeId: 'capharnaum' },
      { dateLabel: 'Vie publique', text: 'Nommé parmi les Douze, sous le nom de « Matthieu le publicain ».' },
      { dateLabel: 'Tradition, IIe siècle', text: 'Attribution traditionnelle du premier Évangile canonique.' },
    ],
    regionLabel: 'Capharnaüm, Galilée',
    locationsSummary: 'Collecteur d\'impôts à Capharnaüm avant son appel ; selon la tradition, il prêche ensuite hors de Palestine, notamment en Éthiopie ou en Perse selon les sources anciennes.',
    places: [
      { id: 'capharnaum', name: 'Capharnaüm', region: 'Galilée', role: 'Appel', lat: 32.8807, lng: 35.575 }
    ],
    churchTeaching: {
      text: 'L\'Église a toujours associé au nom de Matthieu le premier Évangile canonique, attribution traditionnelle remontant aux Pères du IIe siècle, aujourd\'hui discutée par l\'exégèse moderne quant à son auteur exact et sa date de rédaction finale.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'jesus', relation: 'Maître' },
      { figureId: 'pierre', relation: 'Co-apôtre' },
      { figureId: 'jean-apotre', relation: 'Co-apôtre' },
      { figureId: 'jacques-alphee', relation: 'Fils d\'un Alphée, comme lui' },
    ]
  },

  thomas: {
    alternateNames: 'Θωμᾶς (Thōmas), araméen Te\'oma, « jumeau » · appelé aussi Didyme (Δίδυμος), grec, « le jumeau »',
    reperes: [
      { label: 'Époque', value: '1er siècle, Galilée et Judée' },
      { label: 'Surnom', value: 'Didyme, « le jumeau » (Jn 11, 16 ; 20, 24)' },
      { label: 'Rôle', value: 'Un des Douze' },
      { label: 'Trait notable', value: 'Doute d\'abord, puis confesse « Mon Seigneur et mon Dieu » (Jn 20)' },
      { label: 'Mort', value: 'Selon la tradition, martyrisé en Inde' },
      { label: 'Fête liturgique', value: '3 juillet' },
      { label: 'Occurrences', value: '10 versets liés' },
    ],
    biography: [
      [
        text('Lorsque Jésus annonce vouloir retourner en Judée malgré le danger, après la mort de son ami Lazare, Thomas, surnommé Didyme, « le jumeau », est le seul à proposer aux autres disciples : « Allons, nous aussi, afin de mourir avec lui » '),
        ref('Jn 11, 16', 'jn', 11, 16),
        text(', geste de fidélité teinté de fatalisme.'),
      ],
      [
        text('Lors de la dernière Cène, c\'est lui qui avoue ne pas savoir où va Jésus ni comment en connaître le chemin, ce qui vaut à ses compagnons la réponse de Jésus : « Je suis le chemin, la vérité et la vie » '),
        ref('Jn 14, 5-6', 'jn', 14, 5, 6),
        text('.'),
      ],
      [
        text('Absent lors de la première apparition du Christ ressuscité aux disciples, Thomas refuse de croire sans voir et toucher lui-même ses plaies. Huit jours plus tard, Jésus revient et l\'invite à le faire ; Thomas s\'exclame alors : « Mon Seigneur et mon Dieu ! », l\'une des confessions les plus explicites de la divinité du Christ dans le Nouveau Testament '),
        ref('Jn 20, 24-29', 'jn', 20, 24, 29),
        text('. Selon une tradition ancienne, il évangélise ensuite la Parthie puis l\'Inde, où des communautés chrétiennes se réclament encore aujourd\'hui de sa fondation.'),
      ],
      [
        text(
          'Les Actes de Thomas, écrit du début du IIIe siècle aux détails souvent extravagants, le font partir pour l\'Inde avec le marchand Abban et le mettent en scène auprès du roi Gondopharès, dont une inscription de Takht-i-Bahi atteste qu\'il a réellement régné au Ier siècle. Éphrem, Ambroise et Jérôme connaissent cette prédication en Inde, et ses reliques sont vénérées à Édesse. Il est en revanche difficile d\'étayer la croyance selon laquelle il serait allé jusqu\'à Mylapore, près de Madras, pour y mourir martyr.'
        )
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « St. Thomas the Apostle »',
        url: 'https://www.newadvent.org/cathen/14658b.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: 'Mort de Lazare', text: 'Propose aux disciples d\'aller mourir avec Jésus en Judée.' },
      { dateLabel: 'Dernière Cène', text: 'Demande à Jésus le chemin qui mène au Père.', placeId: 'jerusalem' },
      { dateLabel: 'Matin de Pâques', text: 'Absent lors de la première apparition du Christ ressuscité.', placeId: 'jerusalem' },
      { dateLabel: 'Huit jours après Pâques', text: 'Touche les plaies du Christ et confesse : « Mon Seigneur et mon Dieu ! »', placeId: 'jerusalem' },
      { dateLabel: 'Tradition', text: 'Mission en Parthie puis en Inde, où il meurt martyr.', placeId: 'mylapore' },
    ],
    regionLabel: 'Galilée, Judée · tradition : Inde (Kerala)',
    locationsSummary: 'Disciple présent en Judée durant le ministère de Jésus ; selon une tradition ancienne, il évangélise ensuite la Parthie puis l\'Inde.',
    places: [
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Apparitions', lat: 31.7683, lng: 35.2137 },
      { id: 'mylapore', name: 'Mylapore', region: 'Inde', role: 'Martyre', lat: 13.0339, lng: 80.2697 }
    ],
    churchTeaching: {
      text: 'La confession de Thomas, « Mon Seigneur et mon Dieu ! », est citée par le Catéchisme comme l\'une des affirmations les plus claires de la divinité de Jésus dans le Nouveau Testament (§ 448).',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'jesus', relation: 'Maître, objet de sa confession' },
      { figureId: 'lazare', relation: 'Sa mort motive sa parole de fidélité' },
      { figureId: 'pierre', relation: 'Co-apôtre' },
      { figureId: 'jean-apotre', relation: 'Co-apôtre' },
    ]
  },

  'jacques-alphee': {
    alternateNames: 'Ἰάκωβος υἱὸς Ἀλφαίου (Iakōbos huios Alphaiou), « Jacques fils d\'Alphée » · dit « Jacques le Mineur » dans la tradition, pour le distinguer du fils de Zébédée',
    reperes: [
      { label: 'Époque', value: '1er siècle' },
      { label: 'Père', value: 'Alphée' },
      { label: 'Rôle', value: 'Un des Douze' },
      { label: 'Identification discutée', value: 'Parfois rapproché de « Jacques le petit », fils de Marie (Mc 15, 40), sans certitude' },
      { label: 'Fête liturgique', value: '3 mai (avec Philippe)' },
      { label: 'Occurrences', value: '4 versets liés' },
    ],
    biography: [
      [
        text('Jacques, fils d\'Alphée, n\'apparaît dans les Évangiles que dans les listes des Douze apôtres, où chacun des quatre évangélistes le nomme sans lui attacher aucun épisode propre '),
        ref('Mt 10, 2-4', 'mt', 10, 2, 4),
        text(', et il est de nouveau cité parmi les apôtres réunis à Jérusalem après l\'Ascension '),
        ref('Ac 1, 13', 'ac', 1, 13),
        text('.'),
      ],
      [
        text('Certains l\'identifient traditionnellement à « Jacques le petit », fils d\'une autre Marie présente au pied de la croix, mais rien dans le texte biblique ne permet de l\'affirmer avec certitude ; cette identification, ainsi que celle, plus tardive encore, avec « Jacques, frère du Seigneur » qui dirige l\'Église de Jérusalem, reste débattue parmi les exégètes et n\'a rien d\'assuré.'),
      ],
      [
        text('En l\'absence de tout récit biblique propre, l\'essentiel de ce qui lui est attribué relève de la tradition postérieure : celle-ci lui prête un ministère en Judée ou en Perse et une mort par lapidation ou crucifixion, selon des sources tardives et peu fiables, qu\'il convient de recevoir avec prudence.'),
      ],
      [
        text(
          'La tradition catholique juge pourtant le plus probable qu\'il ne fasse qu\'un avec Jacques, « frère du Seigneur » '
        ),
        ref('Ga 1, 19', 'ga', 1, 19),
        text(', qui prend la parole à l\'assemblée de Jérusalem '),
        ref('Ac 15, 13', 'ac', 15, 13),
        text(' et auquel Paul fait visite '),
        ref('Ac 21, 18', 'ac', 21, 18),
        text(
          '. Dans cette hypothèse, il faudrait aussi lui rapporter les récits de la mort de ce Jacques, évêque de Jérusalem, transmis par Flavius Josèphe et par Hégésippe. Faute de preuve complète, cette identification reste une hypothèse.'
        )
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « St. James the Less »',
        url: 'https://www.newadvent.org/cathen/08280a.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: 'Vers l\'an 28', text: 'Choisi par Jésus parmi les Douze, sans épisode biographique propre rapporté.' },
      { dateLabel: 'Vie publique', text: 'Cité dans les quatre listes évangéliques et dans les Actes.' },
      { dateLabel: 'Après l\'Ascension', text: 'Présent parmi les apôtres réunis à Jérusalem avant la Pentecôte.', placeId: 'jerusalem' },
      { dateLabel: 'Tradition', text: 'Ministère et martyre attribués, selon des sources tardives, en Judée ou en Perse.' },
    ],
    regionLabel: 'Galilée, Judée (peu documenté)',
    locationsSummary: 'Les Évangiles ne rapportent aucun épisode qui lui soit propre en dehors des listes des Douze ; la tradition, incertaine, situe un ministère et un martyre en Judée ou en Perse.',
    places: [
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Église naissante', lat: 31.7683, lng: 35.2137 }
    ],
    churchTeaching: {
      text: 'L\'Église le compte parmi les Douze fondements de la nouvelle Jérusalem énumérés dans l\'Apocalypse (Ap 21, 14), sans disposer d\'un enseignement doctrinal spécifique attaché à sa personne.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'jesus', relation: 'Maître' },
      { figureId: 'pierre', relation: 'Co-apôtre' },
      { figureId: 'matthieu', relation: 'Fils d\'un Alphée, comme lui' },
      { figureId: 'thaddee', relation: 'Souvent associé dans les listes des Douze' },
    ]
  },

  thaddee: {
    alternateNames: 'Θαδδαῖος (Thaddaios) · appelé aussi Jude, fils de Jacques (Ἰούδας Ἰακώβου, Lc 6, 16 ; Ac 1, 13) · distinct de Judas Iscariote',
    reperes: [
      { label: 'Époque', value: '1er siècle' },
      { label: 'Désignations', value: '« Thaddée » (Mt, Mc) et « Jude, fils de Jacques » (Lc, Ac)' },
      { label: 'Rôle', value: 'Un des Douze' },
      { label: 'Distinction', value: '« Jude, non pas l\'Iscariote » (Jn 14, 22)' },
      { label: 'Fête liturgique', value: '28 octobre (avec Simon le Zélote)' },
      { label: 'Occurrences', value: '3 versets liés' },
    ],
    biography: [
      [
        text('Les évangélistes le nomment différemment selon les listes des Douze : Matthieu et Marc l\'appellent Thaddée '),
        ref('Mt 10, 3', 'mt', 10, 3),
        text(', tandis que Luc, dans son évangile comme dans les Actes, le désigne comme « Jude, fils de Jacques » '),
        ref('Lc 6, 14-16', 'lc', 6, 14, 16),
        text(', identification conventionnellement retenue par la tradition pour n\'en faire qu\'un seul et même apôtre.'),
      ],
      [
        text('Un unique épisode personnel lui est associé, à condition d\'accepter cette identification traditionnelle : lors de la dernière Cène, un apôtre nommé « Judas, non pas l\'Iscariote », demande à Jésus pourquoi il se manifestera aux disciples et non au monde ; Jésus lui répond en évoquant l\'amour qui fait demeurer le Père et le Fils en celui qui garde sa parole '),
        ref('Jn 14, 22', 'jn', 14, 22),
        text('.'),
      ],
      [
        text('Les Évangiles ne rapportent rien de plus à son sujet. La tradition patristique, ainsi que des textes apocryphes plus tardifs, lui attribuent une mission conjointe avec l\'apôtre Simon le Zélote en Mésopotamie ou en Arménie, où tous deux seraient morts martyrs ; certains lui attribuent aussi l\'épître de Jude, attribution elle-même discutée.'),
      ],
      [
        text(
          'La plupart des commentateurs catholiques l\'identifient à l\'auteur de l\'épître qui se présente comme « frère de Jacques » '
        ),
        ref('Jude 1, 1', 'jude', 1, 1),
        text(
          ', évêque de Jérusalem. Hégésippe, cité par Eusèbe, rapporte que deux de ses petits-enfants vivaient encore sous le règne de Trajan.'
        )
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Epistle of Saint Jude »',
        url: 'https://www.newadvent.org/cathen/08542b.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: 'Vers l\'an 28', text: 'Choisi par Jésus parmi les Douze, nommé Thaddée ou Jude selon les évangélistes.' },
      { dateLabel: 'Dernière Cène', text: 'Interroge Jésus sur la raison de ne pas se manifester au monde entier.', placeId: 'jerusalem' },
      { dateLabel: 'Après l\'Ascension', text: 'Compté parmi les apôtres réunis à Jérusalem avant la Pentecôte.', placeId: 'jerusalem' },
      { dateLabel: 'Tradition', text: 'Mission conjointe avec Simon le Zélote en Mésopotamie ou en Arménie.' },
      { dateLabel: 'Tradition', text: 'Martyre attribué, selon des sources tardives et peu certaines.' },
    ],
    regionLabel: 'Galilée, Judée · tradition : Mésopotamie, Arménie',
    locationsSummary: 'Mentionné seulement dans les listes des Douze et lors d\'un bref échange à la dernière Cène ; la tradition situe une mission conjointe avec Simon le Zélote en Mésopotamie ou en Arménie.',
    places: [
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Cène', lat: 31.7683, lng: 35.2137 }
    ],
    churchTeaching: {
      text: 'La question posée par Jude (non l\'Iscariote) à la dernière Cène permet à Jésus d\'enseigner que Dieu se révèle à qui l\'aime et garde sa parole, plutôt qu\'au monde par une manifestation spectaculaire (Jn 14, 21-24).',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'jesus', relation: 'Maître' },
      { figureId: 'simon-zelote', relation: 'Compagnon de mission, selon la tradition' },
      { figureId: 'jacques-alphee', relation: 'Souvent associé dans les listes des Douze' },
      { figureId: 'pierre', relation: 'Co-apôtre' },
    ]
  },

  'simon-zelote': {
    alternateNames: 'Σίμων ὁ Ζηλωτής (Simōn ho Zēlōtēs), « le Zélote » (Lc 6, 15 ; Ac 1, 13) · aussi appelé ὁ Καναναῖος, « le Cananéen » (Mt 10, 4 ; Mc 3, 18), transcription de l\'araméen qanana, « le zélé »',
    reperes: [
      { label: 'Période', value: '1er siècle, Galilée et Judée' },
      { label: 'Rôle', value: 'Un des Douze apôtres' },
      { label: 'Surnom', value: '« le Zélote » (Lc, Ac) ou « le Cananéen » (Mt, Mc)' },
      { label: 'Sens du surnom', value: 'Zèle religieux pour la Loi, peut-être lié au mouvement nationaliste juif des zélotes' },
      { label: 'Mort', value: 'Martyre selon des traditions tardives et divergentes, lieu incertain' },
      { label: 'Fête liturgique', value: '28 octobre, avec saint Jude Thaddée' },
      { label: 'Occurrences', value: '4 versets liés' },
    ],
    biography: [
      [
        text('Simon apparaît uniquement dans les quatre listes des Douze apôtres que donnent les Évangiles et les Actes, où il porte le surnom de « Zélote » ou de « Cananéen » afin de le distinguer de Simon-Pierre. Matthieu le nomme ainsi parmi les Douze envoyés par Jésus en mission '),
        ref('Mt 10, 4', 'mt', 10, 4),
        text('.'),
      ],
      [
        text('Luc le mentionne de même dans la liste des Douze établie après une nuit de prière de Jésus sur la montagne '),
        ref('Lc 6, 15', 'lc', 6, 15),
        text('. Aucun épisode individuel ne lui est consacré dans le Nouveau Testament : son surnom laisse seulement deviner un zèle particulier pour la Loi juive, sans que l\'on puisse affirmer avec certitude son appartenance au mouvement politique des zélotes, qui ne prend clairement forme qu\'après sa mort.'),
      ],
      [
        text(
          'Ses deux surnoms traduisent le même mot hébreu signifiant « le zélé » ; saint Jérôme a cru à tort qu\'ils renvoyaient à Cana. Les traditions le concernant sont nombreuses et incertaines : les Grecs le font prêcher sur les bords de la mer Noire, en Égypte et jusqu\'en Bretagne, tandis que la Passion latine de Simon et Jude le fait mourir martyr en Perse, à Suanir. L\'Occident le fête le 28 octobre, les Grecs et les Coptes le 10 mai.'
        )
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « St. Simon the Apostle »',
        url: 'https://www.newadvent.org/cathen/13796b.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: 'Vers l\'an 28', text: 'Appelé par Jésus à faire partie des Douze apôtres.' },
      { dateLabel: 'Vie publique', text: 'Cité dans les listes des Douze données par Matthieu, Marc, Luc et les Actes.' },
      { dateLabel: 'Après la Pentecôte', text: 'Présent à Jérusalem parmi les apôtres dans l\'attente de l\'Esprit Saint (Ac 1, 13).', placeId: 'jerusalem' },
      { dateLabel: 'Tradition', text: 'Traditions tardives et divergentes situent sa prédication et son martyre en Perse, en Égypte ou ailleurs, sans attestation fiable.' },
    ],
    regionLabel: 'Galilée, Judée',
    locationsSummary: 'Connu seulement par les listes des Douze apôtres, sans lieu d\'origine ni d\'activité précisé dans le texte biblique.',
    places: [
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Pentecôte', lat: 31.7683, lng: 35.2137 }
    ],
    churchTeaching: {
      text: 'L\'Église honore en Simon le Zélote l\'un des Douze fondateurs du collège apostolique, dont le nom figure dans chacune des quatre listes néotestamentaires malgré l\'absence de récit qui lui soit propre (Catéchisme § 551).',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'jesus', relation: 'Maître' },
      { figureId: 'thaddee', relation: 'Fêté le même jour, souvent associé à lui' },
      { figureId: 'pierre', relation: 'Co-apôtre' },
      { figureId: 'andre', relation: 'Co-apôtre' },
    ]
  },

  nicodeme: {
    alternateNames: 'Νικόδημος (Nikodēmos), « victoire du peuple » (nikē, victoire, et dēmos, peuple) · désigné par Jean comme « chef des Juifs » et « maître d\'Israël »',
    reperes: [
      { label: 'Période', value: '1er siècle, Jérusalem' },
      { label: 'Statut', value: 'Pharisien, membre du Sanhédrin (Jn 3, 1)' },
      { label: 'Rencontre', value: 'Vient trouver Jésus de nuit (Jn 3)' },
      { label: 'Intervention', value: 'Prend la défense de Jésus devant le Sanhédrin (Jn 7, 50-51)' },
      { label: 'Geste', value: 'Apporte myrrhe et aloès pour l\'ensevelissement de Jésus (Jn 19, 39-42)' },
      { label: 'Fête liturgique', value: '3 août, selon le martyrologe romain' },
      { label: 'Occurrences', value: '5 versets liés' },
    ],
    biography: [
      [
        text('Pharisien et membre du Sanhédrin, Nicodème vient trouver Jésus de nuit, reconnaissant en lui « un maître venu de la part de Dieu ». Jésus lui répond qu\'il faut « naître de nouveau, de l\'eau et de l\'Esprit » pour entrer dans le royaume de Dieu, un enseignement que Nicodème peine d\'abord à comprendre '),
        ref('Jn 3, 1-21', 'jn', 3, 1, 21),
        text('.'),
      ],
      [
        text('Il reparaît lors de la fête des Tentes, lorsque des gardes envoyés pour arrêter Jésus reviennent sans l\'avoir fait : Nicodème prend alors la parole devant le Sanhédrin pour rappeler que la Loi exige d\'entendre un homme avant de le juger, s\'attirant le mépris de ses collègues '),
        ref('Jn 7, 50-51', 'jn', 7, 50, 51),
        text('.'),
      ],
      [
        text('Après la mort de Jésus, il se joint à Joseph d\'Arimathée pour ensevelir son corps, apportant un mélange de myrrhe et d\'aloès d\'environ cent livres, geste public qui suppose un attachement affirmé au Christ '),
        ref('Jn 19, 39-42', 'jn', 19, 39, 42),
        text('.'),
      ],
      [
        text('Jésus l\'appelle « le docteur d\'Israël » '),
        ref('Jn 3, 10', 'jn', 3, 10),
        text(
          '. L\'importance de son offrande suggère un homme aisé, sans doute influent au Sanhédrin. La date de sa mort reste inconnue, et le Martyrologe romain commémore la découverte de ses reliques, avec celles de saint Étienne.'
        )
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Nicodemus »',
        url: 'https://www.newadvent.org/cathen/11066b.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: 'Rencontre nocturne', text: 'Vient trouver Jésus de nuit, dialogue sur la nouvelle naissance (Jn 3, 1-21).', placeId: 'jerusalem' },
      { dateLabel: 'Fête des Tentes', text: 'Prend la défense de Jésus devant le Sanhédrin (Jn 7, 50-51).', placeId: 'jerusalem' },
      { dateLabel: 'Après la crucifixion', text: 'Apporte myrrhe et aloès, aide Joseph d\'Arimathée à ensevelir Jésus (Jn 19, 39-42).', placeId: 'jerusalem' },
      { dateLabel: 'Tradition', text: 'Vénéré comme saint ; des récits apocryphes tardifs, non bibliques, lui prêtent un baptême et des persécutions.' },
    ],
    regionLabel: 'Jérusalem',
    locationsSummary: 'Membre du Sanhédrin à Jérusalem, où il rencontre Jésus de nuit puis participe à son ensevelissement.',
    places: [
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Sanhédrin', lat: 31.7683, lng: 35.2137 }
    ],
    churchTeaching: {
      text: 'Le dialogue de Jésus avec Nicodème sur la nécessité de « naître de nouveau, de l\'eau et de l\'Esprit » (Jn 3, 5) est une référence majeure de la théologie du baptême dans la tradition catholique (Catéchisme § 1215).',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'jesus', relation: 'Interlocuteur nocturne' },
      { figureId: 'jean-apotre', relation: 'Évangéliste qui rapporte son témoignage' },
      { figureId: 'lazare', relation: 'Autre figure proche de Jésus dans l\'évangile de Jean' },
      { figureId: 'marie-madeleine', relation: 'Comme lui, témoin des événements entourant la mort et le tombeau de Jésus' },
    ]
  },

  lazare: {
    alternateNames: 'Λάζαρος (Lazaros), forme grecque de l\'hébreu אֶלְעָזָר Elʿazar, « Dieu a secouru »',
    reperes: [
      { label: 'Période', value: '1er siècle, Béthanie' },
      { label: 'Origine', value: 'Béthanie, village proche de Jérusalem' },
      { label: 'Sœurs', value: 'Marthe et Marie de Béthanie' },
      { label: 'Épisode majeur', value: 'Résurrection par Jésus après quatre jours au tombeau (Jn 11)' },
      { label: 'Conséquence', value: 'Le récit précipite la décision du Sanhédrin de faire mourir Jésus (Jn 11, 45-53)' },
      { label: 'Fête liturgique', value: '29 juillet, avec Marthe et Marie de Béthanie' },
      { label: 'Occurrences', value: '11 versets liés' },
    ],
    biography: [
      [
        text('Lazare habite Béthanie, petit village situé sur le versant du mont des Oliviers, avec ses sœurs Marthe et Marie ; l\'évangile précise que Jésus les aimait. Lorsque Lazare tombe gravement malade, ses sœurs envoient prévenir Jésus, qui tarde pourtant à se rendre auprès d\'eux '),
        ref('Jn 11, 1-6', 'jn', 11, 1, 6),
        text('.'),
      ],
      [
        text('Arrivé à Béthanie, Jésus trouve Lazare mort depuis quatre jours déjà. Devant le tombeau, il ordonne d\'ôter la pierre puis crie d\'une voix forte : « Lazare, sors ! », et Lazare ressort, encore enveloppé de bandelettes '),
        ref('Jn 11, 38-44', 'jn', 11, 38, 44),
        text('.'),
      ],
      [
        text('Ce signe éclatant pousse de nombreux témoins à croire en Jésus, mais amène aussi le grand prêtre Caïphe et le Sanhédrin à décider sa mort '),
        ref('Jn 11, 45-53', 'jn', 11, 45, 53),
        text('. Six jours avant la Pâque, Lazare est présent à un repas donné en l\'honneur de Jésus à Béthanie '),
        ref('Jn 12, 1-2', 'jn', 12, 1, 2),
        text('.'),
      ],
      [
        text(
          'Une tradition, qui n\'apparaît pas avant le milieu du XIe siècle, le fait aborder en Provence avec ses sœurs dans une barque sans voile ni rames, puis devenir le premier évêque de Marseille, avant que son corps soit transféré à Autun. Elle n\'a pas de fondement solide : elle provient sans doute d\'une confusion avec un évêque Lazare, dont une épitaphe du Ve siècle a été retrouvée dans la crypte de Saint-Victor. La tradition grecque rapporte, de son côté, que son corps fut transporté à Constantinople.'
        )
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Lazarus »',
        url: 'https://www.newadvent.org/cathen/09096a.htm',
        note: 'Compléments historiques et traditions, reformulés'
      },
      {
        title: 'Catholic Encyclopedia (New Advent), « St. Lazarus of Bethany »',
        url: 'https://www.newadvent.org/cathen/09097a.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: 'Vie à Béthanie', text: 'Ami de Jésus, habite avec ses sœurs Marthe et Marie près de Jérusalem.', placeId: 'bethanie' },
      { dateLabel: 'Maladie et mort', text: 'Tombe malade et meurt pendant que Jésus tarde à venir (Jn 11, 1-16).', placeId: 'bethanie' },
      { dateLabel: 'Résurrection', text: 'Jésus le rappelle à la vie après quatre jours au tombeau (Jn 11, 38-44).', placeId: 'bethanie' },
      { dateLabel: 'Conséquence', text: 'Ce miracle pousse le Sanhédrin à décider la mort de Jésus (Jn 11, 45-53).' },
      { dateLabel: 'Six jours avant la Pâque', text: 'Présent à un repas donné en l\'honneur de Jésus à Béthanie (Jn 12, 1-2).', placeId: 'bethanie' },
    ],
    regionLabel: 'Béthanie, près de Jérusalem',
    locationsSummary: 'Vit à Béthanie, village situé sur le versant oriental du mont des Oliviers, à environ trois kilomètres de Jérusalem.',
    places: [
      { id: 'bethanie', name: 'Béthanie', region: 'Judée', role: 'Résurrection', lat: 31.7709, lng: 35.261 }
    ],
    churchTeaching: {
      text: 'L\'épisode de la résurrection de Lazare, dernier et plus grand des « signes » rapportés par l\'évangile de Jean, annonce la propre résurrection du Christ et fonde la parole « Je suis la résurrection et la vie » (Jn 11, 25), reprise par la liturgie des funérailles chrétiennes (Catéchisme § 994).',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'marthe', relation: 'Sœur' },
      { figureId: 'marie-bethanie', relation: 'Sœur' },
      { figureId: 'jesus', relation: 'Ami, l\'a ressuscité' },
      { figureId: 'marie-madeleine', relation: 'Parfois confondue par la tradition médiévale avec Marie de Béthanie, sœur de Lazare' },
    ]
  },

  marthe: {
    alternateNames: 'Μάρθα (Martha), de l\'araméen מַרְתָּא marta, « maîtresse, dame »',
    reperes: [
      { label: 'Période', value: '1er siècle, Béthanie' },
      { label: 'Origine', value: 'Béthanie, sœur de Marie de Béthanie et de Lazare' },
      { label: 'Rôle', value: 'Accueille Jésus chez elle (Lc 10, 38-42)' },
      { label: 'Confession de foi', value: 'Proclame Jésus « le Christ, le Fils de Dieu » (Jn 11, 27)' },
      { label: 'Service', value: 'Sert lors du repas à Béthanie (Jn 12, 2)' },
      { label: 'Fête liturgique', value: '29 juillet' },
      { label: 'Occurrences', value: '13 versets liés' },
    ],
    biography: [
      [
        text('Marthe accueille Jésus dans sa maison à Béthanie. Tandis qu\'elle s\'affaire aux multiples tâches du service, sa sœur Marie reste assise aux pieds de Jésus à écouter son enseignement ; Marthe s\'en plaint, mais Jésus lui répond qu\'« une seule chose est nécessaire » et que Marie « a choisi la meilleure part » '),
        ref('Lc 10, 38-42', 'lc', 10, 38, 42),
        text('.'),
      ],
      [
        text('À la mort de son frère Lazare, Marthe va à la rencontre de Jésus qui approche de Béthanie et proclame sa foi : « je crois que tu es le Christ, le Fils de Dieu, celui qui vient dans le monde » '),
        ref('Jn 11, 20-27', 'jn', 11, 20, 27),
        text(', avant d\'assister à la résurrection de son frère.'),
      ],
      [
        text('Six jours avant la Pâque, elle sert de nouveau lors d\'un repas donné à Béthanie en l\'honneur de Jésus '),
        ref('Jn 12, 1-2', 'jn', 12, 1, 2),
        text('.'),
      ],
      [
        text('L\'Évangile précise que Jésus « aimait Marthe, et sa sœur Marie, et Lazare » '),
        ref('Jn 11, 5', 'jn', 11, 5),
        text(
          ', et c\'est à elle qu\'il adresse la parole : « Je suis la résurrection et la vie » '
        ),
        ref('Jn 11, 25', 'jn', 11, 25),
        text('. Après cet échange, elle va discrètement appeler sa sœur '),
        ref('Jn 11, 28', 'jn', 11, 28),
        text(
          '. Si Luc et Jean la montrent sous deux jours différents, son portrait reste étonnamment semblable chez les deux évangélistes.'
        )
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « St. Martha »',
        url: 'https://www.newadvent.org/cathen/09721b.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: 'Accueil à Béthanie', text: 'Reçoit Jésus dans sa maison, affairée au service (Lc 10, 38-42).', placeId: 'bethanie' },
      { dateLabel: 'Maladie de Lazare', text: 'Envoie prévenir Jésus avec Marie lors de la maladie de leur frère (Jn 11, 3).', placeId: 'bethanie' },
      { dateLabel: 'Rencontre avec Jésus', text: 'Va à sa rencontre et confesse sa foi en lui comme Christ, Fils de Dieu (Jn 11, 20-27).', placeId: 'bethanie' },
      { dateLabel: 'Résurrection de Lazare', text: 'Témoin du miracle accompli par Jésus sur son frère (Jn 11, 38-44).', placeId: 'bethanie' },
      { dateLabel: 'Repas à Béthanie', text: 'Sert lors du dîner donné en l\'honneur de Jésus, six jours avant la Pâque (Jn 12, 1-2).', placeId: 'bethanie' },
    ],
    regionLabel: 'Béthanie, près de Jérusalem',
    locationsSummary: 'Vit à Béthanie avec son frère Lazare et sa sœur Marie, où elle reçoit Jésus à plusieurs reprises.',
    places: [
      { id: 'bethanie', name: 'Béthanie', region: 'Judée', role: 'Accueil', lat: 31.7709, lng: 35.261 }
    ],
    churchTeaching: {
      text: 'La scène de Béthanie, où Marthe s\'affaire au service tandis que Marie écoute la parole de Jésus, a nourri la réflexion chrétienne sur l\'articulation entre vie active et vie contemplative, sans que l\'une soit dépréciée au profit de l\'autre (Catéchisme § 2571, à propos de la prière de Marthe et Marie).',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'lazare', relation: 'Frère' },
      { figureId: 'marie-bethanie', relation: 'Sœur' },
      { figureId: 'jesus', relation: 'Accueilli chez elle' },
      { figureId: 'marie-madeleine', relation: 'Distincte de Marthe de Béthanie, l\'Église ayant clarifié cette distinction depuis 1969' },
    ]
  },

  'marie-bethanie': {
    alternateNames: 'Μαρία (Maria) de Béthanie · distinguée par l\'Église catholique, depuis la réforme liturgique de 1969, de Marie-Madeleine et de Marie mère de Jésus',
    reperes: [
      { label: 'Période', value: '1er siècle, Béthanie' },
      { label: 'Origine', value: 'Béthanie, sœur de Marthe et de Lazare' },
      { label: 'Attitude', value: 'Assise aux pieds de Jésus, écoute sa parole (Lc 10, 39)' },
      { label: 'Geste', value: 'Oint les pieds de Jésus d\'un parfum de nard, six jours avant la Pâque (Jn 12, 3)' },
      { label: 'Distinction', value: 'Identifiée par l\'Église catholique comme distincte de Marie-Madeleine depuis 1969' },
      { label: 'Fête liturgique', value: '29 juillet' },
      { label: 'Occurrences', value: '8 versets liés' },
    ],
    biography: [
      [
        text('Lorsque Jésus vient chez Marthe et Marie à Béthanie, Marie s\'assied à ses pieds pour écouter son enseignement pendant que sa sœur s\'affaire au service ; Jésus loue son attitude en disant qu\'elle « a choisi la meilleure part » '),
        ref('Lc 10, 38-42', 'lc', 10, 38, 42),
        text('.'),
      ],
      [
        text('Lors de la mort de son frère Lazare, elle envoie prévenir Jésus avec Marthe, puis se prosterne en pleurant à ses pieds à son arrivée, ce qui émeut profondément Jésus '),
        ref('Jn 11, 28-32', 'jn', 11, 28, 32),
        text('.'),
      ],
      [
        text('Six jours avant la Pâque, lors d\'un repas donné à Béthanie, elle oint les pieds de Jésus d\'un parfum de nard pur de grand prix et les essuie de ses cheveux, geste que Jésus interprète comme une préparation à son ensevelissement '),
        ref('Jn 12, 1-8', 'jn', 12, 1, 8),
        text('.'),
      ],
    ],
    timeline: [
      { dateLabel: 'Accueil à Béthanie', text: 'Assise aux pieds de Jésus, elle écoute son enseignement (Lc 10, 39).', placeId: 'bethanie' },
      { dateLabel: 'Maladie de Lazare', text: 'Envoie prévenir Jésus avec Marthe (Jn 11, 3).', placeId: 'bethanie' },
      { dateLabel: 'Mort de Lazare', text: 'Se prosterne en larmes devant Jésus (Jn 11, 28-32).', placeId: 'bethanie' },
      { dateLabel: 'Résurrection de Lazare', text: 'Témoin du miracle accompli par Jésus sur son frère.', placeId: 'bethanie' },
      { dateLabel: 'Six jours avant la Pâque', text: 'Oint les pieds de Jésus d\'un parfum de nard à Béthanie (Jn 12, 1-8).', placeId: 'bethanie' },
    ],
    regionLabel: 'Béthanie, près de Jérusalem',
    locationsSummary: 'Vit à Béthanie avec sa sœur Marthe et son frère Lazare, où elle reçoit Jésus et l\'oint de parfum avant sa Passion.',
    places: [
      { id: 'bethanie', name: 'Béthanie', region: 'Judée', role: 'Onction', lat: 31.7709, lng: 35.261 }
    ],
    churchTeaching: {
      text: 'Depuis la réforme du calendrier liturgique de 1969, l\'Église catholique distingue clairement Marie de Béthanie, sœur de Marthe et de Lazare, de Marie-Madeleine et de la pécheresse anonyme de Luc 7, trois figures longtemps confondues en Occident depuis saint Grégoire le Grand.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'marthe', relation: 'Sœur' },
      { figureId: 'lazare', relation: 'Frère' },
      { figureId: 'jesus', relation: 'A oint ses pieds de parfum' },
      { figureId: 'marie-madeleine', relation: 'Distincte d\'elle, confusion historique clarifiée par l\'Église en 1969' },
    ]
  },

  zachee: {
    alternateNames: 'Ζακχαῖος (Zakchaios), de l\'hébreu זַכַּי Zakkaï, « pur, innocent »',
    reperes: [
      { label: 'Période', value: '1er siècle, Jéricho' },
      { label: 'Fonction', value: 'Chef des collecteurs d\'impôts (publicain), homme riche' },
      { label: 'Rencontre', value: 'Monte sur un sycomore pour apercevoir Jésus (Lc 19, 4)' },
      { label: 'Conversion', value: 'Promet de restituer le bien mal acquis au quadruple (Lc 19, 8)' },
      { label: 'Parole de Jésus', value: '« Le salut est arrivé pour cette maison » (Lc 19, 9)' },
      { label: 'Occurrences', value: '4 versets liés' },
    ],
    biography: [
      [
        text('À Jéricho, Zachée, chef des collecteurs d\'impôts et homme riche, cherche à voir Jésus qui traverse la ville, mais sa petite taille et la foule l\'en empêchent ; il court en avant et grimpe sur un sycomore '),
        ref('Lc 19, 1-4', 'lc', 19, 1, 4),
        text('.'),
      ],
      [
        text('Jésus l\'interpelle par son nom et s\'invite chez lui, provoquant les murmures de la foule scandalisée qu\'il loge chez un homme considéré comme pécheur public '),
        ref('Lc 19, 5-7', 'lc', 19, 5, 7),
        text('.'),
      ],
      [
        text('Bouleversé, Zachée annonce publiquement qu\'il donne la moitié de ses biens aux pauvres et qu\'il restitue au quadruple tout ce qu\'il a pu extorquer ; Jésus déclare alors que « le salut est arrivé pour cette maison » '),
        ref('Lc 19, 8-10', 'lc', 19, 8, 10),
        text('.'),
      ],
    ],
    timeline: [
      { dateLabel: 'À Jéricho', text: 'Chef des collecteurs d\'impôts, homme riche mais de petite taille.', placeId: 'jericho' },
      { dateLabel: 'Rencontre', text: 'Monte sur un sycomore pour apercevoir Jésus passant dans la foule (Lc 19, 1-4).', placeId: 'jericho' },
      { dateLabel: 'Repas', text: 'Jésus s\'invite chez lui malgré les murmures de la foule (Lc 19, 5-7).', placeId: 'jericho' },
      { dateLabel: 'Conversion', text: 'Promet de restituer au quadruple le bien mal acquis et de donner aux pauvres (Lc 19, 8).', placeId: 'jericho' },
      { dateLabel: 'Parole de Jésus', text: 'Reçoit l\'annonce que « le salut est arrivé pour cette maison » (Lc 19, 9-10).', placeId: 'jericho' },
    ],
    regionLabel: 'Jéricho',
    locationsSummary: 'Chef des publicains à Jéricho, ville où Jésus le rencontre alors qu\'il monte vers Jérusalem.',
    places: [
      { id: 'jericho', name: 'Jéricho', region: 'Vallée du Jourdain', role: 'Conversion', lat: 31.871, lng: 35.444 }
    ],
    churchTeaching: {
      text: 'Le récit de Zachée illustre la miséricorde de Jésus envers les pécheurs publics et la conversion comme restitution concrète, Jésus rappelant que « le Fils de l\'homme est venu chercher et sauver ce qui était perdu » (Lc 19, 10 ; Catéchisme § 1443).',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'jesus', relation: 'L\'a appelé et logé chez lui' },
      { figureId: 'matthieu', relation: 'Autre publicain devenu disciple de Jésus' },
      { figureId: 'luc', relation: 'Évangéliste, seul à rapporter ce récit' },
    ]
  },

  jeanne: {
    alternateNames: 'Ἰωάννα (Iōanna), forme grecque de l\'hébreu יוֹחָנָה Yôḥanah, apparentée à Yohanan, « YHWH fait grâce »',
    reperes: [
      { label: 'Période', value: '1er siècle, Galilée' },
      { label: 'Statut', value: 'Épouse de Chouza, intendant d\'Hérode Antipas' },
      { label: 'Rôle', value: 'Disciple de Jésus, l\'assiste de ses biens (Lc 8, 3)' },
      { label: 'Témoin', value: 'Présente parmi les femmes au tombeau vide (Lc 24, 10)' },
      { label: 'Fête liturgique', value: 'Vénérée avec les saintes femmes, sans fête propre au calendrier romain général' },
      { label: 'Occurrences', value: '2 versets liés' },
    ],
    biography: [
      [
        text('Jeanne, épouse de Chouza, intendant d\'Hérode Antipas, fait partie des femmes que Jésus a guéries de maladies ou d\'esprits mauvais et qui l\'accompagnent, avec les Douze, subvenant à leurs besoins de leurs propres biens '),
        ref('Lc 8, 1-3', 'lc', 8, 1, 3),
        text('.'),
      ],
      [
        text('Elle est ensuite nommée parmi les femmes qui se rendent au tombeau le matin de Pâques avec des aromates, trouvent le tombeau vide et rapportent aux apôtres les paroles des anges annonçant la résurrection '),
        ref('Lc 24, 1-10', 'lc', 24, 1, 10),
        text('.'),
      ],
    ],
    timeline: [
      { dateLabel: 'Vie publique de Jésus', text: 'Disciple guérie par Jésus, l\'accompagne avec d\'autres femmes (Lc 8, 1-3).' },
      { dateLabel: 'Statut social', text: 'Épouse de Chouza, intendant d\'Hérode Antipas.', placeId: 'tiberiade' },
      { dateLabel: 'Matin de Pâques', text: 'Présente parmi les femmes qui découvrent le tombeau vide (Lc 24, 1-10).', placeId: 'jerusalem' },
      { dateLabel: 'Après la résurrection', text: 'Rapporte aux apôtres les paroles des anges annonçant la résurrection.', placeId: 'jerusalem' },
    ],
    regionLabel: 'Galilée, Jérusalem',
    locationsSummary: 'Associée à la cour d\'Hérode Antipas en Galilée, elle suit Jésus jusqu\'à Jérusalem où elle est témoin du tombeau vide.',
    places: [
      { id: 'tiberiade', name: 'Tibériade', region: 'Galilée', role: 'Cour d\'Hérode', lat: 32.7959, lng: 35.53 },
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Tombeau vide', lat: 31.7683, lng: 35.2137 }
    ],
    churchTeaching: {
      text: 'Jeanne compte parmi les femmes que la tradition regarde comme premiers témoins de la résurrection, leur présence au tombeau étant relevée par Luc malgré la faible valeur accordée au témoignage féminin dans la société juive du 1er siècle.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'jesus', relation: 'Disciple de' },
      { figureId: 'marie-madeleine', relation: 'Compagne parmi les saintes femmes' },
      { figureId: 'salome', relation: 'Compagne parmi les saintes femmes' },
      { figureId: 'susanna', relation: 'Compagne parmi les saintes femmes' },
    ]
  },

  salome: {
    alternateNames: 'Σαλώμη (Salōmē), forme grecque de l\'hébreu שְׁלוֹמִית Shelomit, apparentée à shalom, « paix »',
    reperes: [
      { label: 'Période', value: '1er siècle, Galilée' },
      { label: 'Rôle', value: 'Une des femmes qui suivent et servent Jésus en Galilée (Mc 15, 41)' },
      { label: 'Présence', value: 'Témoin de la crucifixion, à distance (Mc 15, 40)' },
      { label: 'Présence', value: 'Se rend au tombeau avec des aromates le matin de Pâques (Mc 16, 1)' },
      { label: 'Identification', value: 'Rapprochée par certains exégètes de la mère des fils de Zébédée (Mt 27, 56), sans certitude' },
      { label: 'Occurrences', value: '3 versets liés' },
    ],
    biography: [
      [
        text('L\'évangile de Marc nomme Salomé parmi les femmes qui, dès le temps où Jésus était en Galilée, le suivaient et le servaient, et qui observent sa crucifixion à distance aux côtés de Marie-Madeleine et de Marie mère de Jacques '),
        ref('Mc 15, 40-41', 'mc', 15, 40, 41),
        text('.'),
      ],
      [
        text('Le sabbat achevé, elle achète des aromates avec Marie-Madeleine et Marie mère de Jacques pour aller embaumer le corps de Jésus, et se rend au tombeau au lever du soleil, où un jeune homme vêtu de blanc leur annonce que Jésus est ressuscité '),
        ref('Mc 16, 1-8', 'mc', 16, 1, 8),
        text('.'),
      ],
    ],
    timeline: [
      { dateLabel: 'Vie publique de Jésus', text: 'Suit Jésus en Galilée avec d\'autres femmes, subvenant à ses besoins (Mc 15, 41).' },
      { dateLabel: 'Crucifixion', text: 'Témoin à distance de la mort de Jésus (Mc 15, 40).', placeId: 'jerusalem' },
      { dateLabel: 'Après le sabbat', text: 'Achète des aromates pour embaumer le corps de Jésus (Mc 16, 1).', placeId: 'jerusalem' },
      { dateLabel: 'Matin de Pâques', text: 'Se rend au tombeau vide, reçoit l\'annonce de la résurrection (Mc 16, 2-8).', placeId: 'jerusalem' },
    ],
    regionLabel: 'Galilée, Jérusalem',
    locationsSummary: 'Suit Jésus depuis la Galilée jusqu\'à Jérusalem, où elle est témoin de la crucifixion et se rend au tombeau vide.',
    places: [
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Tombeau vide', lat: 31.7683, lng: 35.2137 }
    ],
    churchTeaching: {
      text: 'Salomé fait partie du groupe des saintes femmes que la tradition liturgique orientale nomme « myrophores », porteuses d\'aromates, honorées comme premiers témoins du tombeau vide.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'jesus', relation: 'Disciple de' },
      { figureId: 'marie-madeleine', relation: 'Compagne au tombeau' },
      { figureId: 'jeanne', relation: 'Compagne parmi les saintes femmes' },
      { figureId: 'jacques-zebedee', relation: 'Possiblement sa mère, selon un rapprochement traditionnel avec Mt 27, 56' },
    ]
  },

  susanna: {
    alternateNames: 'Σουσάννα (Sousanna), de l\'hébreu שׁוֹשַׁנָּה Shoshannah, « lis » ou « fleur »',
    reperes: [
      { label: 'Période', value: '1er siècle, Galilée' },
      { label: 'Source biblique', value: 'Unique mention du Nouveau Testament, en Lc 8, 3' },
      { label: 'Rôle', value: 'Disciple assistant Jésus et les Douze de ses biens' },
      { label: 'Compagnes citées', value: 'Marie-Madeleine et Jeanne, épouse de Chouza' },
      { label: 'Informations complémentaires', value: 'Aucune, en dehors de ce verset' },
      { label: 'Occurrences', value: '1 verset lié' },
    ],
    biography: [
      [
        text('Suzanne n\'est mentionnée qu\'une seule fois dans tout le Nouveau Testament, dans la liste que donne Luc des femmes qui accompagnaient Jésus et les Douze à travers villes et villages et qui les assistaient de leurs propres ressources, aux côtés de Marie-Madeleine et de Jeanne, épouse de Chouza '),
        ref('Lc 8, 1-3', 'lc', 8, 1, 3),
        text('. Le texte biblique ne donne aucune autre précision sur son identité, sa situation familiale ou la suite de sa vie, et aucune tradition ancienne fiable ne comble ce silence.'),
      ],
    ],
    timeline: [
      { dateLabel: 'Vie publique de Jésus', text: 'Citée par Luc parmi les femmes qui suivent Jésus à travers la Galilée.' },
      { dateLabel: 'Lc 8, 1-3', text: 'Décrite comme assistant Jésus et les Douze de ses propres biens.' },
      { dateLabel: 'Reste du Nouveau Testament', text: 'Aucune autre mention ; son identité et sa vie restent inconnues du texte biblique.' },
      { dateLabel: 'Tradition', text: 'Aucune tradition ancienne fiable ne complète le silence des Évangiles à son sujet.' },
    ],
    regionLabel: 'Galilée',
    locationsSummary: 'Connue seulement par un verset de Luc situant son activité de disciple en Galilée, aux côtés de Jésus et des Douze.',
    churchTeaching: {
      text: 'Suzanne appartient au groupe discret mais significatif des femmes nommées par Luc comme disciples de Jésus, témoignant de la place que les Évangiles leur reconnaissent dès les débuts du ministère galiléen, même lorsque le texte n\'en dit pas davantage.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'jesus', relation: 'Disciple de' },
      { figureId: 'marie-madeleine', relation: 'Citée à ses côtés en Lc 8, 3' },
      { figureId: 'jeanne', relation: 'Citée à ses côtés en Lc 8, 3' },
    ]
  },

  photini: {
    alternateNames: 'Anonyme dans le texte biblique, désignée comme « une femme de Samarie » (Jn 4, 7) · appelée Φωτεινή (Phōteinē), « la lumineuse », dans la tradition orthodoxe et byzantine tardive, nom absent du Nouveau Testament',
    reperes: [
      { label: 'Période', value: '1er siècle, Samarie' },
      { label: 'Origine', value: 'Sychar, ville de Samarie, près du puits de Jacob' },
      { label: 'Statut biblique', value: 'Anonyme dans le texte du Nouveau Testament' },
      { label: 'Rencontre', value: 'Dialogue avec Jésus au puits de Jacob, en plein midi (Jn 4, 5-26)' },
      { label: 'Nom traditionnel', value: '« Photine », donné seulement par la tradition orthodoxe tardive, absent du texte biblique' },
      { label: 'Occurrences', value: '1 verset lié' },
    ],
    biography: [
      [
        text('Jésus, traversant la Samarie, s\'arrête épuisé au puits de Jacob près de Sychar et demande à boire à une femme samaritaine venue puiser de l\'eau, engageant avec elle un dialogue sur « l\'eau vive » '),
        ref('Jn 4, 5-15', 'jn', 4, 5, 15),
        text('. Le texte biblique ne lui donne aucun nom : il la désigne uniquement comme « une femme de Samarie ».'),
      ],
      [
        text('Jésus révèle connaître sa situation - elle a eu cinq maris et vit avec un homme qui n\'est pas le sien - et se présente à elle comme le Messie '),
        ref('Jn 4, 16-26', 'jn', 4, 16, 26),
        text('. Bouleversée, elle laisse là sa cruche, retourne à la ville et amène plusieurs Samaritains à Jésus '),
        ref('Jn 4, 28-30', 'jn', 4, 28, 30),
        text('.'),
      ],
      [
        text('Selon la tradition, transmise notamment par des sources orthodoxes et byzantines tardives et non par le texte biblique lui-même, cette femme aurait reçu au baptême le nom de « Photine », se serait faite évangélisatrice et aurait subi le martyre sous Néron ; ces éléments ne figurent dans aucun texte du Nouveau Testament et relèvent uniquement de la piété populaire postérieure.'),
      ],
    ],
    timeline: [
      { dateLabel: 'Vers midi', text: 'Rencontre Jésus fatigué par le voyage, assis au puits de Jacob près de Sychar (Jn 4, 5-7).', placeId: 'sychar' },
      { dateLabel: 'Dialogue', text: 'Échange avec Jésus sur l\'eau vive et le culte « en esprit et en vérité » (Jn 4, 10-24).', placeId: 'sychar' },
      { dateLabel: 'Révélation', text: 'Jésus se déclare le Messie devant elle (Jn 4, 25-26).', placeId: 'sychar' },
      { dateLabel: 'Témoignage', text: 'Retourne à la ville et amène des Samaritains à Jésus (Jn 4, 28-30.39).', placeId: 'sychar' },
      { dateLabel: 'Selon la tradition tardive', text: 'Nommée « Photine » et vénérée comme sainte dans les traditions orthodoxe et byzantine, sans fondement dans le texte biblique lui-même.' },
    ],
    regionLabel: 'Samarie (Sychar, puits de Jacob)',
    locationsSummary: 'Rencontre Jésus au puits de Jacob, près de Sychar en Samarie, sur la route entre la Judée et la Galilée.',
    places: [
      { id: 'sychar', name: 'Puits de Jacob', region: 'Samarie', role: 'Rencontre', lat: 32.2097, lng: 35.2853 }
    ],
    churchTeaching: {
      text: 'Le dialogue de Jésus avec la Samaritaine au puits de Jacob, dans lequel il se révèle comme la source de « l\'eau vive » et annonce un culte « en esprit et en vérité », est un texte majeur de la catéchèse baptismale, notamment lu lors des scrutins du catéchuménat (Catéchisme § 2560).',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'jesus', relation: 'Interlocuteur au puits de Jacob' },
      { figureId: 'jean-apotre', relation: 'Évangéliste qui rapporte cet épisode' },
      { figureId: 'nicodeme', relation: 'Parallèle littéraire dans l\'évangile de Jean, rencontre nocturne face à rencontre en plein jour' },
    ]
  },

  matthias: {
    alternateNames: 'Μαθθίας (Maththias), forme grecque de l\'hébreu Matityahou, « don de YHWH »',
    reperes: [
      { label: 'Époque', value: 'Église primitive, immédiatement après l\'Ascension' },
      { label: 'Origine', value: 'Disciple de Jésus depuis le baptême de Jean jusqu\'à l\'Ascension' },
      { label: 'Rôle', value: 'Choisi pour compléter le collège des Douze à la place de Judas Iscariote' },
      { label: 'Élection', value: 'Désigné par tirage au sort après prière, entre lui et Joseph Barsabbas' },
      { label: 'Fête liturgique', value: '14 mai' },
      { label: 'Occurrences', value: '2 versets liés' },
    ],
    biography: [
      [
        text('Après l\'Ascension, réunis à Jérusalem, Pierre propose de remplacer Judas parmi les Douze en choisissant un témoin ayant accompagné Jésus depuis le baptême de Jean jusqu\'à son départ '),
        ref('Ac 1, 21-22', 'ac', 1, 21, 22),
        text('. Deux candidats sont présentés à la communauté : Joseph, appelé Barsabbas, et Matthias.'),
      ],
      [
        text('La communauté prie puis tire au sort, et le sort tombe sur Matthias, qui est dès lors associé aux onze apôtres '),
        ref('Ac 1, 26', 'ac', 1, 26),
        text('.'),
      ],
      [
        text('Le Nouveau Testament ne mentionne plus Matthias ensuite. Selon des traditions chrétiennes anciennes, tardives et divergentes, non bibliques, il aurait prêché en Cappadoce, près de la mer Caspienne, ou encore en Éthiopie.'),
      ],
      [
        text(
          'Son nom signifie « don du Seigneur », et une tradition le compte parmi les soixante-dix disciples. D\'autres traditions sur sa fin le disent crucifié ; d\'autres encore, lapidé à Jérusalem puis décapité. Sainte Hélène aurait fait porter ses reliques à Rome, mais l\'attribution reste douteuse, son histoire ayant pu se mêler à celle d\'un évêque de Jérusalem du même nom. Clément d\'Alexandrie cite des enseignements mis sous son nom.'
        )
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « St. Matthias »',
        url: 'https://www.newadvent.org/cathen/10066a.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: 'Après l\'Ascension', text: 'Pierre propose de compléter le collège des Douze en choisissant un témoin de tout le ministère de Jésus.', placeId: 'jerusalem' },
      { dateLabel: 'Avant la Pentecôte', text: 'Deux candidats sont présentés : Joseph Barsabbas et Matthias.', placeId: 'jerusalem' },
      { dateLabel: 'Avant la Pentecôte', text: 'Après la prière, le sort désigne Matthias, qui est associé aux onze apôtres.', placeId: 'jerusalem' },
      { dateLabel: 'Tradition', text: 'Des traditions anciennes et incertaines situent sa prédication ultérieure en Cappadoce ou en Éthiopie.' },
    ],
    regionLabel: 'Jérusalem',
    locationsSummary: 'Élu à Jérusalem pour compléter le collège apostolique ; la tradition, incertaine, situe sa prédication ultérieure en Cappadoce ou en Éthiopie.',
    places: [
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Élection', lat: 31.7683, lng: 35.2137 }
    ],
    churchTeaching: {
      text: 'L\'Église voit dans l\'élection de Matthias par tirage au sort, précédée de prière, le souci de la communauté primitive de conserver au collège apostolique le nombre symbolique de Douze, en écho aux douze tribus d\'Israël.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'pierre', relation: 'A proposé son élection parmi les Douze' },
      { figureId: 'jean-baptiste', relation: 'Disciple de Jésus depuis son baptême, selon Ac 1, 21-22' },
      { figureId: 'etienne', relation: 'Contemporain dans l\'Église naissante de Jérusalem' },
    ]
  },

  barnabas: {
    alternateNames: 'Βαρναβᾶς (Barnabas), « fils d\'exhortation » (Ac 4, 36) — né Joseph, lévite de Chypre',
    reperes: [
      { label: 'Époque', value: 'Église primitive' },
      { label: 'Origine', value: 'Lévite né à Chypre' },
      { label: 'Rôle', value: 'Missionnaire, compagnon de Paul, appelé « apôtre » avec lui (Ac 14, 14)' },
      { label: 'Ministère', value: 'Fondateur, avec Paul, de la mission d\'Antioche puis du premier voyage missionnaire' },
      { label: 'Fête liturgique', value: '11 juin' },
      { label: 'Occurrences', value: '23 versets liés' },
    ],
    biography: [
      [
        text('Lévite originaire de Chypre, nommé Joseph, il est surnommé Barnabas, « fils d\'exhortation », par les apôtres, après avoir vendu un champ pour en remettre le prix à la communauté de Jérusalem '),
        ref('Ac 4, 36-37', 'ac', 4, 36, 37),
        text('. C\'est lui qui introduit Saul, encore redouté après sa conversion, auprès des apôtres de Jérusalem '),
        ref('Ac 9, 27', 'ac', 9, 27),
        text('.'),
      ],
      [
        text('Envoyé par l\'Église de Jérusalem pour affermir les nouveaux croyants d\'Antioche, il va chercher Saul à Tarse et l\'associe à son ministère ; c\'est à Antioche que les disciples sont pour la première fois appelés chrétiens '),
        ref('Ac 11, 22-26', 'ac', 11, 22, 26),
        text('. Les deux hommes sont ensuite envoyés en mission par l\'Église d\'Antioche, sous la conduite de l\'Esprit '),
        ref('Ac 13, 1-3', 'ac', 13, 1, 3),
        text(', parcourant Chypre puis l\'Asie Mineure.'),
      ],
      [
        text('Après le concile de Jérusalem, un désaccord survient entre Paul et Barnabas au sujet de Jean-Marc, son cousin selon Col 4, 10, que Barnabas veut emmener malgré son abandon lors du premier voyage ; les deux hommes se séparent, Barnabas repartant évangéliser Chypre avec Marc '),
        ref('Ac 15, 36-40', 'ac', 15, 36, 40),
        text('.'),
      ],
      [
        text(
          'Une tradition tardive, rapportée par Clément d\'Alexandrie et Eusèbe, le compte parmi les soixante-dix disciples. Il porte avec Saul à Jérusalem la collecte d\'Antioche, lors de la famine '
        ),
        ref('Ac 11, 29-30', 'ac', 11, 29, 30),
        text('. À Lystres, la foule le prend pour Jupiter et Paul pour Mercure '),
        ref('Ac 14, 11-13', 'ac', 14, 11, 13),
        text(
          '. Paul lui reproche aussi, à Antioche, son attitude face aux convertis de la gentilité '
        ),
        ref('Ga 2, 11-13', 'ga', 2, 11, 13),
        text(
          '. Diverses traditions le font premier évêque de Milan, prédicateur à Alexandrie et à Rome, et martyr à Chypre. Tertullien lui attribue, probablement à tort, l\'épître aux Hébreux.'
        )
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « St. Barnabas »',
        url: 'https://www.newadvent.org/cathen/02300a.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: 'Église primitive, Jérusalem', text: 'Vend un champ et en remet le prix aux apôtres ; reçoit le surnom de Barnabas.', placeId: 'jerusalem' },
      { dateLabel: 'Après la conversion de Saul', text: 'Introduit Saul, encore redouté, auprès des apôtres de Jérusalem.', placeId: 'jerusalem' },
      { dateLabel: 'Vers 43-45', text: 'Envoyé à Antioche, il va chercher Saul à Tarse pour l\'associer à son ministère.', placeId: 'antioche' },
      { dateLabel: '46-48', text: 'Premier voyage missionnaire avec Saul/Paul, à Chypre puis en Asie Mineure.', placeId: 'chypre' },
      { dateLabel: '49', text: 'Participe au concile de Jérusalem sur l\'admission des non-Juifs.', placeId: 'jerusalem' },
      { dateLabel: 'Vers 50', text: 'Se sépare de Paul au sujet de Jean-Marc et repart évangéliser Chypre.', placeId: 'chypre' },
    ],
    regionLabel: 'Chypre, Antioche, Asie Mineure',
    locationsSummary: 'Lévite chypriote installé à Jérusalem, il fonde avec Paul la mission d\'Antioche puis évangélise Chypre et l\'Asie Mineure lors du premier voyage missionnaire.',
    places: [
      { id: 'chypre', name: 'Salamine', region: 'Chypre', role: 'Origine', lat: 35.1847, lng: 33.9006 },
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Église', lat: 31.7683, lng: 35.2137 },
      { id: 'antioche', name: 'Antioche', region: 'Syrie', role: 'Mission', lat: 36.2021, lng: 36.1606 }
    ],
    churchTeaching: {
      text: 'Bien qu\'il ne fasse pas partie des Douze, Barnabas est appelé « apôtre » par les Actes (Ac 14, 14) en raison de sa mission ; l\'Église voit en lui le modèle du médiateur généreux, qui fait confiance aux nouveaux convertis comme Saul et pardonne aux défaillants comme Jean-Marc.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'paul', relation: 'Compagnon de mission, puis séparation lors du deuxième voyage' },
      { figureId: 'pierre', relation: 'A accueilli son témoignage en faveur de Paul à Jérusalem' },
      { figureId: 'silas', relation: 'Lui succède comme compagnon de Paul après leur séparation' },
    ]
  },

  silas: {
    alternateNames: 'Σίλας (Silas), forme abrégée de Σιλουανός (Silvanus), nom qu\'il porte dans les épîtres pauliniennes',
    reperes: [
      { label: 'Époque', value: 'Église primitive' },
      { label: 'Rôle', value: 'Prophète et responsable de l\'Église de Jérusalem (Ac 15, 22.32)' },
      { label: 'Ministère', value: 'Compagnon de Paul lors du deuxième voyage missionnaire' },
      { label: 'Correspondance', value: 'Co-expéditeur, sous le nom de Silvanus, des lettres aux Thessaloniciens' },
      { label: 'Occurrences', value: '13 versets liés' },
    ],
    biography: [
      [
        text('Membre en vue de l\'Église de Jérusalem, désigné « prophète », Silas est choisi avec Jude Barsabbas pour porter à Antioche la décision de l\'assemblée de Jérusalem dispensant les non-Juifs de la circoncision '),
        ref('Ac 15, 22', 'ac', 15, 22),
        text('. Il encourage et affermit les frères d\'Antioche par une longue exhortation '),
        ref('Ac 15, 32', 'ac', 15, 32),
        text('.'),
      ],
      [
        text('Après la séparation de Paul et Barnabas, Paul choisit Silas comme nouveau compagnon pour le deuxième voyage missionnaire '),
        ref('Ac 15, 40', 'ac', 15, 40),
        text('. À Philippes, tous deux sont battus de verges puis jetés en prison, où ils chantent des hymnes à Dieu au milieu de la nuit avant qu\'un tremblement de terre n\'ouvre les portes de la geôle '),
        ref('Ac 16, 25-26', 'ac', 16, 25, 26),
        text('.'),
      ],
      [
        text('Silas accompagne encore Paul à Thessalonique, Bérée et Corinthe ; il figure, sous le nom de Silvanus, comme co-expéditeur de la première épître aux Thessaloniciens '),
        ref('1 Th 1, 1', '1th', 1, 1),
        text('. Une tradition, discutée, l\'identifie parfois au Silvanus mentionné comme porteur ou secrétaire de la première épître de Pierre, identification incertaine.'),
      ],
    ],
    timeline: [
      { dateLabel: '49', text: 'Choisi avec Jude Barsabbas pour porter à Antioche la décision du concile de Jérusalem.', placeId: 'antioche' },
      { dateLabel: '49-50', text: 'Choisi par Paul comme compagnon pour le deuxième voyage missionnaire, après la séparation d\'avec Barnabas.', placeId: 'antioche' },
      { dateLabel: 'Vers 50', text: 'Emprisonné avec Paul à Philippes ; tous deux chantent des hymnes avant un tremblement de terre.', placeId: 'philippes' },
      { dateLabel: '50-52', text: 'Accompagne Paul à Thessalonique, Bérée et Corinthe.', placeId: 'thessalonique' },
      { dateLabel: 'Vers 51', text: 'Co-expéditeur, sous le nom de Silvanus, des lettres aux Thessaloniciens.', placeId: 'corinthe' },
    ],
    regionLabel: 'Jérusalem, Antioche, Asie Mineure, Grèce',
    locationsSummary: 'Envoyé de Jérusalem à Antioche, il accompagne Paul à travers l\'Asie Mineure jusqu\'en Grèce, notamment à Philippes, Thessalonique et Corinthe.',
    places: [
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Concile', lat: 31.7683, lng: 35.2137 },
      { id: 'antioche', name: 'Antioche', region: 'Syrie', role: 'Envoi', lat: 36.2021, lng: 36.1606 },
      { id: 'philippes', name: 'Philippes', region: 'Macédoine', role: 'Prison', lat: 41.0136, lng: 24.2864 },
      { id: 'thessalonique', name: 'Thessalonique', region: 'Macédoine', role: 'Mission', lat: 40.6401, lng: 22.9444 },
      { id: 'corinthe', name: 'Corinthe', region: 'Achaïe', role: 'Mission', lat: 37.9056, lng: 22.8789 }
    ],
    churchTeaching: {
      text: 'Silas illustre, aux côtés de Paul, le témoignage rendu dans l\'épreuve : sa prière et ses chants en prison à Philippes sont devenus, dans la tradition chrétienne, une image classique de la joie qui traverse la persécution.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'paul', relation: 'Compagnon du deuxième voyage missionnaire' },
      { figureId: 'barnabas', relation: 'Remplacé par lui aux côtés de Paul' },
      { figureId: 'timothee', relation: 'Compagnon de mission en Macédoine et en Grèce' },
      { figureId: 'pierre', relation: 'Peut-être identifié à son secrétaire Silvanus (1 P 5, 12)' },
    ]
  },

  timothee: {
    alternateNames: 'Τιμόθεος (Timotheos), « qui honore Dieu »',
    reperes: [
      { label: 'Époque', value: 'Église primitive' },
      { label: 'Origine', value: 'Lystres, en Lycaonie (Asie Mineure) ; père grec, mère juive' },
      { label: 'Mère', value: 'Eunice, croyante juive ; grand-mère Loïs (2 Tm 1, 5)' },
      { label: 'Rôle', value: 'Disciple et proche collaborateur de Paul, destinataire de deux épîtres pastorales' },
      { label: 'Fête liturgique', value: '26 janvier (avec saint Tite)' },
      { label: 'Occurrences', value: '24 versets liés' },
    ],
    biography: [
      [
        text('Originaire de Lystres, en Lycaonie, Timothée est fils d\'un père grec et d\'une mère juive croyante, Eunice ; sa grand-mère Loïs et sa mère lui ont transmis une foi sincère dès l\'enfance '),
        ref('2 Tm 1, 5', '2tm', 1, 5),
        text('. Bien estimé des frères de Lystres et d\'Iconium, il est choisi par Paul pour l\'accompagner, et circoncis par lui par égard pour les Juifs de la région '),
        ref('Ac 16, 1-3', 'ac', 16, 1, 3),
        text('.'),
      ],
      [
        text('Il devient l\'un des plus proches collaborateurs de Paul, qui l\'appelle « mon enfant bien-aimé et fidèle dans le Seigneur » '),
        ref('1 Co 4, 17', '1co', 4, 17),
        text(', et l\'envoie en mission de confiance auprès de plusieurs Églises qu\'il a fondées.'),
      ],
      [
        text('Laissé à Éphèse pour y organiser la communauté et lutter contre de fausses doctrines, il reçoit de Paul deux lettres pastorales qui l\'encouragent, malgré sa jeunesse, à donner l\'exemple aux croyants '),
        ref('1 Tm 4, 12', '1tm', 4, 12),
        text(', et le pressent, dans la dernière lettre connue de l\'apôtre, de venir le rejoindre au plus vite '),
        ref('2 Tm 4, 9', '2tm', 4, 9),
        text('.'),
      ],
      [
        text('Paul lui confie des missions à Thessalonique '),
        ref('1 Th 3, 2', '1th', 3, 2),
        text(' et en Macédoine '),
        ref('Ac 19, 22', 'ac', 19, 22),
        text(', et l\'associe en tête de plusieurs de ses lettres '),
        ref('Ph 1, 1', 'ph', 1, 1),
        text('. L\'épître aux Hébreux évoque sa libération '),
        ref('He 13, 23', 'he', 13, 23),
        text(
          '. Selon l\'ancien Martyrologe romain, il meurt évêque d\'Éphèse ; une tradition précise qu\'il resta célibataire et que, à plus de quatre-vingts ans, il fut mortellement frappé par des païens.'
        )
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Epistles to Timothy and Titus »',
        url: 'https://www.newadvent.org/cathen/14727b.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: 'Enfance à Lystres', text: 'Reçoit de sa mère Eunice et de sa grand-mère Loïs les fondements de la foi juive.', placeId: 'lystres' },
      { dateLabel: '49-50', text: 'Rencontré par Paul à Lystres, il est circoncis et devient son compagnon de mission.', placeId: 'lystres' },
      { dateLabel: '50-52', text: 'Envoyé en mission de confiance à Thessalonique puis à Corinthe.', placeId: 'thessalonique' },
      { dateLabel: 'Vers 54-57', text: 'Collaborateur de Paul à Éphèse et co-expéditeur de plusieurs épîtres.', placeId: 'ephese' },
      { dateLabel: 'Vers 63-65', text: 'Laissé responsable de la communauté d\'Éphèse, reçoit les deux épîtres pastorales de Paul.', placeId: 'ephese' },
    ],
    regionLabel: 'Lystres, Asie Mineure, Macédoine, Éphèse',
    locationsSummary: 'Né à Lystres en Lycaonie, il accompagne Paul à travers l\'Asie Mineure et la Grèce avant d\'être chargé de la communauté d\'Éphèse.',
    places: [
      { id: 'lystres', name: 'Lystres', region: 'Lycaonie', role: 'Origine', lat: 37.5781, lng: 32.4536 },
      { id: 'thessalonique', name: 'Thessalonique', region: 'Macédoine', role: 'Mission', lat: 40.6401, lng: 22.9444 },
      { id: 'ephese', name: 'Éphèse', region: 'Asie', role: 'Communauté', lat: 37.9411, lng: 27.3419 }
    ],
    churchTeaching: {
      text: 'Les deux épîtres à Timothée, dites « pastorales », fondent une part importante de l\'enseignement de l\'Église sur les qualités requises des responsables de communauté et sur la transmission fidèle de la doctrine reçue des apôtres.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'paul', relation: 'Père spirituel et mentor' },
      { figureId: 'eunice', relation: 'Mère, lui a transmis la foi' },
      { figureId: 'silas', relation: 'Compagnon de mission avec Paul' },
    ]
  },

  luc: {
    alternateNames: 'Λουκᾶς (Loukas) — la tradition chrétienne ancienne l\'identifie comme « le médecin bien-aimé » et auteur traditionnel du troisième Évangile et des Actes des Apôtres',
    reperes: [
      { label: 'Époque', value: 'Église primitive' },
      { label: 'Origine', value: 'Selon la tradition, non-Juif, originaire d\'Antioche de Syrie' },
      { label: 'Métier', value: 'Médecin (Col 4, 14)' },
      { label: 'Rôle', value: 'Compagnon de voyage de Paul ; auteur traditionnel du troisième Évangile et des Actes' },
      { label: 'Fête liturgique', value: '18 octobre' },
      { label: 'Occurrences', value: '3 versets liés (mentionné nommément)' },
    ],
    biography: [
      [
        text('Le Nouveau Testament ne nomme Luc que trois fois, toujours dans des salutations de Paul. Dans l\'épître aux Colossiens, Paul le désigne comme « Luc, le médecin bien-aimé » '),
        ref('Col 4, 14', 'col', 4, 14),
        text(', le distinguant des collaborateurs juifs mentionnés juste avant.'),
      ],
      [
        text('Dans la seconde épître à Timothée, écrite alors que Paul est emprisonné et que plusieurs l\'ont abandonné, l\'apôtre note que « Luc seul est avec moi » '),
        ref('2 Tm 4, 11', '2tm', 4, 11),
        text(', signe d\'une fidélité prolongée jusqu\'à la fin du ministère de Paul ; il figure aussi parmi les « collaborateurs » qui saluent Philémon '),
        ref('Phm 1, 24', 'phm', 1, 24),
        text('.'),
      ],
      [
        text('La tradition chrétienne, attestée dès la fin du IIe siècle, lui attribue la rédaction du troisième Évangile et des Actes des Apôtres, deux ouvrages adressés à un certain Théophile et composés à partir des récits transmis par « ceux qui furent dès le début témoins oculaires » '),
        ref('Lc 1, 1-4', 'lc', 1, 1, 4),
        text('. Les passages des Actes rédigés à la première personne du pluriel sont traditionnellement lus comme les moments où l\'auteur accompagne lui-même Paul. Cette attribution demeure une tradition ancienne et largement reçue, non une affirmation explicite du texte biblique lui-même.'),
      ],
      [
        text(
          'Son nom est sans doute une abréviation de Lucanus, et Eusèbe le dit originaire d\'Antioche. Un ancien prologue à son Évangile le dit non marié, auteur de son livre en Achaïe, et mort à soixante-quatorze ans en Bithynie, sans doute par erreur de copie pour la Béotie. Épiphane le fait prêcher en Dalmatie, en Gaule, en Italie et en Macédoine, mais on discute s\'il est mort martyr. Le prologue de son Évangile exclut qu\'il ait été l\'un des soixante-dix disciples ou le compagnon de Cléophas sur la route d\'Emmaüs.'
        )
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Gospel of Saint Luke »',
        url: 'https://www.newadvent.org/cathen/09420a.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: 'Tradition', text: 'Originaire d\'Antioche de Syrie, selon la tradition ancienne ; formé comme médecin.', placeId: 'antioche' },
      { dateLabel: 'Selon les récits « nous » des Actes', text: 'Accompagne Paul lors de certains voyages missionnaires, notamment en Macédoine.', placeId: 'philippes' },
      { dateLabel: 'Vers 60-62', text: 'Présent auprès de Paul lors d\'une captivité, mentionné dans les épîtres aux Colossiens et à Philémon.' },
      { dateLabel: 'Vers 64-67', text: 'Seul compagnon resté avec Paul lors de son dernier emprisonnement à Rome, selon 2 Tm 4, 11.', placeId: 'rome' },
      { dateLabel: 'Tradition, fin du 1er siècle', text: 'Attribution traditionnelle, ancienne, de la rédaction du troisième Évangile et des Actes des Apôtres.' },
    ],
    regionLabel: 'Antioche (tradition), Asie Mineure, Grèce, Rome',
    locationsSummary: 'Selon la tradition originaire d\'Antioche de Syrie, il accompagne Paul dans plusieurs de ses voyages et reste auprès de lui jusqu\'à son dernier emprisonnement à Rome.',
    places: [
      { id: 'antioche', name: 'Antioche', region: 'Syrie', role: 'Origine', lat: 36.2021, lng: 36.1606 },
      { id: 'philippes', name: 'Philippes', region: 'Macédoine', role: 'Macédoine', lat: 41.0136, lng: 24.2864 },
      { id: 'rome', name: 'Rome', region: 'Italie', role: 'Captivité de Paul', lat: 41.8925, lng: 12.4853 }
    ],
    churchTeaching: {
      text: 'L\'Église reconnaît de longue date en Luc l\'auteur du troisième Évangile et des Actes des Apôtres, traditionnellement présenté comme le seul auteur non-juif du Nouveau Testament ; son Évangile est particulièrement associé à la miséricorde divine et à l\'attention portée aux pauvres et aux femmes.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'paul', relation: 'Compagnon de voyage et de captivité' },
      { figureId: 'mary', relation: 'Figure centrale des récits de l\'enfance dans son Évangile' },
      { figureId: 'timothee', relation: 'Autre proche collaborateur de Paul' },
    ]
  },

  apollos: {
    alternateNames: 'Ἀπολλώς (Apollōs), forme abrégée d\'Apollonios',
    reperes: [
      { label: 'Époque', value: 'Église primitive' },
      { label: 'Origine', value: 'Juif d\'Alexandrie, éloquent et versé dans les Écritures (Ac 18, 24)' },
      { label: 'Rôle', value: 'Prédicateur itinérant, actif à Éphèse puis à Corinthe' },
      { label: 'Formation', value: 'D\'abord instruit du seul baptême de Jean, puis mieux instruit par Priscille et Aquila' },
      { label: 'Occurrences', value: '10 versets liés' },
    ],
    biography: [
      [
        text('Juif originaire d\'Alexandrie, « homme éloquent et versé dans les Écritures », Apollos arrive à Éphèse où il enseigne avec ferveur ce qu\'il sait de Jésus, bien qu\'il ne connaisse que le baptême de Jean '),
        ref('Ac 18, 24-25', 'ac', 18, 24, 25),
        text('. Priscille et Aquila l\'entendent, le prennent avec eux et lui exposent la Voie de Dieu plus exactement '),
        ref('Ac 18, 26', 'ac', 18, 26),
        text('.'),
      ],
      [
        text('Désireux de passer en Achaïe, il y est encouragé par les frères d\'Éphèse ; une fois arrivé à Corinthe, il est d\'un grand secours pour ceux qui avaient cru, réfutant vigoureusement les Juifs en public et montrant par les Écritures que Jésus est le Christ.'),
      ],
      [
        text('Son éloquence et son passage à Corinthe donnent lieu à des divisions dans cette Église, certains se réclamant de lui contre d\'autres qui se réclament de Paul '),
        ref('1 Co 1, 12', '1co', 1, 12),
        text('; Paul lui-même relativise ces rivalités en rappelant que « Paul a planté, Apollos a arrosé, mais c\'est Dieu qui a fait croître » '),
        ref('1 Co 3, 6', '1co', 3, 6),
        text('. Dans l\'épître à Tite, Paul demande qu\'on pourvoie avec soin au voyage d\'Apollos '),
        ref('Tt 3, 13', 'tt', 3, 13),
        text('.'),
      ],
    ],
    timeline: [
      { dateLabel: 'Vers 52-54', text: 'Arrive à Éphèse, où il enseigne avec ferveur mais ne connaît que le baptême de Jean.', placeId: 'ephese' },
      { dateLabel: 'Vers 52-54', text: 'Instruit plus exactement par Priscille et Aquila.', placeId: 'ephese' },
      { dateLabel: 'Vers 54', text: 'Passe en Achaïe et rend un grand service aux croyants de Corinthe.', placeId: 'corinthe' },
      { dateLabel: 'Vers 55', text: 'Devient, malgré lui, un point de ralliement de divisions dans l\'Église de Corinthe.', placeId: 'corinthe' },
      { dateLabel: 'Épître à Tite', text: 'Paul demande qu\'on pourvoie à son voyage.' },
    ],
    regionLabel: 'Alexandrie, Éphèse, Corinthe',
    locationsSummary: 'Formé à Alexandrie, il prêche à Éphèse puis à Corinthe, où son éloquence suscite à la fois de nombreuses conversions et des rivalités entre disciples.',
    places: [
      { id: 'alexandrie', name: 'Alexandrie', region: 'Égypte', role: 'Formation', lat: 31.2001, lng: 29.9187 },
      { id: 'ephese', name: 'Éphèse', region: 'Asie', role: 'Enseignement', lat: 37.9411, lng: 27.3419 },
      { id: 'corinthe', name: 'Corinthe', region: 'Achaïe', role: 'Ministère', lat: 37.9056, lng: 22.8789 }
    ],
    churchTeaching: {
      text: 'L\'image paulinienne de la complémentarité des ministères, « Paul a planté, Apollos a arrosé, Dieu a fait croître », sert dans l\'enseignement de l\'Église à rappeler que la fécondité de l\'annonce de l\'Évangile revient à Dieu seul, au-delà des dons et des personnalités des prédicateurs.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'priscille', relation: 'L\'a instruit plus exactement de la foi à Éphèse' },
      { figureId: 'paul', relation: 'Évoque leurs ministères complémentaires à Corinthe' },
    ]
  },

  priscille: {
    alternateNames: 'Πρίσκιλλα (Priskilla), diminutif de Πρίσκα (Prisca, forme utilisée par Paul) — toujours mentionnée avec son époux Aquila',
    reperes: [
      { label: 'Époque', value: 'Église primitive' },
      { label: 'Origine', value: 'Associée à Aquila, juif du Pont ; le couple avait quitté Rome après l\'édit de Claude expulsant les Juifs (Ac 18, 2)' },
      { label: 'Métier', value: 'Fabricante de tentes, avec Aquila' },
      { label: 'Rôle', value: 'Missionnaire et enseignante, hôtesse d\'une Église domestique' },
      { label: 'Occurrences', value: '6 versets liés' },
    ],
    biography: [
      [
        text('Avec son mari Aquila, juif originaire du Pont récemment arrivé d\'Italie après que l\'empereur Claude eut ordonné aux Juifs de quitter Rome, Priscille accueille Paul à Corinthe, où ils exercent ensemble le même métier de fabricants de tentes '),
        ref('Ac 18, 2-3', 'ac', 18, 2, 3),
        text('.'),
      ],
      [
        text('Le couple suit ensuite Paul jusqu\'à Éphèse '),
        ref('Ac 18, 18-19', 'ac', 18, 18, 19),
        text('; c\'est là qu\'ils entendent Apollos prêcher et le prennent avec eux pour lui exposer la Voie de Dieu plus exactement '),
        ref('Ac 18, 26', 'ac', 18, 26),
        text(', Priscille étant nommée avant son mari, signe possible d\'un rôle de premier plan dans cet enseignement.'),
      ],
      [
        text('Paul les salue dans l\'épître aux Romains comme « mes collaborateurs en Jésus Christ, qui ont risqué leur tête pour sauver ma vie », mentionnant l\'Église qui se réunit dans leur maison '),
        ref('Rm 16, 3-5', 'rm', 16, 3, 5),
        text('; la première épître aux Corinthiens atteste encore leur présence à Éphèse à la tête d\'une communauté domestique '),
        ref('1 Co 16, 19', '1co', 16, 19),
        text('.'),
      ],
      [
        text(
          'Les historiens datent l\'édit de Claude de 49 ou 50. La suite du parcours du couple reste une reconstitution : il aurait hébergé Paul à Éphèse, serait reparti pour Rome après l\'émeute de l\'orfèvre Démétrius, puis serait revenu à Éphèse lors de la persécution de Néron, ce que suggèrent les salutations de Paul dans sa dernière lettre '
        ),
        ref('2 Tm 4, 19', '2tm', 4, 19),
        text('. Le Martyrologe romain les commémore le 8 juillet.')
      ]
    ],
    sources: [
      {
        title: 'Catholic Encyclopedia (New Advent), « Aquila and Priscilla »',
        url: 'https://www.newadvent.org/cathen/01661b.htm',
        note: 'Compléments historiques et traditions, reformulés'
      }
    ],
    timeline: [
      { dateLabel: 'Vers 49', text: 'Chassés de Rome par l\'édit de Claude, elle et Aquila s\'installent à Corinthe.', placeId: 'corinthe' },
      { dateLabel: 'Vers 50-52', text: 'Accueillent Paul et travaillent avec lui comme fabricants de tentes.', placeId: 'corinthe' },
      { dateLabel: 'Vers 52', text: 'Suivent Paul à Éphèse.', placeId: 'ephese' },
      { dateLabel: 'Vers 52-54', text: 'Instruisent Apollos plus exactement dans la foi.', placeId: 'ephese' },
      { dateLabel: 'Épître aux Romains', text: 'Salués par Paul comme collaborateurs ayant risqué leur vie pour lui.' },
    ],
    regionLabel: 'Rome, Corinthe, Éphèse',
    locationsSummary: 'Chassés de Rome, Priscille et Aquila s\'installent à Corinthe où ils rencontrent Paul, puis le suivent à Éphèse, où ils accueillent une Église dans leur maison.',
    places: [
      { id: 'rome', name: 'Rome', region: 'Italie', role: 'Expulsion', lat: 41.8925, lng: 12.4853 },
      { id: 'corinthe', name: 'Corinthe', region: 'Achaïe', role: 'Atelier', lat: 37.9056, lng: 22.8789 },
      { id: 'ephese', name: 'Éphèse', region: 'Asie', role: 'Église', lat: 37.9411, lng: 27.3419 }
    ],
    churchTeaching: {
      text: 'Priscille, toujours nommée avec Aquila, illustre dans le Nouveau Testament le rôle actif de couples chrétiens dans l\'enseignement et l\'hospitalité missionnaire, et la place que pouvait tenir une femme dans l\'instruction de la foi au sein de l\'Église primitive.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'paul', relation: 'Hôtes et collaborateurs de l\'apôtre' },
      { figureId: 'apollos', relation: 'Instruit par elle et son époux Aquila' },
      { figureId: 'phoebe', relation: 'Mentionnée dans la même liste de salutations, en Romains 16' },
    ]
  },

  lydie: {
    alternateNames: 'Λυδία (Lydia), du nom de la région de Lydie, en Asie Mineure — probablement un surnom géographique',
    reperes: [
      { label: 'Époque', value: 'Église primitive' },
      { label: 'Origine', value: 'Thyatire, en Lydie (Asie Mineure), installée à Philippes' },
      { label: 'Métier', value: 'Marchande de pourpre' },
      { label: 'Rôle', value: 'Première convertie connue de Paul en Europe, hôtesse de la première Église de Philippes' },
      { label: 'Occurrences', value: '2 versets liés' },
    ],
    biography: [
      [
        text('Marchande de pourpre originaire de Thyatire, installée à Philippes en Macédoine, Lydie est déjà « adoratrice de Dieu » lorsque Paul et ses compagnons la rencontrent au bord d\'une rivière, un jour de sabbat, en un lieu de prière fréquenté par des femmes. Le Seigneur lui ouvre le cœur pour qu\'elle soit attentive à ce que dit Paul, et elle reçoit le baptême avec toute sa maison '),
        ref('Ac 16, 13-15', 'ac', 16, 13, 15),
        text('.'),
      ],
      [
        text('Elle insiste alors pour que Paul et ses compagnons logent chez elle, inaugurant ainsi ce qui devient la première communauté chrétienne connue sur le sol européen. Après leur emprisonnement à Philippes, Paul et Silas, une fois libérés, se rendent de nouveau chez Lydie pour y encourager les frères avant de reprendre la route '),
        ref('Ac 16, 40', 'ac', 16, 40),
        text('.'),
      ],
    ],
    timeline: [
      { dateLabel: 'Vers 50', text: 'Rencontre Paul au bord d\'une rivière, près de Philippes, lors d\'un jour de sabbat.', placeId: 'philippes' },
      { dateLabel: 'Vers 50', text: 'Reçoit le baptême avec toute sa maison.', placeId: 'philippes' },
      { dateLabel: 'Vers 50', text: 'Accueille Paul et ses compagnons chez elle.', placeId: 'philippes' },
      { dateLabel: 'Après la prison de Philippes', text: 'Paul et Silas, libérés, reviennent l\'encourager chez elle.', placeId: 'philippes' },
    ],
    regionLabel: 'Thyatire (Asie Mineure), Philippes (Macédoine)',
    locationsSummary: 'Originaire de Thyatire, établie comme marchande de pourpre à Philippes, où elle devient la première convertie connue de Paul en Europe.',
    places: [
      { id: 'thyatire', name: 'Thyatire', region: 'Lydie', role: 'Origine', lat: 38.9214, lng: 27.8394 },
      { id: 'philippes', name: 'Philippes', region: 'Macédoine', role: 'Baptême', lat: 41.0136, lng: 24.2864 }
    ],
    churchTeaching: {
      text: 'Lydie est traditionnellement regardée comme la première chrétienne convertie sur le sol européen ; son hospitalité envers Paul et sa maison illustre, pour l\'Église, le lien entre l\'accueil de la Parole et l\'accueil fraternel qu\'elle suscite.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'paul', relation: 'Première convertie connue à Philippes' },
      { figureId: 'silas', relation: 'Présent lors de sa conversion et de son hospitalité' },
    ]
  },

  phoebe: {
    alternateNames: 'Φοίβη (Phoibē), « brillante, radieuse » — désignée diaconesse (diakonos) de l\'Église de Cenchrées',
    reperes: [
      { label: 'Époque', value: 'Église primitive' },
      { label: 'Origine', value: 'Cenchrées, port oriental de Corinthe' },
      { label: 'Rôle', value: 'Diaconesse (diakonos) de l\'Église de Cenchrées, protectrice (prostatis) de nombreux chrétiens' },
      { label: 'Occurrences', value: '2 versets liés' },
    ],
    biography: [
      [
        text('Paul recommande Phoebé aux Romains au terme de son épître, la présentant comme « notre sœur, diaconesse (diakonos) de l\'Église de Cenchrées », en leur demandant de la recevoir dignement et de l\'assister dans toute affaire dont elle aurait besoin '),
        ref('Rm 16, 1', 'rm', 16, 1),
        text('.'),
      ],
      [
        text('Il ajoute qu\'elle a été « la protectrice (prostatis) de beaucoup, et de moi-même », terme grec désignant un rôle de soutien ou de patronage, peut-être financier, envers la communauté et envers Paul lui-même '),
        ref('Rm 16, 2', 'rm', 16, 2),
        text('. Elle est vraisemblablement la porteuse de l\'épître aux Romains, chargée de la remettre à ses destinataires.'),
      ],
    ],
    timeline: [
      { dateLabel: 'Vers 55-57', text: 'Sert comme diaconesse de l\'Église de Cenchrées, port de Corinthe.', placeId: 'cenchrees' },
      { dateLabel: 'Vers 57', text: 'Recommandée par Paul aux chrétiens de Rome, probablement porteuse de l\'épître.', placeId: 'rome' },
    ],
    regionLabel: 'Cenchrées (port de Corinthe)',
    locationsSummary: 'Sert l\'Église de Cenchrées, port oriental de Corinthe, et se rend à Rome, probablement chargée de porter l\'épître de Paul aux Romains.',
    places: [
      { id: 'cenchrees', name: 'Cenchrées', region: 'Achaïe', role: 'Diaconesse', lat: 37.8836, lng: 22.9928 },
      { id: 'rome', name: 'Rome', region: 'Italie', role: 'Épître', lat: 41.8925, lng: 12.4853 }
    ],
    churchTeaching: {
      text: 'Le titre de diakonos donné à Phoebé par Paul est l\'un des textes du Nouveau Testament les plus discutés sur le ministère des femmes dans l\'Église primitive ; l\'Église catholique y reconnaît le témoignage d\'un service ecclésial reconnu et loué par l\'apôtre, sans y voir l\'équivalent du diaconat sacramentel institué plus tard.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'paul', relation: 'Recommandée par lui aux chrétiens de Rome' },
      { figureId: 'priscille', relation: 'Autre femme au service de l\'Église citée par Paul en Romains 16' },
    ]
  },

  damaris: {
    alternateNames: 'Δάμαρις (Damaris), nom d\'origine incertaine',
    reperes: [
      { label: 'Époque', value: 'Église primitive' },
      { label: 'Origine', value: 'Athènes' },
      { label: 'Contexte', value: 'Convertie à la suite du discours de Paul à l\'Aréopage' },
      { label: 'Occurrences', value: '1 verset lié' },
    ],
    biography: [
      [
        text('Après le discours prononcé par Paul devant l\'Aréopage d\'Athènes sur le « Dieu inconnu », le texte des Actes rapporte que si beaucoup se moquent et d\'autres remettent l\'écoute à plus tard, « quelques hommes cependant se joignirent à lui et crurent, entre autres Denys l\'Aréopagite et une femme nommée Damaris, et d\'autres avec eux » '),
        ref('Ac 17, 34', 'ac', 17, 34),
        text('. C\'est l\'unique mention biblique de Damaris ; aucun autre détail sur sa vie n\'est donné dans le Nouveau Testament, et les traditions postérieures qui lui prêtent un rôle plus précis restent incertaines et tardives.'),
      ],
    ],
    timeline: [
      { dateLabel: 'Vers 51', text: 'Convertie à Athènes après le discours de Paul devant l\'Aréopage.', placeId: 'athenes' },
    ],
    regionLabel: 'Athènes',
    locationsSummary: 'Convertie à Athènes, à la suite du discours de Paul devant l\'Aréopage.',
    places: [
      { id: 'athenes', name: 'Athènes', region: 'Achaïe', role: 'Conversion', lat: 37.9715, lng: 23.7257 }
    ],
    churchTeaching: {
      text: 'Damaris n\'est mentionnée qu\'une fois dans le Nouveau Testament ; sa conversion, avec celle de Denys l\'Aréopagite, atteste que la prédication de Paul à Athènes, malgré un succès limité, produisit quelques fruits durables au cœur même du monde intellectuel grec.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'paul', relation: 'Convertie à la suite de son discours à l\'Aréopage' },
      { figureId: 'timothee', relation: 'Compagnon de Paul présent à Athènes, selon 1 Th 3, 1-2' },
    ]
  },

  eunice: {
    alternateNames: 'Εὐνίκη (Eunikē), « heureuse victoire »',
    reperes: [
      { label: 'Époque', value: 'Église primitive' },
      { label: 'Origine', value: 'Lystres, en Lycaonie (Asie Mineure) ; juive, mariée à un Grec' },
      { label: 'Rôle', value: 'Mère de Timothée, transmet la foi avec sa propre mère Loïs' },
      { label: 'Occurrences', value: '1 verset lié' },
    ],
    biography: [
      [
        text('Paul rappelle à Timothée la foi sincère qui habitait d\'abord sa grand-mère Loïs, puis sa mère Eunice, et qui, il en est persuadé, habite aussi en lui '),
        ref('2 Tm 1, 5', '2tm', 1, 5),
        text('. C\'est la seule mention du Nouveau Testament où son nom apparaît explicitement. Les Actes des Apôtres, sans la nommer, évoquent une « femme juive croyante », mère de Timothée, mariée à un père grec de Lystres '),
        ref('Ac 16, 1', 'ac', 16, 1),
        text(', identifiée par la tradition à cette même Eunice.'),
      ],
    ],
    timeline: [
      { dateLabel: 'Avant sa rencontre avec Paul', text: 'Transmet à son fils Timothée la foi juive reçue de sa propre mère Loïs.', placeId: 'lystres' },
      { dateLabel: 'Vers 49-50', text: 'Désignée dans les Actes comme mère juive croyante de Timothée, épouse d\'un père grec de Lystres.', placeId: 'lystres' },
    ],
    regionLabel: 'Lystres (Lycaonie, Asie Mineure)',
    locationsSummary: 'Vit à Lystres, en Lycaonie, où elle transmet sa foi juive à son fils Timothée avant qu\'il ne rejoigne Paul.',
    places: [
      { id: 'lystres', name: 'Lystres', region: 'Lycaonie', role: 'Foyer', lat: 37.5781, lng: 32.4536 }
    ],
    churchTeaching: {
      text: 'Eunice, associée à sa mère Loïs, est citée par Paul comme modèle de la transmission familiale de la foi, reçue avant d\'être personnellement assumée par Timothée.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'timothee', relation: 'Fils' },
      { figureId: 'paul', relation: 'A confié à Timothée le souvenir de sa foi' },
    ]
  },

  nympha: {
    alternateNames: 'Νύμφα (Nympha) — la forme grecque est ambiguë entre le féminin Nympha et le masculin Nymphas selon les manuscrits',
    reperes: [
      { label: 'Époque', value: 'Église primitive' },
      { label: 'Origine', value: 'Probablement la région du Lycus, près de Laodicée (Asie Mineure)' },
      { label: 'Rôle', value: 'Hôtesse d\'une Église réunie dans sa maison' },
      { label: 'Occurrences', value: '1 verset lié' },
    ],
    biography: [
      [
        text('Dans les salutations finales de l\'épître aux Colossiens, Paul demande de saluer « les frères qui sont à Laodicée, ainsi que Nympha et l\'Église qui est dans sa maison » '),
        ref('Col 4, 15', 'col', 4, 15),
        text('. C\'est l\'unique mention biblique de ce nom, et les manuscrits grecs hésitent déjà entre une lecture féminine et une lecture masculine (Nymphas) ; les traductions modernes retiennent le plus souvent la forme féminine Nympha. Rien d\'autre n\'est connu d\'elle dans le Nouveau Testament.'),
      ],
    ],
    timeline: [
      { dateLabel: 'Vers 60', text: 'Accueille une Église dans sa maison, dans la région du Lycus, près de Laodicée.', placeId: 'laodicee' },
    ],
    regionLabel: 'Région du Lycus (Laodicée, Asie Mineure)',
    locationsSummary: 'Associée à la région du Lycus, près de Laodicée et Colosses, où une communauté chrétienne se réunit dans sa maison.',
    places: [
      { id: 'laodicee', name: 'Laodicée', region: 'Phrygie', role: 'Église', lat: 37.8357, lng: 29.1076 }
    ],
    churchTeaching: {
      text: 'La mention de Nympha, comme celle de Lydie ou de Priscille, atteste que des maisons dirigées par des femmes ont pu servir de lieux de rassemblement aux premières communautés chrétiennes d\'Asie Mineure.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'paul', relation: 'Destinataire de ses salutations dans l\'épître aux Colossiens' },
      { figureId: 'lydie', relation: 'Autre femme hôtesse d\'une Église domestique' },
      { figureId: 'priscille', relation: 'Autre femme hôtesse d\'une Église domestique' },
    ]
  },

  rhode: {
    alternateNames: 'Ῥόδη (Rhodē), « rose »',
    reperes: [
      { label: 'Époque', value: 'Église primitive' },
      { label: 'Contexte', value: 'Servante dans la maison de Marie, mère de Jean-Marc, à Jérusalem' },
      { label: 'Occurrences', value: '1 verset lié' },
    ],
    biography: [
      [
        text('Alors que Pierre, miraculeusement délivré de prison par un ange, vient frapper à la porte de la maison de Marie, mère de Jean-Marc, où de nombreux fidèles sont réunis en prière pour lui, c\'est une servante nommée Rhode qui vient répondre. Reconnaissant la voix de Pierre, elle est si saisie de joie qu\'elle court l\'annoncer sans même lui avoir ouvert la porte '),
        ref('Ac 12, 13-14', 'ac', 12, 13, 14),
        text('.'),
      ],
      [
        text('Les personnes présentes, incrédules, lui disent qu\'elle déraisonne, ou que c\'est « son ange », jusqu\'à ce que Pierre, continuant de frapper, leur soit enfin ouvert '),
        ref('Ac 12, 15-16', 'ac', 12, 15, 16),
        text('.'),
      ],
    ],
    timeline: [
      { dateLabel: 'Vers 44', text: 'Reconnaît la voix de Pierre à la porte de la maison de Marie, mère de Jean-Marc.', placeId: 'jerusalem' },
      { dateLabel: 'Vers 44', text: 'D\'abord non crue par la communauté réunie en prière, avant que Pierre ne se fasse ouvrir.', placeId: 'jerusalem' },
    ],
    regionLabel: 'Jérusalem',
    locationsSummary: 'Sert dans la maison de Marie, mère de Jean-Marc, à Jérusalem, où se réunit la communauté priant pour la libération de Pierre.',
    places: [
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Maison de Marie', lat: 31.7683, lng: 35.2137 }
    ],
    churchTeaching: {
      text: 'L\'épisode de Rhode, souvent lu avec une pointe d\'humour dans le texte des Actes, illustre la joie et l\'incrédulité mêlées de la première communauté face à l\'exaucement inattendu de sa prière pour Pierre.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'pierre', relation: 'Reconnaît sa voix à la porte' },
      { figureId: 'jacques-zebedee', relation: 'Son martyre par Hérode précède cet épisode, dans le même chapitre (Ac 12)' },
    ]
  },

  tabitha: {
    alternateNames: 'Ταβιθά (Tabitha), araméen, « gazelle » — traduit en grec par Δορκάς (Dorkas, Dorcas)',
    reperes: [
      { label: 'Époque', value: 'Église primitive' },
      { label: 'Origine', value: 'Jaffa (Joppé), port de la côte méditerranéenne' },
      { label: 'Rôle', value: 'Disciple connue pour ses bonnes œuvres et ses aumônes' },
      { label: 'Occurrences', value: '3 versets liés' },
    ],
    biography: [
      [
        text('À Jaffa, une disciple nommée Tabitha, « ce qui se traduit Dorcas », est connue pour la quantité de bonnes œuvres et d\'aumônes qu\'elle accomplit ; elle vient à mourir, et son corps est lavé et déposé dans une chambre haute '),
        ref('Ac 9, 36-37', 'ac', 9, 36, 37),
        text('.'),
      ],
      [
        text('Apprenant que Pierre se trouve à Lydda, non loin de là, les disciples de Jaffa lui envoient deux hommes pour le supplier de venir sans tarder. À son arrivée, les veuves l\'entourent en larmes, lui montrant les tuniques et les vêtements que Dorcas confectionnait pour elles '),
        ref('Ac 9, 38-39', 'ac', 9, 38, 39),
        text('.'),
      ],
      [
        text('Pierre fait sortir tout le monde, se met à genoux et prie, puis, se tournant vers le corps, dit : « Tabitha, lève-toi. » Elle ouvre les yeux et se lève ; la nouvelle de ce signe se répand dans tout Jaffa et beaucoup croient au Seigneur '),
        ref('Ac 9, 40-42', 'ac', 9, 40, 42),
        text('.'),
      ],
    ],
    timeline: [
      { dateLabel: 'Vers 35', text: 'Disciple de Jaffa connue pour ses bonnes œuvres et ses aumônes.', placeId: 'jaffa' },
      { dateLabel: 'Vers 35', text: 'Meurt ; les disciples envoient chercher Pierre à Lydda.', placeId: 'jaffa' },
      { dateLabel: 'Vers 35', text: 'Ressuscitée par Pierre ; la nouvelle se répand dans tout Jaffa.', placeId: 'jaffa' },
    ],
    regionLabel: 'Jaffa (Joppé)',
    locationsSummary: 'Disciple de Jaffa, port de la côte méditerranéenne, connue pour ses œuvres de charité, ressuscitée par Pierre après sa mort.',
    places: [
      { id: 'jaffa', name: 'Jaffa', region: 'Côte de Saron', role: 'Charité', lat: 32.0543, lng: 34.752 }
    ],
    churchTeaching: {
      text: 'La résurrection de Tabitha par Pierre, rapportée immédiatement après les guérisons d\'Énée à Lydda, manifeste dans les Actes la continuité entre les miracles du Christ et ceux accomplis par les apôtres en son nom ; l\'Église y voit un signe de la puissance de la prière et un exemple de charité active envers les pauvres.',
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'pierre', relation: 'La ressuscite à Jaffa' },
      { figureId: 'lazare', relation: 'Autre résurrection rapportée dans le Nouveau Testament, accomplie par Jésus' },
    ]
  },
  auguste: {
    alternateNames: "Caius Octavius, puis Caius Julius Caesar Octavianus (Octavien) · Imperator Caesar Augustus · Καῖσαρ Αὔγουστος dans l'évangile de Luc",
    reperes: [
      { label: 'Période', value: '63 av. J.-C. – 14 apr. J.-C.' },
      { label: 'Fonction', value: 'Premier empereur romain, de 27 av. à 14 apr. J.-C.' },
      { label: 'Dans la Bible', value: "Son édit de recensement amène Joseph et Marie à Bethléem (Lc 2, 1)" },
      { label: 'Successeur', value: 'Tibère, son fils adoptif' },
      { label: 'Mort', value: 'Nola, en Campanie, 19 août 14 apr. J.-C.' },
      { label: 'Occurrences', value: '1 verset lié' }
    ],
    biography: [
      [
        text("L'évangile de Luc ouvre le récit de la Nativité par un décret de l'empereur : « En ces jours-là fut publié un édit de César Auguste, pour le recensement de toute la terre ». C'est pour s'y conformer que Joseph monte de Nazareth à Bethléem, la ville de David, avec Marie, et que Jésus y naît "),
        ref('Lc 2, 1-7', 'lc', 2, 1, 7),
        text('.')
      ],
      [
        text("Les historiens romains retracent sa carrière. Petit-neveu de Jules César, adopté par lui par testament, Octavien l'emporte sur Marc Antoine et Cléopâtre à Actium en 31 av. J.-C. En 27 av. J.-C., le Sénat lui décerne le titre d'Auguste (« le vénérable ») : la République devient, sous des formes conservées, un régime impérial. C'est lui qui confirme Hérode le Grand comme roi de Judée, puis partage son royaume entre ses fils à sa mort.")
      ],
      [
        text("Son règne est associé à la « paix romaine » (pax Romana), qui facilite routes et échanges dans tout le bassin méditerranéen. Aucune source extérieure à Luc ne mentionne un recensement de tout l'empire au même moment : les historiens pensent plutôt à une politique de recensements provinciaux menée sous Auguste, dont celui de Judée ne serait qu'un cas.")
      ],
      [
        text("Des Pères de l'Église, dès Méliton de Sardes et Origène, ont vu dans cette paix un temps préparé par la Providence pour la diffusion de l'Évangile : c'est une lecture théologique, pas un constat historique.")
      ]
    ],
    sources: [
      { title: 'Suétone, Vie des douze Césars, « Auguste »', note: 'Repères biographiques' },
      { title: 'Catholic Encyclopedia (New Advent), « Augustus »', url: 'https://www.newadvent.org/cathen/02108b.htm', note: 'Compléments historiques, reformulés' }
    ],
    timeline: [
      { dateLabel: '63 av. J.-C.', text: 'Naissance à Rome de Caius Octavius.', placeId: 'rome' },
      { dateLabel: '31 av. J.-C.', text: "Victoire d'Actium sur Marc Antoine et Cléopâtre." },
      { dateLabel: '27 av. J.-C.', text: "Le Sénat lui décerne le titre d'Auguste : début de l'Empire.", placeId: 'rome' },
      { dateLabel: 'Vers 7 – 4 av. J.-C.', text: 'Édit de recensement ; naissance de Jésus à Bethléem (Lc 2, 1-7).', placeId: 'bethleem' },
      { dateLabel: '4 av. J.-C.', text: "À la mort d'Hérode le Grand, partage son royaume entre ses fils." },
      { dateLabel: '14 apr. J.-C.', text: 'Meurt à Nola ; Tibère lui succède.' }
    ],
    regionLabel: 'Rome',
    locationsSummary: "Empereur à Rome ; son édit, selon Luc, conduit la Sainte Famille à Bethléem.",
    places: [
      { id: 'rome', name: 'Rome', region: 'Italie', role: 'Empire', lat: 41.8925, lng: 12.4853 },
      { id: 'bethleem', name: 'Bethléem', region: 'Judée', role: 'Recensement', lat: 31.7054, lng: 35.2024 }
    ],
    churchTeaching: {
      text: "Le Catéchisme situe l'Incarnation dans l'histoire : Jésus est « né à Bethléem au temps du roi Hérode le Grand et de l'empereur César Auguste » (Catéchisme § 423). En nommant l'empereur, Luc ancre la naissance du Sauveur dans l'histoire du monde.",
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'jesus', relation: 'Né sous son règne' },
      { figureId: 'quirinius', relation: 'Légat de Syrie chargé du recensement' },
      { figureId: 'herode-le-grand', relation: 'Roi client de Rome qu’il confirme en Judée' },
      { figureId: 'tibere', relation: 'Fils adoptif et successeur' },
      { figureId: 'joseph-epoux-marie', relation: 'Monte à Bethléem pour se faire recenser' }
    ]
  },

  tibere: {
    alternateNames: 'Tiberius Claudius Nero, puis Tiberius Julius Caesar Augustus · Τιβέριος Καῖσαρ dans l’évangile de Luc · le « César » des évangiles',
    reperes: [
      { label: 'Période', value: '42 av. J.-C. – 37 apr. J.-C.' },
      { label: 'Fonction', value: 'Empereur romain, de 14 à 37 apr. J.-C.' },
      { label: 'Dans la Bible', value: 'Repère de date du début du ministère de Jean-Baptiste (Lc 3, 1)' },
      { label: 'Prédécesseur', value: 'Auguste, son beau-père et père adoptif' },
      { label: 'Mort', value: 'Misène, en Campanie, 16 mars 37' },
      { label: 'Occurrences', value: '1 verset lié' }
    ],
    biography: [
      [
        text("Luc date avec soin l'entrée en scène de Jean-Baptiste : « la quinzième année du règne de Tibère César, Ponce Pilate étant gouverneur de la Judée ; Hérode, tétrarque de la Galilée… », alors que la parole de Dieu se fait entendre à Jean dans le désert "),
        ref('Lc 3, 1-2', 'lc', 3, 1, 2),
        text(". Selon la manière de compter, cette quinzième année correspond à 27-29 apr. J.-C. : c'est l'un des repères les plus précis du Nouveau Testament.")
      ],
      [
        text("Toute la vie publique de Jésus se déroule sous son règne. Le « César » des évangiles, c'est lui : quand on demande à Jésus s'il est permis de payer l'impôt, il fait montrer un denier, demande de qui sont l'effigie et l'inscription, et répond : « Rendez donc à César ce qui est à César, et à Dieu ce qui est à Dieu » "),
        ref('Mt 22, 17-21', 'mt', 22, 17, 21),
        text('. Lors du procès, la foule presse Pilate : « Si vous le relâchez, vous n’êtes pas ami de César » '),
        ref('Jn 19, 12', 'jn', 19, 12),
        text('.')
      ],
      [
        text("Les historiens romains, Tacite et Suétone, décrivent un général capable devenu un empereur méfiant, qui se retire à Capri à partir de 26 et laisse un temps le pouvoir au préfet du prétoire Séjan. Le lac de Galilée est aussi appelé « mer de Tibériade » d'après la ville qu'Hérode Antipas fonde en son honneur "),
        ref('Jn 6, 1', 'jn', 6, 1),
        text('.')
      ],
      [
        text("Tacite rapporte que le Christ « avait été livré au supplice sous le principat de Tibère par le procurateur Ponce Pilate » (Annales, XV, 44). Tertullien, puis Eusèbe, racontent que Tibère, informé par Pilate, aurait proposé de reconnaître le Christ comme dieu : ce récit est jugé légendaire par les historiens.")
      ]
    ],
    sources: [
      { title: 'Tacite, Annales, XV, 44', note: 'Mention de la mort du Christ sous Tibère' },
      { title: 'Catholic Encyclopedia (New Advent), « Tiberius »', url: 'https://www.newadvent.org/cathen/14715a.htm', note: 'Compléments historiques, reformulés' }
    ],
    timeline: [
      { dateLabel: '42 av. J.-C.', text: 'Naissance à Rome.', placeId: 'rome' },
      { dateLabel: '4 apr. J.-C.', text: 'Adopté par Auguste, qui en fait son héritier.' },
      { dateLabel: '14', text: "Succède à Auguste à la tête de l'Empire.", placeId: 'rome' },
      { dateLabel: 'Vers 20', text: "Hérode Antipas fonde Tibériade en son honneur.", placeId: 'tiberiade' },
      { dateLabel: '26', text: 'Se retire à Capri ; Pilate devient préfet de Judée.', placeId: 'capri' },
      { dateLabel: '27 – 29', text: 'Quinzième année de son règne : prédication de Jean-Baptiste (Lc 3, 1).' },
      { dateLabel: 'Vers 30', text: 'Crucifixion de Jésus sous Ponce Pilate.' },
      { dateLabel: '37', text: 'Meurt à Misène ; Caligula lui succède.' }
    ],
    regionLabel: 'Rome et Capri',
    locationsSummary: "Empereur à Rome puis retiré à Capri ; la ville de Tibériade, en Galilée, porte son nom.",
    places: [
      { id: 'rome', name: 'Rome', region: 'Italie', role: 'Empire', lat: 41.8925, lng: 12.4853 },
      { id: 'capri', name: 'Capri', region: 'Campanie', role: 'Retraite', lat: 40.5532, lng: 14.2222 },
      { id: 'tiberiade', name: 'Tibériade', region: 'Galilée', role: 'Ville fondée en son honneur', lat: 32.7922, lng: 35.5312 }
    ],
    churchTeaching: {
      text: "Le Catéchisme rappelle que Jésus a été « crucifié à Jérusalem sous le procurateur Ponce Pilate pendant le règne de l'empereur Tibère » (Catéchisme § 423). La réponse « Rendez à César ce qui est à César » fonde, dans l'enseignement de l'Église, la distinction entre le pouvoir politique et Dieu, à qui seul l'homme appartient tout entier (Catéchisme § 2242).",
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'auguste', relation: 'Père adoptif et prédécesseur' },
      { figureId: 'ponce-pilate', relation: 'Préfet de Judée sous son règne' },
      { figureId: 'herode-antipas', relation: 'Tétrarque qui fonde Tibériade en son honneur' },
      { figureId: 'jean-baptiste', relation: 'Commence sa prédication la 15e année de son règne' },
      { figureId: 'jesus', relation: 'Mène sa vie publique et meurt sous son règne' }
    ]
  },

  quirinius: {
    alternateNames: 'Publius Sulpicius Quirinius · Κυρήνιος (Kyrēnios) · « Cyrinus » dans d’anciennes traductions',
    reperes: [
      { label: 'Période', value: 'Vers 51 av. J.-C. – 21 apr. J.-C.' },
      { label: 'Fonction', value: 'Consul (12 av. J.-C.), puis légat impérial de Syrie' },
      { label: 'Dans la Bible', value: 'Associé au premier recensement (Lc 2, 2)' },
      { label: 'Recensement de Judée', value: '6 apr. J.-C., selon Flavius Josèphe' },
      { label: 'Mort', value: 'Rome, 21 apr. J.-C.' },
      { label: 'Occurrences', value: '1 verset lié' }
    ],
    biography: [
      [
        text("Luc précise que le recensement ordonné par Auguste, qui conduit Joseph et Marie à Bethléem, fut « ce premier recensement », qui « eut lieu pendant que Quirinius commandait la Syrie » "),
        ref('Lc 2, 2', 'lc', 2, 2),
        text('.')
      ],
      [
        text("Tacite et Flavius Josèphe le présentent comme un homme nouveau, d'origine modeste, devenu consul en 12 av. J.-C. et proche d'Auguste. Selon Josèphe, il est envoyé comme légat en Syrie en 6 apr. J.-C., lorsque la Judée, après la destitution d'Archélaüs, passe sous administration romaine directe : il y fait recenser les biens. C'est sans doute ce recensement que Gamaliel évoque dans les Actes, à propos de la révolte de Judas le Galiléen "),
        ref('Ac 5, 37', 'ac', 5, 37),
        text('.')
      ],
      [
        text("Cette date de 6 apr. J.-C. pose une difficulté connue : Matthieu et Luc placent la naissance de Jésus sous Hérode le Grand, mort en 4 av. J.-C. Plusieurs hypothèses existent : un recensement antérieur dont les sources ne parlent pas, une première mission de Quirinius en Orient, ou une traduction « avant que Quirinius ne gouverne la Syrie ». Aucune ne fait l'unanimité, et la question reste ouverte.")
      ]
    ],
    sources: [
      { title: 'Flavius Josèphe, Antiquités juives, XVIII, 1', note: 'Recensement de Judée en 6 apr. J.-C.' },
      { title: 'Catholic Encyclopedia (New Advent), « Quirinius »', url: 'https://www.newadvent.org/cathen/12610a.htm', note: 'Hypothèses sur la chronologie, reformulées' }
    ],
    timeline: [
      { dateLabel: '12 av. J.-C.', text: 'Consul à Rome.', placeId: 'rome' },
      { dateLabel: 'Avant 4 av. J.-C. ?', text: '« Premier recensement » rattaché à son nom par Luc (Lc 2, 2) ; datation discutée.', placeId: 'bethleem' },
      { dateLabel: '6 apr. J.-C.', text: 'Légat de Syrie ; recensement de la Judée, révolte de Judas le Galiléen.', placeId: 'antioche' },
      { dateLabel: '21 apr. J.-C.', text: 'Meurt à Rome ; Tibère demande pour lui des funérailles publiques.', placeId: 'rome' }
    ],
    regionLabel: 'Syrie romaine',
    locationsSummary: "Gouverneur de la province de Syrie, dont la capitale est Antioche, et de qui dépend alors la Judée.",
    places: [
      { id: 'rome', name: 'Rome', region: 'Italie', role: 'Consulat', lat: 41.8925, lng: 12.4853 },
      { id: 'antioche', name: 'Antioche', region: 'Syrie', role: 'Légat', lat: 36.2021, lng: 36.1606 },
      { id: 'bethleem', name: 'Bethléem', region: 'Judée', role: 'Recensement', lat: 31.7054, lng: 35.2024 }
    ],
    churchTeaching: {
      text: "Pour l'Église, la mention du recensement montre que le Fils de Dieu entre dans l'histoire réelle des hommes : inscrit sur les registres de l'Empire, Jésus naît soumis à la loi commune (voir Catéchisme § 423).",
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'auguste', relation: 'Empereur qui ordonne le recensement' },
      { figureId: 'joseph-epoux-marie', relation: 'Se fait recenser à Bethléem' },
      { figureId: 'mary', relation: 'Accompagne Joseph à Bethléem' },
      { figureId: 'hanne', relation: 'Nommé grand prêtre par lui, selon Josèphe' }
    ]
  },

  'herode-le-grand': {
    alternateNames: 'Ἡρῴδης (Hērōdēs) · Hérode Ier · « le roi Hérode » des évangiles de l’enfance',
    reperes: [
      { label: 'Période', value: 'Vers 73 – 4 av. J.-C.' },
      { label: 'Fonction', value: 'Roi de Judée, client de Rome, de 37 à 4 av. J.-C.' },
      { label: 'Origine', value: 'Iduméen par son père Antipater, juif de religion' },
      { label: 'Dans la Bible', value: 'Les mages, le massacre des Innocents (Mt 2)' },
      { label: 'Œuvre', value: 'Reconstruction du Temple de Jérusalem, Césarée, Hérodion, Massada' },
      { label: 'Mort', value: 'Jéricho, 4 av. J.-C.' },
      { label: 'Occurrences', value: '10 versets liés' }
    ],
    biography: [
      [
        text("L'évangile de Luc situe l'annonce faite à Zacharie « aux jours d'Hérode, roi de Judée » "),
        ref('Lc 1, 5', 'lc', 1, 5),
        text(". Matthieu raconte que des mages venus d'Orient arrivent à Jérusalem en demandant où est « le roi des Juifs qui vient de naître ». Troublé, Hérode réunit les grands prêtres et les scribes, qui désignent Bethléem, puis demande aux mages de revenir lui dire où est l'enfant "),
        ref('Mt 2, 1-8', 'mt', 2, 1, 8),
        text('.')
      ],
      [
        text("Avertis en songe, les mages repartent par un autre chemin. Joseph fuit en Égypte avec l'enfant et sa mère, et Hérode, se voyant joué, fait tuer à Bethléem et aux environs tous les enfants de deux ans et au-dessous "),
        ref('Mt 2, 13-18', 'mt', 2, 13, 18),
        text(". À sa mort, la Sainte Famille revient, mais s'établit à Nazareth par crainte de son fils Archélaüs "),
        ref('Mt 2, 19-23', 'mt', 2, 19, 23),
        text('.')
      ],
      [
        text("Flavius Josèphe est la principale source sur son règne. Nommé roi par le Sénat romain en 40 av. J.-C., il prend Jérusalem en 37 et règne avec l'appui d'Auguste. Grand bâtisseur, il fait reconstruire et agrandir le Temple à partir de 20-19 av. J.-C., fonde le port de Césarée et élève les forteresses d'Hérodion et de Massada. Josèphe décrit aussi un roi cruel et soupçonneux, qui fait exécuter son épouse Mariamne et trois de ses fils.")
      ],
      [
        text("Le massacre des Innocents n'est rapporté par aucune autre source que Matthieu. Les historiens notent qu'il s'accorde avec ce que Josèphe dit de sa cruauté, et qu'il a pu passer inaperçu dans un village comme Bethléem ; d'autres y voient surtout une relecture de l'histoire de Moïse. Il meurt à Jéricho en 4 av. J.-C. : la naissance de Jésus est donc datée de quelques années « avant Jésus-Christ ».")
      ]
    ],
    sources: [
      { title: 'Flavius Josèphe, Antiquités juives, XIV-XVII', note: 'Règne, constructions et mort' },
      { title: 'Catholic Encyclopedia (New Advent), « Herod »', url: 'https://www.newadvent.org/cathen/07289c.htm', note: 'Compléments historiques, reformulés' }
    ],
    timeline: [
      { dateLabel: 'Vers 73 av. J.-C.', text: "Naissance, fils de l'Iduméen Antipater." },
      { dateLabel: '40 av. J.-C.', text: 'Nommé roi de Judée par le Sénat romain.', placeId: 'rome' },
      { dateLabel: '37 av. J.-C.', text: 'Prend Jérusalem et commence à régner.', placeId: 'jerusalem' },
      { dateLabel: '20 – 19 av. J.-C.', text: 'Lance la reconstruction du Temple.', placeId: 'jerusalem' },
      { dateLabel: 'Vers 7 – 5 av. J.-C.', text: 'Reçoit les mages ; massacre des Innocents (Mt 2).', placeId: 'bethleem' },
      { dateLabel: '4 av. J.-C.', text: 'Meurt à Jéricho ; inhumé, selon Josèphe, à Hérodion.', placeId: 'jericho' }
    ],
    regionLabel: 'Judée',
    locationsSummary: "Roi de Judée résidant à Jérusalem, dont le pouvoir s'étend à Bethléem ; il meurt dans son palais de Jéricho.",
    places: [
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Capitale et Temple', lat: 31.7683, lng: 35.2137 },
      { id: 'bethleem', name: 'Bethléem', region: 'Judée', role: 'Massacre des Innocents', lat: 31.7054, lng: 35.2024 },
      { id: 'herodion', name: 'Hérodion', region: 'Judée', role: 'Forteresse et tombeau', lat: 31.6658, lng: 35.2414 },
      { id: 'jericho', name: 'Jéricho', region: 'Vallée du Jourdain', role: 'Mort', lat: 31.871, lng: 35.444 },
      { id: 'rome', name: 'Rome', region: 'Italie', role: 'Investiture', lat: 41.8925, lng: 12.4853 }
    ],
    churchTeaching: {
      text: "L'Église fête les saints Innocents le 28 décembre et les honore comme martyrs, morts à la place du Christ. Le Catéchisme lit dans l'hostilité d'Hérode l'annonce de l'opposition que rencontrera Jésus : « la fuite en Égypte et le massacre des innocents manifestent l'opposition des ténèbres à la lumière » (Catéchisme § 530).",
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'jesus', relation: 'Enfant qu’il cherche à faire mourir' },
      { figureId: 'joseph-epoux-marie', relation: 'Fuit en Égypte pour lui échapper' },
      { figureId: 'mary', relation: 'Fuit en Égypte avec l’enfant' },
      { figureId: 'herode-antipas', relation: 'Son fils, tétrarque de Galilée' },
      { figureId: 'auguste', relation: 'Empereur qui le soutient' },
      { figureId: 'rachel', relation: '« Rachel pleure ses enfants » : l’oracle appliqué aux Innocents' }
    ]
  },

  'herode-antipas': {
    alternateNames: 'Ἡρῴδης ὁ τετραάρχης (Hérode le tétrarque) · Antipas · « le roi Hérode » chez Marc',
    reperes: [
      { label: 'Période', value: 'Vers 20 av. – après 39 apr. J.-C.' },
      { label: 'Fonction', value: 'Tétrarque de Galilée et de Pérée, de 4 av. à 39 apr. J.-C.' },
      { label: 'Parents', value: 'Hérode le Grand et Malthacé, une Samaritaine' },
      { label: 'Épouse', value: 'Hérodiade, après avoir répudié la fille du roi nabatéen Arétas IV' },
      { label: 'Dans la Bible', value: 'Fait décapiter Jean-Baptiste ; Jésus comparaît devant lui (Lc 23)' },
      { label: 'Fin', value: 'Exilé en Gaule par Caligula en 39' },
      { label: 'Occurrences', value: '25 versets liés' }
    ],
    biography: [
      [
        text("Fils d'Hérode le Grand, il reçoit à la mort de son père la Galilée et la Pérée, avec le titre de tétrarque : c'est donc dans son territoire que Jésus mène l'essentiel de son ministère "),
        ref('Lc 3, 1', 'lc', 3, 1),
        text(". Jean-Baptiste lui reproche d'avoir épousé Hérodiade, la femme de son frère : Hérode le fait jeter en prison "),
        ref('Lc 3, 19-20', 'lc', 3, 19, 20),
        text('.')
      ],
      [
        text("Lors d'un banquet d'anniversaire, la fille d'Hérodiade danse devant lui ; il lui promet par serment ce qu'elle voudra, et elle réclame, sur le conseil de sa mère, la tête de Jean-Baptiste. Attristé mais tenu par son serment, il le fait décapiter "),
        ref('Mc 6, 17-29', 'mc', 6, 17, 29),
        text(". Entendant parler de Jésus, il se demande si ce n'est pas Jean ressuscité et cherche à le voir "),
        ref('Lc 9, 7-9', 'lc', 9, 7, 9),
        text('. Des pharisiens avertissent Jésus qu’Hérode veut le tuer ; il répond : « Allez dire à ce renard… » '),
        ref('Lc 13, 31-32', 'lc', 13, 31, 32),
        text('.')
      ],
      [
        text("Pendant la Passion, Pilate, apprenant que Jésus est galiléen, le renvoie à Hérode, présent à Jérusalem. Hérode espère un miracle, l'interroge longuement sans obtenir de réponse, puis le traite avec mépris, le revêt d'un habit éclatant et le renvoie à Pilate : « ce jour-là, Hérode et Pilate devinrent amis » "),
        ref('Lc 23, 6-12', 'lc', 23, 6, 12),
        text(". La prière de la première communauté le nomme parmi ceux qui se sont ligués contre Jésus "),
        ref('Ac 4, 27', 'ac', 4, 27),
        text('.')
      ],
      [
        text("Flavius Josèphe complète le portrait. Antipas rebâtit Sepphoris et fonde vers 20 Tibériade, en l'honneur de l'empereur Tibère. Josèphe situe la mort de Jean à la forteresse de Machéronte et rapporte que beaucoup virent dans la défaite d'Antipas face à Arétas IV, vers 36, un châtiment divin. En 39, accusé auprès de Caligula, il est exilé en Gaule, où il finit ses jours. Marc nomme Philippe le premier mari d'Hérodiade, Josèphe un autre Hérode : les historiens discutent de cette différence.")
      ]
    ],
    sources: [
      { title: 'Flavius Josèphe, Antiquités juives, XVIII, 5 et 7', note: 'Jean-Baptiste, Arétas, exil' },
      { title: 'Catholic Encyclopedia (New Advent), « Herod »', url: 'https://www.newadvent.org/cathen/07289c.htm', note: 'Compléments historiques, reformulés' }
    ],
    timeline: [
      { dateLabel: '4 av. J.-C.', text: "À la mort d'Hérode le Grand, devient tétrarque de Galilée et de Pérée." },
      { dateLabel: 'Vers 20', text: 'Fonde Tibériade sur le lac de Galilée.', placeId: 'tiberiade' },
      { dateLabel: 'Vers 28', text: 'Fait emprisonner Jean-Baptiste (Lc 3, 19-20).', placeId: 'macheronte' },
      { dateLabel: 'Vers 29', text: 'Fait décapiter Jean lors d’un banquet (Mc 6, 17-29).', placeId: 'macheronte' },
      { dateLabel: 'Vers 30', text: 'Jésus comparaît devant lui pendant la Passion (Lc 23, 6-12).', placeId: 'jerusalem' },
      { dateLabel: 'Vers 36', text: 'Vaincu par Arétas IV, roi des Nabatéens.' },
      { dateLabel: '39', text: 'Exilé en Gaule par l’empereur Caligula.' }
    ],
    regionLabel: 'Galilée et Pérée',
    locationsSummary: "Gouverne la Galilée depuis Tibériade et la Pérée, où se trouve Machéronte ; il est à Jérusalem pendant la Passion.",
    places: [
      { id: 'tiberiade', name: 'Tibériade', region: 'Galilée', role: 'Capitale', lat: 32.7922, lng: 35.5312 },
      { id: 'macheronte', name: 'Machéronte', region: 'Pérée', role: 'Mort de Jean-Baptiste', lat: 31.5603, lng: 35.6253 },
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Passion', lat: 31.7683, lng: 35.2137 }
    ],
    churchTeaching: {
      text: "La liturgie fait mémoire du martyre de saint Jean-Baptiste le 29 août. Le silence de Jésus devant Hérode, qui ne cherche qu'un spectacle, est lu par les Pères comme le refus de donner un signe à la simple curiosité.",
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'jean-baptiste', relation: 'Emprisonné et décapité sur son ordre' },
      { figureId: 'jesus', relation: 'Comparaît devant lui pendant la Passion' },
      { figureId: 'ponce-pilate', relation: 'Devient son ami le jour du procès' },
      { figureId: 'herode-le-grand', relation: 'Son père' },
      { figureId: 'jeanne', relation: 'Épouse de Chouza, son intendant' }
    ]
  },

  hanne: {
    alternateNames: 'Ἅννας (Hannas) · « Anne » dans la Bible Crampon · Ananos, fils de Seth, chez Flavius Josèphe · à ne pas confondre avec le grand prêtre Ananie d’Ac 23',
    reperes: [
      { label: 'Période', value: '1er siècle, Jérusalem' },
      { label: 'Fonction', value: 'Grand prêtre de 6 à 15 apr. J.-C.' },
      { label: 'Famille', value: 'Beau-père de Caïphe (Jn 18, 13) ; cinq de ses fils deviennent grands prêtres' },
      { label: 'Dans la Bible', value: 'Interroge Jésus le premier après son arrestation (Jn 18, 13-24)' },
      { label: 'Occurrences', value: '4 versets liés' }
    ],
    biography: [
      [
        text("Luc date la prédication de Jean-Baptiste « au temps des grands prêtres Anne et Caïphe » "),
        ref('Lc 3, 2', 'lc', 3, 2),
        text(". Après l'arrestation au jardin des Oliviers, Jésus est d'abord conduit chez Hanne, « car il était beau-père de Caïphe, qui était grand prêtre cette année-là » "),
        ref('Jn 18, 13', 'jn', 18, 13),
        text('.')
      ],
      [
        text("Hanne interroge Jésus sur ses disciples et sur sa doctrine. Jésus répond qu'il a parlé ouvertement au monde et qu'il faut interroger ceux qui l'ont entendu ; un garde le gifle. Hanne l'envoie alors, lié, à Caïphe "),
        ref('Jn 18, 19-24', 'jn', 18, 19, 24),
        text(". On le retrouve, après la Pentecôte, parmi les membres de la famille sacerdotale réunis pour juger Pierre et Jean "),
        ref('Ac 4, 6', 'ac', 4, 6),
        text('.')
      ],
      [
        text("Selon Flavius Josèphe, il est nommé grand prêtre en 6 apr. J.-C. par le légat Quirinius, puis destitué par le préfet Valerius Gratus en 15. Il conserve pourtant une influence considérable : cinq de ses fils et son gendre Caïphe exercent après lui le souverain sacerdoce. C'est sans doute ce qui explique que Luc et Jean l'appellent encore grand prêtre et que Jésus lui soit amené en premier. Josèphe rapporte aussi qu'un de ses fils, Anan, fit lapider en 62 « Jacques, le frère de Jésus appelé Christ ».")
      ]
    ],
    sources: [
      { title: 'Flavius Josèphe, Antiquités juives, XVIII, 2 et XX, 9', note: 'Nomination, destitution, famille' },
      { title: 'Catholic Encyclopedia (New Advent), « Annas »', url: 'https://www.newadvent.org/cathen/01540b.htm', note: 'Compléments historiques, reformulés' }
    ],
    timeline: [
      { dateLabel: '6 apr. J.-C.', text: 'Nommé grand prêtre par Quirinius, selon Josèphe.', placeId: 'jerusalem' },
      { dateLabel: '15', text: 'Destitué par le préfet Valerius Gratus ; garde une forte influence.' },
      { dateLabel: '18', text: 'Son gendre Caïphe devient grand prêtre.' },
      { dateLabel: 'Vers 30', text: 'Interroge Jésus après son arrestation (Jn 18, 13-24).', placeId: 'jerusalem' },
      { dateLabel: 'Après la Pentecôte', text: 'Siège au jugement de Pierre et Jean (Ac 4, 6).', placeId: 'jerusalem' }
    ],
    regionLabel: 'Jérusalem',
    locationsSummary: "Membre de l'aristocratie sacerdotale de Jérusalem, où il interroge Jésus la nuit de son arrestation.",
    places: [
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Temple et interrogatoire', lat: 31.7683, lng: 35.2137 }
    ],
    churchTeaching: {
      text: "L'Église refuse d'imputer la mort de Jésus à tous les Juifs de son temps ou d'aujourd'hui : seuls quelques responsables y ont pris part, et leur faute personnelle n'est connue que de Dieu (Catéchisme § 597, déclaration Nostra Aetate 4).",
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'caiphe', relation: 'Son gendre, grand prêtre lors de la Passion' },
      { figureId: 'jesus', relation: 'Interrogé chez lui la nuit de son arrestation' },
      { figureId: 'quirinius', relation: 'L’a nommé grand prêtre, selon Josèphe' },
      { figureId: 'pierre', relation: 'Jugé devant lui après la Pentecôte' },
      { figureId: 'jean-apotre', relation: 'Jugé devant lui ; connu de la maison du grand prêtre (Jn 18, 15)' }
    ]
  },

  caiphe: {
    alternateNames: 'Joseph Caïphe · Καϊάφας (Kaiaphas) · Ἰώσηπος ὁ Καϊάφας chez Flavius Josèphe',
    reperes: [
      { label: 'Période', value: '1er siècle, Jérusalem' },
      { label: 'Fonction', value: 'Grand prêtre de 18 à 36 apr. J.-C. environ' },
      { label: 'Famille', value: 'Gendre de Hanne (Jn 18, 13)' },
      { label: 'Dans la Bible', value: 'Préside le Sanhédrin qui condamne Jésus (Mt 26, 57-66)' },
      { label: 'Parole', value: '« Il vaut mieux qu’un seul homme meure pour le peuple » (Jn 11, 50)' },
      { label: 'Occurrences', value: '9 versets liés' }
    ],
    biography: [
      [
        text("Après la résurrection de Lazare, le Sanhédrin s'inquiète du nombre de ceux qui croient en Jésus. Caïphe, « grand prêtre cette année-là », tranche : « il est de votre intérêt qu'un seul homme meure pour le peuple ». Jean y voit une prophétie involontaire : Jésus allait mourir pour rassembler les enfants de Dieu dispersés "),
        ref('Jn 11, 47-53', 'jn', 11, 47, 53),
        text('. Peu avant la Pâque, les grands prêtres et les anciens se réunissent dans son palais pour arrêter Jésus par ruse '),
        ref('Mt 26, 3-5', 'mt', 26, 3, 5),
        text('.')
      ],
      [
        text("Après son arrestation et son passage chez Hanne, Jésus est conduit chez Caïphe, où se sont réunis les scribes et les anciens. Les faux témoignages ne concordent pas ; Caïphe adjure alors Jésus de dire s'il est le Christ, le Fils de Dieu. « Tu l'as dit », répond Jésus. Le grand prêtre déchire ses vêtements, parle de blasphème, et l'assemblée le déclare digne de mort "),
        ref('Mt 26, 57-66', 'mt', 26, 57, 66),
        text('. Au matin, Jésus est livré à Pilate '),
        ref('Jn 18, 28', 'jn', 18, 28),
        text('. On retrouve Caïphe au jugement de Pierre et Jean '),
        ref('Ac 4, 6', 'ac', 4, 6),
        text('.')
      ],
      [
        text("Selon Flavius Josèphe, il est nommé par le préfet Valerius Gratus vers 18 et destitué en 36 ou 37 par Vitellius, légat de Syrie, peu après le rappel de Pilate : sa longévité exceptionnelle suppose une bonne entente avec l'autorité romaine. En 1990, un ossuaire portant l'inscription « Joseph fils de Caïphe » a été découvert à Jérusalem ; son attribution au grand prêtre est probable, mais discutée.")
      ]
    ],
    sources: [
      { title: 'Flavius Josèphe, Antiquités juives, XVIII, 2 et 4', note: 'Nomination et destitution' },
      { title: 'Catholic Encyclopedia (New Advent), « Caiphas »', url: 'https://www.newadvent.org/cathen/03143a.htm', note: 'Compléments historiques, reformulés' }
    ],
    timeline: [
      { dateLabel: 'Vers 18', text: 'Nommé grand prêtre par le préfet Valerius Gratus.', placeId: 'jerusalem' },
      { dateLabel: 'Vers 30', text: 'Après la résurrection de Lazare, conseille la mort de Jésus (Jn 11, 49-50).', placeId: 'jerusalem' },
      { dateLabel: 'Vers 30', text: 'Préside l’interrogatoire de Jésus et le livre à Pilate (Mt 26, 57-66).', placeId: 'jerusalem' },
      { dateLabel: 'Après la Pentecôte', text: 'Juge Pierre et Jean avec le Sanhédrin (Ac 4, 6).', placeId: 'jerusalem' },
      { dateLabel: '36 – 37', text: 'Destitué par Vitellius, légat de Syrie.' }
    ],
    regionLabel: 'Jérusalem',
    locationsSummary: "Grand prêtre au Temple de Jérusalem ; la tradition situe sa maison sur le mont Sion, à Saint-Pierre-en-Gallicante.",
    places: [
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Temple et procès', lat: 31.7683, lng: 35.2137 }
    ],
    churchTeaching: {
      text: "Le Catéchisme cite la parole de Caïphe comme une prophétie involontaire du sacrifice rédempteur (Catéchisme § 596). Il rappelle aussi que la responsabilité du procès ne peut être imputée à tous les Juifs : « les Juifs ne sont pas collectivement responsables de la mort de Jésus » (Catéchisme § 597).",
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'hanne', relation: 'Son beau-père, ancien grand prêtre' },
      { figureId: 'jesus', relation: 'Interrogé et condamné devant lui' },
      { figureId: 'ponce-pilate', relation: 'Préfet à qui il livre Jésus' },
      { figureId: 'pierre', relation: 'Renie Jésus dans la cour de son palais' },
      { figureId: 'judas-iscariote', relation: 'Livre Jésus aux grands prêtres' },
      { figureId: 'nicodeme', relation: 'Membre du Sanhédrin qui défend Jésus' }
    ]
  },

  'ponce-pilate': {
    alternateNames: 'Pontius Pilatus · Πόντιος Πιλᾶτος · « le gouverneur » des évangiles',
    reperes: [
      { label: 'Période', value: '1er siècle' },
      { label: 'Fonction', value: 'Préfet romain de Judée, de 26 à 36 apr. J.-C.' },
      { label: 'Résidence', value: 'Césarée maritime ; à Jérusalem pendant les fêtes' },
      { label: 'Dans la Bible', value: 'Condamne Jésus à la crucifixion (Jn 19, 16)' },
      { label: 'Archéologie', value: 'Inscription de Césarée, découverte en 1961' },
      { label: 'Credo', value: '« Il a souffert sous Ponce Pilate »' },
      { label: 'Occurrences', value: '57 versets liés' }
    ],
    biography: [
      [
        text("Luc le cite parmi les repères de date de la prédication de Jean-Baptiste "),
        ref('Lc 3, 1', 'lc', 3, 1),
        text(" et rapporte qu'il fit massacrer des Galiléens au moment où ils offraient leurs sacrifices "),
        ref('Lc 13, 1', 'lc', 13, 1),
        text(". Au matin de la Passion, les autorités du Temple lui livrent Jésus. Pilate l'interroge : « Es-tu le roi des Juifs ? » Jésus répond que sa royauté n'est pas de ce monde et qu'il est venu rendre témoignage à la vérité. « Qu'est-ce que la vérité ? », réplique Pilate "),
        ref('Jn 18, 33-38', 'jn', 18, 33, 38),
        text('.')
      ],
      [
        text("Ne trouvant pas de motif de condamnation, il cherche à le relâcher : il l'envoie à Hérode Antipas "),
        ref('Lc 23, 6-12', 'lc', 23, 6, 12),
        text(", propose de libérer Jésus plutôt que Barabbas, tandis que sa femme le fait prévenir d'un songe "),
        ref('Mt 27, 15-23', 'mt', 27, 15, 23),
        text(". Il le fait flageller et le présente à la foule : « Voici l'homme ! » "),
        ref('Jn 19, 1-5', 'jn', 19, 1, 5),
        text(". Craignant une émeute, il se lave les mains devant la foule "),
        ref('Mt 27, 24-26', 'mt', 27, 24, 26),
        text(" et livre Jésus pour être crucifié. Il fait écrire sur la croix « Jésus de Nazareth, roi des Juifs » et refuse d'en changer le texte : « Ce que j'ai écrit, je l'ai écrit » "),
        ref('Jn 19, 19-22', 'jn', 19, 19, 22),
        text(". Il accorde ensuite le corps à Joseph d'Arimathie "),
        ref('Mc 15, 43-45', 'mc', 15, 43, 45),
        text('.')
      ],
      [
        text("La première lettre à Timothée rappelle que le Christ « a rendu témoignage devant Ponce Pilate » "),
        ref('1 Tm 6, 13', '1tm', 6, 13),
        text(". Hors de la Bible, Pilate est l'un des personnages les mieux attestés du Nouveau Testament : Tacite mentionne l'exécution du Christ sous son autorité, Flavius Josèphe et Philon d'Alexandrie décrivent un gouverneur brutal, qui provoque les Juifs (enseignes impériales à Jérusalem, trésor du Temple utilisé pour un aqueduc). En 1961, une pierre découverte à Césarée porte son nom et son titre de « préfet de Judée ».")
      ],
      [
        text("Selon Josèphe, après la répression sanglante d'un rassemblement de Samaritains au mont Garizim, il est renvoyé à Rome en 36 par Vitellius, légat de Syrie. Sa fin est inconnue : Eusèbe rapporte qu'il se serait donné la mort, tandis que des traditions plus tardives en font un converti ; l'Église éthiopienne le vénère avec son épouse, appelée Procula. Ces récits relèvent de la tradition et des apocryphes, non de l'histoire.")
      ]
    ],
    sources: [
      { title: 'Flavius Josèphe, Antiquités juives, XVIII, 3-4 ; Philon, Légation à Caïus', note: 'Gouvernement de la Judée' },
      { title: 'Tacite, Annales, XV, 44', note: 'Exécution du Christ sous Pilate' },
      { title: 'Catholic Encyclopedia (New Advent), « Pontius Pilate »', url: 'https://www.newadvent.org/cathen/12083c.htm', note: 'Compléments historiques et traditions, reformulés' }
    ],
    timeline: [
      { dateLabel: '26', text: 'Nommé préfet de Judée par Tibère.', placeId: 'cesaree' },
      { dateLabel: 'Vers 28', text: 'Massacre de Galiléens au Temple (Lc 13, 1).', placeId: 'jerusalem' },
      { dateLabel: 'Vers 30', text: 'Interroge Jésus, le fait flageller et le livre à la crucifixion (Jn 18 – 19).', placeId: 'jerusalem' },
      { dateLabel: 'Vers 30', text: 'Accorde le corps de Jésus à Joseph d’Arimathie (Mc 15, 43-45).', placeId: 'jerusalem' },
      { dateLabel: '36', text: 'Rappelé à Rome après la répression des Samaritains au mont Garizim.', placeId: 'rome' },
      { dateLabel: 'Tradition', text: 'Fin inconnue ; suicide selon Eusèbe, conversion selon des récits tardifs non bibliques.' }
    ],
    regionLabel: 'Judée',
    locationsSummary: "Préfet résidant à Césarée maritime, il monte à Jérusalem pour la Pâque, où il juge Jésus ; il est rappelé à Rome en 36.",
    places: [
      { id: 'cesaree', name: 'Césarée maritime', region: 'Judée', role: 'Résidence', lat: 32.5007, lng: 34.8925 },
      { id: 'jerusalem', name: 'Jérusalem', region: 'Judée', role: 'Procès de Jésus', lat: 31.7683, lng: 35.2137 },
      { id: 'rome', name: 'Rome', region: 'Italie', role: 'Rappel', lat: 41.8925, lng: 12.4853 }
    ],
    churchTeaching: {
      text: "Le Symbole de Nicée-Constantinople et le Symbole des Apôtres confessent que le Christ « a souffert sous Ponce Pilate » : ce nom ancre la Passion dans l'histoire. Le Catéchisme souligne que Jésus a été « crucifié à Jérusalem sous le procurateur Ponce Pilate pendant le règne de l'empereur Tibère » (Catéchisme § 423) et que les pécheurs eux-mêmes sont les auteurs de sa Passion (Catéchisme § 598).",
      councilIds: []
    },
    relatedFigures: [
      { figureId: 'jesus', relation: 'Condamné à la crucifixion par lui' },
      { figureId: 'caiphe', relation: 'Grand prêtre qui lui livre Jésus' },
      { figureId: 'herode-antipas', relation: 'Tétrarque à qui il renvoie Jésus' },
      { figureId: 'tibere', relation: 'Empereur qui l’a nommé' },
      { figureId: 'joseph-arimathie', relation: 'Reçoit de lui le corps de Jésus' }
    ]
  }
};
