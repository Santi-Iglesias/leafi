import type { Metadata } from "next";
import { SharedPassportScreen } from "@/components/SharedPassportScreen";
import { getDocumentTitle } from "@/lib/documentTitle";
import { DEFAULT_LOCALE } from "@/lib/i18n/dictionaries";

export const metadata: Metadata = {
  title: getDocumentTitle("/p", DEFAULT_LOCALE),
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
