import type { PainIntensity, PhraseId } from "@/lib/phrases";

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
  },
};
