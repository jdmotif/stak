// Both functions are dependency-free so the exporter can embed them directly.
export function animateBlock(el: HTMLElement, a: Record<string, string>, force = false) {
  const win = el.ownerDocument.defaultView!
  if (win.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const fx = a.motion
  const start: Record<string, Keyframe> = {
    'Fade in': { opacity: 0 },
    'Fade out': { opacity: 1 },
    'Slide up': { opacity: 0, transform: 'translateY(45px)' },
    'Slide left': { opacity: 0, transform: 'translateX(64px)' },
    Scale: { transform: 'scale(.7)' },
    Rotate: { transform: 'rotate(-25deg)' },
    Blur: { filter: 'blur(18px)', opacity: 0 },
    Reveal: { clipPath: 'inset(0 100% 0 0)' },
    Parallax: { transform: 'translateY(-40px)' },
    Magnetic: { transform: 'scale(.9)' },
  }
  const from = start[fx] || start['Fade in'],
    to: Keyframe = {}
  if ('opacity' in from) to.opacity = fx === 'Fade out' ? 0 : 1
  if ('filter' in from) to.filter = 'blur(0px)'
  if ('clipPath' in from) to.clipPath = 'inset(0 0 0 0)'
  if ('transform' in from || a.from || a.to)
    to.transform = a.to || (fx === 'Parallax' ? 'translateY(40px)' : 'none')
  if (a.from) from.transform = a.from
  const run = () =>
    el.animate([from, to], {
      duration: Math.min(60000, Math.max(1, Number(a.duration) || 700)),
      easing: a.ease || 'ease-out',
      delay: Number(a.delay) || 0,
      fill: 'both',
      iterations: force || !['alternate', 'loop'].includes(a.repeat) ? 1 : Infinity,
      direction: a.repeat === 'alternate' ? 'alternate' : 'normal',
    })
  if (force) return run()
  if (fx === 'Magnetic') {
    el.addEventListener('pointermove', (ev) => {
      const b = el.getBoundingClientRect()
      el.style.translate =
        (ev.clientX - b.left - b.width / 2) * 0.25 + 'px ' + (ev.clientY - b.top - b.height / 2) * 0.25 + 'px'
    })
    el.addEventListener('pointerleave', () => (el.style.translate = ''))
    return
  }
  if (fx === 'Parallax' || a.trigger === 'Scroll progress' || a.trigger === 'Scroll') {
    const animation = run()
    animation.pause()
    if (a.trigger === 'Scroll' && fx !== 'Parallax') {
      const observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          animation.play()
          observer.disconnect()
        }
      })
      observer.observe(el)
    } else {
      const tick = () => {
        const r = el.getBoundingClientRect(),
          start = Number(a.start || 0) / 100,
          end = Number(a.end || 100) / 100
        animation.currentTime =
          (Number(a.delay) || 0) +
          (Number(a.duration) || 700) *
            Math.min(
              1,
              Math.max(
                0,
                ((win.innerHeight - r.top) / (win.innerHeight + r.height) - start) /
                  Math.max(0.01, end - start),
              ),
            )
      }
      win.addEventListener('scroll', tick, { passive: true })
      tick()
    }
  } else if (a.trigger === 'Hover' || a.trigger === 'Click') {
    let animation: Animation | undefined
    el.addEventListener(a.trigger === 'Hover' ? 'pointerenter' : 'click', () => {
      animation?.cancel()
      animation = run()
    })
    if (a.trigger === 'Hover') el.addEventListener('pointerleave', () => animation?.reverse())
  } else run()
}
export function runtime(animate: typeof animateBlock) {
  document.querySelectorAll<HTMLElement>('[data-fx]').forEach((x) => {
    try {
      animate(x, JSON.parse(x.dataset.fx!))
    } catch {}
  })
  document.querySelectorAll<HTMLVideoElement>('video.movie').forEach((v) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      v.autoplay = false
      v.pause()
    }
  })
  document.querySelectorAll<HTMLElement>('[data-toggle]').forEach((el) => {
    el.onkeydown = (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault()
        el.click()
      }
    }
    el.onclick = (ev) => {
      ev.preventDefault()
      const target = document.getElementById(el.dataset.toggle!)
      if (target) {
        target.hidden = !target.hidden
        el.setAttribute('aria-expanded', String(!target.hidden))
      }
    }
  })
  document.querySelectorAll<HTMLInputElement>('.compare input').forEach((range) => {
    range.oninput = () => {
      const img = range.parentElement!.querySelectorAll('img')[1]
      if (img) img.style.clipPath = 'inset(0 ' + (100 - Number(range.value)) + '% 0 0)'
    }
  })
  document.querySelectorAll<HTMLButtonElement>('[data-dir]').forEach(
    (b) =>
      (b.onclick = () => {
        const r = b.parentElement!.querySelector('.reel')!
        r.scrollBy({
          left: Number(b.dataset.dir) * (r.clientWidth * 0.75 + 12),
          behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        })
      }),
  )
  document.querySelectorAll<HTMLButtonElement>('.filters button').forEach(
    (b) =>
      (b.onclick = () => {
        const parent = b.parentElement!
        parent.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)))
        parent
          .parentElement!.querySelectorAll<HTMLElement>('figure')
          .forEach((x) => (x.hidden = b.textContent !== 'All' && x.dataset.category !== b.textContent))
      }),
  )
  document.querySelectorAll('time[datetime]').forEach((t) => {
    const tick = () => {
      const delta = Math.max(0, Math.floor((Date.parse(t.getAttribute('datetime')!) - Date.now()) / 1000))
      if (Number.isFinite(delta))
        t.textContent =
          Math.floor(delta / 86400) +
          'd ' +
          Math.floor((delta / 3600) % 24) +
          'h ' +
          Math.floor((delta / 60) % 60) +
          'm ' +
          (delta % 60) +
          's'
    }
    tick()
    setInterval(tick, 1000)
  })
}
export const js = '(' + runtime.toString() + ')(' + animateBlock.toString() + ');'
