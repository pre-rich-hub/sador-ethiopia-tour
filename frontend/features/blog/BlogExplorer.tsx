'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { Link, usePathname, useRouter } from '@/i18n/navigation'
import { blogCategories, type BlogCategory } from '@/lib/content/types'
import { img } from '@/lib/images'
import { cn } from '@/lib/cn'
import { ExploreButton } from '@/components/ui/ExploreButton'

export interface BlogCard {
  slug: string
  title: string
  cover: string
  excerpt: string
  category: BlogCategory
  /** Date and reading time, already formatted on the server. */
  meta: string
}

type Filter = BlogCategory | 'all'

/** Journal list: a category bar like the Tours page, then the stories grouped by category. */
export function BlogExplorer({
  posts,
  labels,
}: {
  posts: BlogCard[]
  labels: { all: string; readMore: string; empty: string; categories: Record<BlogCategory, string>; counts: Record<BlogCategory, string> }
}) {
  const router = useRouter()
  const pathname = usePathname()
  const [filter, setFilter] = useState<Filter>('all')

  useEffect(() => {
    const initial = new URLSearchParams(window.location.search).get('category') as BlogCategory | null
    if (initial && blogCategories.includes(initial)) setFilter(initial)
  }, [])

  const pick = (f: Filter) => {
    setFilter(f)
    router.replace(f === 'all' ? pathname : `${pathname}?category=${f}`, { scroll: false })
  }

  const shown = blogCategories.filter((c) => (filter === 'all' || filter === c) && posts.some((p) => p.category === c))

  return (
    <div>
      <div className="sticky top-[72px] z-30 -mx-5 mb-14 border-b border-line bg-sand/95 px-5 py-4 backdrop-blur-xl sm:mx-0 sm:rounded-full sm:border sm:px-3 sm:py-2.5 lg:top-24">
        <div className="scrollbar-none -mx-1 flex gap-1.5 overflow-x-auto px-1">
          {(['all', ...blogCategories] as const).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => pick(c)}
              aria-pressed={filter === c}
              className={cn(
                'shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors',
                filter === c ? 'bg-ink text-sand' : 'text-ink/75 hover:bg-ink/5',
              )}
            >
              {c === 'all' ? labels.all : labels.categories[c]}
            </button>
          ))}
        </div>
      </div>

      {shown.length === 0 && <p className="py-16 text-center text-muted">{labels.empty}</p>}

      <div className="space-y-20 sm:space-y-28">
        {shown.map((cat) => {
          const list = posts.filter((p) => p.category === cat)
          return (
            <div key={cat}>
              <div className="mb-10 flex items-end justify-between gap-6 border-b border-line pb-5">
                <h2 className="font-serif text-3xl leading-tight sm:text-4xl">{labels.categories[cat]}</h2>
                <p className="shrink-0 text-sm text-muted">{labels.counts[cat]}</p>
              </div>
              <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((p, i) => (
                  <div key={p.slug} data-reveal="" style={{ transitionDelay: `${(i % 3) * 70}ms` }} className="reveal h-full">
                    <Link href={`/blog/${p.slug}`} className="group flex h-full flex-col">
                      <div className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem]">
                        <Image src={img(p.cover)} alt={p.title} fill sizes="(max-width:640px) 100vw, 33vw" className="object-cover transition-transform duration-[1200ms] group-hover:scale-105" />
                      </div>
                      <p className="mt-5 text-xs text-muted">{p.meta}</p>
                      <h3 className="mt-2 font-serif text-2xl leading-tight group-hover:text-ink/70">{p.title}</h3>
                      <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted">{p.excerpt}</p>
                      <div className="mt-auto flex justify-center pt-6">
                        <ExploreButton label={labels.readMore} />
                      </div>
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
