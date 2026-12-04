import type { Metadata } from "next";
import { Handshake, Mail, Newspaper, Rocket } from "lucide-react";
import { site } from "@/config/site";
import { PageHeader } from "@/components/ui/PageHeader";
import { ContactForm } from "@/components/forms/ContactForm";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Contact",
  description: "Collaboration, publishing and press inquiries for Original Bedroom Rockers, or just say hello.",
  path: "/contact",
});

const TOPICS = [
  {
    id: "collaboration",
    icon: Handshake,
    title: "Collaboration",
    body: "Artists, musicians, developers, other small studios: if you have an idea that only works with two sets of hands, tell us about it.",
    email: site.contact.business,
  },
  {
    id: "publishing",
    icon: Rocket,
    title: "Publishing",
    body: "Portals, platforms and publishers interested in carrying one of our games. We keep our own home; we're happy to open more doors.",
    email: site.contact.business,
  },
  {
    id: "press",
    icon: Newspaper,
    title: "Press",
    body: "Writing about indie or browser games? Ask for builds, art or answers. We'll get back to you with what we have.",
    email: site.contact.press,
  },
] as const;

function EmailLine({ email }: { email: string | null }) {
  if (!email) return <p className="label-sm mt-5 text-muted">Email · coming soon</p>;
  return (
    <a href={`mailto:${email}`} className="mt-5 inline-flex min-h-11 items-center gap-2 font-bold break-all text-accent hover:underline">
      <Mail aria-hidden="true" size={16} /> {email}
    </a>
  );
}

export default function ContactPage() {
  return (
    <>
      <PageHeader
        label="Contact"
        title={
          <>
            Let&apos;s <span className="bg-accent-2 px-2 text-ink">talk.</span>
          </>
        }
        intro={<p>Collaboration, publishing, press, or just a hello. Pick the closest fit below.</p>}
      />

      <section aria-label="Ways to reach us" className="container-site pb-16">
        <ul className="grid gap-6 md:grid-cols-3" role="list">
          {TOPICS.map(({ id, icon: Icon, title, body, email }, i) => (
            <li key={id} className="reveal flex flex-col border-2 border-line-strong p-6" style={{ ["--i" as string]: i }}>
              <Icon aria-hidden="true" size={28} className="text-accent" />
              <h2 className="mt-4 text-d4">{title}</h2>
              <p className="mt-3 flex-1 text-[15px] text-muted">{body}</p>
              <EmailLine email={email} />
            </li>
          ))}
        </ul>
        <p className="mt-6 text-[15px] text-muted">
          General inquiries:{" "}
          {site.contact.general ? (
            <a href={`mailto:${site.contact.general}`} className="font-bold text-accent hover:underline">
              {site.contact.general}
            </a>
          ) : (
            <span>email coming soon. Use the form below once it&apos;s switched on.</span>
          )}
        </p>
      </section>

      <section aria-label="Contact form" className="edge-angled bg-surface pb-20">
        <div className="container-site max-w-[880px] pt-12">
          <ContactForm endpoint={site.endpoints.contact} />
        </div>
      </section>
    </>
  );
}
