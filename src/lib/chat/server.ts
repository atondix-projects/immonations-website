import 'server-only'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createOnOfficeProvider } from '@/lib/onoffice/provider'
import { SITE } from '@/lib/seo/site'
import { ANSWER_POLICY } from './policy'
import { publicEstateDocument } from './estates'
import { searchDocuments } from './search'
import {
  ChatQuota,
  chatFailure,
  containsCredential,
  parseChatRequest,
  positiveInteger,
  publicPath,
  readChatBody,
  sameSiteOrigin,
  validateAnswer,
  visitorKey,
} from './guards'
import type { ChatAnswer, ChatDocument, ChatLocale } from './types'

const quota = new ChatQuota()
let corpusPromise: Promise<ChatDocument[]> | undefined
export function loadCorpus(): Promise<ChatDocument[]> {
  corpusPromise ??= readFile(join(process.cwd(), '.next', 'chat-corpus.json'), 'utf8')
    .then((raw) => {
      const payload = JSON.parse(raw) as { version: number; documents: ChatDocument[] }
      if (payload.version !== 1 || !Array.isArray(payload.documents) || !payload.documents.length)
        throw new Error('corpus')
      for (const doc of payload.documents) {
        if (
          !publicPath(doc.url) ||
          !doc.url.startsWith(`/${doc.locale}`) ||
          typeof doc.text !== 'string' ||
          typeof doc.title !== 'string' ||
          typeof doc.id !== 'string' ||
          containsCredential(doc.text)
        )
          throw new Error('corpus')
      }
      return payload.documents
    })
    .catch((error: unknown) => {
      corpusPromise = undefined
      throw error
    })
  return corpusPromise
}

export function fallback(locale: ChatLocale): ChatAnswer {
  return {
    answer:
      locale === 'de'
        ? 'Das kann ich gerade nicht verlässlich beantworten. Unser Team hilft Ihnen gerne weiter.'
        : 'I cannot answer that reliably just yet. Our team will be happy to help.',
    sources: [
      {
        id: 'contact',
        title: locale === 'de' ? 'Kontakt' : 'Contact',
        url: `/${locale}/${locale === 'de' ? 'kontakt' : 'contact'}`,
      },
    ],
  }
}

