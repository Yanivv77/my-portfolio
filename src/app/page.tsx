import type { Metadata } from "next";
import { ContactCta } from "@/components/ContactCta";
import { PageTransition } from "@/components/PageTransition";
import { caseStudies } from "@/lib/case-studies";
import { sceneMedia } from "@/lib/case-visuals";
import { subject } from "@/lib/content";
import { siteConfig } from "@/lib/site";
import { AboutLink } from "./_components/AboutLink";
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

/**
 * Home: who (hero), the work (Selected work, one scene per case study, which
 * is also the #work anchor), the side projects, the way to About, contact.
 * The case studies appear once: the showcase is their index.
 */
export default function Home() {
  return (
    <PageTransition>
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
        <OtherWork />
        <AboutLink />
        {/* Closes on the first case's object: where the hero's ring of
            light lands, now waiting for the next project. */}
        <ContactCta media={sceneMedia(caseStudies[0]!.slug)} />
      </main>
    </PageTransition>
  );
}
