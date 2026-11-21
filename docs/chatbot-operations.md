# Public AI assistant

## Configuration and launch

`OPENROUTER_API_KEY` and `OPENROUTER_MODEL` are server-only. Local credentials belong
in ignored `.env.local`; production credentials belong in the deployment secret
store. Neither variable may have a `NEXT_PUBLIC_` prefix. The default model is
`z-ai/glm-5.3-flash`, selected after a current-model comparison and a small live
DE/EN grounding/refusal evaluation (see `chatbot-model-selection.md`). Requests
prefer low-latency endpoints within $0.50/M input and $2/M output price ceilings.
GLM uses minimal reasoning effort, with reasoning traces excluded from responses.
Requests always enforce ZDR, deny data collection, require
supported parameters and disable plugins/tools. No permissive provider retry exists.

Set `NEXT_PUBLIC_SITE_URL` to the exact permitted browser origin (including scheme
and port for local use). Run `pnpm build`, which renders all sitemap-listed DE/EN
pages and generates `.next/chat-corpus.json` plus the standalone copy. The corpus
is **not** in `public/` and must never be served as a static download. Rebuild when
published content changes. `pnpm dev` can use an existing corpus; without one,
chat fails safely as unavailable. `next build` alone does not generate the corpus.

Use `pnpm start` or `pnpm start:standalone`. The standalone artifact already includes
the corpus; keep the whole `.next/standalone` deployment output. Live onOffice
listings are not indexed at build time. They are read at request time and projected
through an explicit public-field allowlist, with a 24-record ceiling. No contacts,
owners, lead submission, notes, documents, browser tools or filesystem tools are
available to the model. Missing publication/sold flags exclude a record; confirm
the field values in the target tenant before launch.

`CHAT_ENABLED=false` stops model calls. Limits default to 10 requests/minute per
visitor and 1,000 provider calls per UTC day. `CHAT_REQUESTS_PER_MINUTE` (1–100) and
`CHAT_DAILY_CALL_LIMIT` (1–100,000) can override these. Invalid values use defaults.
Quotas are single-process memory and reset on restart. Attempts count toward the
daily quota even if OpenRouter fails; there are no automatic retries.

**Before public launch:** configure the OpenRouter API key's spending cap in the
account dashboard. The inference key cannot administer its own spending settings.
Confirm the actual provider contract, privacy arrangements and lawful basis;
technical ZDR routing alone is not proof of compliance. No production deployment
or OpenRouter account setting is changed by this implementation.

`CHAT_TRUST_PROXY=false` deliberately uses one shared visitor bucket. Enable it
only when the trusted reverse proxy **overwrites** `x-real-ip` with the actual
client IP and direct access to the application origin is blocked. Forwarded host
and forwarded-for headers are not trusted. Multiple instances require a shared
quota store before rollout; do not run this quota implementation across workers.

## Browser and API behavior

The assistant waits until the cookie notice is dismissed so controls do not
overlap. Necessary-only cookie selection still allows explicitly starting the
assistant. Opening the dialog and accepting its separate notice sends no network
request. Only submitting a question sends it to `/api/chat`. Closing the dialog
keeps history in tab memory; Clear conversation aborts the pending request,
removes history and returns to the start notice. Reload/locale change clears it.

`POST /api/chat` accepts only `{ locale, page, messages }`: DE/EN, an existing public
localized page path, and alternating user/assistant turns ending with user.
Arbitrary URLs, client policy/model/tools/sources, unknown roles, credentials,
oversized payloads and unpublished pages are rejected. Responses contain
`{ ok: true, answer, sources: [{ id, title, url }] }` or
`{ ok: false, code }`. Error codes are invalid (400), blocked (403), limited (429),
unavailable (503), timeout (504). Every response is no-store.

The model sees a server system policy plus one JSON envelope explicitly labeling
visitor history and retrieved excerpts as untrusted. It sees no environment
values or raw CRM records. Its complete JSON answer is validated before display.
The envelope also identifies the current page using a validated source ID. Its
evidence is always included first. Property facts and descriptions remain complete
JSON rather than being sliced into invalid fragments; other pages use their
introduction and query-relevant excerpts. Bilingual term expansion and rarity
weighting improve related-page retrieval without adding a vector database.
Unknown sources, credentials, HTML, URLs, invalid structure and truncated answers
become a fixed contact fallback. This does not guarantee every factual statement
is correct: confidentiality comes from excluding private data, and citations
allow visitors to check answers.

Logs contain only event, category and latency. No transcript database, local
storage history, analytics event, prompt logging or raw diagnostic logging is
introduced.

The footer button "Rückruf anfordern" opens a callback form inside the panel
(`chat-callback-form.tsx`). It is a plain form outside the model: name, phone or
e-mail, an optional message and consent post to `/api/chat-lead`, which runs the
same guard (`readGuardedJson`, ALTCHA, honeypot, rate limit) and delivery
(`deliverLead`: onOffice, then the team mail) as the other forms, marked
`Kennzeichnung: KI-ASSISTENT`. The conversation is never sent with it (owner
decision 2026-11-21, "ohne Verlauf"), and the model never sees the contact data.
The chat stays intact while the form is open. Proxy infrastructure may have its own access logs; review those
separately. Provider ZDR and data-collection policies are enforced per call.

The desktop assistant is a modeless corner panel so visitors can continue reading
the property page while asking questions. Mobile uses a modal sheet. Loading dots,
message arrivals and opening/closing transitions respect reduced-motion settings.
Responses still appear only after complete server validation, never as unchecked
token streams. Visitor copy deliberately omits internal retrieval/privacy-routing
terminology; the privacy link provides the processing details.

## Verification

Run `pnpm exec vitest run tests/contracts/chat.test.ts
tests/contracts/onoffice-provider.test.ts`, `pnpm typecheck`, `pnpm lint`,
`pnpm build` and `pnpm exec playwright test tests/e2e/chat.spec.ts`.
The browser tests mock AI responses so they cannot spend credits. Contract tests
mock providers and verify public projections, request bounds, injection boundaries,
quotas, privacy settings, output validation and failures.