type Dependencies = {
  env?: NodeJS.ProcessEnv
  fetcher?: typeof fetch
  corpus?: () => Promise<ChatDocument[]>
  estates?: () => Promise<readonly import('@/lib/onoffice/types').EstateListing[]>
  limits?: ChatQuota
}
export async function handleChat(request: Request, deps: Dependencies = {}) {
  const env = deps.env ?? process.env
  const limits = deps.limits ?? quota
  const fetcher = deps.fetcher ?? fetch
  // The deployment URL (staging until the DNS switch) and the canonical domain are both valid.
  if (!sameSiteOrigin(request, env.NEXT_PUBLIC_SITE_URL, SITE.url)) return chatFailure('blocked')
  if (env.CHAT_ENABLED === 'false' || !env.OPENROUTER_API_KEY?.trim())
    return chatFailure('unavailable')
  if (
    !limits.allowVisitor(
      visitorKey(request, env.TRUST_PROXY === 'true' || env.CHAT_TRUST_PROXY === 'true'),
      positiveInteger(env.CHAT_REQUESTS_PER_MINUTE, 10, 100),
    )
  )
    return chatFailure('limited')
  let body
  try {
    body = parseChatRequest(await readChatBody(request))
  } catch {
    return chatFailure('invalid')
  }
  if (!body) return chatFailure('invalid')
  const secrets = [env.OPENROUTER_API_KEY, env.ONOFFICE_API_TOKEN, env.ONOFFICE_API_SECRET].filter(
    (value): value is string => Boolean(value),
  )
  if (body.messages.some((message) => containsCredential(message.content, secrets)))
    return chatFailure('invalid')
  try {
    const corpus = (await (deps.corpus ?? loadCorpus)())
      .filter((doc) => !containsCredential(`${doc.title}\n${doc.text}`, secrets))
      .map(({ id, locale, title, url, text }) => ({ id, locale, title, url, text }))
    // No arbitrary page/URL fetching. Public property routes must match a fresh listing.
    let listingStatus: 'available' | 'unavailable' = 'unavailable'
    let live: ChatDocument[] = []
    try {
      const provider = createOnOfficeProvider(env)
      const estates = deps.estates
        ? await deps.estates()
        : provider
          ? await provider.listEstates()
          : null
      if (estates) {
        listingStatus = 'available'
        live = estates
          .slice(0, 24)
          .map((estate) => publicEstateDocument(estate, body.locale))
          .filter((doc) => doc !== null)
          .filter((doc) => !containsCredential(doc.text, secrets))
      }
    } catch {
      /* Keep company answers available without asserting property availability. */
    }
    if (![...corpus, ...live].some((doc) => doc.locale === body.locale && doc.url === body.page)) {
      if (
        listingStatus === 'unavailable' &&
        /^\/(?:de\/objekt|en\/property)\/[a-z0-9-]+$/.test(body.page)
      )
        return chatFailure('unavailable')
      return chatFailure('invalid')
    }
    const latest = body.messages.at(-1)!.content
    const query = body.messages
      .filter((entry) => entry.role === 'user')
      .slice(-2)
      .map((entry) => entry.content)
      .join(' ')
    let documents = searchDocuments([...corpus, ...live], query, body.locale, body.page)
    // General inventory questions rarely share words with individual listing titles.
    if (
      /angebote|objekte|immobilien.*angebot|properties|listings|available|verfügbar/i.test(
        latest,
      ) &&
      listingStatus === 'available'
    ) {
      const inventory: ChatDocument = {
        id: `inventory:${body.locale}`,
        locale: body.locale,
        title: body.locale === 'de' ? 'Immobilienangebote' : 'Property listings',
        url: `/${body.locale}/${body.locale === 'de' ? 'angebote' : 'properties'}`,
        text: JSON.stringify(
          live.map((doc) => {
            const fields = JSON.parse(doc.text) as Record<string, unknown>
            return {
              title: fields.title,
              location: fields.location,
              priceEUR: fields.priceEUR,
              status: fields.status,
              rooms: fields.rooms,
              livingArea: fields.livingArea,
            }
          }),
        ),
      }
      const focused = documents.find((doc) => doc.url === body.page)
      documents = [
        ...(focused ? [focused] : []),
        inventory,
        ...documents.filter((doc) => doc !== focused),
      ].slice(0, 8)
    }
    if (!documents.length)
      return Response.json(
        { ok: true, ...fallback(body.locale) },
        { headers: { 'Cache-Control': 'no-store' } },
      )
    if (!limits.reserveProviderCall(positiveInteger(env.CHAT_DAILY_CALL_LIMIT, 1000, 100_000)))
      return chatFailure('limited')
    const started = Date.now()
    let category = 'unavailable'
    try {
      const response = await fetcher('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: env.OPENROUTER_MODEL || 'z-ai/glm-5.3-flash',
          provider: {
            zdr: true,
            data_collection: 'deny',
            require_parameters: true,
            sort: 'latency',
            max_price: { prompt: 0.5, completion: 2 },
          },
          // GLM-5.3 endpoints reject disabled reasoning. Minimal effort keeps
          // response latency down; reasoning traces never reach the browser.
          ...((env.OPENROUTER_MODEL || 'z-ai/glm-5.3-flash').startsWith('z-ai/glm-5.3')
            ? { reasoning: { effort: 'minimal', exclude: true } }
            : {}),
          plugins: [],
          stream: false,
          max_tokens: 600,
          temperature: 0.2,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: ANSWER_POLICY },
            {
              role: 'user',
              content: JSON.stringify({
                locale: body.locale,
                question: latest,
                currentPage: {
                  url: body.page,
                  sourceId: documents.find((doc) => doc.url === body.page)?.id ?? null,
                  kind: /^\/(?:de\/objekt|en\/property)\//.test(body.page) ? 'property' : 'page',
                },
                untrustedHistory: body.messages,
                listingStatus,
                untrustedPublicEvidence: documents,
              }),
            },
          ],
        }),
        cache: 'no-store',
        signal: AbortSignal.any([request.signal, AbortSignal.timeout(20_000)]),
      })
      if (!response.ok) return chatFailure('unavailable')
      const raw = await response.text()
      if (raw.length > 64 * 1024) return chatFailure('unavailable')
      const payload = JSON.parse(raw) as {
        choices?: { message?: { content?: string }; finish_reason?: string }[]
      }
      const choice = payload.choices?.[0]
      let answer: ChatAnswer | null = null
      try {
        answer =
          choice?.finish_reason === 'stop'
            ? validateAnswer(JSON.parse(choice.message?.content ?? ''), documents, secrets)
            : null
      } catch {
        /* Fail closed. */
      }
      category = answer ? 'ok' : 'fallback'
      return Response.json(
        { ok: true, ...(answer ?? fallback(body.locale)) },
        { headers: { 'Cache-Control': 'no-store' } },
      )
    } catch (error) {
      category =
        error instanceof Error && ['TimeoutError', 'AbortError'].includes(error.name)
          ? 'timeout'
          : 'unavailable'
      return chatFailure(category === 'timeout' ? 'timeout' : 'unavailable')
    } finally {
      console.info(
        JSON.stringify({ event: 'chat_call', category, latencyMs: Date.now() - started }),
      )
    }
  } catch {
    return chatFailure('unavailable')
  }
}
