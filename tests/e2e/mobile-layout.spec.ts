import { expect, test, type Page, type TestInfo } from '@playwright/test'
import { STATIC_ROUTES } from '@/lib/routing/route-catalog'
import { localizePath } from '@/lib/seo/routes'

/**
 * Layout guard for the mobile shell (below lg: header menu button, corner dock) and the desktop layout (lg and up).
 * Collects every violation per page and fails once with a readable summary.
 * Run against the already running dev server: E2E_EXTERNAL_SERVER=1 playwright test ...
 */

type Violation = { check: string; detail: string }

type Rect = { x: number; y: number; width: number; height: number }

type TargetInfo = { label: string; tag: string; rect: Rect }

type PageSnapshot = {
  status: number
  overflow: { scrollWidth: number; innerWidth: number }
  targets: TargetInfo[]
  bar: { exists: boolean; visible: boolean; rect: Rect | null }
  lastElement: { label: string; rect: Rect } | null
}

const TOUCH_MIN = 44
const TOUCH_UNDERSIZED_MIN = 24

const routes = [
  // Reserved routes can be absent, such as the SEO overview and the production mail preview.
  ...STATIC_ROUTES.filter((route) => route.status !== 'reserved').map((route) => {
    const path = localizePath(route.internal, 'de')
    return { id: route.id, url: path === '/' ? '/de' : `/de${path}` }
  }),
  // One job ad stands in for the dynamic job pages (application form below the ad).
  { id: 'career-job', url: '/de/karriere/vertriebsassistenz-zirndorf' },
]

async function snapshotPage(page: Page): Promise<PageSnapshot> {
  return page
    .evaluate(
      ({ touchSelector }) => {
        const isVisible = (el: Element) => {
          const element = el as HTMLElement
          const style = getComputedStyle(element)
          if (style.display === 'none' || style.visibility === 'hidden') return false
          const rect = element.getBoundingClientRect()
          return rect.width > 0 && rect.height > 0
        }
        const toRect = (r: DOMRect) => ({ x: r.x, y: r.y, width: r.width, height: r.height })
        const labelOf = (el: Element) =>
          (el.getAttribute('aria-label') || el.textContent || el.tagName)
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, 60)

        // WCAG 2.5.8 exception: a link inside a sentence / text block is exempt.
        const isInlineLink = (el: Element) => {
          if (el.tagName !== 'A' || getComputedStyle(el).display !== 'inline') return false
          const parent = el.parentElement
          if (
            !parent ||
            !/^(P|LI|SPAN|DD|CITE|LABEL|EM|STRONG|SMALL|FIGCAPTION)$/.test(parent.tagName)
          )
            return false
          return Array.from(parent.childNodes).some(
            (node) =>
              node.nodeType === Node.TEXT_NODE && (node.textContent ?? '').trim().length > 0,
          )
        }
        // Checkbox/radio: the associated label is the real hit area.
        const labelFor = (el: Element) => {
          const input = el as HTMLInputElement
          if (el.tagName !== 'INPUT' || !['checkbox', 'radio'].includes(input.type)) return null
          const label =
            input.closest('label') ??
            (input.id ? document.querySelector(`label[for="${CSS.escape(input.id)}"]`) : null)
          return label && isVisible(label) ? label : null
        }
        // Absolutely positioned ::before/::after can enlarge the hit box (e.g. 44px dots).
        const effectiveRect = (el: Element) => {
          const base = el.getBoundingClientRect()
          let width = base.width
          let height = base.height
          for (const pseudo of ['::before', '::after']) {
            const style = getComputedStyle(el, pseudo)
            if (style.content === 'none' || style.position !== 'absolute') continue
            const w = Number.parseFloat(style.width)
            const h = Number.parseFloat(style.height)
            if (Number.isFinite(w)) width = Math.max(width, w)
            if (Number.isFinite(h)) height = Math.max(height, h)
          }
          return {
            x: base.x - (width - base.width) / 2,
            y: base.y - (height - base.height) / 2,
            width,
            height,
          }
        }

        const targets = Array.from(document.querySelectorAll(touchSelector))
          .filter(
            (el) =>
              isVisible(el) && !el.closest('[inert],[aria-hidden="true"]') && !isInlineLink(el),
          )
          .map((el) => {
            const label = labelFor(el)
            return {
              label: labelOf(el),
              tag: el.tagName.toLowerCase(),
              rect: label ? toRect(label.getBoundingClientRect()) : effectiveRect(el),
            }
          })

        const bar = document.querySelector('[data-mobile-menu-trigger]')
        const barVisible = bar ? isVisible(bar) : false

        // Last visible leaf-ish element inside <main> or <footer>, skipping the bar itself.
        const scope = Array.from(document.querySelectorAll('main, footer'))
        const candidates = (scope.length ? scope : [document.body])
          .flatMap((root) => Array.from(root.querySelectorAll('*')))
          .filter((el) => !el.closest('[data-mobile-menu-trigger]') && isVisible(el))
        const last = candidates.at(-1) ?? null

        return {
          overflow: {
            scrollWidth: document.scrollingElement?.scrollWidth ?? 0,
            innerWidth: window.innerWidth,
          },
          targets,
          bar: {
            exists: Boolean(bar),
            visible: barVisible,
            rect: bar && barVisible ? toRect(bar.getBoundingClientRect()) : null,
          },
          lastElementRaw: last
            ? { label: labelOf(last), rect: toRect(last.getBoundingClientRect()) }
            : null,
        }
      },
      {
        touchSelector: 'a[href], button, input, select, textarea, [role="button"]',
      },
    )
    .then(async (raw) => {
      // Scroll to the bottom, then re-measure the last element against the fixed bar.
      await page.evaluate(() =>
        window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }),
      )
      const after = await page.evaluate(() => {
        const bar = document.querySelector('[data-mobile-dock]')
        const barRect = bar ? bar.getBoundingClientRect() : null
        const barVisible =
          barRect !== null &&
          barRect.width > 0 &&
          barRect.height > 0 &&
          getComputedStyle(bar as Element).display !== 'none' &&
          bar?.getAttribute('aria-hidden') !== 'true'
        const scope = Array.from(document.querySelectorAll('main, footer'))
        const candidates = (scope.length ? scope : [document.body])
          .flatMap((root) => Array.from(root.querySelectorAll('*')))
          .filter((el) => {
            if (el.closest('[data-mobile-dock]')) return false
            const r = el.getBoundingClientRect()
            return r.width > 0 && r.height > 0 && getComputedStyle(el).display !== 'none'
          })
        const last = candidates.at(-1) ?? null
        const toRect = (r: DOMRect) => ({ x: r.x, y: r.y, width: r.width, height: r.height })
        return {
          lastRect: last ? toRect(last.getBoundingClientRect()) : null,
          lastLabel: last
            ? (last.textContent || last.tagName).replace(/\s+/g, ' ').trim().slice(0, 60)
            : null,
          barRect: barVisible && barRect ? toRect(barRect) : null,
        }
      })
      return {
        status: 0,
        overflow: raw.overflow,
        targets: raw.targets,
        bar: raw.bar,
        lastElement:
          after.lastRect && after.lastLabel !== null
            ? { label: after.lastLabel, rect: after.lastRect, barRect: after.barRect }
            : null,
      } as PageSnapshot & {
        lastElement: { label: string; rect: Rect; barRect?: Rect | null } | null
      }
    })
}

