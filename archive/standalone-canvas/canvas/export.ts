import { licensing, playerJS, vector } from './motion'
import { zipSync, strToU8, type Zippable } from 'fflate'
import { type Project, type Page, type Block, type Values, esc as e, uid, flat, library } from './model'
import { cache } from './store'
import { render } from './render'
import { ingest } from './assets'
import { js } from './runtime'
const base = (p: Project) =>
  /^https?:\/\/[^\s<>"]+$/i.test(p.settings.base) ? p.settings.base.replace(/\/$/, '') : ''
const canonical = (p: Project, page: Page) =>
  base(p) ? base(p) + '/' + (page.slug === 'index' ? '' : page.slug + '.html') : ''
function metadata(p: Project, page: Page) {
  const title = page.title + ' — ' + p.name,
    link = canonical(p, page)
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    description: page.description,
    url: link || undefined,
    isPartOf: { '@type': 'WebSite', name: p.name, url: base(p) || undefined },
  }
  return `<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(title)}</title><meta name="description" content="${e(page.description)}"><meta property="og:type" content="website"><meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(page.description)}"><meta name="twitter:card" content="summary_large_image">${link ? '<link rel="canonical" href="' + e(link) + '"><meta property="og:url" content="' + e(link) + '">' : ''}${page.image ? '<meta property="og:image" content="' + e(page.image) + '">' : ''}<script type="application/ld+json">${JSON.stringify(ld).replaceAll('<', '\\u003c')}</script>`
}
const shell = (p: Project, pg: Page, styles: string, body: string, script: string) =>
  `<!doctype html><html lang="${e(p.settings.language || 'en')}"><head>${metadata(p, pg)}${styles}</head><body><main>${body}</main>${script}</body></html>`
