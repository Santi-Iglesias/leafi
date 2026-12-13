import type { Metadata } from "next";
import { PassportScreen } from "@/components/PassportScreen";
import { DEFAULT_LOCALE, dictionaries } from "@/lib/i18n/dictionaries";

const defaultDictionary = dictionaries[DEFAULT_LOCALE];

export const metadata: Metadata = {
  title: `${defaultDictionary.passport.pageTitle} — ${defaultDictionary.app.name}`,
};

export default function PassportPage() {
  return <PassportScreen />;
}
