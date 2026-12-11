import type { MetadataRoute } from 'next'
import { absolute } from '@/lib/seo'

/**
 * Crawlers that collect pages to train AI models. They bring no visitors and
 * crawl every page in every language, which spends the Vercel Hobby quota.
 * Search crawlers (Googlebot, Bingbot) and AI search bots that cite and link
 * the site (OAI-SearchBot, PerplexityBot) are still allowed by the `*` rule.
 */
const AI_TRAINING_CRAWLERS = [
  'GPTBot',
  'ClaudeBot',
  'anthropic-ai',
  'CCBot',
  'Google-Extended',
  'Applebot-Extended',
  'Bytespider',
  'meta-externalagent',
  'Amazonbot',
  'cohere-training-data-crawler',
  'Diffbot',
  'omgili',
  'Timpibot',
]

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: ['/admin', '/api'] },
      { userAgent: AI_TRAINING_CRAWLERS, disallow: '/' },
    ],
    sitemap: absolute('/sitemap.xml'),
  }
}
