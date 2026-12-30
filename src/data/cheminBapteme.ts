// Textes de l'article « Le chemin du baptême » de la section Église
// (maquette « Le chemin du bapteme »).

export interface CheminItem {
  mark: string;
  head?: string;
  text: string;
  /** Référence : « CEC § … » mène au paragraphe du Catéchisme. */
  ref?: string;
}

export interface CheminEtape {
  when: string;
  title: string;
  text: string;
  /** Geste ou parole de la célébration. */
  gesture?: string;
  /** Nom que porte la personne à partir de cette étape. */
  name?: string;
}

export interface CheminGeste {
  icon: string;
  title: string;
  text: string;
  sense: string;
  color: string;
}

export type CheminBloc =
  | { t: 'p'; text: string; drop?: boolean }
  | { t: 'quote'; text: string; src: string }
  | { t: 'note'; icon: string; title: string; text: string }
  | { t: 'list'; title: string; items: CheminItem[] }
  | { t: 'timeline'; steps: CheminEtape[] }
  | { t: 'gestures'; items: CheminGeste[] }
  | { t: 'faq'; items: { q: string; a: string; ref?: string }[] }
  | { t: 'glossary'; items: { term: string; def: string }[] };

export interface CheminChapitre {
  id: string;
  /** Libellé court, dans le sommaire collant. */
  short: string;
  title: string;
  kicker: string;
  blocks: CheminBloc[];
}

export const CHEMIN_ESSENTIEL = [
  'Le baptême est le premier sacrement. Il efface tous les péchés et fait devenir enfant de Dieu.',
  "Il n'y a pas d'âge limite. Toute personne qui n'est pas encore baptisée peut le demander.",
  'Un adulte se prépare pendant environ deux ans, accompagné par sa paroisse.',
  'Le baptême des adultes a lieu la nuit de Pâques, avec la confirmation et la première communion.',
  'Le premier pas est une simple rencontre avec une paroisse, sans engagement.'
];

export const CHEMIN_SOURCES = [
  "Catéchisme de l'Église catholique, § 1212-1284 (Le sacrement du baptême).",
  "Rituel de l'initiation chrétienne des adultes, AELF, 1997.",
  'Code de droit canonique, canons 849-878.',
  'Bible, traduction liturgique AELF.'
];

