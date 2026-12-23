import { vector } from './motion'
import DOMPurify from 'dompurify'
import { type Block, type Project, type Values, type Page, groups, texts, esc as e } from './model'
import { cache } from './store'
export const url = (s = '') =>
  /^(https?:\/\/|mailto:|tel:|#|\/(?!\/)|[a-z0-9-]+\.html(?:#|$))/i.test(s) ? s : '#'
export const safe = (s: string) => !/[{};<>\\@]|url\s*\(|image-set|\/\*|expression\s*\(/i.test(s)
export const cssBase = `*{box-sizing:border-box;min-width:0}body,h1,h2,h3,h4,h5,h6,p,blockquote,figure,ul{margin:0}body{font:18px/1.45 var(--body),Arial,sans-serif;color:var(--ink);background:var(--paper);overflow-wrap:anywhere}a{color:inherit}img,video,svg{max-width:100%;display:block}button,input,textarea{font:inherit;padding:.65em;border:1px solid;border-radius:var(--radius)}button,summary{cursor:pointer}form{display:grid;gap:12px}a:focus-visible,button:focus-visible{outline:3px solid #3587ff;outline-offset:3px}.item{position:relative}.item:empty:not(img):not(video){min-height:1px}.media{display:grid;place-items:center;background:#8882;min-height:100px}.media svg{width:50px}.reel{display:flex;overflow:auto;scroll-snap-type:x mandatory;gap:12px}.reel figure{flex:0 0 75%;scroll-snap-align:start}.reel img,.tiles img,.masonry img{width:100%;height:auto}.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr));gap:14px}.masonry{columns:240px;column-gap:12px}.masonry figure{break-inside:avoid;margin-bottom:12px}.compare{position:relative}.compare img{width:100%;height:100%;object-fit:cover}.compare img+img{position:absolute;inset:0;clip-path:inset(0 50% 0 0)}.compare input{position:absolute;bottom:5%;left:5%;width:90%}.marquee{overflow:hidden}.marquee span{display:inline-block;white-space:nowrap;animation:travel 16s linear infinite}@keyframes travel{to{transform:translateX(-50%)}}.movie{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-1}td,th{padding:.5em;border:1px solid}table{border-collapse:collapse}.filters{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}.filters button[aria-pressed=true]{background:var(--ink);color:var(--paper)}[hidden]{display:none!important}@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important;scroll-behavior:auto!important}}`
export function render(p: Project, page: Page, edit = false, files = cache) {
  const media = (id: string) => files.get(id) || ''
  const css = [
    cssBase,
    ':root{' +
      Object.entries(p.tokens)
        .filter(([k, v]) => /^[a-z]+$/.test(k) && safe(v))
        .map(([k, v]) => '--' + k + ':' + v)
        .join(';') +
      '}',
  ]
  for (const a of p.assets)
    if (a.mime.startsWith('font/') && media(a.id))
      css.push(
        `@font-face{font-family:${a.id};src:url("${media(a.id)}");font-display:swap;${a.license && a.license !== 'Anton' ? 'font-weight:100 900;' : ''}}`,
      )
  const decl = (s: Values) =>
    Object.entries(s)
      .map(([k, v]) => {
        if (!v) return ''
        if (k === 'photo' && media(v)) return 'background-image:url("' + media(v) + '")'
        if (k === 'src' && media(v)) return 'content:url("' + media(v) + '")'
        return /^[a-z-]+$/.test(k) && safe(v) && CSS.supports(k, v) ? k + ':' + v : ''
      })
      .filter(Boolean)
      .join(';')
  if (!edit && p.settings.transition === 'Fade')
    css.push(
      '@media(prefers-reduced-motion:no-preference){main{animation:appear .38s ease-out}@keyframes appear{from{opacity:0}}}',
    )
  function node(n: Block, prefix = '', depth = 0): string {
    if (depth > 32 || !/^x[a-f0-9]+$/.test(n.id) || (n.hidden && !edit)) return ''
    const master = p.components.find((c) => c.id === n.master)
    const id = prefix + n.id,
      k = n.kind,
      a = { ...master?.props, ...n.props },
      style = { ...master?.style, ...n.style }
    let tag = 'div',
      attrs = '',
      inner = e(a.text).replaceAll('\n', '<br>'),
      extra = ''
    const cls = '.b' + id
    css.push(cls + '{' + decl(style) + '}')
    for (const bp of [...p.breaks].sort((a, b) => b - a)) {
      const r = { ...master?.rules[bp], ...n.rules[bp] }
      if (Object.keys(r).length) css.push(`@media(max-width:${Number(bp)}px){${cls}{${decl(r)}}}`)
    }
    if (a.hover || a.hoverTransform || a.hoverColor)
      css.push(
        cls +
          ':hover{' +
          decl({ color: a.hoverColor, background: a.hover, transform: a.hoverTransform }) +
          '}',
      )
    if (a.overlay && /^#[a-f0-9]{6}$/i.test(a.overlay))
      css.push(
        cls +
          '{isolation:isolate}' +
          cls +
          '::before{content:"";position:absolute;inset:0;pointer-events:none;z-index:-1;background:' +
          a.overlay +
          ';opacity:' +
          Number(a.opacity || 0) / 100 +
          '}',
      )
    if (n.hidden) css.push(cls + '{opacity:.22!important}')
    if (!edit && a.click) attrs += ' tabindex="0" role="button"'
    if (a.anchor) attrs += ' id="' + e(a.anchor) + '"'
    if (!edit && a.motion) attrs += ' data-fx="' + e(JSON.stringify(a)) + '"'
    if (!edit && a.click) attrs += ' data-toggle="' + e(a.click) + '"'
    if (edit && !prefix) attrs += ' data-node="' + id + '" draggable="' + !n.locked + '"'
    if (edit && texts.includes(k) && !prefix && !n.locked) attrs += ' data-text="true"'
    const src = media(a.src)
    const img = (key: string, alt?: string) =>
      media(key)
        ? `<img src="${e(media(key))}" alt="${e(alt ?? p.assets.find((x) => x.id === key)?.alt)}" loading="${edit || a.loading === 'eager' ? 'eager' : 'lazy'}">`
        : ''
    if (groups.includes(k)) {
      if (edit && !(master || n).children.length) attrs += ' data-empty="true"'
      tag =
        (
          {
            Section: 'section',
            Hero: 'section',
            Navigation: 'nav',
            Footer: 'footer',
            Card: 'article',
          } as Values
        )[k] || 'div'
      inner = (master || n).children.map((c) => node(c, master || prefix ? id : '', depth + 1)).join('')
      if (k === 'Video background' && src) {
        css.push(cls + '{isolation:isolate}')
        inner = `<video class="movie" autoplay muted loop playsinline src="${e(src)}"></video>` + inner
      }
    } else if (k === 'Heading') tag = /^h[1-6]$/.test(a.tag) ? a.tag : 'h2'
    else if (k === 'Paragraph') tag = 'p'
    else if (k === 'Quote') tag = 'blockquote'
    else if (k === 'Button' || k === 'Link') {
      tag = 'a'
      attrs += edit ? ' role="link"' : ' href="' + e(url(a.href)) + '"'
    } else if (k === 'List') {
      tag = 'ul'
      inner = a.text
        .split('\n')
        .map((l) => '<li>' + e(l) + '</li>')
        .join('')
    } else if (k === 'Table') {
      tag = 'table'
      inner = a.text
        .split('\n')
        .map(
          (l, i) =>
            '<tr>' +
            l
              .split('|')
              .map((v) => (i ? '<td>' + e(v) + '</td>' : '<th>' + e(v) + '</th>'))
              .join('') +
            '</tr>',
        )
        .join('')
    } else if (k === 'FAQ') {
      tag = 'details'
      inner = '<summary>' + inner + '</summary><p>' + e(a.answer) + '</p>'
    } else if (['Rich text', 'HTML', 'SVG'].includes(k)) {
      inner = DOMPurify.sanitize(a.text, {
        ALLOWED_TAGS: [
          'b',
          'i',
          'p',
          'div',
          'strong',
          'u',
          'em',
          'span',
          'a',
          'br',
          'ul',
          'li',
          'ol',
          'mark',
          'blockquote',
          'svg',
          'path',
          'circle',
          'rect',
          'g',
          'polygon',
          'line',
        ],
        ALLOWED_ATTR: [
          'href',
          'viewBox',
          'width',
          'height',
          'fill',
          'stroke',
          'stroke-width',
          'd',
          'points',
          'x',
          'y',
          'cx',
          'cy',
          'r',
          'x1',
          'y1',
          'x2',
          'y2',
          'transform',
        ],
        ALLOW_DATA_ATTR: false,
        ALLOWED_URI_REGEXP: /^(https?:|mailto:|#)/i,
      })
    } else if (['Image', 'Masked image', 'Reveal', 'Video'].includes(k)) {
      if (src) {
        if (k !== 'Video')
          return `<img class="item b${id}"${attrs} src="${e(src)}" alt="${e(a.alt ?? p.assets.find((x) => x.id === a.src)?.alt)}" loading="${edit || a.loading === 'eager' ? 'eager' : 'lazy'}">`
        tag = 'video'
        attrs += ' controls playsinline src="' + e(src) + '"'
        inner = ''
      } else {
        extra = 'media'
        inner = edit ? '<span>＋ Choose ' + k.toLowerCase() + '</span>' : ''
      }
    } else if (k === 'Marquee') {
      extra = 'marquee'
      inner = '<span>' + (inner + ' &nbsp; ').repeat(12) + '</span>'
    } else if (k === 'Text path')
      inner = `<svg viewBox="0 0 800 240"><path id="curve${id}" fill="none" d="M0 180Q400 ${Number(a.bend || -100)} 800 180"/><text fill="currentColor"><textPath href="#curve${id}">${inner}</textPath></text></svg>`
    else if (k === 'Lottie') {
      if (a.animation) attrs += ' data-vector="' + e(vector(a.animation)) + '"'
      inner = edit ? '<span>▷ ' + (a.animation ? 'Play in preview' : 'Load Lottie JSON') + '</span>' : ''
    } else if (k === 'Countdown') {
      tag = 'time'
      attrs += ' datetime="' + e(a.date) + '"'
      inner = e(a.date)
    } else if (k === 'Contact' || k === 'Newsletter') {
      tag = 'form'
      attrs += ' method="post"' + (/^https:\/\//.test(a.endpoint) ? ' action="' + e(a.endpoint) + '"' : '')
      inner = `<label>Email <input type="email" name="email" required></label>${k === 'Contact' ? '<label>Message <textarea name="message" required></textarea></label>' : ''}<button ${/^https:\/\//.test(a.endpoint) ? '' : 'disabled'}>${inner}</button>`
    } else if (a.items !== undefined) {
      const ids = a.items.split(',').filter(Boolean),
        categories = a.categories?.split(',') || []
      const figures = ids
        .map((key, i) => `<figure data-category="${e(categories[i])}">${img(key)}</figure>`)
        .join('')
      if (k === 'Comparison') {
        extra = 'compare'
        inner =
          ids
            .slice(0, 2)
            .map((key) => img(key))
            .join('') + '<input type="range" aria-label="Image comparison">'
      } else
        inner =
          (k === 'Portfolio'
            ? '<div class="filters">' +
              ['All', ...new Set(categories.filter(Boolean))]
                .map((x) => '<button>' + e(x) + '</button>')
                .join('') +
              '</div>'
            : '') +
          '<div class="' +
          (k === 'Masonry' ? 'masonry' : ['Horizontal', 'Carousel'].includes(k) ? 'reel' : 'tiles') +
          '">' +
          figures +
          '</div>' +
          (k === 'Carousel'
            ? '<button data-dir="-1" aria-label="Previous">←</button><button data-dir="1" aria-label="Next">→</button>'
            : '')
      if (!ids.length && edit) inner = 'Choose images in Content'
    }
    return `<${tag} class="item b${id} ${extra}"${attrs}>${inner}</${tag}>`
  }
  const body = page.blocks.map((n) => node(n)).join('')
  return { body, css: css.join('\n') }
}
