import type { CrmWorkflow } from "@/lib/acquisition/workflow";
import type { Metadata } from "next";
import Image from "next/image";
import { BookOpen, CheckCircle2, GraduationCap, Laptop, LineChart, MapPin, MessageCircle, MonitorPlay, School, UsersRound } from "lucide-react";
import { KidsAnnualLeadForm } from "@/components/ui/KidsAnnualLeadForm";

export const metadata: Metadata = {
  title: "Cours d'anglais pour enfants à Casablanca | English Hills",
  description: "Programme annuel Enfants & Juniors au Quartier Almaz, Casablanca : en classe votre enfant parle anglais, à la maison il pratique sur notre plateforme. Inscriptions ouvertes pour le 2ème trimestre.",
  openGraph: {
    title: "Cours d'anglais pour enfants — English Hills",
    description: "En classe, il apprend. À la maison, il pratique. Inscriptions ouvertes pour le 2ème trimestre.",
  },
};

const heroPoints = [
  "Inscriptions ouvertes pour le 2ème trimestre",
  "Plateforme de pratique à la maison incluse",
  "Groupes de 13 élèves maximum",
];

const steps = [
  {
    label: "En classe",
    title: "Il apprend et il participe",
    text: "Jeux, échanges, écrans interactifs : votre enfant parle anglais avec les autres et avec l'enseignant, à chaque séance.",
    icon: School,
  },
  {
    label: "À la maison",
    title: "Il révise et il pratique",
    text: "Des activités et des jeux interactifs sur notre plateforme, liés aux mêmes leçons que celles vues en classe.",
    icon: Laptop,
  },
  {
    label: "L'enseignant suit",
    title: "Ses progrès sont suivis",
    text: "L'enseignant voit ce que votre enfant a fait sur la plateforme et ce qu'il lui reste à revoir.",
    icon: LineChart,
  },
];

const platformShots = [
  {
    src: "/plateforme-unite.webp",
    alt: "Une unité de la plateforme English Hills : vocabulaire, chanson, grammaire, lecture et écriture",
    caption: "Chaque unité suit le cours : vocabulaire, chanson, grammaire, lecture, écriture.",
  },
  {
    src: "/plateforme-jeu.webp",
    alt: "Un jeu de vocabulaire sur la plateforme English Hills",
    caption: "Des jeux pour réviser le vocabulaire en s'amusant.",
  },
  {
    src: "/plateforme-mots-croises.webp",
    alt: "Des mots croisés en anglais sur la plateforme English Hills",
    caption: "Des activités variées pour ancrer ce qui a été vu en classe.",
  },
  {
    src: "/plateforme-progres.webp",
    alt: "Le suivi des résultats d'une activité sur la plateforme English Hills",
    caption: "Score, tentatives, temps passé : l'enseignant suit chaque activité.",
  },
];

const strengths = [
  {
    title: "Votre enfant parle à chaque cours",
    text: "Une méthode 100 % communicative : on apprend l'anglais en le parlant, pas en le récitant.",
    icon: MessageCircle,
  },
  {
    title: "Le programme National Geographic Learning",
    text: "Un programme international reconnu, adapté à l'âge et au niveau de chaque groupe.",
    icon: BookOpen,
  },
  {
    title: "Des écrans interactifs en classe",
    text: "Des séances vivantes où les enfants participent, jouent et répondent au tableau.",
    icon: MonitorPlay,
  },
  {
    title: "Des groupes à taille limitée",
    text: "13 élèves maximum par groupe, pour que chaque enfant prenne la parole.",
    icon: UsersRound,
  },
  {
    title: "Des enseignants certifiés",
    text: "Des enseignants passionnés, titulaires de certifications internationales et expérimentés avec les enfants.",
    icon: GraduationCap,
  },
];

