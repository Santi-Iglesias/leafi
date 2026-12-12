import type { Metadata } from "next";
import { SettingsScreen } from "@/components/SettingsScreen";
import { getDocumentTitle } from "@/lib/documentTitle";
import { DEFAULT_LOCALE } from "@/lib/i18n/dictionaries";

export const metadata: Metadata = {
  title: getDocumentTitle("/ajustes", DEFAULT_LOCALE),
};

export default function SettingsPage() {
  return <SettingsScreen />;
}
