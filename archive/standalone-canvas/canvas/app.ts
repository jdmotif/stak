import {
  type Block,
  type Project,
  type Values,
  block,
  project,
  page,
  flat,
  fresh,
  groups,
  library,
  locate,
  History,
  uid,
  esc as e,
  resolved,
} from './model'
import { cache, urls, save, get, put, hydrate, projects } from './store'
import { btn, tool, inspector, section, field, options, icon } from './ui'
import { render } from './render'
import { ingest, starter, templates } from './assets'
import { archive, html, verify, json, readProject } from './export'
import { animateBlock } from './runtime'
import { fontNames, vector } from './motion'
const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T
let frame = $<HTMLIFrameElement>('frame')
const modal = $<HTMLDialogElement>('modal'),
  doc = () => frame.contentDocument!
let p = project(),
  pg = p.pages[0],
  history = new History(),
  selected: string[] = [],
  clipboard: Block[] = [],
  tab = 'Elements',
  query = '',
  drag = '',
  preview = false,
  grid = false,
  rulers = false,
  pan = false,
  space = false,
  zoom = 0,
  scale = 1,
  width = 1280,
  height = 900,
  bp = 0,
  folded = new Set<string>(),
  revision = 0,
  stored = 0,
  timer = 0,
  noticeTimer = 0
const small = () => innerWidth <= 850
const current = () => locate(pg.blocks, selected.at(-1) || '')?.node
const roots = () =>
  selected
    .filter(
      (id) =>
        !selected.some(
          (other) =>
            other !== id && flat(locate(pg.blocks, other)?.node.children || []).some((n) => n.id === id),
        ),
    )
    .map((id) => locate(pg.blocks, id)?.node)
    .filter((n): n is Block => !!n)
