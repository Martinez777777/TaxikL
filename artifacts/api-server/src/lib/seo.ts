import type { Locale, SiteContent } from "@workspace/api-zod";
import type { Request } from "express";

const fallbackImage = "/images/kosice-chauffeur.jpg";

const ogLocales: Record<Locale, string> = {
  sk: "sk_SK",
  en: "en_GB",
  de: "de_DE",
  uk: "uk_UA",
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeXml(value: string): string {
  return escapeHtml(value).replace(/'/g, "&apos;");
}

export function resolveLocale(value: unknown): Locale {
  if (value === "sk" || value === "en" || value === "de" || value === "uk") {
    return value;
  }
  return "sk";
}

export function resolveOrigin(req: Request): string {
  const configured = process.env.APP_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  const host = req.get("host");
  if (host) {
    const proto = req.protocol || "https";
    return `${proto}://${host}`.replace(/\/+$/, "");
  }
  return "http://localhost:3000";
}

export function resolveAbsoluteImage(
  rawImage: string | undefined,
  origin: string,
): string {
  const candidate = (rawImage || "").trim() || fallbackImage;
  try {
    return new URL(candidate, origin).href;
  } catch {
    try {
      return new URL(fallbackImage, origin).href;
    } catch {
      return fallbackImage;
    }
  }
}

export function buildLocalBusinessJsonLd(
  content: SiteContent,
  origin: string,
  pageUrl: string,
): Record<string, unknown> {
  const socialImage = resolveAbsoluteImage(
    content.ogImage || content.heroImage,
    origin,
  );
  const sameAs = [content.facebookUrl, content.instagramUrl]
    .map((url) => (url || "").trim())
    .filter((url) => /^https?:\/\//i.test(url));

  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: content.brandName,
    description: content.seoDescription || content.heroText,
    url: pageUrl,
    image: socialImage,
    ...(content.phone ? { telephone: content.phone } : {}),
    ...(content.email ? { email: content.email } : {}),
    areaServed: content.serviceArea,
    address: {
      "@type": "PostalAddress",
      addressLocality: content.location,
      addressCountry: "SK",
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday",
        ],
        opens: "00:00",
        closes: "23:59",
      },
    ],
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

export function injectSeoMeta(
  html: string,
  options: {
    content: SiteContent;
    locale: Locale;
    origin: string;
    pathname: string;
    isAdmin: boolean;
  },
): string {
  const { content, locale, origin, pathname, isAdmin } = options;
  const normalizedPath = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
  const pageUrl = `${origin}${normalizedPath}${locale !== "sk" && !isAdmin ? `?lang=${locale}` : ""}`;
  const title = isAdmin
    ? `Administrácia | ${content.brandName || "Osobný šofér"}`
    : content.seoTitle || content.brandName;
  const description = content.seoDescription || content.heroText;
  const socialImage = resolveAbsoluteImage(
    content.ogImage || content.heroImage,
    origin,
  );
  const robots = isAdmin ? "noindex, nofollow" : "index, follow";
  const keywords = (content.seoKeywords || "").trim();

  const jsonLd = JSON.stringify(
    buildLocalBusinessJsonLd(content, origin, pageUrl),
  ).replace(/</g, "\\u003c");

  const seoHeadTags = [
    `    <title>${escapeHtml(title)}</title>`,
    `    <meta name="description" content="${escapeHtml(description)}" />`,
    ...(keywords
      ? [`    <meta name="keywords" content="${escapeHtml(keywords)}" />`]
      : []),
    `    <meta name="robots" content="${robots}" />`,
    `    <link rel="canonical" href="${escapeHtml(pageUrl)}" />`,
    `    <meta property="og:site_name" content="${escapeHtml(content.brandName)}" />`,
    `    <meta property="og:type" content="website" />`,
    `    <meta property="og:locale" content="${ogLocales[locale]}" />`,
    `    <meta property="og:url" content="${escapeHtml(pageUrl)}" />`,
    `    <meta property="og:title" content="${escapeHtml(title)}" />`,
    `    <meta property="og:description" content="${escapeHtml(description)}" />`,
    `    <meta property="og:image" content="${escapeHtml(socialImage)}" />`,
    `    <meta name="twitter:card" content="summary_large_image" />`,
    `    <meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `    <meta name="twitter:description" content="${escapeHtml(description)}" />`,
    `    <meta name="twitter:image" content="${escapeHtml(socialImage)}" />`,
    ...(!isAdmin
      ? [
          `    <script id="business-jsonld" type="application/ld+json">${jsonLd}</script>`,
        ]
      : []),
  ].join("\n");

  let result = html.replace(
    /<html\b[^>]*>/i,
    `<html lang="${locale}">`,
  );

  result = result
    .replace(/<title>[\s\S]*?<\/title>\s*/gi, "")
    .replace(/<meta\b[^>]*name=["'](?:description|keywords|robots|twitter:[^"']+)["'][^>]*>\s*/gi, "")
    .replace(/<meta\b[^>]*property=["']og:[^"']+["'][^>]*>\s*/gi, "")
    .replace(/<link\b[^>]*rel=["']canonical["'][^>]*>\s*/gi, "")
    .replace(/<script\b[^>]*id=["']business-jsonld["'][^>]*>[\s\S]*?<\/script>\s*/gi, "");

  return result.replace(/<\/head>/i, `${seoHeadTags}\n  </head>`);
}

export function renderRobotsTxt(origin: string): string {
  return [
    "User-agent: *",
    "Allow: /",
    "Disallow: /admin",
    "",
    `Sitemap: ${origin}/sitemap.xml`,
    "",
  ].join("\n");
}

export function renderSitemapXml(origin: string): string {
  const lastmod = new Date().toISOString().slice(0, 10);
  const alternates = [
    { hreflang: "sk", href: `${origin}/` },
    { hreflang: "en", href: `${origin}/?lang=en` },
    { hreflang: "de", href: `${origin}/?lang=de` },
    { hreflang: "uk", href: `${origin}/?lang=uk` },
    { hreflang: "x-default", href: `${origin}/` },
  ];

  const alternateTags = alternates
    .map(
      (alt) =>
        `    <xhtml:link rel="alternate" hreflang="${alt.hreflang}" href="${escapeXml(alt.href)}" />`,
    )
    .join("\n");

  const entries = [
    { loc: `${origin}/`, priority: "1.0" },
    { loc: `${origin}/?lang=en`, priority: "0.8" },
    { loc: `${origin}/?lang=de`, priority: "0.8" },
    { loc: `${origin}/?lang=uk`, priority: "0.8" },
  ];

  const urlBlocks = entries
    .map(
      (entry) => `  <url>
    <loc>${escapeXml(entry.loc)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${entry.priority}</priority>
${alternateTags}
  </url>`,
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urlBlocks}
</urlset>
`;
}
