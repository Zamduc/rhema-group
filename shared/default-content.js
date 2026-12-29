// Contenu par défaut du site RHEMA GROUP'.
// Ce fichier est partagé entre le serveur (amorçage de la base de données)
// et le client (secours si l'API n'est pas joignable).

export const DEFAULT_CONTENT = {
  settings: {
    general: {
      siteName: "RHEMA GROUP'",
      logoText: "RHEMA GROUP'",
      tagline: "Nettoyage · Assainissement · Espaces verts · Personnel",
      baseline: "Votre partenaire pour un environnement propre, sain et agréable",
    },
    titles: {
      servicesEyebrow: "Nos services",
      servicesTitle: "Six expertises, un seul partenaire.",
      servicesIntro:
        "Du nettoyage quotidien à la remise en état après sinistre, RHEMA GROUP' couvre l'ensemble de vos besoins d'entretien pour vos locaux, vos extérieurs et vos équipes.",
      whyEyebrow: "Pourquoi nous choisir ?",
      whyTitle: "Ce qui fait la différence, sur chaque chantier.",
      whyIntro:
        "Une équipe sérieuse, un travail soigné et des solutions adaptées : voici ce que nous nous engageons à vous apporter.",
      processEyebrow: "Notre méthode",
      processTitle: "Simple, claire et adaptée à votre besoin.",
      processIntro:
        "De la première prise de contact au suivi de la prestation, nous avançons à vos côtés.",
      galleryEyebrow: "Réalisations",
      galleryTitle: "Nos équipes et nos interventions en images.",
      galleryIntro:
        "Découvrez RHEMA GROUP' sur le terrain : nos équipes, nos chantiers et nos domaines d'intervention.",
      faqEyebrow: "Questions fréquentes",
      faqTitle: "Vous vous posez une question ?",
    },
    hero: {
      eyebrow: "Votre partenaire pour un",
      titleMain: "environnement",
      titleAccent: "propre, sain & agréable.",
      description:
        "Spécialisée dans le nettoyage, l'assainissement et l'entretien des espaces verts, RHEMA GROUP' accompagne les particuliers, les entreprises, les collectivités et les professionnels partout au Congo.",
      primaryCta: "Demander un devis",
      secondaryCta: "Découvrir nos services",
      bullets: [
        "Interventions partout au Congo",
        "Équipes formées & équipées en EPI",
        "Solutions adaptées à votre budget",
      ],
      videoLabel: "RHEMA GROUP' en 41 secondes",
    },
    about: {
      eyebrow: "À propos de RHEMA GROUP'",
      title: "Un seul partenaire, tous vos besoins d'entretien.",
      paragraphs: [
        "Spécialisée dans les services de nettoyage, d'assainissement et d'entretien des espaces verts, RHEMA GROUP' accompagne les particuliers, les entreprises, les collectivités et les professionnels dans la préservation de leurs espaces de vie et de travail.",
        "Notre mission est de proposer des prestations fiables, efficaces et adaptées aux besoins de chaque client, tout en veillant au respect des normes d'hygiène, de sécurité et de protection de l'environnement.",
      ],
      missionTitle: "Notre mission",
      missionText:
        "Des prestations fiables, efficaces et adaptées à chaque besoin, dans le respect des normes d'hygiène, de sécurité et de protection de l'environnement.",
      imageMain: "/images/photos/equipe-rhema-1600.webp",
      imageSecondary: "/images/photos/agent-tondeuse-900.webp",
    },
    stats: [
      { value: "6", label: "domaines d'expertise" },
      { value: "100 %", label: "équipements & EPI dédiés" },
      { value: "1", label: "partenaire unique" },
      { value: "Congo", label: "interventions partout au pays" },
    ],
    reasons: [
      {
        icon: "layers",
        title: "Un service complet et polyvalent",
        text: "De la propreté des locaux à l'assainissement, en passant par l'entretien des espaces verts, nous proposons une solution complète pour répondre à l'ensemble de vos besoins d'entretien.",
      },
      {
        icon: "sparkles",
        title: "Un travail soigné et de qualité",
        text: "Nous accordons une attention particulière aux détails afin de garantir des espaces propres, sains, agréables et parfaitement entretenus.",
      },
      {
        icon: "users",
        title: "Une équipe professionnelle et à votre écoute",
        text: "Notre équipe intervient avec sérieux, ponctualité et discrétion, en s'adaptant aux spécificités de chaque client et de chaque site.",
      },
      {
        icon: "leaf",
        title: "Le respect de votre environnement",
        text: "Nous privilégions des méthodes et des produits adaptés pour assurer un entretien efficace tout en limitant notre impact sur l'environnement.",
      },
      {
        icon: "zap",
        title: "Réactivité et flexibilité",
        text: "Besoin d'une intervention régulière ou ponctuelle ? Nous adaptons nos prestations à vos contraintes et à vos besoins.",
      },
      {
        icon: "wallet",
        title: "Des prestations adaptées à votre budget",
        text: "Nous vous proposons des solutions personnalisées et transparentes, avec un excellent rapport qualité-prix.",
      },
      {
        icon: "badge-check",
        title: "Un personnel compétent et sérieux",
        text: "Qualifié ou non selon vos besoins, notre personnel est formé et encadré pour intervenir dans de bonnes conditions sur chaque site.",
      },
    ],
    engagements: [
      "Mettre à disposition du personnel compétent et sérieux.",
      "Garantir la qualité des prestations réalisées.",
      "Respecter les délais et les engagements contractuels.",
      "Proposer des solutions adaptées aux besoins de chaque client.",
      "Construire des partenariats durables et de confiance.",
    ],
    process: [
      {
        title: "Prise de contact",
        text: "Vous nous exposez votre besoin par téléphone, WhatsApp ou via le formulaire du site.",
      },
      {
        title: "Visite & devis",
        text: "Nous évaluons vos espaces et définissons ensemble la prestation la plus adaptée, avec un devis transparent.",
      },
      {
        title: "Intervention planifiée",
        text: "Nos équipes interviennent, ponctuellement ou régulièrement, avec le matériel et les EPI adaptés.",
      },
      {
        title: "Suivi & qualité",
        text: "Nous restons à votre écoute pour ajuster la prestation et garantir des espaces propres et sains.",
      },
    ],
    equipment: {
      title: "Des équipements aux standards EPI",
      intro:
        "La qualité de nos prestations repose sur la qualité des équipements mis à la disposition de nos équipes : sécurité, confort et fiabilité.",
      epi: [
        "Casques de protection adaptés aux travaux réalisés",
        "Chaussures de sécurité : protection, confort et maintien",
        "Tenues de travail professionnelles adaptées aux interventions",
        "Équipements régulièrement renouvelés pour garantir leur efficacité",
      ],
      tools: [
        "Débroussailleuses STIHL",
        "Tondeuses Honda",
        "Coupe-bordures",
        "Taille-haies",
        "Souffleurs à feuilles",
        "Aérateur de pelouse",
        "Balai à gazon",
        "Râteaux",
        "Pelles",
        "Binettes",
        "Sécateurs",
        "Échenilloir",
        "Cisaille à haie",
        "Sarcloirs",
        "Pulvérisateur à dos",
        "Brouettes",
        "Véhicules de collecte d'ordures",
      ],
    },
    video: {
      title: "Découvrez RHEMA GROUP' en vidéo",
      description:
        "En 41 secondes, découvrez nos six domaines d'expertise et notre engagement : un seul partenaire pour tous vos besoins d'entretien.",
      url: "/videos/rhema-presentation.mp4",
      poster: "/videos/rhema-presentation-poster.jpg",
      duration: "41 s",
      note: "Film de présentation — 6 services, 1 seul partenaire.",
    },
    faq: [
      {
        q: "Dans quelles zones intervenez-vous ?",
        a: "Nos équipes interviennent à Brazzaville et partout au Congo, selon la nature et l'ampleur de la prestation. Contactez-nous pour vérifier la faisabilité de votre demande.",
      },
      {
        q: "Quels types de clients accompagnez-vous ?",
        a: "Nous accompagnons les particuliers, les entreprises, les collectivités et les professionnels : bureaux, immeubles, commerces, sites industriels, entrepôts, copropriétés et espaces extérieurs.",
      },
      {
        q: "Proposez-vous des interventions ponctuelles ou régulières ?",
        a: "Les deux. Nous assurons l'entretien quotidien ou régulier de vos locaux et espaces verts, mais aussi des interventions ponctuelles : avant et après emménagement, fin de chantier, sinistre ou situation sensible.",
      },
      {
        q: "Intervenez-vous après un sinistre ou une fin de chantier ?",
        a: "Oui. Nos équipes spécialisées en travaux spéciaux assurent la remise en état après incendie, dégâts des eaux, après travaux ou après un nettoyage de fin de chantier, avec déblaiement et évacuation des déchets si nécessaire.",
      },
      {
        q: "Comment protégez-vous vos équipes et vos interventions ?",
        a: "Nous mettons à disposition de nos équipes des équipements de protection individuelle (casques, chaussures de sécurité, tenues de travail) régulièrement renouvelés, ainsi qu'un matériel professionnel adapté à chaque intervention.",
      },
      {
        q: "Que faites-vous des déchets verts et des déchets de chantier ?",
        a: "Nous collectons, trions et valorisons une partie des matières générées lors de nos interventions. Les déchets verts sont intégrés, lorsque cela est possible, dans une logique d'économie circulaire.",
      },
      {
        q: "Comment obtenir un devis ?",
        a: "Appelez-nous, écrivez-nous sur WhatsApp ou remplissez le formulaire de contact. Nous étudions votre besoin et vous proposons une solution personnalisée et transparente, adaptée à votre budget.",
      },
    ],
    contact: {
      eyebrow: "Contact",
      title: "Parlons de votre besoin d'entretien.",
      intro:
        "Un projet, un chantier, un besoin ponctuel ou récurrent ? Écrivez-nous ou contactez-nous directement : nous vous répondons avec une solution adaptée.",
      phones: [
        { label: "Congo — mobile 1", raw: "+242066440367", display: "+242 06 644 03 67" },
        { label: "Congo — mobile 2", raw: "+242050872950", display: "+242 05 087 29 50" },
        { label: "France", raw: "+33685189572", display: "+33 6 85 18 95 72" },
      ],
      whatsapp: "242066440367",
      email: "",
      address: "Station Total Kintélé, Bloc 1 — Brazzaville, Congo",
      city: "Brazzaville",
      formNote: "Vos informations sont utilisées uniquement pour répondre à votre demande.",
    },
    legal: {
      denomination: "RHEMA GROUP'",
      forme: "SARL U",
      capital: "1 000 000 FCFA",
      siege: "Station Total Kintélé, Bloc 1",
      rccm: "CG-BZV-01-2026-B13-00443",
      niu: "M26000000816100J",
      scien: "2167676",
      sciet: "2167676013",
    },
    social: [],
  },
  services: [
    {
      slug: "nettoyage-professionnel",
      number: 1,
      title: "Nettoyage professionnel",
      tagline: "Bureaux, immeubles, industrie & biomédical",
      excerpt:
        "Nettoyage et entretien des locaux professionnels, des immeubles et des sols pour un environnement propre et sain.",
      description:
        "RHEMA GROUP' assure le nettoyage et l'entretien des locaux professionnels, des immeubles et des sols, garantissant un environnement propre et sain pour vos équipes et vos visiteurs. Nos prestations couvrent un large éventail de services, adaptés aux besoins spécifiques de chaque secteur.",
      bullets: [
        "Nettoyage quotidien pour maintenir vos espaces impeccables",
        "Nettoyage industriel et biomédical, répondant aux normes les plus exigeantes",
        "Traitement des surfaces métalliques et lavage haute pression",
        "Entretien régulier des bureaux et locaux professionnels, avant et après emménagement",
        "Assainissement, désinfection et remise en état des locaux",
      ],
      note:
        "Nos équipes qualifiées interviennent dans tout le Congo pour assurer un service fiable, efficace et conforme à vos exigences d'hygiène et de propreté.",
      image: "/images/photos/equipe-rhema-1600.webp",
      icon: "sparkles",
      accent: "green",
      published: 1,
    },
    {
      slug: "vitrerie-facades",
      number: 2,
      title: "Vitrerie & façades",
      tagline: "Vitres, vitrines & interventions en hauteur",
      excerpt:
        "Des vitres propres, c'est une image impeccable ! Nettoyage et entretien des vitres, vitrines et façades vitrées.",
      description:
        "RHEMA GROUP' met à votre disposition son expertise pour le nettoyage et l'entretien des vitres, vitrines et façades vitrées. Nos techniciens spécialisés interviennent sur tous types de surfaces vitrées : immeubles d'entreprise, commerces, bureaux et copropriétés, à l'intérieur comme à l'extérieur.",
      bullets: [
        "Lavage haute performance : techniques adaptées pour un nettoyage sans traces",
        "Interventions en hauteur : façades vitrées et baies difficiles d'accès",
        "Fréquence sur-mesure : interventions ponctuelles ou contrat d'entretien régulier",
        "Nettoyage de tous types de surfaces vitrées, quelles que soient leurs dimensions",
      ],
      note:
        "Offrez à votre établissement une transparence irréprochable et un entretien à la hauteur de votre image.",
      image: "/images/photos/vitrerie-facades-900.webp",
      icon: "building",
      accent: "sky",
      published: 1,
    },
    {
      slug: "espaces-verts",
      number: 3,
      title: "Espaces verts",
      tagline: "Tonte, taille, débroussaillage & arrosage",
      excerpt:
        "Un cadre verdoyant, c'est un bien-être assuré ! Entretien paysager et débroussaillage de vos extérieurs.",
      description:
        "RHEMA GROUP' prend soin de vos espaces verts pour offrir à vos collaborateurs et visiteurs un environnement agréable et soigné. Un jardin entretenu améliore l'esthétique de vos locaux et favorise le bien-être, la productivité et le lien social. Nous intégrons des méthodes modernes et traditionnelles pour gérer la végétation, réduire les risques d'incendie et conserver le charme naturel de chaque espace.",
      bullets: [
        "Tonte et entretien des pelouses",
        "Taille des haies, arbustes et massifs",
        "Ramassage des feuilles et désherbage écologique",
        "Arrosage et soins des végétaux",
        "Débroussaillage des espaces extérieurs",
        "Mise à disposition du personnel pour les campagnes de débroussaillage",
        "Prévention des risques d'incendie",
      ],
      note:
        "Notre personnel bénéficie d'une formation continue en aménagement paysager et débroussaillage, dans le respect des normes environnementales et des attentes locales.",
      image: "/images/photos/espaces-verts-1600.webp",
      icon: "trees",
      accent: "lime",
      published: 1,
    },
    {
      slug: "travaux-speciaux",
      number: 4,
      title: "Travaux spéciaux",
      tagline: "Sinistres, fins de chantier & situations sensibles",
      excerpt:
        "Face aux situations extrêmes, nous apportons des solutions adaptées : remise en état, déblaiement et désinfection.",
      description:
        "RHEMA GROUP' intervient pour le nettoyage et la remise en état des locaux et logements confrontés à des situations complexes : sinistres (incendie, inondation), syndrome de Diogène (logements insalubres) ou interventions sensibles. Après la fin de chantier, nos équipes assurent le nettoyage après travaux et la remise en état de vos bureaux, commerces, entrepôts ou immeubles d'entreprise.",
      bullets: [
        "Remise en état après travaux pour tous types de locaux professionnels",
        "Nettoyage avant démarrage : pré-ouverture, mise en service",
        "Remise en état après sinistre : incendie, dégâts des eaux",
        "Nettoyage de fin de chantier : balayage, aspiration, sols & surfaces",
        "Déblaiement et évacuation des déchets, du mobilier et des gravats",
        "Désinfection approfondie pour rendre les espaces sains et habitables",
      ],
      note:
        "Nos équipes spécialisées en travaux exceptionnels et déblaiement relèvent tous les défis et interviennent rapidement, avec des solutions personnalisées.",
      image: "/images/photos/travaux-speciaux-1600.webp",
      icon: "hammer",
      accent: "amber",
      published: 1,
    },
    {
      slug: "gestion-des-dechets",
      number: 5,
      title: "Gestion des déchets",
      tagline: "Collecte, tri, traitement & valorisation",
      excerpt:
        "Collecte, tri et valorisation des déchets issus de nos interventions et de vos chantiers, dans une démarche responsable.",
      description:
        "Dans le cadre de notre démarche environnementale, nous accordons une attention particulière à la gestion et à la valorisation des déchets issus de nos activités de paysagisme. Grâce à un équipement de recyclage et de traitement adapté, nous trions, réduisons et valorisons une partie des matières générées lors de nos interventions. Les déchets verts — branches, feuilles, tailles et autres résidus végétaux — sont intégrés, lorsque cela est possible, dans une logique d'économie circulaire.",
      bullets: [
        "Collecte des déchets de chantier et des espaces verts",
        "Tri et réduction des volumes destinés à l'élimination",
        "Valorisation des matières et des déchets verts",
        "Évacuation des encombrants, du mobilier et des gravats",
        "Démarche d'économie circulaire et réduction de l'empreinte environnementale",
      ],
      note:
        "Notre objectif : entretenir et aménager les espaces verts tout en réduisant notre empreinte environnementale.",
      image: "/images/photos/gestion-dechets-1600.webp",
      icon: "recycle",
      accent: "sky",
      published: 1,
    },
    {
      slug: "mise-a-disposition-de-personnel",
      number: 6,
      title: "Mise à disposition de personnel",
      tagline: "Personnel qualifié ou non : entretien, logistique, environnement",
      excerpt:
        "Des collaborateurs fiables et opérationnels pour renforcer vos équipes : entretien, logistique, BTP, transport.",
      description:
        "RHEMA GROUP' met à votre disposition du personnel qualifié ou non qualifié pour vos besoins ponctuels ou durables : entretien, logistique, environnement, bâtiment et travaux publics, manutention ou transport. Nous accompagnons les professionnels, les entreprises, les collectivités et les particuliers dans la gestion de leurs besoins en ressources humaines et la réalisation de leurs activités, avec des solutions flexibles, fiables et adaptées à leurs exigences.",
      bullets: [
        "Nettoyage et entretien des locaux",
        "Logistique et manutention : manutentionnaires, préparateurs de commandes, agents de quai",
        "Environnement : entretien des espaces verts, travaux de paysagisme, débroussaillement",
        "Bâtiment et travaux publics (BTP) : ouvriers, manœuvres, maçons, peintres",
        "Transport : chauffeurs et agents de livraison",
        "Personnel compétent, sérieux et encadré",
      ],
      note:
        "Qualifié ou non, selon vos besoins : nous adaptons le profil et la durée de la mission à votre activité.",
      image: "/images/photos/equipe-high-vis-1600.webp",
      icon: "users",
      accent: "green",
      published: 1,
    },
  ],
  gallery: [
    {
      title: "L'équipe RHEMA GROUP'",
      category: "Équipes",
      description: "Nos agents en tenue professionnelle, prêts à intervenir.",
      image: "/images/photos/equipe-rhema-1600.webp",
    },
    {
      title: "Équipe en tenue haute visibilité",
      category: "Équipes",
      description: "Des équipes identifiables et équipées pour travailler en sécurité.",
      image: "/images/photos/equipe-high-vis-1600.webp",
    },
    {
      title: "Nos agents sur le terrain",
      category: "Équipes",
      description: "Une équipe complète, mobilisée pour vos espaces verts et vos locaux.",
      image: "/images/photos/equipe-terrain-1600.webp",
    },
    {
      title: "Nettoyage des façades vitrées",
      category: "Nettoyage & vitrerie",
      description: "Lavage haute performance des vitres, vitrines et surfaces vitrées.",
      image: "/images/photos/vitrerie-facades-900.webp",
    },
    {
      title: "Entretien des espaces verts",
      category: "Espaces verts",
      description: "Tonte, entretien des pelouses et débroussaillage avec un matériel professionnel.",
      image: "/images/photos/espaces-verts-1600.webp",
    },
    {
      title: "Taille et débroussaillage",
      category: "Espaces verts",
      description: "Nos agents équipés pour l'entretien des massifs et des extérieurs.",
      image: "/images/photos/agent-tondeuse-900.webp",
    },
    {
      title: "Remise en état après sinistre",
      category: "Travaux spéciaux",
      description: "Nettoyage et désinfection approfondis de locaux sinistrés.",
      image: "/images/photos/travaux-speciaux-1600.webp",
    },
    {
      title: "Collecte et tri des déchets",
      category: "Gestion des déchets",
      description: "Collecte, tri et valorisation des déchets de chantier et des déchets verts.",
      image: "/images/photos/gestion-dechets-1600.webp",
    },
    {
      title: "Agent polyvalent RHEMA GROUP'",
      category: "Équipes",
      description: "Sérieux, ponctualité et discrétion : les valeurs de nos agents.",
      image: "/images/photos/agent-salutation-900.webp",
    },
    {
      title: "Une équipe soudée",
      category: "Équipes",
      description: "Le collectif RHEMA GROUP', au service de vos espaces de vie et de travail.",
      image: "/images/photos/equipe-agrandie-1600.webp",
    },
  ],
};

export const SERVICE_ACCENTS = ["green", "sky", "lime", "amber"];

export const ICON_KEYS = [
  "sparkles",
  "building",
  "trees",
  "hammer",
  "recycle",
  "users",
  "layers",
  "leaf",
  "zap",
  "wallet",
  "badge-check",
  "shield-check",
  "hard-hat",
  "truck",
  "droplets",
  "heart-handshake",
  "clock",
  "check",
];