const find = (id: string) => doc().querySelector<HTMLElement>('[data-node="' + id + '"]')
function notify(s: string) {
  clearTimeout(noticeTimer)
  $('toast').hidden = false
  $('toast').textContent = s
  noticeTimer = window.setTimeout(() => ($('toast').hidden = true), 4200)
}
function fail(err: unknown) {
  console.error(err)
  notify(err instanceof Error ? err.message : String(err))
}
function popup(title: string, html: string) {
  modal.innerHTML = `<div class="row"><h2 class="grow">${e(title)}</h2>${btn('Close', 'Close')}</div>${html}`
  if (!modal.open) modal.showModal()
}
function status(t: string) {
  if ($('status')) $('status').textContent = t
}
async function persist() {
  clearTimeout(timer)
  const r = revision
  status('Saving…')
  try {
    await save(structuredClone(p))
    if (r === revision) {
      stored = r
      status('Saved locally')
    }
  } catch (err) {
    status('Save failed')
    fail(err)
    throw err
  }
}
function dirty() {
  revision++
  status('Unsaved')
  clearTimeout(timer)
  timer = window.setTimeout(() => persist().catch(() => {}), 450)
}
window.addEventListener('beforeunload', (event) => {
  if (stored !== revision) {
    event.preventDefault()
    event.returnValue = true
  }
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden && stored !== revision) void persist()
})
async function load(data: Project) {
  await hydrate(data)
  clipboard = []
  p = data
  pg = p.pages[0]
  history = new History()
  selected = []
  bp = 0
  width = 1280
  tab = 'Elements'
  preview = false
  document.body.classList.remove('preview')
  modal.close()
  draw()
  await persist()
}
function mutate(fn: () => void, key = '', partial = false) {
  history.push(p, key)
  fn()
  dirty()
  if (partial) {
    paint()
    refreshHistory()
  } else draw()
}
function refreshHistory() {
  for (const [act, off] of [
    ['Undo', !history.past.length],
    ['Redo', !history.future.length],
  ] as const)
    document
      .querySelectorAll<HTMLButtonElement>('[data-act="' + act + '"]')
      .forEach((b) => (b.disabled = off))
}
function toolbar() {
  $('bar').innerHTML =
    `<a href="/#studio" title="My studio"><strong>STAK<b>.</b></strong></a>${tool('Left', 'Toggle library')}${btn('Projects', p.name, 'Projects', 'name cut')}<span id="status">${revision === stored ? 'Saved locally' : 'Unsaved'}</span><i></i>${tool('Undo')}${tool('Redo')}<div class="grow"></div>${p.breaks.map((x) => tool('width:' + x, x + 'px', x <= 480 ? 'Mobile' : x <= 900 ? 'Tablet' : 'Desktop', width === x)).join('')}<div class="grow"></div>${tool('Theme', 'Switch theme')}${tool('Shortcuts')}${tool('Fullscreen')}${tool('Preview', preview ? 'Exit preview' : 'Preview', preview ? 'Done' : 'Preview', preview)}${btn('Export', 'Export', 'Export', 'secondary')}${btn('Publish', 'Publish', '', 'primary')}${tool('Right', 'Toggle inspector')}`
  $('crumb').innerHTML =
    `${btn('tab:Pages', pg.title, 'Pages', 'cut')}<div class="grow"></div><input aria-label="Viewport width" id="vw" type="number" min="240" max="3840" value="${width}">×<input aria-label="Viewport height" id="vh" type="number" min="240" max="5000" value="${height}">${tool('Breakpoint', 'Add breakpoint', 'Elements')}<div class="grow"></div>${tool('Out', 'Zoom out')}${btn('Fit', zoom ? Math.round(zoom * 100) + '%' : 'Fit')}${tool('In', 'Zoom in')}`
  $('bottom').innerHTML =
    tool('Pan', 'Pan · Space', 'Pan', pan) +
    tool('Grid', 'Grid overlay', 'Grid', grid) +
    tool('Ruler', 'Rulers', 'Ruler', rulers) +
    '<div class="grow"></div><small>' +
    e(selected.length > 1 ? selected.length + ' selected' : current()?.name || 'Double-click text to edit') +
    '</small>' +
    tool('Up') +
    tool('Down') +
    tool('Duplicate') +
    tool('Delete') +
    tool('Save')
  refreshHistory()
}
const tabs = [
  'Elements',
  'Sections',
  'Templates',
  'Layers',
  'Pages',
  'Media',
  'Styles',
  'Components',
  'Icons',
  'Timeline',
  'Settings',
  'Audit',
]
function layer(nodes: Block[], level = 0): string {
  return nodes
    .map(
      (n) =>
        `<div class="layer ${selected.includes(n.id) ? 'active' : ''}" data-layer="${n.id}" draggable="${!n.locked}" style="padding-left:${level * 10}px">${n.children.length ? tool('fold:' + n.id, 'Toggle children', folded.has(n.id) ? 'Expand' : 'Collapse') : icon(n.kind)}${btn('select:' + n.id, n.name, '', 'grow cut')}${tool('lock:' + n.id, 'Lock or unlock', n.locked ? 'Lock' : 'Unlock')}${tool('hide:' + n.id, 'Visibility', n.hidden ? 'Hide' : 'Preview')}</div>${folded.has(n.id) ? '' : layer(n.children, level + 1)}`,
    )
    .join('')
}
const tile = (kind: string) => btn('add:' + kind, kind, kind, 'tile', 'draggable="true"')
function contents() {
  const match = (s: string) => s.toLowerCase().includes(query.toLowerCase())
  if (tab === 'Elements')
    return Object.entries(library)
      .map(([name, items]) =>
        items.some(match)
          ? section(name, '<div class="tiles">' + items.filter(match).map(tile).join('') + '</div>', true)
          : '',
      )
      .join('')
  if (tab === 'Timeline') return timeline()
  if (tab === 'Layers')
    return (
      layer(
        query
          ? flat(pg.blocks)
              .filter((n) => match(n.name))
              .map((n) => ({ ...n, children: [] }))
          : pg.blocks,
      ) || '<p class="empty">No matching layers.</p>'
    )
  if (tab === 'Pages')
    return (
      '<div class="stack">' +
      p.pages.map((x) => btn('page:' + x.id, x.title, 'Pages', pg === x ? 'active' : '')).join('') +
      btn('NewPage', 'Add page', 'Elements') +
      btn('ClonePage', 'Duplicate page', 'Duplicate') +
      '</div>' +
      metadata()
    )
  if (tab === 'Styles')
    return (
      '<p class="note">Use var(--accent) or another token in any style field to link it.</p>' +
      Object.entries(p.tokens)
        .map(([k, v]) => field('tokens:' + k, '--' + k, v, v.startsWith('#') ? 'color' : ''))
        .join('') +
      btn('Token', 'New token', 'Elements')
    )
  if (tab === 'Icons')
    return (
      '<div class="tiles">' +
      Array.from('✳✦✺➜↗◎◉◆●★✚▲✧◐◒▼')
        .map((s) => btn('symbol:' + s, s, '', 'tile'))
        .join('') +
      '</div>'
    )
  if (tab === 'Components')
    return (
      btn('Component', 'Save selection', 'Components') +
      btn('ImportComponent', 'Import component', 'Projects') +
      '<div class="stack">' +
      p.components
        .map(
          (c) =>
            '<div class="row">' +
            btn('instance:' + c.id, c.name, 'Components', 'grow cut secondary', 'draggable="true"') +
            tool('componentFile:' + c.id, 'Download component', 'Export') +
            '</div>',
        )
        .join('') +
      '</div><p class="note">Insert an instance, edit its properties, then update its master to sync linked copies.</p>'
    )
  if (tab === 'Settings')
    return (
      field('project:name', 'Project name', p.name) +
      field('settings:base', 'Site URL', p.settings.base) +
      field('settings:robots', 'Robots.txt', p.settings.robots || 'User-agent: *\nAllow: /', 'area') +
      field('settings:language', 'Language', p.settings.language || 'en') +
      field('settings:transition', 'Page transition', p.settings.transition, ['Fade']) +
      field('settings:grid', 'Canvas columns', p.settings.grid || '12', ['4', '6', '8', '12', '16']) +
      btn('Projects', 'Manage projects', 'Projects')
    )
  return extendedTab(match)
}
function left() {
  $('tabs').innerHTML = tabs.map((t) => tool('tab:' + t, t, t, tab === t)).join('')
  const lib = $('library'),
    scroll = lib.scrollTop
  lib.innerHTML = `<h2>${tab === 'Styles' ? 'Global styles' : tab}</h2><div class="stack">${['Elements', 'Layers', 'Media', 'Templates'].includes(tab) ? '<input id="query" aria-label="Search ' + tab + '" placeholder="Search ' + tab.toLowerCase() + '…" value="' + e(query) + '">' : ''}</div><div id="results">${contents()}</div>`
  lib.scrollTop = scroll
}
function metadata() {
  return (
    field('page:title', 'Page title', pg.title) +
    field('page:slug', 'File slug', pg.slug) +
    field('page:description', 'Meta description', pg.description, 'area') +
    field('page:image', 'Social image URL', pg.image)
  )
}
function right() {
  const el = $('inspector'),
    n = current(),
    same = el.dataset.id === n?.id,
    scroll = el.scrollTop
  const opened = [...el.querySelectorAll('details')].map((d) => d.open)
  el.innerHTML = n
    ? inspector(p, n, bp, width)
    : '<h2>Page settings</h2>' +
      metadata() +
      section(
        'Workspace',
        btn('Projects', 'Projects', 'Projects') +
          btn('tab:Audit', 'SEO audit', 'Audit') +
          btn('Shortcuts', 'Keyboard shortcuts', 'Shortcuts'),
        true,
      )
  el.dataset.id = n?.id || ''
  if (same) {
    el.querySelectorAll('details').forEach((d, i) => (d.open = opened[i] ?? d.open))
    el.scrollTop = scroll
  } else el.scrollTop = 0
}
function fit() {
  const paper = $('paper'),
    scroll = $('scroll')
  scale = zoom || Math.min(1, (scroll.clientWidth - (small() ? 24 : 48)) / width)
  scale = Math.max(0.08, scale)
  Object.assign(frame.style, {
    width: width + 'px',
    height: height + 'px',
    transform: 'scale(' + scale + ')',
  })
  Object.assign(paper.style, { width: width * scale + 'px', height: height * scale + 'px' })
}
new ResizeObserver(fit).observe($('scroll'))
function draw() {
  toolbar()
  paint()
  if (!preview) {
    left()
    right()
  }
  fit()
}
function paint() {
  if (preview) {
    showPreview()
    return
  }
  if (!frame.contentDocument?.getElementById('design')) initFrame()
  const d = doc(),
    r = render(p, pg, true, urls)
  d.getElementById('design')!.textContent = r.css
  const y = d.documentElement.scrollTop
  d.body.innerHTML =
    r.body ||
    '<div class="blank">Drop a section here<br><small>or choose an element from the library</small></div>'
  d.documentElement.scrollTop = y
  mark()
}
function mark() {
  const d = doc()
  d.querySelectorAll('.chosen').forEach((el) => el.classList.remove('chosen'))
  for (const id of selected) find(id)?.classList.add('chosen')
  d.querySelectorAll('[data-ui]').forEach((x) => x.remove())
  d.body.style.setProperty('--guide', 100 / (Number(p.settings.grid) || 12) + '%')
  d.body.classList.toggle('grid', grid)
  d.body.classList.toggle('rulers', rulers)
  const n = current(),
    el = n && find(n.id)
  if (!el || !n || n.locked) return
  const b = el.getBoundingClientRect(),
    x = b.left,
    y = b.top + d.documentElement.scrollTop
  const handle = d.createElement('div')
  handle.dataset.ui = 'resize'
  handle.style.cssText = `left:${x + b.width - 12}px;top:${y + b.height - 12}px`
  const tools = d.createElement('div')
  tools.dataset.ui = 'tools'
  tools.style.cssText = `left:${Math.max(0, Math.min(width - 232, x))}px;top:${y < 38 ? y + 2 : y - 36}px`
  tools.innerHTML = `<span>${e(n.name)}</span>${tool('Duplicate')}${tool('Up')}${tool('Down')}${tool('Delete')}`
  d.body.append(tools, handle)
}
function select(id: string, add = false) {
  selected = add
    ? selected.includes(id)
      ? selected.filter((x) => x !== id)
      : [...selected, id]
    : id
      ? [id]
      : []
  if (tab === 'Layers') left()
  right()
  toolbar()
  mark()
}
function add(n: Block, target: Block | null | undefined = current(), where = 'inside', point?: number[]) {
  let list = pg.blocks,
    index = list.length
  if (target) {
    if (target.locked) return notify('Unlock this layer first.')
    if (groups.includes(target.kind) && !target.master && where === 'inside') {
      list = target.children
      index = list.length
    } else {
      const loc = locate(pg.blocks, target.id)!
      list = loc.list
      index = loc.index + (where === 'before' ? 0 : 1)
    }
    if (target.kind === 'Freeform' && where === 'inside')
      Object.assign(n.style, {
        position: 'absolute',
        left: (point?.[0] || 0) + 'px',
        top: (point?.[1] || 0) + 'px',
      })
  }
  list.splice(index, 0, n)
  selected = [n.id]
}
function place(data: string, id: string, where = 'inside', point?: number[]) {
  const [mode, key] = data.split(':'),
    target = locate(pg.blocks, id)?.node
  if (target?.locked) return
  if (mode === 'move') {
    const obj = locate(pg.blocks, key)
    if (!obj || obj.node.locked || flat([obj.node]).some((n) => n.id === id)) return
    mutate(() => {
      obj.list.splice(obj.index, 1)
      add(obj.node, target ?? null, where, point)
    })
  } else if (mode === 'add' || mode === 'instance') {
    const m = p.components.find((x) => x.id === key)
    const n = m ? instance(m) : block(key)
    if (n.kind === 'Image') n.props.src = p.assets.find((x) => x.mime.startsWith('image/'))?.id || ''
    mutate(() => add(n, target ?? null, where, point))
  }
}
function instance(m: Block): Block {
  return {
    id: uid(),
    kind: m.kind,
    master: m.id,
    name: m.name,
    props: {},
    style: {},
    rules: {},
    children: [],
  }
}
function styleOf(n: Block) {
  return bp ? (n.rules[bp] ??= {}) : n.style
}
function dragOver(ev: DragEvent) {
  if (!drag) return
  ev.preventDefault()
  const t = (ev.target as Element).closest<HTMLElement>('[data-node],[data-layer]')
  document.querySelector('.over')?.classList.remove('over')
  doc()
    .querySelectorAll('[data-drop]')
    .forEach((x) => x.removeAttribute('data-drop'))
  if (t) {
    const b = t.getBoundingClientRect(),
      dy = (ev.clientY - b.top) / b.height
    t.dataset.drop = dy < 0.2 ? 'before' : dy > 0.8 ? 'after' : 'inside'
    if (t.dataset.layer) t.classList.add('over')
  }
}
function drop(ev: DragEvent) {
  ev.preventDefault()
  const el = (ev.target as Element).closest<HTMLElement>('[data-node],[data-layer]'),
    rect = el?.getBoundingClientRect()
  if (ev.dataTransfer?.files.length) {
    void upload(ev.dataTransfer.files).catch(fail)
    return
  }
  if (drag)
    place(
      drag,
      el?.dataset.node || el?.dataset.layer || '',
      el?.dataset.drop,
      rect ? [Math.round(ev.clientX - rect.x), Math.round(ev.clientY - rect.y)] : [],
    )
  drag = ''
}
function startDrag(ev: DragEvent) {
  const el = (ev.target as Element).closest<HTMLElement>('[draggable=true]')
  if (!el || el.isContentEditable) return
  drag = el.dataset.act || 'move:' + (el.dataset.node || el.dataset.layer)
  ev.dataTransfer?.setData('text/plain', drag)
}
function hook(d: Document) {
  d.addEventListener('dragstart', startDrag)
  d.addEventListener('dragover', dragOver)
  d.addEventListener('drop', drop)
  d.addEventListener('dragend', () => (drag = ''))
  d.addEventListener('keydown', keys)
}
function initFrame() {
  const d = doc()
  d.head.innerHTML = `<style id="design"></style><style>
 body{min-height:100vh}[data-empty]{min-height:52px!important;border:1px dashed #8888}*{animation-play-state:paused!important}[data-node]{cursor:pointer}[data-node]:hover{outline:1px solid #1d1d1f;outline-offset:-2px;box-shadow:inset 0 0 0 1px #f5f5f7}[data-node].chosen{outline:2px solid #1d1d1f!important;outline-offset:-4px;box-shadow:inset 0 0 0 2px #f5f5f7,inset 0 0 0 6px #f5f5f7!important}[contenteditable]{cursor:text}.blank{padding:18vh 5vw;text-align:center;border:2px dashed #aaa;margin:6vw;font:600 36px Arial}.blank small{font:20px Arial;color:#666}
 [data-ui]{position:absolute;z-index:2147483647;background:#1d1d1f;color:#f5f5f7;font:600 15px Arial;display:flex;align-items:center;border-radius:4px}[data-ui=tools] span{max-width:100px;white-space:nowrap;overflow:hidden;padding:0 6px}[data-ui] button{color:inherit;padding:6px;border:0;background:none}[data-ui] svg{width:16px;height:16px}[data-ui=resize]{width:14px;height:14px;border:2px solid white;cursor:nwse-resize}
 [data-drop=inside]{box-shadow:inset 0 0 0 5px #aaaaaa!important}[data-drop=before]{border-top:5px solid #aaaaaa!important}[data-drop=after]{border-bottom:5px solid #aaaaaa!important}.grid:after,.rulers:before{content:'';position:fixed;inset:0;pointer-events:none;z-index:2147483645;background:repeating-linear-gradient(90deg,#aaaaaa22 0 calc(var(--guide) - 14px),transparent calc(var(--guide) - 14px) var(--guide))}.rulers:before{background:repeating-linear-gradient(90deg,#888 0 1px,transparent 1px 10px) top left/100% 9px no-repeat,repeating-linear-gradient(0deg,#888 0 1px,transparent 1px 10px) top left/9px 100% no-repeat}
 </style>`
  hook(d)
  d.onkeyup = (ev) => {
    if (ev.key === ' ') space = false
  }
  const hit = (ev: Event) => (ev.target as Element).closest<HTMLElement>('[data-node]')
  d.onclick = (ev) => {
    const t = ev.target as HTMLElement
    if (t.isContentEditable) return
    ev.preventDefault()
    $('menu').hidden = true
    const act = t.closest<HTMLElement>('[data-act]')?.dataset.act
    if (act) {
      void run(act).catch(fail)
      return
    }
    if (!t.closest('[data-ui]')) select(hit(ev)?.dataset.node || '', ev.shiftKey || ev.ctrlKey || ev.metaKey)
  }
  d.ondblclick = (ev) => {
    const el = hit(ev),
      n = el && locate(pg.blocks, el.dataset.node!)?.node
    if (n?.kind === 'Rich text' && !n.locked) {
      richEdit(n)
      return
    }
    if (!el || !n || !el.dataset.text) return
    el.draggable = false
    el.contentEditable = 'plaintext-only'
    el.focus()
    const sel = d.getSelection()
    sel?.selectAllChildren(el)
    el.oninput = () => {
      history.push(p, n.id + 'text')
      n.props.text = el.innerText
      dirty()
      refreshHistory()
    }
    el.onblur = () => {
      el.contentEditable = 'false'
      el.draggable = true
      right()
    }
  }
  d.oncontextmenu = (ev) => {
    if ((ev.target as HTMLElement).isContentEditable) return
    ev.preventDefault()
    const node = hit(ev)
    if (!node) return
    select(node.dataset.node!)
    const b = frame.getBoundingClientRect()
    menu(b.left + ev.clientX * scale, b.top + ev.clientY * scale)
  }
  d.onpointerdown = (ev) => {
    const el = hit(ev),
      n = current(),
      resize = (ev.target as HTMLElement).dataset.ui === 'resize'
    if (pan || space) return panStart(ev)
    if (
      !n ||
      n.locked ||
      (!resize &&
        (!el ||
          el.dataset.node !== n.id ||
          resolved(p, n, width).position !== 'absolute' ||
          el.isContentEditable))
    )
      return
    ev.preventDefault()
    const target = find(n.id)!,
      box = target.getBoundingClientRect(),
      sx = target.offsetLeft,
      sy = target.offsetTop
    let values: Values = {}
    const snap = (v: number) => (ev.altKey ? Math.round(v) : Math.round(v / 8) * 8)
    const parent = (target.offsetParent as HTMLElement) || d.body
    const siblings = [...target.parentElement!.children].filter(
      (x) => x !== target && x.hasAttribute('data-node'),
    ) as HTMLElement[]
    const align = (v: number, horizontal: boolean) => {
      if (ev.altKey || resize) return snap(v)
      const size = horizontal ? box.width : box.height
      const span = horizontal ? parent.clientWidth : parent.clientHeight
      const lines = [
        0,
        span / 2,
        span,
        ...siblings.flatMap((el) => {
          const start = horizontal ? el.offsetLeft : el.offsetTop,
            len = horizontal ? el.offsetWidth : el.offsetHeight
          return [start, start + len / 2, start + len]
        }),
      ]
      for (const line of lines)
        for (const edge of [0, size / 2, size])
          if (Math.abs(v + edge - line) < 6) {
            const guide = d.createElement('div')
            guide.dataset.guide = 'true'
            const b = parent.getBoundingClientRect()
            guide.style.cssText =
              'position:fixed;pointer-events:none;z-index:2147483647;background:#2088ff;' +
              (horizontal
                ? 'top:0;bottom:0;width:1px;left:' + (b.left + line) + 'px'
                : 'left:0;right:0;height:1px;top:' + (b.top + line) + 'px')
            d.body.append(guide)
            return line - edge
          }
      return snap(v)
    }
    d.onpointermove = (m) => {
      const dx = m.clientX - ev.clientX,
        dy = m.clientY - ev.clientY
      d.querySelectorAll('[data-guide]').forEach((x) => x.remove())
      values = resize
        ? {
            width: Math.max(16, snap(box.width + dx)) + 'px',
            height: Math.max(16, snap(box.height + dy)) + 'px',
          }
        : { left: align(sx + dx, true) + 'px', top: align(sy + dy, false) + 'px' }
      Object.assign(target.style, values)
      mark()
    }
    d.onpointerup = () => {
      d.onpointermove = null
      d.onpointerup = null
      if (Object.keys(values).length) mutate(() => Object.assign(styleOf(n), values))
    }
  }
}
function menu(x: number, y: number) {
  const m = $('menu')
  m.hidden = false
  m.innerHTML = [
    'Copy',
    'Paste',
    'Duplicate',
    'Group',
    'Ungroup',
    'Up',
    'Down',
    'Front',
    'Back',
    'Component',
    'Delete',
  ]
    .map((a) => btn(a))
    .join('')
  m.style.left = Math.max(0, Math.min(x, innerWidth - 190)) + 'px'
  m.style.top = Math.max(0, Math.min(y, innerHeight - m.offsetHeight - 10)) + 'px'
}
function panStart(ev: PointerEvent) {
  ev.preventDefault()
  const sc = $('scroll'),
    el = ev.target as HTMLElement
  el.setPointerCapture(ev.pointerId)
  const x = sc.scrollLeft,
    y = sc.scrollTop
  el.onpointermove = (m) => {
    sc.scrollLeft = x + (ev.screenX - m.screenX)
    sc.scrollTop = y + (ev.screenY - m.screenY)
  }
  el.onpointerup = () => {
    el.onpointermove = null
    el.onpointerup = null
  }
}
function keys(ev: KeyboardEvent) {
  const t = ev.target as HTMLElement,
    key = ev.key.toLowerCase(),
    mod = ev.ctrlKey || ev.metaKey
  if (mod && key === 's') {
    ev.preventDefault()
    void persist()
    return
  }
  if (modal.open || t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName)) return
  if (key === 'escape') {
    if (preview) void run('Preview')
    else {
      select('')
      $('menu').hidden = true
    }
    return
  }
  if (preview) return
  if (key === ' ') {
    space = true
    ev.preventDefault()
    return
  }
  const a = mod
    ? (
        {
          z: ev.shiftKey ? 'Redo' : 'Undo',
          y: 'Redo',
          c: 'Copy',
          v: 'Paste',
          g: ev.shiftKey ? 'Ungroup' : 'Group',
          d: 'Duplicate',
          a: 'All',
        } as Values
      )[key]
    : key === 'delete' || key === 'backspace'
      ? 'Delete'
      : ''
  if (a) {
    ev.preventDefault()
    void run(a).catch(fail)
    return
  }
  const n = current()
  if (n && key.startsWith('arrow') && !n.locked) {
    ev.preventDefault()
    const step = (ev.shiftKey ? 10 : 1) * (['arrowleft', 'arrowup'].includes(key) ? -1 : 1)
    if (resolved(p, n, width).position === 'absolute') {
      const x = ['arrowleft', 'arrowright'].includes(key)
      mutate(
        () =>
          (styleOf(n)[x ? 'left' : 'top'] =
            (x ? find(n.id)!.offsetLeft : find(n.id)!.offsetTop) + step + 'px'),
        'move',
      )
    } else void run(step > 0 ? 'Down' : 'Up')
  }
}
function gradient() {
  const val = (id: string) => $<HTMLInputElement>(id).value,
    t = val('gradType')
  return (
    t +
    '-gradient(' +
    (t === 'radial' ? '' : (t === 'conic' ? 'from ' : '') + val('angle') + 'deg,') +
    val('start') +
    ',' +
    val('end') +
    ')'
  )
}
function setField(el: HTMLInputElement) {
  const [group, key] = el.dataset.field!.split(':'),
    v = el.value
  const n = current()
  if (group === 'page' && key === 'slug' && !/^[a-z0-9-]+$/.test(v)) {
    el.setAttribute('aria-invalid', 'true')
    return
  }
  if (group === 'style' && v && key !== 'photo' && key !== 'src' && !CSS.supports(key, v)) {
    el.setAttribute('aria-invalid', 'true')
    return
  }
  el.removeAttribute('aria-invalid')
  mutate(
    () => {
      if (group === 'style' || group === 'props') {
        for (const item of roots())
          if (!item.locked) {
            const obj = group === 'style' ? styleOf(item) : item.props
            if (!v && group === 'style') delete obj[key]
            else obj[key] = v
          }
      } else if (group === 'node' && n) n.name = v
      else if (group === 'page') Object.assign(pg, { [key]: v })
      else if (group === 'project') p.name = v
      else if (group === 'tokens' || group === 'settings') p[group][key] = v
      else if (group === 'asset') {
        const asset = p.assets.find((x) => x.id === key)
        if (asset) Object.assign(asset, { [el.dataset.field!.split(':')[2]]: v })
      }
    },
    (n?.id || pg.id) + el.dataset.field,
    true,
  )
  el.closest('label')
    ?.querySelectorAll('input')
    .forEach((other) => {
      if (other !== el) other.value = v
    })
}
function moveLayer(n: Block, a: string) {
  const { list, index } = locate(pg.blocks, n.id)!
  list.splice(index, 1)
  list.splice(
    a === 'Front' ? list.length : a === 'Back' ? 0 : Math.max(0, index + (a === 'Up' ? -1 : 1)),
    0,
    n,
  )
}
function remove(n: Block) {
  const pos = locate(pg.blocks, n.id)
  if (pos) pos.list.splice(pos.index, 1)
}
async function run(action: string) {
  const [a, key] = action.split(':'),
    n = current(),
    items = roots()
  $('menu').hidden = true
  if (a === 'Close') {
    modal.close()
    return
  }
  if (a === 'Preview') {
    preview = !preview
    document.body.classList.toggle('preview', preview)
    if (!preview) {
      const next = document.createElement('iframe')
      next.id = 'frame'
      next.title = 'Design canvas'
      next.setAttribute('sandbox', 'allow-same-origin')
      frame.replaceWith(next)
      frame = next
      draw()
      return
    }
    draw()
    return
  }
  if (a === 'Theme') {
    document.body.classList.toggle('light')
    return
  }
  if (a === 'Fullscreen') {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
    return
  }
  if (a === 'Left' || a === 'Right') {
    document.body.classList.toggle('hide' + a[0])
    if (small()) document.body.classList.add(a === 'Left' ? 'hideR' : 'hideL')
    return
  }
  if (a === 'tab') {
    tab = key
    query = ''
    document.body.classList.remove('hideL')
    if (small()) document.body.classList.add('hideR')
    left()
    $('library').scrollTop = 0
    return
  }
  if (a === 'Fit' || a === 'In' || a === 'Out') {
    zoom = a === 'Fit' ? 0 : Math.min(3, Math.max(0.15, scale + (a === 'In' ? 0.1 : -0.1)))
    toolbar()
    fit()
    return
  }
  if (a === 'width') {
    width = Number(key)
    bp = width === Math.max(...p.breaks) ? 0 : width
    fit()
    draw()
    return
  }
  if (a === 'Save') {
    await persist()
    return
  }
  if (a === 'Projects') {
    const list = await projects()
    popup(
      'Local projects',
      `<div class="stack">${btn('New', 'Blank project', 'Elements', 'primary')}${btn('Clone', 'Duplicate current project', 'Duplicate')}${btn('Rename', 'Rename project')}${btn('Snapshot', 'Save snapshot', 'History')}${btn('Restore', 'Restore snapshot')}${btn('Import', 'Import JSON')}<div class="line"></div>${list.map((x) => btn('open:' + x.id, x.id === p.id ? p.name : x.name, 'Projects', x.id === p.id ? 'active' : '')).join('')}</div>`,
    )
    return
  }
  if (['New', 'Clone', 'open'].includes(a)) {
    await persist()
    const next =
      a === 'New'
        ? project()
        : a === 'Clone'
          ? { ...structuredClone(p), name: p.name + ' copy', id: uid() }
          : await get<Project>('projects', key)
    await load(next)
    return
  }
  if (a === 'Rename') {
    const value = prompt('Project name', p.name)
    if (value) mutate(() => (p.name = value))
    modal.close()
    return
  }
  if (a === 'Snapshot') {
    await put(
      'snapshots',
      p.id,
      [structuredClone(p), ...((await get<Project[]>('snapshots', p.id)) || [])].slice(0, 12),
    )
    modal.close()
    notify('Local snapshot saved')
    return
  }
  if (a === 'Restore' || a === 'snap') {
    const snapshots = (await get<Project[]>('snapshots', p.id)) || []
    if (a === 'Restore')
      popup(
        'Snapshots',
        snapshots
          .map((x, i) => btn('snap:' + i, i + 1 + ' · ' + x.name + ' · ' + x.pages.length + ' pages'))
          .join('') || 'No snapshots yet.',
      )
    else {
      const x = snapshots[Number(key)]
      await hydrate(x)
      modal.close()
      mutate(() => {
        p = x
        pg = p.pages[0]
        selected = []
      })
    }
    return
  }
  if (a === 'Shortcuts') {
    popup(
      'Keyboard shortcuts',
      '<p>Ctrl / ⌘ + Z · Undo<br>Shift + Ctrl / ⌘ + Z · Redo<br>Ctrl / ⌘ + S · Save<br>Ctrl / ⌘ + C / V / D · Copy, paste, duplicate<br>Ctrl / ⌘ + G · Group · Shift to ungroup<br>Ctrl / ⌘ + A · Select siblings<br>Shift + click · Multi-select<br>Arrows · Move or reorder<br>Space + drag · Pan<br>Alt + drag · Disable snapping<br>Delete · Remove<br>Escape · Clear selection</p>',
    )
    return
  }
  if (['Publish', 'Export', 'Download', 'Import', 'Deploy'].includes(a)) {
    await delivery(a, key)
    return
  }
  if (preview) return
  if (a === 'Grid' || a === 'Pan' || a === 'Ruler') {
    if (a === 'Pan') pan = !pan
    else if (a === 'Grid') grid = !grid
    else rulers = !rulers
    toolbar()
    mark()
    return
  }
  if (a === 'Undo' || a === 'Redo') {
    const next = history.step(p, a === 'Redo')
    if (next) {
      p = next
      pg = p.pages.find((x) => x.id === pg.id) || p.pages[0]
      selected = selected.filter((id) => locate(pg.blocks, id))
      dirty()
      draw()
    }
    return
  }
  if (a === 'Breakpoint') {
    if (!p.breaks.includes(width))
      mutate(() => {
        p.breaks.push(width)
        p.breaks.sort((x, y) => y - x)
        bp = width
      })
    else notify('This breakpoint already exists.')
    return
  }
  if (a === 'page') {
    pg = p.pages.find((x) => x.id === key)!
    selected = []
    draw()
    return
  }
  if (a === 'NewPage' || a === 'ClonePage') {
    const slug = prompt('Page slug · lowercase letters, digits and hyphens', 'page-' + (p.pages.length + 1))
    if (!slug) return
    if (!/^[a-z0-9-]+$/.test(slug) || p.pages.some((x) => x.slug === slug))
      return notify('Choose a unique, lowercase slug.')
    mutate(() => {
      pg =
        a === 'NewPage'
          ? page(slug)
          : { ...structuredClone(pg), id: uid(), slug, blocks: pg.blocks.map(fresh) }
      p.pages.push(pg)
      selected = []
    })
    return
  }
  if (a === 'fold') {
    if (folded.has(key)) folded.delete(key)
    else folded.add(key)
    left()
    return
  }
  if (a === 'lock' || a === 'hide') {
    const item = locate(pg.blocks, key)!.node
    mutate(() => {
      if (a === 'lock') item.locked = !item.locked
      else item.hidden = !item.hidden
    })
    return
  }
  if (a === 'select') {
    select(key)
    find(key)?.scrollIntoView({ block: 'nearest' })
    return
  }
  if (a === 'All') {
    selected = (n ? locate(pg.blocks, n.id)!.list : pg.blocks).map((x) => x.id)
    draw()
    return
  }
  if (a === 'symbol') {
    mutate(() => add(block('Icon', key)))
    return
  }
  if (a === 'add' || a === 'instance') {
    place(action, n?.id || '')
    if (small()) document.body.classList.add('hideL')
    find(selected[0])?.scrollIntoView({ block: 'nearest' })
    return
  }
  if (a === 'Copy' || a === 'Duplicate') clipboard = structuredClone(items)
  if (a === 'Copy') {
    notify('Copied ' + items.length + ' layers')
    return
  }
  if (a === 'Paste' || a === 'Duplicate') {
    if (!clipboard.length) return notify('Copy a layer first.')
    mutate(() => {
      const copies = clipboard.map(fresh)
      for (const copy of copies) add(copy, current(), a === 'Duplicate' ? 'after' : 'inside')
      selected = copies.map((x) => x.id)
    })
    return
  }
  if (['Fonts', 'font', 'Lottie', 'Palette', 'Crop', 'ApplyCrop'].includes(a)) {
    await art(a, key)
    return
  }
  if (['ImportComponent', 'componentFile', 'Source', 'Commit', 'CancelSource'].includes(a))
    return componentAction(a, key, n)
  if (a === 'RunAll') {
    flat(pg.blocks)
      .filter((x) => x.props.motion)
      .forEach(play)
    return
  }
  if (a === 'Stagger') {
    mutate(() =>
      flat(pg.blocks)
        .filter((x) => x.props.motion && !x.locked)
        .forEach((x, i) => (x.props.delay = String(i * 150))),
    )
    return
  }
  if (a === 'Token') {
    const name = prompt('Token name · lowercase letters')
    if (name && /^[a-z]+$/.test(name)) mutate(() => (p.tokens[name] = '#000000'))
    return
  }
  if (a === 'Upload') {
    $('upload').click()
    return
  }
  if (a === 'template' || a === 'asset' || a === 'section') {
    await insertExtra(a, key)
    return
  }
  if (!n) return notify('Select a layer first.')
  if (items.some((x) => x.locked)) return notify('Unlock this layer first.')
  if (a === 'Delete') {
    mutate(() => {
      items.forEach(remove)
      selected = []
    })
    return
  }
  if (['Up', 'Down', 'Front', 'Back'].includes(a)) {
    mutate(() => moveLayer(n, a))
    return
  }
  if (a === 'Group') {
    const loc = locate(pg.blocks, n.id)!
    if (!items.every((x) => loc.list.includes(x))) return notify('Select layers under the same parent.')
    mutate(() => {
      const list = loc.list.filter((x) => items.includes(x)),
        index = loc.list.indexOf(list[0])
      list.forEach(remove)
      const group = block('Container', '', {}, list)
      loc.list.splice(index, 0, group)
      selected = [group.id]
    })
    return
  }
  if (a === 'Ungroup' && n.children.length) {
    mutate(() => {
      const pos = locate(pg.blocks, n.id)!
      pos.list.splice(pos.index, 1, ...n.children)
      selected = n.children.map((x) => x.id)
    })
    return
  }
  if (a === 'Component') {
    if (n.children.some((c) => flat([c]).some((b) => b.master)))
      return notify('Detach nested instances first.')
    mutate(() => {
      const master = fresh(n)
      if (n.master) {
        const src = p.components.find((c) => c.id === n.master)!
        Object.assign(master, {
          master: undefined,
          children: src.children.map(fresh),
          style: { ...src.style, ...n.style },
          props: { ...src.props, ...n.props },
        })
      }
      if (n.master) master.name += ' variant'
      p.components.push(master)
      Object.assign(n, instance(master), { id: n.id })
      tab = 'Components'
    })
    return
  }
  if (a === 'Sync' || a === 'Detach') {
    const master = p.components.find((c) => c.id === n.master)!
    mutate(() => {
      const merged = mergeComponent(master, n)
      if (a === 'Sync') {
        Object.assign(master, merged, { name: n.name })
        n.style = {}
        n.props = {}
        n.rules = {}
      } else Object.assign(n, merged, { master: undefined, children: master.children.map(fresh) })
    })
    return
  }
  if (a === 'item') {
    mutate(() => {
      const list = (n.props.items || '').split(',').filter(Boolean)
      n.props.items = (list.includes(key) ? list.filter((x) => x !== key) : [...list, key]).join(',')
    })
    return
  }
  if (a === 'Rich') {
    richEdit(n)
    return
  }
  if (a === 'format') {
    $('rich').focus()
    document.execCommand(key)
    return
  }
  if (a === 'SaveRich') {
    mutate(() => (n.props.text = $('rich').innerHTML))
    modal.close()
    return
  }
  if (a === 'Play') {
    play(n)
    return
  }
  if (a === 'Gradient' || a === 'TextGradient') {
    popup(
      'Gradient',
      `<div class="stack"><select id="gradType"><option>linear</option><option>radial</option><option>conic</option></select><div id="gradView"></div><div class="row"><label class="grow"><span>Start</span><input id="start" type="color" value="#007aff"></label><label class="grow"><span>End</span><input id="end" type="color" value="#f5f5f7"></label></div><label><span>Angle</span><input id="angle" type="range" min="0" max="360" value="90"></label>${btn('gradient:' + a, 'Apply')}</div>`,
    )
    const view = () => ($('gradView').style.background = gradient())
    $('gradType').parentElement!.oninput = view
    view()
    return
  }
  mutate(() => {
    const s = styleOf(n)
    if (a === 'gradient') {
      s.background = gradient()
      if (key === 'TextGradient') {
        s['background-clip'] = 'text'
        s.color = 'transparent'
      }
      modal.close()
    }
    if (a === 'Glass') Object.assign(s, { background: '#f5f5f736', 'backdrop-filter': 'blur(16px)' })
    if (a === 'Circle') s['clip-path'] = 'circle(48%)'
    if (a === 'Pattern') s.background = 'radial-gradient(currentColor 1px, transparent 1px) 0 0/14px 14px'
    if (a === 'HideHere') {
      if (bp) s.display = 'none'
      else notify('Select a smaller breakpoint first.')
    }
    if (a === 'Reset') {
      if (bp) delete n.rules[bp]
      else notify('Select a smaller breakpoint first.')
    }
    if (a === 'Clear') {
      n.style = {}
      n.rules = {}
    }
  })
}
document.onclick = (ev) => {
  const el = (ev.target as HTMLElement).closest<HTMLElement>('[data-act]')
  if (el) {
    const action = el.dataset.act!
    if (ev.shiftKey && action.startsWith('select:')) select(action.split(':')[1], true)
    else void run(action).catch(fail)
  } else $('menu').hidden = true
}
document.oninput = (ev) => {
  const el = ev.target as HTMLInputElement
  if (el.id === 'query') {
    query = el.value
    $('results').innerHTML = contents()
  }
  if (el.dataset.slide) {
    const input = $('inspector').querySelector<HTMLInputElement>(
      '[data-field="style:' + el.dataset.slide + '"]',
    )!
    input.value = el.value + el.dataset.unit
    setField(input)
  }
  if (el.dataset.time) {
    const id = el.closest<HTMLElement>('[data-id]')!.dataset.id!,
      n = locate(pg.blocks, id)?.node
    if (n && !n.locked) mutate(() => (n.props[el.dataset.time!] = el.value), id + el.dataset.time, true)
  }
  if (el.dataset.field) {
    setField(el)
    // a color has a swatch and a text box, which follow each other
    for (const twin of el.closest('label')?.querySelectorAll<HTMLInputElement>('input[data-field]') || [])
      if (twin !== el && (twin.type !== 'color' || /^#[a-f0-9]{6}$/i.test(el.value))) twin.value = el.value
  }
}
;(window as any).stakColors = () => JSON.stringify([p.tokens, p.pages]).match(/#[0-9a-f]{6}\b/gi) || []
document.onchange = (ev) => {
  const el = ev.target as HTMLInputElement
  if (el.dataset.time) {
    left()
    right()
  }
  if (el.id === 'vw' || el.id === 'vh') {
    if (el.validity.valid && el.value) {
      if (el.id === 'vw') {
        width = +el.value
        bp = p.breaks.includes(width) && width < Math.max(...p.breaks) ? width : 0
      } else height = +el.value
      draw()
    }
  }
  if (el.id === 'upload' && el.files) {
    void upload(el.files).catch(fail)
  }
  if (el.dataset.field) {
    const v = el.dataset.field
    if (v === 'project:name') document.querySelector('.name')!.textContent = p.name
    if (v === 'node:name' && tab === 'Layers') left()
  }
}
document.onpointerdown = (ev) => {
  const el = ev.target as HTMLElement,
    side = el.dataset.side
  if (side) {
    el.setPointerCapture(ev.pointerId)
    el.onpointermove = (m) =>
      document.body.style.setProperty(
        '--' + side,
        Math.max(220, Math.min(innerWidth * 0.4, side === 'left' ? m.clientX : innerWidth - m.clientX)) +
          'px',
      )
    el.onpointerup = () => (el.onpointermove = null)
  } else if (el.id === 'scroll') panStart(ev)
}
hook(document)
document.onkeyup = (ev) => {
  if (ev.key === ' ') space = false
}
window.onblur = () => (space = false)
if (small()) document.body.classList.add('hideL', 'hideR')
matchMedia('(max-width:850px)').addEventListener('change', (ev) => {
  for (const panel of ['hideL', 'hideR']) document.body.classList.toggle(panel, ev.matches)
})
async function start() {
  const id = await get<string>('prefs', 'last')
  if (id) await load(await get<Project>('projects', id))
  else {
    try {
      await insertExtra('template', '0')
      p.name = 'Burn Unit'
    } catch (err) {
      fail(err)
    }
    history = new History()
    draw()
    await persist()
  }
}

function extendedTab(match: (s: string) => boolean) {
  if (tab === 'Templates')
    return (
      '<p class="note">Apply to this page. Undo restores the previous layout.</p><div class="stack">' +
      templates
        .map(([category, title, , bg, ink], i) =>
          match(category + ' ' + title)
            ? `<button class="sample" data-act="template:${i}" style="color:${ink};background:${bg}">${e(title)}</button><small>${category}</small>`
            : '',
        )
        .join('') +
      '</div>'
    )
  if (tab === 'Sections')
    return (
      '<div class="stack">' +
      [
        'Navigation',
        'Hero',
        'Portfolio',
        'Service',
        'Pricing',
        'Timeline',
        'Quote',
        'Contact',
        'Footer',
        'FAQ',
        'Comparison',
        'Fullscreen',
      ]
        .map((k) => btn('section:' + k, k, 'Sections', 'secondary'))
        .join('') +
      '</div>'
    )
  if (tab === 'Media') {
    const data = JSON.stringify([p.pages, p.components])
    return (
      btn('Upload', 'Upload media', 'Elements', 'primary') +
      '<p class="note">Drop images, video or web fonts here. Up to 40 MB per file.</p>' +
      p.assets
        .filter((x) => match(x.name + ' ' + x.folder))
        .sort((a, b) => a.folder.localeCompare(b.folder))
        .map(
          (x) =>
            `<div class="stack"><button class="tile" data-act="asset:${x.id}">${x.mime.startsWith('image/') ? '<img loading="lazy" alt="" src="' + e(urls.get(x.id)) + '">' : icon(x.mime.startsWith('font') ? 'Type' : 'Video')}${e(x.name)}</button><small>${e(x.folder || 'Unfiled')} · ${data.split(x.id).length - 1} uses</small>${section('Asset details', field('asset:' + x.id + ':name', 'File name', x.name) + field('asset:' + x.id + ':folder', 'Folder', x.folder) + field('asset:' + x.id + ':alt', 'Default alt text', x.alt) + (x.mime.startsWith('image/') ? btn('Palette:' + x.id, 'Extract palette', 'Styles') : ''))}</div>`,
        )
        .join('')
    )
  }
  return audit()
}
async function upload(files: FileList) {
  const incoming = Array.from(files),
    owner = p
  if (preview) return
  const media = await Promise.all(incoming.map(ingest))
  $<HTMLInputElement>('upload').value = ''
  if (p !== owner) return
  mutate(() => {
    for (const x of media) if (!p.assets.some((a) => a.hash === x.hash)) p.assets.push(x)
    const n = current()
    if (n && !n.locked) {
      if (n.props.items !== undefined)
        n.props.items = [
          ...new Set([
            ...n.props.items.split(','),
            ...media.filter((x) => x.mime.startsWith('image')).map((x) => x.id),
          ]),
        ]
          .filter(Boolean)
          .join(',')
      else if (
        ['Image', 'Reveal', 'Masked image', 'Video', 'Video background'].includes(n.kind) &&
        media[0].mime.startsWith(n.kind.startsWith('Video') ? 'video' : 'image')
      )
        n.props.src = media[0].id
    }
    tab = 'Media'
    query = ''
  })
  notify('Media ready · ' + media.length + ' files processed')
}
async function insertExtra(a: string, key: string) {
  if (a === 'template') {
    const owner = p,
      target = pg
    const { files, tokens, blocks, title, subtitle } = await starter(p, Number(key))
    if (owner !== p || target !== pg) return
    mutate(() => {
      for (const f of files) if (!p.assets.some((x) => x.id === f.id)) p.assets.push(f)
      Object.assign(p.tokens, tokens)
      pg.blocks = blocks
      pg.title = title
      pg.description = subtitle
      selected = []
    })
  } else if (a === 'section')
    mutate(() => {
      selected = []
      add(block(key))
    })
  else {
    const asset = p.assets.find((x) => x.id === key)!,
      n = current()
    mutate(() => {
      if (n?.locked) return
      if (asset.mime.startsWith('font')) {
        if (n) styleOf(n)['font-family'] = key
        else p.tokens.heading = key
        return
      }
      if (n && n.props.items !== undefined) {
        n.props.items = [n.props.items, key].filter(Boolean).join(',')
        return
      }
      if (n && ['Image', 'Masked image', 'Reveal', 'Video', 'Video background'].includes(n.kind)) {
        n.props.src = key
        return
      }
      const b = block(asset.mime.startsWith('video') ? 'Video' : 'Image')
      b.props.src = key
      add(b)
    })
  }
}
function audit() {
  const nodes = flat(pg.blocks),
    issues: string[] = []
  if (!pg.title.trim()) issues.push('Add a page title.')
  if (!pg.description) issues.push('Write a meta description.')
  if (!pg.image) issues.push('Set a social image URL.')
  if (!p.settings.base) issues.push('Set the site URL in Settings for canonical links and the sitemap.')
  if (nodes.filter((n) => n.props.tag === 'h1').length !== 1) issues.push('Use one H1 for the page title.')
  let level = 0
  for (const n of nodes) {
    const a = n.props
    if (a.tag) {
      const next = Number(a.tag[1])
      if (next > level + 1) issues.push(n.name + ' skips a heading level.')
      level = next
    }
    if (
      ['Image', 'Reveal', 'Masked image'].includes(n.kind) &&
      !(a.alt || p.assets.find((x) => x.id === a.src)?.alt)
    )
      issues.push(n.name + ' needs alt text or confirmation it is decorative.')
    if (['Contact', 'Newsletter'].includes(n.kind) && !a.endpoint?.startsWith('https://'))
      issues.push(n.name + ' needs a secure form endpoint.')
    if (a.href?.startsWith('#') && !nodes.some((x) => x.props.anchor === a.href.slice(1)))
      issues.push('Missing target ' + a.href)
    const el = find(n.id)
    if (!el || !el.innerText || n.children.length) continue
    const computed = (x: Element) => doc().defaultView!.getComputedStyle(x)
    const lum = (v: string) =>
      v
        .match(/\d+/g)!
        .slice(0, 3)
        .reduce((sum, c, i) => {
          const x = +c / 255
          return sum + [0.2126, 0.7152, 0.0722][i] * (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)
        }, 0.05)
    let bg: HTMLElement | null = el
    while (bg && computed(bg).backgroundColor === 'rgba(0, 0, 0, 0)') bg = bg.parentElement
    if (bg) {
      const s = computed(el),
        ratio = lum(s.color) / lum(computed(bg).backgroundColor)
      if (Math.max(ratio, 1 / ratio) < (parseFloat(s.fontSize) >= 24 ? 3 : 4.5))
        issues.push(n.name + ' has low contrast.')
    }
  }
  return (
    '<p class="note">Current page · ' +
    issues.length +
    ' suggestions</p>' +
    issues.map((x) => '<p class="note">• ' + e(x) + '</p>').join('') +
    '<p class="note">Check images, overlays and keyboard flow manually.</p>' +
    btn('tab:Pages', 'Edit metadata', 'Pages') +
    btn('tab:Settings', 'Site settings', 'Settings')
  )
}
function play(n: Block) {
  const el = find(n.id)
  if (!el || !n.props.motion) return notify('Choose an animation first.')
  animateBlock(el, n.props, true)
}
function showPreview() {
  frame.setAttribute('sandbox', 'allow-scripts')
  frame.srcdoc = html(p, pg, true)
}
window.addEventListener('message', (ev) => {
  if (!preview || ev.source !== frame.contentWindow) return
  const next = p.pages.find((x) => x.slug === ev.data?.stakPage)
  if (next) {
    pg = next
    selected = []
    toolbar()
    showPreview()
  }
})
function download(name: string, data: Blob) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(data)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 60000)
}
async function delivery(a: string, key: string) {
  if (a === 'Import') {
    importingComponent = false
    $('import').click()
    return
  }
  if (a === 'Export') {
    popup(
      'Export project',
      `<div class="stack">${btn('Download:html', 'Standalone HTML', 'Download', 'secondary')}${btn('Download:zip', 'Website ZIP · HTML, CSS, JS & media', 'Download', 'secondary')}${btn('Download:json', 'Editable project JSON', 'Download', 'secondary')}</div><p class="note">HTML opens on the current page. ZIP includes every page and generates a sitemap when the site URL is set. Both formats work offline with local assets.</p>`,
    )
    return
  }
  if (a === 'Publish') {
    popup(
      'Publish a static site',
      `<p class="note">No hosting is connected. Upload the extracted ZIP to your static host or send the complete archive to your own HTTPS deployment endpoint. The endpoint must accept a ZIP by POST and allow this origin.</p><div class="stack">${btn('Download:zip', 'Download site ZIP', 'Download', 'primary')}<input id="endpoint" type="url" aria-label="Deployment endpoint" placeholder="https://…"><label><input id="consent" type="checkbox"> Send this site and its media to that endpoint</label>${btn('Deploy', 'Send archive', 'Publish', 'secondary')}<p id="response" role="status"></p></div>`,
    )
    return
  }
  try {
    if (a === 'Deploy') {
      const endpoint = new URL($<HTMLInputElement>('endpoint').value)
      if (endpoint.protocol !== 'https:' || !$<HTMLInputElement>('consent').checked)
        throw Error('Provide an HTTPS URL and confirm the upload.')
      const report = $('response')
      report.textContent = 'Sending archive…'
      const res = await fetch(endpoint, {
        method: 'POST',
        body: await archive(p),
        credentials: 'omit',
        redirect: 'error',
      })
      report.textContent = res.ok
        ? 'Endpoint accepted the ZIP (HTTP ' + res.status + '). Check your host for deployment status.'
        : 'Upload rejected (HTTP ' + res.status + ').'
      return
    }
    if (key !== 'json') verify(p)
    const data =
      key === 'zip'
        ? await archive(p)
        : key === 'json'
          ? new Blob([json(p)], { type: 'application/json' })
          : new Blob([html(p, pg)], { type: 'text/html' })
    download((key === 'html' ? pg.slug : 'stak-site') + '.' + key, data)
    modal.close()
  } catch (err) {
    const el = $('response') || modal.appendChild(document.createElement('p'))
    el.textContent = String(err)
  }
}
$<HTMLInputElement>('import').onchange = async (ev) => {
  const input = ev.target as HTMLInputElement
  if (!input.files?.length) return
  try {
    const data = await readProject(input.files[0])
    if (importingComponent) {
      importingComponent = false
      const c = data.components[0]
      if (!c) throw Error('Choose a component file.')
      mutate(() => {
        for (const x of data.assets) if (!p.assets.some((y) => y.id === x.id)) p.assets.push(x)
        p.components.push(fresh(c))
        tab = 'Components'
      })
      return
    }
    await persist()
    await load(data)
  } catch (err) {
    modal.appendChild(document.createElement('p')).textContent = String(err)
  } finally {
    input.value = ''
  }
}
$<HTMLInputElement>('lottie').onchange = async (e) => {
  const input = e.target as HTMLInputElement,
    n = current()
  if (!input.files?.length || !n || n.kind !== 'Lottie') return
  try {
    const data = vector(await input.files[0].text())
    mutate(() => (n.props.animation = data))
  } catch (err) {
    fail(err)
  } finally {
    input.value = ''
  }
}
async function art(a: string, key: string) {
  const n = current()
  if (a === 'Lottie') {
    $('lottie').click()
    return
  }
  if (a === 'Fonts') {
    popup(
      'Google Fonts',
      `<p class="note">Variable fonts · Latin · bundled for offline use</p><div class="stack">${Object.entries(
        fontNames,
      )
        .map(
          ([id, name]) =>
            `<button data-act="font:${id}" class="sample" style="font-family:${id}">${name}</button>`,
        )
        .join('')}</div>`,
    )
    for (const name of Object.keys(fontNames)) {
      const font = await new FontFace(name, 'url(/' + name + '.woff2)').load()
      document.fonts.add(font)
    }
    return
  }
  if (a === 'font') {
    const r = await fetch('/' + key + '.woff2')
    if (!r.ok) throw Error('Font could not be loaded.')
    const asset = await ingest(new File([await r.blob()], fontNames[key]))
    asset.license = key
    asset.folder = 'Google Fonts'
    mutate(() => {
      if (!p.assets.some((x) => x.id === asset.id)) p.assets.push(asset)
      if (n) styleOf(n)['font-family'] = asset.id
      else p.tokens.heading = asset.id
    })
    modal.close()
    return
  }
  if (a === 'Palette' || a === 'Crop') {
    const id = key || n?.props.src
    if (!id || !cache.has(id)) return notify('Choose an image first.')
    const img = new Image()
    img.src = cache.get(id)!
    await img.decode()
    if (a === 'Palette') {
      const c = document.createElement('canvas')
      c.width = c.height = 64
      const ctx = c.getContext('2d')!
      ctx.drawImage(img, 0, 0, 64, 64)
      const data = ctx.getImageData(0, 0, 64, 64).data,
        count = new Map<string, number>()
      for (let i = 0; i < data.length; i += 4)
        if (data[i + 3] > 128) {
          const color =
            '#' +
            Array.from(data.slice(i, i + 3))
              .map((v) => (Math.floor(v / 32) * 32 + 16).toString(16))
              .join('')
          count.set(color, (count.get(color) || 0) + 1)
        }
      const colors = [...count].sort((a, b) => b[1] - a[1]).slice(0, 6)
      mutate(() => {
        colors.forEach(([v], i) => (p.tokens['swatch' + 'abcdef'[i]] = v))
        tab = 'Styles'
      })
      return
    }
    popup(
      'Crop & focal point',
      `<div class="stack"><p class="note">Click the image to set the focal point.</p><div id="cropBox"><img id="cropImage" alt="Crop preview"></div><select id="ratio" aria-label="Crop ratio">${options(['1/1', '4/3', '3/4', '16/9', '9/16'], '4/3')}</select>${btn('ApplyCrop', 'Apply crop', '', 'primary')}</div>`,
    )
    const view = $<HTMLImageElement>('cropImage')
    view.src = img.src
    view.style.cssText =
      'width:100%;aspect-ratio:4/3;object-fit:cover;cursor:crosshair;max-height:52vh;object-position:50% 50%'
    $('ratio').onchange = () => (view.style.aspectRatio = $<HTMLSelectElement>('ratio').value)
    view.onclick = (ev) =>
      (view.style.objectPosition =
        Math.round((100 * ev.offsetX) / view.width) +
        '% ' +
        Math.round((100 * ev.offsetY) / view.height) +
        '%')
    return
  }
  if (a === 'ApplyCrop' && n) {
    const view = $('cropImage')
    mutate(() =>
      Object.assign(styleOf(n), {
        'aspect-ratio': view.style.aspectRatio,
        'object-position': view.style.objectPosition,
        'object-fit': 'cover',
        height: 'auto',
      }),
    )
    modal.close()
  }
}
let importingComponent = false
function mergeComponent(master: Block, n: Block) {
  const rules = structuredClone(master.rules)
  for (const [k, v] of Object.entries(n.rules)) rules[k] = { ...rules[k], ...v }
  return { props: { ...master.props, ...n.props }, style: { ...master.style, ...n.style }, rules }
}
function componentAction(a: string, key: string, n?: Block) {
  if (a === 'ImportComponent') {
    importingComponent = true
    $('import').click()
    return
  }
  if (a === 'componentFile') {
    const master = p.components.find((c) => c.id === key)!
    const data = project(master.name)
    data.components = [master]
    data.tokens = p.tokens
    data.breaks = p.breaks
    const used = JSON.stringify(master)
    data.assets = p.assets.filter((x) => used.includes(x.id))
    download('component.json', new Blob([json(data)], { type: 'application/json' }))
    return
  }
  if (!n || n.locked) return
  const master = p.components.find((c) => c.id === (n.master || n.source))
  if (!master) return notify('Master missing.')
  if (a === 'Commit' && flat(n.children).some((x) => x.master || x.source))
    return notify('Detach nested instances first.')
  mutate(() => {
    if (a === 'Source') {
      const original = n.id
      Object.assign(n, fresh(master), { id: original, master: undefined, source: master.id })
    } else {
      if (a === 'Commit') Object.assign(master, fresh(n), { id: master.id, source: undefined })
      Object.assign(n, instance(master), { id: n.id, source: undefined })
    }
  })
}
function timeline() {
  const animated = flat(pg.blocks).filter((n) => n.props.motion)
  const length = Math.max(
    1000,
    ...animated.map((n) => Number(n.props.delay || 0) + Number(n.props.duration || 700)),
  )
  const tracks = animated
    .map((n) => {
      const start = Number(n.props.delay || 0),
        duration = Number(n.props.duration || 700)
      return `<div class="track" data-id="${n.id}">${btn('select:' + n.id, n.name, '', 'grow cut')}<small>${e(n.props.motion)} · ${e(n.props.trigger || 'Load')}</small>
 <div class="timeline"><div style="width:${(duration / length) * 100}%;margin-left:${(start / length) * 100}%"></div></div>
 <label>Start · ${start}ms<input type="range" min="0" max="5000" step="50" value="${start}" data-time="delay"></label>
 <label>Length · ${duration}ms<input type="range" min="100" max="5000" step="50" value="${duration}" data-time="duration"></label></div>`
    })
    .join('')
  return tracks
    ? btn('RunAll', 'Play sequence', 'Preview', 'primary') + btn('Stagger', 'Stagger 150ms') + tracks
    : '<p class="note">Select a layer and choose an animation in Interactions. Animated layers appear here.</p>'
}
function richEdit(n: Block) {
  popup(
    'Edit rich text',
    `<div class="row">${['Bold', 'Italic', 'Underline', 'InsertUnorderedList'].map((cmd, i) => btn('format:' + cmd, ['Bold', 'Italic', 'Underline', 'List'][i])).join('')}</div><div id="rich" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Formatted text"></div>${btn('SaveRich', 'Apply', '', 'primary')}`,
  )
  const el = $('rich')
  el.innerHTML = find(n.id)?.innerHTML || ''
  el.onpaste = (ev) => {
    ev.preventDefault()
    document.execCommand('insertText', false, ev.clipboardData?.getData('text/plain') || '')
  }
  el.ondrop = (ev) => ev.preventDefault()
  modal
    .querySelectorAll<HTMLButtonElement>('[data-act^="format:"]')
    .forEach((b) => (b.onmousedown = (ev) => ev.preventDefault()))
  el.focus()
}

void start().catch(fail)