export default function KidsAnnualLandingPage() {
  return (
    <div className="bg-[#fbfcff] text-navy-deep">
      <section className="relative overflow-hidden border-b border-gray-200 bg-white">
        <div className="absolute inset-x-0 top-0 h-2 bg-[linear-gradient(90deg,var(--navy-primary),var(--red-accent),#C9A84C)]" aria-hidden="true" />

        <div className="container mx-auto max-w-7xl px-4 pt-8 md:px-6">
          <Image src="/eh-logo-new.png" alt="English Hills" width={220} height={88} className="h-12 w-auto object-contain md:h-14" priority />
        </div>

        <div className="container mx-auto grid max-w-7xl gap-10 px-4 pb-12 pt-8 md:px-6 md:pb-16 lg:grid-cols-[1fr_440px] lg:items-start lg:gap-16">
          <div className="relative z-10">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-red-accent/20 bg-red-accent/10 px-4 py-2 text-sm font-black text-red-accent">
              <School className="h-4 w-4" aria-hidden="true" />
              Programme annuel Enfants &amp; Juniors
            </div>

            <h1 className="max-w-4xl text-4xl font-black leading-[1.05] tracking-normal text-navy-deep md:text-6xl">
              En classe, il apprend. À la maison, il pratique.
            </h1>

            <p className="mt-6 max-w-3xl text-lg leading-8 text-gray-600 md:text-xl">
              Chez English Hills, votre enfant apprend l&apos;anglais en jouant, en échangeant et en prenant la parole. Et l&apos;apprentissage ne s&apos;arrête pas à la sortie du cours : notre plateforme lui permet de continuer chez lui, avec des activités liées aux leçons vues en classe.
            </p>

            <ul className="mt-8 grid max-w-3xl gap-3 sm:grid-cols-3">
              {heroPoints.map((point) => (
                <li key={point} className="flex items-start gap-2 rounded-2xl border border-gray-200 bg-white p-4 text-sm font-bold leading-6 shadow-sm shadow-navy-primary/5">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 flex-none text-red-accent" aria-hidden="true" />
                  {point}
                </li>
              ))}
            </ul>

            <div className="relative mt-9 hidden aspect-[4/3] max-w-3xl overflow-hidden rounded-2xl border border-gray-200 lg:block">
              <Image src="/enfants-ecran-interactif.webp" alt="Des enfants répondent sur l'écran interactif pendant un cours d'anglais chez English Hills" fill className="object-cover object-top" sizes="(min-width: 1024px) 50vw, 100vw" />
            </div>
          </div>

          <div id="formulaire" className="relative z-10 scroll-mt-6">
            <div className="rounded-[1.75rem] border border-gray-200 bg-white p-5 shadow-2xl shadow-navy-primary/10 md:p-7">
              <div className="mb-6">
                <p className="text-sm font-black uppercase tracking-[0.16em] text-red-accent">Inscriptions 2ème trimestre</p>
                <h2 className="mt-2 text-2xl font-black text-navy-deep">Parlons de votre enfant</h2>
                <p className="mt-2 text-sm leading-6 text-gray-600">
                  Laissez vos coordonnées : un conseiller vous appelle pour faire le point sur le niveau de votre enfant et vous présenter le programme.
                </p>
              </div>
              <KidsAnnualLeadForm campaign={{ destination: "crm", formSchema: "campaign_parent_lead_v1", programInterest: "Anglais annuel enfants 2027", visibleQuestions: ["children_count", "learner_ages", "location_confirmed"] } satisfies CrmWorkflow} />
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 md:py-20">
        <div className="container mx-auto max-w-7xl px-4 md:px-6">
          <p className="text-sm font-black uppercase tracking-[0.18em] text-red-accent">Comment ça marche</p>
          <h2 className="mt-3 max-w-3xl text-3xl font-black leading-tight md:text-5xl">
            L&apos;anglais ne s&apos;arrête pas à la sortie du cours.
          </h2>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {steps.map(({ label, title, text, icon: Icon }, index) => (
              <div key={title} className="rounded-2xl border border-gray-200 bg-white p-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-navy-primary text-sm font-black text-white">{index + 1}</span>
                  <p className="text-sm font-black uppercase tracking-[0.14em] text-navy-primary">{label}</p>
                </div>
                <Icon className="mt-5 h-6 w-6 text-red-accent" aria-hidden="true" />
                <h3 className="mt-3 text-lg font-black">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-gray-600">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-navy-deep py-14 text-white md:py-20">
        <div className="container mx-auto max-w-7xl px-4 md:px-6">
          <p className="text-sm font-black uppercase tracking-[0.18em] text-white/60">La plateforme English Hills</p>
          <h2 className="mt-3 max-w-3xl text-3xl font-black md:text-4xl">À la maison, il révise ce qu&apos;il a appris en classe.</h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            {platformShots.map(({ src, alt, caption }) => (
              <figure key={src} className="rounded-2xl border border-white/15 bg-white/10 p-3">
                <div className="relative aspect-[900/590] overflow-hidden rounded-xl bg-[#f4efe4]">
                  <Image src={src} alt={alt} fill className="object-cover" sizes="(min-width: 640px) 45vw, 100vw" />
                </div>
                <figcaption className="px-2 pb-1 pt-4 text-sm font-semibold leading-6 text-white/85">{caption}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14 md:py-20">
        <div className="container mx-auto grid max-w-7xl gap-10 px-4 md:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-gray-200 bg-surface">
            <Image src="/enfants-classe.webp" alt="Des enfants en cours d'anglais chez English Hills" fill className="object-cover" sizes="(min-width: 1024px) 40vw, 100vw" />
          </div>

          <div>
            <p className="text-sm font-black uppercase tracking-[0.18em] text-red-accent">Pourquoi English Hills</p>
            <h2 className="mt-3 max-w-2xl text-3xl font-black leading-tight md:text-5xl">
              Un anglais vivant, pour parler avec confiance.
            </h2>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {strengths.map(({ title, text, icon: Icon }) => (
                <div key={title} className="rounded-2xl border border-gray-200 bg-white p-5">
                  <Icon className="h-6 w-6 text-navy-primary" aria-hidden="true" />
                  <h3 className="mt-4 text-lg font-black">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-gray-600">{text}</p>
                </div>
              ))}
              <div className="rounded-2xl border border-navy-primary/15 bg-navy-primary/5 p-5">
                <p className="text-sm font-black uppercase tracking-[0.14em] text-navy-primary">Formule Standard</p>
                <p className="mt-2 text-3xl font-black">2h par semaine</p>
                <p className="mt-2 text-sm leading-6 text-gray-600">Un rythme régulier, en plus de l&apos;école, de 6 à 17 ans.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-gray-200 bg-white py-14 md:py-20">
        <div className="container mx-auto max-w-4xl px-4 text-center md:px-6">
          <h2 className="text-3xl font-black md:text-4xl">Votre enfant peut nous rejoindre dès le 2ème trimestre</h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-gray-600">
            Lors de l&apos;appel, votre conseiller fait le point sur le niveau de votre enfant et vous présente le groupe adapté à son âge.
          </p>
          <a href="#formulaire" className="mt-8 inline-flex items-center justify-center rounded-full bg-red-accent px-8 py-4 text-base font-black text-white shadow-lg shadow-red-accent/20 transition-colors hover:bg-[#9d1726]">
            Être rappelé par un conseiller
          </a>
          <p className="mt-6 flex items-center justify-center gap-2 text-sm font-bold text-gray-600">
            <MapPin className="h-4 w-4 text-red-accent" aria-hidden="true" />
            English Hills — Quartier Almaz, Casablanca
          </p>
        </div>
      </section>
    </div>
  );
}
