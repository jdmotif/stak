export type Values = Record<string, string>
export interface Block {
  id: string
  kind: string
  name: string
  children: Block[]
  props: Values
  style: Values
  rules: Record<string, Values>
  locked?: boolean
  hidden?: boolean
  master?: string
  source?: string
}
export interface Page {
  id: string
  slug: string
  title: string
  description: string
  image: string
  blocks: Block[]
}
export interface Asset {
  id: string
  name: string
  folder: string
  alt: string
  mime: string
  hash: string
  license?: string
}
export interface Project {
  version: 1
  id: string
  name: string
  pages: Page[]
  tokens: Values
  assets: Asset[]
  breaks: number[]
  components: Block[]
  settings: Values
}
export const uid = () => 'x' + crypto.randomUUID().replaceAll('-', '').slice(0, 16)
export const esc = (s: unknown) =>
  String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
export const flat = (nodes: Block[]): Block[] => nodes.flatMap((n) => [n, ...flat(n.children)])
export function fresh(n: Block) {
  const copy = structuredClone(n)
  flat([copy]).forEach((b) => (b.id = uid()))
  return copy
}
export const page = (slug = 'index'): Page => ({
  id: uid(),
  title: slug === 'index' ? 'Home' : slug,
  slug,
  description: '',
  image: '',
  blocks: [],
})
export const project = (name = 'Untitled portfolio'): Project => ({
  version: 1,
  id: uid(),
  name,
  pages: [page()],
  assets: [],
  components: [],
  breaks: [1440, 1280, 768, 390],
  tokens: {
    paper: '#f4f3ef',
    ink: '#171717',
    accent: '#ff6026',
    heading: 'Arial',
    body: 'Arial',
    space: '24px',
    radius: '4px',
    border: '1px solid currentColor',
    shadow: '0 12px 40px #0002',
    gradient: 'linear-gradient(120deg,#ff6026,#ffeb94)',
    columns: 'repeat(2,minmax(0,1fr))',
  },
  settings: {},
})
export const groups = [
  'Section',
  'Container',
  'Row',
  'Stack',
  'Columns',
  'Grid',
  'Fullscreen',
  'Freeform',
  'Sticky',
  'Navigation',
  'Footer',
  'Card',
  'Hero',
  'Video background',
]
export const texts = ['Heading', 'Paragraph', 'Button', 'Link', 'Marquee', 'Animated text', 'Icon', 'Quote']
export const library: Record<string, string[]> = {
  Basics: [
    'Heading',
    'Paragraph',
    'Rich text',
    'Image',
    'Button',
    'Link',
    'Icon',
    'Divider',
    'Spacer',
    'Shape',
    'List',
    'SVG',
    'HTML',
  ],
  Layout: groups.slice(0, 9),
  Portfolio: [
    'Gallery',
    'Masonry',
    'Carousel',
    'Comparison',
    'Portfolio',
    'Horizontal',
    'Marquee',
    'Animated text',
    'Video',
    'Video background',
    'Masked image',
    'Text path',
    'Reveal',
    'Card',
    'Gradient',
    'Lottie',
  ],
  Marketing: [
    'Hero',
    'Navigation',
    'Footer',
    'Quote',
    'Pricing',
    'FAQ',
    'Contact',
    'Newsletter',
    'Social',
    'Logos',
    'Statistics',
    'Countdown',
    'CTA',
    'Service',
    'Table',
    'Timeline',
  ],
}
export function block(kind: string, text = '', style: Values = {}, children: Block[] = []): Block {
  const props: Values = { text },
    s: Values = {}
  const n: Block = { id: uid(), kind, name: kind, props, style: s, rules: {}, children }
  if (groups.includes(kind)) {
    Object.assign(s, {
      display: 'flex',
      'flex-direction': 'column',
      gap: 'var(--space)',
      position: 'relative',
      'align-items': 'stretch',
    })
    if (['Row', 'Navigation', 'Footer'].includes(kind))
      Object.assign(s, {
        'flex-direction': 'row',
        'flex-wrap': 'wrap',
        'align-items': 'center',
        'justify-content': 'space-between',
      })
    if (['Section', 'Hero', 'Fullscreen', 'Footer', 'Navigation', 'Video background'].includes(kind))
      Object.assign(s, { padding: '5vw', 'min-height': '120px' })
    if (['Columns', 'Grid'].includes(kind)) {
      s.display = 'grid'
      s['grid-template-columns'] = kind === 'Grid' ? 'repeat(3,minmax(0,1fr))' : 'var(--columns)'
      n.rules[768] = { 'grid-template-columns': '1fr' }
    }
    if (kind === 'Freeform') Object.assign(s, { display: 'block', height: '65vh', overflow: 'hidden' })
    if (kind === 'Sticky') Object.assign(s, { position: 'sticky', top: '0px', 'z-index': '2' })
    if (kind === 'Fullscreen') s['min-height'] = '100svh'
  }
  if (kind === 'Button' || kind === 'Link') s.display = 'inline-block'
  if (kind === 'Heading') {
    props.text = text || 'Your headline'
    props.tag = 'h2'
    Object.assign(s, {
      'font-family': 'var(--heading)',
      'font-size': 'clamp(36px,6vw,112px)',
      'letter-spacing': '-0.055em',
      'line-height': '1',
    })
  }
  if (kind === 'Paragraph') props.text = text || 'Write your story here.'
  if (kind === 'Button' || kind === 'Link') {
    props.text = text || (kind === 'Link' ? 'View work ↗' : 'Get in touch ↗')
    props.href = kind === 'Link' ? '#work' : 'mailto:hello@example.com'
    if (kind === 'Button')
      Object.assign(s, {
        background: 'var(--accent)',
        color: '#111111',
        padding: '14px 22px',
        'border-radius': 'var(--radius)',
        'font-weight': '700',
        width: 'fit-content',
        'text-decoration': 'none',
      })
  }
  if (kind === 'Divider') Object.assign(s, { height: '1px', background: 'currentColor', width: '100%' })
  if (['Shape', 'Gradient', 'Spacer'].includes(kind))
    Object.assign(s, {
      width: kind === 'Shape' ? '140px' : '100%',
      height: kind === 'Spacer' ? '48px' : '140px',
      background:
        kind === 'Gradient' ? 'var(--gradient)' : kind === 'Shape' ? 'var(--accent)' : 'transparent',
    })
  if (['Image', 'Masked image', 'Reveal', 'Video'].includes(kind))
    Object.assign(s, { width: '100%', 'aspect-ratio': '4/3', 'object-fit': 'cover' })
  if (kind === 'Masked image') s['clip-path'] = 'circle(48%)'
  if (kind === 'Lottie') Object.assign(s, { width: '100%', 'aspect-ratio': '1/1' })
  if (kind === 'Icon') {
    props.text = text || '✳'
    s['font-size'] = '56px'
  }
  if (kind === 'Animated text' || kind === 'Reveal') props.motion = kind === 'Reveal' ? 'Reveal' : 'Slide up'
  if (['Marquee', 'Animated text', 'Text path'].includes(kind)) {
    props.text = text || 'DESIGN • DIRECTION • ART • '
    s['font-size'] = '4vw'
  }
  if (kind === 'List') props.text = text || 'Art direction\nIdentity\nEditorial'
  if (kind === 'Quote') props.text = text || '“The work speaks for itself.”'
  if (kind === 'FAQ')
    Object.assign(props, {
      text: 'How do we get started?',
      answer: 'Send a project outline and your preferred timeline.',
    })
  if (kind === 'Table') props.text = 'Package | Essentials | Studio\nConcepts | 1 | 3\nRevisions | 2 | 4'
  if (kind === 'Rich text' || kind === 'HTML') props.text = '<strong>Independent</strong> studio'
  if (kind === 'SVG')
    props.text = '<svg viewBox="0 0 100 100"><path fill="currentColor" d="M50 0L100 100H0Z"/></svg>'
  if (kind === 'Countdown') props.date = new Date(Date.now() + 604800000).toISOString().slice(0, 16)
  if (kind === 'Contact' || kind === 'Newsletter') props.text = 'Submit'
  if (['Gallery', 'Masonry', 'Carousel', 'Comparison', 'Portfolio', 'Horizontal', 'Logos'].includes(kind))
    props.items = ''
  if (kind === 'Hero' && !children.length) {
    n.children = [block('Heading', 'Selected work'), block('Paragraph'), block('Button')]
    n.children[0].props.tag = 'h1'
    Object.assign(s, { 'min-height': '72svh', 'justify-content': 'center' })
  }
  if (kind === 'Navigation' || kind === 'Footer')
    n.children = [
      block('Heading', 'Studio', { 'font-size': '24px' }),
      block('Link', 'Work'),
      block('Button', 'Contact ↗'),
    ]
  if (kind === 'Card' && !children.length)
    n.children = [block('Image'), block('Heading', 'Project 01', { 'font-size': '32px' })]
  if (['Pricing', 'CTA', 'Service', 'Social', 'Statistics', 'Timeline'].includes(kind)) {
    const wrap = block(kind === 'Social' ? 'Row' : 'Section', '', {}, [
      block(
        'Heading',
        (
          {
            Pricing: 'From $500',
            CTA: 'Let’s talk',
            Service: 'Brand identity',
            Statistics: '125 projects',
            Timeline: '01 / Research',
            Social: 'Elsewhere',
          } as Values
        )[kind],
        { 'font-size': '40px' },
      ),
      block('Paragraph'),
      block('Button'),
    ])
    wrap.name = kind
    if (kind === 'Social') wrap.children = [block('Link', 'Instagram'), block('Link', 'Behance')]
    return wrap
  }
  Object.assign(s, style)
  return n
}
export function locate(
  nodes: Block[],
  id: string,
  parent?: Block,
): { list: Block[]; index: number; node: Block; parent?: Block } | undefined {
  for (const [index, node] of nodes.entries()) {
    if (node.id === id) return { list: nodes, index, node, parent }
    const match = locate(node.children, id, node)
    if (match) return match
  }
}
export function resolved(p: Project, n: Block, width: number) {
  const result = { ...n.style }
  for (const bp of [...p.breaks].sort((a, b) => b - a)) if (width <= bp) Object.assign(result, n.rules[bp])
  return result
}
export class History {
  past: Project[] = []
  future: Project[] = []
  key = ''
  time = 0
  push(p: Project, key = '') {
    if (!key || key !== this.key || Date.now() - this.time > 650) {
      this.past.push(structuredClone(p))
      if (this.past.length > 70) this.past.shift()
    }
    this.time = Date.now()
    this.key = key
    this.future = []
  }
  step(p: Project, redo = false) {
    const from = redo ? this.future : this.past,
      to = redo ? this.past : this.future
    const value = from.pop()
    if (value) {
      to.push(p)
      this.key = ''
    }
    return value
  }
}
