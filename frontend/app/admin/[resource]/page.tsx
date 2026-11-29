import { notFound } from 'next/navigation'
import { ResourceManager } from '@/components/admin/ResourceManager'
import { resourceConfigs } from '@/lib/admin/resources'

export default async function ResourceListPage({ params }: { params: Promise<{ resource: string }> }) {
  const { resource } = await params
  const config = resourceConfigs[resource]
  if (!config) notFound()
  return <ResourceManager config={config} />
}
