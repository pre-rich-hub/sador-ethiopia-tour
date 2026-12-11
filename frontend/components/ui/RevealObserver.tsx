'use client'

import { useEffect } from 'react'

const SELECTOR = '[data-reveal]:not(.is-visible)'

/**
 * One observer animates server-rendered reveal wrappers across the site.
 *
 * It watches the DOM rather than the route: on client navigation the URL can
 * change while `loading.tsx` is still on screen, and the page (with its reveal
 * wrappers) streams in afterwards. Scanning only on pathname change missed
 * those wrappers and left them at opacity 0, so whole sections looked blank.
 */
export function RevealObserver() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const tracked = new WeakSet<Element>()

    const observer = reduced
      ? null
      : new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (!entry.isIntersecting) continue
              entry.target.classList.add('is-visible')
              observer?.unobserve(entry.target)
            }
          },
          { threshold: 0.08, rootMargin: '0px 0px -40px 0px' },
        )

    const scan = () => {
      document.querySelectorAll<HTMLElement>(SELECTOR).forEach((element) => {
        if (tracked.has(element)) return
        tracked.add(element)
        if (observer) observer.observe(element)
        else element.classList.add('is-visible')
      })
    }

    scan()

    // Batch DOM additions into one scan per frame.
    let frame = 0
    const mutations = new MutationObserver(() => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        scan()
      })
    })
    mutations.observe(document.body, { childList: true, subtree: true })

    return () => {
      mutations.disconnect()
      observer?.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])

  return null
}
