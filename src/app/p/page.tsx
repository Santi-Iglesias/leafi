import type { Metadata } from "next";
import { SharedPassportScreen } from "@/components/SharedPassportScreen";
import { DEFAULT_LOCALE, dictionaries } from "@/lib/i18n/dictionaries";

const defaultDictionary = dictionaries[DEFAULT_LOCALE];

export const metadata: Metadata = {
  title: `${defaultDictionary.passport.sharedPageTitle} — ${defaultDictionary.app.name}`,
  robots: {
    index: false,
    follow: false,
  },
  formatDetection: {
    telephone: false,
    address: false,
    email: false,
  },
};

export default function SharedPassportPage() {
  return <SharedPassportScreen />;
}
