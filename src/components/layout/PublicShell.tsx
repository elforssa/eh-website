"use client";

import { usePathname } from "next/navigation";
import { Header } from './Header'
import { Footer } from './Footer'

export function PublicShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isFocusedLandingFlow = pathname === "/anglais-casablanca" || pathname === "/anglais-en-ligne" || pathname === "/cours-anglais-adultes" || pathname === "/cours-anglais-enfants" || pathname === "/mise-a-niveau" || pathname === "/merci" || pathname === "/recrutement-receptionniste" || pathname === "/merci-candidature" || pathname === "/recrutement-professeur-anglais" || pathname === "/merci-candidature-professeur" || pathname === "/enquete" || pathname === "/enquete-adultes" || pathname === "/teacher-availability";
  // /souvenirs renders its own Header (in its layout) so a banner can sit above it.
  const isSouvenirs = pathname === "/souvenirs";

  return (
    <>
      {!isFocusedLandingFlow && !isSouvenirs && <Header />}
      <main className="flex-1">{children}</main>
      {!isFocusedLandingFlow && <Footer />}
    </>
  )
}
