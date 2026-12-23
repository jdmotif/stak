import player from '../data/build/player.txt'
import licenses from '../data/build/licenses.txt'
import type { Project } from './model'
export const fontNames: Record<string, string> = {
  inter: 'Inter',
  oswald: 'Oswald',
  'space-grotesk': 'Space Grotesk',
  'playfair-display': 'Playfair Display',
}
export function licensing(p: Project) {
  const table = JSON.parse(licenses)
  return p.assets
    .filter((a) => a.mime.startsWith('font/'))
    .map((a) => table[a.license || ''] || '')
    .join('\n')
}
export function vector(raw: string) {
  if (raw.length > 2000000) throw Error('Use a Lottie file under 2 MB.')
  const data = JSON.parse(raw)
  if (
    !Array.isArray(data.layers) ||
    !data.layers.length ||
    data.layers.length > 300 ||
    data.layers.some((x: { ty: number }) => ![1, 3, 4].includes(x.ty)) ||
    data.assets?.length ||
    data.fonts ||
    data.chars ||
    !Number.isFinite(data.fr) ||
    data.fr < 1 ||
    data.fr > 120 ||
    !(data.w > 0 && data.h > 0 && data.w * data.h <= 16000000) ||
    /"(?:__proto__|prototype|constructor|segments|x)"\s*:\s*"/.test(JSON.stringify(data))
  )
    throw Error('Use a self-contained, shape-only Lottie animation without linked assets or expressions.')
  return JSON.stringify(data)
}
export function playerJS(p: Project) {
  if (!JSON.stringify(p).includes('"Lottie"')) return ''
  return (
    player.replace(/<\/script/gi, '<\\/script') +
    `
 ;document.querySelectorAll('[data-vector]').forEach(container=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const anim=window.lottie.loadAnimation({container,renderer:'canvas',loop:true,autoplay:!reduced,animationData:JSON.parse(container.dataset.vector)});
 if(reduced)anim.goToAndStop(0,true);
 });`
  )
}
