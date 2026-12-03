'use client'

import { useCallback, useState } from 'react'
import { AssistantButton, AssistantPanel } from '@/features/assistant/AssistantWidget'
import { WhatsAppButton } from './WhatsAppButton'

/** The bottom-right buttons: the AI assistant above WhatsApp. */
export function FloatingActions() {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  return (
    <>
      <AssistantPanel open={open} onClose={close} />
      <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3 sm:bottom-7 sm:right-7">
        <AssistantButton open={open} onOpen={() => setOpen((o) => !o)} />
        <WhatsAppButton />
      </div>
    </>
  )
}
