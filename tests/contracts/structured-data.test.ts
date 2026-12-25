import { existsSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { JsonLd } from '@/components/site/json-ld'
import { getPostAuthor, listAllPosts } from '@/lib/content/blog'
import {
  article,
  localBusiness,
  organization,
  person,
  realEstateAgent,
  service,
  website,
} from '@/lib/seo/jsonld'
import { SITE } from '@/lib/seo/site'
import de from '../../messages/de.json'
import en from '../../messages/en.json'

const identity = { locale: 'de', url: SITE.url, name: SITE.name }

describe('structured data identity and search eligibility', () => {
  it('states the same valid VAT ID in the imprint (DE/EN) and the Organization', () => {
    expect(SITE.vatId).toMatch(/^DE\d{9}$/)
    // ISO 7064 MOD 11,10 — the check digit of a German USt-IdNr.
    const digits = SITE.vatId.slice(2)
    let product = 10
    for (const digit of digits.slice(0, 8)) {
      const sum = (Number(digit) + product) % 10 || 10
      product = (2 * sum) % 11
    }
    expect((11 - product) % 10).toBe(Number(digits[8]))
    expect(organization(identity)).toMatchObject({ vatID: SITE.vatId })
    for (const messages of [de, en]) {
      expect(JSON.stringify(messages.LegalImprint.sections)).toContain(SITE.vatId)
    }
  })

  it('joins the business across localized pages and its website without inventing search', () => {
    const company = organization(identity)
    const office = localBusiness({ ...identity, address: SITE.address })
    const reviews = realEstateAgent({
      ...identity,
      url: `${SITE.url}/de/bewertungen`,
      description: 'Published customer reviews',
      sameAs: [],
    })
    const site = website(identity)

    expect(office['@id']).toBe(company['@id'])
    expect(reviews['@id']).toBe(company['@id'])
    expect(site.publisher).toEqual({ '@id': company['@id'] })
    expect(reviews.url).toBe(SITE.url)
    expect(office['@type']).toBe('RealEstateAgent')
    expect(site).not.toHaveProperty('potentialAction')
    expect(reviews).not.toHaveProperty('aggregateRating')
    expect(site.inLanguage).toEqual(SITE.locales)
    expect(company.logo).toBe(`${SITE.url}/brand/immonation-logo.svg`)
    for (const entity of [company, office, reviews]) {
      expect(entity.image).toBe(`${SITE.url}/de/opengraph-image`)
    }
    expect(organization({ ...identity, locale: 'en' }).image).toBe(`${SITE.url}/en/opengraph-image`)
    expect(company.sameAs).toContain(SITE.googleMapsUrl)
    expect(office.hasMap).toBe(SITE.googleMapsUrl)
    expect(office.sameAs).toContain(SITE.googleMapsUrl)
    expect(office.email).toBe(SITE.contact.email)
    expect(existsSync(path.join(process.cwd(), 'public/brand/immonation-logo.svg'))).toBe(true)
  })

  it('uses inLanguage only on supported content types, not people, services or businesses', () => {
    const nodes = [
      organization(identity),
      localBusiness({ ...identity, address: SITE.address }),
      service({ ...identity, description: 'Property service' }),
      person({ ...identity, jobTitle: 'Advisor', description: 'Advisor profile' }),
    ]
    for (const node of nodes) expect(node).not.toHaveProperty('inLanguage')
  })

  it('represents every published editorial byline as an organization and resolves its actual cover', async () => {
    const posts = await listAllPosts()
    expect(posts.length).toBeGreaterThan(0)
    for (const post of posts) {
      const data = article({
        locale: post.locale,
        url: `${SITE.url}/${post.locale}/blog/${post.slug}`,
        title: post.title,
        description: post.description,
        datePublished: post.date,
        image: post.cover,
        ...getPostAuthor(post),
      })
      expect(data.author).toMatchObject({
        '@type': 'Organization',
        name: post.author,
        url: new URL(SITE.url).href,
      })
      expect(data.datePublished).toBe(post.date)
      expect(data.dateModified).toBeUndefined()
      if (post.cover) {
        expect(data.image).toBe(new URL(post.cover, SITE.url).href)
        expect(existsSync(path.join(process.cwd(), 'public', post.cover))).toBe(true)
      } else {
        expect(data.image).toBeUndefined()
      }
    }
  })

  it('does not invent profile URLs for people or turn the fallback company into a person', () => {
    expect(getPostAuthor({ author: 'Jane Example' })).toEqual({
      authorName: 'Jane Example',
      authorType: 'Person',
      authorUrl: undefined,
    })
    expect(
      getPostAuthor({ author: 'External editorial', authorType: 'Organization' }).authorType,
    ).toBe('Organization')
    const data = article({
      locale: 'en',
      url: `${SITE.url}/en/blog/example`,
      title: 'Example',
      description: 'Example',
      datePublished: '2026-01-01',
    })
    expect(data.author).toMatchObject({ '@type': 'Organization', name: SITE.legalName })
    expect(data.image).toBeUndefined()
  })

  it('serializes hostile content without creating another script element', () => {
    const payload = { name: '</script><script>alert(1)</script>' }
    const element = JsonLd({ data: payload })
    const serialized = element.props.dangerouslySetInnerHTML.__html as string
    expect(serialized).not.toContain('<')
    expect(JSON.parse(serialized)).toEqual(payload)
  })
})
