// Minimal onOffice API stand-in for e2e runs. Serves one published estate so the
// property detail route renders without CRM credentials. Used only by the second
// web server in playwright.config.ts; the main server stays unconfigured.
import { createServer } from 'node:http'

const port = Number(process.env.MOCK_ONOFFICE_PORT ?? 3199)

const estate = {
  id: 1935,
  elements: {
    status: '1',
    veroeffentlichen: '1',
    verkauft: '0',
    reserviert: '0',
    objektnr_extern: 'IN-607',
    objekttitel: 'Einfamilienhaus mit Garten und Pool',
    ort: 'Nürnberg Gaulnhofen',
    plz: '90455',
    objektart: 'haus',
    wohnflaeche: '168',
    anzahl_zimmer: '6',
    kaufpreis: '890000',
    anzahl_balkone: '2',
    balkon: '1',
    objektbeschreibung: 'Familienhaus mit Garten, Pool und zwei Balkonen.',
    geaendert_am: '2026-10-01',
  },
}

function reply(response, records) {
  response.setHeader('content-type', 'application/json')
  response.end(
    JSON.stringify({
      status: { errorcode: 0 },
      response: { results: [{ status: { errorcode: 0 }, data: { records } }] },
    }),
  )
}

createServer((request, response) => {
  if (request.method !== 'POST') {
    response.end('ok')
    return
  }
  let body = ''
  request.on('data', (chunk) => (body += chunk))
  request.on('end', () => {
    const resourceType = JSON.parse(body).request?.actions?.[0]?.resourcetype
    if (resourceType === 'estate') reply(response, [estate])
    else if (resourceType === 'estatepictures') reply(response, [])
    else reply(response, [{ id: 1 }])
  })
}).listen(port, 'localhost')
