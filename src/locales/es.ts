const es = {
  navbar: {
    nav: {
      terminal: 'Terminal',
      pools: 'Pools',
      tournament: 'Torneo',
      leaderboard: 'Clasificación',
      learn: 'Aprender',
      profile: 'Perfil',
    },
    connectWallet: 'Conectar cartera',
    connected: 'Conectado',
    connecting: 'Conectando…',
    menu: 'Menú',
    openMobileMenu: 'Abrir menú móvil',
    closeMenu: 'Cerrar menú',
    balance: 'Saldo',
    address: 'Dirección',
    networkMainnet: 'Red principal',
    networkTestnet: 'Red de prueba',
    stellarNetwork: 'Red Stellar: {{network}}',
    languageLabel: 'Idioma',
    mobileNavigationMenu: 'Menú de navegación móvil',
  },
  landing: {
    badge: 'Infraestructura de predicción Stellar',
    headline1: 'Lee el mercado.',
    headline2: 'Demuestra tu llamada.',
    subtitle:
      'Xelma es un mercado de predicción sin confianza y de doble modo en Stellar — donde la inteligencia colectiva se encuentra con la liquidación on-chain. Practica con XLM virtual. No se requiere depósito.',
    enterTerminal: 'Entrar a la terminal de predicción',
    howItWorks: 'Cómo funciona',
    starterNote: 'Las cuentas nuevas comienzan con 1,000 vXLM de práctica en la red de prueba de Stellar.',
    cachedMetrics: 'Mostrando métricas en caché',
    cachedMetricsDescription: 'Las métricas en vivo no están disponibles temporalmente. Mostrando las cifras conocidas más recientes.',
    roundsResolved: 'Rondas resueltas',
    practiceVolume: 'Volumen de práctica',
    activePredictors: 'Predictores activos',
    howItWorksSection: {
      title: 'Cómo funciona',
      subtitle: 'Comienza a predecir tendencias del mercado en Stellar en tres sencillos pasos.',
      step1: {
        stepNumber: '01',
        title: 'Conectar Freighter',
        description: 'Vincular tu cartera Stellar Freighter para acceder a predicciones en la red de prueba de forma segura.'
      },
      step2: {
        stepNumber: '02',
        title: 'Practicar vXLM',
        description: 'Recibe 1,000 vXLM de práctica automáticamente para explorar predicciones sin riesgo.'
      },
      step3: {
        stepNumber: '03',
        title: 'Enviar predicción',
        description: 'Elige el modo Direccional o de Precisión y asegura tu pronóstico de precio en la cadena.'
      }
    },
  },
  tournament: {
    title: 'Torneos',
    description:
      'Compite contra otros predictores en brackets de torneo estructurados. Sube en la clasificación, gana recompensas exclusivas y demuestra tu intuición de mercado.',
    modesTitle: 'Formatos de Torneo',
    modesSubtitle:
      'Dos modos competitivos están planeados, cada uno recompensando diferentes estrategias de predicción.',
    joinCTA: 'Unirse al Torneo',
    ctaDisabledHint: 'El modo torneo se lanza después del mainnet. Conecta tu billetera para ser notificado.',
  },
  predictionHelp: {
    ariaLabel: 'Ayuda: Reglas de Leyenda y Precisión',
    ariaClose: 'Cerrar ayuda de predicción',
    title: 'Reglas de predicción',
    upDownLabel: 'ARRIBA/ABAJO',
    upDownDescription:
      'Predice si el precio del activo subirá o bajará al final de la ronda.',
    precisionLabel: 'Precisión',
    precisionDescription:
      'La precisión especifica el valor exacto del precio objetivo con hasta 4 decimales.',
    legendLabel: 'Leyenda',
    legendDescription:
      'Leyenda es un modo opcional de alta recompensa donde predices el precio objetivo exacto para obtener un bono.',
  },
  footer: {
    description: 'Inteligencia colectiva de mercado en Stellar',
  },
  notFound: {
    signalLost: 'Señal perdida',
    unknownRoute: 'Ruta desconocida',
    title: 'Esta ruta no existe',
    description: 'La ruta a la que llegaste no tiene un destino en la terminal de predicción. Es posible que se haya movido o que nunca haya existido.',
    tipLabel: 'Consejo:',
    tip: 'Vuelve al panel para explorar rondas y grupos activos.',
    backHome: 'Volver al inicio',
    openTerminal: 'Abrir terminal',
  },
  dashboard: {
    refresh: 'Actualizar',
    walletPrompt: {
      message: 'Conecta tu cartera para enviar predicciones.',
      connectNow: 'Conectar ahora',
    },
    spectate: {
      title: 'Modo espectador',
      description: 'Observa precios en vivo, líneas de tiempo y rondas abiertas. Conecta una cartera para enviar predicciones.',
      connectToPredict: 'Conecta tu cartera para predecir',
    },
    emptyState: {
      noActiveRounds: {
        title: 'No hay rondas activas',
        description: 'Aprende cómo funciona el juego o actualiza para ver rondas nuevas.',
      },
      noAssetRounds: {
        title: 'No hay rondas de {{asset}} disponibles',
        description:
          'Actualmente no hay rondas activas para {{assetName}}. Prueba a seleccionar otro activo o vuelve más tarde.',
      },
    },
    sorobanInspector: {
      title: 'Inspector Soroban',
      description: 'Posición de la cartera y estado de la ronda, solo lectura.',
      loading: 'Cargando…',
      rpcFallback: 'Respaldo RPC: {{error}}',
    },
    share: {
      button: 'Compartir',
      copyAriaLabel: 'Copiar enlace para compartir',
      copied: 'Enlace copiado al portapapeles',
      copyError: 'No se pudo copiar el enlace',
    },
    assetNames: {
      BTC: 'Bitcoin',
      ETH: 'Ethereum',
      XLM: 'Stellar',
    },
    modeToggle: {
      label: 'Modo de trading',
      practice: 'Práctica',
      practiceSubtitle: 'xLM virtual, sin riesgo en cadena',
      onChain: 'En cadena',
      onChainSubtitle: 'Contratos inteligentes Stellar en vivo',
      connectRequired: 'Conecta tu cartera para cambiar al modo En cadena',
    },
  },
  leaderboard: {
    title: 'Clasificación',
    loading: 'Cargando clasificación...',
    timeRangeFilter: 'Filtro de rango de tiempo',
    filters: {
      all: 'todo',
      daily: 'diario',
      weekly: 'semanal',
      monthly: 'mensual',
    },
    podiumAriaLabel: 'Podio de los tres mejores de la clasificación',
    rankedListAriaLabel: 'Lista clasificada',
    columns: {
      rank: 'Posición',
      player: 'Jugador',
      score: 'Puntuación',
    },
    sortByRank: 'Ordenar por posición',
    sortByScore: 'Ordenar por puntuación',
    walletSummary: {
      heading: 'Resumen de cartera actual',
      rank: 'Posición #{{rank}}',
      unranked: 'Sin clasificar',
      unrankedSubtitle: 'Las predicciones te colocarán en la clasificación.',
      rankedHint: 'Sigue haciendo predicciones precisas para subir en la clasificación.',
      unrankedHint:
        'Tu cartera conectada aún no aparece en la clasificación. Sigue jugando para obtener una posición.',
      fallbackWallet: 'Tu cartera',
    },
    emptyState: {
      title: 'Aún no hay datos de clasificación',
      message: 'Sé el primero en hacer una predicción y reclamar el primer lugar.',
    },
  },
  testFallback: 'Prueba de respaldo',
};

export default es;
