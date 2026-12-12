import type { Metadata } from "next";
import { MyVoiceScreen } from "@/components/MyVoiceScreen";
import { getDocumentTitle } from "@/lib/documentTitle";
import { DEFAULT_LOCALE } from "@/lib/i18n/dictionaries";

export const metadata: Metadata = {
  title: getDocumentTitle("/voz", DEFAULT_LOCALE),
};

export default function VoicePage() {
  return <MyVoiceScreen />;
}
