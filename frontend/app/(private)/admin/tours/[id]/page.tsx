import { TourForm } from '@/components/admin/TourForm'

export default async function EditTourPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <TourForm id={id} />
}
