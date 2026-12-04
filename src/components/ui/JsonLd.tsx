import { serializeJsonLd } from "@/lib/seo";

type Data = Record<string, unknown>;

/** Structured data as a server-rendered <script type="application/ld+json">. */
export function JsonLd({ data }: { data: Data | Data[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />;
}
