'use client'

import { useCallback, useState, type ComponentType } from 'react'
import { AssistantButton } from '@/features/assistant/AssistantButton'
import { WhatsAppButton } from './WhatsAppButton'

type AssistantPanelProps = { open: boolean; onClose: () => void }

/** The bottom-right buttons: the AI assistant above WhatsApp. */
export function FloatingActions() {
  const [open, setOpen] = useState(false)
  const [AssistantPanel, setAssistantPanel] = useState<ComponentType<AssistantPanelProps> | null>(null)
  const close = useCallback(() => setOpen(false), [])
  const toggleAssistant = useCallback(async () => {
    if (open) {
      setOpen(false)
      return
    }
    if (!AssistantPanel) {
      const module = await import('@/features/assistant/AssistantWidget')
      setAssistantPanel(() => module.AssistantPanel)
    }
    setOpen(true)
  }, [AssistantPanel, open])

  return (
    <>
      {AssistantPanel && <AssistantPanel open={open} onClose={close} />}
      <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3 sm:bottom-7 sm:right-7">
        <AssistantButton open={open} onOpen={toggleAssistant} />
        <WhatsAppButton />
      </div>
    </>
  )
}
