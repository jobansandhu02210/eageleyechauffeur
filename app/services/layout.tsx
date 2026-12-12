import RelatedLinks from '@/components/RelatedLinks';

export default function ServicesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {children}
      <RelatedLinks />
    </>
  );
}
