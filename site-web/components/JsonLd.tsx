type JsonLdProps = {
  data: Record<string, unknown> | Array<Record<string, unknown>>;
};

const ESCAPED_LT = '\\u003c';

export default function JsonLd({ data }: JsonLdProps) {
  const json = JSON.stringify(data).replace(/</g, ESCAPED_LT);
  return <script type='application/ld+json' dangerouslySetInnerHTML={{ __html: json }} />;
}
