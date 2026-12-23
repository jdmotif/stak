import {
  type IconNode,
  Plus,
  Layers,
  LayoutTemplate,
  Blocks,
  File,
  Image,
  Palette,
  Component,
  Star,
  Settings,
  Undo2,
  Redo2,
  Monitor,
  Tablet,
  Smartphone,
  Eye,
  EyeOff,
  Download,
  Maximize,
  PanelLeft,
  PanelRight,
  Grid3x3,
  Sun,
  Keyboard,
  Copy,
  Trash2,
  ArrowUp,
  ArrowDown,
  Lock,
  Unlock,
  Type,
  AlignLeft,
  MousePointer2,
  Square,
  Columns2,
  Minus,
  Video,
  Code,
  Link,
  Heading,
  Shapes,
  ChevronDown,
  ChevronRight,
  Save,
  Check,
  Hand,
  ZoomIn,
  ZoomOut,
  FolderOpen,
  Send,
  Clock,
  Group,
  Ungroup,
  Ruler,
  Search,
} from 'lucide'
import { type Block, type Project, type Values, esc as e, resolved, groups, texts } from './model'
const icons: Record<string, IconNode> = {
  Timeline: Clock,
  Section: LayoutTemplate,
  Stack: Layers,
  Row: Columns2,
  Freeform: Shapes,
  Gallery: Image,
  Portfolio: Image,
  Elements: Plus,
  Layers,
  Templates: LayoutTemplate,
  Sections: Blocks,
  Pages: File,
  Media: Image,
  Styles: Palette,
  Components: Component,
  Icons: Star,
  Settings,
  Undo: Undo2,
  Redo: Redo2,
  Desktop: Monitor,
  Tablet,
  Mobile: Smartphone,
  Preview: Eye,
  Hide: EyeOff,
  Export: Download,
  Fullscreen: Maximize,
  Left: PanelLeft,
  Right: PanelRight,
  Grid: Grid3x3,
  Theme: Sun,
  Shortcuts: Keyboard,
  Duplicate: Copy,
  Delete: Trash2,
  Up: ArrowUp,
  Down: ArrowDown,
  Lock,
  Unlock,
  Paragraph: AlignLeft,
  Button: MousePointer2,
  Shape: Square,
  Columns: Columns2,
  Divider: Minus,
  Video,
  HTML: Code,
  Link,
  Heading,
  Icon: Shapes,
  Container: Square,
  Expand: ChevronRight,
  Collapse: ChevronDown,
  Save,
  Done: Check,
  Pan: Hand,
  In: ZoomIn,
  Out: ZoomOut,
  Projects: FolderOpen,
  Publish: Send,
  History: Clock,
  Group,
  Ungroup,
  Ruler,
  Audit: Search,
  Type,
  Image,
}
export const icon = (name: string) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${(
    icons[name] || icons.Type
  )
    .map(
      ([tag, attr]) =>
        '<' +
        tag +
        ' ' +
        Object.entries(attr)
          .map(([k, v]) => k + '="' + v + '"')
          .join(' ') +
        '/>',
    )
    .join('')}</svg>`
export const btn = (act: string, label = act, symbol = '', cls = '', attrs = '') =>
  `<button type="button" class="${cls}" title="${e(label)}" aria-label="${e(label)}" data-act="${e(act)}" ${attrs}>${symbol ? icon(symbol) : ''}${cls.includes('only') ? '' : e(label)}</button>`
export const tool = (act: string, label = act, sym = act, active = false) =>
  btn(act, label, sym, 'only' + (active ? ' active' : ''))
export const section = (name: string, html: string, open = false) =>
  `<details ${open ? 'open' : ''}><summary>${e(name)}</summary>${html}</details>`
export const options = (list: string[], v: string) =>
  list
    .map((x) => `<option value="${e(x)}" ${x === v ? 'selected' : ''}>${e(x || 'Default')}</option>`)
    .join('')
export function field(key: string, label: string, v = '', type: string | string[] = '', custom = false) {
  const attr = `data-field="${e(key)}" aria-label="${e(label)}"`,
    val = e(v)
  let c = `<input ${attr} value="${val}" placeholder="Auto">`
  if (Array.isArray(type)) c = `<select ${attr}>${options(['', ...type], v)}</select>`
  else if (type === 'area') c = `<textarea ${attr}>${val}</textarea>`
  else if (type === 'color')
    c = `<div class="row"><input type="color" ${attr} value="${/^#[a-f0-9]{6}$/i.test(v) ? v : '#222222'}">${c}</div>`
  else if (type.startsWith('range')) {
    const [, min, max, step] = type.split(' ')
    c = `<div class="row"><input type="range" ${attr} min="${min}" max="${max}" step="${step || 1}" value="${val}"><input style="width:62px" ${attr} value="${val}"></div>`
  }
  return `<label class="${custom ? 'override' : ''}"><span>${e(label)}${custom ? ' · local' : ''}</span>${c}</label>`
}
const controls: Record<string, string[]> = {
  display: ['block', 'flex', 'grid', 'inline-block', 'inline-flex', 'none'],
  position: ['relative', 'absolute', 'sticky', 'fixed', 'static'],
  'flex-direction': ['row', 'column', 'row-reverse', 'column-reverse'],
  'flex-wrap': ['nowrap', 'wrap', 'wrap-reverse'],
  'align-items': ['stretch', 'center', 'flex-start', 'flex-end', 'baseline'],
  'justify-content': ['center', 'space-between', 'space-around', 'space-evenly', 'flex-start', 'flex-end'],
  'align-self': ['stretch', 'center', 'flex-start', 'flex-end'],
  overflow: ['visible', 'hidden', 'auto', 'scroll'],
  'text-align': ['left', 'center', 'right', 'justify'],
  'text-transform': ['uppercase', 'lowercase', 'capitalize', 'none'],
  'text-decoration': ['underline', 'line-through', 'none'],
  'object-fit': ['cover', 'contain', 'fill', 'none'],
  'background-size': ['cover', 'contain', 'auto'],
  'mix-blend-mode': [
    'normal',
    'multiply',
    'screen',
    'overlay',
    'difference',
    'exclusion',
    'darken',
    'lighten',
    'color-burn',
  ],
  cursor: ['auto', 'crosshair', 'pointer', 'grab', 'zoom-in', 'none'],
}
export function inspector(p: Project, n: Block, bp: number, width: number) {
  const master = p.components.find((c) => c.id === n.master)
  const a = { ...master?.props, ...n.props },
    v = { ...(master ? resolved(p, master, width) : {}), ...resolved(p, n, width) }
  const prop = (k: string, label: string, type: string | string[] = '') =>
    field('props:' + k, label, a[k], type)
  const style = (k: string, label = k, type: string | string[] = controls[k] || '') =>
    field(
      'style:' + k,
      label[0].toUpperCase() + label.slice(1).replaceAll('-', ' '),
      v[k],
      type,
      !!bp && Object.hasOwn(n.rules[bp] || {}, k),
    )
  const sliders: Record<string, [number, number, string]> = {
    'font-size': [8, 240, 'px'],
    'font-weight': [100, 900, ''],
    'letter-spacing': [-20, 40, 'px'],
    padding: [0, 160, 'px'],
    margin: [-160, 160, 'px'],
    gap: [0, 120, 'px'],
    'border-radius': [0, 120, 'px'],
    rotate: [-180, 180, 'deg'],
    'z-index': [-20, 100, ''],
  }
  const fields = (s: string) =>
    s
      .split(' ')
      .map((k) => {
        const range = sliders[k]
        return (
          style(k) +
          (range
            ? '<input aria-label="' +
              k +
              ' slider" type="range" min="' +
              range[0] +
              '" max="' +
              range[1] +
              '" data-unit="' +
              range[2] +
              '" data-slide="' +
              k +
              '" value="' +
              (parseFloat(v[k]) || 0) +
              '">'
            : '')
        )
      })
      .join('')
  const media = (key: string, label: string, video = false) =>
    `<label><span>${label}</span><select data-field="${key}" aria-label="${label}"><option value="">None</option>${p.assets
      .filter((x) => x.mime.startsWith(video ? 'video/' : 'image/'))
      .map(
        (x) =>
          `<option value="${x.id}" ${(key.startsWith('style') ? v : a)[key.split(':')[1]] === x.id ? 'selected' : ''}>${e(x.name)}</option>`,
      )
      .join('')}</select></label>`
  const k = n.kind
  let content = field('node:name', 'Layer name', n.name)
  if (
    texts.includes(k) ||
    ['HTML', 'SVG', 'Rich text', 'Text path', 'List', 'Table', 'FAQ', 'Contact', 'Newsletter'].includes(k)
  )
    content += prop('text', k === 'Table' ? 'Rows · separate columns with |' : 'Text', 'area')
  if (k === 'Rich text') content += btn('Rich', 'Format rich text', 'Type', 'secondary')
  if (k === 'Lottie') content += btn('Lottie', 'Load shape animation JSON', 'Media', 'secondary')
  if (k === 'Heading') content += prop('tag', 'Heading level', ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'])
  if (k === 'Text path') content += prop('bend', 'Curve', 'range -300 300')
  if (k === 'FAQ') content += prop('answer', 'Answer', 'area')
  if (k === 'Countdown') content += prop('date', 'Target · YYYY-MM-DDTHH:mm')
  if (['Contact', 'Newsletter'].includes(k)) content += prop('endpoint', 'HTTPS form endpoint')
  if (['Link', 'Button'].includes(k))
    content +=
      prop('href', 'Link URL or #anchor') +
      `<select aria-label="Link to page" data-field="props:href"><option value="">Link to page…</option>${p.pages.map((pg) => `<option value="${pg.slug}.html">${e(pg.title)}</option>`).join('')}</select>`
  if (['Image', 'Reveal', 'Masked image', 'Video', 'Video background'].includes(k)) {
    const video = k.startsWith('Video')
    content += media('props:src', 'Media', video) + btn('Upload', 'Upload file', 'Media', 'secondary')
    if (!video)
      content +=
        btn('Crop', 'Crop & focal point') +
        prop('alt', 'Image alt text') +
        prop('loading', 'Loading', ['lazy', 'eager']) +
        fields('object-fit object-position')
  }
  if (a.items !== undefined)
    content +=
      btn('Upload', 'Upload images', 'Media', 'secondary') +
      '<div class="stack">' +
      p.assets
        .filter((x) => x.mime.startsWith('image/'))
        .map((x) => btn('item:' + x.id, x.name, '', a.items.split(',').includes(x.id) ? 'active cut' : 'cut'))
        .join('') +
      '</div>' +
      prop('categories', 'Categories in image order · comma separated')
  const fonts = [
    'var(--heading)',
    'var(--body)',
    'Arial',
    'Georgia',
    'Impact',
    'Courier New',
    'Verdana',
    'Times New Roman',
    'system-ui',
    ...p.assets.filter((x) => x.mime.startsWith('font/')).map((x) => x.id),
  ]
  return `<div class="row"><h2 class="grow cut">${e(n.name)}</h2>${tool('Duplicate')}${tool('Delete')}</div>
 <div class="note">${bp ? 'Overrides at ' + bp + 'px and below' : 'Base styles · all widths'} · ${e(k)}</div>${master ? btn('Detach', 'Detach instance') + btn('Sync', 'Update master') + btn('Source', 'Edit master content') + btn('Component', 'Make variant') : n.source ? btn('Commit', 'Apply to all instances', '', 'primary') + btn('CancelSource', 'Discard master edits') : btn('Component', 'Create component', 'Components', 'mini')}
 ${section('Content', content, true)}
 ${section('Layout', fields('display position width height min-width max-width min-height max-height aspect-ratio gap flex-direction flex-wrap align-items justify-content align-self flex grid-template-columns grid-template-rows grid-column grid-row overflow order top left bottom right z-index'))}
 ${section('Spacing', fields('padding margin') + section('Individual sides', fields('padding-top padding-right padding-bottom padding-left margin-top margin-right margin-bottom margin-left')))}
 ${section('Style', style('color', 'Text color', 'color') + style('background', 'Background', 'color') + media('style:photo', 'Background image') + fields('background-size background-position background-repeat') + prop('overlay', 'Overlay', 'color') + field('props:opacity', 'Overlay %', a.opacity || '0', 'range 0 100') + btn('Gradient', 'Build gradient', '', 'secondary') + fields('border border-radius box-shadow') + section('Border sides', fields('border-top border-right border-bottom border-left')))}
 ${section('Typography', btn('Fonts', 'Google Fonts', 'Type', 'secondary') + style('font-family', 'Family', fonts).replace(/>x[a-f0-9]{16}</g, (x) => '>' + e(p.assets.find((a) => a.id === x.slice(1, -1))?.name) + '<') + fields('font-size font-weight font-style line-height letter-spacing text-align text-transform text-decoration text-shadow -webkit-text-stroke font-feature-settings font-variation-settings') + btn('TextGradient', 'Gradient text'))}
 ${section('Effects', field('style:opacity', 'Opacity', v.opacity || '1', 'range 0 1 0.01') + fields('filter backdrop-filter mix-blend-mode clip-path mask-image transform transform-origin rotate scale translate cursor') + btn('Glass', 'Glass') + btn('Circle', 'Circle mask') + btn('Pattern', 'Dot pattern'))}
 ${section('Interactions', prop('motion', 'Animation', ['Fade in', 'Fade out', 'Slide up', 'Slide left', 'Scale', 'Rotate', 'Blur', 'Reveal', 'Parallax', 'Magnetic']) + prop('trigger', 'Trigger', ['Load', 'Scroll', 'Hover', 'Click', 'Scroll progress']) + field('props:duration', 'Duration ms', a.duration || '700', 'range 100 5000 50') + field('props:delay', 'Delay ms', a.delay || '0', 'range 0 5000 50') + prop('ease', 'Easing', ['ease', 'linear', 'ease-in', 'ease-out', 'ease-in-out']) + prop('repeat', 'Repeat', ['once', 'loop', 'alternate']) + field('props:start', 'Scroll start %', a.start || '0', 'range 0 99') + field('props:end', 'Scroll end %', a.end || '100', 'range 1 100') + prop('from', 'Start transform') + prop('to', 'End transform') + '<div class="timeline"><div style="width:' + Math.min(50, Number(a.duration || 700) / 100) + '%;margin-left:' + Math.min(50, Number(a.delay || 0) / 100) + '%"></div></div>' + btn('Play', 'Play animation', 'Preview') + btn('tab:Timeline', 'Timeline', 'Timeline') + prop('hover', 'Hover fill', 'color') + prop('hoverColor', 'Hover text', 'color') + prop('hoverTransform', 'Hover transform') + fields('transition') + prop('click', 'Toggle element by anchor ID'))}
 ${section('Responsive', media('style:src', 'Image override') + btn('HideHere', 'Hide at this width') + btn('Reset', 'Reset width overrides') + '<p class="note">Blank values inherit from larger widths. Content is shared.</p>')}
 ${section('Advanced', prop('anchor', 'Anchor ID') + fields('isolation pointer-events writing-mode white-space') + btn('Clear', 'Clear element styles'))}`
}
