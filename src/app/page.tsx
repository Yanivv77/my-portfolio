import type { Metadata } from "next";
import { ContactCta } from "@/components/ContactCta";
import { subject } from "@/lib/content";
import { siteConfig } from "@/lib/site";
import { AboutLink } from "./_components/AboutLink";
import { CaseCards } from "./_components/CaseCards";
import { Hero } from "./_components/Hero";
import { OtherWork } from "./_components/OtherWork";
import { Showcase } from "./_components/Showcase";

export const metadata: Metadata = {
  title: { absolute: siteConfig.title },
  description: siteConfig.description,
  alternates: siteConfig.url ? { canonical: "/" } : undefined,
  openGraph: {
    url: siteConfig.url ? "/" : undefined,
    title: siteConfig.title,
    description: siteConfig.description,
  },
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: subject.name,
  jobTitle: "AI engineer",
  description: siteConfig.description,
  url: siteConfig.url,
  email: `mailto:${subject.email}`,
  sameAs: subject.socials.map((s) => s.href),
  knowsAbout: [
    "AI agents",
    "LLM pipelines",
    "Document extraction",
    "Browser automation",
    "Evaluation of LLM systems",
    "Real-estate technology",
    "TypeScript",
    "Python",
    "React",
    "Next.js",
  ],
};

export default function Home() {
  return (
    <main id="main">
      <script
        type="application/ld+json"
        // JSON.stringify output only; `<` escaped so the tag can't be closed early.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Hero />
      <Showcase />
      <CaseCards />
      <OtherWork />
      <AboutLink />
      <ContactCta />
    </main>
  );
}
