type SeoProps = {
  title: string;
  description?: string;
  exactTitle?: boolean;
};

/** React 19 hoists <title>/<meta> into <head> natively — no helmet library needed. */
export function Seo({ title, description, exactTitle = false }: SeoProps) {
  return (
    <>
      <title>{exactTitle ? title : `${title} · Sadhna.co`}</title>
      {description ? <meta name="description" content={description} /> : null}
    </>
  );
}
