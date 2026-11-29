import { BookingDetail } from '@/components/admin/BookingManager'

export default async function AdminBookingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <BookingDetail id={id} />
}