export const CHEMIN_CHAPITRES: CheminChapitre[] = [
  {
    id: 'quoi',
    short: 'Le sacrement',
    title: "Qu'est-ce que le baptême ?",
    kicker: 'La porte de la vie chrétienne',
    blocks: [
      { t: 'p', drop: true, text: "Le baptême est le premier des sept sacrements. Le Catéchisme l'appelle « le fondement de toute la vie chrétienne » et « la porte qui ouvre l'accès aux autres sacrements ». Sans lui, on ne peut recevoir ni la confirmation, ni l'Eucharistie, ni le mariage religieux, ni l'ordination." },
      { t: 'p', text: "Le mot vient du grec baptizein, qui veut dire « plonger ». Le baptisé est plongé dans la mort du Christ pour ressusciter avec lui à une vie nouvelle. C'est pour cela que l'eau en est le signe central : elle lave, et elle donne la vie." },
      { t: 'quote', text: "Par le baptême, nous sommes libérés du péché et régénérés comme fils de Dieu, nous devenons membres du Christ et nous sommes incorporés à l'Église.", src: "Catéchisme de l'Église catholique, § 1213" },
      { t: 'list', title: 'Ce que le baptême change', items: [
        { mark: '✦', head: 'Tous les péchés sont effacés', text: 'Le péché originel et, pour un adulte, tous les péchés commis avant le baptême, sans aucune pénitence à accomplir.', ref: 'CEC § 1263' },
        { mark: '✦', head: 'On devient enfant de Dieu', text: "Le baptisé peut appeler Dieu « Notre Père » au sens fort. Il reçoit la grâce qui le rend capable de croire, d'espérer et d'aimer.", ref: 'CEC § 1265-1266' },
        { mark: '✦', head: "On entre dans l'Église", text: 'Le baptisé devient membre du Corps du Christ, avec les autres chrétiens du monde entier.', ref: 'CEC § 1267-1270' },
        { mark: '✦', head: 'Une marque pour toujours', text: "Le baptême imprime dans l'âme un signe spirituel ineffaçable, appelé « caractère ». C'est pourquoi on n'est baptisé qu'une seule fois.", ref: 'CEC § 1272' }
      ] },
      { t: 'note', icon: '✚', title: "Les trois sacrements de l'initiation", text: "Le baptême, la confirmation et l'Eucharistie forment ensemble « l'initiation chrétienne ». Un adulte les reçoit les trois au cours de la même célébration, la nuit de Pâques (CEC § 1212)." }
    ]
  },
  {
    id: 'bible',
    short: 'Dans la Bible',
    title: 'Le baptême dans la Bible',
    kicker: "De l'arche de Noé au jour de la Pentecôte",
    blocks: [
      { t: 'p', drop: true, text: "Bien avant Jésus, l'Ancien Testament annonce le baptême par des images d'eau. Dans le déluge, l'eau détruit le mal et sauve Noé dans l'arche. Au passage de la mer Rouge, le peuple d'Israël traverse l'eau et passe de l'esclavage à la liberté. Saint Pierre et saint Paul lisent ces récits comme des figures du baptême (1 P 3, 20-21 ; 1 Co 10, 1-2)." },
      { t: 'list', title: 'Cinq passages clés', items: [
        { mark: 'I', head: 'Jésus baptisé au Jourdain', text: "Jésus, qui n'a pas de péché, se fait baptiser par Jean. Le ciel s'ouvre, l'Esprit descend comme une colombe et la voix du Père dit : « Celui-ci est mon Fils bien-aimé. »", ref: 'Mt 3, 13-17' },
        { mark: 'II', head: "Naître de l'eau et de l'Esprit", text: "À Nicodème, Jésus explique : « Personne, à moins de naître de l'eau et de l'Esprit, ne peut entrer dans le royaume de Dieu. »", ref: 'Jn 3, 5' },
        { mark: 'III', head: "L'envoi des apôtres", text: 'Ressuscité, Jésus envoie ses disciples baptiser toutes les nations « au nom du Père, et du Fils, et du Saint-Esprit ».', ref: 'Mt 28, 19' },
        { mark: 'IV', head: 'Trois mille baptisés', text: 'Le jour de la Pentecôte, Pierre appelle la foule à se convertir et à recevoir le baptême. Environ trois mille personnes sont baptisées ce jour-là.', ref: 'Ac 2, 38-41' },
        { mark: 'V', head: "L'eunuque éthiopien", text: "Sur une route du désert, un haut fonctionnaire éthiopien découvre Jésus en lisant Isaïe. Il voit de l'eau et demande : « Qu'est-ce qui empêche que je reçoive le baptême ? »", ref: 'Ac 8, 26-38' }
      ] },
      { t: 'quote', text: 'Allez ! De toutes les nations faites des disciples : baptisez-les au nom du Père, et du Fils, et du Saint-Esprit.', src: 'Jésus · Évangile selon saint Matthieu 28, 19' }
    ]
  },
  {
    id: 'qui',
    short: 'Pour qui ?',
    title: 'Qui peut être baptisé ?',
    kicker: "Toute personne qui ne l'est pas encore",
    blocks: [
      { t: 'p', drop: true, text: "« Toute personne non encore baptisée, et seule une telle personne, est capable de recevoir le baptême » (CEC § 1246). Il n'y a pas d'âge limite. Chaque année en France, plusieurs milliers d'adultes sont baptisés à Pâques, de tous âges et de tous horizons." },
      { t: 'list', title: 'Selon ta situation', items: [
        { mark: '◆', head: 'Tu es adulte et jamais baptisé', text: "Tu suis le catéchuménat, un parcours d'environ deux ans en France, accompagné par une petite équipe de ta paroisse. Il est décrit au chapitre suivant." },
        { mark: '◆', head: 'Ton enfant a entre 7 et 18 ans', text: "Il existe un parcours adapté à son âge, souvent lié au catéchisme ou à l'aumônerie. Il reçoit le baptême après une ou deux années de préparation." },
        { mark: '◆', head: 'Tu veux faire baptiser un bébé', text: "Les parents rencontrent la paroisse pour une ou plusieurs réunions de préparation. Ils s'engagent à éduquer l'enfant dans la foi.", ref: 'CEC § 1250-1252' },
        { mark: '◆', head: 'Tu es baptisé dans une autre Église', text: "Un baptême reçu chez les orthodoxes ou chez la plupart des protestants est valide. On ne le refait pas. Pour devenir catholique, on suit un parcours qui mène à la profession de foi, à la confirmation et à l'Eucharistie.", ref: 'CEC § 1271' },
        { mark: '◆', head: 'Tu es baptisé catholique, sans plus', text: "Tu n'as pas besoin d'un nouveau baptême. Tu peux te préparer à la confirmation et à la première communion avec un parcours pour adultes." }
      ] },
      { t: 'note', icon: '?', title: 'Le saviez-vous ?', text: "En cas de danger de mort, n'importe qui peut baptiser, même une personne non baptisée. Il suffit de verser de l'eau sur la tête en disant « Je te baptise au nom du Père, et du Fils, et du Saint-Esprit », avec l'intention de faire ce que fait l'Église (CEC § 1256)." }
    ]
  },
  {
    id: 'chemin',
    short: 'Les étapes',
    title: 'Le catéchuménat, étape par étape',
    kicker: "Le parcours d'un adulte vers le baptême",
    blocks: [
      { t: 'p', drop: true, text: "Depuis les premiers siècles, l'Église prépare les adultes au baptême par un chemin progressif : le catéchuménat. Il a été remis à l'honneur par le concile Vatican II. Son déroulement est fixé par le Rituel de l'initiation chrétienne des adultes. Le rythme s'adapte à chacun : on ne passe à l'étape suivante que lorsqu'on est prêt." },
      { t: 'timeline', steps: [
        { when: 'Dès que tu veux', title: 'Le premier accueil', text: "Une rencontre avec un prêtre ou un laïc de la paroisse. On parle de ton histoire et de ta demande. Une petite équipe d'accompagnement se forme autour de toi.", name: 'sympathisant' },
        { when: 'Quelques mois après', title: "L'entrée en Église", text: 'Une courte célébration, souvent pendant une messe du dimanche. Tu dis devant la communauté que tu veux suivre le Christ.', gesture: 'On trace une croix sur ton front, tes oreilles, tes yeux et tes lèvres. On te remet le livre des Évangiles.', name: 'catéchumène' },
        { when: 'En général un à deux ans', title: 'Le temps de la formation', text: 'Des rencontres régulières avec ton équipe : découvrir la Bible, apprendre à prier, comprendre la foi de l\'Église et participer à la vie de la paroisse. Tu choisis aussi un parrain ou une marraine.' },
        { when: '1er dimanche de Carême', title: "L'appel décisif", text: "À la cathédrale, avec tous les catéchumènes du diocèse, l'évêque t'appelle par ton nom au baptême. Ton nom est inscrit dans le livre des appelés.", gesture: 'Tu réponds « Me voici ».', name: 'appelé' },
        { when: '3e, 4e et 5e dimanches de Carême', title: 'Les scrutins', text: 'Trois célébrations pendant la messe. La communauté prie pour toi, pour que Dieu te libère du mal et te fortifie. On te remet aussi le Credo et le Notre Père.' },
        { when: 'La nuit de Pâques', title: 'Les trois sacrements', text: 'Pendant la veillée pascale, tu reçois le baptême, la confirmation et la première communion, au cours de la même célébration.', gesture: "C'est la nuit où l'Église fête la résurrection du Christ, passage de la mort à la vie.", name: 'néophyte' },
        { when: "Jusqu'à la Pentecôte", title: 'La mystagogie', text: 'Pendant les cinquante jours du temps pascal, tu approfondis ce que tu as vécu avec ton équipe et tu prends ta place dans la communauté.' }
      ] },
      { t: 'note', icon: '✦', title: 'Le saviez-vous ?', text: "Un catéchumène fait déjà partie de la famille de l'Église. S'il meurt avant d'avoir été baptisé, l'Église enseigne qu'il est sauvé par son désir du baptême : c'est le « baptême de désir » (CEC § 1249 et 1259)." }
    ]
  },
  {
    id: 'rite',
    short: 'La célébration',
    title: 'La célébration, geste par geste',
    kicker: 'Chaque signe a un sens',
    blocks: [
      { t: 'p', drop: true, text: "La liturgie du baptême parle avec des gestes simples, tirés de la vie : l'eau, l'huile, le vêtement, la lumière. Les voici dans l'ordre où ils se suivent pendant la célébration (CEC § 1234-1245)." },
      { t: 'gestures', items: [
        { icon: '✚', title: 'Le signe de croix', text: 'Le prêtre trace une croix sur le futur baptisé.', sense: "Il appartient désormais au Christ, qui l'a sauvé par sa croix.", color: '#6B1E23' },
        { icon: '❦', title: 'La Parole de Dieu', text: 'On lit des passages de la Bible.', sense: "La foi naît de l'écoute de la Parole.", color: '#24406B' },
        { icon: '◈', title: "L'huile des catéchumènes", text: 'Une onction sur la poitrine, souvent pendant les étapes de préparation.', sense: 'La force pour lutter contre le mal.', color: '#4A1418' },
        { icon: '≈', title: "La bénédiction de l'eau", text: "Le prêtre bénit l'eau en rappelant le déluge, la mer Rouge et le Jourdain.", sense: "Dieu agit dans l'eau depuis le début de l'histoire.", color: '#2E5585' },
        { icon: '✕', title: 'Le refus du mal et le Credo', text: 'Le baptisé dit « Je rejette » trois fois, puis « Je crois » trois fois.', sense: 'On se détourne du mal pour se tourner vers Dieu.', color: '#1B2640' },
        { icon: '☩', title: 'Le baptême', text: "Le prêtre plonge le baptisé dans l'eau ou verse trois fois l'eau sur sa tête : « N., je te baptise au nom du Père, et du Fils, et du Saint-Esprit. »", sense: 'Le cœur du sacrement : mourir et ressusciter avec le Christ.', color: '#6B1E23' },
        { icon: '✦', title: "L'onction du saint chrême", text: "Une huile parfumée, consacrée par l'évêque, sur le sommet de la tête.", sense: 'Le baptisé participe à la mission du Christ, prêtre, prophète et roi.', color: '#7A5A1A' },
        { icon: '◯', title: 'Le vêtement blanc', text: 'Le baptisé reçoit un vêtement blanc.', sense: 'Il a « revêtu le Christ » (Ga 3, 27).', color: '#3A4A6B' },
        { icon: '✹', title: 'Le cierge allumé', text: 'Un cierge est allumé au grand cierge pascal.', sense: 'Le baptisé est « illuminé » par le Christ, lumière du monde.', color: '#8A5A2E' }
      ] },
      { t: 'quote', text: 'Vous tous que le baptême a unis au Christ, vous avez revêtu le Christ.', src: 'Saint Paul · Lettre aux Galates 3, 27' }
    ]
  },
  {
    id: 'parrain',
    short: 'Parrain',
    title: 'Le parrain et la marraine',
    kicker: 'Un témoin qui marche à tes côtés',
    blocks: [
      { t: 'p', drop: true, text: "Le parrain ou la marraine accompagne le baptisé sur le chemin de la foi. Pour un adulte, il le soutient pendant la préparation, se tient à ses côtés lors des célébrations et reste un repère après le baptême. Il faut au moins un parrain ou une marraine, et on peut avoir les deux (Code de droit canonique, canon 873)." },
      { t: 'list', title: "Les conditions de l'Église", items: [
        { mark: 'I', text: 'Avoir au moins 16 ans.', ref: 'Canon 874' },
        { mark: 'II', text: "Être catholique, avoir reçu la confirmation et l'Eucharistie.", ref: 'Canon 874' },
        { mark: 'III', text: "Mener une vie cohérente avec la foi et la mission qu'on accepte.", ref: 'Canon 874' },
        { mark: 'IV', text: 'Ne pas être le père ou la mère de la personne baptisée.', ref: 'Canon 874' }
      ] },
      { t: 'note', icon: '♡', title: "Un chrétien d'une autre Église ?", text: "Un ami baptisé dans une autre Église chrétienne ne peut pas être parrain, mais il peut être « témoin » du baptême, aux côtés d'un parrain ou d'une marraine catholique." }
    ]
  },
  {
    id: 'faq',
    short: 'Questions',
    title: 'Questions fréquentes',
    kicker: 'Les réponses aux questions pratiques',
    blocks: [
      { t: 'faq', items: [
        { q: 'Combien coûte un baptême ?', a: "Un sacrement ne s'achète pas. Il n'y a pas de tarif. La paroisse propose en général une offrande libre, selon tes moyens." },
        { q: 'Combien de temps dure la préparation pour un adulte ?', a: "En France, elle dure souvent environ deux ans, mais le rythme s'adapte à chaque personne. L'important est d'être prêt, pas d'aller vite." },
        { q: 'Dois-je déjà tout croire et tout comprendre ?', a: 'Non. Le catéchuménat est fait pour découvrir et poser ses questions. Ce qui compte au départ, c\'est le désir de connaître le Christ.' },
        { q: "Puis-je aller à la messe avant d'être baptisé ?", a: "Oui, et c'est même conseillé. Tu peux tout vivre sauf la communion. Au moment de la communion, tu peux t'avancer les bras croisés sur la poitrine pour recevoir une bénédiction." },
        { q: 'Faut-il changer de prénom ?', a: 'Non. On peut garder son prénom. Beaucoup choisissent aussi un saint patron, dont ils ajoutent parfois le nom comme prénom de baptême.' },
        { q: "Et ma famille, si elle n'est pas croyante ?", a: "Elle est la bienvenue aux célébrations, sans obligation. Beaucoup de catéchumènes viennent de familles non croyantes ou d'autres religions." },
        { q: 'Ma situation de couple est compliquée. Est-ce un obstacle ?', a: "Chaque situation est accueillie. Parles-en simplement au prêtre dès le début : il t'aidera à voir le chemin possible." },
        { q: 'Peut-on être baptisé deux fois ?', a: "Non. Le baptême marque pour toujours. S'il y a un doute sérieux sur un baptême ancien, l'Église peut donner un baptême « sous condition ».", ref: 'CEC § 1272' }
      ] }
    ]
  },
  {
    id: 'mots',
    short: 'Lexique',
    title: 'Les mots à connaître',
    kicker: 'Petit lexique du baptême',
    blocks: [
      { t: 'glossary', items: [
        { term: 'Catéchumène', def: 'Adulte qui se prépare au baptême. Du grec katêchein, « faire retentir à l\'oreille », donc instruire.' },
        { term: 'Catéchuménat', def: 'Le temps et le parcours de préparation au baptême.' },
        { term: 'Appelé', def: "Catéchumène appelé par l'évêque au baptême, au début du Carême." },
        { term: 'Néophyte', def: 'Nouveau baptisé. Du grec « nouvelle plante ».' },
        { term: 'Saint chrême', def: "Huile d'olive parfumée, consacrée par l'évêque la semaine sainte, utilisée pour le baptême, la confirmation et l'ordination." },
        { term: 'Veillée pascale', def: "La grande célébration de la nuit de Pâques, où l'Église fête la résurrection et baptise les adultes." },
        { term: 'Mystagogie', def: 'Le temps qui suit le baptême, pour approfondir les « mystères » reçus.' },
        { term: 'Parrain, marraine', def: 'Chrétien confirmé qui accompagne le baptisé dans sa vie de foi.' }
      ] }
    ]
  }
];
