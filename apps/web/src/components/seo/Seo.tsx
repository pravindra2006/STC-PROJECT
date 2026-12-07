type SeoProps = {
  title: string;
  description?: string;
};

/** React 19 hoists <title>/<meta> into <head> natively — no helmet library needed. */
export function Seo({ title, description }: SeoProps) {
  return (
    <>
      <title>{`${title} · STC`}</title>
      {description ? <meta name="description" content={description} /> : null}
    </>
  );
}
