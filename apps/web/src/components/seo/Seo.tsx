import { useInRouterContext, useLocation } from "react-router";
import { resolveSiteUrl } from "@/lib/env";

export type SeoProps = {
  title: string;
  description?: string;
  exactTitle?: boolean;
  canonicalPath?: string;
  image?: string | null;
  type?: "website" | "product" | "article";
  noIndex?: boolean;
  jsonLd?: Record<string, unknown>;
};

const DEFAULT_OG_IMAGE = "/assets/brand/stc-og.jpg";

function BaseSeo({
  title,
  description,
  exactTitle = false,
  canonicalPath = "/",
  image,
  type = "website",
  noIndex = false,
  jsonLd,
}: SeoProps) {
  const resolvedTitle = exactTitle ? title : `${title} · STC`;
  const canonicalUrl = resolveSiteUrl(canonicalPath);
  const ogImageUrl = resolveSiteUrl(image?.trim() || DEFAULT_OG_IMAGE);

  return (
    <>
      <title>{resolvedTitle}</title>
      {description ? <meta name="description" content={description} /> : null}
      {noIndex ? (
        <meta name="robots" content="noindex,nofollow" />
      ) : (
        <link rel="canonical" href={canonicalUrl} />
      )}
      <meta property="og:site_name" content="STC" />
      <meta property="og:type" content={type} />
      <meta property="og:title" content={resolvedTitle} />
      {description ? <meta property="og:description" content={description} /> : null}
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:image" content={ogImageUrl} />
      {ogImageUrl.endsWith("/stc-og.jpg") ? (
        <>
          <meta property="og:image:width" content="1200" />
          <meta property="og:image:height" content="630" />
        </>
      ) : null}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={resolvedTitle} />
      {description ? <meta name="twitter:description" content={description} /> : null}
      <meta name="twitter:image" content={ogImageUrl} />
      {jsonLd ? (
        <script
          type="application/ld+json"
          // JSON.stringify output is escaped against closing script tags for safety.
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
      ) : null}
    </>
  );
}

function RouterSeo(props: SeoProps) {
  const { pathname } = useLocation();
  return <BaseSeo {...props} canonicalPath={props.canonicalPath ?? pathname} />;
}

/**
 * React 19 hoists `<title>`, `<meta>`, and `<link>` tags directly into `<head>`.
 * Emits OpenGraph, Twitter Card, canonical URL, robots directives, and optional JSON-LD.
 */
export function Seo(props: SeoProps) {
  const inRouter = useInRouterContext();
  if (inRouter) {
    return <RouterSeo {...props} />;
  }
  return <BaseSeo {...props} />;
}
