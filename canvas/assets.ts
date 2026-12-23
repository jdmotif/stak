import DOMPurify from 'dompurify'
import { type Asset, type Project, uid, block, type Block } from './model'
import { put, remember } from './store'
const asData = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
export async function ingest(file: File): Promise<Asset> {
  if (!file.size || file.size > 40e6) throw Error('Use files between 1 byte and 40 MB.')
  const head = new Uint8Array(await file.slice(0, 32).arrayBuffer()),
    header = String.fromCharCode(...head)
  let blob: Blob = file
  let mime = header.startsWith('wOF2')
    ? 'font/woff2'
    : header.startsWith('wOFF')
      ? 'font/woff'
      : header.startsWith('GIF8')
        ? 'image/gif'
        : head[0] === 255 && head[1] === 216
          ? 'image/jpeg'
          : header.startsWith('\x89PNG')
            ? 'image/png'
            : header.slice(8, 12) === 'WEBP'
              ? 'image/webp'
              : header.slice(4, 8) === 'ftyp'
                ? /avif|avis/.test(header)
                  ? 'image/avif'
                  : 'video/mp4'
                : header.startsWith('\x1a\x45\xdf\xa3')
                  ? 'video/webm'
                  : ''
  if (!mime && /\.svg$/i.test(file.name)) {
    const clean = DOMPurify.sanitize(await file.text(), {
      USE_PROFILES: { svg: true },
      FORBID_TAGS: ['style', 'script', 'foreignObject', 'image', 'use', 'animate', 'set'],
      FORBID_ATTR: ['style', 'href', 'xlink:href'],
    })
    if (!clean.trim().startsWith('<svg')) throw Error('Invalid SVG')
    mime = 'image/svg+xml'
    blob = new Blob([clean], { type: mime })
  }
  if (!mime) throw Error('Unsupported or invalid media file.')
  if (mime.startsWith('font/')) await new FontFace('StakValidation', await blob.arrayBuffer()).load()
  if (mime.startsWith('image/') && !mime.endsWith('svg+xml')) {
    const bitmap = await createImageBitmap(blob)
    if (bitmap.width * bitmap.height > 50000000) {
      bitmap.close()
      throw Error('Use an image below 50 megapixels.')
    }
    if (!['image/gif', 'image/avif'].includes(mime) && blob.size > 1500000) {
      const factor = Math.min(1, 2800 / Math.max(bitmap.width, bitmap.height))
      const c = document.createElement('canvas')
      c.width = bitmap.width * factor
      c.height = bitmap.height * factor
      c.getContext('2d')!.drawImage(bitmap, 0, 0, c.width, c.height)
      const compressed = await new Promise<Blob | null>((resolve) => c.toBlob(resolve, 'image/webp', 0.9))
      if (compressed && compressed.size < blob.size) {
        blob = compressed
        mime = blob.type
      }
    }
    bitmap.close()
  }
  if (mime.startsWith('video/')) {
    const video = document.createElement('video')
    video.preload = 'metadata'
    const src = URL.createObjectURL(blob)
    try {
      await new Promise<void>((ok, bad) => {
        video.onloadedmetadata = () => ok()
        video.onerror = () => bad(Error('Video could not be decoded.'))
        video.src = src
      })
    } finally {
      URL.revokeObjectURL(src)
    }
  }
  const hash = Array.from(
    new Uint8Array(await crypto.subtle.digest('SHA-256', await blob.arrayBuffer())),
    (n) => n.toString(16).padStart(2, '0'),
  ).join('')
  const id = 'x' + hash.slice(0, 24),
    data = await asData(blob.slice(0, blob.size, mime))
  await put('assets', id, data)
  remember(id, data)
  return { id, name: file.name, folder: '', mime, hash, alt: '' }
}
export const templates = [
  ['Streetwear', 'BURN UNIT', 'Drop 01 / Racing division', '#f5f5f7', '#1d1d1f', '4', '0', '2'],
  ['Graphic portfolio', 'Forma', 'Identities & printed matter', '#f1eee5', '#232323', '0', '2', '3'],
  ['Creative agency', 'Offset', 'Strategy, concepts, campaigns', '#daff36', '#151515', '21', '4', '3'],
  ['Brand studio', 'Sign Office', 'Independent identity practice', '#c3cbff', '#162451', '3', '0', '21'],
  ['Photography', 'Daylight', 'A photographic index', '#151515', '#ffffff', '0', '21', '3'],
  ['Fashion', 'OBJECTS', 'Collection no. 08', '#e4ded2', '#362e2c', '2', '3', '0'],
  ['Product launch', 'FLIGHT', 'Limited series / 01', '#151515', '#ff5e19', '4', '21', '2'],
  ['Freelancer', 'Kai Bell', 'Freelance illustrator', '#ffb9cf', '#321943', '21', '0', '3'],
  ['Digital product', 'Press kit', 'Textures for print', '#c8f5db', '#141414', '0', '3', '2'],
  ['Art direction', 'Field Notes', 'Visual research and art direction', '#f7f5ef', '#252524', '3', '2', '21'],
  ['Personal brand', 'Ren Ito', 'Designer and maker', '#292043', '#f4e3fe', '21', '4', '0'],
  ['Shop', 'EDITION', 'Seasonal objects', '#e3e3e1', '#151515', '2', '4', '21'],
  ['Editorial', 'Volume 05', 'Independent journal of graphic arts', '#efe9da', '#722319', '0', '21', '4'],
  ['Event', 'Split Fest', 'Live print and design festival', '#2732ec', '#ffffff', '4', '2', '3'],
]
export async function starter(p: Project, index: number) {
  const [category, title, subtitle, paper, ink, ...photos] = templates[index]
  const files: Asset[] = []
  for (const key of [...photos, 'anton']) {
    const name = key === 'anton' ? 'anton.woff2' : key + '.webp'
    const r = await fetch('/' + name)
    if (!r.ok) throw Error('Starter asset unavailable.')
    const f = await ingest(new File([await r.blob()], name))
    if (key === 'anton') f.license = 'Anton'
    f.folder = 'STAK samples'
    f.alt =
      (
        {
          0: 'Illustrated angel tee',
          21: 'Koi print jersey',
          2: 'Graphic hoodie',
          3: 'Flower embroidered cap',
          4: 'Racing graphic tee',
        } as Record<string, string>
      )[key] || ''
    f.name = key === 'anton' ? 'Anton' : f.alt
    files.push(p.assets.find((a) => a.id === f.id) || f)
  }
  const [hero, second, third, font] = files
  const serif = [5, 9, 12].includes(index),
    display = [0, 2, 6, 11, 13].includes(index)
  const tokens = {
    paper,
    ink,
    accent: ink,
    heading: display ? font.id : serif ? 'Georgia' : 'Arial',
    radius: '0px',
    space: '2vw',
  }
  const titleNode = block('Heading', title, {
    'font-size': (title.length > 9 ? 9 : display ? 12 : 10) + 'vw',
    'line-height': '.99',
    'letter-spacing': display ? '-.025em' : '-.07em',
    'font-weight': display ? '400' : '700',
  })
  titleNode.props.tag = 'h1'
  titleNode.rules[768] = { 'font-size': title.length > 9 ? '15vw' : '20vw' }
  const photo = (f: Asset) => {
    const n = block('Image', '', { height: '100%', 'aspect-ratio': 'auto', 'min-height': '40vw' })
    n.props = { src: f.id, alt: f.alt, loading: 'eager' }
    return n
  }
  const label = (s: string) =>
    block('Paragraph', s, {
      'font-size': 'clamp(12px,1.3vw,20px)',
      'letter-spacing': '.04em',
      'font-weight': '700',
      'text-transform': 'uppercase',
    })
  const link = (text: string, href: string) => {
    const n = block('Link', text, {
      'font-size': 'clamp(14px,1.4vw,24px)',
      'text-decoration': 'none',
      'font-weight': 'bold',
    })
    n.props.href = href
    return n
  }
  const nav = block('Navigation')
  nav.style = {
    display: 'flex',
    'align-items': 'center',
    'justify-content': 'space-between',
    padding: '1.6vw 3vw',
    'border-bottom': '2px solid currentColor',
  }
  nav.children = [
    label('✳  ' + title),
    block('Row', '', {}, [link('Work ↓', '#work'), link('Contact ↗', '#contact')]),
  ]
  const cta = block('Button', 'Explore work ↓', {
    background: ink,
    color: paper,
    'font-size': 'clamp(15px,1.6vw,24px)',
    padding: '1em 1.4em',
  })
  cta.props.href = '#work'
  const words = block('Stack', '', { padding: '4vw 3vw', 'justify-content': 'space-between', gap: '4vw' }, [
    label('01   /   ' + subtitle),
    titleNode,
    cta,
  ])
  const shot = photo(hero)
  const main = block(
    'Columns',
    '',
    { 'grid-template-columns': index % 3 === 1 ? '1fr 1.2fr' : '1fr 1fr', gap: '0px' },
    index % 3 === 1 ? [shot, words] : [words, shot],
  )
  main.name = 'Cover'
  if (index % 3 === 2) {
    main.style.display = 'flex'
    main.style['flex-direction'] = 'column'
    shot.style.height = '55vw'
    words.style.gap = '2vw'
  }
  const ticker = block('Marquee', ('✳   ' + subtitle + '     /     ').toUpperCase(), {
    background: ink,
    color: paper,
    padding: '1.3vw 0',
    'font-size': '2.2vw',
    'font-weight': '700',
  })
  const work = block('Section', '', { padding: '4vw 3vw' }, [
    block('Row', '', {}, [label('02  /  Selected work'), label('Index   (02)')]),
    block('Columns', '', {}, [photo(second), photo(third)]),
  ])
  work.props.anchor = 'work'
  const footer = block('Footer')
  footer.children = [label(title + '  /  ' + category), link('Get in touch ↗', 'mailto:hello@example.com')]
  footer.props.anchor = 'contact'
  const blocks = [nav, main, ticker, work, footer]
  if (index === 13) blocks.splice(2, 0, block('Countdown'))
  if (index === 8 || index === 11) blocks.splice(4, 0, block('Pricing'))
  return { files, tokens, blocks, title, subtitle }
}
