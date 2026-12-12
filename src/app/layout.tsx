import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { LocaleProvider } from "@/lib/i18n/LocaleProvider";
import { DEFAULT_LOCALE, dictionaries } from "@/lib/i18n/dictionaries";
import { SettingsProvider } from "@/lib/SettingsProvider";
import { getSettingsInitScript } from "@/lib/settingsStorage";
import "./globals.css";

const defaultDictionary = dictionaries[DEFAULT_LOCALE];
const settingsInitScript = getSettingsInitScript();

export const metadata: Metadata = {
  title: `${defaultDictionary.app.name} — ${defaultDictionary.app.tagline}`,
  description: defaultDictionary.app.description,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FAF8F3",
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
        <SettingsProvider>
          <LocaleProvider>{children}</LocaleProvider>
        </SettingsProvider>
      </body>
    </html>
  );
}