function overlaps(a: Rect, b: Rect) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y
}

function touchViolations(targets: TargetInfo[]): Violation[] {
  const offenders: Violation[] = []
  targets.forEach((target, index) => {
    const { width, height } = target.rect
    if (width >= TOUCH_MIN && height >= TOUCH_MIN) return
    if (width >= TOUCH_UNDERSIZED_MIN && height >= TOUCH_UNDERSIZED_MIN) {
      // WCAG 2.5.8 spacing exception, approximated: a 24px square around the centre must not
      // touch any other target.
      const cx = target.rect.x + width / 2
      const cy = target.rect.y + height / 2
      const probe: Rect = {
        x: cx - TOUCH_UNDERSIZED_MIN / 2,
        y: cy - TOUCH_UNDERSIZED_MIN / 2,
        width: TOUCH_UNDERSIZED_MIN,
        height: TOUCH_UNDERSIZED_MIN,
      }
      const crowded = targets.some(
        (other, otherIndex) => otherIndex !== index && overlaps(probe, other.rect),
      )
      if (!crowded) return
    }
    offenders.push({
      check: `touch-target ${target.tag}`,
      detail: `"${target.label}" ${Math.round(width)}x${Math.round(height)}px`,
    })
  })
  return offenders
}

function collectViolations(
  snapshot: PageSnapshot & {
    lastElement: { label: string; rect: Rect; barRect?: Rect | null } | null
  },
  isMobile: boolean,
  expectBarVisible: boolean,
): Violation[] {
  const violations: Violation[] = []
  const { scrollWidth, innerWidth } = snapshot.overflow
  if (scrollWidth > innerWidth + 1) {
    violations.push({
      check: 'horizontal-overflow',
      detail: `scrollWidth ${scrollWidth} > innerWidth ${innerWidth}`,
    })
  }

  if (isMobile) violations.push(...touchViolations(snapshot.targets))

  if (snapshot.bar.exists !== true) {
    violations.push({ check: 'menu-trigger', detail: 'no [data-mobile-menu-trigger] in DOM' })
  } else if (expectBarVisible && !snapshot.bar.visible) {
    violations.push({ check: 'menu-trigger', detail: 'expected visible on mobile, hidden' })
  } else if (!expectBarVisible && snapshot.bar.visible) {
    violations.push({ check: 'menu-trigger', detail: 'expected hidden on desktop, visible' })
  }

  const last = snapshot.lastElement
  if (expectBarVisible && last && last.barRect && overlaps(last.rect, last.barRect)) {
    violations.push({
      check: 'last-element-covered-by-dock',
      detail: `"${last.label}" overlaps the mobile dock after scrolling to the bottom`,
    })
  }
  return violations
}

function formatViolations(byRoute: Map<string, Violation[]>): string {
  const lines: string[] = []
  for (const [route, violations] of byRoute) {
    for (const violation of violations) {
      lines.push(`${route} | ${violation.check} | ${violation.detail}`)
    }
  }
  return lines.join('\n')
}

for (const route of routes) {
  test(`layout guard ${route.url}`, async ({ page }, testInfo: TestInfo) => {
    const isMobile = testInfo.project.name === 'mobile'
    const violations: Violation[] = []

    const response = await page.goto(route.url, { waitUntil: 'load' })
    const status = response?.status() ?? 0
    if (status >= 400 || status === 0) {
      violations.push({ check: 'http-status', detail: `status ${status}` })
    }

    const snapshot = await snapshotPage(page)
    violations.push(...collectViolations(snapshot, isMobile, isMobile))

    const summary = formatViolations(new Map([[route.url, violations]]))
    expect(summary, `layout violations (${testInfo.project.name})`).toBe('')
  })
}
