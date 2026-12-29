const en = {
  navbar: {
    nav: {
      terminal: 'Terminal',
      pools: 'Pools',
      tournament: 'Tournament',
      leaderboard: 'Leaderboard',
      learn: 'Learn',
      profile: 'Profile',
    },
    connectWallet: 'Connect Wallet',
    connected: 'Connected',
    connecting: 'Connecting…',
    menu: 'Menu',
    openMobileMenu: 'Open mobile menu',
    closeMenu: 'Close menu',
    balance: 'Balance',
    address: 'Address',
    networkMainnet: 'Mainnet',
    networkTestnet: 'Testnet',
    stellarNetwork: 'Stellar network: {{network}}',
    languageLabel: 'Language',
    mobileNavigationMenu: 'Mobile navigation menu',
  },
  landing: {
    badge: 'Stellar prediction infrastructure',
    headline1: 'Read the market.',
    headline2: 'Prove your call.',
    subtitle:
      'Xelma is a trustless, dual-mode prediction market on Stellar — where collective intelligence meets on-chain settlement. Practice with virtual XLM. No deposit required.',
    enterTerminal: 'Enter Prediction Terminal',
    howItWorks: 'How It Works',
    starterNote: 'New accounts start with 1,000 practice vXLM on Stellar testnet.',
    cachedMetrics: 'Showing cached metrics',
    cachedMetricsDescription: 'Live metrics are temporarily unavailable. Showing the latest known figures.',
    roundsResolved: 'Rounds Resolved',
    practiceVolume: 'Practice Volume',
    activePredictors: 'Active Predictors',
    howItWorksSection: {
      title: 'How It Works',
      subtitle: 'Start predicting market trends on Stellar in three simple steps.',
      step1: {
        stepNumber: '01',
        title: 'Connect Freighter',
        description: 'Link your Stellar Freighter wallet to access testnet predictions securely.'
      },
      step2: {
        stepNumber: '02',
        title: 'Practice vXLM',
        description: 'Receive 1,000 practice vXLM automatically to explore predictions risk-free.'
      },
      step3: {
        stepNumber: '03',
        title: 'Submit Prediction',
        description: 'Choose Directional or Precision mode and lock in your price forecast on-chain.'
      }
    },
  },
  footer: {
    description: 'Collective market intelligence on Stellar',
  },
  notFound: {
    signalLost: 'Signal lost',
    unknownRoute: 'Unknown route',
    title: "This path doesn't exist",
    description: 'The route you navigated to has no matching endpoint in the prediction terminal. It may have been moved or never existed.',
    tipLabel: 'Tip:',
    tip: 'Head back to the dashboard to browse active rounds and pools.',
    backHome: 'Back to Home',
    openTerminal: 'Open Terminal',
  },
  dashboard: {
    refresh: 'Refresh',
    walletPrompt: {
      message: 'Connect your wallet to make predictions.',
      connectNow: 'Connect Now',
    },
    spectate: {
      title: 'Spectate mode',
      description: 'Watch live prices, round timelines and open rounds. Connect a wallet to place predictions.',
      connectToPredict: 'Connect wallet to predict',
    },
    emptyState: {
      noActiveRounds: {
        title: 'No Active Rounds',
        description: 'Learn how the game works or refresh to check for new rounds.',
      },
      noAssetRounds: {
        title: 'No {{asset}} rounds available',
        description:
          'There are currently no active prediction rounds for {{assetName}}. Try selecting another asset or check back soon.',
      },
    },
    sorobanInspector: {
      title: 'Soroban Inspector',
      description: 'Read-only wallet position and round state.',
      loading: 'Loading…',
      rpcFallback: 'RPC Fallback: {{error}}',
    },
    share: {
      button: 'Share',
      copyAriaLabel: 'Copy share link',
      copied: 'Link copied to clipboard',
      copyError: 'Failed to copy link',
    },
    assetNames: {
      BTC: 'Bitcoin',
      ETH: 'Ethereum',
      XLM: 'Stellar',
    },
    modeToggle: {
      label: 'Trading mode',
      practice: 'Practice',
      practiceSubtitle: 'virtual xLM, no on-chain risk',
      onChain: 'On-Chain',
      onChainSubtitle: 'Live Stellar smart contracts',
      connectRequired: 'Connect wallet to switch to On-Chain mode',
    },
  },
  tournament: {
    title: 'Tournaments',
    description:
      'Compete against other predictors in structured tournament brackets. Climb the leaderboard, earn exclusive rewards, and prove your market intuition.',
    modesTitle: 'Tournament Formats',
    modesSubtitle:
      'Two competitive modes are planned, each rewarding different prediction strategies.',
    joinCTA: 'Join Tournament',
    ctaDisabledHint: 'Tournament mode launches after mainnet. Connect your wallet to be notified.',
  },
  predictionHelp: {
    ariaLabel: 'Help: Legend and Precision rules',
    ariaClose: 'Close prediction help',
    title: 'Prediction Rules',
    upDownLabel: 'UP/DOWN',
    upDownDescription:
      'Predict whether the asset price will go UP or DOWN by the end of the round.',
    precisionLabel: 'Precision',
    precisionDescription:
      'Precision specifies the exact target price value with up to 4 decimal places.',
    legendLabel: 'Legend',
    legendDescription:
      'Legend is an optional high-reward mode where you predict the exact target price for a bonus.',
  },
  leaderboard: {
    title: 'Leaderboard',
    loading: 'Loading leaderboard...',
    timeRangeFilter: 'Time range filter',
    filters: {
      all: 'all',
      daily: 'daily',
      weekly: 'weekly',
      monthly: 'monthly',
    },
    podiumAriaLabel: 'Top three leaderboard podium',
    rankedListAriaLabel: 'Leaderboard ranked list',
    columns: {
      rank: 'Rank',
      player: 'Player',
      score: 'Score',
    },
    sortByRank: 'Sort by rank',
    sortByScore: 'Sort by score',
    walletSummary: {
      heading: 'Current wallet summary',
      rank: 'Rank #{{rank}}',
      unranked: 'Unranked',
      unrankedSubtitle: 'Predictions will place you on the leaderboard.',
      rankedHint: 'Keep making accurate predictions to move up the leaderboard.',
      unrankedHint:
        'Your connected wallet has not yet appeared on the leaderboard. Continue playing to earn a rank.',
      fallbackWallet: 'Your wallet',
    },
    emptyState: {
      title: 'No leaderboard data yet',
      message: 'Be the first to make a prediction and claim the top spot.',
    },
  },
  testFallback: 'Fallback test',
};

export default en;
