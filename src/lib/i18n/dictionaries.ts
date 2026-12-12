import type {
  PassportField,
  PassportSignalField,
  PassportSuggestionField,
} from "@/lib/passport";
import type { PainIntensity, PhraseId } from "@/lib/phrases";
import type { SpeechRate, TextSize } from "@/lib/settings";
import type { BuiltinWordId, CategoryId } from "@/lib/vocabulary";

export type Locale = "es" | "en";

export const DEFAULT_LOCALE: Locale = "es";

export interface Dictionary {
  app: {
    name: string;
    tagline: string;
    description: string;
    skipToContent: string;
  };
  header: {
    settings: string;
    switchLanguage: string;
    switchLanguageLabel: string;
  };
  nav: {
    label: string;
    speakNow: string;
    myVoice: string;
    passport: string;
  };
  phrases: Record<PhraseId, string>;
  pain: {
    groupLabel: string;
    intensities: Record<PainIntensity, string>;
    phrases: Record<PainIntensity, string>;
  };
  speakNow: {
    phrasesLabel: string;
    morePhrases: string;
    fewerPhrases: string;
    repeat: string;
    back: string;
    speechUnavailable: string;
    disclaimer: string;
  };
  voice: {
    pageTitle: string;
    storageUnavailable: string;
    categories: Record<CategoryId, string>;
    words: Record<BuiltinWordId, string>;
    composer: {
      sectionLabel: string;
      empty: string;
      speak: string;
      show: string;
      deleteLast: string;
      clearAll: string;
      saveFavorite: string;
      saveFavoriteChanges: string;
      cancelFavoriteEdit: string;
      editingFavoriteNotice: string;
      removeWordPrefix: string;
      moreActionsLabel: string;
      dismissStatus: string;
    };
    board: {
      categoriesLabel: string;
      wordsRegionLabel: string;
    };
    favorites: {
      heading: string;
      empty: string;
      speakPrefix: string;
      edit: string;
      editPrefix: string;
      delete: string;
      deletePrefix: string;
      savedStatus: string;
      updatedStatus: string;
      duplicateStatus: string;
      deletedStatus: string;
      confirmDeleteTitle: string;
      confirmDeleteAction: string;
      cancelAction: string;
    };
    customWords: {
      addWord: string;
      empty: string;
      addPrefix: string;
      edit: string;
      editPrefix: string;
      delete: string;
      deletePrefix: string;
      dialogAddTitle: string;
      dialogEditTitle: string;
      inputLabel: string;
      inputPlaceholder: string;
      charactersLimitSeparator: string;
      save: string;
      cancel: string;
      errorEmpty: string;
      errorTooLong: string;
      errorDuplicate: string;
      confirmDeleteTitle: string;
      confirmDeleteAction: string;
      addedStatus: string;
      updatedStatus: string;
      deletedStatus: string;
    };
    dialog: {
      speak: string;
      back: string;
    };
    phraseHelper: {
      button: string;
      consentTitle: string;
      consentBody: string;
      consentAccuracyNote: string;
      consentRevokeNote: string;
      consentAccept: string;
      consentCancel: string;
      dialogTitle: string;
      wordsLabel: string;
      outputLanguageLabel: string;
      languageSpanish: string;
      languageEnglish: string;
      loading: string;
      chooseHint: string;
      optionSpeakPrefix: string;
      metricsLabel: string;
      metricsMsUnit: string;
      metricsTokensPerSecondUnit: string;
      retry: string;
      back: string;
      errorOffline: string;
      errorRateLimited: string;
      errorRateLimitedWithSecondsPrefix: string;
      errorRateLimitedWithSecondsSuffix: string;
      errorTooManyWords: string;
      errorMalformed: string;
      errorTimeout: string;
      errorGeneric: string;
    };
    attribution: {
      prefix: string;
      symbolsName: string;
      authorSeparator: string;
      licenseName: string;
    };
  };
  passport: {
    pageTitle: string;
    sharedPageTitle: string;
    intro: string;
    privacyNotice: string;
    storageUnavailable: string;
    formSectionLabel: string;
    fields: Record<
      PassportField,
      {
        label: string;
        example: string;
      }
    >;
    suggestionsGroupLabel: string;
    suggestions: Record<PassportSuggestionField, readonly string[]>;
    charactersLimitSeparator: string;
    clear: {
      button: string;
      confirmTitle: string;
      confirmPreview: string;
      confirmAction: string;
      cancelAction: string;
      clearedStatus: string;
    };
    preview: {
      heading: string;
      empty: string;
    };
    view: {
      defaultHeading: string;
      avoidBadge: string;
      signalsHeading: string;
      signalLabels: Record<PassportSignalField, string>;
    };
    share: {
      heading: string;
      warning: string;
      generateButton: string;
      emptyHint: string;
      qrLabel: string;
      viewFullscreen: string;
      copyLink: string;
      copiedStatus: string;
      manualCopyNotice: string;
      manualCopyLabel: string;
      qrTooLongError: string;
      fullscreenTitle: string;
      fullscreenHint: string;
      fullscreenBack: string;
    };
    shared: {
      reading: string;
      errorHeading: string;
      errorMissing: string;
      errorUnsupportedVersion: string;
      errorInvalid: string;
      createMine: string;
    };
    dismissStatus: string;
  };
  settings: {
    pageTitle: string;
    intro: string;
    storageUnavailable: string;
    dismissStatus: string;
    textSize: {
      heading: string;
      description: string;
      options: Record<TextSize, string>;
    };
    contrast: {
      heading: string;
      description: string;
      off: string;
      on: string;
    };
    language: {
      heading: string;
      description: string;
      spanish: string;
      english: string;
    };
    voice: {
      heading: string;
      description: string;
      unsupported: string;
      noVoicesForLanguage: string;
      savedVoiceMissing: string;
      selectLabel: string;
      automaticOption: string;
      rateHeading: string;
      rates: Record<SpeechRate, string>;
      testButton: string;
      testPhrase: string;
      testFailed: string;
    };
    phoneUsage: {
      heading: string;
      offlineStatus: {
        checking: string;
        active: string;
        preparing: string;
        inactive: string;
        unsupported: string;
      };
      installButton: string;
      iosInstructions: string;
      alreadyInstalled: string;
      offlineVoiceNotice: string;
    };
    clearData: {
      heading: string;
      description: string;
      sharedLinksNotice: string;
      button: string;
      confirmTitle: string;
      confirmPreview: string;
      confirmAction: string;
      cancelAction: string;
      clearedStatus: string;
      clearFailedStatus: string;
    };
    phraseHelper: {
      heading: string;
      description: string;
      statusAllowed: string;
      statusNotAllowed: string;
      revokeButton: string;
      revokedStatus: string;
    };
    privacy: {
      heading: string;
      localOnly: string;
      phraseHelper: string;
      noAccountsOrEmergency: string;
      systemVoices: string;
    };
  };
  notFound: {
    pageTitle: string;
    heading: string;
    description: string;
    backToSpeakNow: string;
  };
}

