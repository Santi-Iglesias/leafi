import type { PainIntensity, PhraseId } from "@/lib/phrases";
import type { BuiltinWordId, CategoryId } from "@/lib/vocabulary";

export type Locale = "es" | "en";

export const DEFAULT_LOCALE: Locale = "es";

export interface Dictionary {
  app: {
    name: string;
    tagline: string;
    description: string;
  };
  header: {
    switchLanguage: string;
    switchLanguageLabel: string;
  };
  nav: {
    label: string;
    speakNow: string;
    myVoice: string;
  };
  phrases: Record<PhraseId, string>;
  pain: {
    groupLabel: string;
    intensities: Record<PainIntensity, string>;
    phrases: Record<PainIntensity, string>;
  };
  speakNow: {
    phrasesLabel: string;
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
    attribution: {
      prefix: string;
      symbolsName: string;
      authorSeparator: string;
      licenseName: string;
    };
  };
}

export const dictionaries: Record<Locale, Dictionary> = {
  es: {
    app: {
      name: "Leafi",
      tagline: "Tu forma de comunicarte importa.",
      description:
        "Comunicador accesible con frases grandes con voz, tablero de pictogramas y pasaporte de comunicación por QR.",
    },
    header: {
      switchLanguage: "English",
      switchLanguageLabel: "English — cambiar idioma a inglés",
    },
    nav: {
      label: "Pantallas de Leafi",
      speakNow: "Hablar ya",
      myVoice: "Mi voz",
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
      attribution: {
        prefix: "Pictogramas: ",
        symbolsName: "Mulberry Symbols",
        authorSeparator: " © Steve Lee, ",
        licenseName: "CC BY-SA 4.0",
      },
    },
  },
  en: {
    app: {
      name: "Leafi",
      tagline: "Your way of communicating matters.",
      description:
        "Accessible communicator with large spoken phrases, a symbol board, and a QR communication passport.",
    },
    header: {
      switchLanguage: "Español",
      switchLanguageLabel: "Español — switch language to Spanish",
    },
    nav: {
      label: "Leafi screens",
      speakNow: "Speak now",
      myVoice: "My voice",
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
      attribution: {
        prefix: "Symbols: ",
        symbolsName: "Mulberry Symbols",
        authorSeparator: " © Steve Lee, ",
        licenseName: "CC BY-SA 4.0",
      },
    },
  },
};
