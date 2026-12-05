import { posts } from '@/lib/content'
import { absolute } from '@/lib/seo'

const escapeXml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')

/** RSS 2.0 feed of the journal, in its source language (English). */
export function GET() {
  const items = posts
    .map((post) => {
      const url = absolute(`/blog/${post.slug}`)
      return [
        '    <item>',
        `      <title>${escapeXml(post.title)}</title>`,
        `      <link>${url}</link>`,
        `      <guid isPermaLink="true">${url}</guid>`,
        `      <pubDate>${new Date(post.date).toUTCString()}</pubDate>`,
        `      <description>${escapeXml(post.excerpt)}</description>`,
        '    </item>',
      ].join('\n')
    })
    .join('\n')

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0">',
    '  <channel>',
    '    <title>Sador Ethiopia Tours Journal</title>',
    `    <link>${absolute('/blog')}</link>`,
    '    <description>Stories, festivals and travel guides from Ethiopia.</description>',
    '    <language>en</language>',
    items,
    '  </channel>',
    '</rss>',
  ].join('\n')

  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } })
}

export const dynamic = 'force-static'
