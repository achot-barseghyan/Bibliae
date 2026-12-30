// Atlas biblique : les cartes et leurs lieux.
// px = position du lieu en pixels sur l'image d'origine (w × h). side = côté de
// l'étiquette du point. Lieu : intro, events [titre, texte, référence],
// note « Le saviez-vous ? » (facultative), today (nom actuel, facultatif),
// link [libellé, chemin de l'app ou « carte:<id> »] (facultatif).
// Noms des lieux selon la traduction liturgique (AELF) ; références au format liturgique.

export type AtlasMapId =
  | 'terre-sainte'
  | 'ancien-testament'
  | 'exode'
  | 'douze-tribus'
  | 'david-salomon'
  | 'assyrie'
  | 'empire-romain'
  | 'nouveau-testament'
  | 'jerusalem'
  | 'paul'
  | 'relief';

/** [titre, texte, référence liturgique] */
export type AtlasEvent = [string, string, string];

export interface AtlasPlace {
  id: string;
  name: string;
  px: [number, number];
  side: 'left' | 'right';
  intro: string;
  events: AtlasEvent[];
  today?: string;
  note?: string;
  link?: [string, string];
}

export interface AtlasMap {
  id: AtlasMapId;
  title: string;
  sub: string;
  era: string;
  img: string;
  w: number;
  h: number;
  refs: string;
  desc: string;
  intro: string;
  places: AtlasPlace[];
}

export const atlasImg = (name: string) => `${import.meta.env.BASE_URL}assets/atlas/${name}.jpg`;

