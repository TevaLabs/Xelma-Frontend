const fr = {
  a11y: {
    skipToContent: 'Aller au contenu principal',
  },
  navbar: {
    nav: {
      terminal: 'Terminal',
      pools: 'Pools',
      tournament: 'Tournoi',
      leaderboard: 'Classement',
      learn: 'Apprendre',
      profile: 'Profil',
    },
    connectWallet: 'Connecter le portefeuille',
    connected: 'Connecté',
    connecting: 'Connexion…',
    menu: 'Menu',
    openMobileMenu: 'Ouvrir le menu mobile',
    closeMenu: 'Fermer le menu',
    balance: 'Solde',
    address: 'Adresse',
    networkMainnet: 'Mainnet',
    networkTestnet: 'Testnet',
    stellarNetwork: 'Réseau Stellar : {{network}}',
    languageLabel: 'Langue',
    mobileNavigationMenu: 'Menu de navigation mobile',
  },
  landing: {
    badge: 'Infrastructure de prédiction Stellar',
    headline1: 'Lisez le marché.',
    headline2: 'Prouvez votre pronostic.',
    subtitle:
      'Xelma est un marché de prédiction sans confiance et à double mode sur Stellar — où l\'intelligence collective rencontre le règlement on-chain. Entraînez-vous avec du XLM virtuel. Aucun dépôt requis.',
    enterTerminal: 'Accéder au terminal de prédiction',
    howItWorks: 'Comment ça marche',
    starterNote: 'Les nouveaux comptes démarrent avec 1 000 vXLM de pratique sur le testnet Stellar.',
    cachedMetrics: 'Affichage des métriques en cache',
    cachedMetricsDescription: 'Les métriques en direct sont temporairement indisponibles. Affichage des derniers chiffres connus.',
    roundsResolved: 'Manches résolues',
    practiceVolume: 'Volume d\'entraînement',
    activePredictors: 'Prédicteurs actifs',
    howItWorksSection: {
      title: 'Comment ça marche',
      subtitle: 'Commencez à prédire les tendances du marché sur Stellar en trois étapes simples.',
      step1: {
        stepNumber: '01',
        title: 'Connecter Freighter',
        description: 'Liez votre portefeuille Stellar Freighter pour accéder aux prédictions testnet en toute sécurité.'
      },
      step2: {
        stepNumber: '02',
        title: 'vXLM de pratique',
        description: 'Recevez automatiquement 1 000 vXLM de pratique pour explorer les prédictions sans risque.'
      },
      step3: {
        stepNumber: '03',
        title: 'Soumettre une prédiction',
        description: 'Choisissez le mode Directionnel ou Précision et validez votre prévision de prix on-chain.'
      }
    },
  },
  footer: {
    description: 'Intelligence collective du marché sur Stellar',
  },
  notFound: {
    signalLost: 'Signal perdu',
    unknownRoute: 'Route inconnue',
    title: 'Cette page n\'existe pas',
    description: 'La route que vous avez consultée ne correspond à aucun point de terminaison du terminal de prédiction. Elle a peut-être été déplacée ou n\'a jamais existé.',
    tipLabel: 'Conseil :',
    tip: 'Revenez au tableau de bord pour parcourir les manches et les pools actifs.',
    backHome: 'Retour à l\'accueil',
    openTerminal: 'Ouvrir le terminal',
  },
  dashboard: {
    refresh: 'Actualiser',
    walletPrompt: {
      message: 'Connectez votre portefeuille pour faire des prédictions.',
      connectNow: 'Connecter maintenant',
    },
    spectate: {
      title: 'Mode spectateur',
      description: 'Suivez les prix en direct, les chronologies des manches et les manches ouvertes. Connectez un portefeuille pour placer des prédictions.',
      connectToPredict: 'Connecter le portefeuille pour prédire',
    },
    emptyState: {
      noActiveRounds: {
        title: 'Aucune manche active',
        description: 'Découvrez comment fonctionne le jeu ou actualisez pour vérifier les nouvelles manches.',
      },
      noAssetRounds: {
        title: 'Aucune manche {{asset}} disponible',
        description:
          'Il n\'y a actuellement aucune manche de prédiction active pour {{assetName}}. Essayez un autre actif ou revenez bientôt.',
      },
    },
    sorobanInspector: {
      title: 'Inspecteur Soroban',
      description: 'Position du portefeuille et état des manches en lecture seule.',
      loading: 'Chargement…',
      rpcFallback: 'Repli RPC : {{error}}',
    },
    share: {
      button: 'Partager',
      copyAriaLabel: 'Copier le lien de partage',
      copied: 'Lien copié dans le presse-papiers',
      copyError: 'Échec de la copie du lien',
    },
    assetNames: {
      BTC: 'Bitcoin',
      ETH: 'Ethereum',
      XLM: 'Stellar',
    },
    modeToggle: {
      label: 'Mode de trading',
      practice: 'Entraînement',
      practiceSubtitle: 'xLM virtuel, aucun risque on-chain',
      onChain: 'On-Chain',
      onChainSubtitle: 'Contrats intelligents Stellar en direct',
      connectRequired: 'Connectez un portefeuille pour passer en mode On-Chain',
    },
  },
  tournament: {
    title: 'Tournois',
    description:
      'Affrontez d\'autres prédicteurs dans des tableaux de tournoi structurés. Grimpez au classement, gagnez des récompenses exclusives et prouvez votre intuition du marché.',
    modesTitle: 'Formats de tournoi',
    modesSubtitle:
      'Deux modes compétitifs sont prévus, récompensant chacun des stratégies de prédiction différentes.',
    joinCTA: 'Rejoindre le tournoi',
    ctaDisabledHint: 'Le mode tournoi est lancé après le mainnet. Connectez votre portefeuille pour être notifié.',
  },
  predictionHelp: {
    ariaLabel: 'Aide : règles Legend et Précision',
    ariaClose: 'Fermer l\'aide de prédiction',
    title: 'Règles de prédiction',
    upDownLabel: 'HAUSSE/BAISSE',
    upDownDescription:
      'Prédisez si le prix de l\'actif va monter (HAUSSE) ou descendre (BAISSE) d\'ici la fin de la manche.',
    precisionLabel: 'Précision',
    precisionDescription:
      'Précision spécifie la valeur exacte du prix cible avec jusqu\'à 4 décimales.',
    legendLabel: 'Legend',
    legendDescription:
      'Legend est un mode optionnel à haute récompense où vous prédisez le prix cible exact pour un bonus.',
  },
  testFallback: 'Test de repli',
};

export default fr;
