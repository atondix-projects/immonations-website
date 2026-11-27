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
    const fetcher = vi.fn<typeof fetch>().mockImplementation(
      async () =>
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
    // Estates, then photos, then media: two separate picture calls.
    expect(fetcher).toHaveBeenCalledTimes(3)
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
    const mediaRequest = JSON.parse(String(fetcher.mock.calls[2]?.[1]?.body)) as {
      request: { actions: Array<{ parameters: Record<string, unknown> }> }
    }
    expect(mediaRequest.request.actions[0]?.parameters.categories).toEqual([
      'Grundriss',
      'Film-Link',
      'Ogulo-Link',
      'Objekt-Link',
    ])
  })

  it('reads every published record page by page instead of a fixed limit', async () => {
    const record = (id: number) => ({
      id,
      elements: { objekttitel: `Objekt ${id}`, status: '1', veroeffentlichen: '1', verkauft: '0' },
    })
    const reply = (records: unknown[]) =>
      Response.json({
        status: { errorcode: 0 },
        response: { results: [{ status: { errorcode: 0 }, data: { records } }] },
      })
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(reply(Array.from({ length: 100 }, (_, i) => record(i + 1))))
      // Record 100 was edited between the two reads and shows up again: kept once.
      .mockResolvedValueOnce(reply([record(100), record(101), record(102)]))
      .mockResolvedValueOnce(
        reply([
          { id: 1, elements: [{ estateid: '1', type: 'Titelbild', url: 'https://img/1.jpg' }] },
        ]),
      )
      .mockResolvedValueOnce(
        reply([
          // No `type`: the media call cannot tell what it is, so it is ignored, never a photo.
          { id: 2, elements: [{ estateid: '1', url: 'https://img/untyped.jpg' }] },
          { id: 3, elements: [{ estateid: '1', type: 'Grundriss', url: 'https://img/plan.jpg' }] },
          { id: 4, elements: [{ estateid: '2', type: 'Film-Link', url: 'https://video/2' }] },
        ]),
      )
    const provider = new OnOfficeApiProvider(
      { token: 'token', secret: 'secret', apiUrl: 'https://api.onoffice.de/api/stable/api.php' },
      fetcher,
    )

    const estates = await provider.listEstates()
    expect(estates).toHaveLength(102)
    const offsets = fetcher.mock.calls
      .slice(0, 2)
      .map((call) => JSON.parse(String(call[1]?.body)).request.actions[0].parameters.listoffset)
    expect(offsets).toEqual([0, 100])
    // Floor plans and video links mark media; they never end up in the photo gallery.
    expect(estates[0]).toMatchObject({ images: ['https://img/1.jpg'], media: ['floorPlan'] })
    expect(estates[1]).toMatchObject({ images: [], media: ['video'] })
  })

  it('rounds coordinates to about a kilometre and maps rent and marketing fields', () => {
    expect(
      mapOnOfficeEstate({
        id: 5,
        elements: {
          status: '1',
          veroeffentlichen: '1',
          verkauft: '0',
          objektart: 'wohnung',
          objekttyp: 'penthouse',
          vermarktungsart: 'miete',
          nutzungsart: 'wohnen',
          kaltmiete: '1250.00',
          energyClass: 'b',
          provisionsfrei: '1',
          breitengrad: '49.459513',
          laengengrad: '11.042084',
        },
      }),
    ).toMatchObject({
      propertySubtype: 'penthouse',
      marketingType: 'miete',
      usageType: 'wohnen',
      coldRent: 1250,
      energyClass: 'B',
      commissionFree: true,
      approximateGeo: { lat: 49.46, lng: 11.04 },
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
        requestNumber: 'WEB-7K4M9P2Q',
        locale: 'de',
        address: {
          Anrede: 'Frau',
          Vorname: 'Alex',
          Name: 'Testkontakt',
          Email: 'test@example.invalid',
          Telefon1: '0911 123456',
        },
        notes: { Nachricht: 'Markierte Testanfrage\nZweite Zeile' },
        consent: { contact: true },
      }),
    ).resolves.toEqual({ provider: 'onoffice', recordId: '181' })

    const request = JSON.parse(String(fetcher.mock.calls[0]?.[1]?.body))
    expect(request.request.actions[0]).toMatchObject({
      actionid: 'urn:onoffice-de-ns:smart:2.5:smartml:action:create',
      resourcetype: 'address',
    })
    expect(request.request.actions[0].parameters).toEqual({
      Anrede: 'Frau',
      Vorname: 'Alex',
      Name: 'Testkontakt',
      email: 'test@example.invalid',
      phone: '0911 123456',
      HerkunftKontakt: ['webseite_system'],
      ind_1968_Feld_adressen0: [
        'Website-Anfrage: Kontaktanfrage',
        'Website-Anfragenummer: WEB-7K4M9P2Q',
        'Sprache: Deutsch',
        '',
        'Anfrage',
        'Nachricht: Markierte Testanfrage',
        '  Zweite Zeile',
        '',
        'Einwilligungen',
        'Kontaktaufnahme: Ja',
        '',
        'Herkunft',
        'Lead-Quelle Seite: unbekannt',
      ].join('\n'),
    })
  })

  it('rejects incomplete identities before writing to onOffice', async () => {
    const fetcher = vi.fn<typeof fetch>()
    const provider = new OnOfficeApiProvider(
      { token: 'token', secret: 'secret', apiUrl: 'https://api.onoffice.de/api/stable/api.php' },
      fetcher,
    )

    for (const field of ['Anrede', 'Vorname', 'Name']) {
      await expect(
        provider.submitLead({
          kind: 'download',
          locale: 'de',
          address: { Anrede: 'Herr', Vorname: 'Alex', Name: 'Testkontakt', [field]: ' ' },
          notes: {},
          consent: { contact: true },
        }),
      ).rejects.toThrow('Incomplete onOffice contact identity')
    }
    expect(fetcher).not.toHaveBeenCalled()
  })

  it('serves listings without images when the photo call fails, and logs it', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        Response.json({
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
                        objekttitel: 'Wohnung',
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
      )
      .mockRejectedValueOnce(new Error('network down'))
    const provider = new OnOfficeApiProvider(
      { token: 'token', secret: 'secret', apiUrl: 'https://api.onoffice.de/api/stable/api.php' },
      fetcher,
    )

    await expect(provider.listEstates()).resolves.toMatchObject([{ id: '7', images: [] }])
    expect(error).toHaveBeenCalledWith(
      expect.stringContaining('listing photos unavailable'),
      expect.anything(),
    )
    error.mockRestore()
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

  it('uploads a document in two steps and links it to the created contact', async () => {
    const success = (records: unknown[]) =>
      Response.json({
        status: { errorcode: 0 },
        response: { results: [{ status: { errorcode: 0 }, data: { records } }] },
      })
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(success([{ id: 181 }]))
      .mockResolvedValueOnce(success([{ id: 0, elements: { tmpUploadId: 'temporary-id' } }]))
      .mockResolvedValueOnce(success([{ id: 0, elements: { fileId: '381' } }]))
    const provider = new OnOfficeApiProvider(
      { token: 'token', secret: 'secret', apiUrl: 'https://api.onoffice.de/api/stable/api.php' },
      fetcher,
    )
    const content = new TextEncoder().encode('%PDF-1.7')
    const filename = 'Bewertungsanfrage-Test.pdf'

    await expect(
      provider.submitLead({
        kind: 'valuation',
        locale: 'de',
        address: { Anrede: 'Herr', Vorname: 'Alex', Name: 'Test' },
        notes: {},
        consent: { contact: true },
        attachment: { filename, content },
      }),
    ).resolves.toEqual({ provider: 'onoffice', recordId: '181' })
    const [create, upload, attach] = fetcher.mock.calls.map(
      ([, options]) => JSON.parse(String(options?.body)).request.actions[0],
    )
    expect(create.resourcetype).toBe('address')
    expect(upload).toMatchObject({
      actionid: 'urn:onoffice-de-ns:smart:2.5:smartml:action:do',
      resourceid: null,
      resourcetype: 'uploadfile',
    })
    expect(upload.parameters).toEqual({ data: Buffer.from(content).toString('base64') })
    expect(attach).toMatchObject({
      actionid: upload.actionid,
      resourceid: null,
      resourcetype: 'uploadfile',
    })
    expect(attach.parameters).toEqual({
      module: 'address',
      relatedRecordId: 181,
      file: filename,
      tmpUploadId: 'temporary-id',
    })
  })

  it('keeps the recorded lead when document upload fails', async () => {
    const errorLog = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    try {
      const fetcher = vi
        .fn<typeof fetch>()
        .mockResolvedValueOnce(
          Response.json({
            response: { results: [{ status: { errorcode: 0 }, data: { records: [{ id: 181 }] } }] },
          }),
        )
        .mockRejectedValueOnce(new Error('upload failed for customer@example.test'))
      const provider = new OnOfficeApiProvider(
        { token: 'token', secret: 'secret', apiUrl: 'https://api.onoffice.de/api/stable/api.php' },
        fetcher,
      )

      await expect(
        provider.submitLead({
          kind: 'valuation',
          locale: 'de',
          reference: 'website-reference',
          address: { Anrede: 'Herr', Vorname: 'Alex', Name: 'Test' },
          notes: {},
          consent: { contact: true },
          attachment: { filename: 'Bewertungsanfrage-Test.pdf', content: new Uint8Array([1]) },
        }),
      ).resolves.toEqual({ provider: 'onoffice', recordId: '181' })
      expect(fetcher).toHaveBeenCalledTimes(2)
      expect(errorLog).toHaveBeenCalledExactlyOnceWith(
        'Lead attachment failed: onOffice PDF upload',
        {
          reference: 'website-reference',
        },
      )
    } finally {
      errorLog.mockRestore()
    }
  })
})
