/**
 * One-time setup for live Google reviews (Google Business Profile API).
 *
 * Issues the OAuth refresh token for the Google account that manages the
 * Immonation business profile, then lists the account and location IDs the
 * site needs. Nothing is written to disk — copy the printed values into the
 * server environment (`.env.local` locally, the host's secret store in prod).
 *
 * Prerequisites (Google Cloud console, same project the API access was granted for):
 * 1. Business Profile API access approved for the project.
 * 2. APIs enabled: "Google My Business API", "My Business Account Management API",
 *    "My Business Business Information API".
 * 3. OAuth client of type "Desktop app". Put its values in `.env.local`:
 *    GOOGLE_BUSINESS_CLIENT_ID=…  GOOGLE_BUSINESS_CLIENT_SECRET=…
 * 4. OAuth consent screen set to "In production" (or "Internal"). In "Testing"
 *    mode Google expires refresh tokens after 7 days and the reviews go stale.
 *
 * Run: node --env-file=.env.local scripts/google-business-auth.mjs
 * Then sign in with the Google account that owns/manages the business profile.
 */
import { randomBytes } from 'node:crypto'
import { createServer } from 'node:http'

const SCOPE = 'https://www.googleapis.com/auth/business.manage'
const AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth'
const TOKEN_URL = 'https://oauth2.googleapis.com/token'
const ACCOUNTS_URL = 'https://mybusinessaccountmanagement.googleapis.com/v1/accounts'
const LOCATIONS_URL = 'https://mybusinessbusinessinformation.googleapis.com/v1'
const PORT = 53682
const REDIRECT_URI = `http://127.0.0.1:${PORT}/callback`

const clientId = process.env.GOOGLE_BUSINESS_CLIENT_ID?.trim()
const clientSecret = process.env.GOOGLE_BUSINESS_CLIENT_SECRET?.trim()
if (!clientId || !clientSecret) {
  console.error(
    'GOOGLE_BUSINESS_CLIENT_ID and GOOGLE_BUSINESS_CLIENT_SECRET must be set.\n' +
      'Run: node --env-file=.env.local scripts/google-business-auth.mjs',
  )
  process.exit(1)
}

function waitForAuthorizationCode(state) {
  return new Promise((resolve, reject) => {
    const server = createServer((request, response) => {
      const url = new URL(request.url ?? '/', REDIRECT_URI)
      if (url.pathname !== '/callback') {
        response.writeHead(404).end()
        return
      }

      const error = url.searchParams.get('error')
      const code = url.searchParams.get('code')
      const valid = !error && code && url.searchParams.get('state') === state
      response
        .writeHead(valid ? 200 : 400, { 'content-type': 'text/plain; charset=utf-8' })
        .end(valid ? 'Done. You can close this tab.' : 'Authorization failed. See terminal.')
      server.close()

      if (valid) resolve(code)
      else reject(new Error(error ?? 'Missing code or state mismatch'))
    })
    server.on('error', reject)
    server.listen(PORT, '127.0.0.1')
  })
}

async function exchangeCode(code) {
  const response = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: REDIRECT_URI,
      grant_type: 'authorization_code',
    }),
  })
  const body = await response.json()
  if (!response.ok) throw new Error(`Token exchange failed: ${JSON.stringify(body)}`)
  if (!body.refresh_token) {
    throw new Error(
      'No refresh token returned. Remove the app at https://myaccount.google.com/permissions and run again.',
    )
  }
  return body
}

async function getJson(url, accessToken) {
  const response = await fetch(url, { headers: { authorization: `Bearer ${accessToken}` } })
  const body = await response.json()
  if (!response.ok) {
    throw new Error(
      `${response.status} from ${url}: ${JSON.stringify(body)}\n` +
        'A 403/429 here usually means Business Profile API access is not approved yet.',
    )
  }
  return body
}

async function listLocations(accessToken) {
  const { accounts = [] } = await getJson(ACCOUNTS_URL, accessToken)
  if (accounts.length === 0)
    console.log('\nNo Business Profile accounts found for this Google login.')

  for (const account of accounts) {
    const accountId = account.name.replace('accounts/', '')
    console.log(`\nAccount ${accountId} — ${account.accountName ?? ''} (${account.type ?? ''})`)
    const url = new URL(`${LOCATIONS_URL}/${account.name}/locations`)
    url.searchParams.set('readMask', 'name,title,storefrontAddress')
    const { locations = [] } = await getJson(url, accessToken)
    for (const location of locations) {
      const address = location.storefrontAddress?.addressLines?.join(', ') ?? ''
      const locationId = location.name.replace('locations/', '')
      console.log(`  Location ${locationId} — ${location.title ?? ''} ${address}`)
    }
  }
}

async function main() {
  const state = randomBytes(16).toString('hex')
  const authUrl = new URL(AUTH_URL)
  authUrl.search = new URLSearchParams({
    client_id: clientId,
    redirect_uri: REDIRECT_URI,
    response_type: 'code',
    scope: SCOPE,
    access_type: 'offline',
    prompt: 'consent',
    state,
  }).toString()

  console.log('Open this URL and sign in with the account that manages the business profile:\n')
  console.log(authUrl.toString())

  const code = await waitForAuthorizationCode(state)
  const tokens = await exchangeCode(code)

  console.log('\nAdd to the server environment (keep secret):\n')
  console.log(`GOOGLE_BUSINESS_REFRESH_TOKEN=${tokens.refresh_token}`)
  console.log('GOOGLE_BUSINESS_ACCOUNT_ID=<account id below>')
  console.log('GOOGLE_BUSINESS_LOCATION_ID=<location id below, Immonation GmbH Zirndorf>')

  await listLocations(tokens.access_token)
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
