import { notFound } from 'next/navigation'
import { ResourceManager } from '@/components/admin/ResourceManager'
import { resourceConfigs } from '@/lib/admin/resources'

export default async function EditResourcePage({
  params,
}: {
  params: Promise<{ resource: string; id: string }>
}) {
  const { resource, id } = await params
  const config = resourceConfigs[resource]
  if (!config || !config.canEdit) notFound()
  return <ResourceManager config={config} mode="form" id={id} />
}
