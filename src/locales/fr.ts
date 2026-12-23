const fr = {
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
  settings: {
    eyebrow: 'Préférences',
    title: 'Paramètres',
    subtitle:
      'Ajustez Xelma à votre goût. Toutes les préférences sont enregistrées localement dans ce navigateur et ne sont jamais envoyées au serveur.',
    resetToDefaults: 'Rétablir les valeurs par défaut',
    status: {
      autoSaved: 'Enregistré automatiquement',
      motionReduced: 'Les animations sont actuellement réduites.',
      motionFull: 'Les animations sont actuellement complètes.',
      systemPreference: 'prefers-reduced-motion du système :',
      override: 'Remplacement :',
    },
    network: {
      title: 'Réseau',
      description: 'Choisissez si Xelma affiche un badge de réseau de règlement dans la barre de navigation.',
      toggleTitle: 'Afficher le badge réseau',
      toggleDescription:
        'Affiche une pastille Mainnet / Testnet à côté des contrôles du portefeuille. Pratique lorsque vous jonglez entre plusieurs déploiements Stellar.',
      preview: 'Aperçu',
      badgeHidden: 'Badge masqué selon la préférence actuelle.',
      previewShown: 'Le badge apparaît à côté des contrôles du portefeuille dans la barre de navigation.',
      previewHidden: 'Le badge est masqué — seuls les contrôles du portefeuille apparaissent dans la barre de navigation.',
    },
    density: {
      title: 'Densité du tableau de bord',
      description: 'Choisissez entre une disposition confortable ou compacte du tableau de bord.',
      toggleTitle: 'Tableau de bord compact',
      toggleDescription:
        'Réduit les marges et les espacements du tableau de bord, surtout visible sur les écrans de téléphone étroits.',
    },
    sound: {
      title: 'Son',
      description: 'Interrupteur général des effets sonores de l\'interface (alertes de manche, confirmations de pari, …).',
      toggleTitle: 'Activer les effets sonores',
      toggleDescription:
        'Lorsqu\'il est désactivé, Xelma ne joue aucun son, quels que soient les événements de manche. Le son est coupé par défaut jusqu\'à ce que vous l\'activiez.',
      testHint:
        'Vous voulez savoir à quoi cela ressemble ? Appuyez sur le bouton de test — il joue une courte tonalité de confirmation.',
      testButton: 'Tester le son',
    },
    streamer: {
      title: 'Mode streamer',
      description:
        'Reflet de l\'option du profil public. Utilisez-le comme raccourci sans ouvrir la fenêtre du profil.',
      toggleTitle: 'Mode streamer',
      toggleDescription:
        'Indiquez sur votre profil public que vous êtes streamer. Cette option reflète celle de la fenêtre Profil → Modifier le profil, pour ne pas avoir à fouiller dans les paramètres du profil.',
    },
    motion: {
      title: 'Animations',
      description:
        'Remplace la préférence <code>prefers-reduced-motion</code> du navigateur / système d\'exploitation pour Xelma.',
      legend: 'Préférence d\'animation',
      options: {
        system: {
          label: 'Suivre le système',
          description: 'Utilise le réglage actuel de votre système d\'exploitation / navigateur.',
        },
        reduce: {
          label: 'Toujours réduire',
          description: 'Force des animations plus discrètes et calmes, même si votre système les autorise.',
        },
        noPreference: {
          label: 'Ne jamais réduire',
          description: 'Joue toujours toutes les animations, en ignorant le réglage de réduction du système.',
        },
      },
      noteLabel: 'Remarque :',
      noteIntro: 'Xelma respecte déjà le réglage du système globalement via CSS.',
      noteSystemReduce: 'Votre système d\'exploitation demande actuellement des animations <code>reduce</code>.',
      noteSystemAllow:
        'Votre système d\'exploitation autorise actuellement des animations <code>no-preference</code>.',
      noteOutro: 'N\'utilisez ces contrôles que si vous souhaitez le remplacer.',
    },
    developer: {
      title: 'Développeur',
      description: 'Inspectez la configuration on-chain à laquelle cette version est connectée.',
      viewConfig: 'Voir la configuration du contrat',
    },
    footer: 'Les préférences sont stockées dans <code>localStorage</code> sous <keyCode>{{key}}</keyCode>.',
    toasts: {
      resetTitle: 'Paramètres réinitialisés',
      resetDescription: 'Toutes les préférences ont retrouvé leurs valeurs par défaut.',
      testSoundErrorTitle: 'Impossible de jouer le son de test',
      testSoundErrorDescription: 'Votre navigateur bloque peut-être l\'audio, ou le son est désactivé.',
      testSoundSuccessTitle: 'Son de test joué',
      testSoundSuccessDescription: 'Activez / désactivez-le avec l\'interrupteur ci-dessus.',
    },
  },
  connect: {
    title: 'Connecter le portefeuille',
    subtitle: 'Connectez votre portefeuille Freighter pour commencer',
    watchOnlyTitle: 'Mode lecture seule',
    watchOnlySubtitle: 'Consultation d\'une adresse sans capacité de signature',
    disconnect: 'Déconnecter',
    continueToDashboard: 'Continuer vers le tableau de bord',
    watchOnly: {
      toggle: 'Lecture seule : consulter une adresse sans signer',
      active: 'Adresse en lecture seule active',
      network: 'Réseau',
      mainnet: 'Mainnet',
      testnet: 'Testnet',
      addressLabel: 'Adresse Stellar',
      addressPlaceholder: 'GABCDEFGHIJKLMNOPQRSTUVWXYZ...',
      addressValid: 'L\'adresse est valide et existe sur {{network}}',
      addressHelper: 'Saisissez une adresse Stellar de 56 caractères (commençant par G pour le Mainnet)',
      validatingAddress: 'Validation de l\'adresse',
      validating: 'Validation...',
      viewButton: 'Voir en mode lecture seule',
    },
    toasts: {
      invalidAddress: 'Veuillez saisir une adresse Stellar valide',
    },
  },
  chat: {
    title: 'Chat en direct',
    ariaLabel: 'Chat en direct',
    toggleSidebar: 'Afficher ou masquer le chat',
    onlineCount_one: '{{count}} utilisateur en ligne',
    onlineCount_other: '{{count}} utilisateurs en ligne',
    empty: {
      title: 'Aucun message pour l\'instant',
      description: 'Soyez le premier à écrire dans le chat.',
    },
    offline: {
      title: 'Pas de connexion',
      description: 'Reconnectez-vous pour voir et envoyer des messages.',
      banner: 'Le chat est hors ligne - impossible d\'envoyer des messages',
    },
    placeholder: 'Écrivez un message...',
    placeholderOffline: 'Chat hors ligne...',
    messageInput: 'Champ de message',
    send: 'Envoyer le message',
    errors: {
      tooLong: 'Message trop long ({{max}} caractères maximum)',
      sendFailed: 'Le message n\'a pas pu être envoyé. Vérifiez votre connexion et réessayez.',
    },
  },
  testFallback: 'Test de repli',
};

export default fr;
