import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { chromium } from 'playwright-core'

const output = process.argv[2] || 'screenshots'
await mkdir(output, { recursive: true })
const browser = await chromium.launch({ channel: 'msedge' })
try {
  for (const [name, width, height, still] of [
    ['desktop', 1440, 900, false], ['mobile', 390, 844, false],
    ['reduced', 1280, 800, true],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height }, reducedMotion: still ? 'reduce' : 'no-preference',
      hasTouch: name === 'mobile',
    })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto('http://127.0.0.1:4208/')
    await page.waitForFunction(() => document.querySelector('.loader-shell')?.dataset.phase === 'cloud')
    await page.locator('.loader-interaction').click()
    await page.waitForFunction(() => document.querySelector('.loader-shell')?.dataset.phase === 'landing')
    await page.waitForTimeout(1300)
    await page.getByRole('heading', { name: /AWS Student Builder Group, Vellore Institute/ }).waitFor()
    const orbit = page.locator('.orbital-type')
    const pose = () => orbit.evaluate(node => getComputedStyle(node).transform)
    const initial = await pose()
    await page.waitForTimeout(400)
    assert.equal(initial === await pose(), still)
    assert.equal(await page.locator('.solid-hero canvas').count(), 1)
    const bounds = await page.locator('.orbital-title').boundingBox()
    assert.ok(bounds.x >= -1 && bounds.x + bounds.width <= width + 1)
    await page.screenshot({ path: path.join(output, name + '-orbit.jpg'), quality: 90 })
    await page.locator('.hero-scroll').click()
    await page.waitForFunction(() => !document.querySelector('#events').inert)
    if (!still) {
      await page.locator('.loader-shell').evaluate(node => node.scrollTo({ top: 0, behavior: 'instant' }))
      await page.waitForFunction(() => Number(getComputedStyle(document.querySelector('.hero-title-motion')).opacity) > .98)
    }
    assert.deepEqual(errors, [])
    console.log(name, 'passed')
    await page.close()
  }
} finally {
  await browser.close()
}
