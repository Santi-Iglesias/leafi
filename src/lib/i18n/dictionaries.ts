export type Locale = "es" | "en";

export const DEFAULT_LOCALE: Locale = "es";

export interface Dictionary {
  app: {
    name: string;
    tagline: string;
    description: string;
  };
  home: {
    buildingNotice: string;
    switchLanguage: string;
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
    home: {
      buildingNotice:
        "Estamos construyendo Leafi para que puedas comunicarte desde tu celular. Muy pronto vas a poder usarlo acá.",
      switchLanguage: "Cambiar a inglés (English)",
    },
  },
  en: {
    app: {
      name: "Leafi",
      tagline: "Your way of communicating matters.",
      description:
        "Accessible communicator with large spoken phrases, a symbol board, and a QR communication passport.",
    },
    home: {
      buildingNotice:
        "We are building Leafi so you can communicate from your phone. You will be able to use it here very soon.",
      switchLanguage: "Switch to Spanish (Español)",
    },
  },
};
