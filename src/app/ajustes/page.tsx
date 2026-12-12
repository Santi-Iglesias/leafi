import type { Metadata } from "next";
import { SettingsScreen } from "@/components/SettingsScreen";
import { DEFAULT_LOCALE, dictionaries } from "@/lib/i18n/dictionaries";

const defaultDictionary = dictionaries[DEFAULT_LOCALE];

export const metadata: Metadata = {
  title: `${defaultDictionary.settings.pageTitle} — ${defaultDictionary.app.name}`,
};

export default function SettingsPage() {
  return <SettingsScreen />;
}
