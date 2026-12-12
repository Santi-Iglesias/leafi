import type { MetadataRoute } from "next";
import { DEFAULT_LOCALE, dictionaries } from "@/lib/i18n/dictionaries";

// Required so Next.js emits /manifest.webmanifest during static export.
export const dynamic = "force-static";

const defaultDictionary = dictionaries[DEFAULT_LOCALE];

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: defaultDictionary.app.name,
    short_name: defaultDictionary.app.name,
    description: defaultDictionary.app.description,
    lang: DEFAULT_LOCALE,
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#F6F4EE",
    theme_color: "#F6F4EE",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icons/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