export const dictionaries: Record<Locale, Dictionary> = {
  es: {
    app: {
      name: "Leafi",
      tagline: "Tu forma de comunicarte importa.",
      description:
        "Comunicador accesible con frases grandes con voz, tablero de pictogramas y pasaporte de comunicación por QR.",
      skipToContent: "Saltar al contenido",
    },
    header: {
      settings: "Ajustes",
      switchLanguage: "English",
      switchLanguageLabel: "English — cambiar idioma a inglés",
    },
    nav: {
      label: "Pantallas de Leafi",
      speakNow: "Hablar ya",
      myVoice: "Mi voz",
      passport: "Pasaporte",
    },
    phrases: {
      help: "Necesito ayuda",
      pain: "Tengo dolor",
      cold: "Tengo frío",
      hot: "Tengo calor",
      thirsty: "Tengo sed",
      bathroom: "Necesito ir al baño",
      uncomfortable: "Algo me molesta",
      rest: "Necesito descansar",
      notUnderstood: "No entendí",
      moreTime: "Necesito más tiempo",
      question: "Quiero hacer una pregunta",
    },
    pain: {
      groupLabel: "Intensidad del dolor (opcional)",
      intensities: {
        mild: "Un poco",
        moderate: "Bastante",
        severe: "Mucho",
      },
      phrases: {
        mild: "Tengo un poco de dolor",
        moderate: "Tengo bastante dolor",
        severe: "Tengo mucho dolor",
      },
    },
    speakNow: {
      phrasesLabel: "Frases para hablar ya",
      morePhrases: "Más frases",
      fewerPhrases: "Menos frases",
      repeat: "Repetir",
      back: "Volver",
      speechUnavailable:
        "Este teléfono no puede leer en voz alta. Mostrá la pantalla.",
      disclaimer:
        "Leafi ayuda a comunicarse. No es un servicio de emergencia ni una evaluación médica.",
    },
    voice: {
      pageTitle: "Mi voz",
      storageUnavailable:
        "Este teléfono no permite guardar los cambios. Podés seguir usando Mi voz, pero al cerrar no se guardarán.",
      categories: {
        basics: "Básicas",
        needs: "Necesidades",
        emotions: "Emociones",
        people: "Personas",
        activities: "Actividades",
        health: "Salud",
        places: "Lugares",
        own: "Mis palabras",
      },
      words: {
        want: "Quiero",
        dontWant: "No quiero",
        yes: "Sí",
        no: "No",
        more: "Más",
        please: "Por favor",
        thankYou: "Gracias",
        iFeel: "Me siento",
        food: "comer",
        drink: "tomar algo",
        toilet: "baño",
        sleep: "dormir",
        rest: "descansar",
        shower: "ducharme",
        blanket: "manta",
        happy: "bien",
        sad: "triste",
        angry: "enojo",
        worried: "preocupación",
        afraid: "miedo",
        family: "familia",
        mum: "mamá",
        dad: "papá",
        nurse: "enfermería",
        doctor: "médico",
        teacher: "docente",
        walk: "caminar",
        play: "jugar",
        read: "leer",
        music: "música",
        outside: "salir",
        medicine: "remedio",
        thermometer: "fiebre",
        headache: "dolor de cabeza",
        stomachache: "dolor de panza",
        toothache: "dolor de muela",
        glasses: "anteojos",
        wheelchair: "silla de ruedas",
        house: "casa",
        school: "escuela",
        shop: "tienda",
        park: "plaza",
      },
      composer: {
        sectionLabel: "Mensaje actual",
        empty: "Tocá palabras abajo para armar tu mensaje.",
        speak: "Hablar",
        show: "Mostrar",
        deleteLast: "Borrar última",
        clearAll: "Borrar todo",
        saveFavorite: "Guardar como favorita",
        saveFavoriteChanges: "Guardar cambios",
        cancelFavoriteEdit: "Cancelar edición",
        editingFavoriteNotice: "Editando favorita",
        removeWordPrefix: "Quitar del mensaje:",
        moreActionsLabel: "Más acciones del mensaje",
        dismissStatus: "Cerrar",
      },
      board: {
        categoriesLabel: "Categorías de palabras",
        wordsRegionLabel: "Palabras de la categoría",
      },
      favorites: {
        heading: "Favoritas",
        empty:
          "Todavía no guardaste favoritas. Armá un mensaje y tocá «Guardar como favorita».",
        speakPrefix: "Decir favorita:",
        edit: "Editar",
        editPrefix: "Editar favorita:",
        delete: "Borrar",
        deletePrefix: "Borrar favorita:",
        savedStatus: "Guardada en favoritas.",
        updatedStatus: "Favorita actualizada.",
        duplicateStatus: "Esa frase ya está en tus favoritas.",
        deletedStatus: "Favorita borrada.",
        confirmDeleteTitle: "¿Borrar esta favorita?",
        confirmDeleteAction: "Borrar",
        cancelAction: "Cancelar",
      },
      customWords: {
        addWord: "Agregar palabra",
        empty:
          "Todavía no agregaste palabras propias. Tocá «Agregar palabra» para crear una.",
        addPrefix: "Agregar al mensaje:",
        edit: "Editar",
        editPrefix: "Editar palabra:",
        delete: "Borrar",
        deletePrefix: "Borrar palabra:",
        dialogAddTitle: "Agregar palabra",
        dialogEditTitle: "Editar palabra",
        inputLabel: "Palabra o frase corta (hasta 40 caracteres)",
        inputPlaceholder: "Por ejemplo: mate",
        charactersLimitSeparator: "/",
        save: "Guardar",
        cancel: "Cancelar",
        errorEmpty: "Escribí una palabra antes de guardar.",
        errorTooLong: "Máximo 40 caracteres.",
        errorDuplicate: "Esa palabra ya está en Mis palabras.",
        confirmDeleteTitle: "¿Borrar esta palabra?",
        confirmDeleteAction: "Borrar",
        addedStatus: "Palabra agregada.",
        updatedStatus: "Palabra actualizada.",
        deletedStatus: "Palabra borrada.",
      },
      dialog: {
        speak: "Hablar",
        back: "Volver",
      },
      phraseHelper: {
        button: "Armar la frase",
        consentTitle: "Antes de usar «Armar la frase»",
        consentBody:
          "Para proponer hasta 3 oraciones, las palabras que elegiste se envían por internet a Nebius. Leafi no guarda ni registra tus palabras.",
        consentAccuracyNote:
          "Las frases propuestas pueden equivocarse. Revisalas siempre: nada se lee ni cambia tu mensaje sin que lo toques.",
        consentRevokeNote:
          "Podés retirar este permiso cuando quieras en Ajustes o con «Borrar mis datos».",
        consentAccept: "Acepto y continuar",
        consentCancel: "Cancelar",
        dialogTitle: "Armar la frase",
        wordsLabel: "Tus palabras",
        outputLanguageLabel: "Idioma de las opciones",
        languageSpanish: "Español",
        languageEnglish: "English",
        loading: "Armando opciones con tus palabras...",
        chooseHint:
          "Tocá una opción para leerla y mostrarla en pantalla. Tu mensaje original no se borra.",
        optionSpeakPrefix: "Elegir y leer:",
        metricsLabel: "Datos de esta respuesta",
        metricsMsUnit: "ms",
        metricsTokensPerSecondUnit: "tok/s",
        retry: "Intentar de nuevo",
        back: "Volver",
        errorOffline:
          "No hay conexión a internet. Podés volver y usar tu mensaje original como siempre.",
        errorRateLimited:
          "Se alcanzó el límite de pedidos por ahora. Esperá un momento o volvé para usar tu mensaje original.",
        errorRateLimitedWithSecondsPrefix:
          "Se alcanzó el límite de pedidos. Esperá unos ",
        errorRateLimitedWithSecondsSuffix:
          " segundos o volvé para usar tu mensaje original.",
        errorTooManyWords:
          "Hay demasiadas palabras para armar la frase (máximo 12). Podés quitar alguna o usar tu mensaje original.",
        errorMalformed:
          "No se pudieron leer las opciones devueltas. Tu mensaje original sigue intacto.",
        errorTimeout:
          "El servicio tardó demasiado en responder. Tu mensaje original sigue intacto.",
        errorGeneric:
          "No se pudieron proponer frases ahora. Tu mensaje original sigue intacto.",
      },
      attribution: {
        prefix: "Pictogramas: ",
        symbolsName: "Mulberry Symbols",
        authorSeparator: " © Steve Lee, ",
        licenseName: "CC BY-SA 4.0",
      },
    },
    passport: {
      pageTitle: "Mi forma de comunicarme",
      sharedPageTitle: "Pasaporte de comunicación",
      intro:
        "Completá solo lo que quieras compartir. Se guarda en este teléfono mientras escribís.",
      privacyNotice:
        "No escribas diagnósticos, documentos, direcciones ni teléfonos.",
      storageUnavailable:
        "Este teléfono no permite guardar los cambios. Podés completar y generar el QR, pero al cerrar no se guardará.",
      formSectionLabel: "Datos del pasaporte",
      fields: {
        name: {
          label: "Cómo llamarme",
          example: "Ejemplo: Sofi",
        },
        prefer: {
          label: "Cómo prefiero que me hablen",
          example: "Ejemplo: Frases cortas. Dame tiempo para responder.",
        },
        helps: {
          label: "Qué me ayuda",
          example: "Ejemplo: Mostrame opciones o escribime.",
        },
        avoid: {
          label: "Qué conviene evitar",
          example: "Ejemplo: No hables por mí ni me apures.",
        },
        yes: {
          label: 'Cómo digo "sí"',
          example: "Ejemplo: Asiento con la cabeza",
        },
        no: {
          label: 'Cómo digo "no"',
          example: "Ejemplo: Muevo la cabeza o levanto la mano",
        },
        dontKnow: {
          label: 'Cómo digo "no sé"',
          example: "Ejemplo: Levanto los hombros",
        },
        pause: {
          label: "Cómo pido una pausa",
          example: "Ejemplo: Levanto la palma abierta",
        },
        note: {
          label: "Una nota",
          example: "Ejemplo: Uso este teléfono para comunicarme.",
        },
      },
      suggestionsGroupLabel: "Sugerencias para agregar",
      suggestions: {
        prefer: [
          "Frases cortas",
          "Una pregunta a la vez",
          "Dame tiempo para responder",
          "Lenguaje directo",
        ],
        helps: [
          "Mostrame opciones",
          "Escribime",
          "Dejame señalar",
          "Confirmá que me entendiste",
        ],
        avoid: [
          "No hables por mí",
          "No me apures",
          "No hagas varias preguntas juntas",
          "No asumas que no entiendo",
        ],
      },
      charactersLimitSeparator: "/",
      clear: {
        button: "Borrar pasaporte",
        confirmTitle: "¿Borrar el pasaporte?",
        confirmPreview:
          "Se borrarán todos los campos guardados en este teléfono.",
        confirmAction: "Borrar",
        cancelAction: "Cancelar",
        clearedStatus: "Pasaporte borrado.",
      },
      preview: {
        heading: "Vista previa",
        empty:
          "Completá al menos un campo para ver cómo lo leerá la otra persona.",
      },
      view: {
        defaultHeading: "Mi forma de comunicarme",
        avoidBadge: "Importante",
        signalsHeading: "Mis señales",
        signalLabels: {
          yes: "Sí",
          no: "No",
          dontKnow: "No sé",
          pause: "Pausa",
        },
      },
      share: {
        heading: "Compartir con QR o link",
        warning:
          "Cualquiera que tenga este QR o link puede leer lo que escribiste. No se puede revocar ni vence.",
        generateButton: "Entiendo, generar QR",
        emptyHint: "Completá al menos un campo para poder generar el QR.",
        qrLabel: "Código QR del pasaporte de comunicación",
        viewFullscreen: "Ver en pantalla completa",
        copyLink: "Copiar link",
        copiedStatus: "Link copiado.",
        manualCopyNotice:
          "No se pudo copiar automáticamente. Copiá este link a mano:",
        manualCopyLabel: "Link del pasaporte para copiar",
        qrTooLongError:
          "El contenido es demasiado largo para generar el QR. Acortá algún campo e intentá de nuevo.",
        fullscreenTitle: "Código QR para escanear",
        fullscreenHint: "Mostrá esta pantalla para que escaneen el código.",
        fullscreenBack: "Volver",
      },
      shared: {
        reading: "Abriendo pasaporte...",
        errorHeading: "No se pudo abrir este pasaporte",
        errorMissing: "Este link no contiene datos de pasaporte para mostrar.",
        errorUnsupportedVersion:
          "Este pasaporte usa una versión que esta página no puede leer.",
        errorInvalid:
          "Este link está incompleto o dañado y no se pudo leer el pasaporte.",
        createMine: "Crear el mío",
      },
      dismissStatus: "Cerrar",
    },
    settings: {
      pageTitle: "Ajustes",
      intro:
        "Los cambios se aplican al instante y quedan guardados en este teléfono.",
      storageUnavailable:
        "Este teléfono no permite guardar los cambios. Podés cambiar los ajustes ahora, pero al cerrar volverán a los valores iniciales.",
      dismissStatus: "Cerrar",
      textSize: {
        heading: "Tamaño de texto",
        description:
          "Ajusta el tamaño de todo el texto respetando la configuración de tu navegador.",
        options: {
          normal: "Normal",
          large: "Grande (125\u00A0%)",
          xlarge: "Muy grande (150\u00A0%)",
        },
      },
      contrast: {
        heading: "Alto contraste",
        description:
          "Usa colores muy marcados y bordes más visibles en todas las pantallas.",
        off: "Desactivado",
        on: "Activado",
      },
      language: {
        heading: "Idioma",
        description: "Elegí el idioma de los botones, las frases y las voces.",
        spanish: "Español",
        english: "English",
      },
      voice: {
        heading: "Voz",
        description: "Elegí cómo lee Leafi en voz alta en todas las pantallas.",
        unsupported:
          "Este teléfono o navegador no puede leer en voz alta. Podés seguir usando Leafi mostrando los textos en pantalla.",
        noVoicesForLanguage:
          "No se encontraron voces en español en este dispositivo. Leafi intentará usar la voz automática del sistema.",
        savedVoiceMissing:
          "La voz que habías guardado no está disponible en este dispositivo. Se está usando la opción automática.",
        selectLabel: "Voz para español",
        automaticOption: "Automática",
        rateHeading: "Velocidad",
        rates: {
          slow: "Lenta",
          normal: "Normal",
          fast: "Rápida",
        },
        testButton: "Probar voz",
        testPhrase: "Hola, así suena mi voz en Leafi.",
        testFailed:
          "No se pudo reproducir la voz de prueba en este dispositivo.",
      },
      phoneUsage: {
        heading: "Usar en el celular",
        offlineStatus: {
          checking: "Comprobando disponibilidad sin internet...",
          active: "Leafi ya se puede usar sin internet.",
          preparing: "Preparando Leafi para usar sin internet...",
          inactive:
            "El modo sin internet todavía no está activo en esta sesión.",
          unsupported:
            "Este navegador no permite usar Leafi sin internet.",
        },
        installButton: "Instalar Leafi",
        iosInstructions:
          "Para instalar Leafi en iPhone: Compartir → Agregar a inicio.",
        alreadyInstalled: "Leafi ya está instalada en este dispositivo.",
        offlineVoiceNotice: "La voz sin internet depende del teléfono.",
      },
      clearData: {
        heading: "Borrar mis datos",
        description:
          "Borra el mensaje actual, tus favoritas, tus palabras propias, tu pasaporte, el idioma, los ajustes y el permiso de «Armar la frase» de este teléfono.",
        sharedLinksNotice:
          "Los QR o links que ya compartiste siguen funcionando porque los datos están dentro del link.",
        button: "Borrar mis datos",
        confirmTitle: "¿Borrar todos tus datos de Leafi?",
        confirmPreview:
          "Se borrarán tu mensaje, favoritas, palabras propias, pasaporte, idioma, ajustes y el permiso de «Armar la frase» de este teléfono. Los QR o links ya compartidos seguirán funcionando.",
        confirmAction: "Sí, borrar todo",
        cancelAction: "Cancelar",
        clearedStatus:
          "Se borraron todos tus datos y se restauraron los valores iniciales.",
        clearFailedStatus:
          "Se restauraron los valores en pantalla, pero este teléfono no permitió borrar el almacenamiento local.",
      },
      phraseHelper: {
        heading: "Armar la frase (con internet)",
        description:
          "Permite enviar las palabras elegidas en Mi voz por internet a Nebius para proponer hasta 3 oraciones.",
        statusAllowed: "Permiso activo en este dispositivo.",
        statusNotAllowed:
          "Permiso no otorgado. Se pedirá tu confirmación antes de enviar palabras.",
        revokeButton: "Retirar permiso",
        revokedStatus: "Se retiró el permiso para «Armar la frase».",
      },
      privacy: {
        heading: "Privacidad",
        localOnly:
          "Tus mensajes, favoritas, palabras propias, pasaporte y ajustes quedan guardados únicamente en este teléfono.",
        phraseHelper:
          "Si elegís usar «Armar la frase» en Mi voz y aceptás el aviso, solo las palabras elegidas se envían por internet a Nebius para proponer oraciones. Leafi no las guarda; lo que haga Nebius con ellas depende de sus políticas.",
        noAccountsOrEmergency:
          "No hay cuentas ni analíticas, y Leafi no es un servicio de emergencia.",
        systemVoices:
          "La voz la provee el navegador o el sistema del teléfono.",
      },
    },
    notFound: {
      pageTitle: "Página no encontrada",
      heading: "No encontramos esta página",
      description:
        "La dirección puede estar mal escrita o esta página no existe en Leafi.",
      backToSpeakNow: "Volver a Hablar ya",
    },
  },
  en: {
    app: {
      name: "Leafi",
      tagline: "Your way of communicating matters.",
      description:
        "Accessible communicator with large spoken phrases, a symbol board, and a QR communication passport.",
      skipToContent: "Skip to content",
    },
    header: {
      settings: "Settings",
      switchLanguage: "Español",
      switchLanguageLabel: "Español — switch language to Spanish",
    },
    nav: {
      label: "Leafi screens",
      speakNow: "Speak now",
      myVoice: "My voice",
      passport: "Passport",
    },
    phrases: {
      help: "I need help",
      pain: "I am in pain",
      cold: "I am cold",
      hot: "I am hot",
      thirsty: "I am thirsty",
      bathroom: "I need to use the bathroom",
      uncomfortable: "Something is bothering me",
      rest: "I need to rest",
      notUnderstood: "I did not understand",
      moreTime: "I need more time",
      question: "I want to ask a question",
    },
    pain: {
      groupLabel: "Pain intensity (optional)",
      intensities: {
        mild: "A little",
        moderate: "Quite a lot",
        severe: "A lot",
      },
      phrases: {
        mild: "I am in a little pain",
        moderate: "I am in quite a lot of pain",
        severe: "I am in a lot of pain",
      },
    },
    speakNow: {
      phrasesLabel: "Phrases to speak now",
      morePhrases: "More phrases",
      fewerPhrases: "Fewer phrases",
      repeat: "Repeat",
      back: "Back",
      speechUnavailable: "This phone cannot read aloud. Show the screen.",
      disclaimer:
        "Leafi helps you communicate. It is not an emergency service or a medical assessment.",
    },
    voice: {
      pageTitle: "My voice",
      storageUnavailable:
        "This phone cannot save changes. You can keep using My voice, but changes will not be saved when you close it.",
      categories: {
        basics: "Basics",
        needs: "Needs",
        emotions: "Emotions",
        people: "People",
        activities: "Activities",
        health: "Health",
        places: "Places",
        own: "My words",
      },
      words: {
        want: "I want",
        dontWant: "I don't want",
        yes: "Yes",
        no: "No",
        more: "More",
        please: "Please",
        thankYou: "Thank you",
        iFeel: "I feel",
        food: "eat",
        drink: "drink",
        toilet: "toilet",
        sleep: "sleep",
        rest: "rest",
        shower: "shower",
        blanket: "blanket",
        happy: "happy",
        sad: "sad",
        angry: "angry",
        worried: "worried",
        afraid: "afraid",
        family: "family",
        mum: "mum",
        dad: "dad",
        nurse: "nurse",
        doctor: "doctor",
        teacher: "teacher",
        walk: "walk",
        play: "play",
        read: "read",
        music: "music",
        outside: "go outside",
        medicine: "medicine",
        thermometer: "fever",
        headache: "headache",
        stomachache: "stomach ache",
        toothache: "toothache",
        glasses: "glasses",
        wheelchair: "wheelchair",
        house: "home",
        school: "school",
        shop: "shop",
        park: "park",
      },
      composer: {
        sectionLabel: "Current message",
        empty: "Tap words below to build your message.",
        speak: "Speak",
        show: "Show",
        deleteLast: "Delete last",
        clearAll: "Clear all",
        saveFavorite: "Save as favorite",
        saveFavoriteChanges: "Save changes",
        cancelFavoriteEdit: "Cancel edit",
        editingFavoriteNotice: "Editing favorite",
        removeWordPrefix: "Remove from message:",
        moreActionsLabel: "More message actions",
        dismissStatus: "Close",
      },
      board: {
        categoriesLabel: "Word categories",
        wordsRegionLabel: "Words in category",
      },
      favorites: {
        heading: "Favorites",
        empty:
          "You have no saved favorites yet. Build a message and tap \"Save as favorite\".",
        speakPrefix: "Speak favorite:",
        edit: "Edit",
        editPrefix: "Edit favorite:",
        delete: "Delete",
        deletePrefix: "Delete favorite:",
        savedStatus: "Saved to favorites.",
        updatedStatus: "Favorite updated.",
        duplicateStatus: "That phrase is already in your favorites.",
        deletedStatus: "Favorite deleted.",
        confirmDeleteTitle: "Delete this favorite?",
        confirmDeleteAction: "Delete",
        cancelAction: "Cancel",
      },
      customWords: {
        addWord: "Add word",
        empty:
          "You have not added custom words yet. Tap \"Add word\" to create one.",
        addPrefix: "Add to message:",
        edit: "Edit",
        editPrefix: "Edit word:",
        delete: "Delete",
        deletePrefix: "Delete word:",
        dialogAddTitle: "Add word",
        dialogEditTitle: "Edit word",
        inputLabel: "Word or short phrase (up to 40 characters)",
        inputPlaceholder: "For example: tea",
        charactersLimitSeparator: "/",
        save: "Save",
        cancel: "Cancel",
        errorEmpty: "Write a word before saving.",
        errorTooLong: "Maximum 40 characters.",
        errorDuplicate: "That word is already in My words.",
        confirmDeleteTitle: "Delete this word?",
        confirmDeleteAction: "Delete",
        addedStatus: "Word added.",
        updatedStatus: "Word updated.",
        deletedStatus: "Word deleted.",
      },
      dialog: {
        speak: "Speak",
        back: "Back",
      },
      phraseHelper: {
        button: "Build sentence",
        consentTitle: 'Before using "Build sentence"',
        consentBody:
          "To propose up to 3 sentences, your chosen words are sent over the internet to Nebius. Leafi does not store or log your words.",
        consentAccuracyNote:
          "Proposed sentences can be wrong. Always check them: nothing is spoken and your message is never replaced unless you tap an option.",
        consentRevokeNote:
          'You can withdraw this permission anytime in Settings or with "Delete my data".',
        consentAccept: "Accept and continue",
        consentCancel: "Cancel",
        dialogTitle: "Build sentence",
        wordsLabel: "Your words",
        outputLanguageLabel: "Language for options",
        languageSpanish: "Español",
        languageEnglish: "English",
        loading: "Building sentence options from your words...",
        chooseHint:
          "Tap an option to read it aloud and show it on screen. Your original message is never lost.",
        optionSpeakPrefix: "Choose and speak:",
        metricsLabel: "Details for this response",
        metricsMsUnit: "ms",
        metricsTokensPerSecondUnit: "tok/s",
        retry: "Try again",
        back: "Back",
        errorOffline:
          "No internet connection. You can go back and use your original message as usual.",
        errorRateLimited:
          "Request limit reached for now. Wait a moment or go back to use your original message.",
        errorRateLimitedWithSecondsPrefix:
          "Request limit reached. Wait about ",
        errorRateLimitedWithSecondsSuffix:
          " seconds or go back to use your original message.",
        errorTooManyWords:
          "There are too many words to build a sentence (maximum 12). Remove some or use your original message.",
        errorMalformed:
          "Could not read the proposed options. Your original message is still intact.",
        errorTimeout:
          "The service took too long to respond. Your original message is still intact.",
        errorGeneric:
          "Could not propose sentences right now. Your original message is still intact.",
      },
      attribution: {
        prefix: "Symbols: ",
        symbolsName: "Mulberry Symbols",
        authorSeparator: " © Steve Lee, ",
        licenseName: "CC BY-SA 4.0",
      },
    },
    passport: {
      pageTitle: "How I communicate",
      sharedPageTitle: "Communication passport",
      intro:
        "Fill in only what you want to share. It saves on this phone as you type.",
      privacyNotice:
        "Do not write diagnoses, ID numbers, addresses, or phone numbers.",
      storageUnavailable:
        "This phone cannot save changes. You can still fill this in and generate the QR, but it will not be saved when you close it.",
      formSectionLabel: "Passport details",
      fields: {
        name: {
          label: "What to call me",
          example: "Example: Sam",
        },
        prefer: {
          label: "How I prefer to be spoken to",
          example: "Example: Short sentences. Give me time to answer.",
        },
        helps: {
          label: "What helps me",
          example: "Example: Show me options or write it down.",
        },
        avoid: {
          label: "What to avoid",
          example: "Example: Don't speak for me or rush me.",
        },
        yes: {
          label: 'How I say "yes"',
          example: "Example: I nod my head",
        },
        no: {
          label: 'How I say "no"',
          example: "Example: I shake my head or raise my hand",
        },
        dontKnow: {
          label: 'How I say "I don\'t know"',
          example: "Example: I shrug my shoulders",
        },
        pause: {
          label: "How I ask for a break",
          example: "Example: I hold up an open palm",
        },
        note: {
          label: "A note",
          example: "Example: I use this phone to communicate.",
        },
      },
      suggestionsGroupLabel: "Suggestions to add",
      suggestions: {
        prefer: [
          "Short sentences",
          "One question at a time",
          "Give me time to answer",
          "Plain language",
        ],
        helps: [
          "Show me options",
          "Write it down",
          "Let me point",
          "Check that you understood me",
        ],
        avoid: [
          "Don't speak for me",
          "Don't rush me",
          "Don't ask several questions at once",
          "Don't assume I don't understand",
        ],
      },
      charactersLimitSeparator: "/",
      clear: {
        button: "Clear passport",
        confirmTitle: "Clear passport?",
        confirmPreview:
          "All fields saved on this phone will be deleted.",
        confirmAction: "Clear",
        cancelAction: "Cancel",
        clearedStatus: "Passport cleared.",
      },
      preview: {
        heading: "Preview",
        empty:
          "Fill in at least one field to see how the other person will read it.",
      },
      view: {
        defaultHeading: "How I communicate",
        avoidBadge: "Important",
        signalsHeading: "My signals",
        signalLabels: {
          yes: "Yes",
          no: "No",
          dontKnow: "I don't know",
          pause: "Break",
        },
      },
      share: {
        heading: "Share with QR or link",
        warning:
          "Anyone with this QR or link can read what you wrote. It cannot be revoked and does not expire.",
        generateButton: "I understand, generate QR",
        emptyHint: "Fill in at least one field before generating a QR.",
        qrLabel: "Communication passport QR code",
        viewFullscreen: "View full screen",
        copyLink: "Copy link",
        copiedStatus: "Link copied.",
        manualCopyNotice:
          "Could not copy automatically. Copy this link manually:",
        manualCopyLabel: "Passport link to copy",
        qrTooLongError:
          "The content is too long to generate a QR code. Shorten a field and try again.",
        fullscreenTitle: "QR code to scan",
        fullscreenHint: "Show this screen so someone can scan the code.",
        fullscreenBack: "Back",
      },
      shared: {
        reading: "Opening passport...",
        errorHeading: "Could not open this passport",
        errorMissing: "This link does not contain passport data to display.",
        errorUnsupportedVersion:
          "This passport uses a version that this page cannot read.",
        errorInvalid:
          "This link is incomplete or damaged, so the passport could not be read.",
        createMine: "Create my own",
      },
      dismissStatus: "Close",
    },
    settings: {
      pageTitle: "Settings",
      intro: "Changes apply right away and stay saved on this phone.",
      storageUnavailable:
        "This phone cannot save changes. You can change settings now, but they will reset when you close the app.",
      dismissStatus: "Close",
      textSize: {
        heading: "Text size",
        description:
          "Scales all text while respecting your browser font size setting.",
        options: {
          normal: "Normal",
          large: "Large (125%)",
          xlarge: "Very large (150%)",
        },
      },
      contrast: {
        heading: "High contrast",
        description:
          "Uses stronger colors and clearer borders on every screen.",
        off: "Off",
        on: "On",
      },
      language: {
        heading: "Language",
        description: "Choose the language for buttons, phrases, and voices.",
        spanish: "Español",
        english: "English",
      },
      voice: {
        heading: "Voice",
        description: "Choose how Leafi reads aloud on every screen.",
        unsupported:
          "This phone or browser cannot read aloud. You can keep using Leafi by showing text on screen.",
        noVoicesForLanguage:
          "No English voices were found on this device. Leafi will try to use the system default voice.",
        savedVoiceMissing:
          "Your saved voice is not available on this device. Using the automatic option instead.",
        selectLabel: "Voice for English",
        automaticOption: "Automatic",
        rateHeading: "Speed",
        rates: {
          slow: "Slow",
          normal: "Normal",
          fast: "Fast",
        },
        testButton: "Test voice",
        testPhrase: "Hello, this is how my voice sounds in Leafi.",
        testFailed: "Could not play the test voice on this device.",
      },
      phoneUsage: {
        heading: "Use on your phone",
        offlineStatus: {
          checking: "Checking offline availability...",
          active: "Leafi can now be used without internet.",
          preparing: "Preparing Leafi for offline use...",
          inactive: "Offline mode is not active in this session yet.",
          unsupported: "This browser does not allow using Leafi without internet.",
        },
        installButton: "Install Leafi",
        iosInstructions:
          "To install Leafi on iPhone: Share → Add to Home Screen.",
        alreadyInstalled: "Leafi is already installed on this device.",
        offlineVoiceNotice: "Offline voice depends on your phone.",
      },
      clearData: {
        heading: "Delete my data",
        description:
          'Deletes your current message, favorites, custom words, passport, language, settings, and the "Build sentence" permission from this phone.',
        sharedLinksNotice:
          "QR codes or links you already shared keep working because the data is inside the link.",
        button: "Delete my data",
        confirmTitle: "Delete all your Leafi data?",
        confirmPreview:
          'This will delete your message, favorites, custom words, passport, language, settings, and the "Build sentence" permission from this phone. QR codes or links already shared will keep working.',
        confirmAction: "Yes, delete all",
        cancelAction: "Cancel",
        clearedStatus:
          "All your data was deleted and default settings were restored.",
        clearFailedStatus:
          "Defaults were restored on screen, but this phone did not allow clearing local storage.",
      },
      phraseHelper: {
        heading: "Build sentence (online)",
        description:
          "Allows sending the words you choose in My voice over the internet to Nebius to propose up to 3 sentences.",
        statusAllowed: "Permission is active on this device.",
        statusNotAllowed:
          "Permission is not granted. You will be asked before any words are sent.",
        revokeButton: "Withdraw permission",
        revokedStatus: 'Permission for "Build sentence" was withdrawn.',
      },
      privacy: {
        heading: "Privacy",
        localOnly:
          "Your messages, favorites, custom words, passport, and settings stay saved only on this phone.",
        phraseHelper:
          'If you choose to use "Build sentence" in My voice and accept the notice, only the selected words are sent over the internet to Nebius to propose sentences. Leafi does not store them; what Nebius does with them depends on its policies.',
        noAccountsOrEmergency:
          "There are no accounts or analytics, and Leafi is not an emergency service.",
        systemVoices: "Voices are provided by your browser or phone system.",
      },
    },
    notFound: {
      pageTitle: "Page not found",
      heading: "We could not find this page",
      description:
        "The address may be mistyped or this page does not exist in Leafi.",
      backToSpeakNow: "Back to Speak now",
    },
  },
};
