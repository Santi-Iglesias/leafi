import type { Metadata } from "next";
import { MyVoiceScreen } from "@/components/MyVoiceScreen";
import { DEFAULT_LOCALE, dictionaries } from "@/lib/i18n/dictionaries";

const defaultDictionary = dictionaries[DEFAULT_LOCALE];

export const metadata: Metadata = {
  title: `${defaultDictionary.voice.pageTitle} — ${defaultDictionary.app.name}`,
};

export default function VoicePage() {
  return <MyVoiceScreen />;
}
