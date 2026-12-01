import ScholarshipDetail from '@/components/ScholarshipDetail';

export default async function ScholarshipDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ScholarshipDetail id={id} />;
}
