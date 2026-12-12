import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { DocumentTitleSync } from "@/components/DocumentTitleSync";
import { PwaRegistrar } from "@/components/PwaRegistrar";
import { SkipToContent } from "@/components/SkipToContent";
import { getDocumentTitle } from "@/lib/documentTitle";
import { LocaleProvider } from "@/lib/i18n/LocaleProvider";
import { DEFAULT_LOCALE, dictionaries } from "@/lib/i18n/dictionaries";
import { SettingsProvider } from "@/lib/SettingsProvider";
import { getSettingsInitScript } from "@/lib/settingsStorage";
import "./globals.css";

const defaultDictionary = dictionaries[DEFAULT_LOCALE];
const settingsInitScript = getSettingsInitScript();

export const metadata: Metadata = {
  title: getDocumentTitle("/", DEFAULT_LOCALE),
  description: defaultDictionary.app.description,
  appleWebApp: {
    capable: true,
    title: defaultDictionary.app.name,
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/icons/icon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [
      {
        url: "/icons/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#F6F4EE",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={DEFAULT_LOCALE} suppressHydrationWarning>
      <head>
        <script
          id="leafi-settings-init"
          dangerouslySetInnerHTML={{ __html: settingsInitScript }}
        />
      </head>
      <body className="min-h-dvh bg-canvas text-ink antialiased">
        <PwaRegistrar />
        <SettingsProvider>
          <LocaleProvider>
            <DocumentTitleSync />
            <SkipToContent />
            {children}
          </LocaleProvider>
        </SettingsProvider>
      </body>
    </html>
  );
}
