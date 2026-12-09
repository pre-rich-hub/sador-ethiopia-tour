import { PageEditor } from '@/features/admin/pages/components/page-editor'

export default async function AdminPageEditorPage({
  params,
}: {
  params: Promise<{ key: string }>
}) {
  const { key } = await params
  return <PageEditor pageKey={key} />
}
