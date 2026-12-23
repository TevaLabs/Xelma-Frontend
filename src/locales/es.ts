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
  settings: {
    eyebrow: 'Preferencias',
    title: 'Ajustes',
    subtitle:
      'Ajusta Xelma a tu gusto. Todas las preferencias se guardan localmente en este navegador y nunca se envían al servidor.',
    resetToDefaults: 'Restablecer valores predeterminados',
    status: {
      autoSaved: 'Guardado automático',
      motionReduced: 'El movimiento está reducido actualmente.',
      motionFull: 'El movimiento está activo por completo actualmente.',
      systemPreference: 'prefers-reduced-motion del sistema:',
      override: 'Anulación:',
    },
    network: {
      title: 'Red',
      description: 'Decide si Xelma muestra una insignia de red de liquidación en la barra de navegación.',
      toggleTitle: 'Mostrar insignia de red',
      toggleDescription:
        'Muestra una etiqueta Mainnet / Testnet junto a los controles de la cartera. Útil cuando trabajas con varios despliegues de Stellar.',
      preview: 'Vista previa',
      badgeHidden: 'Insignia oculta por la preferencia actual.',
      previewShown: 'La insignia aparece junto a los controles de la cartera en la barra de navegación.',
      previewHidden: 'La insignia está oculta — solo se muestran los controles de la cartera en la barra de navegación.',
    },
    density: {
      title: 'Densidad del panel',
      description: 'Elige entre un diseño del panel cómodo o compacto.',
      toggleTitle: 'Panel compacto',
      toggleDescription:
        'Reduce el relleno y el espaciado del panel, sobre todo en pantallas de teléfono estrechas.',
    },
    sound: {
      title: 'Sonido',
      description: 'Interruptor general de los efectos de sonido (alertas de ronda, confirmaciones de apuesta, …).',
      toggleTitle: 'Activar efectos de sonido',
      toggleDescription:
        'Si está desactivado, Xelma no reproduce audio sin importar qué eventos de ronda ocurran. El sonido está silenciado por defecto hasta que lo actives.',
      testHint:
        '¿Quieres comprobar cómo suena? Pulsa el botón de prueba — reproduce un breve tono de confirmación.',
      testButton: 'Probar sonido',
    },
    streamer: {
      title: 'Modo streamer',
      description:
        'Refleja la opción del perfil público. Úsalo como interruptor rápido sin abrir el modal del perfil.',
      toggleTitle: 'Modo streamer',
      toggleDescription:
        'Indica en tu perfil público que eres streamer. Refleja el interruptor de Perfil → Editar perfil, para que no tengas que buscarlo en los ajustes del perfil.',
    },
    motion: {
      title: 'Movimiento',
      description:
        'Anula la preferencia <code>prefers-reduced-motion</code> del navegador / sistema operativo para Xelma.',
      legend: 'Preferencia de movimiento',
      options: {
        system: {
          label: 'Igual que el sistema',
          description: 'Usa la configuración actual de tu sistema operativo / navegador.',
        },
        reduce: {
          label: 'Reducir siempre',
          description: 'Fuerza un movimiento más tranquilo aunque tu sistema lo permita.',
        },
        noPreference: {
          label: 'No reducir nunca',
          description: 'Reproduce siempre el movimiento completo, ignorando el ajuste del sistema.',
        },
      },
      noteLabel: 'Nota:',
      noteIntro: 'Xelma ya respeta la configuración del sistema globalmente mediante CSS.',
      noteSystemReduce: 'Tu sistema operativo solicita actualmente movimiento <code>reduce</code>.',
      noteSystemAllow:
        'Tu sistema operativo permite actualmente movimiento <code>no-preference</code>.',
      noteOutro: 'Usa estos controles solo si quieres anular esa configuración.',
    },
    developer: {
      title: 'Desarrollador',
      description: 'Inspecciona la configuración on-chain a la que está conectada esta compilación.',
      viewConfig: 'Ver configuración del contrato',
    },
    footer: 'Las preferencias se guardan en <code>localStorage</code> bajo <keyCode>{{key}}</keyCode>.',
    toasts: {
      resetTitle: 'Ajustes restablecidos',
      resetDescription: 'Todas las preferencias han vuelto a sus valores predeterminados.',
      testSoundErrorTitle: 'No se pudo reproducir el sonido de prueba',
      testSoundErrorDescription: 'Puede que tu navegador esté bloqueando el audio o que el sonido esté desactivado.',
      testSoundSuccessTitle: 'Sonido de prueba reproducido',
      testSoundSuccessDescription: 'Actívalo o desactívalo con el interruptor de arriba.',
    },
  },
  connect: {
    title: 'Conectar cartera',
    subtitle: 'Conecta tu cartera Freighter para comenzar',
    watchOnlyTitle: 'Modo solo lectura',
    watchOnlySubtitle: 'Viendo una dirección sin capacidad de firma',
    disconnect: 'Desconectar',
    continueToDashboard: 'Continuar al panel',
    watchOnly: {
      toggle: 'Solo lectura: ver una dirección sin firmar',
      active: 'Dirección de solo lectura activa',
      network: 'Red',
      mainnet: 'Red principal',
      testnet: 'Red de prueba',
      addressLabel: 'Dirección Stellar',
      addressPlaceholder: 'GABCDEFGHIJKLMNOPQRSTUVWXYZ...',
      addressValid: 'La dirección es válida y existe en {{network}}',
      addressHelper: 'Introduce una dirección Stellar de 56 caracteres (empieza por G en Mainnet)',
      validatingAddress: 'Validando dirección',
      validating: 'Validando...',
      viewButton: 'Ver en modo solo lectura',
    },
    toasts: {
      invalidAddress: 'Introduce una dirección Stellar válida',
    },
  },
  chat: {
    title: 'Chat en vivo',
    ariaLabel: 'Chat en vivo',
    toggleSidebar: 'Mostrar u ocultar el chat',
    onlineCount_one: '{{count}} usuario en línea',
    onlineCount_other: '{{count}} usuarios en línea',
    empty: {
      title: 'Aún no hay mensajes',
      description: 'Sé el primero en escribir algo en el chat.',
    },
    offline: {
      title: 'Sin conexión',
      description: 'Vuelve a conectarte para ver y enviar mensajes.',
      banner: 'El chat está desconectado - no se pueden enviar mensajes',
    },
    placeholder: 'Escribe un mensaje...',
    placeholderOffline: 'Chat desconectado...',
    messageInput: 'Campo de mensaje',
    send: 'Enviar mensaje',
    errors: {
      tooLong: 'Mensaje demasiado largo (máximo {{max}} caracteres)',
      sendFailed: 'No se pudo enviar el mensaje. Comprueba tu conexión e inténtalo de nuevo.',
    },
  },
};

export default es;
