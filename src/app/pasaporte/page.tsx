import type { Metadata } from "next";
import { PassportScreen } from "@/components/PassportScreen";
import { getDocumentTitle } from "@/lib/documentTitle";
import { DEFAULT_LOCALE } from "@/lib/i18n/dictionaries";

export const metadata: Metadata = {
  title: getDocumentTitle("/pasaporte", DEFAULT_LOCALE),
};

export default function PassportPage() {
  return <PassportScreen />;
}
