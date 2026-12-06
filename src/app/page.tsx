import type { Metadata } from "next";
import { ContactCta } from "@/components/ContactCta";
import { PageTransition } from "@/components/PageTransition";
import { caseStudies } from "@/lib/case-studies";
import { JsonLd, person } from "@/lib/json-ld";
import { sceneMedia } from "@/lib/case-visuals";
import { ogBase, siteConfig } from "@/lib/site";
import { AboutLink } from "./_components/AboutLink";
import { Hero } from "./_components/Hero";
import { OtherWork } from "./_components/OtherWork";
import { Showcase } from "./_components/Showcase";

export const metadata: Metadata = {
  title: { absolute: siteConfig.title },
  description: siteConfig.description,
  alternates: siteConfig.url ? { canonical: "/" } : undefined,
  openGraph: {
    ...ogBase,
    url: siteConfig.url ? "/" : undefined,
    title: siteConfig.title,
    description: siteConfig.description,
  },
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
        <JsonLd data={person} />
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
