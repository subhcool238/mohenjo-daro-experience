import registry from './registry.json' with { type: 'json' }

type Source = {
  title: string
  access: string
  kind: string
  url: string | null
}
type Citation = { source: string, locator: string, support: string }
type Claim = {
  kind: string
  status: string
  evidence: Citation[]
  // Reviewed wording is separate from the original proposition under investigation.
  wording?: string
}
type Review = { sources: Record<string, Source>, claims: Record<string, Claim> }
export type CardId = keyof typeof registry.cards

/** Fail closed. Neither brief propositions nor search leads can become card facts. */
export function cardContent(id: CardId, review: Review = registry) {
  const card = registry.cards[id]
  const known: string[] = []
  const interpretations: string[] = []
  const pending: string[] = []
  const sources = []
  for (const key of card.claims) {
    const claim = review.claims[key]
    const citations = claim?.evidence.flatMap(item => {
      const source = review.sources[item.source]
      if (source?.access !== 'read' || source.kind === 'discovery' ||
          !source.url?.startsWith('https://') || !item.locator.trim() || !item.support.trim()) return []
      return [{ claim: key, title: source.title, url: source.url, locator: item.locator }]
    })
    const observed = claim?.kind === 'observation' && claim.status === 'verified'
    const attributed = ['interpretation', 'disputed'].includes(claim?.kind) &&
      claim.status === 'attributed'
    if ((!observed && !attributed) || !claim?.wording?.trim() ||
        !citations?.length || citations.length !== claim.evidence.length) {
      pending.push(key)
      continue
    }
    sources.push(...citations)
    if (observed) known.push(claim.wording)
    else interpretations.push(claim.wording)
  }
  return {
    title: card.title, zone: card.zone, type: card.type,
    known, interpretations, guess: card.guess, sources, pending,
  }
}
