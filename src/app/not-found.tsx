import type { Metadata } from "next";
import { NotFoundScreen } from "@/components/NotFoundScreen";
import { getDocumentTitle } from "@/lib/documentTitle";
import { DEFAULT_LOCALE } from "@/lib/i18n/dictionaries";

export const metadata: Metadata = {
  title: getDocumentTitle("/404", DEFAULT_LOCALE),
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return <NotFoundScreen />;
}
