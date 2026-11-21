import { createHmac } from 'node:crypto'
import { describe, expect, it, vi } from 'vitest'
import { OnOfficeApiProvider, createOnOfficeHmac, mapOnOfficeEstate } from '@/lib/onoffice/provider'

describe('onOffice provider contract', () => {
  it('uses the official HMAC v2 input order', () => {
    const input = {
      timestamp: 1_789_000_000,
      token: 'token',
      secret: 'secret',
      resourceType: 'estate',
      actionId: 'urn:onoffice-de-ns:smart:2.5:smartml:action:read',
    }
    const expected = createHmac('sha256', input.secret)
      .update(`${input.timestamp}${input.token}${input.resourceType}${input.actionId}`)
      .digest('base64')

    expect(createOnOfficeHmac(input)).toBe(expected)
  })

  it('maps public estate fields and never promotes withdrawn records', () => {
    expect(
      mapOnOfficeEstate({
        id: 42,
        elements: {
          objektnr_extern: 'IM-42',
          objekttitel: 'Haus am Stadtpark',
          ort: 'Zirndorf',
          plz: '90513',
          objektart: 'haus',
          wohnflaeche: '145',
          anzahl_zimmer: '5',
          kaufpreis: '749000',
          status: '1',
          veroeffentlichen: '1',
          verkauft: '0',
          reserviert: '1',
          baujahr: '2021',
          anzahl_badezimmer: '1.00',
          etage: '0',
          hausgeld: '370.00',
          fahrstuhl: ['personen'],
          heizungsart: ['fussboden', 'waermepumpe'],
          energieverbrauchskennwert: '28.50',
        },
      }),
    ).toMatchObject({
      id: '42',
      externalId: 'IM-42',
      slug: 'im-42-42',
      status: 'reserved',
      title: 'Haus am Stadtpark',
      location: 'Zirndorf',
      postalCode: '90513',
      livingArea: 145,
      rooms: 5,
      price: 749000,
      constructionYear: 2021,
      bathrooms: 1,
      floor: 0,
      monthlyCharges: 370,
      hasLift: true,
      heating: ['fussboden', 'waermepumpe'],
      energyConsumption: 28.5,
    })

    expect(mapOnOfficeEstate({ id: 43, elements: { status: '0' } })).toBeNull()
  })

  it('reads only provider records confirmed by onOffice', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          status: { errorcode: 0 },
          response: {
            results: [
              {
                status: { errorcode: 0 },
                data: {
                  records: [
                    {
                      id: 7,
                      elements: {
                        objektnr_extern: 'WEB-7',
                        objekttitel: 'Wohnung mit Balkon',
                        ort: 'Fürth',
                        status: '1',
                        veroeffentlichen: '1',
                        verkauft: '0',
                      },
                    },
                  ],
                },
              },
            ],
          },
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      ),
    )
    const provider = new OnOfficeApiProvider(
      { token: 'token', secret: 'secret', apiUrl: 'https://api.onoffice.de/api/stable/api.php' },
      fetcher,
    )

    await expect(provider.listEstates()).resolves.toMatchObject([
      { id: '7', externalId: 'WEB-7', status: 'available' },
    ])
    expect(fetcher).toHaveBeenCalledTimes(2)
    const estateRequest = JSON.parse(String(fetcher.mock.calls[0]?.[1]?.body)) as {
      request: { actions: Array<{ parameters: { data: string[]; filter: unknown } }> }
    }
    expect(estateRequest.request.actions[0]?.parameters.data).not.toEqual(
      expect.arrayContaining(['objekttitel_lang', 'freitext']),
    )
    expect(estateRequest.request.actions[0]?.parameters.filter).toEqual({
      status: [{ op: '=', val: 1 }],
      veroeffentlichen: [{ op: '=', val: 1 }],
      verkauft: [{ op: '=', val: 0 }],
    })
    const imageRequest = JSON.parse(String(fetcher.mock.calls[1]?.[1]?.body)) as {
      request: { actions: Array<{ resourcetype: string; parameters: Record<string, unknown> }> }
    }
    expect(imageRequest.request.actions[0]).toMatchObject({
      resourcetype: 'estatepictures',
      parameters: {
        estateids: [7],
        categories: ['Titelbild', 'Foto', 'Foto_gross'],
        publicationSetting: 'Homepage',
      },
    })
  })

  it('creates a CRM address with the documented contact parameters and Immonation fields', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(
      Response.json({
        status: { errorcode: 0 },
        response: { results: [{ status: { errorcode: 0 }, data: { records: [{ id: 181 }] } }] },
      }),
    )
    const provider = new OnOfficeApiProvider(
      { token: 'token', secret: 'secret', apiUrl: 'https://api.onoffice.de/api/stable/api.php' },
      fetcher,
    )

    await expect(
      provider.submitLead({
        kind: 'contact',
        reference: '682eb218-0e7c-48b8-8b58-47c4fc845d20',
        locale: 'de',
        address: { Name: 'Testkontakt', Email: 'test@example.invalid', Telefon1: '0911 123456' },
        notes: { Nachricht: 'Markierte Testanfrage' },
        consent: { contact: true },
      }),
    ).resolves.toEqual({ provider: 'onoffice', recordId: '181' })

    const request = JSON.parse(String(fetcher.mock.calls[0]?.[1]?.body))
    expect(request.request.actions[0]).toMatchObject({
      actionid: 'urn:onoffice-de-ns:smart:2.5:smartml:action:create',
      resourcetype: 'address',
    })
    expect(request.request.actions[0].parameters).toEqual({
      Name: 'Testkontakt',
      email: 'test@example.invalid',
      phone: '0911 123456',
      HerkunftKontakt: ['webseite_system'],
      ind_1968_Feld_adressen0: [
        'Website-Lead: contact',
        'Website-Referenz: 682eb218-0e7c-48b8-8b58-47c4fc845d20',
        'Sprache: de',
        'Nachricht: Markierte Testanfrage',
        'Einwilligungen: {"contact":true}',
        'Lead-Quelle Seite: unbekannt',
      ].join('\n'),
    })
  })

  it('maps images returned as arrays of elements by the live API', async () => {
    const response = (records: unknown[]) =>
      new Response(
        JSON.stringify({
          status: { errorcode: 0 },
          response: { results: [{ status: { errorcode: 0 }, data: { records } }] },
        }),
      )
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        response([
          {
            id: 7,
            elements: { status: '1', veroeffentlichen: '1', verkauft: '0', objekttitel: 'Wohnung' },
          },
        ]),
      )
      .mockResolvedValueOnce(
        response([
          { id: 101, elements: [{ estateid: '7', url: 'https://image.onoffice.de/title.jpg' }] },
          { id: 102, elements: [{ estateid: '7', url: 'https://image.onoffice.de/photo.jpg' }] },
          { id: 103, elements: [{ estateid: '7', url: 'javascript:invalid' }] },
        ]),
      )
    const provider = new OnOfficeApiProvider(
      { token: 'token', secret: 'secret', apiUrl: 'https://api.onoffice.de/api/stable/api.php' },
      fetcher,
    )

    await expect(provider.listEstates()).resolves.toMatchObject([
      {
        id: '7',
        images: ['https://image.onoffice.de/title.jpg', 'https://image.onoffice.de/photo.jpg'],
      },
    ])
  })
})
