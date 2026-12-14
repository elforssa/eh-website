import type { Metadata } from "next";
import { TeacherAvailabilityForm } from "@/components/ui/TeacherAvailabilityForm";

// Teacher availability & preference form (Term 2, Jan–Mar 2027), shared with teachers as a WhatsApp link.
// Not in the nav or sitemap; noindex. The Meta pixel is disabled on this route.

const title = "Teacher Availability & Preference Form – Term 2 | English Hills";
const description = "Confirm your teaching preferences, weekly availability, and administrative details for Term 2.";

export const metadata: Metadata = {
  // Absolute www URLs for og:image, so WhatsApp doesn't go through the apex → www redirect.
  metadataBase: new URL("https://www.english-hills.com"),
  title,
  description,
  robots: { index: false, follow: false },
  openGraph: {
    title,
    description,
    type: "website",
    locale: "en_GB",
    siteName: "English Hills",
  },
};

export default function TeacherAvailabilityPage() {
  return (
    <div className="min-h-full bg-[#f5f7f9] px-4 py-6 sm:py-12">
      <div className="mx-auto max-w-2xl">
        <TeacherAvailabilityForm />
      </div>
    </div>
  );
}
