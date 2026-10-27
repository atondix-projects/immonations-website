import { isRateLimited } from '@/lib/forms/request-guard'
import { issueChallenge } from '@/lib/forms/spam-guard'

export const dynamic = 'force-dynamic'

/** Generous enough for several forms and retries per visitor, tight enough to cap farming. */
const CHALLENGES_PER_WINDOW = 30

export async function GET(request: Request) {
  if (isRateLimited(request, 'challenge', CHALLENGES_PER_WINDOW)) {
    return Response.json({ ok: false, code: 'limited' }, { status: 429 })
  }
  return Response.json(await issueChallenge(), {
    headers: { 'cache-control': 'no-store' },
  })
}
