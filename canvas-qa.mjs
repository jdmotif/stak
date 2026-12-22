import { chromium } from '@playwright/test'
import assert from 'node:assert/strict'
import { unzipSync, strFromU8 } from 'fflate'
import { readFileSync, mkdtempSync, writeFileSync, mkdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
const browser = await chromium.launch({ channel: process.env.BROWSER || 'msedge' })
const p = await browser.newPage({ viewport: { width: 1500, height: 940 }, acceptDownloads: true })
const errors = []
p.on('pageerror', (err) => {
  errors.push(err.message)
  console.error(err.message)
})
p.on('console', (m) => {
  if (m.type() === 'error') console.error(m.text())
})
p.setDefaultTimeout(4500)
const act = (s) =>
  p
    .locator('[data-act="' + s + '"]')
    .first()
    .click()
const field = (s) => p.locator('#inspector [data-field="' + s + '"]').last()
const frame = p.frameLocator('#frame')
const block = frame.locator('[data-node]')
const open = async (title) => {
  const s = p
    .locator('#inspector summary')
    .filter({ hasText: new RegExp('^' + title + '$') })
    .first()
  if (!(await s.evaluate((x) => x.parentElement.open))) await s.click()
}
try {
  await p.goto('http://127.0.0.1:3111/canvas.html')
  await frame.locator('h1').waitFor()
  await p.screenshot({ path: 'data/canvas.png' })
  await act('Projects')
  await act('New')
  await p.locator('[data-act="add:Section"]').dragTo(frame.locator('.blank'))
  await block.first().waitFor()
  await act('add:Container')
  await act('add:Heading')
  await frame.locator('h2').dblclick()
  await p.keyboard.type('Test Studio')
  await p.locator('#crumb').click()
  assert.equal(await frame.locator('h2').textContent(), 'Test Studio')
  await act('add:Button')
  assert.equal(await frame.locator('section > div > [role=link]').count(), 1)
  await act('Up')
  assert.equal(await frame.locator('section > div > [role=link]:first-child').count(), 1)
  await act('Undo')
  await act('Redo')
  await p.keyboard.press('Control+a')
  await p.keyboard.press('Control+g')
  assert.equal(await frame.locator('section > div > div > [role=link]').count(), 1)
  await p.keyboard.press('Control+Shift+g')
  await act('tab:Layers')
  await p.locator('[data-act^="select:"]').filter({ hasText: 'Heading' }).click()
  await act('width:768')
  await open('Typography')
  await field('style:font-size').fill('42px')
  await act('width:390')
  await field('style:font-size').fill('29px')
  assert.equal(await frame.locator('h2').evaluate((x) => getComputedStyle(x).fontSize), '29px')
  await act('width:768')
  assert.equal(await frame.locator('h2').evaluate((x) => getComputedStyle(x).fontSize), '42px')
  await act('width:1280')
  await act('Save')
  await p.waitForSelector('#status:text-is("Saved locally")')
  await p.reload()
  await frame.locator('h2').waitFor()
  assert.equal(await frame.locator('h2').textContent(), 'Test Studio')
  console.log('Editing, grouping, responsive overrides and persistence passed')
  await frame.locator('h2').click()
  await act('tab:Elements')
  await act('add:Image')
  await p.setInputFiles('#upload', 'dist/0.webp')
  await frame.locator('img').waitFor()
  await act('Component')
  await p.locator('[data-act^="instance:"]').first().click()
  assert.equal(await frame.locator('img').count(), 2)
  await act('Source')
  await field('props:alt').fill('Angel artwork')
  await act('Commit')
  assert.equal(await frame.locator('img[alt="Angel artwork"]').count(), 2)
  await act('Detach')
  await act('tab:Media')
  await p.locator('[data-act^="asset:"]').first().click()
  await act('Save')
  console.log('Asset upload, reuse and component insertion passed')
  await frame.locator('h2').click()
  await open('Typography')
  await act('Fonts')
  await act('font:inter')
  await p.locator('#modal').waitFor({ state: 'hidden' })
  await open('Interactions')
  await field('props:motion').selectOption('Slide up')
  await field('props:duration').last().fill('3500')
  await act('Play')
  assert(await frame.locator('h2').evaluate((x) => x.getAnimations().length > 0))
  await act('tab:Timeline')
  await act('RunAll')
  await act('tab:Pages')
  p.once('dialog', (d) => d.accept('about'))
  await act('NewPage')
  await act('tab:Elements')
  await act('add:Heading')
  await field('props:text').fill('About us')
  await act('tab:Pages')
  await p.locator('[data-act^="page:"]').first().click()
  await frame.locator('[role=link]').first().click()
  await field('props:href').selectOption('about.html')
  await act('tab:Settings')
  await p.locator('[data-field="settings:base"]').fill('https://studio.example')
  await act('Preview')
  await frame.locator('h2').waitFor()
  assert.equal(await frame.locator('[data-node]').count(), 0)
  await p.locator('#frame').focus()
  await p.keyboard.press('Tab')
  await p.keyboard.press('Enter')
  await frame.getByText('About us').waitFor()
  await act('Preview')
  await frame.locator('[data-node]').first().waitFor()
  await act('tab:Pages')
  await p.locator('[data-act^="page:"]').first().click()
  const dir = mkdtempSync('data/site-')
  async function download(ext) {
    await act('Export')
    const event = p.waitForEvent('download')
    await act('Download:' + ext)
    const d = await event,
      path = dir + '/download-' + d.suggestedFilename()
    await d.saveAs(path)
    return path
  }
  const single = await download('html'),
    zip = await download('zip'),
    json = await download('json')
  const files = unzipSync(readFileSync(zip))
  assert(
    files['index.html'] &&
      files['index.css'] &&
      files['site.js'] &&
      files['about.html'] &&
      files['sitemap.xml'],
  )
  assert.match(strFromU8(files['sitemap.xml']), /studio\.example\/about.html/)
  mkdirSync(dir + '/assets')
  for (const [path, bytes] of Object.entries(files)) {
    assert(/^[a-z0-9./-]+$/.test(path) && !path.includes('..'))
    writeFileSync(dir + '/' + path, bytes)
  }
  const standalone = dir + '/standalone.html'
  writeFileSync(standalone, readFileSync(single))
  const viewer = await browser.newPage()
  viewer.setDefaultTimeout(4500)
  viewer.on('pageerror', (err) => {
    errors.push(err.message)
    console.error(err.message)
  })
  await viewer.context().setOffline(true)
  for (const file of [standalone, dir + '/index.html']) {
    await viewer.goto(pathToFileURL(file).href)
    await viewer.locator('h2').waitFor()
    assert.equal(await viewer.locator('h2').innerText(), 'Test Studio')
    assert(await viewer.locator('h2').evaluate((el) => el.getAnimations().length > 0))
    await viewer
      .locator('img')
      .first()
      .evaluate((x) => x.decode())
    await viewer.setViewportSize({ width: 390, height: 810 })
    assert.equal(await viewer.locator('h2').evaluate((x) => getComputedStyle(x).fontSize), '29px')
    await viewer.locator('a').first().click()
    await viewer.getByText('About us').waitFor()
  }
  await act('Projects')
  await act('New')
  await p.setInputFiles('#import', json)
  await frame.locator('h2').waitFor()
  assert.equal(await frame.locator('img').count(), 2)
  console.log('Animation, pages, preview, offline HTML and ZIP, JSON round-trip passed')

  await act('tab:Elements')
  await act('add:Lottie')
  const animation = {
    v: '5.7.4',
    fr: 24,
    ip: 0,
    op: 48,
    w: 200,
    h: 200,
    layers: [
      {
        ty: 1,
        ind: 1,
        sw: 80,
        sh: 80,
        sc: '#ff4400',
        ks: {
          o: { k: 100 },
          r: { k: 0 },
          p: { k: [100, 100, 0] },
          a: { k: [40, 40, 0] },
          s: { k: [100, 100, 100] },
        },
        ip: 0,
        op: 48,
        st: 0,
        sr: 1,
      },
    ],
  }
  await p.setInputFiles('#lottie', {
    name: 'shape.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(animation)),
  })
  await frame.getByText('▷ Play in preview').waitFor()
  await act('Preview')
  await frame.locator('canvas').waitFor()
  await act('Preview')
  await frame.locator('[data-node]').first().waitFor()
  await act('tab:Elements')
  await act('add:Rich text')
  await act('Rich')
  await p.locator('#rich').fill('Printed in color')
  await act('SaveRich')
  await frame.getByText('Printed in color').waitFor()
  await act('Projects')
  await act('Snapshot')
  await act('Delete')
  await act('Projects')
  await act('Restore')
  await act('snap:0')
  await frame.getByText('Printed in color').waitFor()
  await p.setViewportSize({ width: 390, height: 815 })
  await act('Left')
  await p.waitForTimeout(100)
  assert(await p.evaluate(() => document.documentElement.scrollWidth === innerWidth))
  console.log('Shape animation and narrow workspace passed')
  await p.setViewportSize({ width: 1440, height: 940 })
  const stress = JSON.parse(readFileSync(json, 'utf8'))
  const sample = stress.project.pages[1].blocks[0]
  stress.project.pages[0].blocks = Array.from({ length: 300 }, (_, i) => ({
    ...structuredClone(sample),
    id: 'x' + (i + 1).toString(16).padStart(16, '0'),
  }))
  stress.project.pages[0].blocks[0].kind = 'HTML'
  stress.project.pages[0].blocks[0].props.text =
    '<strong>Allowed text</strong><script>window.bad=true</script>'
  stress.project.pages[0].blocks[1].props.text = 'Layer two'
  const start = Date.now()
  await p.setInputFiles('#import', {
    name: 'stress.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(stress)),
  })
  await frame.getByText('Allowed text').waitFor()
  assert.equal(await block.count(), 300)
  assert.equal(await frame.locator('script').count(), 0)
  await act('tab:Layers')
  await p.locator('[data-act^="select:"]').nth(1).click()
  await field('props:text').fill('Edited in a large page')
  await frame.getByText('Edited in a large page').waitFor()
  console.log('300-layer import, sanitization and edit passed in', Date.now() - start, 'ms')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