export const ATLAS_MAPS: AtlasMap[] = [
  {
    id: "terre-sainte", title: "La Terre sainte", sub: "Carte physique", era: "Ancien et Nouveau Testament",
    img: atlasImg('terre-sainte'), w: 1024, h: 1536, refs: "17 lieux",
    desc: "Le relief, les mers, les fleuves et les grandes villes du pays de la Bible.",
    intro: "Un pays de 250 km du nord au sud. Entre la Méditerranée et le désert, il réunit montagnes, vallées et la plus basse dépression de la Terre.",
    places: [
      { id: "nazareth", name: "Nazareth", px: [478, 532], side: "left", today: "Nazareth, nord d'Israël",
        intro: "Un petit village de Galilée. Marie y reçoit l'annonce de l'ange. Jésus y grandit jusqu'à environ trente ans.",
        events: [["L'Annonciation", "L'ange Gabriel annonce à Marie qu'elle sera la mère du Fils de Dieu.", "Lc 1, 26-38"], ["L'enfance de Jésus", "Jésus grandit en sagesse, en taille et en grâce.", "Lc 2, 39-52"], ["Rejeté par les siens", "À la synagogue, ses voisins refusent de croire en lui.", "Lc 4, 16-30"]],
        note: "La basilique de l'Annonciation, consacrée en 1969, est bâtie au-dessus de la grotte vénérée comme la maison de Marie." },
      { id: "tabor", name: "Mont Tabor", px: [540, 545], side: "right", today: "588 m, Basse Galilée",
        intro: "Une colline isolée qui domine la vallée de Yizréel. Depuis le IVe siècle, la tradition y situe la Transfiguration.",
        events: [["La victoire de Débora", "Baraq descend du Tabor avec dix mille hommes.", "Jg 4, 1-16"], ["La Transfiguration", "Le visage de Jésus devient brillant comme le soleil.", "Mt 17, 1-9"]] },
      { id: "galilee", name: "Mer de Galilée", px: [600, 462], side: "right", today: "Lac de Tibériade, 210 m sous le niveau de la mer",
        intro: "Un lac d'eau douce de 21 km de long. Jésus y appelle ses premiers disciples, des pêcheurs.",
        events: [["L'appel des disciples", "« Venez à ma suite. Je vous ferai devenir pêcheurs d'hommes. »", "Mc 1, 16-20"], ["La tempête apaisée", "« Silence, tais-toi ! »", "Mc 4, 35-41"], ["Pierre, berger de l'Église", "Ressuscité, Jésus demande trois fois à Pierre : « M'aimes-tu ? »", "Jn 21, 1-19"]] },
      { id: "carmel", name: "Mont Carmel", px: [358, 532], side: "left", today: "Massif de Haïfa, 546 m",
        intro: "Le prophète Élie y affronte les prophètes de Baal devant tout le peuple.",
        events: [["Élie et le feu du ciel", "Le peuple s'écrie : « C'est le Seigneur qui est Dieu ! »", "1 R 18, 20-40"]],
        note: "L'ordre du Carmel y naît au XIIe siècle. L'Église fête Notre-Dame du Mont-Carmel le 16 juillet." },
      { id: "meguiddo", name: "Meguiddo", px: [402, 607], side: "left",
        intro: "Une forteresse qui garde le passage vers la vallée de Yizréel.",
        events: [["La mort de Josias", "Le roi Josias y est tué face au pharaon.", "2 R 23, 29"], ["Harmaguédone", "L'Apocalypse y situe le combat final.", "Ap 16, 16"]] },
      { id: "tyr", name: "Tyr", px: [425, 270], side: "left", today: "Sour, Liban",
        intro: "Grand port phénicien. Jésus se rend dans sa région, hors du pays d'Israël.",
        events: [["La foi de la Cananéenne", "« Femme, grande est ta foi ! »", "Mt 15, 21-28"]] },
      { id: "damas", name: "Damas", px: [890, 207], side: "left", today: "Damas, Syrie",
        intro: "Sur la route de Damas, Saul rencontre le Christ ressuscité.",
        events: [["La conversion de Saul", "« Saul, Saul, pourquoi me persécuter ? »", "Ac 9, 1-9"]] },
      { id: "samarie", name: "Samarie", px: [419, 743], side: "left", today: "Sébastia, Cisjordanie",
        intro: "Capitale du royaume du Nord, fondée par le roi Omri.",
        events: [["La fondation", "Omri bâtit sa capitale sur la colline.", "1 R 16, 24"], ["Philippe annonce le Christ", "Pierre et Jean viennent prier pour que les baptisés reçoivent l'Esprit Saint.", "Ac 8, 4-17"]] },
      { id: "jaffa", name: "Jaffa", px: [213, 773], side: "left", today: "Jaffa, quartier de Tel-Aviv",
        intro: "Le grand port de Judée. Jonas s'y embarque. Pierre y ressuscite Tabitha.",
        events: [["Jonas prend la fuite", "Il s'embarque pour fuir loin du Seigneur.", "Jon 1, 3"], ["Tabitha relevée", "« Tabitha, lève-toi ! »", "Ac 9, 36-42"]] },
      { id: "jourdain", name: "Le Jourdain", px: [602, 805], side: "right",
        intro: "Le fleuve descend du mont Hermon jusqu'à la mer Morte. Jésus y est baptisé par Jean.",
        events: [["L'entrée en Terre promise", "Le peuple passe à pied sec, derrière l'arche.", "Jos 3"], ["Le baptême de Jésus", "« Celui-ci est mon Fils bien-aimé. »", "Mt 3, 13-17"]],
        link: ["Le chemin du baptême", "/eglise/bapteme/chemin"] },
      { id: "jericho", name: "Jéricho", px: [578, 884], side: "left", today: "250 m sous le niveau de la mer",
        intro: "L'une des plus anciennes villes du monde, dans une oasis de palmiers.",
        events: [["Les murailles tombent", "Après sept tours avec l'arche, les murailles s'écroulent.", "Jos 6"], ["Zachée", "Le collecteur d'impôts monte sur un sycomore pour voir Jésus.", "Lc 19, 1-10"]] },
      { id: "jerusalem", name: "Jérusalem", px: [473, 940], side: "left",
        intro: "La ville de David et du Temple. Jésus y meurt et y ressuscite. L'Église y naît à la Pentecôte.",
        events: [["La Passion et la Résurrection", "La Cène, la croix, le tombeau vide.", "Jn 13-20"], ["La Pentecôte", "L'Esprit Saint descend sur les apôtres.", "Ac 2"]],
        link: ["Voir la carte de Jérusalem", "carte:jerusalem"] },
      { id: "bethleem", name: "Bethléem", px: [448, 991], side: "right",
        intro: "« Maison du pain », la ville de David. Jésus y vient au monde.",
        events: [["La prophétie de Michée", "« De toi sortira celui qui doit gouverner Israël. »", "Mi 5, 1"], ["La naissance de Jésus", "Marie le couche dans une mangeoire.", "Lc 2, 1-20"], ["Les mages", "Des mages venus d'Orient se prosternent devant l'enfant.", "Mt 2, 1-12"]],
        note: "La basilique de la Nativité remonte à l'empereur Constantin, au IVe siècle." },
      { id: "hebron", name: "Hébron", px: [428, 1100], side: "left",
        intro: "Abraham y vit près des chênes de Mambré. Les patriarches y sont enterrés.",
        events: [["Abraham à Mambré", "Abraham y dresse sa tente.", "Gn 13, 18"], ["David sacré roi", "Les hommes de Juda lui donnent l'onction.", "2 S 2, 1-4"]] },
      { id: "mermorte", name: "Mer Morte", px: [562, 1080], side: "right", today: "Environ 435 m sous le niveau de la mer",
        intro: "Le point le plus bas de la Terre. Aucun poisson n'y vit.",
        events: [["Le fleuve qui guérit", "Ézékiel voit une source sortir du Temple et rendre la vie à la mer.", "Ez 47, 1-12"]],
        note: "En 1947, les manuscrits de Qumrân sont découverts sur la rive nord-ouest. Ce sont les plus anciennes copies connues de l'Ancien Testament." },
      { id: "nebo", name: "Mont Nébo", px: [698, 986], side: "right", today: "Jordanie, près de Madaba",
        intro: "Moïse y voit la Terre promise avant de mourir.",
        events: [["Moïse voit le pays", "Le Seigneur lui montre tout le pays.", "Dt 34, 1-5"]],
        link: ["Voir la carte de l'Exode", "carte:exode"] },
      { id: "bersheba", name: "Bershéba", px: [272, 1182], side: "right",
        intro: "La ville du sud. « De Dane à Bershéba » désigne tout le pays.",
        events: [["Le puits du serment", "Abraham y conclut une alliance près d'un puits.", "Gn 21, 22-33"], ["Élie au désert", "Un ange le nourrit et le relève.", "1 R 19, 3-8"]] }
    ]
  },
  {
    id: "ancien-testament", title: "Le monde de l'Ancien Testament", sub: "D'Abraham à l'Exil", era: "Vers 1800 - 500 av. J.-C.",
    img: atlasImg('ancien-testament'), w: 1536, h: 1024, refs: "Gn · 2 R · Dn · Esd",
    desc: "De la Mésopotamie à l'Égypte : le cadre des patriarches, des empires et de l'Exil.",
    intro: "L'histoire d'Israël se joue entre deux grands fleuves, le Tigre et l'Euphrate, et le Nil. Le petit pays de Canaan est le passage obligé entre ces empires.",
    places: [
      { id: "ararat", name: "Mont Ararat", px: [969, 160], side: "right",
        intro: "Les montagnes d'Ararat, où l'arche de Noé s'arrête après le Déluge. L'endroit exact n'est pas connu.",
        events: [["L'arche se pose", "Au septième mois, l'arche s'arrête sur les monts d'Ararat.", "Gn 8, 4"]] },
      { id: "ur", name: "Ur", px: [838, 325], side: "left",
        intro: "La ville d'origine d'Abraham. Avec son père Tèrah, il en part vers Canaan. La plupart des historiens la placent au sud, près de l'embouchure de l'Euphrate. Cette carte montre une autre hypothèse, au nord.",
        events: [["Le départ d'Abraham", "Tèrah, Abraham et Sara quittent Ur pour Canaan.", "Gn 11, 27-31"], ["L'appel de Dieu", "« Pars de ton pays, de ta parenté et de la maison de ton père. »", "Gn 12, 1-4"]] },
      { id: "harane", name: "Harane", px: [738, 393], side: "right",
        intro: "Abraham s'y arrête avec sa famille avant d'entrer en Canaan. Rébecca, puis Rachel et Léa, viennent de cette région.",
        events: [["La halte d'Abraham", "Tèrah meurt à Harane.", "Gn 11, 31-32"], ["Jacob chez Laban", "Jacob y rencontre Rachel au puits.", "Gn 29, 1-14"]] },
      { id: "carkemish", name: "Karkemish", px: [668, 400], side: "left",
        intro: "En 605 av. J.-C., Nabucodonosor y bat le pharaon Néco. L'Égypte perd sa puissance en Canaan.",
        events: [["La bataille", "Le pharaon Néco y est vaincu.", "Jr 46, 2"]] },
      { id: "ninive", name: "Ninive", px: [975, 385], side: "right",
        intro: "La grande capitale de l'Assyrie. Le prophète Jonas y annonce la conversion, et la ville se repent.",
        events: [["Jonas à Ninive", "Les habitants croient en Dieu et jeûnent.", "Jon 3, 1-10"], ["Jérusalem épargnée", "L'armée assyrienne lève le siège de Jérusalem.", "2 R 19, 32-37"]],
        note: "Jésus cite la conversion de Ninive comme un signe (Mt 12, 41)." },
      { id: "babylone", name: "Babylone", px: [1108, 565], side: "left",
        intro: "Capitale de Nabucodonosor. En 587 av. J.-C., il détruit Jérusalem et déporte une grande partie du peuple. L'Exil dure jusqu'à l'édit de Cyrus, en 538.",
        events: [["La tour de Babel", "Les hommes veulent bâtir une tour jusqu'au ciel.", "Gn 11, 1-9"], ["La déportation", "Jérusalem est prise et le Temple brûlé.", "2 R 25"], ["Daniel", "Daniel reste fidèle à Dieu à la cour du roi.", "Dn 1-6"], ["Le retour", "Cyrus permet aux exilés de rebâtir le Temple.", "Esd 1, 1-4"]],
        note: "Le psaume 136 chante la douleur de l'Exil : « Au bord des fleuves de Babylone, nous étions assis et nous pleurions. »" },
      { id: "dura", name: "Plaine de Doura", px: [1135, 532], side: "right",
        intro: "Nabucodonosor y dresse une statue d'or. Trois jeunes Juifs refusent de l'adorer et sortent vivants de la fournaise.",
        events: [["Les trois jeunes gens", "Dans la fournaise, ils chantent la gloire de Dieu.", "Dn 3"]],
        note: "Leur cantique, « Bénissez le Seigneur, toutes les œuvres du Seigneur », se prie le dimanche aux Laudes." },
      { id: "suse", name: "Suse", px: [1312, 543], side: "left",
        intro: "Capitale perse. La reine Esther y sauve son peuple. Néhémie y sert le roi avant de rebâtir les murs de Jérusalem.",
        events: [["La reine Esther", "Esther risque sa vie pour son peuple.", "Est 4-8"], ["Néhémie", "Néhémie obtient du roi la permission de partir.", "Ne 1-2"]] },
      { id: "sidon-tyr", name: "Tyr et Sidon", px: [620, 568], side: "left",
        intro: "Les grands ports phéniciens. Hiram de Tyr fournit le cèdre du Temple. Jézabel, de Sidon, introduit le culte de Baal en Israël.",
        events: [["Le bois du Temple", "Hiram envoie des cèdres du Liban à Salomon.", "1 R 5, 15-26"], ["Jézabel", "Le roi Acab épouse la fille du roi de Sidon.", "1 R 16, 30-33"]] },
      { id: "canaan", name: "Canaan", px: [610, 665], side: "right",
        intro: "La terre promise par Dieu à Abraham et à sa descendance.",
        events: [["La promesse", "« Je te donnerai tout le pays de Canaan. »", "Gn 17, 8"]],
        link: ["Voir la carte de la Terre sainte", "carte:terre-sainte"] },
      { id: "sinai", name: "Mont Sinaï", px: [546, 870], side: "right",
        intro: "Appelé aussi Horeb. Dieu s'y révèle à Moïse et donne la Loi à son peuple. Élie y entend Dieu dans le murmure d'une brise légère.",
        events: [["Le buisson ardent", "« Je suis qui je suis. »", "Ex 3, 1-14"], ["Les dix commandements", "Dieu conclut l'Alliance avec Israël.", "Ex 19-20"], ["Élie à l'Horeb", "Dieu se manifeste dans le murmure d'une brise légère.", "1 R 19, 8-13"]],
        link: ["Voir la carte de l'Exode", "carte:exode"] },
      { id: "etsion", name: "Èsion-Guéber", px: [627, 838], side: "right",
        intro: "Port sur la mer Rouge. Salomon y construit une flotte de navires.",
        events: [["La flotte de Salomon", "Ses navires partent vers Ophir chercher de l'or.", "1 R 9, 26-28"]] },
      { id: "egypte", name: "Égypte", px: [440, 800], side: "left",
        intro: "Joseph y est vendu comme esclave, puis devient intendant du pays. Jacob et ses fils s'y installent. Plus tard, leurs descendants y sont réduits en esclavage.",
        events: [["Joseph", "Joseph interprète les songes de Pharaon.", "Gn 41"], ["L'esclavage", "Le nouveau roi opprime les fils d'Israël.", "Ex 1, 8-14"], ["La fuite de la Sainte Famille", "Joseph, Marie et l'enfant s'y réfugient.", "Mt 2, 13-15"]] },
      { id: "caphtor", name: "Caphtor (Crète)", px: [140, 505], side: "right",
        intro: "La Bible nomme Caphtor l'île de Crète. Les Philistins en seraient venus.",
        events: [["L'origine des Philistins", "« N'ai-je pas fait monter les Philistins de Caphtor ? »", "Am 9, 7"]] }
    ]
  },
  {
    id: "exode", title: "L'Exode et l'entrée en Canaan", sub: "De l'Égypte à Jéricho", era: "XIIIe s. av. J.-C.",
    img: atlasImg('exode'), w: 1199, h: 1312, refs: "Ex · Nb · Dt · Jos",
    desc: "Quarante ans au désert, de la sortie d'Égypte au passage du Jourdain.",
    intro: "Le tracé montre un itinéraire possible. Les spécialistes discutent encore de plusieurs étapes, dont l'emplacement du mont Sinaï.",
    places: [
      { id: "ramses", name: "Ramsès", px: [282, 515], side: "left", intro: "Le point de départ. Après la dixième plaie, le peuple quitte l'Égypte de nuit.", events: [["La Pâque", "Le sang de l'agneau sur les portes, puis le départ.", "Ex 12"], ["Le départ", "Les fils d'Israël partent de Ramsès.", "Nb 33, 3-5"]], note: "La Pâque juive annonce la Pâque du Christ, « notre agneau pascal » (1 Co 5, 7)." },
      { id: "souccoth", name: "Souccoth", px: [330, 609], side: "right", intro: "Le premier campement. Le Seigneur guide son peuple.", events: [["La colonne de nuée et de feu", "Le jour une colonne de nuée, la nuit une colonne de feu.", "Ex 13, 20-22"]] },
      { id: "mer-rouge", name: "Passage de la mer", px: [387, 680], side: "right", intro: "Près de Pi-Hahiroth, le peuple traverse la mer à pied sec. L'armée de Pharaon est engloutie.", events: [["La mer s'ouvre", "Les eaux forment une muraille à droite et à gauche.", "Ex 14"], ["Le cantique de Moïse", "« Je chanterai pour le Seigneur ! »", "Ex 15, 1-18"]], note: "Ce récit est lu chaque année à la veillée pascale. Il annonce le baptême (CEC § 1221).", link: ["Le chemin du baptême", "/eglise/bapteme/chemin"] },
      { id: "mara", name: "Mara", px: [466, 817], side: "right", intro: "L'eau est amère. Moïse y jette un bois et l'eau devient douce.", events: [["L'eau adoucie", "« C'est moi, le Seigneur, qui te guéris. »", "Ex 15, 23-26"]] },
      { id: "elim", name: "Élim", px: [490, 853], side: "right", intro: "Une oasis avec douze sources et soixante-dix palmiers.", events: [["Le repos", "Le peuple campe près des eaux.", "Ex 15, 27"]] },
      { id: "sin", name: "Désert de Sine", px: [564, 930], side: "right", intro: "Le peuple a faim. Dieu donne la manne et les cailles.", events: [["La manne", "« C'est le pain que le Seigneur vous donne à manger. »", "Ex 16"]], note: "Jésus se présente comme le vrai pain venu du ciel (Jn 6, 31-35)." },
      { id: "rephidim", name: "Rephidim", px: [607, 970], side: "left", intro: "L'eau jaillit du rocher. Israël y combat Amalec pendant que Moïse prie les bras levés.", events: [["L'eau du rocher", "Moïse frappe le rocher.", "Ex 17, 1-7"], ["La prière de Moïse", "Tant qu'il lève les bras, Israël l'emporte.", "Ex 17, 8-16"]] },
      { id: "sinai", name: "Mont Sinaï", px: [671, 1026], side: "right", intro: "Appelé aussi Horeb. La tradition le situe au Djebel Moussa. Dieu y donne les dix commandements et conclut l'Alliance.", events: [["Les dix commandements", "« Je suis le Seigneur ton Dieu. »", "Ex 20, 1-17"], ["Le veau d'or", "Le peuple se fabrique une idole. Moïse intercède.", "Ex 32"]], note: "Le monastère Sainte-Catherine, au pied du Djebel Moussa, est habité par des moines depuis le VIe siècle." },
      { id: "desert-sinai", name: "Désert du Sinaï", px: [724, 964], side: "right", intro: "Le peuple y construit la Demeure, la tente de la Rencontre, et l'arche de l'Alliance.", events: [["La Demeure", "Dieu habite au milieu de son peuple.", "Ex 25-31"]] },
      { id: "camps", name: "Camps du désert", px: [762, 828], side: "right", intro: "Moïse ne peut plus porter seul le peuple. Dieu donne son Esprit à soixante-dix anciens.", events: [["Les soixante-dix anciens", "L'Esprit repose sur eux.", "Nb 11, 16-25"]] },
      { id: "etsion", name: "Èsion-Guéber", px: [874, 722], side: "right", intro: "Une étape au nord du golfe d'Aqaba.", events: [["Les étapes", "Le peuple campe à Èsion-Guéber.", "Nb 33, 35-36"]] },
      { id: "kadesh", name: "Cadès-Barnéa", px: [711, 511], side: "left", intro: "Moïse y envoie des espions en Canaan. Le peuple a peur et se révolte. Il reste alors longtemps au désert.", events: [["Les espions", "Ils rapportent une grappe de raisin portée à deux.", "Nb 13"], ["La révolte", "Le peuple refuse d'entrer dans le pays.", "Nb 14"]] },
      { id: "desert-est", name: "Contournement d'Édom", px: [1047, 648], side: "left", intro: "Édom refuse le passage. Israël fait un détour par le désert.", events: [["Le refus d'Édom", "« Tu ne passeras pas chez moi. »", "Nb 20, 14-21"], ["Le serpent de bronze", "Celui qui regarde le serpent reste en vie.", "Nb 21, 4-9"]], note: "Jésus reprend cette image : « Il faut que le Fils de l'homme soit élevé » (Jn 3, 14)." },
      { id: "arnon", name: "L'Arnon", px: [1050, 352], side: "left", intro: "Israël passe le torrent de l'Arnon et bat le roi amorite Sihone.", events: [["La victoire sur Sihone", "Israël prend possession du pays.", "Dt 2, 24-37"]] },
      { id: "nebo", name: "Mont Nébo", px: [1012, 222], side: "right", intro: "Moïse y voit la Terre promise et meurt. Il n'y entre pas.", events: [["Le regard de Moïse", "Le Seigneur lui montre tout le pays.", "Dt 34, 1-5"]] },
      { id: "moab", name: "Steppes de Moab", px: [955, 300], side: "left", intro: "Dernier camp avant le Jourdain. Moïse y prononce ses grands discours, le Deutéronome.", events: [["« Écoute, Israël »", "« Tu aimeras le Seigneur ton Dieu de tout ton cœur. »", "Dt 6, 4-5"]] },
      { id: "jourdain", name: "Le Jourdain", px: [925, 205], side: "right", intro: "Le peuple traverse le fleuve à pied sec. Douze pierres sont dressées à Guilgal en mémoire.", events: [["Le passage", "Les eaux s'arrêtent devant l'arche.", "Jos 3, 1-5, 1"]] },
      { id: "jericho", name: "Jéricho", px: [889, 231], side: "left", intro: "La première ville prise en Terre promise.", events: [["Les murailles tombent", "Après sept tours avec l'arche.", "Jos 6"]] }
    ]
  },
  {
    id: "douze-tribus", title: "Les douze tribus", sub: "Le partage du pays", era: "Après Josué",
    img: atlasImg('douze-tribus'), w: 1024, h: 1536, refs: "Jos 13-19 · Gn 49",
    desc: "Le territoire donné à chaque tribu, descendante des fils de Jacob.",
    intro: "Josué partage le pays entre les tribus. Lévi ne reçoit pas de territoire : sa part, c'est le Seigneur. Joseph compte pour deux tribus, Éphraïm et Manassé.",
    places: [
      { id: "dane-n", name: "Dane", px: [655, 187], side: "right", intro: "La tribu de Dane quitte son premier territoire près de la mer et s'installe tout au nord, à Laïsh, qu'elle renomme Dane.", events: [["La migration", "Les Danites prennent Laïsh.", "Jg 18"]] },
      { id: "nephtali", name: "Nephtali", px: [512, 330], side: "right", intro: "Le territoire à l'ouest du lac de Galilée. Isaïe annonce qu'une grande lumière s'y lèvera.", events: [["La lumière", "« Le peuple qui marchait dans les ténèbres a vu une grande lumière. »", "Is 8, 23-9, 1"], ["Accompli en Jésus", "Jésus s'installe à Capharnaüm.", "Mt 4, 12-16"]] },
      { id: "asher", name: "Asher", px: [412, 330], side: "left", intro: "La plaine côtière du nord, jusqu'à Tyr. La prophétesse Anne, au Temple, est de cette tribu.", events: [["Anne la prophétesse", "Elle parle de l'enfant à tous ceux qui attendaient.", "Lc 2, 36-38"]] },
      { id: "zabulon", name: "Zabulon", px: [430, 512], side: "left", intro: "Les collines de Basse Galilée, où se trouve Nazareth.", events: [["La bénédiction de Jacob", "« Zabulon habitera au bord de la mer. »", "Gn 49, 13"]] },
      { id: "issakar", name: "Issakar", px: [530, 555], side: "right", intro: "La fertile vallée de Yizréel, au pied du mont Tabor.", events: [["La bénédiction de Jacob", "Issakar, un âne robuste.", "Gn 49, 14-15"]] },
      { id: "manasse", name: "Manassé", px: [365, 666], side: "left", intro: "Fils de Joseph. Sa tribu reçoit deux territoires, des deux côtés du Jourdain.", events: [["La bénédiction de Jacob", "Jacob bénit les deux fils de Joseph.", "Gn 48"]] },
      { id: "ephraim", name: "Éphraïm", px: [445, 826], side: "right", intro: "Fils de Joseph. Son territoire abrite Silo, où repose l'arche, et Béthel.", events: [["Silo", "L'arche et la tente de la Rencontre sont installées à Silo.", "Jos 18, 1"], ["Samuel à Silo", "Le jeune Samuel entend l'appel de Dieu.", "1 S 3"]] },
      { id: "dane-s", name: "Dane (premier territoire)", px: [258, 880], side: "left", intro: "Le premier territoire de Dane, près de la côte. Samson est de cette tribu.", events: [["Samson", "Il naît à Soreä, en Dane.", "Jg 13, 2-5"]] },
      { id: "benjamin", name: "Benjamin", px: [455, 925], side: "right", intro: "Une petite tribu au cœur du pays, avec Jérusalem à sa frontière. Le roi Saül et saint Paul en sont issus.", events: [["Le roi Saül", "Le premier roi d'Israël.", "1 S 9, 1-2"], ["Saint Paul", "« De la tribu de Benjamin. »", "Ph 3, 5"]] },
      { id: "juda", name: "Juda", px: [395, 1098], side: "left", intro: "La plus grande tribu du sud, avec Bethléem et Hébron. David en est issu, et Jésus, « le lion de la tribu de Juda ».", events: [["La bénédiction de Jacob", "« Le sceptre ne s'écartera pas de Juda. »", "Gn 49, 8-12"], ["Le lion de Juda", "Le Christ vainqueur.", "Ap 5, 5"]] },
      { id: "simeon", name: "Siméon", px: [215, 1262], side: "right", intro: "Son territoire se trouve à l'intérieur de celui de Juda, dans le Néguev, autour de Bershéba.", events: [["Le partage", "Siméon reçoit des villes au milieu de Juda.", "Jos 19, 1-9"]] },
      { id: "gad", name: "Gad", px: [690, 822], side: "right", intro: "À l'est du Jourdain, dans le pays de Galaad, une terre de pâturages.", events: [["Le choix de Gad et Ruben", "Ils demandent les terres à l'est du Jourdain pour leurs troupeaux.", "Nb 32"]] },
      { id: "ruben", name: "Ruben", px: [707, 1025], side: "right", intro: "Le fils aîné de Jacob. Sa tribu s'installe à l'est de la mer Morte, près du mont Nébo.", events: [["La bénédiction de Jacob", "« Ruben, mon premier-né. »", "Gn 49, 3-4"]] }
    ]
  },
  {
    id: "david-salomon", title: "Le royaume de David et Salomon", sub: "L'âge d'or d'Israël", era: "Vers 1010 - 930 av. J.-C.",
    img: atlasImg('david-salomon'), w: 1024, h: 1536, refs: "1 S · 2 S · 1 R 1-11",
    desc: "Saül, puis David et Salomon : le royaume à son plus grand.",
    intro: "Saül est le premier roi. David unit les tribus et fait de Jérusalem sa capitale. Salomon y bâtit le Temple. À sa mort, le royaume se divise en deux.",
    places: [
      { id: "jerusalem", name: "Jérusalem", px: [447, 735], side: "left", intro: "David prend la ville aux Jébuséens et y fait monter l'arche. Salomon y bâtit le Temple.", events: [["La prise de la ville", "David s'installe dans la citadelle de Sion.", "2 S 5, 6-10"], ["L'arche à Jérusalem", "David danse devant l'arche.", "2 S 6"], ["Le Temple", "Salomon bâtit la maison du Seigneur.", "1 R 6"]], link: ["Voir la carte de Jérusalem", "carte:jerusalem"] },
      { id: "bethleem", name: "Bethléem", px: [530, 760], side: "right", intro: "La ville natale de David, où Samuel lui donne l'onction.", events: [["L'onction de David", "Le plus jeune des fils de Jessé est choisi.", "1 S 16, 1-13"]] },
      { id: "hebron", name: "Hébron", px: [432, 826], side: "left", intro: "David y règne sept ans sur Juda avant de régner sur tout Israël.", events: [["David roi", "Les anciens d'Israël viennent le trouver à Hébron.", "2 S 5, 1-5"]] },
      { id: "silo", name: "Silo", px: [512, 640], side: "right", intro: "Le sanctuaire où repose l'arche avant David. Anne y prie pour avoir un fils, Samuel.", events: [["La prière d'Anne", "Le Seigneur lui donne un fils.", "1 S 1"]] },
      { id: "guibea", name: "Guibéa", px: [530, 715], side: "right", intro: "La ville du roi Saül, de la tribu de Benjamin.", events: [["Saül roi", "Saül rentre chez lui à Guibéa.", "1 S 10, 26"]] },
      { id: "dane", name: "Dane", px: [622, 213], side: "right", intro: "La ville la plus au nord du royaume.", events: [["De Dane à Bershéba", "Tout Israël, du nord au sud.", "1 R 5, 5"]] },
      { id: "tyr", name: "Tyr", px: [430, 226], side: "left", intro: "Hiram, roi de Tyr, ami de David et de Salomon, fournit le cèdre et les artisans du Temple.", events: [["L'alliance avec Hiram", "Hiram envoie des cèdres du Liban.", "1 R 5, 15-26"]] },
      { id: "etsion", name: "Èsion-Guéber", px: [405, 1425], side: "right", intro: "Le port de Salomon sur la mer Rouge. La reine de Saba vient le voir, attirée par sa sagesse.", events: [["La flotte", "Les navires partent vers Ophir.", "1 R 9, 26-28"], ["La reine de Saba", "Elle met Salomon à l'épreuve par des énigmes.", "1 R 10, 1-13"]] }
    ]
  },
  {
    id: "assyrie", title: "L'empire assyrien", sub: "La chute du royaume du Nord", era: "721 av. J.-C.",
    img: atlasImg('assyrie'), w: 1536, h: 1024, refs: "2 R 17-19 · Is · Jon",
    desc: "L'Assyrie prend Samarie et déporte le royaume d'Israël.",
    intro: "En 721 av. J.-C., l'Assyrie prend Samarie. Le royaume du Nord disparaît. Juda résiste encore, avec le roi Ézékias et le prophète Isaïe.",
    places: [
      { id: "ninive", name: "Ninive", px: [848, 475], side: "right", intro: "La capitale de l'Assyrie, détruite en 612 av. J.-C.", events: [["Jonas", "Ninive se convertit à la parole de Jonas.", "Jon 3"], ["La chute", "Le prophète Nahoum annonce sa ruine.", "Na 3"]] },
      { id: "assour", name: "Assour", px: [806, 495], side: "left", intro: "La première capitale de l'Assyrie, sur le Tigre.", events: [] },
      { id: "samarie", name: "Samarie", px: [566, 590], side: "left", intro: "Après trois ans de siège, la ville tombe. Les habitants sont déportés en Assyrie.", events: [["La chute de Samarie", "Le roi d'Assyrie déporte Israël.", "2 R 17, 1-6"], ["Pourquoi ?", "Le peuple a abandonné l'Alliance.", "2 R 17, 7-23"]] },
      { id: "jerusalem", name: "Jérusalem", px: [563, 644], side: "left", intro: "En 701 av. J.-C., Sennakérib assiège Jérusalem. Le roi Ézékias prie et la ville est épargnée.", events: [["La prière d'Ézékias", "« Sauve-nous de sa main. »", "2 R 19, 14-19"], ["La délivrance", "L'armée assyrienne se retire.", "2 R 19, 32-37"]] },
      { id: "babylone", name: "Babylone", px: [890, 628], side: "right", intro: "Encore soumise à l'Assyrie. Elle prendra sa place en 612 av. J.-C.", events: [] },
      { id: "karkemish", name: "Karkemish", px: [645, 475], side: "left", intro: "Une ville sur l'Euphrate, à la frontière nord-ouest de l'empire.", events: [] }
    ]
  },
  {
    id: "empire-romain", title: "L'empire romain", sub: "À la naissance du Christ", era: "Ier siècle",
    img: atlasImg('empire-romain'), w: 1536, h: 1024, refs: "Lc 2, 1 · Ac",
    desc: "Le monde où naît Jésus et où l'Évangile se répand.",
    intro: "Jésus naît sous l'empereur Auguste. La paix romaine, les routes et la langue grecque permettent à l'Évangile de se répandre en une génération autour de la Méditerranée.",
    places: [
      { id: "rome", name: "Rome", px: [535, 388], side: "left", intro: "La capitale de l'empire. Pierre et Paul y meurent martyrs sous Néron.", events: [["L'édit d'Auguste", "Le recensement qui conduit Joseph et Marie à Bethléem.", "Lc 2, 1"], ["Paul à Rome", "Paul annonce le Royaume pendant deux ans.", "Ac 28, 16-31"]], note: "La basilique Saint-Pierre est construite au-dessus de la tombe de l'apôtre." },
      { id: "jerusalem", name: "Jérusalem", px: [1043, 660], side: "left", intro: "Au temps de Jésus, la Judée est gouvernée par un préfet romain, Ponce Pilate.", events: [["Jésus devant Pilate", "« Mon royaume n'est pas de ce monde. »", "Jn 18, 28-40"]], link: ["Voir la carte de Jérusalem", "carte:jerusalem"] },
      { id: "antioche", name: "Antioche", px: [1046, 527], side: "right", intro: "La troisième ville de l'empire. Les disciples y reçoivent pour la première fois le nom de chrétiens.", events: [["Le nom de chrétiens", "C'est à Antioche qu'on les appelle ainsi.", "Ac 11, 26"]] },
      { id: "alexandrie", name: "Alexandrie", px: [918, 683], side: "left", intro: "Grande ville juive et grecque. La Bible hébraïque y est traduite en grec, la Septante.", events: [["Apollos", "Un Juif d'Alexandrie, éloquent dans les Écritures.", "Ac 18, 24"]] },
      { id: "ephese", name: "Éphèse", px: [871, 490], side: "right", intro: "Paul y passe plus de deux ans. La tradition y place la fin de la vie de saint Jean et de la Vierge Marie.", events: [["Paul à Éphèse", "La Parole du Seigneur se répand.", "Ac 19"]] },
      { id: "athenes", name: "Athènes", px: [783, 481], side: "left", intro: "La ville des philosophes. Paul y parle du « Dieu inconnu ».", events: [["L'Aréopage", "« Ce que vous vénérez sans le connaître, je viens vous l'annoncer. »", "Ac 17, 22-34"]] },
      { id: "carthage", name: "Carthage", px: [457, 515], side: "right", intro: "Grande ville d'Afrique du Nord, terre de saint Cyprien et de saint Augustin.", events: [] }
    ]
  },
  {
    id: "nouveau-testament", title: "La Terre sainte au temps de Jésus", sub: "Les lieux des évangiles", era: "Ier siècle",
    img: atlasImg('nouveau-testament'), w: 1024, h: 1536, refs: "Mt · Mc · Lc · Jn",
    desc: "Galilée, Samarie, Judée : là où Jésus a vécu, enseigné et guéri.",
    intro: "Jésus passe la plus grande partie de sa vie publique en Galilée, autour du lac. Il monte à Jérusalem pour les fêtes, et pour sa Passion.",
    places: [
      { id: "tyr", name: "Tyr et Sidon", px: [450, 313], side: "left", intro: "Jésus se rend dans cette région païenne.", events: [["La Cananéenne", "« Femme, grande est ta foi ! »", "Mt 15, 21-28"], ["Un reproche", "Jésus compare les villes de Galilée à Tyr et Sidon.", "Mt 11, 20-22"]] },
      { id: "cesaree-philippe", name: "Césarée-de-Philippe", px: [655, 357], side: "right", intro: "Au pied du mont Hermon. Pierre y reconnaît Jésus comme le Christ. Jésus lui confie les clés du Royaume.", events: [["La confession de Pierre", "« Tu es le Christ, le Fils du Dieu vivant. »", "Mt 16, 13-16"], ["« Tu es Pierre »", "« Sur cette pierre je bâtirai mon Église. »", "Mt 16, 17-20"], ["L'annonce de la Passion", "Jésus annonce sa mort et sa résurrection.", "Mt 16, 21-28"]], note: "Ce passage fonde la mission du pape, successeur de Pierre (CEC § 881)." },
      { id: "galilee", name: "La Galilée", px: [527, 440], side: "left", intro: "La région de Jésus. Il y passe la plus grande partie de sa vie publique. Onze des douze apôtres en viennent.", events: [["Le Sermon sur la montagne", "« Heureux les pauvres de cœur. »", "Mt 5-7"], ["L'envoi des Douze", "Jésus appelle et envoie les apôtres.", "Mc 3, 13-19"], ["L'envoi en mission", "« De toutes les nations faites des disciples. »", "Mt 28, 16-20"]] },
      { id: "capharnaum", name: "Capharnaüm", px: [603, 490], side: "left", intro: "La ville de Pierre, où Jésus s'installe. Il y fait de nombreux miracles.", events: [["Le paralysé", "On le descend par le toit.", "Mc 2, 1-12"], ["L'appel de Matthieu", "« Suis-moi. »", "Mt 9, 9"], ["Le pain de vie", "« Je suis le pain vivant descendu du ciel. »", "Jn 6, 22-69"]], note: "Les ruines de la synagogue et de la maison de Pierre se visitent encore." },
      { id: "bethsaide", name: "Bethsaïde", px: [637, 492], side: "right", intro: "La ville de Pierre, André et Philippe. La multiplication des pains a lieu tout près.", events: [["La multiplication des pains", "Cinq pains et deux poissons pour cinq mille hommes.", "Lc 9, 10-17"], ["L'aveugle guéri", "Jésus lui impose les mains deux fois.", "Mc 8, 22-26"]] },
      { id: "magdala", name: "Magdala", px: [577, 527], side: "left", intro: "La ville de Marie Madeleine, premier témoin de la Résurrection.", events: [["Marie Madeleine", "Jésus ressuscité lui apparaît en premier.", "Mc 16, 9"]], note: "Saint Thomas d'Aquin l'appelle « l'apôtre des apôtres ». Sa fête est le 22 juillet." },
      { id: "lac", name: "Mer de Galilée", px: [622, 540], side: "right", intro: "Appelée aussi lac de Tibériade ou de Génésareth. Jésus y enseigne depuis une barque.", events: [["La pêche miraculeuse", "« Avance au large. »", "Lc 5, 1-11"], ["La tempête apaisée", "Jésus menace le vent.", "Lc 8, 22-25"], ["Jésus marche sur la mer", "« Confiance ! c'est moi. »", "Mt 14, 22-33"], ["Au bord du lac", "Le Ressuscité prépare le repas.", "Jn 21"]] },
      { id: "cana", name: "Cana", px: [492, 553], side: "left", intro: "Le premier signe de Jésus, à la demande de Marie.", events: [["Les noces de Cana", "« Tout ce qu'il vous dira, faites-le. »", "Jn 2, 1-11"], ["Le fils du fonctionnaire", "Jésus le guérit à distance.", "Jn 4, 46-54"]] },
      { id: "nazareth", name: "Nazareth", px: [496, 603], side: "left", intro: "Le village de l'Annonciation et de l'enfance de Jésus.", events: [["L'Annonciation", "« Je suis la servante du Seigneur. »", "Lc 1, 26-38"], ["La vie cachée", "Jésus leur était soumis.", "Lc 2, 51-52"], ["À la synagogue", "« Aujourd'hui s'accomplit ce passage de l'Écriture. »", "Lc 4, 16-30"]] },
      { id: "tabor", name: "Mont Tabor", px: [517, 620], side: "right", intro: "La tradition y situe la Transfiguration depuis le IVe siècle. D'autres proposent le mont Hermon.", events: [["La Transfiguration", "« Celui-ci est mon Fils bien-aimé : écoutez-le ! »", "Mt 17, 1-9"]], note: "L'Église fête la Transfiguration le 6 août." },
      { id: "naim", name: "Naïm", px: [502, 652], side: "right", intro: "Jésus y rend la vie au fils unique d'une veuve.", events: [["Le fils de la veuve", "« Jeune homme, je te l'ordonne, lève-toi. »", "Lc 7, 11-17"]] },
      { id: "sykar", name: "Sykar", px: [455, 815], side: "left", intro: "Au puits de Jacob, Jésus parle avec une femme de Samarie.", events: [["La Samaritaine", "« Donne-moi à boire. »", "Jn 4, 1-42"]] },
      { id: "cesaree", name: "Césarée", px: [300, 692], side: "left", intro: "Le port romain, siège du préfet. Pierre y baptise le centurion Corneille, premier païen.", events: [["Corneille", "L'Esprit Saint descend sur les païens.", "Ac 10"]] },
      { id: "jericho", name: "Jéricho", px: [553, 953], side: "left", intro: "La dernière étape avant de monter à Jérusalem.", events: [["L'aveugle", "« Seigneur, que je retrouve la vue ! »", "Lc 18, 35-43"], ["Zachée", "« Aujourd'hui, le salut est arrivé pour cette maison. »", "Lc 19, 1-10"]] },
      { id: "bethanie-jourdain", name: "Béthanie-au-delà-du-Jourdain", px: [590, 945], side: "right", intro: "Le lieu où Jean baptise. Jésus y reçoit le baptême.", events: [["« Voici l'Agneau de Dieu »", "Jean désigne Jésus.", "Jn 1, 28-34"], ["Le baptême de Jésus", "L'Esprit descend comme une colombe.", "Mt 3, 13-17"]], link: ["Le chemin du baptême", "/eglise/bapteme/chemin"] },
      { id: "desert", name: "Désert de Judée", px: [528, 1060], side: "right", intro: "Jean-Baptiste y prêche. Jésus y jeûne quarante jours.", events: [["Jean-Baptiste", "« Préparez le chemin du Seigneur. »", "Mt 3, 1-4"], ["La tentation", "« L'homme ne vit pas seulement de pain. »", "Mt 4, 1-11"]], note: "Le Carême, quarante jours, rappelle ce jeûne du Christ." },
      { id: "emmaus", name: "Emmaüs", px: [405, 980], side: "left", intro: "Le soir de Pâques, deux disciples reconnaissent Jésus à la fraction du pain.", events: [["Les disciples d'Emmaüs", "« Reste avec nous. »", "Lc 24, 13-35"]] },
      { id: "bethphage", name: "Bethphagé", px: [437, 1012], side: "left", intro: "Jésus y prend un ânon pour entrer à Jérusalem.", events: [["Les Rameaux", "« Hosanna au fils de David ! »", "Mt 21, 1-11"]] },
      { id: "bethleem", name: "Bethléem", px: [420, 1040], side: "left", intro: "La ville de la Nativité.", events: [["La naissance", "Il est couché dans une mangeoire.", "Lc 2, 1-7"], ["Les bergers", "« Un Sauveur vous est né. »", "Lc 2, 8-20"], ["Les mages", "L'étoile les conduit.", "Mt 2, 1-12"], ["Les saints Innocents", "Hérode fait tuer les enfants.", "Mt 2, 16-18"]] },
      { id: "bethanie", name: "Béthanie", px: [470, 1046], side: "right", intro: "La maison de Marthe, Marie et Lazare, les amis de Jésus.", events: [["Marthe et Marie", "« Marie a choisi la meilleure part. »", "Lc 10, 38-42"], ["Lazare", "« Je suis la résurrection et la vie. »", "Jn 11, 1-44"], ["L'onction", "Marie verse un parfum sur les pieds de Jésus.", "Jn 12, 1-8"]] }
    ]
  },
  {
    id: "jerusalem", title: "Jérusalem au temps de Jésus", sub: "La Ville sainte", era: "Ier siècle",
    img: atlasImg('jerusalem'), w: 1024, h: 1536, refs: "Jn 13-20 · Ac 1-7",
    desc: "Le Temple, le Cénacle, le Golgotha : les lieux de la Passion et de la Résurrection.",
    intro: "Une ville d'environ 30 000 habitants, dominée par le Temple d'Hérode. Jésus y vit sa Passion, sa mort et sa résurrection.",
    places: [
      { id: "golgotha", name: "Golgotha et le tombeau", px: [515, 478], side: "right", intro: "Jésus est crucifié hors de la ville, puis mis au tombeau dans un jardin tout proche.", events: [["La crucifixion", "Le lieu dit du Crâne.", "Mt 27, 33-37"], ["La mise au tombeau", "Un tombeau neuf, dans un jardin.", "Jn 19, 38-42"], ["Le matin de Pâques", "Jésus ressuscité apparaît à Marie Madeleine.", "Jn 20, 1-18"]], note: "Depuis le IVe siècle, l'Église vénère le Golgotha et le tombeau dans la basilique du Saint-Sépulcre. Le « Tombeau du Jardin », plus au nord, est une identification du XIXe siècle. Les archéologues le datent de bien avant Jésus." },
      { id: "antonia", name: "Forteresse Antonia", px: [576, 618], side: "left", intro: "La forteresse romaine près du Temple. La tradition y situe le procès devant Pilate, point de départ du chemin de croix.", events: [["Jésus devant Pilate", "« Voici l'homme. »", "Jn 18, 28-19, 16"], ["Paul arrêté", "Paul raconte sa conversion à la foule.", "Ac 21, 31-22, 21"]], note: "La Via Dolorosa et ses quatorze stations partent de ce quartier." },
      { id: "bethesda", name: "Piscine de Bethzatha", px: [708, 572], side: "right", intro: "Une piscine à cinq colonnades, retrouvée par les archéologues près de l'église Sainte-Anne.", events: [["Le paralysé guéri", "« Lève-toi, prends ton brancard, et marche. »", "Jn 5, 1-9"]] },
      { id: "temple", name: "Le Temple", px: [651, 757], side: "right", intro: "Le Temple rebâti et agrandi par Hérode, centre de la vie d'Israël. Il est détruit par les Romains en 70.", events: [["Zacharie", "L'ange annonce la naissance de Jean-Baptiste.", "Lc 1, 5-25"], ["La Présentation", "Siméon reconnaît l'enfant.", "Lc 2, 22-38"], ["Jésus à douze ans", "« Je dois être chez mon Père. »", "Lc 2, 41-50"], ["Les vendeurs chassés", "« Ne faites pas de la maison de mon Père une maison de commerce. »", "Jn 2, 13-17"], ["Le voile déchiré", "À la mort de Jésus.", "Mt 27, 51"]], note: "La tradition situe sur ce mont, le Moriah, le sacrifice d'Abraham (Gn 22 ; 2 Ch 3, 1)." },
      { id: "portique", name: "Portique de Salomon", px: [760, 790], side: "right", intro: "Une galerie couverte du Temple. Jésus y enseigne. Les premiers chrétiens s'y réunissent.", events: [["« Le Père et moi, nous sommes UN »", "Les Juifs veulent le lapider.", "Jn 10, 22-39"], ["La Belle-Porte", "Pierre et Jean guérissent un infirme.", "Ac 3, 1-26"]] },
      { id: "gethsemani", name: "Gethsémani et mont des Oliviers", px: [946, 790], side: "left", intro: "Jésus y prie la nuit avant sa mort et y est arrêté. Il monte au ciel depuis le mont des Oliviers.", events: [["L'agonie", "« Que ta volonté soit faite. »", "Mt 26, 36-46"], ["L'arrestation", "Judas le livre par un baiser.", "Lc 22, 47-54"], ["Le discours sur la fin", "Jésus annonce la ruine du Temple.", "Mt 24, 1-3"], ["L'Ascension", "Il est élevé au ciel sous leurs yeux.", "Ac 1, 9-12"]], note: "La basilique de l'Agonie garde le rocher où, selon la tradition, Jésus a prié." },
      { id: "gihon", name: "Source du Guihone", px: [742, 1032], side: "left", intro: "La source de la ville. Salomon y reçoit l'onction royale. Ézékias fait creuser un tunnel pour amener l'eau dans la ville.", events: [["Salomon roi", "Le prêtre Sadoc lui donne l'onction.", "1 R 1, 38-40"], ["Le tunnel d'Ézékias", "L'eau est conduite dans la ville.", "2 Ch 32, 30"]] },
      { id: "porte-eaux", name: "Porte des Eaux", px: [727, 1236], side: "left", intro: "Après l'Exil, le prêtre Esdras y lit la Loi devant tout le peuple.", events: [["La lecture de la Loi", "Le peuple pleure en écoutant.", "Ne 8, 1-12"]] },
      { id: "hinnom", name: "Vallée de la Géhenne", px: [493, 1218], side: "right", intro: "La vallée de Hinnom, où des rois idolâtres sacrifiaient des enfants. Son nom, la Géhenne, devient une image de l'enfer.", events: [["Josias purifie la vallée", "Il rend le lieu impur.", "2 R 23, 10"]] },
      { id: "caiphe", name: "Maison de Caïphe", px: [459, 1081], side: "left", intro: "Jésus comparaît devant le grand prêtre. Pierre le renie trois fois.", events: [["Jésus devant Caïphe", "« Es-tu le Christ ? »", "Mt 26, 57-68"], ["Le reniement de Pierre", "Le coq chante.", "Mt 26, 69-75"]], note: "L'église Saint-Pierre-en-Gallicante rappelle les larmes de Pierre." },
      { id: "cenacle", name: "Le Cénacle", px: [382, 1110], side: "left", intro: "La chambre haute. Jésus y institue l'Eucharistie et le sacerdoce. L'Esprit Saint y descend à la Pentecôte.", events: [["La dernière Cène", "« Ceci est mon corps. »", "Mt 26, 20-30"], ["Le lavement des pieds", "« Vous aussi, vous devez vous laver les pieds les uns aux autres. »", "Jn 13, 1-17"], ["La Pentecôte", "Ils furent tous remplis d'Esprit Saint.", "Ac 2, 1-4"]], note: "Le Jeudi saint, l'Église fait mémoire de l'institution de l'Eucharistie." },
      { id: "herode", name: "Palais d'Hérode", px: [399, 942], side: "left", intro: "Le palais du roi, à l'ouest de la ville. Jésus y comparaît devant Hérode Antipas.", events: [["Jésus devant Hérode", "Hérode le traite avec mépris.", "Lc 23, 7-11"]] },
      { id: "emmaus", name: "Chemin d'Emmaüs", px: [110, 867], side: "right", intro: "La route vers l'ouest. Le soir de Pâques, deux disciples y marchent avec Jésus sans le reconnaître.", events: [["« Reste avec nous »", "Ils le reconnaissent à la fraction du pain.", "Lc 24, 13-35"]] }
    ]
  },
  {
    id: "paul", title: "Les voyages de saint Paul", sub: "L'Évangile jusqu'à Rome", era: "Vers 46 - 62",
    img: atlasImg('paul'), w: 1536, h: 1024, refs: "Ac 9-28 · Lettres",
    desc: "Trois voyages missionnaires, puis le voyage vers Rome.",
    intro: "En une quinzaine d'années, Paul parcourt plus de 15 000 km. Il fonde des Églises dans les grandes villes, puis leur écrit des lettres qui font partie du Nouveau Testament.",
    places: [
      { id: "jerusalem", name: "Jérusalem", px: [1347, 750], side: "right", intro: "Paul y est arrêté au Temple à la fin de son troisième voyage.", events: [["Le concile de Jérusalem", "Les apôtres accueillent les païens sans la circoncision.", "Ac 15, 1-29"], ["L'arrestation de Paul", "Paul est arrêté au Temple.", "Ac 21, 27-36"]], link: ["Voir la carte de Jérusalem", "carte:jerusalem"] },
      { id: "gaza", name: "Route de Gaza", px: [1288, 767], side: "left", intro: "Le diacre Philippe y baptise un haut fonctionnaire éthiopien.", events: [["L'eunuque éthiopien", "« Voici de l'eau : qu'est-ce qui empêche que je reçoive le baptême ? »", "Ac 8, 26-39"]] },
      { id: "jaffa", name: "Jaffa", px: [1300, 738], side: "left", intro: "Pierre y ressuscite Tabitha et reçoit la vision qui ouvre l'Église aux païens.", events: [["Tabitha", "« Tabitha, lève-toi ! »", "Ac 9, 36-42"], ["La vision", "« Ce que Dieu a déclaré pur, toi, ne le déclare pas impur. »", "Ac 10, 9-16"]] },
      { id: "cesaree", name: "Césarée", px: [1296, 690], side: "left", intro: "Pierre y baptise Corneille. Paul y reste deux ans prisonnier et plaide devant le roi Agrippa.", events: [["Corneille", "Le premier païen baptisé avec sa maison.", "Ac 10"], ["Paul devant Agrippa", "« Encore un peu, tu ferais de moi un chrétien ! »", "Ac 26"]] },
      { id: "samarie", name: "Samarie", px: [1335, 716], side: "right", intro: "Philippe y annonce le Christ. Pierre et Jean viennent prier pour que les baptisés reçoivent l'Esprit Saint.", events: [["Le don de l'Esprit", "Ils leur imposent les mains.", "Ac 8, 14-17"], ["Simon le magicien", "Il veut acheter le don de Dieu.", "Ac 8, 18-24"]] },
      { id: "damas", name: "Damas", px: [1395, 632], side: "right", intro: "Sur la route, Saul rencontre le Christ. Ananie le baptise.", events: [["La conversion", "« Saul, Saul, pourquoi me persécuter ? »", "Ac 9, 1-9"], ["Le baptême", "Il retrouve la vue et reçoit le baptême.", "Ac 9, 10-19"]] },
      { id: "antioche", name: "Antioche de Syrie", px: [1368, 483], side: "right", intro: "La base de Paul. Les disciples y sont appelés chrétiens pour la première fois. Les trois voyages partent d'ici.", events: [["Le nom de chrétiens", "Pour la première fois.", "Ac 11, 26"], ["L'envoi", "« Mettez à part pour moi Barnabé et Saul. »", "Ac 13, 1-3"]] },
      { id: "tarse", name: "Tarse", px: [1273, 456], side: "left", intro: "La ville natale de Paul, en Cilicie.", events: [["« Je suis Juif, de Tarse »", "Paul se présente à la foule.", "Ac 21, 39"]] },
      { id: "chypre", name: "Chypre et Paphos", px: [1155, 590], side: "left", intro: "Le pays de Barnabé, première étape du premier voyage. À Paphos, le proconsul Sergius Paulus devient croyant.", events: [["Le proconsul", "Il est frappé par l'enseignement du Seigneur.", "Ac 13, 4-12"]] },
      { id: "derbe", name: "Lystres et Derbé", px: [1168, 468], side: "left", intro: "À Lystres, la foule prend Paul et Barnabé pour des dieux, puis Paul est lapidé. Timothée vient de là.", events: [["Paul lapidé", "On le laisse pour mort, il se relève.", "Ac 14, 8-20"], ["Timothée", "Paul le prend avec lui.", "Ac 16, 1-3"]] },
      { id: "icone", name: "Iconium", px: [1188, 390], side: "right", intro: "Paul et Barnabé y prêchent et sont menacés de lapidation.", events: [["La fuite", "Ils partent pour Lystres et Derbé.", "Ac 14, 1-7"]] },
      { id: "antioche-pisidie", name: "Antioche de Pisidie", px: [1108, 358], side: "left", intro: "Paul prêche à la synagogue, puis se tourne vers les païens.", events: [["« Nous nous tournons vers les nations »", "« Je fais de toi la lumière des nations. »", "Ac 13, 14-52"]] },
      { id: "ephese", name: "Éphèse", px: [905, 425], side: "right", intro: "Paul y reste plus de deux ans. L'émeute des orfèvres d'Artémis le force à partir.", events: [["Le don de l'Esprit", "Paul impose les mains à douze disciples.", "Ac 19, 1-7"], ["L'émeute", "« Grande est l'Artémis des Éphésiens ! »", "Ac 19, 23-40"]], note: "La tradition y place aussi la fin de la vie de saint Jean, et la maison de la Vierge Marie." },
      { id: "milet", name: "Milet", px: [912, 460], side: "right", intro: "Paul y fait ses adieux aux anciens de l'Église d'Éphèse.", events: [["Les adieux", "« Il y a plus de bonheur à donner qu'à recevoir. »", "Ac 20, 17-38"]] },
      { id: "troas", name: "Troas", px: [840, 288], side: "right", intro: "Paul y voit en songe un Macédonien qui l'appelle. L'Évangile passe en Europe.", events: [["L'appel de Macédoine", "« Passe en Macédoine et viens à notre secours ! »", "Ac 16, 8-10"], ["Eutyque", "Le jeune homme tombé de la fenêtre revient à la vie.", "Ac 20, 7-12"]] },
      { id: "philippes", name: "Philippes", px: [745, 222], side: "right", intro: "La première Église d'Europe. Lydie, marchande de pourpre, y est baptisée.", events: [["Lydie", "Le Seigneur lui ouvre le cœur.", "Ac 16, 11-15"], ["La prison", "Paul et Silas chantent, les portes s'ouvrent.", "Ac 16, 16-34"]] },
      { id: "thessalonique", name: "Thessalonique", px: [618, 255], side: "left", intro: "Paul y fonde une Église malgré l'opposition. Il lui écrit ses deux plus anciennes lettres.", events: [["La fondation", "Quelques-uns se laissent convaincre.", "Ac 17, 1-9"]] },
      { id: "beree", name: "Bérée", px: [606, 290], side: "left", intro: "Les habitants examinent chaque jour les Écritures.", events: [["Des cœurs ouverts", "Ils accueillent la Parole avec ardeur.", "Ac 17, 10-13"]] },
      { id: "athenes", name: "Athènes", px: [720, 432], side: "right", intro: "À l'Aréopage, Paul annonce le « Dieu inconnu ».", events: [["Le discours", "« En lui, nous avons la vie, le mouvement et l'être. »", "Ac 17, 22-34"]] },
      { id: "corinthe", name: "Corinthe", px: [668, 443], side: "left", intro: "Paul y reste un an et demi chez Aquilas et Priscille. Il y écrit la lettre aux Romains.", events: [["Aquilas et Priscille", "Ils fabriquent des tentes, comme Paul.", "Ac 18, 1-18"], ["L'hymne à la charité", "« La charité ne passera jamais. »", "1 Co 13"]] },
      { id: "malte", name: "Malte", px: [217, 551], side: "right", intro: "Le navire de Paul y fait naufrage. Mordu par une vipère, il ne subit aucun mal et guérit des malades.", events: [["Le naufrage", "Tous arrivent sains et saufs à terre.", "Ac 27, 39-44"], ["La vipère", "Paul secoue la bête dans le feu.", "Ac 28, 1-10"]] },
      { id: "rome", name: "Rome", px: [137, 201], side: "right", intro: "Paul y vit deux ans en résidence surveillée et annonce le Royaume. La tradition rapporte que Pierre et Paul y meurent martyrs sous Néron.", events: [["Paul à Rome", "Il annonce le Royaume en toute assurance.", "Ac 28, 16-31"], ["Les lettres de captivité", "Aux Philippiens, aux Colossiens, à Philémon.", "Ph 1, 12-14"]], note: "L'Église fête ensemble saint Pierre et saint Paul le 29 juin." }
    ]
  },
  {
    id: "relief", title: "Le relief de la Terre sainte", sub: "Coupes du pays", era: "Géographie",
    img: atlasImg('relief'), w: 1024, h: 1536, refs: "« Monter à Jérusalem »",
    desc: "Du mont Hermon à la mer Morte : comprendre les montées et les descentes de la Bible.",
    intro: "En 25 km, la route de Jéricho à Jérusalem monte de plus de 1 000 m. C'est pour cela que la Bible dit toujours « monter » à Jérusalem.",
    places: [
      { id: "jerusalem", name: "Jérusalem", px: [492, 325], side: "right", intro: "La ville est bâtie à environ 750 m d'altitude, sur les monts de Judée.", events: [["« Nous montons à Jérusalem »", "Jésus annonce sa Passion.", "Lc 18, 31"], ["Les psaumes des montées", "Les pèlerins les chantaient en route.", "Ps 119-133"]] },
      { id: "jericho", name: "Jéricho", px: [655, 450], side: "right", intro: "Environ 250 m sous le niveau de la mer. La plus basse ville du monde.", events: [["Le bon Samaritain", "« Un homme descendait de Jérusalem à Jéricho. »", "Lc 10, 30"]] },
      { id: "mer-morte", name: "Mer Morte", px: [591, 520], side: "left", intro: "La surface est à plus de 430 m sous le niveau de la mer, et baisse d'environ un mètre par an.", events: [] },
      { id: "hermon", name: "Mont Hermon", px: [884, 866], side: "left", intro: "Le plus haut sommet de la région, à 2 814 m. Ses neiges alimentent le Jourdain.", events: [["La rosée de l'Hermon", "« Comme la rosée de l'Hermon qui descend sur les montagnes de Sion. »", "Ps 132, 3"]] },
      { id: "galilee", name: "Mer de Galilée", px: [484, 1152], side: "right", intro: "Un lac à environ 210 m sous le niveau de la mer, entouré de collines. Les vents qui en descendent provoquent des tempêtes soudaines.", events: [["La tempête", "« Maître, nous sommes perdus ! »", "Lc 8, 22-25"]] }
    ]
  }
];

export const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

export const getAtlasMap = (id: string | undefined) => ATLAS_MAPS.find((m) => m.id === id);

export const atlasMapIndex = (id: string) => ATLAS_MAPS.findIndex((m) => m.id === id);

export const ATLAS_PLACE_COUNT = ATLAS_MAPS.reduce((n, m) => n + m.places.length, 0);

/** Lien vers un lieu de l'Atlas : la carte s'ouvre centrée sur lui, sa fiche ouverte. */
export const atlasPath = (mapId: string, placeId?: string) =>
  `/atlas/${mapId}${placeId ? `?lieu=${encodeURIComponent(placeId)}` : ''}`;
