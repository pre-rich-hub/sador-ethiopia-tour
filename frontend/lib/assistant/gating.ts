// Context limits for the frontend assistant. There is no server-side session
// store here, so the caller passes the sizes it already has.

function envInt(name: string, fallback: number): number {
  const raw = process.env[name]
  if (!raw) return fallback
  const parsed = Number.parseInt(raw, 10)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback
}

export function estimateTokens(text: string): number {
  return Math.max(1, Math.ceil(text.length / 4))
}

export function contextCapReached(chars: number): boolean {
  return chars >= envInt('ASSISTANT_MAX_CONTEXT_CHARS', 40000)
}
