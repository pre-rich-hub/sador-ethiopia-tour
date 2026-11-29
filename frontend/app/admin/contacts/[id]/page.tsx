import { ContactDetail } from '@/components/admin/ContactManager'

export default async function AdminContactPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <ContactDetail id={id} />
}
