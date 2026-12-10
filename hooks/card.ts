// The visual card Prompt Master draws on its own tool row: what the finished
// prompt aims at, as a small flow diagram, plus scores and short tips.

export type Card = {
  goal?: string
  audience?: string
  format?: string
  check?: string
  before?: number
  after?: number
  improved?: string[]
  recommendation?: string
  suggestions?: string[]
}

export function readCard(value: unknown): Card | undefined {
  if (value === null || typeof value !== 'object') return undefined
  const v = value as Record<string, unknown>
  const text = (x: unknown) => (typeof x === 'string' && x.trim() !== '' ? x.trim() : undefined)
  const list = (x: unknown) =>
    Array.isArray(x) ? x.map(text).filter((s): s is string => s !== undefined).slice(0, 4) : undefined
  const score = (x: unknown) =>
    typeof x === 'number' && Number.isFinite(x) ? Math.max(0, Math.min(10, Math.round(x))) : undefined
  return {
    goal: text(v.goal),
    audience: text(v.audience),
    format: text(v.format),
    check: text(v.check),
    before: score(v.before),
    after: score(v.after),
    improved: list(v.improved),
    recommendation: text(v.recommendation),
    suggestions: list(v.suggestions)?.slice(0, 3),
  }
}

const STEPS = [
  { key: 'goal', label: 'GOAL', color: '#D97757' },
  { key: 'audience', label: 'FOR', color: '#4A7BD0' },
  { key: 'format', label: 'FORMAT', color: '#3E9E6E' },
  { key: 'check', label: 'CHECK', color: '#8B6BD6' },
] as const

function escape(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

// Up to two lines of about `width` characters, the second cut with an ellipsis.
function wrap(s: string, width: number): string[] {
  const words = s.split(/\s+/)
  const lines: string[] = ['']
  for (const word of words) {
    const line = lines[lines.length - 1]
    if ((line + ' ' + word).trim().length <= width) lines[lines.length - 1] = (line + ' ' + word).trim()
    else if (lines.length < 2) lines.push(word)
    else {
      lines[1] = (lines[1] ?? '').slice(0, width - 1) + '…'
      break
    }
  }
  return lines.map(l => (l.length > width ? l.slice(0, width - 1) + '…' : l))
}

export function flowSteps(card: Card): { label: string; value: string; color: string }[] {
  return STEPS.flatMap(step => {
    const value = card[step.key]
    return value === undefined ? [] : [{ label: step.label, value, color: step.color }]
  })
}

// A row of coloured boxes joined by arrows: Goal → For → Format → Check.
export function flowSvg(card: Card): string | undefined {
  const steps = flowSteps(card)
  if (steps.length === 0) return undefined
  const boxW = 170
  const gap = 34
  const h = 96
  const width = steps.length * boxW + (steps.length - 1) * gap
  const parts = steps.map((step, i) => {
    const x = i * (boxW + gap)
    const lines = wrap(step.value, 20)
    const text = lines
      .map((line, j) => `<text x="${x + boxW / 2}" y="${52 + j * 20}" text-anchor="middle" font-size="15" fill="#ffffff">${escape(line)}</text>`)
      .join('')
    const arrow =
      i < steps.length - 1
        ? `<path d="M${x + boxW + 6} ${h / 2} h${gap - 14}" stroke="#9a9a9a" stroke-width="2.5"/><path d="M${x + boxW + gap - 8} ${h / 2 - 6} l7 6 l-7 6" fill="none" stroke="#9a9a9a" stroke-width="2.5"/>`
        : ''
    return `<rect x="${x}" y="2" width="${boxW}" height="${h - 4}" rx="14" fill="${step.color}"/><text x="${x + boxW / 2}" y="28" text-anchor="middle" font-size="12" font-weight="700" letter-spacing="1.5" fill="#ffffff" opacity="0.85">${step.label}</text>${text}${arrow}`
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${h}" width="${width}" height="${h}" font-family="-apple-system, system-ui, sans-serif">${parts.join('')}</svg>`
}
