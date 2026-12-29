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
  settings: {
    eyebrow: 'Preferences',
    title: 'Settings',
    subtitle:
      'Tweak Xelma to your liking. All preferences are saved locally in this browser and never sent to the server.',
    resetToDefaults: 'Reset to defaults',
    status: {
      autoSaved: 'Auto-saved',
      motionReduced: 'Motion is currently reduced.',
      motionFull: 'Motion is currently in full effect.',
      systemPreference: 'System prefers-reduced-motion:',
      override: 'Override:',
    },
    network: {
      title: 'Network',
      description: 'Decide whether Xelma shows a settlement-network badge in the navbar.',
      toggleTitle: 'Show network badge',
      toggleDescription:
        'Display a Mainnet / Testnet pill next to the wallet controls. Useful when juggling multiple Stellar deployments.',
      preview: 'Preview',
      badgeHidden: 'Badge hidden by current preference.',
      previewShown: 'The badge appears next to the wallet controls in the navbar.',
      previewHidden: 'The badge is hidden — only your wallet controls show in the navbar.',
    },
    density: {
      title: 'Dashboard density',
      description: 'Choose between a comfortable or compact dashboard layout.',
      toggleTitle: 'Compact dashboard',
      toggleDescription:
        'Reduce padding and spacing on the dashboard, most noticeable on narrow phone screens.',
    },
    sound: {
      title: 'Sound',
      description: 'Master toggle for UI sound effects (round alerts, bet confirms, …).',
      toggleTitle: 'Enable sound effects',
      toggleDescription:
        'When disabled, Xelma plays no audio no matter what individual round events fire. Sound is muted by default until you opt in.',
      testHint:
        'Want to confirm what this sounds like? Press the test button — it plays a short confirmation tone.',
      testButton: 'Test sound',
    },
    streamer: {
      title: 'Streamer mode',
      description:
        'Mirror of the public profile flag. Use this as a quick toggle without opening the profile modal.',
      toggleTitle: 'Streamer mode',
      toggleDescription:
        "Highlight that you're a streamer on your public profile. This mirrors the toggle inside the Profile → Edit profile modal, so you don't need to dig into profile settings to flip it.",
    },
    motion: {
      title: 'Motion',
      description:
        'Override the browser / operating system <code>prefers-reduced-motion</code> preference for Xelma.',
      legend: 'Motion preference',
      options: {
        system: {
          label: 'Match system',
          description: 'Use whatever your operating system / browser is currently set to.',
        },
        reduce: {
          label: 'Always reduce',
          description: 'Force quieter, calmer motion even if your system allows it.',
        },
        noPreference: {
          label: 'Never reduce',
          description: 'Always play full motion, ignoring the OS reduced-motion setting.',
        },
      },
      noteLabel: 'Note:',
      noteIntro: 'Xelma already honors the system setting globally via CSS.',
      noteSystemReduce: 'Your operating system is currently asking for <code>reduce</code> motion.',
      noteSystemAllow:
        'Your operating system is currently allowing <code>no-preference</code> motion.',
      noteOutro: 'Use these controls only if you want to override that.',
    },
    developer: {
      title: 'Developer',
      description: 'Inspect the on-chain configuration this build is connected to.',
      viewConfig: 'View contract config',
    },
    footer: 'Preferences live in <code>localStorage</code> under <keyCode>{{key}}</keyCode>.',
    toasts: {
      resetTitle: 'Settings reset',
      resetDescription: 'All preferences are back to their defaults.',
      testSoundErrorTitle: 'Could not play test sound',
      testSoundErrorDescription: 'Your browser may be blocking audio, or sound is disabled.',
      testSoundSuccessTitle: 'Played test sound',
      testSoundSuccessDescription: 'Enable / disable in the toggle above.',
    },
  },
  connect: {
    title: 'Connect Wallet',
    subtitle: 'Connect your Freighter wallet to get started',
    watchOnlyTitle: 'Watch-Only Mode',
    watchOnlySubtitle: 'Viewing an address without signing capability',
    disconnect: 'Disconnect',
    continueToDashboard: 'Continue to Dashboard',
    watchOnly: {
      toggle: 'Watch-only: view an address without signing',
      active: 'Watch-only address active',
      network: 'Network',
      mainnet: 'Mainnet',
      testnet: 'Testnet',
      addressLabel: 'Stellar Address',
      addressPlaceholder: 'GABCDEFGHIJKLMNOPQRSTUVWXYZ...',
      addressValid: 'Address is valid and exists on {{network}}',
      addressHelper: 'Enter a 56-character Stellar address (starts with G for Mainnet)',
      validatingAddress: 'Validating address',
      validating: 'Validating...',
      viewButton: 'View in Watch-Only Mode',
    },
    toasts: {
      invalidAddress: 'Please enter a valid Stellar address',
    },
  },
  chat: {
    title: 'Live Chat',
    ariaLabel: 'Live chat',
    toggleSidebar: 'Toggle chat sidebar',
    onlineCount_one: '{{count}} user online',
    onlineCount_other: '{{count}} users online',
    empty: {
      title: 'No messages yet',
      description: 'Be the first to say something in the chat.',
    },
    offline: {
      title: 'No connection',
      description: 'Reconnect to see and send messages.',
      banner: 'Chat is offline - messages cannot be sent',
    },
    placeholder: 'Type a message...',
    placeholderOffline: 'Chat offline...',
    messageInput: 'Message input',
    send: 'Send message',
    errors: {
      tooLong: 'Message too long (max {{max}} characters)',
      sendFailed: 'Message could not be sent. Check your connection and try again.',
    },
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
  testFallback: 'Fallback test',
};

export default en;