function router() {
  const page = location.hash.match(/^#page=([a-z0-9-]+)$/)?.[1]
  if (page) {
    const template = document.getElementById('page-' + page) as HTMLTemplateElement
    if (template) {
      document.querySelector('main')!.replaceChildren(template.content.cloneNode(true))
      document.getElementById('page-css')!.textContent = template.dataset.css!
      document.title = template.dataset.title!
    }
  }
  window.addEventListener('hashchange', () => {
    if (location.hash.startsWith('#page=') || (page && !location.hash)) location.reload()
  })
}
export function html(p: Project, pg: Page, preview = false) {
  const r = render(p, pg),
    rewrite = (s: string) => s.replace(/href="([a-z0-9-]+)\.html"/g, 'href="#page=$1"')
  let extra = ''
  if (!preview)
    for (const other of p.pages) {
      const value = other === pg ? r : render(p, other)
      extra += `<template id="page-${e(other.slug)}" data-title="${e(other.title)}" data-css="${e(value.css)}">${rewrite(value.body)}</template>`
    }
  const route = preview
    ? `document.addEventListener('click',ev=>{const a=ev.target.closest('a');if(!a)return;const href=a.getAttribute('href');if(href.startsWith('#')){ev.preventDefault();document.getElementById(href.slice(1))?.scrollIntoView();return}if(href.endsWith('.html')){ev.preventDefault();parent.postMessage({stakPage:href.slice(0,-5)},'*')}});document.addEventListener('submit',e=>e.preventDefault());`
    : '(' + router.toString() + ')();'
  return shell(
    p,
    pg,
    '<style id="page-css">' + r.css + '</style>',
    preview ? r.body : rewrite(r.body),
    extra +
      '<template id="font-licenses">' +
      e(licensing(p)) +
      '</template><script>' +
      route +
      js +
      playerJS(p) +
      '</script>',
  )
}
function bytes(uri: string) {
  const raw = atob(uri.slice(uri.indexOf(',') + 1))
  const data = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i++) data[i] = raw.charCodeAt(i)
  return data
}
export function verify(p: Project) {
  if (!p.pages.some((x) => x.slug === 'index')) throw Error('Use index for the homepage slug.')
  if (new Set(p.pages.map((x) => x.slug)).size !== p.pages.length)
    throw Error('Each page needs a unique slug.')
  for (const a of p.assets) if (!cache.has(a.id)) throw Error('Missing media: ' + a.name)
}
export async function archive(p: Project) {
  verify(p)
  const used = JSON.stringify([p.pages, p.components, p.tokens])
  p = { ...p, assets: p.assets.filter((a) => used.includes(a.id)) }
  const files: Zippable = {},
    paths = new Map<string, string>()
  files['site.js'] = strToU8(js + playerJS(p))
  for (const a of p.assets) {
    const ext = a.mime.split('/')[1].split('+')[0],
      name = 'assets/' + a.id + '.' + ext
    paths.set(a.id, name)
    files[name] = [bytes(cache.get(a.id)!), { level: 0 }]
  }
  if (licensing(p)) files['assets/font-licenses.txt'] = strToU8(licensing(p))
  for (const pg of p.pages) {
    const r = render(p, pg, false, paths)
    files[pg.slug + '.html'] = strToU8(
      shell(
        p,
        pg,
        '<link rel="stylesheet" href="' + pg.slug + '.css">',
        r.body,
        '<script src="site.js"></script>',
      ),
    )
    files[pg.slug + '.css'] = strToU8(r.css)
  }
  const origin = base(p)
  files['robots.txt'] = strToU8(
    (p.settings.robots || 'User-agent: *\nAllow: /') +
      (origin ? '\nSitemap: ' + origin + '/sitemap.xml' : ''),
  )
  if (origin)
    files['sitemap.xml'] = strToU8(
      '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
        p.pages.map((pg) => '<url><loc>' + e(canonical(p, pg)) + '</loc></url>').join('') +
        '</urlset>',
    )
  return new Blob([new Uint8Array(zipSync(files))], { type: 'application/zip' })
}
export function json(p: Project) {
  return JSON.stringify({
    project: p,
    media: Object.fromEntries(p.assets.map((a) => [a.id, cache.get(a.id)])),
  })
}
export async function readProject(file: File): Promise<Project> {
  if (file.size > 250e6) throw Error('Project exceeds the 250 MB import limit.')
  const { project: p, media } = JSON.parse(await file.text()) as { project: Project; media: Values }
  const valid = (yes: unknown) => {
    if (!yes) throw Error('Invalid project file or unsupported version.')
  }
  const strings = (o: Values) =>
    valid(
      o &&
        typeof o === 'object' &&
        !Array.isArray(o) &&
        Object.entries(o).every(
          ([k, v]) =>
            /^[a-zA-Z0-9-]+$/.test(k) && !['constructor', 'prototype'].includes(k) && typeof v === 'string',
        ),
    )
  const id = (x: string) => valid(typeof x === 'string' && /^x[a-f0-9]{16,24}$/.test(x))
  valid(
    p.version === 1 &&
      typeof p.name === 'string' &&
      Array.isArray(p.pages) &&
      p.pages.length &&
      Array.isArray(p.components) &&
      Array.isArray(p.assets),
  )
  valid(Array.isArray(p.breaks) && p.breaks.every((w) => Number.isInteger(w) && w >= 240 && w <= 3840))
  strings(p.settings)
  strings(p.tokens)
  const kinds = Object.values(library).flat()
  const seen = new Set<string>()
  function check(n: Block, depth = 0) {
    valid(depth < 32 && kinds.includes(n.kind) && typeof n.name === 'string' && Array.isArray(n.children))
    if (n.source) id(n.source)
    id(n.id)
    valid(!seen.has(n.id))
    seen.add(n.id)
    if (n.master) {
      id(n.master)
      valid(p.components.some((x) => x.id === n.master))
    }
    strings(n.props)
    if (n.kind === 'Lottie' && n.props.animation) vector(n.props.animation)
    strings(n.style)
    for (const [k, v] of Object.entries(n.rules)) {
      valid(/^\d+$/.test(k))
      strings(v)
    }
    n.children.forEach((child) => check(child, depth + 1))
  }
  for (const pg of p.pages) {
    id(pg.id)
    valid(
      [pg.title, pg.description, pg.image, pg.slug].every((v) => typeof v === 'string') &&
        /^[a-z0-9-]+$/.test(pg.slug),
    )
    pg.blocks.forEach((n) => check(n))
  }
  for (const n of p.components) {
    check(n)
    valid(!flat([n]).some((x) => x.master))
  }
  for (const a of p.assets) {
    id(a.id)
    valid([a.alt, a.name, a.folder].every((x) => typeof x === 'string'))
    const raw = media[a.id]
    valid(/^data:(image|font|video)\/[a-z0-9+.-]+;base64,/.test(raw))
    const f = await ingest(
      new File([new Uint8Array(bytes(raw))], a.mime === 'image/svg+xml' ? 'upload.svg' : a.name),
    )
    valid(f.id === a.id && f.mime === a.mime)
  }
  p.id = uid()
  return p
}
