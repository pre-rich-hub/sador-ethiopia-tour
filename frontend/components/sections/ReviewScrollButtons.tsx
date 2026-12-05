'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'

export function ReviewScrollButtons({ listId, previousLabel, nextLabel }: { listId: string; previousLabel: string; nextLabel: string }) {
  const scroll = (direction: -1 | 1) => {
    const list = document.getElementById(listId)
    if (!list) return
    const slide = list.querySelector('li')
    list.scrollBy({ left: direction * (slide ? slide.getBoundingClientRect().width + 32 : list.clientWidth * 0.8), behavior: 'smooth' })
  }

  return (
    <>
      <button
        type="button"
        onClick={() => scroll(-1)}
        aria-label={previousLabel}
        className="absolute -left-5 top-[9.5rem] hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-paper text-ink shadow-md ring-1 ring-line hover:bg-sand sm:grid"
      >
        <ChevronLeft className="size-5" />
      </button>
      <button
        type="button"
        onClick={() => scroll(1)}
        aria-label={nextLabel}
        className="absolute -right-5 top-[9.5rem] hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-paper text-ink shadow-md ring-1 ring-line hover:bg-sand sm:grid"
      >
        <ChevronRight className="size-5" />
      </button>
    </>
  )
}
