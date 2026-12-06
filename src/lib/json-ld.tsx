import { about, subject } from "@/lib/content";
import { siteConfig } from "@/lib/site";

/**
 * Structured data (schema.org JSON-LD), built only from facts already on the
 * site. One Person, referenced by `@id` from About (ProfilePage) and from
 * each case study (CreativeWork), so search engines read them as one author.
 */

const base = siteConfig.url?.replace(/\/$/, "");
const abs = (path: string) => (base ? `${base}${path}` : undefined);

export const personId = abs("/#person");

export const person = {
  "@type": "Person",
  "@id": personId,
  name: subject.name,
  jobTitle: subject.role,
  description: siteConfig.description,
  url: base,
  image: abs("/media/me/portrait.jpg"),
  email: `mailto:${subject.email}`,
  sameAs: subject.socials.map((s) => s.href),
  alumniOf: Array.from(new Set(about.education.map((e) => e.school))).map(
    (name) => ({
      "@type": "EducationalOrganization",
      name,
    }),
  ),
  knowsAbout: [
    "AI agents",
    "LLM pipelines",
    "Document extraction",
    "Browser automation",
    "Evaluation of LLM systems",
    ...subject.stack,
  ],
};

/** A reference to the Person, for pages that are about or by him. */
export const author = personId
  ? { "@id": personId }
  : { "@type": "Person", name: subject.name };

/** Renders a JSON-LD block. `<` is escaped so the tag can't be closed early. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          ...data,
        }).replace(/</g, "\\u003c"),
      }}
    />
  );
}

export { abs as absoluteUrl };
